/* Click and drag sparkles: the three pixel shapes drawn under the wand cursor.
   A click bursts from the point; holding the button and moving leaves a short trail. */
(function () {
  var SHAPES = [
    [[0,0],[1,0],[0,1],[1,1]],                                 /* block */
    [[0,0],[3,0],[1,1],[2,1],[1,2],[2,2],[0,3],[3,3]],         /* cross */
    [[1,0],[2,0],[0,1],[3,1],[0,2],[3,2],[1,3],[2,3]]          /* ring */
  ];
  var COLORS = ["#EBB005", "#FFD566", "#F0ABCE"];
  var CELL = 3; /* screen pixels per art pixel */
  var calm = matchMedia("(prefers-reduced-motion: reduce)");

  function sparkle(shape, color) {
    var size = shape.some(function (p) { return p[0] > 1; }) ? 4 : 2;
    var rects = shape.map(function (p) {
      return '<rect x="' + p[0] + '" y="' + p[1] + '" width="1" height="1"/>';
    }).join("");
    var el = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    el.setAttribute("viewBox", "0 0 " + size + " " + size);
    el.setAttribute("width", size * CELL);
    el.setAttribute("height", size * CELL);
    el.setAttribute("aria-hidden", "true");
    el.setAttribute("shape-rendering", "crispEdges");
    el.style.cssText = "position:fixed;left:0;top:0;pointer-events:none;z-index:99;overflow:visible;fill:" + color;
    el.innerHTML = rects;
    return el;
  }

  function burst(x, y) {
    var COUNT = 7, turn = Math.random() * Math.PI * 2;
    for (var i = 0; i < COUNT; i++) {
      var el = sparkle(SHAPES[i % SHAPES.length], COLORS[(i + 1) % COLORS.length]);
      var angle = turn + i / COUNT * Math.PI * 2, far = 22 + Math.random() * 16;
      var half = el.getAttribute("width") / 2;
      var from = "translate(" + (x - half) + "px," + (y - half) + "px)";
      var to = "translate(" + Math.round(x - half + Math.cos(angle) * far) + "px," +
                              Math.round(y - half + Math.sin(angle) * far) + "px)";
      document.body.appendChild(el);
      /* stepped, so it moves like frames of pixel art */
      el.animate(
        [{ transform: from, opacity: 1 }, { transform: to, opacity: 1, offset: 0.7 }, { transform: to, opacity: 0 }],
        { duration: 480, easing: "steps(8, end)", fill: "forwards" }
      ).onfinish = el.remove.bind(el);
    }
  }

  var GAP = 16;            /* pixels of travel between trail sparkles */
  var last = null, n = 0;  /* last trail point while the button is held */

  /* one trail sparkle: appears beside the path, drifts down a little, fades */
  function drop(x, y) {
    var el = sparkle(SHAPES[n % SHAPES.length], COLORS[(n + 1) % COLORS.length]);
    n++;
    var half = el.getAttribute("width") / 2;
    var px = Math.round(x - half + (Math.random() - 0.5) * 14), py = Math.round(y - half + (Math.random() - 0.5) * 14);
    document.body.appendChild(el);
    el.animate(
      [{ transform: "translate(" + px + "px," + py + "px)", opacity: 1 },
       { transform: "translate(" + px + "px," + (py + 9) + "px)", opacity: 1, offset: 0.6 },
       { transform: "translate(" + px + "px," + (py + 14) + "px)", opacity: 0 }],
      { duration: 600, easing: "steps(7, end)", fill: "forwards" }
    ).onfinish = el.remove.bind(el);
  }

  addEventListener("pointerdown", function (e) {
    if (e.button !== 0 || calm.matches) return;
    last = { x: e.clientX, y: e.clientY };
    burst(last.x, last.y);
  }, { passive: true });

  addEventListener("pointermove", function (e) {
    if (!last) return;
    if (!(e.buttons & 1)) { last = null; return; }
    var dx = e.clientX - last.x, dy = e.clientY - last.y, dist = Math.hypot(dx, dy);
    if (dist < GAP) return;
    /* fill the whole stretch, so a fast drag leaves no holes */
    var steps = Math.min(Math.floor(dist / GAP), 12);
    for (var i = 1; i <= steps; i++) drop(last.x + dx * i / steps, last.y + dy * i / steps);
    last = { x: e.clientX, y: e.clientY };
  }, { passive: true });

  function stop() { last = null; }
  addEventListener("pointerup", stop);
  addEventListener("pointercancel", stop);
  addEventListener("blur", stop);
  /* dragging a link or picture would otherwise take over and end the trail */
  addEventListener("dragstart", function (e) { if (!calm.matches) e.preventDefault(); });
})();
