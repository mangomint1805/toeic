/* Audio + hình mã hoá cho đề sách có bản quyền (đề cần đăng nhập).
   File trên GitHub là <đường dẫn gốc>.x = 12 byte IV + dữ liệu AES-GCM. Khoá (D.mk, base64) nằm trong nội dung đề ở
   Firestore nên chỉ ai đăng nhập mới mở được. test.js gọi MX.init(D.mk); phần tử có data-x="<url gốc>" tự được gắn src
   (blob:) khi xuất hiện trên trang; MX.get(url) trả url blob đã giải mã (hoặc null), MX.url(url) trả Promise. */
(function () {
  'use strict';
  if (window.MX) return;
  var KEY = null, CACHE = {}, DONE = {}, Q = [], RUN = 0;
  var MIME = { mp3: 'audio/mpeg', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png' };
  function b64(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function load(url) {
    if (CACHE[url]) return CACHE[url];
    CACHE[url] = KEY.then(function (k) {
      return fetch(url + '.x').then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); }).then(function (buf) {
        return crypto.subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(buf, 0, 12) }, k, new Uint8Array(buf, 12));
      });
    }).then(function (plain) {
      var ext = (url.split('?')[0].split('.').pop() || '').toLowerCase();
      var u = URL.createObjectURL(new Blob([plain], { type: MIME[ext] || 'application/octet-stream' }));
      DONE[url] = u; return u;
    });
    CACHE[url].catch(function () { delete CACHE[url]; });
    return CACHE[url];
  }
  // hàng đợi: tối đa 4 file tải cùng lúc
  function pump() {
    while (RUN < 4 && Q.length) {
      var j = Q.shift(); RUN++;
      load(j.url).then(j.ok, j.no).then(function () { RUN--; pump(); });
    }
  }
  function url(u) { if (DONE[u]) return Promise.resolve(DONE[u]); return new Promise(function (ok, no) { Q.push({ url: u, ok: ok, no: no }); pump(); }); }
  function fill(el) {
    if (el._mx) return; el._mx = 1;
    var u = el.getAttribute('data-x');
    url(u).then(function (b) { el.src = b; }, function () { el._mx = 0; if (el.tagName === 'IMG') el.alt = 'Không tải được hình (thử tải lại trang)'; });
  }
  function scan(root) {
    if (!KEY || !root || !root.querySelectorAll) return;
    if (root.hasAttribute && root.hasAttribute('data-x')) fill(root);
    [].forEach.call(root.querySelectorAll('[data-x]'), fill);
  }
  window.MX = {
    on: false,
    init: function (mk) {
      if (!mk || KEY) return;
      if (!(window.crypto && crypto.subtle)) { alert('Trình duyệt này không mở được audio của đề. Hãy dùng Chrome hoặc Safari bản mới.'); return; }
      MX.on = true;
      KEY = crypto.subtle.importKey('raw', b64(mk), 'AES-GCM', false, ['decrypt']);
      new MutationObserver(function (ms) { ms.forEach(function (m) { [].forEach.call(m.addedNodes, scan); }); }).observe(document.documentElement, { childList: true, subtree: true });
      scan(document.body);
    },
    url: url,
    get: function (u) { return DONE[u] || null; },
    attr: function (tag, u) { return MX.on ? ' data-x="' + u + '"' : ' ' + tag + '="' + u + '"'; }
  };
})();
