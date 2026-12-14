window.ETSCFG = { SCRIPT_URL: 'https://script.google.com/macros/s/AKfycby3_45o2Zn3FMEMrVAg9nBCiQEIUvU9HgQxI2ZZtwJ4oUQ_bqXxj1vN0kL6cvhbDQCx/exec' };
// Đề cần đăng nhập Google: nội dung ở Firestore de/{t} (không có data/t{t}.js trong repo). Xem README mục "Đề cần đăng nhập".
window.MT_GATED = [21, 22, 23, 24, 25, 26, 27, 28, 29, 30].concat(Array.from({ length: 30 }, function (_, i) { return 31 + i; })).concat([61, 62, 261, 262, 263]); // 31–60: YBM Vol 1–3; 61–62: Exam Master 3, 4 (lớp TOEIC A)
// Audio/hình của một số đề nằm ở repo toeic-2 (web chính gần giới hạn 1 GB): 21–26 (Listening TOEIC 1000 Test 1–6) và mọi đề > 200.
window.MT_BASE = function (t) { return (t > 200 || (t >= 21 && t <= 26)) ? '/toeic-2/' : ''; };
