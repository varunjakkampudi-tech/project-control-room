"use strict";

function tickClock() {
  const now = new Date();
  const date = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long", year: "numeric"
  }).format(now);
  const time = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true
  }).format(now);
  document.getElementById("clock-date").textContent = date;
  document.getElementById("clock-time").textContent = time.toUpperCase() + " IST";
}
tickClock();
setInterval(tickClock, 1000);

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function linkBtn(label, href, primary, download) {
  if (!href) return `<span class="btn disabled" aria-disabled="true">${esc(label)} — n/a</span>`;
  const dl = download ? " download" : "";
  const ext = href.startsWith("http") ? ' target="_blank" rel="noopener"' : "";
  return `<a class="btn${primary ? " primary" : ""}" href="${esc(href)}"${ext}${dl}>${esc(label)}</a>`;
}

function projectCard(p) {
  const scored = typeof p.latest === "number";
  const change = scored && typeof p.previous === "number" ? p.latest - p.previous : null;
  const changeHtml = change === null ? "" :
    `<span class="change${change === 0 ? " flat" : ""}">${change > 0 ? "▲ +" + change : change === 0 ? "■ 0" : "▼ " + change} pts</span>`;
  const scoreHtml = scored
    ? `<div class="score"><span class="latest">${p.latest}%</span><span class="prev">previous ${p.previous}%</span>${changeHtml}</div>
       <div class="bar" role="progressbar" aria-label="${esc(p.name)} progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p.latest}"><span style="width:${p.latest}%"></span></div>`
    : `<div class="score"><span class="latest">Daily</span><span class="prev">publishing live</span></div>`;
  const liveClass = /live/i.test(p.status) ? " live" : "";
  return `<article class="card project">
    <div class="project-head"><h2>${esc(p.name)}</h2><span class="status${liveClass}">${esc(p.status)}</span></div>
    ${scoreHtml}
    <div class="meta"><span><b>Domain:</b> ${esc(p.domain)}</span></div>
    <div class="pending"><b>Pending from owner</b>${esc(p.pending)}</div>
    <div class="links">
      ${linkBtn("GitHub repo", p.repo)}
      ${linkBtn("Live site", p.live)}
      ${linkBtn("Download test pack", p.testPack, true, true)}
      ${linkBtn("Env template", p.envTemplate, false, true)}
    </div>
  </article>`;
}

fetch("data/projects.json")
  .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then((data) => {
    document.getElementById("updated-at").textContent = data.updated_at_ist;
    const scored = data.projects.filter((p) => typeof p.latest === "number");
    const avg = Math.round((scored.reduce((s, p) => s + p.latest, 0) / scored.length) * 10) / 10;
    document.getElementById("overall-value").textContent = avg + "%";
    document.getElementById("overall-bar").style.width = avg + "%";
    document.getElementById("overall-bar-wrap").setAttribute("aria-valuenow", avg);
    document.getElementById("overall-note").textContent =
      `Average of ${scored.length} scored projects · ${data.projects.length} tracked`;
    document.getElementById("project-grid").innerHTML = data.projects.map(projectCard).join("");
  })
  .catch(() => { document.getElementById("load-error").hidden = false; });
