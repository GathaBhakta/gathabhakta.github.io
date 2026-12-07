/* Sidebar weather card: ASCII sky + caption for the visitor's local weather.
   Rough location comes from the visitor's IP (no permission prompt), weather from Open-Meteo.
   Preview any state with ?weather=sunny|night|partly|partlynight|cloudy|fog|drizzle|rain|snow|storm */
(function () {
  var art = document.getElementById("sky");
  var cap = document.getElementById("sky-cap");
  if (!art || !cap) return;

  var W = 28, H = 9;
  var r = String.raw;

  var SUN = [
    r`      \    |    /`,
    r`       .  ___  .`,
    r`         /   \ `,
    r`   ---- (     ) ----`,
    r`         \___/`,
    r`       '       '`,
    r`      /    |    \ `
  ];
  var MOON = [
    r`        _..._`,
    r`      .'  .-'`,
    r`     /   /`,
    r`     |   |`,
    r`     \   '.___.`,
    r`      '._    .'`,
    r`         ''''`
  ];
  var CLOUD = [
    r`      .--.`,
    r`   .-(    ).`,
    r`  (___.__)__)`
  ];
  var BIG_CLOUD = [
    r`        .---.`,
    r`     .-(     ).--.`,
    r`    (            )-.`,
    r`   (___.______.__.__)`
  ];

  function blank() {
    var g = [];
    for (var y = 0; y < H; y++) g.push(new Array(W).fill(" "));
    return g;
  }
  /* draw a shape; its leading and trailing spaces stay transparent, its inside is opaque */
  function stamp(g, shape, x, y) {
    shape.forEach(function (line, j) {
      var start = line.search(/\S/), end = line.replace(/\s+$/, "").length;
      for (var i = start; i >= 0 && i < end; i++) {
        if (g[y + j] && x + i >= 0 && x + i < W) g[y + j][x + i] = line[i];
      }
    });
  }
  function put(g, x, y, c) { if (g[y] && x >= 0 && x < W) g[y][x] = c; }

  function stars(g, t) {
    [[2,1],[23,0],[19,2],[25,4],[3,7],[21,7],[14,0]].forEach(function (s, i) {
      put(g, s[0], s[1], (t + i * 3) % 8 < 2 ? "." : (i % 2 ? "+" : "*"));
    });
  }
  function fall(g, t, top, chars, gap, slant) {
    for (var y = top; y < H; y++) {
      for (var x = 3; x < W - 3; x++) {
        var n = x + (y - t) * slant;
        if (((n % gap) + gap) % gap === 0 && (x + y - t) % 2 === 0) put(g, x, y, chars[x % chars.length]);
      }
    }
  }
  /* slow side-to-side drift */
  function sway(t, step) { return [0, 1, 2, 1][Math.floor(t / step) % 4]; }

  var SKIES = {
    sunny: { text: "looks like it's a sunny day!", draw: function (g, t) {
      stamp(g, SUN, 3, 1);
      if (t % 4 > 1) { put(g, 14, 1, " "); put(g, 7, 4, " "); put(g, 22, 4, " "); }
    }},
    night: { text: "looks like a clear night!", draw: function (g, t) {
      stars(g, t); stamp(g, MOON, 6, 1);
    }},
    partly: { text: "sun's playing hide and seek", draw: function (g, t) {
      stamp(g, SUN, -2, 0); stamp(g, BIG_CLOUD, 5 + sway(t, 3), 4);
    }},
    partlynight: { text: "a few clouds tonight", draw: function (g, t) {
      stars(g, t); stamp(g, MOON, -1, 0); stamp(g, BIG_CLOUD, 5 + sway(t, 3), 4);
    }},
    cloudy: { text: "looks like a cloudy one", draw: function (g, t) {
      stamp(g, CLOUD, 13 - sway(t, 4), 0); stamp(g, BIG_CLOUD, 1 + sway(t, 3), 3);
      stamp(g, CLOUD, 12 + sway(t, 5), 6);
    }},
    fog: { text: "it's a bit foggy out there", draw: function (g, t) {
      for (var y = 1; y < H; y++) {
        for (var x = 2; x < W - 2; x++) {
          if ((x + (y % 2 ? t : -t) + y * 5 + 800) % 11 < 7) put(g, x, y, y % 2 ? "-" : "~");
        }
      }
    }},
    drizzle: { text: "a little drizzle today", draw: function (g, t) {
      stamp(g, BIG_CLOUD, 4, 0); fall(g, t, 4, ["'", "."], 5, 1);
    }},
    rain: { text: "grab an umbrella, it's raining", draw: function (g, t) {
      stamp(g, BIG_CLOUD, 4, 0); fall(g, t, 4, ["/"], 3, 1);
    }},
    snow: { text: "it's snowing!", draw: function (g, t) {
      stamp(g, BIG_CLOUD, 4, 0); fall(g, t, 4, ["*", ".", "+"], 4, 1);
    }},
    storm: { text: "stormy out there, stay in!", draw: function (g, t) {
      stamp(g, BIG_CLOUD, 4, 0); fall(g, t, 4, ["/"], 4, 1);
      if (t % 6 < 3) stamp(g, [r`  __`, r` / /`, r`/_ /`, r` //`, r` /`], 12, 4);
    }},
    unknown: { text: "can't see your sky right now", draw: function (g, t) {
      stars(g, t); stamp(g, CLOUD, 7, 3);
    }}
  };

  var current = "unknown", tick = 0;

  function render() {
    var g = blank();
    SKIES[current].draw(g, tick);
    art.textContent = g.map(function (row) { return row.join(""); }).join("\n");
  }
  function show(name) {
    current = name;
    cap.textContent = SKIES[name].text;
    render();
  }

  /* WMO weather codes, as returned by Open-Meteo */
  function skyFor(code, isDay) {
    if (code >= 95) return "storm";
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
    if (code >= 61) return "rain";
    if (code >= 51) return "drizzle";
    if (code === 45 || code === 48) return "fog";
    if (code === 3) return "cloudy";
    if (code === 2) return isDay ? "partly" : "partlynight";
    return isDay ? "sunny" : "night";
  }

  function getJSON(url) {
    return fetch(url).then(function (res) {
      if (!res.ok) throw new Error(res.status);
      return res.json();
    });
  }

  function update() {
    return getJSON("https://get.geojs.io/v1/ip/geo.json")
      .then(function (geo) {
        var lat = parseFloat(geo.latitude), lon = parseFloat(geo.longitude);
        if (!isFinite(lat) || !isFinite(lon)) throw new Error("no location");
        return getJSON("https://api.open-meteo.com/v1/forecast?latitude=" + lat.toFixed(1) +
          "&longitude=" + lon.toFixed(1) + "&current=weather_code,is_day");
      })
      .then(function (data) {
        show(skyFor(data.current.weather_code, data.current.is_day === 1));
      });
  }

  var preview = new URLSearchParams(location.search).get("weather");

  /* the card is hidden on narrow screens, so only look the weather up once it is visible */
  var wide = window.matchMedia("(min-width: 861px)");
  var fetchedAt = 0;
  function refresh() {
    if (preview || !wide.matches || document.hidden || Date.now() - fetchedAt < 15 * 60 * 1000) return;
    fetchedAt = Date.now();
    update().catch(function () { if (current === "unknown") show("unknown"); });
  }

  if (preview && Object.prototype.hasOwnProperty.call(SKIES, preview)) {
    show(preview);
  } else {
    render();
    cap.textContent = "checking your sky...";
    refresh();
  }

  setInterval(refresh, 60 * 1000);
  document.addEventListener("visibilitychange", refresh);
  if (wide.addEventListener) wide.addEventListener("change", refresh);

  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    setInterval(function () {
      if (document.hidden || !wide.matches) return;
      tick++;
      render();
    }, 450);
  }
})();
