/* Luyện bẫy (bay.html): mỗi đáp án sai gắn mã bẫy, chọn sai thì chỉ ra bẫy và cách né. Dữ liệu: data/bay.js (tạo từ tools/bay-src.js).
   Lưu localStorage mt.bay.toeic = { "<mã bài>.<câu>": "ok" | "<mã bẫy>" }: chỉ giữ lần làm gần nhất, làm lại đúng thì bẫy tự mất khỏi thống kê. */
(function () {
  var K = 'mt.bay.toeic', T = BAY.traps, U = BAY.units, app = document.getElementById('app'), au = document.getElementById('au');
  var PN = { 1: 'Tả tranh', 2: 'Hỏi – đáp', 3: 'Hội thoại', 4: 'Bài nói', 5: 'Điền vào câu', 6: 'Điền vào đoạn', 7: 'Đọc hiểu' }, MAX = 10;
  function get() { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { return {}; } }
  function put(id, v) { var m = get(); m[id] = v; try { localStorage.setItem(K, JSON.stringify(m)); } catch (e) {} }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function blank(t) { return esc(t).replace(/_{3,}/g, '<b>_____</b>'); }
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function has(q, t) { return q.o.some(function (o) { return o[1] === t; }); }
  function each(us, f) { us.forEach(function (u) { u.qs.forEach(function (q, k) { f(q, u.id + '.' + k, u); }); }); }
  function nq(us) { return us.reduce(function (s, u) { return s + u.qs.length; }, 0); }
  function stop() { au.pause(); au.onended = null; }

  function home() {
    document.title = 'Luyện bẫy Part 1–7 · Minto English TOEIC';
    var m = get(), hit = {}, seen = {}, done = 0, bad = 0;
    each(U, function (q, id) { var r = m[id]; if (!r) return; done++; if (r !== 'ok') { bad++; hit[r] = (hit[r] || 0) + 1; } Object.keys(T).forEach(function (t) { if (has(q, t)) seen[t] = (seen[t] || 0) + 1; }); });
    var h = '<header><a class="mback" href="./">← Trang chủ</a><h1>Luyện bẫy TOEIC</h1><p>Đề TOEIC gài đáp án sai theo vài kiểu lặp đi lặp lại. Ở đây, chọn sai là biết ngay mình sập bẫy gì và lần sau né thế nào.</p></header>';
    var top = Object.keys(hit).filter(function (t) { return T[t]; }).sort(function (a, b) { return hit[b] / (seen[b] + 3) - hit[a] / (seen[a] + 3); }).slice(0, 3);
    h += '<div class="card">' + (!done ? '<b>Bạn hay sập bẫy nào?</b><br><span class="hint">Làm thử 10 câu trộn cả nghe và đọc để biết.</span><div class="row" style="margin-top:12px"><a class="btn" href="#tron">Làm thử 10 câu</a></div>' :
      '<b>' + (top.length ? 'Bẫy bạn đang hay sập' : 'Chưa sập bẫy nào, giỏi quá!') + '</b><br><span class="hint">Đã làm ' + done + '/' + nq(U) + ' câu, tính theo lần làm gần nhất.</span>' +
      (top.length ? '<ul class="top3">' + top.map(function (t) { return '<li><a href="#bay-' + t + '"><span class="r"><b>' + esc(T[t][0]) + '</b><span>sập ' + hit[t] + ' trong ' + seen[t] + ' câu</span></span><span class="bar" style="display:block"><i style="width:' + Math.round(hit[t] / seen[t] * 100) + '%"></i></span></a></li>'; }).join('') + '</ul>' : '') +
      '<div class="row" style="margin-top:14px"><a class="btn" href="#tron">10 câu trộn</a>' + (bad ? '<a class="btn alt" href="#sai">Làm lại ' + bad + ' câu sai</a>' : '') + '</div>') + '</div>';
    h += '<h2>Luyện theo Part</h2><p>Part 1–4 có giọng đọc Anh và Mỹ. Part 1 và 2 không hiện chữ, giống lúc thi.</p><div class="pts">';
    for (var p = 1; p <= 7; p++) { var us = U.filter(function (u) { return u.p === p; }), d = 0, n = nq(us); each(us, function (q, id) { if (m[id]) d++; }); h += '<a class="pt" href="#p' + p + '"><b>Part ' + p + ' · ' + PN[p] + '</b><span>' + (d ? 'Đã làm ' + d + '/' + n + ' câu' : n + ' câu') + '</span><span class="bar g" style="display:block"><i style="width:' + Math.round(d / n * 100) + '%"></i></span></a>'; }
    h += '</div><h2>Sổ tay ' + Object.keys(T).length + ' loại bẫy</h2><p>Bấm vào từng bẫy để xem cách nhận ra, cách né và luyện riêng bẫy đó.</p>' + Object.keys(T).map(function (t) {
      var n = 0; each(U, function (q) { if (has(q, t)) n++; });
      return '<details class="trap"><summary><b>' + esc(T[t][0]) + '</b><small>Part ' + T[t][1].join(', ') + '</small></summary><div><p><b>Nhận ra:</b> ' + esc(T[t][2]) + '</p><p><b>Cách né:</b> ' + esc(T[t][3]) + '</p><a class="btn alt" href="#bay-' + t + '">Luyện bẫy này (' + n + ' câu)</a></div></details>'; }).join('');
    h += '<h2>Đọc thêm</h2><p>Bài viết trên trang Ms Hoa TOEIC, bấm vào sẽ mở tab mới.</p><div class="pts">' + [
      ['Bẫy trong Part 1', '6 kiểu bẫy kèm ví dụ', 'meo-tranh-bay-de-thi-toeic-listening-part-1-37763.html'],
      ['Bẫy trong Part 2', '8 kiểu bẫy kèm ví dụ', 'meo-tranh-bay-de-thi-toeic-listening-part-2-37771.html'],
      ['Từ vựng Part 1', 'Danh từ, động từ hay gặp trong tranh', 'tu-vung-toeic-part-1-38660.html']
    ].map(function (x) { return '<a class="pt" href="https://www.anhngumshoa.com/tin-tuc/' + x[2] + '" target="_blank" rel="noopener"><b>' + x[0] + ' ↗</b><span>' + x[1] + '</span></a>'; }).join('') + '</div>';
    app.innerHTML = h; window.scrollTo(0, 0);
  }

  function play(kind) {
    var m = get(), title, us, back = '#';
    function rank(u) { var r = 2; u.qs.forEach(function (q, k) { var v = m[u.id + '.' + k]; if (!v) r = 0; else if (v !== 'ok' && r) r = 1; }); return r; }
    function pick(a) { return shuf(a).sort(function (x, y) { return rank(x) - rank(y); }); }   // chưa làm → từng sai → đã đúng
    if (kind === 'tron') { title = '10 câu trộn'; us = []; [1, 1, 2, 2, 2, 2, 5, 5, 5, 5].forEach(function (p) { var c = pick(U.filter(function (u) { return u.p === p && us.indexOf(u) < 0; })); us.push(c[0]); }); }
    else if (kind === 'sai') { title = 'Làm lại câu sai'; us = U.filter(function (u) { return u.qs.some(function (q, k) { var v = m[u.id + '.' + k]; return v && v !== 'ok'; }); }).slice(0, MAX); }
    else if (/^p[1-7]$/.test(kind)) { title = 'Part ' + kind[1] + ' · ' + PN[kind[1]]; us = pick(U.filter(function (u) { return u.p === +kind[1]; })).slice(0, MAX); }
    else { var t = kind.slice(4); title = 'Bẫy: ' + T[t][0]; us = pick(U.filter(function (u) { return u.qs.some(function (q) { return has(q, t); }); })).slice(0, MAX); }
    if (kind !== 'tron') { var c = 0; us = us.filter(function (u) { if (c >= MAX) return false; c += u.qs.length; return true; }); }   // mỗi lượt khoảng 10 câu
    if (!us.length) { location.hash = ''; return; }
    document.title = title + ' · Luyện bẫy TOEIC';
    var i = 0, right = 0, total = nq(us), fell = {}, noDone = 0;
    show();

    function show() {
      stop();
      var u = us[i], L = u.p <= 4, hidden = u.p <= 2, left = u.qs.length;
      var h = '<header style="padding-bottom:0"><a class="mback" href="' + back + '">← Luyện bẫy</a><h1 style="font-size:26px">' + esc(title) + '</h1></header><div class="hud"><span>Câu ' + (noDone + 1) + (left > 1 ? '–' + (noDone + left) : '') + '/' + total + '</span><span class="bar g"><i style="width:' + Math.round(noDone / total * 100) + '%"></i></span></div><div class="card" id="u">';
      if (u.scene) h += '<div class="pic" role="img" aria-label="Tranh Part 1">' + PICART.svg(u.scene) + '</div>';
      if (u.title) h += '<p style="margin:0 0 10px;font-weight:700">' + esc(u.title) + '</p>';
      if (L) h += '<div class="play"><button type="button" class="btn" data-r="1">▶ Nghe</button><button type="button" class="btn alt" data-r=".8">Nghe chậm</button></div>';
      if (u.p > 2 && L) h += '<p class="hint" style="margin:8px 0 0">Đọc trước câu hỏi rồi hãy bấm nghe.</p>';
      if (u.text) h += '<div class="txt" lang="en">' + esc(u.text).replace(/\[(\d)\]/g, '<b>[$1] ____</b>') + '</div>';
      u.qs.forEach(function (q, k) {
        h += '<div class="q" data-k="' + k + '">' + (!hidden ? '<p class="qt">' + blank(q.q) + '</p>' : u.p === 1 ? '<p class="qt">Câu nào tả đúng bức tranh?</p>' : '<p class="qt">Nghe câu hỏi, chọn câu đáp hợp nhất.</p>') +
          '<div class="ops">' + q.o.map(function (o, j) { return '<button type="button" class="op" data-j="' + j + '"><span class="L">' + 'ABCD'[j] + '</span><span>' + (hidden ? '<span class="hint">Đáp án ' + 'ABCD'[j] + '</span>' : esc(o[0])) + '</span></button>'; }).join('') + '</div><div role="status"></div></div>';
      });
      h += '<div id="more"></div></div><div class="next" id="nx" hidden><button type="button" class="btn">' + (i < us.length - 1 ? 'Câu tiếp theo →' : 'Xem kết quả') + '</button></div>';
      app.innerHTML = h; window.scrollTo(0, 0);
      [].forEach.call(app.querySelectorAll('[data-r]'), function (b) {
        b.onclick = function () { var src = 'audio/bay/' + u.id + '.mp3'; if (au.getAttribute('src') !== src) au.src = src; au.currentTime = 0; au.playbackRate = +b.getAttribute('data-r'); var pr = au.play(); if (pr) pr.catch(function (e) { if (e.name !== 'AbortError') b.textContent = 'Chưa tải được, bấm lại nhé'; }); };
      });
      [].forEach.call(app.querySelectorAll('.q'), function (qd) {
        var k = +qd.getAttribute('data-k'), q = u.qs[k], bs = [].slice.call(qd.querySelectorAll('.op'));
        bs.forEach(function (b, j) {
          b.onclick = function () {
            var ok = j === q.a, tr = q.o[j][1]; if (hidden) stop();
            put(u.id + '.' + k, ok ? 'ok' : tr); if (ok) right++; else fell[tr] = (fell[tr] || 0) + 1;
            if (window.MCOMBO) MCOMBO(ok, b);
            if (u.p !== 1 && q.vi) qd.querySelector('.qt').innerHTML = blank(q.q) + '<small>' + esc(q.vi) + '</small>';
            bs.forEach(function (x, z) {
              x.disabled = true; var o = q.o[z]; if (z === q.a) x.classList.add('right'); else if (z === j) x.classList.add('wrong');
              x.lastChild.innerHTML = esc(o[0]) + '<small>' + esc(o[2]) + '</small>' + (o[1] ? '<em>' + esc(T[o[1]][0]) + '</em>' : '');
            });
            qd.querySelector('[role=status]').innerHTML = ok ? '<div class="hit"><b>Đúng rồi, né bẫy gọn ghẽ!</b></div>' : '<div class="hit no"><b>Sập bẫy: ' + esc(T[tr][0]) + '</b>' + esc(T[tr][3]) + '</div>';
            if (--left) return;
            var mo = '';
            if (u.lines) mo = '<details class="more"><summary>Xem lời thoại và bản dịch</summary>' + u.lines.map(function (l) { return '<p>' + esc(l[0]) + '<small>' + esc(l[1]) + '</small></p>'; }).join('') + '</details>';
            if (u.vi) mo = '<details class="more"><summary>Xem bản dịch bài đọc</summary><div class="txt">' + esc(u.vi) + '</div></details>';
            document.getElementById('more').innerHTML = mo;
            var nx = document.getElementById('nx'); nx.hidden = false;
            nx.firstChild.onclick = function () { noDone += u.qs.length; i++; if (i < us.length) show(); else end(); };
          };
        });
      });
    }
    function end() {
      stop(); var fs = Object.keys(fell).sort(function (a, b) { return fell[b] - fell[a]; });
      app.innerHTML = '<header><a class="mback" href="#">← Luyện bẫy</a></header><div class="card res">' + (window.MMINT ? MMINT(right === total ? 'love' : right >= total * .7 ? 'cheer' : 'think') : '') + '<div class="sc">' + right + '/' + total + '</div><p>' + (right === total ? 'Không sập bẫy nào!' : 'Bạn sập ' + (total - right) + ' lần. Xem lại cách né bên dưới nhé.') + '</p><div class="row"><button type="button" class="btn" id="re">Làm lượt nữa</button><a class="btn alt" href="#">Về danh sách</a></div></div>' +
        fs.map(function (t) { return '<div class="card"><b>' + esc(T[t][0]) + '</b> <span class="hint">· ' + fell[t] + ' lần</span><p style="margin:6px 0 10px">' + esc(T[t][3]) + '</p><a class="btn alt" href="#bay-' + t + '">Luyện bẫy này</a></div>'; }).join('');
      window.scrollTo(0, 0); document.getElementById('re').onclick = function () { play(kind); };
      if (right === total && window.MCONFETTI) MCONFETTI();
    }
  }
  function route() { stop(); var id = location.hash.slice(1); if (id === 'tron' || id === 'sai' || /^p[1-7]$/.test(id) || (/^bay-/.test(id) && T[id.slice(4)])) play(id); else home(); }
  addEventListener('hashchange', route); route();
})();
