// Fetches aggregated visitor stats from GoatCounter and writes garden/stats.json.
// Runs in GitHub Actions (see .github/workflows/stats.yml). The API token comes from
// the GOATCOUNTER_TOKEN repo secret and never reaches the published site.
// Only aggregated data is written: country counts, page/event counts, daily totals.
import fs from "node:fs";

const TOKEN = process.env.GOATCOUNTER_TOKEN;
if (!TOKEN) { console.error("GOATCOUNTER_TOKEN is not set"); process.exit(1); }

const API = "https://gatha.goatcounter.com/api/v0";
const OUT = new URL("../garden/stats.json", import.meta.url);

let last = 0;
async function api(path, params = {}) {
  const wait = last + 350 - Date.now();
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  last = Date.now();
  const url = new URL(API + path);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url, { headers: { Authorization: "Bearer " + TOKEN } });
  if (res.status === 429) { await new Promise((r) => setTimeout(r, 1500)); return api(path, params); }
  if (!res.ok) throw new Error(`${path} answered ${res.status}`);
  return res.json();
}

const now = new Date();
function startFor(key) {
  const d = new Date(now);
  if (key === "7d") d.setDate(d.getDate() - 7);
  else if (key === "30d") d.setDate(d.getDate() - 30);
  else if (key === "90d") d.setDate(d.getDate() - 90);
  else if (key === "ytd") { d.setUTCMonth(0, 1); d.setUTCHours(0, 0, 0, 0); }
  else d.setFullYear(d.getFullYear() - 5);
  return d.toISOString();
}

const list = await fetch("https://cdn.jsdelivr.net/npm/world-countries@5/countries.json").then((r) => r.json());
const meta = {};
for (const c of list) if (c.latlng?.length === 2) meta[c.cca2] = { name: c.name.common, lat: c.latlng[0], lng: c.latlng[1] };

const clean = (s) => String(s ?? "").replace(/[\u0000-\u001f<>]/g, "").slice(0, 80);

const ranges = {};
for (const key of ["7d", "30d", "90d", "ytd", "all"]) {
  const params = { start: startFor(key), end: now.toISOString() };
  const loc = await api("/stats/locations", { ...params, limit: 250 });
  const hits = await api("/stats/hits", { ...params, limit: 40 });
  const countries = (loc.stats ?? [])
    .map((l) => ({ code: String(l.id ?? "").toUpperCase(), count: l.count ?? 0 }))
    .filter((l) => meta[l.code] && l.count > 0)
    .map((l) => ({ code: l.code, name: meta[l.code].name, lat: meta[l.code].lat, lng: meta[l.code].lng, count: l.count }));
  const log = (hits.hits ?? [])
    .map((h) => ({ kind: h.event ? "event" : "view", label: clean(h.title || h.path), count: h.count ?? 0 }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 14);
  ranges[key] = { countries, visitors: countries.reduce((s, c) => s + c.count, 0), log };
}

const dayStart = new Date(now); dayStart.setUTCHours(0, 0, 0, 0);
const today = await api("/stats/total", { start: dayStart.toISOString(), end: now.toISOString() });
const recent = new Date(now); recent.setDate(recent.getDate() - 30);
const trend = await api("/stats/total", { start: recent.toISOString(), end: now.toISOString() });

const out = {
  today: today.total ?? 0,
  spark: (trend.stats ?? []).slice(-30).map((d) => ({ day: d.day, n: d.daily ?? 0 })),
  ranges
};

// Skip the write (and so the commit) when nothing but the timestamp would change.
let prev = null;
try { prev = JSON.parse(fs.readFileSync(OUT, "utf8")); delete prev.generatedAt; } catch {}
if (prev && JSON.stringify(prev) === JSON.stringify(out)) { console.log("No change."); process.exit(0); }
out.generatedAt = now.toISOString();
fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + "\n");
console.log("Wrote garden/stats.json");
