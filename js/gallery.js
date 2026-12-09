/* 고객 설치 후기 라이트박스
   - 사례 카드(.case-card) 안의 [data-src]를 순서대로 모아 src 기준 중복 제거
   - 클릭한 버튼의 src와 일치하는 위치부터 표시
   - 키보드: ← → 이동, ESC 닫기
*/
(function () {
  'use strict';

  var lightbox = document.getElementById('lightbox');
  if (!lightbox) return;

  var lbImage = document.getElementById('lightbox-image');
  var lbCaption = document.getElementById('lightbox-caption');
  var lbCounter = document.getElementById('lightbox-counter');
  var btnPrev = document.getElementById('lightbox-prev');
  var btnNext = document.getElementById('lightbox-next');
  var btnClose = document.getElementById('lightbox-close');

  var items = [];
  var index = 0;
  var lastFocused = null;

  function render() {
    var item = items[index];
    if (!item) return;

    lbImage.src = item.src;
    lbImage.alt = item.caption;
    lbCaption.textContent = item.caption;
    lbCounter.textContent = (index + 1) + ' / ' + items.length;

    var multiple = items.length > 1;
    btnPrev.classList.toggle('hidden', !multiple);
    btnNext.classList.toggle('hidden', !multiple);
    btnPrev.disabled = index === 0;
    btnNext.disabled = index === items.length - 1;

    // 이전/다음 이미지를 미리 받아 두어 이동 시 깜빡임 최소화
    [items[index - 1], items[index + 1]].forEach(function (neighbor) {
      if (neighbor) {
        var pre = new Image();
        pre.src = neighbor.src;
      }
    });
  }

  function open(list, startIndex) {
    items = list;
    index = Math.min(Math.max(startIndex, 0), list.length - 1);
    lastFocused = document.activeElement;

    render();
    lightbox.classList.remove('hidden');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    btnClose.focus();
  }

  function close() {
    lightbox.classList.add('hidden');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }

  function step(delta) {
    var next = index + delta;
    if (next < 0 || next >= items.length) return;
    index = next;
    render();
  }

  document.querySelectorAll('.case-card').forEach(function (card) {
    var triggers = Array.prototype.slice.call(card.querySelectorAll('[data-src]'));
    if (!triggers.length) return;

    // 같은 사진이 대표 이미지/썸네일/전체보기 버튼에 중복 등장하므로 src 기준으로 1회만 담는다
    var list = [];
    var seen = {};

    triggers.forEach(function (el) {
      var src = el.getAttribute('data-src');
      if (!src || seen[src]) return;
      seen[src] = true;
      list.push({
        src: src,
        caption: el.getAttribute('data-caption') || ''
      });
    });

    triggers.forEach(function (el) {
      el.addEventListener('click', function () {
        var src = el.getAttribute('data-src');
        var startIndex = 0;
        for (var i = 0; i < list.length; i++) {
          if (list[i].src === src) { startIndex = i; break; }
        }
        open(list, startIndex);
      });
    });
  });

  btnPrev.addEventListener('click', function () { step(-1); });
  btnNext.addEventListener('click', function () { step(1); });
  btnClose.addEventListener('click', close);

  lightbox.addEventListener('click', function (event) {
    if (event.target === lightbox) close();
  });

  document.addEventListener('keydown', function (event) {
    if (lightbox.classList.contains('hidden')) return;
    if (event.key === 'Escape') close();
    else if (event.key === 'ArrowLeft') step(-1);
    else if (event.key === 'ArrowRight') step(1);
  });
})();
