/* Homepage loading transition: the headline arrives letter by letter (pink, small bounce),
   then everything else fades in one by one. Selected work waits, and only fades in when
   someone jumps to it from the menu before having scrolled there.
   The inline script in <head> adds .intro, which hides these parts until this runs. */
(function () {
  var root = document.documentElement;
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches || !document.body.animate;
  var LETTER = 32, ITEM = 130;

  function all(sel) { return [].slice.call(document.querySelectorAll(sel)); }

  /* fill "backwards" keeps each part hidden until its turn, then leaves its own styles alone */
  function fade(els, start, rise) {
    els.forEach(function (el, i) {
      el.animate(
        rise ? [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }]
             : [{ opacity: 0 }, { opacity: 1 }],
        { duration: 500, delay: start + i * ITEM, easing: "ease-out", fill: "backwards" });
    });
  }

  function type(h1) {
    var text = h1.textContent, n = 0, last;
    var ink = getComputedStyle(h1).color;
    h1.setAttribute("aria-label", text);
    h1.textContent = "";
    text.split(" ").forEach(function (word, w) {
      if (w) h1.appendChild(document.createTextNode(" "));
      var box = document.createElement("span");
      box.setAttribute("aria-hidden", "true");
      box.style.cssText = "display:inline-block;white-space:nowrap";
      word.split("").forEach(function (ch) {
        var s = document.createElement("span");
        s.textContent = ch;
        s.style.display = "inline-block";
        box.appendChild(s);
        last = s.animate([
          { opacity: 0, transform: "translateY(.35em)", color: "#F0ABCE" },
          { opacity: 1, transform: "translateY(-.1em)", color: "#F0ABCE", offset: .5 },
          { opacity: 1, transform: "translateY(.035em)", color: "#F0ABCE", offset: .72 },
          { opacity: 1, transform: "none", color: ink }
        ], { duration: 520, delay: n++ * LETTER, easing: "ease-out", fill: "backwards" });
      });
      h1.appendChild(box);
    });
    /* then put the plain text back */
    last.onfinish = function () { h1.textContent = text; h1.removeAttribute("aria-label"); };
    return n * LETTER;
  }

  var played = false;
  function play() {
    if (played) return;
    played = true;
    if (!root.classList.contains("intro")) return;
    var after = type(document.querySelector(".hero h1")) + 150;
    fade(all(".hero .lede, .home-research .subhead, .home-research .rq, .home-research .themes li, .home-research .cite"), after, true);
    /* opacity only: the page measures the menu's position to line the headline up with it */
    fade(all(".sb__id, .sb__nav li, .sb__card, .sb__foot"), after, false);
    root.classList.remove("intro");
  }
  /* wait for the fonts so letters don't change shape mid-way, but never for long */
  if (root.classList.contains("intro")) {
    document.fonts.ready.then(play);
    setTimeout(play, 1200);
  }

  /* Selected work: fade in on a direct jump */
  var work = document.getElementById("projects");
  if (!work || still) return;
  var seen = false;
  function reveal(wait) {
    if (seen) return;
    seen = true;
    fade(all("#projects h2, #projects .card"), wait, true);
  }
  all('a[href="#projects"]').forEach(function (a) {
    a.addEventListener("click", function () { reveal(150); });
  });
  if (location.hash === "#projects") reveal(150);
  if (window.IntersectionObserver) {
    var io = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { seen = true; io.disconnect(); }
    }, { rootMargin: "0px 0px -35% 0px" });
    /* wait a frame so a click or #projects arrival is handled first */
    requestAnimationFrame(function () { io.observe(work); });
  }
})();
