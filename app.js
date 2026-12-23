// WorldTracker site logic. Data: conflicts.js, incidents.js, cyber.js, editorial.js.
{
const C = window.CONFLICTS, L = window.LENSES, OUT = window.OUTLOOK || {}, TH = window.THREADS || [];
const I = window.INCIDENTS.slice().sort((a, b) => b.date.localeCompare(a.date));
const Y = window.CYBER.slice().sort((a, b) => b.date.localeCompare(a.date));
const AI = new Set(window.AI_IDS || []);
const S = (window.STATECRAFT || []).slice().sort((a, b) => b.date.localeCompare(a.date));
const E = (window.COLUMNS || []).slice().sort((a, b) => b.date.localeCompare(a.date)), byE = Object.fromEntries(E.map(x => [x.id, x]));
const byK = Object.fromEntries(C.map(x => [x.id, x])), byI = Object.fromEntries(I.map(x => [x.id, x])), byC = Object.fromEntries(Y.map(x => [x.id, x]));
const byS = Object.fromEntries(S.map(x => [x.id, x]));
const BY = {k: byK, i: byI, c: byC, e: byE, s: byS}, PRE = {k: "a-", i: "i-", c: "c-", e: "e-", s: "s-"};
const $ = id => document.getElementById(id);
const TITLE0 = document.title;
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ONE = {war:"War", civil:"Civil war", insurgency:"Insurgency", crime:"Gang and cartel violence", flashpoint:"Flashpoint", unrest:"Political unrest"};
const LV = {4:"Major war",3:"High intensity",2:"Significant",1:"Tension or low-level"};
const LVC = {4:"var(--l4)",3:"var(--l3)",2:"var(--l2)",1:"var(--l1)"};
const REL = {ally:"Ally",partner:"Partner",rival:"Rival or strained",adversary:"Adversary",claimed:"Claimed as own territory"};
const RELC = {ally:"var(--ally)",partner:"var(--partner)",rival:"var(--rival)",adversary:"var(--adv)",claimed:"var(--claimed)"};
const ICAT = {strike:["Strikes and battles","#ffffff"], sabotage:["Sabotage and covert attacks","#8b5cf6"], airspace:["Drones and airspace violations","#38bdf8"], naval:["Naval and maritime clashes","#2563eb"], threat:["Threats and weapons tests","#1f2937"], unrest:["Protests and unrest","#ec4899"], terror:["Militant and terrorist attacks","#14b8a6"], provocation:["Actions Moscow or Beijing call provocations","#f59e0b"]};
const CYO = {russia:["Russia-linked","#be123c"], china:["China-linked","#ca8a04"], iran:["Iran-linked","#15803d"], nk:["North Korea-linked","#7c2d12"], west:["US, Israel or allies","#1d4ed8"], ukraine:["Ukraine-linked","#0ea5e9"], other:["Other state-linked","#a855f7"], criminal:["Criminal gangs and hacktivists","#6b7280"], unknown:["Unattributed","#e5e7eb"]};
const CONF = {official:"Attributed by a government", assessed:"Assessed by security researchers", claimed:"Claimed by the attackers", alleged:"Alleged, no public evidence", unattributed:"Not attributed"};
const SCT = {arms:["Arms deals","#c2410c"], sanctions:["Sanctions","#475569"], election:["Elections","#9333ea"], diplomacy:["Diplomacy and summits","#0891b2"]};
const shades = d => d.type === "election" || d.shade === true;
const tri = t => `<i class="tri" style="background:${SCT[t][1]}"></i>`;
const TCONF = {established:"Established links", likely:"Likely pattern", speculative:"Our speculation"};
const PERIODS = {d30:"2026-11-17", y26:"2026-01-01", all:"0"};
const fmt = x => x.dateText || new Date(x.date + "T12:00:00").toLocaleDateString("en-GB", {day:"numeric", month:"short", year:"numeric"});
const dm = c => `<i class="dm" style="background:${ICAT[c][1]}"></i>`;
const sq = o => `<i class="sqm" style="background:${CYO[o][1]}"></i>`;
const dot = c => `<i class="dot" style="background:${LVC[c.level]}"></i>`;
const star = `<i class="star" aria-hidden="true">★</i>`;
const icon = (k, x) => k === "s" ? tri(x.type) : k === "e" ? star : k === "k" ? dot(x) : k === "i" ? dm(x.cat) : sq(x.origin);
const titleOf = (k, x) => k === "k" ? x.name : k === "i" || k === "e" || k === "s" ? x.title : x.target;
const safeId = v => /^[a-z0-9-]+$/.test(String(v)) ? String(v) : "invalid";
const safeUrl = u => /^https:\/\/[^\s"'<>]+$/i.test(String(u || "")) ? String(u) : "";
// Static mode (live site): each article has its own page, e.g. i/<id>/; <meta name="wt-root"> gives the path back to the site root.
const ROOTM = document.querySelector('meta[name="wt-root"]'), STATIC = !!ROOTM, ROOT = STATIC ? ROOTM.content : "";
const DIR = {k: "a", i: "i", c: "c", e: "e", s: "s"};
const href = (k, x) => STATIC ? ROOT + DIR[k] + "/" + safeId(x.id) + "/" : "#" + PRE[k] + safeId(x.id);
const tref = id => ROOT + "#t-" + safeId(id);
const flyref = (view, k, id) => ROOT + "#" + view + "/" + k + ":" + safeId(id);
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const isAI = y => AI.has(y.id);
const verified = y => y.conf === "official";
const SITE = window.SITE || {updated: "2026-12-17T23:00:00Z"}, UPD = Date.parse(SITE.updated);
const stamp = x => x.added || x.updated || "";
const isNew = x => stamp(x) ? UPD - Date.parse(stamp(x)) <= 864e5 : !!x.date && UPD - Date.parse(x.date + "T23:59:00Z") <= 1728e5;

// thread membership
const inThreads = {};
TH.forEach(t => t.items.forEach(([k, id, note]) => (inThreads[k + ":" + id] ||= []).push([t, note])));

// country index
const cLevel = {}, cList = {};
C.forEach(c => c.countries.forEach(id => { cLevel[id] = Math.max(cLevel[id] || 0, c.level); (cList[id] ||= []).push(c.id); }));
const relOf = (ln, id) => { const o = L[ln]; for (const r of ["claimed","adversary","ally","partner","rival"]) if (o[r]?.includes(id)) return r; return null; };
const countries = new Set(C.flatMap(c => c.countries));

// ---------- reusable map ----------
let FEATS = null;
const pending = [];
function makeMap(box, o) {
 box.innerHTML = `<svg role="img" aria-label="${esc(o.label)}"></svg><div class="hint">Drag to pan · scroll or pinch to zoom</div>
  <div class="zoom"><button aria-label="Zoom in">+</button><button aria-label="Zoom out">−</button><button aria-label="Reset view">⟲</button></div><div class="key"></div><div class="tip"></div>`;
 const svgEl = box.querySelector("svg"), tipEl = box.querySelector(".tip"), keyEl = box.querySelector(".key");
 const svg = d3.select(svgEl), g = svg.append("g");
 const defs = svg.append("defs");
 Object.entries(SCT).forEach(([t, [, col]]) => defs.append("pattern").attr("id", "hatch-" + t + "-" + Math.random().toString(36).slice(2, 7)).attr("class", "hp-" + t).attr("patternUnits", "userSpaceOnUse").attr("width", 6).attr("height", 6).attr("patternTransform", "rotate(45)").append("rect").attr("width", 2.2).attr("height", 6).attr("fill", col).attr("opacity", .55));
 const hid = t => defs.select(".hp-" + t).attr("id");
 const gc = g.append("g"), gh = g.append("g").attr("class", "sh"), gl = g.append("g"), gm = g.append("g"), gi = g.append("g"), gy = g.append("g"), gs = g.append("g"), ge = g.append("g"), gt = g.append("g");
 const proj = d3.geoEqualEarth(), path = d3.geoPath(proj);
 let W = 800, H = 500, k = 1, data = {k: [], i: [], c: [], e: [], s: [], links: [], sel: null};
 const zoom = d3.zoom().scaleExtent([1, 14]).on("zoom", e => { k = e.transform.k; g.attr("transform", e.transform); scale(); tipEl.style.display = "none"; });
 svg.call(zoom).on("dblclick.zoom", null);
 const [bi, bo, br] = box.querySelectorAll(".zoom button");
 bi.onclick = () => svg.transition().call(zoom.scaleBy, 1.6);
 bo.onclick = () => svg.transition().call(zoom.scaleBy, 1 / 1.6);
 br.onclick = () => svg.transition().call(zoom.transform, d3.zoomIdentity);
 const rad = c => [0, 4, 5.5, 7, 9][c.level];
 const xy = d => proj([d.lon, d.lat]);
 function tip(e, html) {
  const b = box.getBoundingClientRect(); tipEl.innerHTML = html; tipEl.style.display = "block";
  let x = e.clientX - b.left + 14, y = e.clientY - b.top + 14;
  if (x + tipEl.offsetWidth > b.width) x -= tipEl.offsetWidth + 28;
  if (y + tipEl.offsetHeight > b.height) y -= tipEl.offsetHeight + 28;
  tipEl.style.left = x + "px"; tipEl.style.top = y + "px";
 }
 const hide = () => tipEl.style.display = "none";
 const bind = (sel, kind, label) => sel.attr("tabindex", 0).attr("role", "button").attr("aria-label", d => label(d))
  .on("click", (e, d) => { e.stopPropagation(); o.pick(kind, d.id); })
  .on("keydown", (e, d) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); o.pick(kind, d.id); } })
  .on("mousemove", (e, d) => tip(e, o.tip(kind, d))).on("mouseleave", hide);
 function scale() {
  const s = 1 / Math.sqrt(k);
  gm.selectAll("g.m").attr("transform", d => { const p = xy(d); return `translate(${p[0]},${p[1]}) scale(${s})`; });
  gi.selectAll("g.i").attr("transform", d => { const p = xy(d); return `translate(${p[0]},${p[1]}) scale(${s})`; });
  ge.selectAll("g.e").attr("transform", d => { const p = xy(d); return `translate(${p[0]},${p[1]}) scale(${s})`; });
  gy.selectAll("g.y").attr("transform", d => { const p = xy(d); return `translate(${p[0]},${p[1]}) scale(${s})`; });
  gs.selectAll("g.s").attr("transform", d => { const p = xy(d); return `translate(${p[0]},${p[1]}) scale(${s})`; });
  gt.selectAll("text").style("font-size", (11 / k) + "px").style("stroke-width", (3 / k) + "px").attr("dy", d => -(rad(d) * s + 4 / k))
   .style("display", d => d.level === 4 || (k >= 2.2 && d.level === 3) || k >= 4.5 ? null : "none");
 }
 function paint() {
  if (!FEATS) return;
  gc.selectAll("path").style("fill", f => o.fill ? o.fill(f) : null).classed("sel", f => data.sel === "country:" + (f.id ?? f.properties.name));
  const shade = []; (data.s || []).filter(shades).forEach(d => (d.countries || []).forEach(c => shade.push({c, t: d.type, key: d.id + c})));
  const fById = Object.fromEntries(FEATS.map(f => [String(f.id ?? f.properties.name), f]));
  gh.selectAll("path").data(shade.filter(x => fById[x.c]), x => x.key).join("path").attr("d", x => path(fById[x.c])).attr("fill", x => `url(#${hid(x.t)})`).attr("stroke", x => SCT[x.t][1]).attr("class", "shp");
  gl.selectAll("path").data(data.links).join("path").attr("class", "link").attr("d", d => path({type: "LineString", coordinates: d}));
  const m = gm.selectAll("g.m").data(data.k, d => d.id);
  m.exit().remove();
  const en = m.enter().append("g").attr("class", "m");
  en.filter(isNew).each(function () { for (const c of ["halo", "halo h2"]) d3.select(this).append("circle").attr("class", c).attr("r", rad); });
  bind(en.append("circle").attr("class", "mk").attr("r", rad).attr("fill", d => LVC[d.level]), "k", d => d.name);
  gm.selectAll("g.m").sort((a, b) => a.level - b.level).classed("on", d => data.sel === "k:" + d.id);
  const ij = gi.selectAll("g.i").data(data.i, d => d.id);
  ij.exit().remove();
  const ie = ij.enter().append("g").attr("class", "i");
  ie.filter(isNew).each(function () { for (const c of ["halo", "halo h2"]) d3.select(this).append("circle").attr("class", c).attr("r", 6.5); });
  bind(ie.append("path").attr("class", "ip").attr("d", "M0,-6.5L6.5,0L0,6.5L-6.5,0Z")
   .attr("fill", d => ICAT[d.cat][1]).attr("stroke", d => d.cat === "strike" ? "#111" : "#fff"), "i", d => d.title);
  gi.selectAll("g.i").classed("on", d => data.sel === "i:" + d.id).filter(d => data.sel === "i:" + d.id).raise();
  const ej = ge.selectAll("g.e").data(data.e.filter(d => d.lat != null), d => d.id);
  ej.exit().remove();
  const ee = ej.enter().append("g").attr("class", "e");
  ee.filter(isNew).each(function () { for (const c of ["halo", "halo h2"]) d3.select(this).append("circle").attr("class", c).attr("r", 8); });
  bind(ee.append("path").attr("class", "ip").attr("d", "M0,-9L2.6,-3.1L8.6,-2.8L3.9,1.2L5.3,7.3L0,4L-5.3,7.3L-3.9,1.2L-8.6,-2.8L-2.6,-3.1Z").attr("fill", "#d42a20").attr("stroke", "#fff"), "e", d => "Editor's column: " + d.title);
  ge.selectAll("g.e").classed("on", d => data.sel === "e:" + d.id);
  const yj = gy.selectAll("g.y").data(data.c, d => d.id);
  yj.exit().remove();
  const ye = yj.enter().append("g").attr("class", "y");
  ye.filter(isNew).each(function () { for (const c of ["halo", "halo h2"]) d3.select(this).append("circle").attr("class", c).attr("r", 6.5); });
  bind(ye.append("rect").attr("class", "ip")
   .attr("x", d => isAI(d) ? -6 : -4.5).attr("y", d => isAI(d) ? -6 : -4.5).attr("width", d => isAI(d) ? 12 : 9).attr("height", d => isAI(d) ? 12 : 9).attr("rx", 1.5)
   .attr("fill", d => CYO[d.origin][1]).attr("stroke", d => isAI(d) ? "#ff2d1f" : d.origin === "unknown" ? "#000" : "#fff").style("stroke-width", d => isAI(d) ? "3px" : null), "c", d => "Cyberattack: " + d.target);
  gy.selectAll("g.y").classed("on", d => data.sel === "c:" + d.id).filter(d => data.sel === "c:" + d.id).raise();
  const sj = gs.selectAll("g.s").data(data.s || [], d => d.id);
  sj.exit().remove();
  const se = sj.enter().append("g").attr("class", "s");
  se.filter(isNew).each(function () { for (const c of ["halo", "halo h2"]) d3.select(this).append("circle").attr("class", c).attr("r", 7); });
  bind(se.append("path").attr("class", "ip").attr("d", "M0,-7.5L7,5.5L-7,5.5Z").attr("fill", d => SCT[d.type][1]).attr("stroke", "#fff"), "s", d => SCT[d.type][0] + ": " + d.title);
  gs.selectAll("g.s").classed("on", d => data.sel === "s:" + d.id).filter(d => data.sel === "s:" + d.id).raise();
  gt.selectAll("text").data(o.labels ? data.k : [], d => d.id).join("text").attr("class", "lbl").attr("text-anchor", "middle")
   .text(d => d.short || d.name.split(/[,(]/)[0].trim()).attr("x", d => xy(d)[0]).attr("y", d => xy(d)[1]);
  scale();
  keyEl.innerHTML = o.key ? o.key() : "";
  keyEl.style.display = keyEl.innerHTML ? "" : "none";
 }
 function layout() {
  W = svgEl.clientWidth || box.clientWidth; H = svgEl.clientHeight || box.clientHeight; if (!W || !FEATS) return;
  svg.attr("viewBox", `0 0 ${W} ${H}`);
  proj.fitExtent([[8, 8], [W - 8, H - 8]], {type: "Sphere"});
  zoom.translateExtent([[-W * .2, -H * .2], [W * 1.2, H * 1.2]]);
  gc.selectAll("path").attr("d", path);
  paint();
 }
 function init() {
  gc.selectAll("path").data(FEATS).enter().append("path").attr("class", "c")
   .on("click", (e, f) => o.country && o.country(f))
   .on("mousemove", (e, f) => { const n = (cList[f.id ?? f.properties.name] || []).length; tip(e, `<b>${esc(f.properties.name)}</b>${n && o.country ? `<br>${n} conflict${n > 1 ? "s" : ""}` : ""}`); })
   .on("mouseleave", hide);
  const ro = new ResizeObserver(layout); ro.observe(box);
  layout();
 }
 FEATS ? init() : pending.push(init);
 return {
  set(d) { Object.assign(data, d); paint(); },
  paint,
  fly(x, s) { if (!x || !W) return; const p = xy(x), z = Math.max(k, s || 3); svg.transition().duration(reduced() ? 0 : 750).call(zoom.transform, d3.zoomIdentity.translate(W / 2 - p[0] * z, H / 2 - p[1] * z).scale(z)); },
  fit(pts) { if (!W || !pts.length) return; const ps = pts.map(xy), xs = ps.map(p => p[0]), ys = ps.map(p => p[1]);
   const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
   const z = Math.max(1, Math.min(6, .8 / Math.max((x1 - x0) / W, (y1 - y0) / H, .05)));
   svg.transition().duration(reduced() ? 0 : 750).call(zoom.transform, d3.zoomIdentity.translate(W / 2 - (x0 + x1) / 2 * z, H / 2 - (y0 + y1) / 2 * z).scale(z)); }
 };
}

