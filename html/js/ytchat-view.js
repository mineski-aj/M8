/* ytchat-view.js — renders the shared Live Comments feed (server: lib/ytchat.js, SSE event `ytchat` on /overlay/events).
   Used by html/livecomments.html (output) and html/livecomments-dashboard.html (the Live Comments tab).

   const view = YtChat.createView({ feed: el, onMessage(m){…}, onReset(){…}, onStatus(s){…}, onInfo(title){…}, onPrefs(p){…}, stickAlways: bool, jump: el });
   The view restores from GET /ytchat/state, then follows the SSE stream. Incoming messages are released at the chosen "Update speed"
   (1-9 = speed*2 messages/s, a big backlog still drains within ~2 s; 10 = instantly). Filter words hide matching messages. */
(function () {
  var MAX_DOM = 400;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function hue(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360; return h; }
  function nameColor(s) { return 'hsl(' + hue(s) + ' 75% 74%)'; }
  function clock(t) { return new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }

  function createView(opts) {
    var feed = opts.feed, jump = opts.jump || null;
    var prefs = { fs: 15, speed: 5, photos: true, words: [], width: 480, height: 900, bg: 'solid', pin: 122 };
    var stick = true, queue = [], credit = 0, lastTick = performance.now(), seen = {}, seenN = 0, emptyEl = null;
    feed.classList.add('yc-feed');

    /* REBROADCAST server mode: any message containing an emoji (unicode or a YouTube custom emoji) is auto-filtered. */
    var autoEmoji = false;
    var EMOJI_RE = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2300}-\u{23FF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}\u{20E3}\u{1F1E6}-\u{1F1FF}]|:[^\s:]{2,}:/u;
    function hasEmoji(m) { return EMOJI_RE.test(m.text || ''); }
    fetch('/api/server-mode', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
      var on = !!d && String(d.mode || '').toUpperCase() === 'REBROADCAST';
      if (on !== autoEmoji) { autoEmoji = on; Array.prototype.forEach.call(feed.querySelectorAll('[data-t]'), applyFilter); }
    }).catch(function () {});

    function initial(m) {
      var a = el('div', 'avatar', (m.author || '?').replace(/^@/, '').charAt(0).toUpperCase());
      a.style.background = nameColor(m.author || '?');
      return a;
    }
    function avatar(m) {
      if (!m.avatarUrl) return initial(m);
      var i = el('img'); i.src = m.avatarUrl; i.alt = ''; i.referrerPolicy = 'no-referrer';
      i.onerror = function () { i.replaceWith(initial(m)); };
      return i;
    }
    /* Filter-word matcher. Lists can be 100k+ words, so a per-message indexOf over every word is too slow: put the words
       in a Set and look up every substring of the message up to the longest word (words longer than MAXLEN, rare, use indexOf). */
    var MAXLEN = 48, wordSet = new Set(), longWords = [], matcherFor = null;
    function buildMatcher() {
      wordSet = new Set(); longWords = [];
      prefs.words.forEach(function (w) { if (w.length > MAXLEN) longWords.push(w); else wordSet.add(w); });
      matcherFor = prefs.words;
    }
    /* Entries of SHORT_MAX characters or fewer ("it", "tr", "ok" …) only match as a whole word — i.e. not when touching another
       letter/digit — otherwise they hit almost every sentence. Longer entries still match anywhere inside the message. */
    var SHORT_MAX = 3, WORD_CH = /[\p{L}\p{N}]/u;
    function wordCh(c) { return c !== '' && WORD_CH.test(c); }
    function matchWords(t, all) {
      if (matcherFor !== prefs.words) buildMatcher();
      var hits = [];
      if (wordSet.size) {
        var n = t.length;
        for (var i = 0; i < n; i++) {
          var maxj = Math.min(n, i + MAXLEN);
          for (var j = i + 1; j <= maxj; j++) {
            var s = t.slice(i, j);
            if (!wordSet.has(s)) continue;
            if (j - i <= SHORT_MAX && (wordCh(i > 0 ? t.charAt(i - 1) : '') || wordCh(j < n ? t.charAt(j) : ''))) continue;
            if (!all) return [1];
            if (hits.indexOf(s) < 0) hits.push(s);
          }
        }
      }
      for (var k = 0; k < longWords.length; k++) if (t.indexOf(longWords[k]) !== -1) { if (!all) return [1]; hits.push(longWords[k]); }
      return hits;
    }
    function applyFilter(node) {
      var hide = matchWords(node.dataset.t, false).length > 0;
      if (!hide && autoEmoji && node.dataset.e === '1') hide = true;
      node.classList.toggle('filtered', hide);
    }
    function scrollEnd() { if (stick || opts.stickAlways) feed.scrollTop = feed.scrollHeight; }

    function render(m, forPin) {
      if (emptyEl) { emptyEl.remove(); emptyEl = null; }
      var node;
      if (m.type === 'paid' || m.type === 'member') {
        node = el('div', 'paid');
        node.style.background = m.type === 'paid' ? (m.color || '#8fc9ff') : '#5fd6a0';
        node.style.color = m.ink || '#17131f';
        node.appendChild(avatar(m));
        var body = el('div');
        body.appendChild(el('div', 'name', m.author));
        body.appendChild(el('div', 'kind', m.kind));
        if (m.text) body.appendChild(el('div', 'text', m.text));
        node.appendChild(body);
        if (m.amount) node.appendChild(el('div', 'amt', m.amount));
      } else {
        node = el('div', 'msg new' + (m.owner ? ' owner' : m.mod ? ' mod' : m.member ? ' member' : ''));
        node.appendChild(avatar(m));
        var b = el('div'), who = el('div', 'who');
        var n = el('span', 'name', m.author); n.style.color = nameColor(m.author); who.appendChild(n);
        if (m.owner) { var t1 = el('span', 'tag', 'Host'); t1.style.color = 'var(--yc-owner)'; who.appendChild(t1); }
        else if (m.mod) { var t2 = el('span', 'tag', 'Mod'); t2.style.color = 'var(--yc-mod)'; who.appendChild(t2); }
        else if (m.member) { var t3 = el('span', 'tag', 'Member'); t3.style.color = 'var(--yc-member)'; who.appendChild(t3); }
        who.appendChild(el('span', 'time', clock(m.time)));
        b.appendChild(who); b.appendChild(el('div', 'text', m.text));
        node.appendChild(b);
      }
      node._m = m;
      if (forPin) return node;
      if (opts.pinnable && m.id) {   /* Live Comments tab only: X on the far right removes the comment from every feed */
        var rm = el('button', 'yc-rm', '✕'); rm.title = 'Remove this comment from the feed';
        rm.onclick = function (e) { e.stopPropagation(); fetch('/ytchat/hide', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: m.id }) }).catch(function () {}); removeById(m.id); };
        node.appendChild(rm);
      }
      node.dataset.t = (m.author + ' ' + (m.text || '')).toLowerCase();
      if (hasEmoji(m)) node.dataset.e = '1';
      applyFilter(node);
      if (opts.onFiltered && node.classList.contains('filtered')) {
        var hits = matchWords(node.dataset.t, true);
        if (!hits.length) hits = ['(emoji)'];
        opts.onFiltered(m, hits);
      }
      if (isPinned(m)) node.classList.add('is-pinned');
      feed.appendChild(node);
      while (feed.children.length > MAX_DOM) feed.removeChild(feed.firstChild);
    }
    function removeById(id) {
      Array.prototype.forEach.call(feed.querySelectorAll('[data-t]'), function (n) { if (n._m && n._m.id === id) n.remove(); });
      queue = queue.filter(function (m) { return m.id !== id; });
    }
    function show(m) {
      var key = m.id || (m.author + m.text + m.time);
      if (seen[key]) return;
      seen[key] = 1; if (++seenN > 5000) { seen = {}; seenN = 0; }
      render(m);
      if (opts.onMessage) opts.onMessage(m);
    }
    function showBatch(list) {
      list.forEach(show);
      if (stick || opts.stickAlways) { scrollEnd(); if (jump) jump.classList.remove('show'); }
      else if (jump) jump.classList.add('show');
    }

    /* Pinned comment: one highlighted card above the feed (server state, SSE {t:'pin'}). Click a comment in the feed (opts.pinnable) to pin it; click it again / the X to unpin. */
    var MAX_PINS = 30, SHOW_PINS = 5, pinEl = el('div', 'yc-pins'), pins = [];
    pinEl.style.display = 'none'; if (opts.pinnable) pinEl.classList.add('scroll');
    feed.parentNode.insertBefore(pinEl, feed);
    function postPins(list) { fetch('/ytchat/pin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pins: list }) }).catch(function () {}); }
    function pinKey(m) { return m ? (m.id || (m.author + m.text + m.time)) : ''; }
    function isPinned(m) { var k = pinKey(m); return pins.some(function (p) { return pinKey(p) === k; }); }
    function setPinned(list) {
      pins = Array.isArray(list) ? list.slice(0, MAX_PINS) : [];   // newest first
      pinEl.replaceChildren();
      var shown = opts.pinnable ? pins : pins.slice(0, SHOW_PINS);   // output page: only the newest 5 are on screen (no cut-off card); the rest wait until one is unpinned
      pinEl.style.display = shown.length ? '' : 'none';
      shown.forEach(function (m) {
        var card = el('div', 'yc-pin');
        card.appendChild(el('div', 'yc-pin-label', '\uD83D\uDCCC Pinned'));
        card.appendChild(render(m, true));
        if (opts.pinnable) { var x = el('button', 'yc-pin-x', '\u2715'); x.title = 'Unpin'; x.onclick = function (e) { e.stopPropagation(); var k = pinKey(m); postPins(pins.filter(function (p) { return pinKey(p) !== k; })); }; card.appendChild(x); }
        pinEl.appendChild(card);
      });
      Array.prototype.forEach.call(feed.querySelectorAll('[data-t]'), function (n) { n.classList.toggle('is-pinned', !!n._m && isPinned(n._m)); });
      scrollEnd();
    }
    if (opts.pinnable) {
      feed.classList.add('pinnable');
      feed.addEventListener('click', function (e) {
        var n = e.target.closest('[data-t]'); if (!n || !n._m) return;
        var k = pinKey(n._m);
        /* click a pinned comment again = unpin; a new pin goes on top; the 31st drops the oldest */
        postPins(isPinned(n._m) ? pins.filter(function (p) { return pinKey(p) !== k; }) : [n._m].concat(pins).slice(0, MAX_PINS));
      });
    }

    var wordsLoading = false;
    function loadWords() {   /* the SSE prefs event only carries wordsRev/wordCount; fetch the (possibly huge) list separately */
      if (wordsLoading) return; wordsLoading = true;
      fetch('/ytchat/words', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
        wordsLoading = false;
        applyPrefs({ words: d.words || [], wordsRev: d.rev, wordCount: (d.words || []).length });
      }).catch(function () { wordsLoading = false; });
    }
    function applyPrefs(p) {
      p = p || {};
      var needWords = p.words === undefined && p.wordsRev !== undefined && p.wordsRev !== prefs.wordsRev;
      if (needWords) { p = Object.assign({}, p); delete p.wordsRev; }   // keep the old list until the new one arrives
      prefs = Object.assign(prefs, p);
      if (needWords) loadWords();
      feed.style.setProperty('--fs', prefs.fs + 'px');
      feed.style.setProperty('--av', Math.round(prefs.fs * 2.27) + 'px');
      feed.classList.toggle('no-photo', !prefs.photos);
      pinEl.style.setProperty('--fs', Math.round(prefs.fs * prefs.pin / 100) + 'px');   /* pinned cards are bigger than normal comments */
      pinEl.style.setProperty('--av', Math.round(prefs.fs * prefs.pin / 100 * 2.3) + 'px');
      pinEl.classList.toggle('no-photo', !prefs.photos);
      Array.prototype.forEach.call(feed.querySelectorAll('[data-t]'), applyFilter);
      scrollEnd();
      if (opts.onPrefs) opts.onPrefs(prefs);
    }
    function reset(placeholder) {
      queue.length = 0; credit = 0; seen = {}; seenN = 0;
      feed.replaceChildren();   // pins stay (server-saved)
      emptyEl = null;
      if (placeholder) { emptyEl = el('div', 'empty'); emptyEl.innerHTML = placeholder; feed.appendChild(emptyEl); }
      stick = true; if (jump) jump.classList.remove('show');
      if (opts.onReset) opts.onReset();
    }

    feed.addEventListener('scroll', function () {
      stick = feed.scrollHeight - feed.scrollTop - feed.clientHeight < 60;
      if (stick && jump) jump.classList.remove('show');
    });
    if (jump) jump.addEventListener('click', function () { feed.scrollTop = feed.scrollHeight; stick = true; jump.classList.remove('show'); });

    /* release queue */
    setInterval(function () {
      var now = performance.now(), dt = (now - lastTick) / 1000; lastTick = now;
      if (!queue.length) { credit = 0; return; }
      var n;
      if (prefs.speed >= 10) n = queue.length;
      else { var rate = Math.max(prefs.speed * 2, queue.length / 2); credit += rate * dt; n = Math.floor(credit); credit -= n; }
      if (n > 0) showBatch(queue.splice(0, n));
    }, 50);

    var placeholderHtml = opts.placeholder || '<h2>Chat appears here</h2>Connect to a live stream from the Live Comments tab.';
    reset(placeholderHtml);

    function onEvent(d) {
      if (!d) return;
      if (d.t === 'msg') queue.push(d.m);
      else if (d.t === 'reset') reset(placeholderHtml);
      else if (d.t === 'pin') setPinned(d.pins);
      else if (d.t === 'hide') removeById(d.id);
      else if (d.t === 'prefs') applyPrefs(d.prefs);
      else if (d.t === 'status') { if (opts.onStatus) opts.onStatus(d); }
      else if (d.t === 'info') { if (opts.onInfo) opts.onInfo(d.title); }
      else if (d.t === 'fatal') { if (opts.onFatal) opts.onFatal(d.text); }
    }
    if (typeof createOverlaySSE === 'function') {
      var sse = createOverlaySSE();
      sse.addEventListener('ytchat', function (e) { try { onEvent(JSON.parse(e.data)); } catch (err) {} });
    }
    /* restore: prefs + status + the recent messages (shown at once, not through the speed queue) */
    fetch('/ytchat/state', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (s) {
      applyPrefs(s.prefs);
      if (s.pinned && s.pinned.length) setPinned(s.pinned);
      if (opts.onInfo) opts.onInfo(s.title);
      if (opts.onStatus) opts.onStatus(s.status);
      if (s.backlog && s.backlog.length) { if (emptyEl) { emptyEl.remove(); emptyEl = null; } showBatch(s.backlog); }
    }).catch(function () {});

    return { applyPrefs: applyPrefs, reset: reset, prefs: function () { return prefs; } };
  }
  window.YtChat = { createView: createView, el: el, nameColor: nameColor };
})();
