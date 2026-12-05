/* Draws each chalk drawing once, when it comes into view. Content is complete without this file:
   the stylesheet only hides strokes while html has the class "js" and motion is welcome. */
(function () {
  window.__chalk = true;
  var root = document.documentElement;
  if (!root.classList.contains('js')) return;
  var items = document.querySelectorAll('[data-draw]');
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still || !('IntersectionObserver' in window)) {
    for (var i = 0; i < items.length; i++) items[i].classList.add('is-drawn');
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('is-drawn'); io.unobserve(e.target); }
    });
  }, { threshold: 0.35 });
  for (var j = 0; j < items.length; j++) io.observe(items[j]);
  /* A figure taller than the window can never be 35% visible: draw it once its top is well in view. */
  window.addEventListener('scroll', function check() {
    var h = window.innerHeight;
    for (var k = 0; k < items.length; k++) {
      var el = items[k];
      if (el.classList.contains('is-drawn')) continue;
      var r = el.getBoundingClientRect();
      if (r.height > h * 0.9 && r.top < h * 0.6 && r.bottom > 0) { el.classList.add('is-drawn'); io.unobserve(el); }
    }
  }, { passive: true });
})();