// ---------- briefs shown in a map panel ----------
const cta = (k, x, t) => `<p><a class="cta" href="${href(k, x)}">${esc(t || "Read the full report and analysis")}</a></p>`;
function brief(k, id) {
 const x = BY[k][id]; if (!x) return "";
 if (k === "s") return `<h2>${esc(x.title)}</h2><div class="meta"><span class="tag">${tri(x.type)}${esc(SCT[x.type][0])}</span><span class="tag">${esc(fmt(x))}</span></div><p class="mute">${esc(x.place)}</p><p>${esc(x.what.split(/(?<=\.)\s/).slice(0, 2).join(" "))}</p>${x.value ? `<p><strong>Value or scale.</strong> ${esc(x.value)}</p>` : ""}${cta(k, x)}`;
 if (k === "e") return `<h2>${esc(x.title)}</h2><div class="meta"><span class="tag ai">Editor's column</span><span class="tag">${esc(fmt(x))}</span><span class="tag">By ${esc(x.author)}</span></div>${x.dek ? `<p>${esc(x.dek)}</p>` : ""}${cta("e", x, "Read the column")}`;
 if (k === "k") return `<h2>${esc(x.name)}</h2>
  <div class="meta"><span class="tag lv" style="background:${LVC[x.level]};color:${x.level < 3 ? "#111" : "#fff"}">${esc(LV[x.level])}</span><span class="tag">${esc(ONE[x.type])}</span><span class="tag">Since ${esc(x.since)}</span></div>
  <p><strong>${esc(x.status)}</strong></p><p>${esc(x.summary)}</p>${cta(k, x)}
  ${list(I.filter(i => i.conflict === x.id).map(i => ["i", i]), "Pinned incidents")}`;
 if (k === "i") return `<h2>${esc(x.title)}</h2>
  <div class="meta"><span class="tag">${dm(x.cat)}${esc(ICAT[x.cat][0])}</span><span class="tag">${esc(fmt(x))}</span></div>
  <p class="mute">${esc(x.place)}${x.approx ? " (general area)" : ""}</p><p>${esc(x.what)}</p>${cta(k, x)}
  ${x.conflict && byK[x.conflict] ? `<p class="mute" style="font-size:14px">Part of <a href="${href("k", {id: x.conflict})}">${esc(byK[x.conflict].name)}</a></p>` : ""}`;
 return `<h2>${esc(x.target)}</h2>
  <div class="meta">${isAI(x) ? `<span class="tag ai">AI-enabled</span>` : ""}<span class="tag">${sq(x.origin)}${esc(CYO[x.origin][0])}</span><span class="tag">${esc(CONF[x.conf])}</span><span class="tag">${esc(fmt(x))}</span></div>
  <p class="mute">${esc(x.place)}</p><p><strong>Suspected attacker.</strong> ${esc(x.attacker)}</p><p><strong>Impact.</strong> ${esc(x.impact)}</p>${cta(k, x)}`;
}
function list(rows, head) {
 if (!rows.length) return "";
 return `${head ? `<h3 style="font-size:17px;margin:16px 0 4px">${esc(head)}</h3>` : ""}<ul class="links">${rows.map(([k, x, note]) =>
  `<li><a href="${href(k, x)}">${icon(k, x)}<span>${esc(titleOf(k, x))}<small>${esc(note || (k === "k" ? LV[x.level] : fmt(x) + " · " + x.place))}</small></span></a></li>`).join("")}</ul>`;
}

