/* "Câu hỏi hôm nay" trên trang chủ: 1 câu Part 5 tự soạn, đổi mỗi ngày, chọn là biết đúng sai + giải thích.
   Mỗi câu gắn với một bài Kiến thức nền (nen.html#id) để học tiếp. */
(function () {
  var box = document.getElementById('try1'); if (!box) return;
  var Q = [
    { q: 'The new printer is ___ faster than the old one.', o: ['much', 'very', 'more', 'most'], a: 0, x: 'Trước so sánh hơn (faster) dùng much / far / a lot để nhấn mạnh. Không dùng "very" trước so sánh hơn.', n: 'so-sanh', t: 'So sánh' },
    { q: 'Please submit your report ___ Friday afternoon.', o: ['in', 'by', 'at', 'until'], a: 1, x: '"by + thời điểm" = hạn chót, chậm nhất là lúc đó. "until" là kéo dài liên tục tới lúc đó (stay until Friday).', n: 'gioi-tu-thoi-gian-noi-chon', t: 'Giới từ thời gian' },
    { q: 'Ms. Tran asked her assistant to book the meeting room for ___.', o: ['she', 'her', 'hers', 'herself'], a: 1, x: 'Sau giới từ "for" cần đại từ tân ngữ → her. "herself" chỉ dùng khi chủ ngữ và tân ngữ là cùng một người (Ms. Tran booked it for herself).', n: 'dai-tu', t: 'Đại từ' },
    { q: 'All employees must wear their badges ___ they are in the building.', o: ['during', 'while', 'because of', 'despite'], a: 1, x: 'Sau chỗ trống là một mệnh đề (they are…) nên cần liên từ → while. "during", "because of", "despite" là giới từ, chỉ đi với danh từ.', n: 'lien-tu-gioi-tu-de-nham', t: 'Liên từ / giới từ' },
    { q: 'The marketing team has ___ finished the product brochure.', o: ['already', 'yet', 'still', 'ever'], a: 0, x: 'Câu khẳng định thì hiện tại hoàn thành, "đã … rồi" → already. "yet" dùng trong câu phủ định / câu hỏi.', n: 'thi-hien-tai', t: 'Thì hiện tại hoàn thành' },
    { q: 'Customers can return items ___ they keep the original receipt.', o: ['as long as', 'unless', 'even though', 'so that'], a: 0, x: '"as long as" = miễn là. Nghĩa: được trả hàng miễn là còn giữ hóa đơn. "unless" = trừ khi, làm câu ngược nghĩa.', n: 'cau-dieu-kien', t: 'Liên từ điều kiện' },
    { q: 'The conference will be held in Da Nang, ___ is famous for its beaches.', o: ['who', 'which', 'where', 'what'], a: 1, x: 'Thay cho danh từ chỉ vật / nơi chốn (Da Nang) và đứng làm chủ ngữ cho "is" → which. "where" phải theo sau là một mệnh đề đủ chủ ngữ (where tourists relax).', n: 'menh-de-quan-he', t: 'Mệnh đề quan hệ' },
    { q: 'The manager decided ___ two more staff members next month.', o: ['hire', 'hiring', 'to hire', 'hired'], a: 2, x: 'decide + to V. Nhớ nhóm động từ đi với to V: decide, plan, hope, agree, offer, refuse.', n: 'to-v-hay-v-ing', t: 'To V / V-ing' },
    { q: 'Our sales figures were ___ higher this quarter than last quarter.', o: ['significant', 'significance', 'significantly', 'signify'], a: 2, x: 'Bổ nghĩa cho tính từ so sánh "higher" cần trạng từ → significantly (đáng kể).', n: 'tu-loai-vi-tri', t: 'Từ loại' },
    { q: 'The renovation of the lobby ___ by the end of May.', o: ['completes', 'will complete', 'will be completed', 'is completing'], a: 2, x: 'Việc sửa sảnh không tự hoàn thành, nó "được hoàn thành" → bị động tương lai: will be + V3.', n: 'cau-bi-dong', t: 'Câu bị động' },
    { q: 'Each of the applicants ___ a short interview with the director.', o: ['have', 'has', 'are having', 'were'], a: 1, x: '"Each of + danh từ số nhiều" vẫn tính là số ít → has.', n: 'hoa-hop-chu-ngu-dong-tu', t: 'Hòa hợp chủ ngữ – động từ' },
    { q: 'Visitors are reminded that photography is not allowed ___ the museum.', o: ['inside', 'between', 'among', 'onto'], a: 0, x: 'inside = bên trong (một nơi). "between" giữa hai thứ, "among" giữa nhiều người / vật.', n: 'gioi-tu-thoi-gian-noi-chon', t: 'Giới từ nơi chốn' },
    { q: 'The instructions were so ___ that everyone finished the task early.', o: ['confusing', 'clear', 'clearly', 'clarity'], a: 1, x: 'Sau "so" và động từ "were" cần tính từ. Hai tính từ thì chọn theo nghĩa: hướng dẫn rõ ràng nên ai cũng xong sớm → clear.', n: 'tu-loai-vi-tri', t: 'Từ loại + nghĩa' },
    { q: 'If the package ___ before noon, we will ship it today.', o: ['arrive', 'arrives', 'will arrive', 'arrived'], a: 1, x: 'Câu điều kiện loại 1: If + hiện tại đơn, will + V. Chủ ngữ số ít (the package) → arrives.', n: 'cau-dieu-kien', t: 'Câu điều kiện loại 1' }
  ];
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var d = new Date(), day = Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5), k = day % Q.length, q = Q[k], KEY = 'mt.try1';
  var seen = null; try { seen = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  box.innerHTML = '<div class="try-h"><span class="try-k">☕ Câu hỏi hôm nay · Part 5</span><span class="try-t">' + esc(q.t) + '</span></div>' +
    '<p class="try-q">' + esc(q.q).replace('___', '<b>_______</b>') + '</p><div class="try-o">' +
    q.o.map(function (o, j) { return '<button type="button" data-j="' + j + '"><i>' + 'ABCD'[j] + '</i>' + esc(o) + '</button>'; }).join('') + '</div><div class="try-x" aria-live="polite"></div>';
  function show(j, save) {
    var ok = j === q.a;
    [].forEach.call(box.querySelectorAll('.try-o button'), function (b) { var jj = +b.dataset.j; b.disabled = true; if (jj === q.a) b.classList.add('ok'); else if (jj === j) b.classList.add('no'); });
    box.querySelector('.try-x').innerHTML = '<p><b class="' + (ok ? 'g' : 'r') + '">' + (ok ? 'Chính xác! 🎉' : 'Chưa đúng, đáp án là ' + 'ABCD'[q.a] + '.') + '</b> ' + esc(q.x) + '</p>' +
      '<div class="try-a"><a href="nen.html#' + q.n + '">📗 Học bài: ' + esc(q.t) + '</a><a href="mini.html">🔥 Làm thêm 20 câu (đề mini)</a></div><small>Mai có câu mới nhé.</small>';
    if (save) { try { localStorage.setItem(KEY, JSON.stringify({ d: day, j: j })); } catch (e) {} if (window.MCOMBO) try { MCOMBO(ok, box.querySelector('[data-j="' + j + '"]')); } catch (e) {} }
  }
  [].forEach.call(box.querySelectorAll('.try-o button'), function (b) { b.onclick = function () { show(+b.dataset.j, true); }; });
  if (seen && seen.d === day) show(seen.j, false);
})();
