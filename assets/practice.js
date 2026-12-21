/* Practice section: timeline plus detail card. Replaces the plain list in #practice-view,
   which stays as the fallback without JavaScript. start/end are [year, month]; end null = present. */
(function () {
  var view = document.getElementById("practice-view");
  if (!view) return;

  var JOBS = [
    { co: "Bloomerie", role: "Independent Designer", start: [2026, 7], end: null, tags: ["Design", "PM"],
      work: ["Product and architectural design services in Surat", "Redesigned a 9-room office for New Model High School, managing it end to end", "Shipped a pixel-art Figma plugin used by 330+ people"] },
    { co: "Tech Sierra (WizaurAI)", role: "Founding Product Designer", start: [2026, 1], end: [2026, 5], tags: ["Design", "PM"],
      work: ["Digital twins through AI; also interim PM with 12 developers", "Managed documentation and decisions, designed marketing materials", "Unblocked the App Store release by identifying an OAuth error"] },
    { co: "More Human Internet", role: "Product Design Volunteer", start: [2025, 1], end: [2025, 12], tags: ["Design", "Strategy"],
      work: ["Prototyped Virtual Hospitals Africa flows for stakeholder buy-in", "Helped prepare university partnership and grant presentations", "Designed a triage flow following the South African Triage Scale"] },
    { co: "Amplify Education", role: "Instructional Web Design Intern", start: [2024, 6], end: [2024, 8], tags: ["Design", "Research"],
      work: ["Designed curriculum for the 8th grade ELA Space Race unit", "Synthesized teacher feedback in Dovetail", "Designed stationery, digital games and a reward system"] },
    { co: "Pratt School of Information", role: "Graduate Research Assistant", start: [2023, 5], end: [2024, 12], tags: ["Research", "Academic"],
      work: ["With Dr. Monica G. Maceli; contributed to an EduCHI 2024 paper", "Co-developed a GenAI course module", "Reviewed 30+ papers on library makerspaces; built Raspberry Pi kiosks"] },
    { co: "Pratt School of Design", role: "Design and Research Assistant", start: [2023, 7], end: [2023, 8], tags: ["Design", "Research", "Academic"],
      work: ["With Prof. Trudy Miller, on Brainy Breakfast Goals", "Analyzed 35 NYC school breakfast items", "Designed a screener survey and interview guides"] },
    { co: "Center for Digital Experiences", role: "UX Consultant", start: [2023, 1], end: [2024, 12], tags: ["Design", "Research", "Strategy"],
      work: ["National Gallery of Art: led the design of ArtSwipe", "Knowunity: researched week-one drop-offs through 14 interviews", "Affirmation Studio: eye tracking and analytics to improve usability"] }
  ];
  var ROLES = ["Design", "PM", "Research", "Strategy", "Academic"];
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var today = new Date(), NOW = [today.getFullYear(), today.getMonth() + 1];
  var FIRST = 2023, YEARS = Math.max(NOW[0], 2026) - FIRST + 1;
  var filter = null, selected = 0;

  function idx(d) { return (d[0] - FIRST) * 12 + d[1] - 1; }
  function fmt(d) { return MONTHS[d[1] - 1] + " " + d[0]; }
  function when(j) { return fmt(j.start) + " to " + (j.end ? fmt(j.end) : "present"); }
  function off(j) { return filter && j.tags.indexOf(filter) < 0 ? " is-off" : ""; }
  function tag(t) { return '<span class="pr__chip pr--' + t + '">' + t + "</span>"; }

  function row(j, i) {
    var total = YEARS * 12, a = idx(j.start), b = idx(j.end || NOW) + 1;
    return '<button type="button" class="pr__row' + off(j) + '" data-job="' + i + '" aria-pressed="' + (i === selected) + '">' +
      '<span class="pr__label">' + j.co + "<small>" + j.role + "</small></span>" +
      '<span class="pr__track"><span class="pr__bar" style="left:' + a / total * 100 + "%;width:" + (b - a) / total * 100 + '%">' +
      j.tags.map(function (t) { return '<i class="pr--' + t + '"></i>'; }).join("") +
      "</span></span></button>";
  }

  function render() {
    var j = JOBS[selected], years = "";
    for (var y = 0; y < YEARS; y++) years += "<span>" + (FIRST + y) + "</span>";
    view.innerHTML =
      '<div class="pr__filters">' + ROLES.map(function (r) {
        return '<button type="button" class="pr__chip pr--' + r + (filter && filter !== r ? " is-off" : "") +
          '" data-role="' + r + '" aria-pressed="' + (filter === r) + '">' + r + "</button>";
      }).join("") + "</div>" +
      '<div class="pr__axis" aria-hidden="true"><span></span><span class="pr__years">' + years + "</span></div>" +
      JOBS.map(row).join("") +
      '<div class="pr__card" aria-live="polite"><h3>' + j.role + ", " + j.co + "</h3>" +
      '<div class="pr__when">' + when(j) + "</div><ul>" +
      j.work.map(function (w) { return "<li>" + w + "</li>"; }).join("") + "</ul>" +
      '<div class="pr__filters">' + j.tags.map(tag).join("") + "</div></div>";
  }

  view.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    var attr = b.dataset.role ? "role" : "job", value = b.dataset[attr];
    if (attr === "role") filter = filter === value ? null : value;
    else selected = +value;
    render();
    view.querySelector("[data-" + attr + '="' + value + '"]').focus({ preventScroll: true });
  });
  render();
})();