// ---------- HOME ----------
let lens = "conflict", layers = new Set(["k", "i", "c"]), period = "all", homeMap = null, homeSel = null;
$("figs").innerHTML = [[C.length, "conflicts and crises tracked"], [C.filter(c => c.level === 4).length, "major wars", "r"], [I.length, "dated incidents pinned"], [Y.length, "cyberattacks pinned"], ...(S.length ? [[S.length, "arms deals, sanctions, elections and summits"]] : []), [countries.size, "countries and territories affected"]]
 .map(([n, t, cl]) => `<div><b class="${cl || ""}">${n}</b>${esc(t)}</div>`).join("");
$("about-figs").innerHTML = $("figs").innerHTML.replace(/<div>/g, '<div style="margin:10px 0">').replace(/<\/b>/g, "</b> ");
{ const h = document.querySelector("#v-about .side h3"), d = new Date(window.SITE && SITE.updated || Date.now());
  if (h) h.textContent = "Counts as of " + d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }); }
// ticker and update time
const newCount = [...C, ...I, ...Y].filter(isNew).length;
$("upd").textContent = "Updated " + new Date(UPD).toLocaleString("en-GB", {day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"});
{
 const feed = [...E.map(x => ["e", x]), ...I.map(x => ["i", x]), ...Y.map(x => ["c", x]), ...S.map(x => ["s", x]), ...C.filter(c => c.updated).map(x => ["k", x])]
  .sort((a, b) => (stamp(b[1]) || b[1].date + "T12:00:00Z").localeCompare(stamp(a[1]) || a[1].date + "T12:00:00Z")).slice(0, 30);
 const li = feed.map(([k, x]) => `<li><a href="${href(k, x)}">${isNew(x) ? "<em>NEW</em>" : ""}${icon(k, x)}<small>${esc(k === "k" ? "Update" : fmt(x))}</small> ${esc(k === "s" ? SCT[x.type][0].split(" ")[0] + ": " + x.title : k === "c" ? "Cyberattack: " + x.target : k === "e" ? "Editor's column: " + x.title : titleOf(k, x))}</a></li>`).join("");
 $("tk").innerHTML = `<ul>${li}</ul><ul aria-hidden="true">${li.replace(/<a /g, '<a tabindex="-1" ')}</ul>`;
 $("tk").style.setProperty("--dur", feed.length * 7 + "s");
}
$("asof").textContent = new Date(UPD).toLocaleDateString("en-GB", {day: "numeric", month: "long", year: "numeric"});
$("yr").textContent = Math.max(2026, new Date().getFullYear());
// light / dark switch (remembered per visitor; default follows the device)
{
 const root = document.documentElement, mq = matchMedia("(prefers-color-scheme: dark)");
 const eff = () => root.dataset.theme || (mq.matches ? "dark" : "light");
 const label = () => { $("theme").textContent = eff() === "dark" ? "☀ Light mode" : "☾ Dark mode"; };
 $("theme").onclick = () => { const t = eff() === "dark" ? "light" : "dark"; root.dataset.theme = t; try { localStorage.setItem("wt-theme", t); } catch (e) {} label(); };
 mq.addEventListener?.("change", label); label();
}
// running total counter
{
 const H = (SITE.history || []).slice(), now = {t: SITE.updated, k: C.length, i: I.length, c: Y.length, s: S.length};
 if (H.length && H[H.length - 1].t === now.t) H[H.length - 1] = now; else H.push(now);
 const tot = h => h.k + h.i + h.c + (h.s || 0), cur = H[H.length - 1], prev = H[H.length - 2];
 const day = [...H].reverse().find(h => UPD - Date.parse(h.t) >= 864e5);
 const delta = (a, b, what) => { if (!b) return what === "since last update" ? `<span class="d flat">Count started 17 Dec</span>` : ""; const d = tot(a) - tot(b); return `<span class="d ${d > 0 ? "up" : d < 0 ? "down" : "flat"}">${d > 0 ? "▲ +" : d < 0 ? "▼ " : ""}${d === 0 ? "No change" : d} ${esc(what)}</span>`; };
 const part = (n, b, key, label) => `<div><b>${n}${b && n - (b[key] || 0) ? ` <small style="display:inline;font:600 13px Inter">${n - (b[key] || 0) > 0 ? "+" : ""}${n - (b[key] || 0)}</small>` : ""}</b><small>${esc(label)}</small></div>`;
 $("tally").innerHTML = `<div class="big"><b>${tot(cur)}</b>${delta(cur, prev, "since last update")}</div>
  <div class="lab">events on the map right now, all layers${day ? " · " + delta(cur, day, "in 24 hours").replace(/class="d /, 'style="font-size:13px" class="d ') : ""}</div>
  <div class="parts">${part(cur.k, prev, "k", "conflicts")}${part(cur.i, prev, "i", "incidents")}${part(cur.c, prev, "c", "cyber and AI attacks")}${part(cur.s || 0, prev, "s", "statecraft")}</div>`;
}
const INTRO = `<button class="x" aria-label="Close panel" data-close>×</button><h2>Pick a pin</h2>
 <p>Circles are wars, insurgencies, flashpoints and unrest; bigger and redder means deadlier. Diamonds are dated incidents. Squares are cyberattacks, with a red outline where AI was used. Turn on <strong>Statecraft</strong> for triangles marking arms deals, sanctions, elections and diplomacy, with hatched countries where an election or summit is country-wide. <strong>Pulsing rings mark the ${newCount} newest events.</strong></p>
 <p>The map refreshes with new events, attacks and articles every two hours. Click a country to see how Washington, Moscow and Beijing each class it.</p>
 <p>Start with <a href="${href("k", {id: "ukraine"})}">Russia–Ukraine</a>, <a href="${href("k", {id: "iran"})}">the war with Iran</a> or <a href="${href("k", {id: "sudan"})}">Sudan</a>.</p>`;
$("pn-map").innerHTML = INTRO;
const panel = html => { const p = $("pn-map"); p.hidden = false; p.innerHTML = `<button class="x" aria-label="Close panel" data-close>×</button>` + html; p.scrollTop = 0; };
document.addEventListener("click", e => { if (e.target.closest("[data-close]")) e.target.closest("aside").hidden = true; });
function homeFill(f) {
 const id = f.id ?? f.properties.name;
 if (lens === "conflict") { const lv = cLevel[id]; return lv ? `color-mix(in srgb, ${LVC[lv]} ${lv === 4 ? 70 : 55}%, var(--land))` : null; }
 const r = relOf(lens, id); return r ? RELC[r] : null;
}
function homeKey() {
 const from = PERIODS[period], grp = (t, items) => items ? `<div class="kg"><b>${t}</b>${items}</div>` : "";
 let h = grp(lens === "conflict" ? "Conflicts" : esc(L[lens].label), lens === "conflict" ? [4,3,2,1].map(l => `<span><i class="dot" style="background:${LVC[l]}"></i>${LV[l]}</span>`).join("")
  : ["ally","partner","rival","adversary","claimed"].filter(r => L[lens][r]?.length).map(r => `<span><i class="sqm" style="background:${RELC[r]}"></i>${REL[r]}</span>`).join("") + `<span><i class="sqm" style="background:var(--land)"></i>Neutral</span>`);
 if (layers.has("i")) { const on = new Set(I.filter(i => i.date >= from).map(i => i.cat)); h += grp("Incidents", Object.keys(ICAT).filter(c => on.has(c)).map(c => `<span>${dm(c)}${esc(ICAT[c][0])}</span>`).join("")); }
 if (layers.has("c")) { const on = new Set(Y.filter(y => y.date >= from).map(y => y.origin)); h += grp("Cyberattacks by origin", Object.keys(CYO).filter(o => on.has(o)).map(o => `<span>${sq(o)}${esc(CYO[o][0])}</span>`).join("")); }
 if (layers.has("s")) h += grp("Statecraft", Object.keys(SCT).map(t => `<span>${tri(t)}${esc(SCT[t][0])}</span>`).join(""));
 h += grp("Also", `<span><i class="dot" style="background:transparent;box-shadow:0 0 0 2px var(--ink)"></i>Pulsing ring: new</span>` + (layers.has("c") ? `<span><i class="sqm" style="background:transparent;box-shadow:0 0 0 2px #ff2d1f"></i>Red outline: AI used</span>` : "") + (E.some(x => x.lat != null && x.date >= from) ? `<span>${star}Editor's column</span>` : ""));
 return h;
}
function homeData() {
 const from = PERIODS[period];
 homeMap.set({k: layers.has("k") ? C : [], i: layers.has("i") ? I.filter(i => i.date >= from) : [], c: layers.has("c") ? Y.filter(y => y.date >= from) : [], e: E.filter(x => x.date >= from), s: layers.has("s") ? S.filter(x => x.date >= from) : [], sel: homeSel});
 const kb = $("mb-map").querySelector(".key"), cb = document.querySelector(".hero .ctlbar");
 if (kb && cb) cb.style.bottom = innerWidth > 1000 ? (kb.offsetHeight + 20) + "px" : "";
}
function homeCountry(f) {
 const id = f.id ?? f.properties.name;
 homeSel = "country:" + id;
 const rows = (cList[id] || []).map(c => ["k", byK[c]]);
 panel(`<h2>${esc(f.properties.name)}</h2><div class="meta">${["west","russia","china"].map(ln => { const r = relOf(ln, id); return `<span class="tag">${esc(L[ln].label)}: ${esc(r ? REL[r] : "Neutral or not aligned")}</span>`; }).join("")}</div>` +
  (rows.length ? list(rows, `Involved in ${rows.length} conflict${rows.length > 1 ? "s" : ""}`) : `<p>No active conflict on this map. The tags show how each bloc classes it.</p>`));
 homeData();
}
function initHome() {
 homeMap = makeMap($("mb-map"), {label: "World map of conflicts, incidents and cyberattacks", labels: true, fill: homeFill, key: homeKey, country: homeCountry,
  tip: (k, d) => k === "s" ? `<b>${esc(SCT[d.type][0])}: ${esc(d.title)}</b><br>${esc(fmt(d))} · ${esc(d.place)}` : k === "e" ? `<b>Editor's column: ${esc(d.title)}</b><br>${esc(fmt(d))} · ${esc(d.author)}` : k === "k" ? `<b>${esc(d.name)}</b><br>${esc(LV[d.level])}` : k === "i" ? `<b>${esc(d.title)}</b><br>${esc(fmt(d))} · ${esc(d.place)}` : `<b>Cyberattack: ${esc(d.target)}</b><br>${esc(fmt(d))} · ${esc(CYO[d.origin][0])}`,
  pick: (k, id) => { homeSel = k + ":" + id; panel(brief(k, id)); homeData(); }});
 homeData();
}
document.querySelectorAll("[data-lens]").forEach(b => b.onclick = () => { lens = b.dataset.lens; document.querySelectorAll("[data-lens]").forEach(x => x.setAttribute("aria-pressed", x.dataset.lens === lens)); homeMap?.paint(); });
document.querySelectorAll("[data-ly]").forEach(b => b.onclick = () => { const l = b.dataset.ly; layers.has(l) ? layers.delete(l) : layers.add(l); b.setAttribute("aria-pressed", layers.has(l)); homeData(); });
document.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { period = b.dataset.p; document.querySelectorAll("[data-p]").forEach(x => x.setAttribute("aria-pressed", x.dataset.p === period)); homeData(); });

const dfmt0 = d => new Date(d + "T12:00:00").toLocaleDateString("en-GB", {day: "numeric", month: "short", year: "numeric"});
// ---------- the scale of it ----------
{
 const ST = window.STATS;
 if (ST && ST.items?.length) {
  $("sgrid").innerHTML = ST.items.map(x => `<div><b>${esc(x.n)}</b><span>${esc(x.label)}</span><p>${esc(x.note)}</p>${x.est ? "<em>WorldTracker estimate</em>" : ""}<small>Source: ${esc(x.src)}</small></div>`).join("");
  const pins = C.length + I.length + Y.length + S.length, per = Math.round(ST.events / Math.max(1, I.length + Y.length + S.length));
  const pct = (I.length + Y.length + S.length) / ST.events * 100;
  $("scmp").innerHTML = `<p><strong>WorldTracker has ${pins.toLocaleString("en-GB")} pins on its map</strong> (${C.length} conflicts, ${I.length} incidents, ${Y.length} cyberattacks, ${S.length} statecraft moves). Set against ACLED's count alone, that is about ${pct < 0.1 ? pct.toFixed(2) : pct.toFixed(1)}% of the violent and protest events recorded worldwide.</p>
   <div class="bar" role="img" aria-label="WorldTracker's pinned events as a share of events recorded worldwide"><i style="width:${Math.max(pct, 0.3)}%"></i></div>
   <p>For every event we pin, roughly <strong>${per.toLocaleString("en-GB")}</strong> more were recorded. We choose the ones that shift the balance between states, and say so when we are guessing.</p>
   <small>Figures checked ${esc(dfmt0(ST.checked))}. The bar's red sliver is drawn wider than true scale so it stays visible.</small>`;
 } else $("scale").hidden = true;
}

// ---------- article index: dates, tags, categories ----------
const RULES = window.TAGRULES || [];
const regionOf = x => {
 if (x.conflict && byK[x.conflict]) return byK[x.conflict].region;
 const {lat, lon} = x;
 if (lon < -25) return "Americas";
 if (lat >= 12 && lat <= 42 && lon >= 34 && lon <= 63) return "Middle East";
 if (lat > 48 && lon < 100) return "Europe";
 if (lat > 35 && lon < 45) return "Europe";
 if (lat < 37 && lon < 52) return "Africa";
 if (lat < -10 && lon > 110) return "Oceania";
 if (lon < 92) return "South and Central Asia";
 return "East and Southeast Asia";
};
const lastK = c => [c.updated ? c.updated.slice(0, 10) : "", ...I.filter(i => i.conflict === c.id).map(i => i.date)].sort().pop() || "2026-12-17";
const TXT = {e: x => [x.title, x.dek, x.body, x.author, x.place].join(" "), k: c => [c.name, c.summary, c.status, c.latest, c.actors].join(" "), i: x => [x.title, x.what, x.who, x.place].join(" "), c: y => [y.target, y.sector, y.attacker, y.method, y.impact, y.geo, y.place].join(" "), s: x => [x.title, x.what, x.who, x.value, x.place, x.why].join(" ")};
const KIND = {e: "Editor's column", k: "Analysis and editorial", i: "Incident report", c: "Cyber and AI report", s: "Statecraft report"};
const ARTS = [...E.map(x => ["e", x]), ...C.map(x => ["k", x]), ...I.map(x => ["i", x]), ...Y.map(x => ["c", x]), ...S.map(x => ["s", x])].map(([k, x]) => {
 const text = TXT[k](x), tags = new Set(k === "e" ? (x.lat != null ? [regionOf(x)] : []) : [k === "k" ? x.region : regionOf(x)]);
 RULES.forEach(([n, r]) => { if (r.test(text)) tags.add(n); });
 (x.tags || []).forEach(t => tags.add(t));
 if (k === "c" && isAI(x)) tags.add("Artificial intelligence");
 if (k === "c") tags.add("Cyberattack");
 if (k === "s") tags.add({arms: "Arms deals", sanctions: "Sanctions and economic war", election: "Elections and politics", diplomacy: "Diplomacy"}[x.type]);
 const cat = k === "s" ? "s-" + x.type : k === "e" ? "e-col" : k === "k" ? "k-" + x.type : k === "i" ? "i-" + x.cat : "c-" + x.origin;
 const catLabel = k === "s" ? SCT[x.type][0] : k === "e" ? "Opinion" : k === "k" ? ONE[x.type] : k === "i" ? ICAT[x.cat][0] : CYO[x.origin][0];
 const date = k === "k" ? lastK(x) : x.date;
 if (k === "e") tags.add("Editor's column");
 return {k, x, id: k + ":" + x.id, tags: [...tags], cat, catLabel, date, hay: [titleOf(k, x), text, Array.isArray(x.bg) ? x.bg.flat().join(" ") : "", [...tags].join(" "), catLabel, KIND[k]].join(" ").toLowerCase()};
});
const ART = Object.fromEntries(ARTS.map(a => [a.id, a]));
const tagCount = {};
ARTS.forEach(a => a.tags.forEach(t => tagCount[t] = (tagCount[t] || 0) + 1));
const TAGS = Object.keys(tagCount).sort((a, b) => tagCount[b] - tagCount[a] || a.localeCompare(b));
const dfmt = d => new Date(d + "T12:00:00").toLocaleDateString("en-GB", {day: "numeric", month: "short", year: "numeric"});

// editorials, newest activity first
$("eds").innerHTML = E.map(x => `<a class="card ed" href="${href("e", {id: x.id})}"><small>Editor's column · By ${esc(x.author)}<span class="date">${esc(dfmt(x.date))}</span></small><h3>${esc(x.title)}</h3><p>${esc(x.dek || x.body.split(/\n\s*\n/)[0])}</p></a>`).join("") + C.filter(c => c.level >= 3).sort((a, b) => lastK(b).localeCompare(lastK(a)) || b.level - a.level).map(c =>
 `<a class="card ed" href="${href("k", {id: c.id})}"><small>Supposition · ${esc(c.region)}<span class="date">${esc(dfmt(lastK(c)))}</span></small><h3>${esc(c.name)}</h3><p>${esc((OUT[c.id]?.[0] || c.summary).split(/(?<=\.)\s/)[0])}</p></a>`).join("");

// article browser
const AF = {kind: "all", cat: null, tags: new Set(), q: "", asc: false, n: 24, allTags: false};
const CATS = {e: [],k: Object.keys(ONE).map(t => ["k-" + t, ONE[t], dot({level: 3}).replace("var(--l3)", "var(--l2)")]), i: Object.keys(ICAT).map(c => ["i-" + c, ICAT[c][0], dm(c)]), c: Object.keys(CYO).map(o => ["c-" + o, CYO[o][0], sq(o)]), s: Object.keys(SCT).map(t => ["s-" + t, SCT[t][0], tri(t)])};
$("akind").insertAdjacentHTML("beforeend", [["all", "Everything"], ...(E.length ? [["e", "Editor's columns"]] : []), ["k", "Analysis and editorials"], ["i", "Incident reports"], ["c", "Cyber and AI reports"], ...(S.length ? [["s", "Statecraft"]] : [])].map(([v, n]) =>
 `<button data-akind="${v}" aria-pressed="${v === "all"}">${esc(n)}<span class="n">${v === "all" ? ARTS.length : ARTS.filter(a => a.k === v).length}</span></button>`).join(""));
function renderArticles() {
 const toks = AF.q.toLowerCase().split(/\s+/).filter(Boolean);
 const rows = ARTS.filter(a => (AF.kind === "all" || a.k === AF.kind) && (!AF.cat || a.cat === AF.cat || (AF.cat === "c-ai" && a.k === "c" && isAI(a.x)))
  && [...AF.tags].every(t => a.tags.includes(t)) && toks.every(t => a.hay.includes(t)))
  .sort((a, b) => (AF.asc ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)) || (a.k === "k") - (b.k === "k") || (b.x.level || 0) - (a.x.level || 0) || titleOf(a.k, a.x).localeCompare(titleOf(b.k, b.x)));
 $("acat").innerHTML = AF.kind === "all" || AF.kind === "e" ? "" : `<span>Category</span>` + [...CATS[AF.kind], ...(AF.kind === "c" ? [["c-ai", "AI-enabled", `<i class="sqm" style="background:#fff;box-shadow:0 0 0 3px #ff2d1f"></i>`]] : [])]
  .map(([v, n, ic]) => { const c = ARTS.filter(a => v === "c-ai" ? a.k === "c" && isAI(a.x) : a.cat === v).length; return c ? `<button data-acat="${v}" aria-pressed="${AF.cat === v}">${ic}${esc(n)}<span class="n">${c}</span></button>` : ""; }).join("");
 const shown = AF.allTags ? TAGS : TAGS.slice(0, 22);
 $("atags").innerHTML = `<span>Tags</span>` + [...new Set([...AF.tags, ...shown])].map(t => `<button data-atag="${esc(t)}" aria-pressed="${AF.tags.has(t)}">${esc(t)}<span class="n">${tagCount[t]}</span></button>`).join("") +
  `<button data-moretags aria-pressed="false">${AF.allTags ? "Fewer tags" : `All ${TAGS.length} tags`}</button>`;
 const act = [AF.q && `matching "${AF.q}"`, AF.cat && (AF.cat === "c-ai" ? "AI-enabled" : ARTS.find(a => a.cat === AF.cat)?.catLabel), ...[...AF.tags].map(t => "tagged " + t)].filter(Boolean);
 $("aactive").innerHTML = act.length ? `Showing ${rows.length} article${rows.length === 1 ? "" : "s"} ${act.map(esc).join(", ")} · <button data-aclear style="min-height:32px;padding:0 12px;font-size:14px">Clear filters</button>` : "";
 $("acount").textContent = rows.length;
 $("alist").innerHTML = rows.slice(0, AF.n).map(a => {
  const x = a.x, lead = a.k === "e" ? (x.dek || x.body) : a.k === "k" ? (OUT[x.id]?.[0] || x.summary) : a.k === "i" || a.k === "s" ? x.what : x.impact;
  return `<a class="card" href="${href(a.k, x)}"><small>${icon(a.k, x)}${esc(KIND[a.k])} · ${esc(a.catLabel)}<span class="date">${esc(dfmt(a.date))}</span></small><h3>${esc(titleOf(a.k, x))}</h3><p>${esc(lead.split(/(?<=\.)\s/)[0])}</p><div class="tg">${a.tags.slice(0, 5).map(t => `<span>${esc(t)}</span>`).join("")}</div></a>`;
 }).join("") || "<p>No articles match. Try fewer filters.</p>";
 $("amore").style.display = rows.length > AF.n ? "" : "none";
 $("amore").textContent = `Show more articles (${rows.length - Math.min(AF.n, rows.length)} more)`;
}
function setQuery(q) { AF.q = q.trim(); AF.n = 24; $("qa").value = AF.q; $("gq").value = AF.q; renderArticles(); }
$("qa").oninput = () => setQuery($("qa").value);
$("asort").onclick = () => { AF.asc = !AF.asc; $("asort").textContent = AF.asc ? "Oldest first" : "Newest first"; renderArticles(); };
$("amore").onclick = () => { AF.n += 24; renderArticles(); };
document.addEventListener("click", e => {
 const t = e.target.closest("button");
 if (!t) return;
 if (t.dataset.akind) { AF.kind = t.dataset.akind; AF.cat = null; AF.n = 24; document.querySelectorAll("[data-akind]").forEach(b => b.setAttribute("aria-pressed", b.dataset.akind === AF.kind)); renderArticles(); }
 else if (t.dataset.acat) { AF.cat = AF.cat === t.dataset.acat ? null : t.dataset.acat; AF.n = 24; renderArticles(); }
 else if (t.dataset.atag) { const g = t.dataset.atag; AF.tags.has(g) ? AF.tags.delete(g) : AF.tags.add(g); AF.n = 24; renderArticles(); }
 else if ("moretags" in t.dataset) { AF.allTags = !AF.allTags; renderArticles(); }
 else if ("aclear" in t.dataset) { AF.cat = null; AF.tags.clear(); setQuery(""); }
 else if (t.dataset.gotag && STATIC && /\/(a|i|c|e|s)\/[a-z0-9-]+\/?/.test(location.pathname)) { location.href = ROOT + "#tag=" + encodeURIComponent(t.dataset.gotag); }
 else if (t.dataset.gotag) { AF.kind = "all"; AF.cat = null; AF.tags = new Set([t.dataset.gotag]); document.querySelectorAll("[data-akind]").forEach(b => b.setAttribute("aria-pressed", b.dataset.akind === "all")); setQuery(""); location.hash = "articles"; route(); }
});
$("gs").onsubmit = e => { e.preventDefault(); if (STATIC && /\/(a|i|c|e|s)\/[a-z0-9-]+\/?/.test(location.pathname)) { location.href = ROOT + "#q=" + encodeURIComponent($("gq").value.trim()); return; } AF.kind = "all"; AF.cat = null; AF.tags.clear(); document.querySelectorAll("[data-akind]").forEach(b => b.setAttribute("aria-pressed", b.dataset.akind === "all")); setQuery($("gq").value); if (location.hash !== "#articles") location.hash = "articles"; else route(); };
renderArticles();
function renderRegions() {
 const q = $("qk").value.trim().toLowerCase();
 $("regions").innerHTML = [...new Set(C.map(c => c.region))].map(r => {
  const rows = C.filter(c => c.region === r && (!q || [c.name, c.summary, c.actors].join(" ").toLowerCase().includes(q))).sort((a, b) => b.level - a.level);
  return rows.length ? `<div><h3>${esc(r)}</h3>${list(rows.map(c => ["k", c, ONE[c.type] + " · " + LV[c.level]]))}</div>` : "";
 }).join("") || "<p>No conflicts match.</p>";
}
$("qk").oninput = renderRegions; renderRegions();
$("lenses").innerHTML = ["west","russia","china"].map(ln => {
 const o = L[ln], rows = ["ally","partner","rival","adversary","claimed"].filter(r => o[r]?.length), max = Math.max(...rows.map(r => o[r].length));
 return `<article><h3>${esc(o.label)}</h3><p style="margin-top:8px">${esc(o.note)}</p><div class="bars">${rows.map(r =>
  `<div><span>${esc(REL[r].split(" ")[0])}</span><em style="width:${(o[r].length / max * 65).toFixed(0)}%;background:${RELC[r]}"></em>${o[r].length}</div>`).join("")}</div>
  <button data-show-lens="${ln}">Show on the map</button></article>`;
}).join("");
document.querySelectorAll("[data-show-lens]").forEach(b => b.onclick = () => { $("lens-" + b.dataset.showLens).click(); $("mb-map").scrollIntoView({behavior: reduced() ? "auto" : "smooth", block: "center"}); });

