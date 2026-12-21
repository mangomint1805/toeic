/* Tạo data/p5.js từ tools/p5-src.js. Chạy: node tools/p5-build.js */
const { Q, CATS } = require('./p5-src.js'), fs = require('fs'), n = {};
const out = Q.map(x => { n[x.c] = (n[x.c] || 0) + 1; return { id: x.c + n[x.c], c: x.c, l: x.l, s: x.s, vi: x.vi, o: x.o, st: x.st }; });
fs.writeFileSync(__dirname + '/../data/p5.js', '/* Tạo tự động từ tools/p5-src.js bằng tools/p5-build.js — sửa ở file nguồn. Đáp án đúng là o[0]; trang tự xáo vị trí. */\nwindow.P5SET=' + JSON.stringify({ cats: CATS, qs: out }) + ';\n');
console.log(out.length);
