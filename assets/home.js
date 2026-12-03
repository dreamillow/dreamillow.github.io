/* The static home page: the featured-games carousel (a scroll-snap strip: it swipes without this script; here it gets
   dots, arrows and a slow autoplay) and the header's line once the page scrolls. Idle in the village view. */
(function () {
  "use strict";
  if (document.documentElement.getAttribute("data-view") === "village") return;

  var nav = document.querySelector(".nav");
  function onScroll() { if (nav) nav.classList.toggle("is-scrolled", window.pageYOffset > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var carousel = document.querySelector(".carousel");
  if (!carousel) return;
  var track = carousel.querySelector(".slides");
  var slides = track.querySelectorAll(".slide");
  var dots = carousel.querySelectorAll(".dot");
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var index = 0, timer = 0, paused = false;

  function show(i) {
    index = (i + slides.length) % slides.length;
    track.scrollTo({ left: index * track.clientWidth, behavior: reduced ? "auto" : "smooth" });
    mark();
  }
  function mark() {
    for (var k = 0; k < dots.length; k++) dots[k].setAttribute("aria-current", k === index ? "true" : "false");
  }
  var settle = 0;
  track.addEventListener("scroll", function () {
    clearTimeout(settle);
    settle = setTimeout(function () { index = Math.round(track.scrollLeft / Math.max(1, track.clientWidth)); mark(); }, 80);
  }, { passive: true });
  for (var d = 0; d < dots.length; d++) {
    dots[d].addEventListener("click", function (e) { show(Number(e.currentTarget.getAttribute("data-index"))); restart(); });
  }
  carousel.querySelector(".prev").addEventListener("click", function () { show(index - 1); restart(); });
  carousel.querySelector(".next").addEventListener("click", function () { show(index + 1); restart(); });
  carousel.addEventListener("mouseenter", function () { paused = true; });
  carousel.addEventListener("mouseleave", function () { paused = false; });
  carousel.addEventListener("focusin", function () { paused = true; });
  carousel.addEventListener("focusout", function () { paused = false; });

  function restart() {
    clearInterval(timer);
    if (reduced) return;
    timer = setInterval(function () { if (!paused && !document.hidden) show(index + 1); }, 5000);
  }
  mark();
  restart();
})();