// ---------- CYBER ----------
let cyMode = "all", cyMap = null, cySel = null;
const cyOrig = new Set(Object.keys(CYO));
$("cy-figs").innerHTML = [[Y.length, "significant attacks pinned"], [Y.filter(isAI).length, "reported as AI-enabled", "r"], [Y.filter(verified).length, "attributed by a government"], [Y.filter(y => y.origin === "unknown").length, "still unattributed"], [Y.filter(y => !["criminal", "unknown"].includes(y.origin)).length, "linked to a state"]]
 .map(([n, t, cl]) => `<div><b class="${cl || ""}">${n}</b>${esc(t)}</div>`).join("");
$("cy-orig").insertAdjacentHTML("beforeend", Object.entries(CYO).map(([o, [n]]) => `<button class="chip" data-co="${o}" aria-pressed="true">${sq(o)}${esc(n)}<span class="n">${Y.filter(y => y.origin === o).length}</span></button>`).join(""));
const cyVis = () => Y.filter(y => cyOrig.has(y.origin) && (cyMode === "all" || (cyMode === "ai" && isAI(y)) || (cyMode === "ver" && verified(y)) || (cyMode === "pot" && !verified(y) && y.conf !== "unattributed")));
function cyRender() {
 const q = $("qc").value.trim().toLowerCase();
 const rows = cyVis().filter(y => !q || [y.target, y.place, y.sector, y.attacker, y.method].join(" ").toLowerCase().includes(q));
 $("cylog").innerHTML = rows.map(y => `<li><a href="${href("c", {id: y.id})}">${sq(y.origin)}<span>${esc(y.target)}<small>${esc(fmt(y))} · ${esc(y.place)}${isAI(y) ? " · AI-enabled" : ""}</small></span></a></li>`).join("") || "<li>No attacks match these filters.</li>";
 cyMap?.set({c: cyVis(), sel: cySel});
}
document.querySelectorAll("[data-cf]").forEach(b => b.onclick = () => { cyMode = b.dataset.cf; document.querySelectorAll("[data-cf]").forEach(x => x.setAttribute("aria-pressed", x.dataset.cf === cyMode)); cyRender(); });
document.querySelectorAll("[data-co]").forEach(b => b.onclick = () => { const o = b.dataset.co; cyOrig.has(o) ? cyOrig.delete(o) : cyOrig.add(o); b.setAttribute("aria-pressed", cyOrig.has(o)); cyRender(); });
$("qc").oninput = cyRender;
function initCyber() {
 cyMap = makeMap($("mb-cyber"), {label: "World map of cyberattacks", key: () => Object.entries(CYO).filter(([o]) => cyOrig.has(o)).map(([o, [n]]) => `<span>${sq(o)}${esc(n)}</span>`).join("") + `<span><i class="sqm" style="background:#fff;box-shadow:0 0 0 3px #ff2d1f"></i>AI-enabled</span>`,
  tip: (k, d) => `<b>${esc(d.target)}</b><br>${esc(fmt(d))} · ${esc(CYO[d.origin][0])}${isAI(d) ? "<br>AI-enabled" : ""}`,
  pick: (k, id) => { cySel = "c:" + id; $("pn-cyber").innerHTML = brief("c", id); $("pn-cyber").scrollTop = 0; cyMap.set({sel: cySel}); }});
 cyRender();
}
const AE = window.AI_ESSAY;
$("ai-essay").innerHTML = `<span class="label op">Editorial</span><h2 id="h-ai" style="margin-bottom:10px">${esc(AE.title)}</h2><p class="mute" style="font-size:19px">${esc(AE.dek)}</p>${AE.body.map((p, n) => `<p${n ? "" : ' class="first"'}>${esc(p)}</p>`).join("")}`;
$("ai-list").innerHTML = `<h3>AI-enabled attacks on record</h3>` + list(Y.filter(isAI).map(y => ["c", y]));
cyRender();

