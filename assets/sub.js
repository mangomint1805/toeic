/* Phụ đề chạy theo lời nói + Shadowing (nhại theo từng câu) cho lời thoại Part 3–4.
   test.js chỉ cần in <details data-sub="đường dẫn mp3"> bọc .script; file này tự lo phần còn lại.
   Mốc thời gian không lưu sẵn: khi mở lời thoại, máy tự nghe file audio, tìm các khoảng lặng
   rồi chia câu theo độ dài chữ (đủ khớp để theo dõi, có thể lệch nhẹ ở câu rất ngắn). */
(function () {
  if (window.MSUB) return;
  var css = '.subbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:2px 0 10px}' +
    '.subbar button,.sbl,.sbm,.shw button{font:inherit;font-size:14px;border:1px solid var(--line,#e3d6c0);background:var(--card,#fff);color:var(--ink,#1e232b);border-radius:999px;padding:8px 14px;min-height:40px;cursor:pointer}' +
    '.subbar .sb-play{background:var(--brand,#c8741a);border-color:var(--brand,#c8741a);color:#fff;font-weight:600}' +
    '.subbar .sbst{font-size:13px;color:var(--dim,#6b6f76)}' +
    '.script.sub p{display:grid;grid-template-columns:auto 1fr auto;gap:4px 8px;align-items:start;padding:6px 8px;margin:2px 0;border-radius:10px;transition:background .2s}' +
    '.script.sub p>.tx{min-width:0}' +
    '.script.sub p.on{background:#fff1cf;box-shadow:inset 3px 0 0 var(--brand,#c8741a)}' +
    '.sbl,.sbm{padding:0;width:36px;height:36px;min-height:36px;display:inline-flex;align-items:center;justify-content:center;font-size:14px}' +
    '.sbm.rec{background:#e5484d;border-color:#e5484d;color:#fff;animation:sbpulse 1s infinite}' +
    '@keyframes sbpulse{50%{opacity:.55}}' +
    '.shw{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:var(--panel2,#f6efe3);border-radius:10px;padding:8px 10px;font-size:13.5px}' +
    '.shw b{width:100%;font-size:13.5px}' +
    '@media (prefers-reduced-motion:reduce){.sbm.rec{animation:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var CACHE = {};
  function decode(ab) {
    var C = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    var ctx = new C(1, 2, 44100);
    return new Promise(function (ok, no) { var p = ctx.decodeAudioData(ab, ok, no); if (p && p.then) p.then(ok, no); });
  }
  // Âm lượng theo từng khung 20ms → các khoảng lặng
  function silences(buf) {
    var d = buf.getChannelData(0), sr = buf.sampleRate, F = Math.round(sr * 0.02), n = Math.floor(d.length / F), R = new Float32Array(n);
    for (var i = 0; i < n; i++) { var s = 0; for (var j = i * F, e = j + F; j < e; j += 2) s += d[j] * d[j]; R[i] = Math.sqrt(s / (F / 2)); }
    var srt = Array.prototype.slice.call(R).sort(function (a, b) { return a - b; }), pk = srt[Math.floor(n * 0.95)] || 0;
    var thr = Math.max(pk * 0.07, 0.003), runs = [], a = -1, first = -1, last = 0;
    for (i = 0; i <= n; i++) {
      var q = i < n && R[i] < thr;
      if (i < n && !q) { if (first < 0) first = i; last = i; }
      if (q && a < 0) a = i;
      if (!q && a >= 0) { if ((i - a) * 0.02 >= 0.22) runs.push({ s: a * 0.02, e: i * 0.02 }); a = -1; }
    }
    return { dur: buf.duration, runs: runs, t0: Math.max(0, first) * 0.02, t1: (last + 1) * 0.02 };
  }
  function align(an, lens) {
    var tot = lens.reduce(function (a, b) { return a + b; }, 0), runs = an.runs, start = an.t0, end = an.t1, i;
    // Bỏ câu giới thiệu "Questions 32 through 34 refer to…" (một khoảng lặng dài trong vài giây đầu)
    for (i = 0; i < runs.length; i++) { var r = runs[i]; if (r.s - an.t0 > 8) break; if (r.e - r.s >= 0.7 && r.s - an.t0 >= 2.2) { start = r.e; break; } }
    // Hết hội thoại: khoảng lặng dài đầu tiên (trước phần đọc câu hỏi)
    var minEnd = start + tot / 16 * 0.55;
    for (i = 0; i < runs.length; i++) if (runs[i].s > minEnd && runs[i].e - runs[i].s >= 1.5) { end = runs[i].s; break; }
    var span = Math.max(1, end - start), n = lens.length, exp = lens.map(function (l) { return span * l / tot; });
    var C = runs.filter(function (r) { return r.s > start + 0.3 && r.e < end - 0.3; }).map(function (r) { return { t: (r.s + r.e) / 2, w: Math.min(r.e - r.s, 1) }; });
    var T = [start];
    if (n > 1 && C.length >= n - 1) {
      // Quy hoạch động: chọn n-1 khoảng lặng sao cho độ dài mỗi câu gần với tỉ lệ số chữ
      var P = [{ t: start, w: 0 }].concat(C), m = P.length, INF = 1e9, D = [], B = [];
      function seg(a, b, k) { var dur = (b === -1 ? end : P[b].t) - P[a].t, x = dur - exp[k]; return x * x / Math.max(exp[k], 0.8) - (b === -1 ? 0 : 1.2 * P[b].w); }
      for (var k = 0; k < n; k++) { D.push(new Array(m).fill(INF)); B.push(new Array(m).fill(-1)); }
      for (var b = 1; b < m; b++) D[0][b] = seg(0, b, 0);
      for (k = 1; k < n - 1; k++) for (b = k + 1; b < m; b++) for (var a = k; a < b; a++) if (D[k - 1][a] < INF) { var v = D[k - 1][a] + seg(a, b, k); if (v < D[k][b]) { D[k][b] = v; B[k][b] = a; } }
      var best = INF, bi = -1;
      for (b = n - 1; b < m; b++) if (D[n - 2][b] < INF) { v = D[n - 2][b] + seg(b, -1, n - 1); if (v < best) { best = v; bi = b; } }
      if (bi > 0) { var idx = [bi]; for (k = n - 2; k > 0; k--) idx.unshift(bi = B[k][bi]); idx.forEach(function (j) { T.push(P[j].t); }); }
    }
    if (T.length !== n) { T = [start]; var c = start; for (i = 0; i < n - 1; i++) { c += exp[i]; T.push(c); } }
    T.push(end);
    return T;
  }
  function times(url, lens) {
    var key = url + '|' + lens.join(',');
    if (!CACHE[key]) CACHE[key] = fetch(url).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(decode).then(function (b) { return align(silences(b), lens); });
    return CACHE[key];
  }
  // Câu dài (bài nói Part 4) → chia theo câu, mỗi phần ≥ 40 chữ cái, để phụ đề và shadowing đi từng câu
  function chunks(en) {
    var a = en.split(/(?<=[.!?]["'”’)]?)\s+(?=[A-Z"“'‘(])/), out = [];
    a.forEach(function (x) { var l = out.length; if (l && (/\b(Mr|Mrs|Ms|Dr|St|Jr|Inc|Co|No)\.$/.test(out[l - 1]) || out[l - 1].length < 40)) out[l - 1] += ' ' + x; else out.push(x); });
    if (out.length > 1 && out[out.length - 1].length < 25) { var t = out.pop(); out[out.length - 1] += ' ' + t; }
    return out;
  }
  function fmt(t) { t = Math.max(0, Math.floor(t)); return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); }

  var REC = window.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia;
  var ACTIVE = null; // chỉ một khung phát cùng lúc

  function mount(det) {
    if (det._sub) return; det._sub = 1;
    var url = det.getAttribute('data-sub'), box = det.querySelector('.script'); if (!url || !box) return;
    if (window.MX && window.MX.on && !/^blob:/.test(url)) { det._sub = 0; window.MX.url(url).then(function (b) { det.setAttribute('data-sub', b); mount(det); }, function () {}); return; }
    var ps = [].slice.call(box.querySelectorAll('p')); if (!ps.length) return;
    ps.forEach(function (p) {
      var en = ''; [].forEach.call(p.childNodes, function (n) { if (n.nodeType === 3) en += n.nodeValue; }); en = en.trim();
      if (en.length <= 120) return;
      var cs = chunks(en); if (cs.length < 2) return;
      var sp = p.querySelector('.sp'), v = p.querySelector('.v');
      cs.forEach(function (c, k) { var q = document.createElement('p'); if (k === 0 && sp) { q.appendChild(sp); q.appendChild(document.createTextNode(' ')); } q.appendChild(document.createTextNode(c)); if (k === cs.length - 1 && v) q.appendChild(v); p.parentNode.insertBefore(q, p); });
      p.remove();
    });
    ps = [].slice.call(box.querySelectorAll('p'));
    box.classList.add('sub');
    var lens = ps.map(function (p) { var t = p.cloneNode(true), v = t.querySelector('.v'), s = t.querySelector('.sp'); if (v) v.remove(); if (s) s.remove(); return Math.max(8, t.textContent.trim().length); });
    ps.forEach(function (p, i) {
      p.setAttribute('data-i', i);
      var tx = document.createElement('div'); tx.className = 'tx'; while (p.firstChild) tx.appendChild(p.firstChild);
      var bl = document.createElement('button'); bl.type = 'button'; bl.className = 'sbl'; bl.title = 'Nghe lại câu này'; bl.setAttribute('aria-label', 'Nghe lại câu ' + (i + 1)); bl.textContent = '▶';
      p.appendChild(bl); p.appendChild(tx);
      if (REC) { var bm = document.createElement('button'); bm.type = 'button'; bm.className = 'sbm'; bm.title = 'Shadowing: nghe rồi nhại lại câu này'; bm.setAttribute('aria-label', 'Nhại lại câu ' + (i + 1)); bm.textContent = '🎙'; p.appendChild(bm); }
    });
    var bar = document.createElement('div'); bar.className = 'subbar';
    bar.innerHTML = '<button type="button" class="sb-play">▶ Nghe kèm phụ đề</button><button type="button" class="sb-rate" title="Tốc độ đọc">Tốc độ 1x</button><button type="button" class="sb-loop" aria-pressed="false" title="Bấm ▶ ở một câu thì câu đó lặp lại liên tục">🔁 Lặp câu: tắt</button><span class="sbst">Bấm ▶ đầu câu để nghe lại riêng câu đó' + (REC ? ', 🎙 để nghe rồi nhại theo (shadowing)' : '') + '.</span>';
    box.parentNode.insertBefore(bar, box);
    var au = new Audio(); au.preload = 'none'; au.src = url;
    var T = null, pl = -1, cur = -1, stopAt = null, loopI = -1, rates = [1, 0.85, 0.7], ri = 0, raf = 0, stEl = bar.querySelector('.sbst'), pb = bar.querySelector('.sb-play');
    var ready = times(url, lens).then(function (t) { T = t; ps.forEach(function (p, i) { p.querySelector('.sbl').title = 'Nghe lại câu này (' + fmt(t[i]) + ')'; }); }, function () { T = null; });
    function need(cb) { if (T) return cb(); stEl.textContent = 'Đang dò phụ đề…'; ready.then(function () { stEl.textContent = T ? 'Câu đang đọc sẽ sáng lên.' : 'Không dò được mốc thời gian, vẫn nghe được cả bài.'; cb(); }); }
    function idx(t) { if (!T) return -1; for (var i = T.length - 2; i >= 0; i--) if (t >= T[i] - 0.05) return t < T[T.length - 1] + 0.5 ? i : -1; return -1; }
    function mark(i) { if (i === cur) return; cur = i; ps.forEach(function (p, k) { p.classList.toggle('on', k === i); }); if (i >= 0 && !au.paused) { var r = ps[i].getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight - 20) ps[i].scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } }
    function tick() { raf = 0; if (stopAt != null && au.currentTime >= stopAt) { if (loopI >= 0 && T) { au.currentTime = T[loopI]; } else { au.pause(); stopAt = null; var f = au._onEnd; au._onEnd = null; if (f) f(); return; } } mark(stopAt != null && pl >= 0 ? pl : idx(au.currentTime)); if (!au.paused) raf = requestAnimationFrame(tick); }
    function play() { if (ACTIVE && ACTIVE !== au) ACTIVE.pause(); [].forEach.call(document.querySelectorAll('audio'), function (a) { if (a !== au) a.pause(); }); ACTIVE = au; au.playbackRate = rates[ri]; var p = au.play(); if (p && p.catch) p.catch(function () {}); if (!raf) raf = requestAnimationFrame(tick); }
    au.addEventListener('play', function () { pb.textContent = '⏸ Tạm dừng'; if (!raf) raf = requestAnimationFrame(tick); });
    au.addEventListener('pause', function () { pb.textContent = '▶ Nghe kèm phụ đề'; });
    au.addEventListener('ended', function () { mark(-1); stopAt = null; });
    function line(i, onEnd) { pl = i; need(function () { if (!T) { au.currentTime = 0; stopAt = null; } else { au.currentTime = T[i]; stopAt = T[i + 1]; } au._onEnd = onEnd || null; play(); }); }
    pb.onclick = function () { if (!au.paused) { au.pause(); return; } stopAt = null; pl = -1; loopI = -1; au._onEnd = null; need(play); };
    bar.querySelector('.sb-rate').onclick = function () { ri = (ri + 1) % rates.length; au.playbackRate = rates[ri]; this.textContent = 'Tốc độ ' + String(rates[ri]).replace('.', ',') + 'x'; };
    var lb = bar.querySelector('.sb-loop'); lb.onclick = function () { var on = lb.getAttribute('aria-pressed') !== 'true'; lb.setAttribute('aria-pressed', on); lb.textContent = '🔁 Lặp câu: ' + (on ? 'bật' : 'tắt'); if (!on) loopI = -1; else if (stopAt != null && cur >= 0) loopI = cur; };
    box.addEventListener('click', function (ev) {
      var b = ev.target.closest('.sbl,.sbm,.shw button'); if (!b) return;
      var p = b.closest('p'), i = +p.getAttribute('data-i');
      if (b.classList.contains('sbl')) { loopI = lb.getAttribute('aria-pressed') === 'true' ? i : -1; line(i); }
      else if (b.classList.contains('sbm')) shadow(p, i, b);
      else if (b.dataset.k === 'o') { loopI = -1; line(i); }
      else if (b.dataset.k === 'm' && p._rec) { if (ACTIVE) ACTIVE.pause(); au.pause(); var a = new Audio(p._rec); ACTIVE = a; a.play(); }
      else if (b.dataset.k === 'r') shadow(p, i, p.querySelector('.sbm'));
    });
    var recOn = null;
    function shadow(p, i, btn) {
      if (recOn) { recOn(); return; }
      loopI = -1;
      var old = p.querySelector('.shw'); if (old) old.remove();
      var w = document.createElement('div'); w.className = 'shw'; w.innerHTML = '<b>🎧 Nghe kỹ câu gốc…</b>'; p.appendChild(w);
      line(i, function () {
        w.innerHTML = '<b>🎙 Đang xin quyền dùng micro…</b>';
        navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) {
          var ch = [], mr = new MediaRecorder(s), len = T ? (T[i + 1] - T[i]) / (rates[ri] || 1) : 8, tm;
          mr.ondataavailable = function (e) { if (e.data && e.data.size) ch.push(e.data); };
          mr.onstop = function () {
            clearTimeout(tm); recOn = null; btn.classList.remove('rec'); btn.textContent = '🎙'; s.getTracks().forEach(function (t) { t.stop(); });
            if (p._rec) URL.revokeObjectURL(p._rec); p._rec = URL.createObjectURL(new Blob(ch, { type: mr.mimeType || 'audio/webm' }));
            w.innerHTML = '<b>So sánh hai giọng, chỗ nào lệch thì nhại lại nhé:</b><button type="button" data-k="o">▶ Giọng gốc</button><button type="button" data-k="m">▶ Giọng của bạn</button><button type="button" data-k="r">🎙 Thu lại</button>';
          };
          mr.start(); btn.classList.add('rec'); btn.textContent = '⏹';
          w.innerHTML = '<b>🔴 Đến lượt bạn! Nói lại câu vừa nghe (bấm ⏹ khi xong)</b>';
          recOn = function () { if (mr.state !== 'inactive') mr.stop(); };
          tm = setTimeout(recOn, Math.round((len * 1.6 + 2) * 1000));
        }, function () { w.innerHTML = '<b>Chưa dùng được micro.</b> Hãy cho phép trình duyệt dùng micro rồi bấm 🎙 lại. Vẫn có thể nhại theo thành tiếng mà không thu âm.'; });
      });
    }
  }
  document.addEventListener('toggle', function (e) { var d = e.target; if (d && d.open && d.hasAttribute && d.hasAttribute('data-sub')) mount(d); }, true);
  window.MSUB = { align: align, silences: silences, chunks: chunks };
})();
