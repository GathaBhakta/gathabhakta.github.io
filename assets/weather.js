/* Sidebar card: ASCII sky for the visitor's local weather, day or night, with festival art
   (festivals.js) in front during festival weeks.
   Rough location comes from the visitor's IP (no permission prompt), weather from Open-Meteo.
   Preview any state with ?weather=sunny|night|partly|partlynight|cloudy|fog|drizzle|rain|snow|storm
   and &time=day|night &festival=diwali, or &date=2027-10-29&country=IN to test the calendar. */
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

  /* ── day and night ── */
  var TIMES = { day: 1, night: 1 };
  var DRY = { sunny: 1, night: 1 };

  /* compact sky that leaves the lower rows free for festival art */
  function smallSky(g, t, sky, time, festival) {
    var night = time === "night";
    if (night) stars(g, t);
    if (sky === "fog") {
      for (var x = 1; x < W - 1; x++) {
        if ((x + t) % 9 < 6) put(g, x, 1, "-");
        if ((x - t + 900) % 11 < 7) put(g, x, 3, "~");
      }
      return;
    }
    if (sky !== "cloudy" && !/drizzle|rain|snow|storm/.test(sky)) {
      stamp(g, night ? [r` _.`, r`( (`, r` '-`] : [r`\ | /`, r`- O -`, r`/ | \ `], 1, 0);
    }
    if (!DRY[sky] && sky !== "unknown") stamp(g, CLOUD, 13 + sway(t, 4), 0);
    if (sky === "cloudy" || /drizzle|rain|snow|storm/.test(sky)) stamp(g, CLOUD, 1 + sway(t, 3), 0);
    if (festival.burst && night && DRY[sky]) {
      stamp(g, t % 4 < 2 ? [r`\ | /`, r`- * -`, r`/ | \ `] : [r`. . .`, r`.   .`, r`. . .`], t % 8 < 4 ? 8 : 18, 0);
    }
    if (sky === "rain" || sky === "storm") fall(g, t, 3, ["/"], 5, 1);
    if (sky === "drizzle") fall(g, t, 3, ["'"], 7, 1);
    if (sky === "snow") fall(g, t, 3, ["*", "."], 6, 1);
  }

  function festivalArt(g, t, festival) {
    var frames = festival.frames;
    var art = frames[t % frames.length];
    var width = Math.max.apply(null, art.map(function (l) { return l.length; }));
    stamp(g, art, Math.max(0, Math.floor((W - width) / 2)), H - art.length);
  }

  /* ── calendar ── */
  function day(y, m, d) { return Math.round(Date.UTC(y, m, d) / 864e5); }
  function parse(s) { var p = s.split("-"); return day(+p[0], p[1] - 1, +p[2]); }

  function festivalOn(date, country) {
    var today = day(date.getFullYear(), date.getMonth(), date.getDate());
    var best = null, bestEnd = Infinity;
    (window.FESTIVALS || []).forEach(function (f) {
      if (f.only && f.only !== country) return;
      [date.getFullYear(), date.getFullYear() + 1].forEach(function (y) {
        var end, begin;
        if (typeof f.dates === "function") {
          var d = f.dates(y); end = day(y, d.getMonth(), d.getDate());
        } else if (typeof f.dates === "string") {
          end = parse(y + "-" + f.dates);
        } else {
          var i = f.dates.findIndex(function (s) { return s.indexOf(y + "-") === 0; });
          if (i < 0) return;
          end = parse(f.dates[i]);
          if (f.starts) begin = parse(f.starts[i]);
        }
        if (begin === undefined) begin = end - 6;
        /* when two weeks overlap, the one that ends sooner wins */
        if (today >= begin && today <= end && end < bestEnd) { best = f; bestEnd = end; }
      });
    });
    return best;
  }

  /* ── state and drawing ── */
  var params = new URLSearchParams(location.search);
  function pick(table, key) { return key && Object.prototype.hasOwnProperty.call(table, key) ? key : null; }

  var forced = {
    sky: pick(SKIES, params.get("weather")),
    time: pick(TIMES, params.get("time")),
    festival: (window.FESTIVALS || []).filter(function (f) { return f.id === params.get("festival"); })[0] || null,
    date: /^\d{4}-\d{2}-\d{2}$/.test(params.get("date") || "") ? new Date(params.get("date") + "T12:00") : null,
    country: params.get("country")
  };
  if (!forced.time && /night$/.test(forced.sky || "")) forced.time = "night";

  var SURAT = { lat: 21.17, lon: 72.83 };
  var yours = { sky: "unknown", time: null, country: null, city: "" };
  var mine = { sky: "unknown", time: null, city: "Surat", zone: "Asia/Kolkata" };
  var seen = yours, loading = true, tick = 0;
  var flip = document.getElementById("sky-flip"), place = document.getElementById("sky-place"),
    clock = document.getElementById("sky-time"), tip = document.getElementById("sky-tip");
  /* short forms for cities most people know by them; everywhere else is spelled out */
  var CODES = { "Mumbai": "BOM", "Delhi": "DEL", "New Delhi": "DEL", "Bengaluru": "BLR", "Bangalore": "BLR", "Chennai": "MAA", "Kolkata": "CCU", "Hyderabad": "HYD", "Ahmedabad": "AMD", "Pune": "PNQ",
    "New York": "NYC", "Brooklyn": "NYC", "San Francisco": "SF", "Los Angeles": "LA", "Chicago": "CHI", "Boston": "BOS", "Seattle": "SEA", "Washington": "DC", "Atlanta": "ATL", "Toronto": "TOR",
    "London": "LDN", "Paris": "PAR", "Berlin": "BER", "Amsterdam": "AMS", "Dubai": "DXB", "Singapore": "SG", "Hong Kong": "HK", "Tokyo": "TYO", "Sydney": "SYD" };

  function clockTime() {
    var h = seen.zone ? +new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: seen.zone }).format(new Date()) : new Date().getHours();
    return h < 6 || h >= 19 ? "night" : "day";
  }
  function state() {
    var time = forced.time || seen.time || clockTime();
    var sky = forced.sky || seen.sky;
    if (sky === "sunny" && time === "night") sky = "night";
    if (sky === "night" && time !== "night") sky = "sunny";
    if (sky === "partly" && time === "night") sky = "partlynight";
    if (sky === "partlynight" && time !== "night") sky = "partly";
    return { sky: sky, time: time, festival: forced.festival || festivalOn(forced.date || new Date(), forced.country || yours.country) };
  }

  function render() {
    var s = state(), g = blank(), text = SKIES[s.sky].text;
    if (s.festival) {
      smallSky(g, tick, s.sky, s.time, s.festival);
      festivalArt(g, tick, s.festival);
      text = s.festival.text;
    } else {
      SKIES[s.sky].draw(g, tick);
    }
    if (s.sky === "unknown" && !s.festival && loading) text = "checking your sky...";
    var out = g.map(function (row) { return row.join(""); }).join("\n");
    if (art.textContent !== out) art.textContent = out;
    if (cap.textContent !== text) cap.textContent = text;
    var short = CODES[seen.city] || seen.city;
    var now = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: seen.zone }).format(new Date()).toLowerCase();
    if (place.textContent !== short) place.textContent = short;
    if (clock.textContent !== now) clock.textContent = now;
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

  function sky(into, lat, lon) {
    return getJSON("https://api.open-meteo.com/v1/forecast?latitude=" + lat.toFixed(1) +
      "&longitude=" + lon.toFixed(1) + "&current=weather_code,is_day")
      .then(function (data) {
        into.sky = skyFor(data.current.weather_code, data.current.is_day === 1);
        into.time = data.current.is_day === 1 ? "day" : "night";
      });
  }
  function updateYours() {
    return getJSON("https://get.geojs.io/v1/ip/geo.json")
      .then(function (geo) {
        yours.country = geo.country_code || null;
        yours.city = geo.city || geo.country || "";
        var lat = parseFloat(geo.latitude), lon = parseFloat(geo.longitude);
        if (!isFinite(lat) || !isFinite(lon)) throw new Error("no location");
        return sky(yours, lat, lon);
      });
  }

  /* the card is hidden on narrow screens, so only look the weather up once it is visible */
  var wide = window.matchMedia("(min-width: 861px)");
  var fetchedAt = 0;
  function settle() { loading = false; render(); }
  function refresh() {
    if (forced.sky || !wide.matches || document.hidden || Date.now() - fetchedAt < 15 * 60 * 1000) return;
    fetchedAt = Date.now();
    updateYours().then(settle, settle);
    sky(mine, SURAT.lat, SURAT.lon).then(render, render);
  }

  /* tap the city to swap between the visitor's sky and Surat's */
  function label() {
    var words = seen === mine ? "change to your city" : "change to my city";
    tip.textContent = words;
    flip.setAttribute("aria-label", (seen.city ? seen.city + ", " : "") + words);
  }
  flip.addEventListener("click", function () {
    seen = seen === mine ? yours : mine;
    label();
    render();
  });
  label();

  if (forced.sky) loading = false;
  render();
  refresh();

  setInterval(refresh, 60 * 1000);
  setInterval(render, 10 * 1000); /* keeps the clock right when motion is reduced */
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