// ---------- CONNECTIONS ----------
let connMap = null, curThread = TH[0]?.id;
const G = window.GRAND;
$("grand").innerHTML = `<span class="label op">Supposition</span><h1 style="margin:6px 0 12px">${esc(G.title)}</h1><p class="mute" style="font-size:20px;line-height:1.45">${esc(G.dek)}</p>${G.body.map((p, n) => `<p${n ? "" : ' class="first"'}>${esc(p)}</p>`).join("")}`;
$("grand-side").innerHTML = `<h3>The ${TH.length} threads</h3><ul class="links">${TH.map(t => `<li><a href="${tref(t.id)}"><span>${esc(t.title)}<small>${esc(TCONF[t.conf])}</small></span></a></li>`).join("")}</ul>`;
$("tabs").innerHTML = TH.map(t => `<button data-th="${esc(t.id)}" aria-pressed="false">${esc(t.title)}</button>`).join("");
$("thread-cards").innerHTML = TH.map(t => `<a class="card" href="${tref(t.id)}"><small><span class="tag conf-${t.conf}">${esc(TCONF[t.conf])}</span>&nbsp; ${t.items.length} linked pins</small><h3>${esc(t.title)}</h3><p>${esc(t.thesis)}</p></a>`).join("");
$("h-thr").textContent = "Every thread, with our confidence";
document.querySelectorAll("[data-th]").forEach(b => b.onclick = () => { location.hash = "t-" + b.dataset.th; });
const itemsOf = t => t.items.map(([k, id, note]) => [k, BY[k][id], note]).filter(r => r[1]);
function showThread(id, fit) {
 const t = TH.find(x => x.id === id) || TH[0]; curThread = t.id;
 document.querySelectorAll("[data-th]").forEach(b => b.setAttribute("aria-pressed", b.dataset.th === t.id));
 const rows = itemsOf(t);
 $("pn-conn").innerHTML = `<div class="meta"><span class="tag conf-${t.conf}">${esc(TCONF[t.conf])}</span></div><h2>${esc(t.title)}</h2><p style="margin-top:10px"><strong>${esc(t.thesis)}</strong></p>${t.body.map(p => `<p>${esc(p)}</p>`).join("")}${list(rows, "The evidence on the map")}`;
 $("pn-conn").scrollTop = 0;
 if (!connMap) return;
 const hub = rows[0][1], pt = x => [x.lon, x.lat];
 connMap.set({k: rows.filter(r => r[0] === "k").map(r => r[1]), i: rows.filter(r => r[0] === "i").map(r => r[1]), c: rows.filter(r => r[0] === "c").map(r => r[1]), s: rows.filter(r => r[0] === "s").map(r => r[1]),
  links: rows.slice(1).map(r => [pt(hub), pt(r[1])]), sel: rows[0][0] + ":" + hub.id});
 if (fit) connMap.fit(rows.map(r => r[1]));
}
function initConn() {
 connMap = makeMap($("mb-conn"), {label: "Map of linked incidents", labels: false,
  key: () => `<span><i class="dot" style="background:var(--l3)"></i>Conflict</span><span>${dm("sabotage")}Incident</span><span>${sq("russia")}Cyberattack</span><span>Dashed lines link each pin to the thread's core</span>`,
  tip: (k, d) => `<b>${esc(titleOf(k, d))}</b><br>Click to read`,
  pick: (k, id) => { location.hash = PRE[k] + id; }});
}

