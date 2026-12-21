/* Luyện Part 5 (p5.html): 100 câu tự soạn, chọn dạng + trình độ, mỗi lượt 10 câu, có các bước giải.
   Lưu localStorage mt.p5.toeic = { "<mã câu>": 1 (đúng) | 0 (sai) } theo lần làm gần nhất. */
(function () {
  var K = 'mt.p5.toeic', D = P5SET, C = D.cats, Q = D.qs, app = document.getElementById('app'), N = 10;
  var LV = { 0: 'Tất cả', 1: 'Pre (cơ bản)', 2: 'A (trung bình)' }, sel = { c: '', l: 0 };
  try { sel = JSON.parse(sessionStorage.getItem('p5.sel')) || sel; } catch (e) {}
  function get() { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { return {}; } }
  function put(id, v) { var m = get(); m[id] = v; try { localStorage.setItem(K, JSON.stringify(m)); } catch (e) {} }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pool() { return Q.filter(function (x) { return (!sel.c || x.c === sel.c) && (!sel.l || x.l === sel.l); }); }

  function home() {
    document.title = 'Luyện Part 5 · Minto English TOEIC';
    var m = get(), done = 0, bad = 0, h = '<header><a class="mback" href="./">← Trang chủ</a><h1>Luyện Part 5</h1><p>Điền vào câu, giống Part 5 trong đề thật. Mỗi câu có các bước giải bằng tiếng Việt: nhìn chỗ nào trước, loại đáp án nào, vì sao.</p></header>';
    Q.forEach(function (x) { if (x.id in m) { done++; if (!m[x.id]) bad++; } });
    h += '<div class="card"><p class="lbl2">Dạng câu</p><div class="chips" data-k="c"><button type="button" data-v="">Trộn tất cả</button>' + Object.keys(C).map(function (k) { return '<button type="button" data-v="' + k + '">' + esc(C[k]) + '</button>'; }).join('') + '</div>' +
      '<p class="lbl2">Trình độ</p><div class="chips" data-k="l">' + [0, 1, 2].map(function (k) { return '<button type="button" data-v="' + k + '">' + LV[k] + '</button>'; }).join('') + '</div>' +
      '<div class="row" style="margin-top:6px"><a class="btn" href="#lam">Làm ' + Math.min(N, pool().length) + ' câu</a>' + (bad ? '<a class="btn alt" href="#sai">Làm lại ' + bad + ' câu sai</a>' : '') + '</div><p class="hint" style="margin:10px 0 0">Có ' + pool().length + ' câu hợp lựa chọn. Câu chưa làm sẽ ra trước.</p></div>';
    h += '<h2>Tiến độ theo dạng</h2><p>Tính theo lần làm gần nhất của mỗi câu.</p><div class="pts">' + Object.keys(C).map(function (k) {
      var qs = Q.filter(function (x) { return x.c === k; }), d = 0, r = 0; qs.forEach(function (x) { if (x.id in m) { d++; if (m[x.id]) r++; } });
      return '<a class="pt" href="#" data-c="' + k + '"><b>' + esc(C[k]) + '</b><span>' + (d ? 'Đúng ' + r + '/' + d + ' câu đã làm · còn ' + (qs.length - d) + ' câu mới' : qs.length + ' câu') + '</span><span class="bar g" style="display:block"><i style="width:' + Math.round(d ? r / qs.length * 100 : 0) + '%"></i></span></a>'; }).join('') + '</div>';
    h += '<h2>Mẹo nhanh</h2><div class="card"><p style="margin:0 0 6px"><b>Nhìn đáp án trước.</b> Bốn từ cùng gốc là câu từ loại: chỉ cần nhìn từ ngay trước và ngay sau chỗ trống, không cần dịch cả câu.</p><p style="margin:0">Các đáp án là bốn từ khác nghĩa thì mới cần đọc cả câu.</p></div>' +
      '<div class="row" style="margin:14px 0 0"><a class="btn alt" href="bay.html#p5">🪤 Luyện bẫy Part 5</a><a class="btn alt" href="nen.html">Kiến thức nền</a></div>' + (done ? '<p class="hint">Đã làm ' + done + '/' + Q.length + ' câu.</p>' : '');
    app.innerHTML = h; window.scrollTo(0, 0);
    [].forEach.call(app.querySelectorAll('.chips'), function (g) {
      var k = g.getAttribute('data-k');
      [].forEach.call(g.querySelectorAll('button'), function (b) {
        var v = k === 'l' ? +b.getAttribute('data-v') : b.getAttribute('data-v'); b.setAttribute('aria-pressed', sel[k] === v);
        b.onclick = function () { sel[k] = v; try { sessionStorage.setItem('p5.sel', JSON.stringify(sel)); } catch (e) {} home(); };
      });
    });
    [].forEach.call(app.querySelectorAll('[data-c]'), function (a) { a.onclick = function (e) { e.preventDefault(); sel.c = a.getAttribute('data-c'); sel.l = 0; try { sessionStorage.setItem('p5.sel', JSON.stringify(sel)); } catch (x) {} location.hash = 'lam'; }; });
  }

  function play(kind) {
    var m = get(), list;
    if (kind === 'sai') list = shuf(Q.filter(function (x) { return m[x.id] === 0; })).slice(0, N);
    else list = shuf(pool()).sort(function (a, b) { var ra = a.id in m ? (m[a.id] ? 2 : 1) : 0, rb = b.id in m ? (m[b.id] ? 2 : 1) : 0; return ra - rb; }).slice(0, N);
    if (!list.length) { location.hash = ''; return; }
    var title = kind === 'sai' ? 'Làm lại câu sai' : (sel.c ? C[sel.c] : 'Trộn tất cả') + (sel.l ? ' · ' + LV[sel.l].split(' ')[0] : '');
    document.title = title + ' · Luyện Part 5';
    var i = 0, right = 0, wrongC = {}; show();
    function show() {
      var x = list[i], ord = shuf([0, 1, 2, 3]);
      var h = '<header style="padding-bottom:0"><a class="mback" href="#">← Luyện Part 5</a><h1 style="font-size:26px">' + esc(title) + '</h1></header><div class="hud"><span>Câu ' + (i + 1) + '/' + list.length + '</span><span class="bar g"><i style="width:' + Math.round(i / list.length * 100) + '%"></i></span></div>' +
        '<div class="card" id="u"><p class="hint" style="margin:0">' + esc(C[x.c]) + ' · ' + (x.l === 1 ? 'Pre' : 'A') + '</p><p class="qt" lang="en">' + esc(x.s).replace('____', '<b>_______</b>') + '</p><div class="ops">' +
        ord.map(function (j, z) { return '<button type="button" class="op" data-j="' + j + '"><span class="L">' + 'ABCD'[z] + '</span><span lang="en">' + esc(x.o[j][0]) + '</span></button>'; }).join('') + '</div><div id="ex"></div></div><div class="next" id="nx" hidden><button type="button" class="btn">' + (i < list.length - 1 ? 'Câu tiếp theo →' : 'Xem kết quả') + '</button></div>';
      app.innerHTML = h; window.scrollTo(0, 0);
      var bs = [].slice.call(app.querySelectorAll('.op'));
      bs.forEach(function (b) {
        b.onclick = function () {
          var j = +b.getAttribute('data-j'), ok = j === 0; put(x.id, ok ? 1 : 0); if (ok) right++; else wrongC[x.c] = (wrongC[x.c] || 0) + 1;
          if (window.MCOMBO) MCOMBO(ok, b);
          bs.forEach(function (y) { var jj = +y.getAttribute('data-j'); y.disabled = true; if (jj === 0) y.classList.add('right'); else if (jj === j) y.classList.add('wrong'); y.lastChild.innerHTML = esc(x.o[jj][0]) + '<small>' + esc(x.o[jj][1]) + '</small>'; });
          app.querySelector('.qt').insertAdjacentHTML('beforeend', '<span class="vi" style="display:block">' + esc(x.vi) + '</span>');
          document.getElementById('ex').innerHTML = '<div class="hit' + (ok ? '' : ' no') + '"><b>' + (ok ? 'Chính xác!' : 'Chưa đúng. Đáp án là ' + esc(x.o[0][0]) + '.') + '</b></div><div class="steps"><b>Các bước giải</b><ol>' + x.st.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol></div>';
          var nx = document.getElementById('nx'); nx.hidden = false;
          nx.firstChild.onclick = function () { i++; if (i < list.length) show(); else end(); };
        };
      });
    }
    function end() {
      var ws = Object.keys(wrongC).sort(function (a, b) { return wrongC[b] - wrongC[a]; });
      app.innerHTML = '<header><a class="mback" href="#">← Luyện Part 5</a></header><div class="card res">' + (window.MMINT ? MMINT(right === list.length ? 'love' : right >= list.length * .7 ? 'cheer' : 'think') : '') + '<div class="sc">' + right + '/' + list.length + '</div><p>' + (right === list.length ? 'Đúng hết, giỏi quá!' : 'Câu sai đã được lưu để làm lại.') + '</p>' +
        (ws.length ? '<p class="hint">Sai nhiều nhất: ' + ws.map(function (k) { return esc(C[k]) + ' (' + wrongC[k] + ')'; }).join(', ') + '</p>' : '') +
        '<div class="row"><button type="button" class="btn" id="re">Làm lượt nữa</button><a class="btn alt" href="#">Đổi dạng câu</a></div></div>';
      window.scrollTo(0, 0); document.getElementById('re').onclick = function () { play(kind); };
      if (right === list.length && window.MCONFETTI) MCONFETTI();
    }
  }
  function route() { var h = location.hash.slice(1); if (h === 'lam' || h === 'sai') play(h); else home(); }
  addEventListener('hashchange', route); route();
})();
