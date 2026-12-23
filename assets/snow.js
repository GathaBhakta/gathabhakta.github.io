/* Seasonal snow, through 25 January 2027 (it switches itself off after that; preview a day with ?date=YYYY-MM-DD).
   - The arrival shower (homepage only) just falls. Snow made with the "Snow Day!" button settles into drifts
     beside the sidebar. At the end of the page it rests on the footer line.
     Homepage only: add this script and its button to no other page.
   - A full drift reaches LOW of the screen height, and a snowman stands on it.
   - Snow made after that is held back, and falls when the visitor reaches the end of the page,
     where the drift may reach HIGH of the screen height.
   - Hovering brushes away a little at a time. Everything is drawn in STEP px pixels. */
(function () {
  var asked = new URLSearchParams(location.search).get("date");
  var today = asked ? new Date(asked + "T12:00:00") : new Date();
  if (today >= new Date(2027, 0, 26)) return;

  var button = document.getElementById("snow");
  if (!button) return;
  var home = document.getElementById("index"), side = document.querySelector(".sb");
  if (!home) return; /* homepage only */
  var calm = matchMedia("(prefers-reduced-motion: reduce)");

  var SHAPES = [
    [[0,0]],
    [[1,0],[0,1],[1,1],[2,1],[1,2]],
    [[0,0],[2,0],[4,0],[1,1],[2,1],[3,1],[0,2],[1,2],[2,2],[3,2],[4,2],[1,3],[2,3],[3,3],[0,4],[2,4],[4,4]]
  ];
  var COLORS = ["#9DBBDB", "#B9CDE6", "#F0ABCE"];
  var SNOW = "#FDF0F4", CREST = "#F6DDE6";
  var LOW = .15, HIGH = .5;              /* share of the screen height */
  var STEP = 4, DROP = 3, SPREAD = 48;
  var PRESS = 110, QUEUE = 1500;         /* flakes per button press, and the most that can wait */
  var RESERVE = 500;                     /* held-back flakes that make a full end-of-page drift */
  var BRUSH = 32, DEPTH = 8, SHARE = .01; /* one hover shaves at most DEPTH px, and about SHARE of the snow */

  function layer(z) {
    var c = document.createElement("canvas");
    c.setAttribute("aria-hidden", "true");
    c.style.cssText = "position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:" + z;
    document.body.appendChild(c);
    return c.getContext("2d");
  }
  var ground = layer(39), air = layer(40);

  var flakes = [], base = [], wiped = [], left = 0, H = 0;
  var reserve = 0, rise = 0, man = null;
  var footer = document.querySelector(".content footer"), lifted = 0;
  /* how far the footer reaches up into the screen: the drift stands on top of it */
  function lift() { return footer ? Math.max(0, Math.round(innerHeight - footer.getBoundingClientRect().top)) : 0; }
  var frame = 0, then = 0, queue = 0, due = 0, shower = 0, showerDue = 0;

  /* the tallest each column may get: slow waves, so it settles into slopes rather than a flat band */
  function low(i) {
    var x = i * STEP;
    return H * LOW * (.62 + .24 * Math.sin(x / 173 + 1.3) + .14 * Math.sin(x / 61 + 4));
  }
  function high(i) {
    var x = i * STEP;
    return H * HIGH * (.8 + .13 * Math.sin(x / 211 + .6) + .07 * Math.sin(x / 73 + 2));
  }
  /* 1 under the snowman, fading to 0 either side */
  function under(i) {
    if (man === null) return 0;
    var half = manSize().w / 2, d = Math.abs(i * STEP - man * base.length * STEP) - half * .6;
    return d <= 0 ? 1 : Math.exp(-d * d / (half * half) * 3);
  }
  /* around the snowman the drift is held down, so that its head stops at the cap */
  function held(h, share, i) { return h - Math.max(0, h - (H * share - manSize().h + STEP)) * under(i); }
  function cap(i) { return held(low(i), LOW, i); }
  function extra(i) { return Math.max(0, Math.max(0, held(high(i), HIGH, i) - lifted - cap(i)) * (reserve / RESERVE) * rise - wiped[i]); }
  function height(i) { return (base[i] || 0) + extra(i); }
  function full() {
    var have = 0, room = 0;
    for (var i = 0; i < base.length; i++) { have += base[i]; room += low(i); }
    return room ? have / room : 0;
  }
  function atEnd() {
    var all = document.documentElement.scrollHeight;
    return all > innerHeight * 1.5 && scrollY + innerHeight >= all - 80;
  }

  function save() {
    try {
      sessionStorage.setItem("snowpile", JSON.stringify({ base: base.map(function (h) { return Math.round(h / H * 1000) / 1000; }), reserve: reserve, man: man }));
    } catch (e) {}
  }

  /* ── snowman ── */
  var INK = { O: "#E79BC0", W: "#FFFFFF", E: "#2C2018", C: "#E8925A", S: "#A84E6E", A: "#7A6453" };
  var ART = [
      "......OOOOOOO......",
      ".....OWWWWWWWO.....",
      "....OWWWWWWWWWO....",
      "....OWEEWWWEEWO....",
      "....OWEEWCWEEWO....",
      "....OWWWWCCCCWO....",
      "....OWWWWWWWWWO....",
      ".....OWWWWWWWO.....",
      ".....SSSSSSSSS.....",
      "......SSSSSSSSS....",
      ".....OWWWWWWWSS....",
      "A...OWWWWWWWWSSA..A",
      ".A.OWWWWWEWWWWWOAA.",
      "..AOWWWWWWWWWWWOA..",
      "..OWWWWWWWWWWWWWO..",
      "..OWWWWWWEWWWWWWO..",
      "..OWWWWWWWWWWWWWO..",
      "..OWWWWWWEWWWWWWO..",
      "...OWWWWWWWWWWWO...",
      "...OWWWWWWWWWWWO...",
      "....OOWWWWWWWOO....",
      "......OOOOOOO......"
  ];
  function manSize() {
    return { art: ART, w: ART[0].length * STEP, h: ART.length * STEP };
  }
  function snap(n) { return Math.floor((n + .01) / STEP) * STEP; }
  function drawMan() {
    if (man === null) return;
    var m = manSize(), mid = man * base.length * STEP, c = Math.min(base.length - 1, Math.floor(mid / STEP));
    var up = reserve ? rise : 0, roof = H * (LOW + (HIGH - LOW) * up) - m.h - lifted * up;
    var stand = Math.max(0, Math.min(snap(height(c)) - STEP, snap(roof)));
    var x0 = left + snap(mid - m.w / 2), y0 = innerHeight - lifted - stand - m.h;
    m.art.forEach(function (row, y) {
      for (var x = 0; x < row.length; x++) {
        if (row[x] === ".") continue;
        ground.fillStyle = INK[row[x]];
        ground.fillRect(x0 + x * STEP, y0 + y * STEP, STEP, STEP);
      }
    });
  }
  function build() {
    var s = manSize(), span = base.length * STEP;
    if (man !== null || span < s.w * 2 || full() < .9) return;
    man = (s.w + Math.random() * (span - s.w * 2)) / span;
    for (var i = 0; i < base.length; i++) base[i] = Math.min(base[i], cap(i));
  }

  function drawPile() {
    ground.clearRect(0, 0, innerWidth, innerHeight);
    lifted = lift();
    for (var i = 0; i < base.length; i++) {
      var h = snap(height(i));
      if (!h) continue;
      ground.fillStyle = SNOW;
      ground.fillRect(left + i * STEP, innerHeight - lifted - h, STEP, h);
      ground.fillStyle = CREST;
      ground.fillRect(left + i * STEP, innerHeight - lifted - h, STEP, STEP);
    }
    drawMan();
  }

  function size() {
    var r = window.devicePixelRatio || 1;
    [ground, air].forEach(function (ctx) {
      ctx.canvas.width = innerWidth * r;
      ctx.canvas.height = innerHeight * r;
      ctx.setTransform(r, 0, 0, r, 0, 0);
    });
    /* none of it sits over the sidebar (on phones the sidebar is a top bar, so it spans the width) */
    left = matchMedia("(min-width:861px)").matches ? Math.ceil(side.getBoundingClientRect().right) : 0;
    var old = base.map(function (h) { return H ? h / H : 0; });
    if (!old.length) {
      try {
        var kept = JSON.parse(sessionStorage.getItem("snowpile")) || {};
        old = kept.base || []; reserve = kept.reserve || 0; man = typeof kept.man === "number" ? kept.man : null;
      } catch (e) {}
    }
    H = innerHeight;
    var n = Math.ceil((innerWidth - left) / STEP);
    base = []; wiped = [];
    for (var i = 0; i < n; i++) { base.push(old.length ? (old[Math.floor(i * old.length / n)] || 0) * H : 0); wiped.push(0); }
    drawPile();
  }

  function land(x) {
    var c = Math.floor((x - left) / STEP), spill = base[c] >= cap(c) - 1;
    if (spill) reserve = Math.min(RESERVE, reserve + 1);
    var reach = Math.round(SPREAD / STEP);
    for (var i = c - reach; i <= c + reach; i++) {
      if (i < 0 || i >= base.length) continue;
      var weight = 1 - Math.abs(i - c) / (reach + 1);
      if (spill) wiped[i] = Math.max(0, wiped[i] - DROP * weight);
      base[i] = Math.max(base[i], Math.min(cap(i), base[i] + DROP * weight));
    }
  }

  function add(keeps) {
    var pick = Math.random();
    flakes.push({
      x: Math.random() * innerWidth, y: -12, collect: keeps,
      shape: SHAPES[pick < .55 ? 0 : pick < .95 ? 1 : 2],
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      fall: 70 + Math.random() * 70, sway: 6 + Math.random() * 14, turn: Math.random() * 6.3
    });
  }

  function draw(now) {
    var dt = Math.min(.05, (now - then) / 1000), changed = false, wide = Math.min(1.5, innerWidth / 1000 + .3);
    then = now;

    /* the more presses are waiting, the heavier it snows */
    if (queue > 0) {
      due += dt * Math.min(130, Math.max(16, queue / 6)) * wide;
      while (due >= 1 && queue > 0 && flakes.length < 600) { add(true); due--; queue--; }
    }
    if (now < shower) {
      showerDue += dt * 16 * wide;
      while (showerDue >= 1) { add(false); showerDue--; }
    }

    /* the held-back snow comes down at the end of the page, and tucks away on leaving */
    var goal = reserve && atEnd() ? 1 : 0;
    if (rise !== goal) {
      rise = calm.matches ? goal : goal ? Math.min(1, rise + dt / 5) : Math.max(0, rise - dt * 2);
      if (goal && !calm.matches && flakes.length < 600) { add(false); add(false); }
      changed = true;
    }

    air.clearRect(0, 0, innerWidth, innerHeight);
    var floor = flakes.some(function (f) { return f.collect; }) || rise ? innerHeight : Math.min(innerHeight, home.getBoundingClientRect().bottom);
    flakes = flakes.filter(function (f) {
      f.y += f.fall * dt;
      f.turn += dt * 1.4;
      var x = Math.round(f.x + Math.sin(f.turn) * f.sway), y = Math.round(f.y);
      var col = Math.floor((x - left) / STEP);
      if (f.collect && col >= 0 && col < base.length && y >= innerHeight - lifted - height(col) - 8) { land(x); changed = true; return false; }
      if (y > innerHeight) return false;
      if (y < Math.min(floor - 10, innerHeight - lifted - 5 * STEP)) {
        air.fillStyle = f.color;
        var gx = left + snap(x - left), gy = innerHeight - snap(innerHeight - y);
        f.shape.forEach(function (p) { air.fillRect(gx + p[0] * STEP, gy + p[1] * STEP, STEP, STEP); });
      }
      return true;
    });

    if (changed) { build(); drawPile(); }
    if (queue > 0 || now < shower || flakes.length || rise !== (reserve && atEnd() ? 1 : 0)) frame = requestAnimationFrame(draw);
    else { frame = 0; save(); }
  }

  function run() {
    if (frame) return;
    then = performance.now();
    frame = requestAnimationFrame(draw);
  }

  /* ── brushing: one hover takes a small share, then the pointer has to leave and come back ── */
  var budget = null, before = []; /* the surface as it was when the hover began */
  addEventListener("pointermove", function (e) {
    var x = e.clientX - left, col = Math.floor(x / STEP);
    var top = budget === null ? height(col) : before[col];
    if (x < 0 || col >= base.length || !top || e.clientY < innerHeight - lifted - top - 8 || e.clientY > innerHeight - lifted) { budget = null; return; }
    if (budget === null) {
      var all = 0;
      for (var j = 0; j < base.length; j++) all += height(j) * STEP;
      budget = Math.max(all * SHARE, STEP * DEPTH * 4);
      before = base.map(function (h, k) { return height(k); });
    }
    if (budget <= 0) return;
    for (var i = 0; i < base.length && budget > 0; i++) {
      var d = Math.abs(i * STEP - x) / BRUSH;
      if (d >= 1) continue;
      var take = Math.min(height(i), height(i) - (before[i] - (d < .5 ? DEPTH : DEPTH / 2)));
      if (take <= 0) continue;
      var top2 = Math.min(extra(i), take);
      wiped[i] += top2;
      base[i] = Math.max(0, base[i] - (take - top2));
      budget -= take * STEP;
    }
    /* with half the drift gone, the snowman goes too */
    if (man !== null && full() < .45) man = null;
    drawPile();
    save();
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", function () { budget = null; });

  size();
  addEventListener("resize", size);
  addEventListener("pagehide", save);
  addEventListener("scroll", function () { if (lift() !== lifted) drawPile(); if (reserve || rise) run(); }, { passive: true });
  if (reserve) run();
  button.hidden = false;
  button.addEventListener("click", function () { queue = Math.min(QUEUE, queue + PRESS);
    run();
    if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: "click-snowfall", title: "Clicked snowfall", event: true });
  });

  if (!calm.matches && home.getBoundingClientRect().bottom > innerHeight * .5) { shower = performance.now() + 7000; run(); }
})();