// ---------- ARTICLES ----------
function globe(el, x, hl) {
 if (!FEATS) { pending.push(() => globe(el, x, hl)); return; }
 const S = 280, pr = d3.geoOrthographic().rotate([-x.lon, -x.lat]).fitExtent([[4, 4], [S - 4, S - 4]], {type: "Sphere"}), p = d3.geoPath(pr), hs = new Set(hl || []);
 const pt = pr([x.lon, x.lat]);
 el.innerHTML = `<svg viewBox="0 0 ${S} ${S}" role="img" aria-label="Globe locating ${esc(x.place || x.name || "")}"><path class="sph" d="${p({type: "Sphere"})}"/>${FEATS.map(f => `<path class="gc${hs.has(String(f.id ?? f.properties.name)) ? " hl" : ""}" d="${p(f) || ""}"/>`).join("")}<circle cx="${pt[0]}" cy="${pt[1]}" r="7" fill="#fff" stroke="#111" stroke-width="2"/><circle cx="${pt[0]}" cy="${pt[1]}" r="3" fill="var(--red)"/></svg>` + el.dataset.cap;
}
function threadsBox(keys) {
 const seen = new Map();
 keys.forEach(key => (inThreads[key] || []).forEach(([t]) => seen.set(t.id, t)));
 if (!seen.size) return "";
 return `<div class="box"><h3>Connected threads</h3><ul class="links">${[...seen.values()].map(t => `<li><a href="${tref(t.id)}"><span>${esc(t.title)}<small>${esc(TCONF[t.conf])}</small></span></a></li>`).join("")}</ul></div>`;
}
const bgBlock = x => Array.isArray(x.bg) && x.bg.length ? `<h2>Background: the people and organisations involved</h2><span class="label">Report</span>${x.bg.map(b => `<p><strong>${esc(b[0])}.</strong> ${esc(b[1])}</p>`).join("")}` : "";
// "What came before": earlier events that may bear on this one. Entries are [kind, id, why, conf]
// linking to an item on the site, or [null, "date", text, conf] for an earlier event not posted on its own.
// conf: "established" (sources link them) or "possible" (our reading; labelled as such).
const beforeBlock = x => {
 if (!Array.isArray(x.before) || !x.before.length) return "";
 const rows = x.before.map(([k, id, why, conf]) => {
  const tag = conf === "established" ? `<small class="bconf est">Link reported by sources</small>` : `<small class="bconf">Possible link: our reading</small>`;
  if (k) { const y = BY[k]?.[id]; if (!y) return ""; return `<li><a href="${href(k, y)}">${esc(titleOf(k, y))}</a> <span class="bdate">${esc(fmt(y))}</span><br>${esc(why)} ${tag}</li>`; }
  return `<li><b>${esc(id)}.</b> ${esc(why)} ${tag}</li>`;
 }).join("");
 return rows ? `<h2>What came before</h2><span class="label">Context</span><ul class="before">${rows}</ul>` : "";
};
const src = x => (x.single ? `<p class="src"><strong>One side's account:</strong> so far this has been reported only by one party to the events or outlets aligned with it, and has not been independently confirmed. It is included so readers can weigh it for themselves.</p>` : "") + (x.src ? `<p class="src">Main source: ${esc(x.src[0])}.${Array.isArray(x.also) && x.also.length ? ` Also drawn on: ${esc(x.also.join(", "))}.` : ""} Reporting up to ${esc(new Date(x.updated || x.added || SITE.updated).toLocaleDateString("en-GB", {day:"numeric", month:"long", year:"numeric"}))}.</p>` : "");
const tagRow = id => { const a = ART[id]; return a ? `<div class="tagrow" aria-label="Tags">${a.tags.map(t => `<button data-gotag="${esc(t)}">${esc(t)}</button>`).join("")}</div>` : ""; };
const shell = (back, main, side, id) => `<a class="back" href="${ROOT + back[0]}">← ${esc(back[1])}</a><div class="art"><article class="body">${main.replace("<!--tags-->", tagRow(id))}</article><div class="side">${side}</div></div>`;
const md = t => esc(t).split(/\n\s*\n/).map(b => {
 b = b.trim()
  .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\*(.+?)\*/g, "<em>$1</em>")
  .replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
 if (b.startsWith("## ")) return `<h2>${b.slice(3)}</h2>`;
 if (b.startsWith("&gt; ")) return `<blockquote>${b.slice(5).replace(/\n&gt; ?/g, "<br>")}</blockquote>`;
 return `<p>${b.replace(/\n/g, "<br>")}</p>`;
}).join("");
function artColumn(x) {
 const main = `<div class="kicker"><span class="tag ai">Editor's column</span>${esc(fmt(x))}</div>
  <h1>${esc(x.title)}</h1>${x.dek ? `<p class="dek">${esc(x.dek)}</p>` : ""}<p class="byline">By <strong>${esc(x.author)}</strong>${x.place ? ` · ${esc(x.place)}` : ""}</p><!--tags-->
  <span class="label op">Opinion</span>${md(x.body)}
  <p class="src">This column is the author's own opinion and does not necessarily reflect the reporting elsewhere on WorldTracker.</p>`;
 const side = (x.lat != null ? `<div class="globe" id="gl" data-cap="&lt;p&gt;${esc(esc(x.place || ""))}&lt;/p&gt;"></div>` : "") + `<div class="box"><h3>More columns</h3>${list(E.filter(y => y.id !== x.id).slice(0, 5).map(y => ["e", y, fmt(y)])) || "<p>More coming soon.</p>"}</div>`;
 return [shell(["#map", "Front page"], main, side, "e:" + x.id), x.lat != null ? x : null, []];
}
function artConflict(c) {
 const inc = I.filter(i => i.conflict === c.id), o = OUT[c.id];
 const main = `<div class="kicker"><span class="tag lv" style="background:${LVC[c.level]};color:${c.level < 3 ? "#111" : "#fff"}">${esc(LV[c.level])}</span>${esc(c.region)} · ${esc(ONE[c.type])} · Since ${esc(c.since)}</div>
  <h1>${esc(c.name)}</h1><p class="dek">${esc(c.status)}</p><!--tags-->
  <span class="label">Report</span>
  <p>${esc(c.summary)}</p>
  <h2>The latest</h2><p>${esc(c.latest)}</p>
  ${c.figures ? `<h2>The human toll</h2><p>${esc(c.figures)}</p>` : ""}
  <h2>Who is involved</h2><p>${esc(c.actors)}</p>
  <h2>Three capitals, three stories</h2><span class="label">Perspectives</span>
  <div class="pov"><div class="w"><b>How the West frames it</b>${esc(c.west)}</div><div class="r"><b>How Moscow frames it</b>${esc(c.russia)}</div><div class="z"><b>How Beijing frames it</b>${esc(c.china)}</div></div>
  ${o ? `<div class="sup"><span class="label op">Supposition</span><h2>What we think happens next</h2><p>${esc(o[0])}</p><p class="sig">${esc(o[1])}</p></div>` : ""}
  ${inc.length ? `<h2>Incidents on the map</h2>${list(inc.map(i => ["i", i]))}` : ""}
  <p class="src">Compiled from Al Jazeera, Reuters, CGTN, CFR, International Crisis Group, ACLED and UN agencies. Reporting up to 17 December 2026.</p>`;
 const side = `<div class="globe" id="gl" data-cap="&lt;p&gt;Highlighted: countries directly involved.&lt;/p&gt;"></div>${threadsBox(["k:" + c.id, ...inc.map(i => "i:" + i.id)])}
  <div class="box"><h3>Map it</h3><p style="font-size:15px">See this conflict among all the others.</p><a class="cta" href="${flyref("map", "k", c.id)}">Open on the map</a></div>`;
 return [shell(["#map", "Conflict map"], main, side, "k:" + c.id), c, c.countries];
}
function artIncident(i) {
 const c = byK[i.conflict], sib = c ? I.filter(x => x.conflict === c.id && x.id !== i.id).slice(0, 6) : [];
 const main = `<div class="kicker"><span class="tag">${dm(i.cat)}${esc(ICAT[i.cat][0])}</span>${esc(fmt(i))}${c ? ` · <a href="${href("k", {id: c.id})}">${esc(c.name)}</a>` : ""}</div>
  <h1>${esc(i.title)}</h1><p class="dek">${esc(i.place)}${i.approx ? " (the pin marks the general area)" : ""}</p><!--tags-->
  <span class="label">Report</span><p>${esc(i.what)}</p>
  <h2>${i.cat === "provocation" ? "Who acted" : "Attribution and suspected motive"}</h2><p>${esc(i.who)}</p>
  ${i.by ? `<p><strong>Protested by:</strong> ${esc(i.by)}</p>` : ""}
  ${i.views?.length ? `<h2>Competing accounts</h2><span class="label">Perspectives</span><div class="pov">${i.views.map(v => `<div><b>${esc(v[0])}</b>${esc(v[1])}</div>`).join("")}</div>` : ""}
  ${beforeBlock(i)}${bgBlock(i)}
  ${c && OUT[c.id] ? `<div class="sup"><span class="label op">Supposition</span><h2>Why it matters</h2><p>This incident belongs to ${esc(c.name)}. ${esc(OUT[c.id][0])}</p>${(inThreads["i:" + i.id] || []).map(([t, note]) => `<p class="sig">In our thread "${esc(t.title)}" we read it as: ${esc(note)}. ${esc(t.thesis)}</p>`).join("")}</div>`
   : (inThreads["i:" + i.id] || []).length ? `<div class="sup"><span class="label op">Supposition</span><h2>Why it matters</h2>${inThreads["i:" + i.id].map(([t, note]) => `<p>${esc(t.thesis)}</p><p class="sig">From our thread "${esc(t.title)}": ${esc(note)}.</p>`).join("")}</div>` : ""}
  ${sib.length ? `<h2>More from this conflict</h2>${list(sib.map(x => ["i", x]))}` : ""}${src(i)}`;
 const side = `<div class="globe" id="gl" data-cap="&lt;p&gt;${esc(esc(i.place))}&lt;/p&gt;"></div>${threadsBox(["i:" + i.id])}<div class="box"><h3>Map it</h3><a class="cta" href="${flyref("map", "i", i.id)}">Open on the map</a></div>`;
 return [shell(["#map", "Conflict map"], main, side, "i:" + i.id), i, []];
}
function artCyber(y) {
 const rel = Y.filter(x => x.id !== y.id && (x.origin === y.origin || (isAI(y) && isAI(x)))).slice(0, 6);
 const main = `<div class="kicker">${isAI(y) ? `<span class="tag ai">AI-enabled</span>` : ""}<span class="tag">${sq(y.origin)}${esc(CYO[y.origin][0])}</span>${esc(fmt(y))} · ${esc(y.sector)}</div>
  <h1>${esc(y.target)}</h1><p class="dek">Cyberattack · ${esc(y.place)}</p><!--tags-->
  <span class="label">Report</span>
  <h2 style="margin-top:12px">How it was done</h2><p>${esc(y.method)}</p>
  <h2>Scope and scale</h2><p>${esc(y.scale)}</p>
  <h2>Immediate impact</h2><p>${esc(y.impact)}</p>
  <h2>The cost</h2><p>${esc(y.money)}</p>
  <h2>Who is behind it</h2><p>${esc(y.attacker)}</p><p class="mute"><strong>Attribution:</strong> ${esc(CONF[y.conf])}. ${verified(y) ? "We treat this as a verified attribution." : y.conf === "unattributed" ? "No one has been publicly blamed." : "We treat this as a potential, not verified, attribution."}</p>
  ${beforeBlock(y)}${bgBlock(y)}
  ${y.geo || inThreads["c:" + y.id] ? `<div class="sup"><span class="label op">Supposition</span><h2>What it means</h2>${y.geo ? `<p>${esc(y.geo)}</p>` : ""}${(inThreads["c:" + y.id] || []).map(([t, note]) => `<p class="sig">In our thread "${esc(t.title)}" we read it as: ${esc(note)}. ${esc(t.thesis)}</p>`).join("")}</div>` : ""}
  ${rel.length ? `<h2>Related attacks</h2>${list(rel.map(x => ["c", x]))}` : ""}${src(y)}`;
 const side = `<div class="globe" id="gl" data-cap="&lt;p&gt;${esc(esc(y.place))}&lt;/p&gt;"></div>${threadsBox(["c:" + y.id])}<div class="box"><h3>Map it</h3><a class="cta" href="${flyref("cyber", "c", y.id)}">Open on the cyber map</a></div>`;
 return [shell(["#cyber", "Cyber and AI threats"], main, side, "c:" + y.id), y, []];
}

function artStatecraft(x) {
 const c = byK[x.conflict], rel = (x.rel || []).map(([k, id]) => [k, BY[k]?.[id]]).filter(r => r[1]);
 const same = S.filter(y => y.id !== x.id && (y.type === x.type || (x.conflict && y.conflict === x.conflict))).slice(0, 6);
 const main = `<div class="kicker"><span class="tag">${tri(x.type)}${esc(SCT[x.type][0])}</span>${esc(fmt(x))}${c ? ` · <a href="${href("k", {id: c.id})}">${esc(c.name)}</a>` : ""}</div>
  <h1>${esc(x.title)}</h1><p class="dek">${esc(x.place)}</p><!--tags-->
  <span class="label">Report</span><p>${esc(x.what)}</p>
  <h2>Who is involved</h2><p>${esc(x.who)}</p>
  ${x.value ? `<h2>${x.type === "election" ? "The result" : "Value and scale"}</h2><p>${esc(x.value)}</p>` : ""}
  ${x.views?.length ? `<h2>Competing accounts</h2><span class="label">Perspectives</span><div class="pov">${x.views.map(v => `<div><b>${esc(v[0])}</b>${esc(v[1])}</div>`).join("")}</div>` : ""}
  ${beforeBlock(x)}${bgBlock(x)}
  ${x.why || (c && OUT[c.id]) ? `<div class="sup"><span class="label op">Supposition</span><h2>Why it matters</h2>${x.why ? `<p>${esc(x.why)}</p>` : ""}${c && OUT[c.id] ? `<p class="sig">On ${esc(c.name)}: ${esc(OUT[c.id][0])}</p>` : ""}</div>` : ""}
  ${rel.length ? `<h2>Related on the map</h2>${list(rel)}` : ""}
  ${same.length ? `<h2>More statecraft</h2>${list(same.map(y => ["s", y]))}` : ""}${src(x)}`;
 const side = `<div class="globe" id="gl" data-cap="&lt;p&gt;${esc(esc(x.place))}&lt;/p&gt;"></div>${threadsBox(["s:" + x.id])}<div class="box"><h3>Map it</h3><a class="cta" href="${flyref("map", "s", x.id)}">Open on the map</a></div>`;
 return [shell(["#map", "Front page"], main, side, "s:" + x.id), x, x.countries || []];
}

// ---------- routing ----------
const VIEWS = ["map", "cyber", "connections", "about", "article"];
let cur = null, flyNext = null;
function show(v) {
 VIEWS.forEach(n => $("v-" + n).classList.toggle("on", n === v));
 document.querySelectorAll("[data-nav]").forEach(a => a.dataset.nav === v ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
 if (FEATS) { if (v === "map" && !homeMap) initHome(); if (v === "cyber" && !cyMap) initCyber(); if (v === "connections" && !connMap) initConn(); }
}
function route() {
 let h = location.hash.slice(1), m;
 const prev = cur, pm = STATIC && location.pathname.match(/\/(a|i|c|e|s)\/([a-z0-9-]+)\/?(index\.html)?$/);
 if (pm && h && !/^[aices]-/.test(h)) { location.href = ROOT + "#" + h; return; }
 if (pm && !h) h = pm[1] + "-" + pm[2];
 if (!h) h = "map";
 if ((m = h.match(/^(tag|q)=(.*)$/))) { const v = decodeURIComponent(m[2]); AF.kind = "all"; AF.cat = null; AF.tags = m[1] === "tag" ? new Set([v]) : new Set(); document.querySelectorAll("[data-akind]").forEach(b => b.setAttribute("aria-pressed", b.dataset.akind === "all")); setQuery(m[1] === "q" ? v : ""); history.replaceState(null, "", "#articles"); h = "articles"; }
 if ((m = h.match(/^(map|cyber)\/([kices]):([a-z0-9-]+)$/))) { flyNext = [m[2], m[3]]; h = m[1]; }
 if (VIEWS.includes(h) && h !== "article") { show(h); cur = h; }
 else if ((m = h.match(/^(a|i|c|e|s)-(.+)$/)) && BY[{a: "k", i: "i", c: "c", e: "e", s: "s"}[m[1]]][m[2]]) {
  const k = {a: "k", i: "i", c: "c", e: "e", s: "s"}[m[1]], x = BY[k][m[2]];
  const [html, pos, hl] = k === "s" ? artStatecraft(x) : k === "e" ? artColumn(x) : k === "k" ? artConflict(x) : k === "i" ? artIncident(x) : artCyber(x);
  $("article").innerHTML = html; show("article"); cur = h;
  document.title = titleOf(k, x) + " · WorldTracker";
  if (pos) globe($("gl"), pos, hl);
 }
 else if (h === "articles") { show("map"); cur = "map"; setTimeout(() => $("articles").scrollIntoView({behavior: reduced() ? "auto" : "smooth"}), 60); }
 else if ((m = h.match(/^t-(.+)$/))) { show("connections"); showThread(m[1], true); cur = "connections"; }
 else if (byK[h]) { location.replace("#a-" + h); return; }
 else { show("map"); cur = "map"; }
 if (!/^[aices]-/.test(h)) document.title = TITLE0;
 if (h === "articles") {}
 else if (h.startsWith("t-")) setTimeout(() => $("tabs").scrollIntoView({behavior: prev === "connections" && !reduced() ? "smooth" : "auto"}), 30);
 else if (cur !== prev) scrollTo(0, 0);
 if (cur === "connections" && !h.startsWith("t-")) showThread(curThread, true);
 if (flyNext && ((cur === "map" && homeMap) || (cur === "cyber" && cyMap))) {
  const [k, id] = flyNext, x = BY[k][id]; flyNext = null;
  if (cur === "map" && homeMap) { if (k === "c" || k === "s") { layers.add(k); $("ly-" + k).setAttribute("aria-pressed", true); } homeSel = k + ":" + id; panel(brief(k, id)); homeData(); homeMap.fly(x, k === "k" ? 3 : 4); setTimeout(() => $("mb-map").scrollIntoView({block: "center"}), 50); }
  if (cur === "cyber" && cyMap) { cySel = "c:" + id; $("pn-cyber").innerHTML = brief("c", id); cyMap.set({sel: cySel}); cyMap.fly(x, 4); setTimeout(() => $("mb-cyber").scrollIntoView({block: "center"}), 50); }
 }
}
document.addEventListener("click", e => { const a = e.target.closest("[data-fly]"); if (a) flyNext = a.dataset.fly.split(/:(.+)/); });
addEventListener("hashchange", route);
route();

fetch(ROOT + "countries-50m.json").then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(topo => {
 FEATS = topojson.feature(topo, topo.objects.countries).features.filter(f => f.properties.name !== "Antarctica");
 pending.splice(0).forEach(f => f());
 route();
}).catch(() => document.querySelectorAll(".hint").forEach(h => h.textContent = "The map could not load. The lists below still work."));

addEventListener("claude:export", e => {
 e.detail.setRows("#alist", ARTS.map(a => ({Date: dfmt(a.date), Type: KIND[a.k], Category: a.catLabel, Title: titleOf(a.k, a.x), Tags: a.tags.join(", "), Link: href(a.k, a.x)})));
 e.detail.setRows("#cylog", Y.map(y => ({Date: fmt(y), Target: y.target, Place: y.place, Origin: CYO[y.origin][0], Attribution: CONF[y.conf], "AI-enabled": isAI(y) ? "Yes" : "", Attacker: y.attacker, Impact: y.impact, Source: y.src[0]})));
});
}
