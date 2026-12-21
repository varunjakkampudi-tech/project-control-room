"use strict";
(function(){const hour=Number(new Intl.DateTimeFormat("en-IN",{timeZone:"Asia/Kolkata",hour:"numeric",hour12:false}).format(new Date()));document.getElementById("greeting").textContent=hour<12?"Good morning":hour<17?"Good afternoon":"Good evening";})();

const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let allProjects=[],activeFilter="all";
function metaLink(label,href,text,dot){const inner=`<small>${label}</small><span><i class="dot ${dot}"></i>${esc(text)}</span>`;return href?`<a href="${esc(href)}" target="_blank" rel="noopener">${inner}</a>`:`<div>${inner}</div>`;}

const ICON_PATHS={'Website Business Leads':'M4 6h16v12H4zM4 7l8 6 8-6','Freelancing Profiles':'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM5 21a7 7 0 0 1 14 0','Konic Salon':'M6 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM6 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM8 9l11 9M8 15L19 6','Rules & Gates':'M12 3l7 3v6c0 5-3 8-7 9-4-1-7-4-7-9V6z',OraOne:'M4 5h16v11H8l-4 4z',CareerScope:'M4 7h16v13H4zM9 7V5h6v2',FixHub24:'M14 7a4 4 0 1 0-5 5L4 17l3 3 5-5a4 4 0 0 0 5-5l-3 3-3-1-1-3z',LensMate:'M3 10h7l2 3 2-3h7v6h-7l-2-3-2 3H3z',Training:'M4 5h13a3 3 0 0 1 3 3v11H7a3 3 0 0 1-3-3zM4 16a3 3 0 0 1 3-3h13',WILDHUB:'M6 9v6M3 11v2M18 9v6M21 11v2M6 12h12',ValueMela:'M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0',Jobs:'M4 8h16v11H4zM9 8V6h6v2M4 13h16','AI World 360':'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18'};
function iconSvg(name){const d=ICON_PATHS[name]||'M5 5h14v14H5z';return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`}
function card(p){const scored=typeof p.latest==="number";const change=scored&&typeof p.previous==="number"?p.latest-p.previous:null;
const changeHtml=change===null?"":`<span class="change${change===0?" flat":""}">${change>0?"▲ "+change+"%":change===0?"■ 0%":"▼ "+Math.abs(change)+"%"}</span>`;
const score=scored?`<div class="score-row"><div><small>Previous</small><strong>${p.previous}%</strong></div><span class="arrow">→</span><div><small>Latest</small><strong>${p.latest}%</strong></div>${changeHtml}</div>
<div class="bar-row"><div class="bar" role="progressbar" aria-label="${esc(p.name)} progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p.latest}"><span style="width:${p.latest}%"></span></div><b>${p.latest}%</b></div>`
:`<div class="score-row"><div><small>Yesterday</small><strong>Daily</strong></div><span class="arrow">→</span><div><small>Latest</small><strong>5 PM</strong></div><span class="change">▲ live</span></div>
<div class="bar-row"><div class="bar"><span style="width:100%"></span></div><b>Daily</b></div>`;
const nonePending=/^none/i.test(p.pending);
const compact=`<button type="button" class="compact-row" aria-expanded="false" aria-controls="detail-${esc(p.name.toLowerCase().replace(/[^a-z0-9]+/g,"-"))}"><span class="compact-dot" style="background:${esc(p.color)}">${iconSvg(p.name)}</span><div class="compact-main"><strong>${esc(p.name)}</strong><small>${esc(p.subtitle)} · ${esc(p.domainShort)}</small><div class="bar"><span style="width:${scored?p.latest:100}%"></span></div></div><div class="compact-score"><strong>${scored?p.latest+"%":"Daily"}</strong><small>${scored?"prev "+p.previous+"%":"5 PM IST"}</small></div><span class="compact-chevron">›</span></button>`;
return `<article class="card project" data-name="${esc(p.name.toLowerCase().replace(/[^a-z0-9]+/g,"-"))}" data-project="${esc(p.name)}">${compact}<div class="card-detail" role="region" aria-label="${esc(p.name)} details" id="detail-${esc(p.name.toLowerCase().replace(/[^a-z0-9]+/g,"-"))}">
<div class="project-head"><span class="proj-icon" style="background:${esc(p.color)}">${iconSvg(p.name)}</span><div><h2>${esc(p.name)}${p.daily?'<span class="daily-badge">DAILY</span>':""}</h2><small>${esc(p.subtitle)}</small></div><span class="updated">${esc(p.updated)}</span></div>
${score}
<div class="meta">${metaLink("GitHub",p.repo,p.repo?"main · synced":"—",p.repo?"green":"gray")}${metaLink("Live",p.live,p.liveLabel,p.live?"green":"amber")}${metaLink("Domain",null,p.domainShort,"gray")}</div>
<div class="pending-strip${nonePending?" none":""}">${nonePending?"<b>Nothing pending</b>":`Pending from owner: <b>${esc(p.pending)}</b>`}</div>
<div class="card-actions"><button class="btn detail-btn" type="button" data-detail="${esc(p.name)}">Details</button><a class="btn" href="${esc(p.testPack)}" download>Download test pack</a><a class="btn" href="${esc(p.envTemplate)}" download>Env template</a></div>
</div></article>`;}
function render(){if(!allProjects.length)return;const q=document.getElementById("search").value.trim().toLowerCase();
const list=allProjects.filter(p=>{
if(q&&!(p.name+" "+p.subtitle+" "+p.pending+" "+p.status+" "+p.domain+" "+(p.repo||"")+" "+(p.live||"")).toLowerCase().includes(q))return false;
if(activeFilter==="progress")return typeof p.latest==="number"&&p.latest<90;
if(activeFilter==="near")return typeof p.latest==="number"&&p.latest>=90;
if(activeFilter==="completed")return !!p.completed;
if(activeFilter==="daily")return !!p.daily;
if(activeFilter==="live")return !!p.live;
if(activeFilter==="action")return !!p.needsAction;
return true;});
if(window.__sortByProgress)list.sort((a,b)=>(b.latest??-1)-(a.latest??-1));document.getElementById("project-grid").innerHTML=list.length?list.map(card).join(""):'<p class="empty">No projects match.</p>';}
document.getElementById("search").addEventListener("input",render);
document.querySelectorAll(".filter").forEach(b=>b.addEventListener("click",()=>{clearNav();document.querySelectorAll(".filter").forEach(x=>{x.classList.remove("active");x.setAttribute("aria-pressed","false");});b.classList.add("active");b.setAttribute("aria-pressed","true");activeFilter=b.dataset.filter;render();}));
fetch("data/projects.json?v=3.7.0",{cache:"no-cache"}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json();}).then(data=>{
allProjects=data.projects;document.getElementById("last-updated").textContent=data.updated_at_ist||"—";
document.getElementById("updated-at").textContent=data.updated_at_ist;
document.getElementById("footer-note").textContent=`Data updated ${data.updated_at_ist} · ${data.projects.length} projects checked`;
const scored=data.projects.filter(p=>typeof p.latest==="number");
const avg=Math.round(scored.reduce((s,p)=>s+p.latest,0)/scored.length*10)/10;
const prevAvg=Math.round(scored.reduce((s,p)=>s+p.previous,0)/scored.length*10)/10;
document.getElementById("overall-value").textContent=avg+"%";
document.getElementById("overall-bar").style.width=avg+"%";
document.getElementById("overall-bar-label").textContent=avg+"%";
document.getElementById("overall-bar-wrap").setAttribute("aria-valuenow",avg);
document.getElementById("overall-note").innerHTML=`average across ${scored.length} scored projects (of ${data.projects.length}) &nbsp;<span class="change">${avg>=prevAvg?"▲":"▼"} ${Math.abs(avg-prevAvg).toFixed(1)}% vs previous</span>`;
document.getElementById("deployed-count").textContent=data.projects.filter(p=>p.live).length;
document.getElementById("pending-count").textContent=data.projects.filter(p=>p.needsAction).length;
document.getElementById("active-count").textContent=data.projects.length;
document.getElementById("active-note").textContent=`${scored.length} scored · ${data.projects.filter(p=>p.daily).length} daily`;
document.getElementById("project-total").textContent=data.projects.length;
document.getElementById("nav-count").textContent=data.projects.length;
document.getElementById("filter-all").textContent=`All (${data.projects.length})`;
 const fc=document.getElementById("filter-completed");if(fc)fc.textContent=`Completed (${data.projects.filter(p=>p.completed).length})`;
renderBusiness(data.business||[]);render();syncFromHash(true);const dq=new URLSearchParams(location.search).get("project");if(dq)openDetail(dq);document.getElementById("project-grid").addEventListener("click",e=>{const row=e.target.closest(".compact-row");if(row){const open=row.parentElement.classList.toggle("open");row.setAttribute("aria-expanded",open?"true":"false");};});}).catch(()=>{document.getElementById("load-error").hidden=false;});

function pct(v){return typeof v==="number"?v+"%":"—";}
function breakdownRow(label,v){return `<div class="bd-row"><span>${label}</span><div class="bar"><span style="width:${typeof v==="number"?v:0}%"></span></div><strong>${pct(v)}</strong></div>`;}
let lastFocused=null;
function openDetail(name){if(!lastFocused||lastFocused===document.body)lastFocused=document.activeElement;const p=allProjects.find(x=>x.name===name);if(!p)return;const b=p.breakdown||{};
document.getElementById("detail-content").innerHTML=`
<div class="project-head"><span class="proj-icon" style="background:${esc(p.color)}">${iconSvg(p.name)}</span><div><h2 id="detail-title">${esc(p.name)}</h2><small>${esc(p.subtitle)}</small></div><span class="updated">${esc(p.updated)}</span></div>
<div class="detail-score"><div><small>Previous</small><strong>${pct(p.previous)}</strong></div><span class="arrow">→</span><div><small>Latest</small><strong>${pct(p.latest)}</strong></div><span class="status-pill">${esc(p.status)}</span></div>
<h3>Why it wins</h3><p class="evidence">${esc(p.differentiation||"")}</p>
<h3>Implementation breakdown</h3>
${breakdownRow("Frontend implementation",b.frontend)}
${breakdownRow("Backend implementation",b.backend)}
${breakdownRow("UI routes — mobile",b.uiMobile)}
${breakdownRow("UI routes — tablet",b.uiTablet)}
${breakdownRow("UI routes — desktop",b.uiDesktop)}
${breakdownRow("Features",b.features)}
<h3>Links & status</h3>
<div class="detail-meta">
<div><small>GitHub repo</small>${p.repo?`<a href="${esc(p.repo)}" target="_blank" rel="noopener">${esc(p.repo.replace("https://github.com/",""))}</a>`:"—"}</div>
<div><small>Live / preview</small>${p.live?`<a href="${esc(p.live)}" target="_blank" rel="noopener">${esc(p.liveLabel)} — open</a>`:esc(p.liveLabel)}</div>
<div><small>Domain</small><span>${esc(p.domain)}</span></div>
<div><small>ChatGPT / Codex review session</small>${p.reviewSession?`<a href="${esc(p.reviewSession)}" target="_blank" rel="noopener">Open review session</a>`:"<span>No review session linked yet</span>"}</div>
<div><small>ChatGPT review score (target ≥96/100)</small><span>${p.reviewScore?p.reviewScore+"/100":(p.reviewStatus||"Not reviewed yet — gate at 92%")}</span></div>
<div><small>Pending from owner</small><span>${esc(p.pending)}</span></div>
</div>
<h3>Evidence</h3><p class="evidence">${esc(b.evidence||"")}</p>
<div class="card-actions"><a class="btn" href="${esc(p.testPack)}" download>Download test pack</a><a class="btn" href="${esc(p.envTemplate)}" download>Env template</a></div>`;
const o=document.getElementById("detail-overlay");o.hidden=false;document.body.style.overflow="hidden";document.getElementById("detail-close").focus();}
function closeDetail(){document.getElementById("detail-overlay").hidden=true;document.body.style.overflow="";if(lastFocused&&lastFocused.focus)lastFocused.focus();lastFocused=null;}
document.getElementById("detail-close").addEventListener("click",closeDetail);
document.getElementById("detail-overlay").addEventListener("click",e=>{if(e.target.id==="detail-overlay")closeDetail();});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeDetail();});
document.getElementById("project-grid").addEventListener("click",e=>{
 if(e.target.closest("a,button"))return;
 const cardEl=e.target.closest("[data-project]");if(!cardEl)return;
 if(window.innerWidth<=620&&e.target.closest(".compact-row")&&!cardEl.classList.contains("open"))return;
 openDetail(cardEl.dataset.project);});
document.getElementById("project-grid").addEventListener("keydown",e=>{
 if(e.key!=="Enter"&&e.key!==" ")return;const cardEl=e.target.closest("[data-project]");
 if(cardEl&&e.target===cardEl){e.preventDefault();openDetail(cardEl.dataset.project);}});

/* Real actions — no dummy controls */
let sortByProgress=false;
function toast(msg){const t=document.getElementById("toast");t.textContent=msg;t.hidden=false;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(()=>{t.classList.remove("show");setTimeout(()=>t.hidden=true,300);},2600);}

/* One nav-state path: desktop + mobile always agree. */
const NAV_MAP={overview:"projects",projects:"projects",tasks:"activity",deployments:"projects",domains:"projects",documents:"more",activity:"activity",settings:"more"};
const MNAV_MAP={projects:"projects",activity:"activity",reports:"projects",more:"documents"};
function syncNav(desktopKey,mobileKey){
 document.querySelectorAll("[data-nav]").forEach(x=>{const on=x.dataset.nav===desktopKey;x.classList.toggle("active",on);if(on)x.setAttribute("aria-current","true");else x.removeAttribute("aria-current");});
 document.querySelectorAll("[data-mnav]").forEach(x=>{const on=x.dataset.mnav===mobileKey;x.classList.toggle("active",on);if(on)x.setAttribute("aria-current","true");else x.removeAttribute("aria-current");});
}
function clearNav(){syncNav(null,null);}
const HASH_STATE={"":{nav:"overview",filter:"all"},"#top":{nav:"overview",filter:"all"},
 "#projects":{nav:"projects",filter:"all",target:"projects"},
 "#tasks":{nav:"tasks",filter:"action",target:"projects"},
 "#deployments":{nav:"deployments",filter:"near",target:"projects"},
 "#live-links":{nav:"domains",filter:"live",target:"projects"},
 "#activity":{nav:"activity",filter:"action",target:"projects"},
 "#reports":{nav:"projects",mobile:"reports",filter:"all",target:"projects"},
 "#business":{nav:"documents",target:"business"},
 "#rules":{nav:"settings",target:"business"}};
function syncFromHash(scroll=true){
 const st=HASH_STATE[location.hash]||HASH_STATE[""];
 syncNav(st.nav,st.mobile||NAV_MAP[st.nav]);
 if(st.filter)setFilter(st.filter);
 if(scroll&&st.target)document.getElementById(st.target)?.scrollIntoView({behavior:"instant"});
}
window.addEventListener("hashchange",()=>syncFromHash(true));
function setFilter(f){activeFilter=f;document.querySelectorAll(".filter").forEach(b=>{const on=b.dataset.filter===f;b.classList.toggle("active",on);b.setAttribute("aria-pressed",on?"true":"false");});render();}
function applySort(){const g=document.getElementById("project-grid");const cards=[...g.children];
 if(sortByProgress){cards.sort((a,b)=>{const pa=allProjects.find(p=>p.name===a.dataset.project),pb=allProjects.find(p=>p.name===b.dataset.project);return (pb.latest??-1)-(pa.latest??-1);});}
 else{cards.sort((a,b)=>allProjects.findIndex(p=>p.name===a.dataset.project)-allProjects.findIndex(p=>p.name===b.dataset.project));}
 cards.forEach(c=>g.appendChild(c));}
document.getElementById("sort-btn")?.addEventListener("click",e=>{sortByProgress=!sortByProgress;window.__sortByProgress=sortByProgress;e.currentTarget.textContent=(sortByProgress?"Sorted by progress":"Project order")+" ⇅";applySort();toast(sortByProgress?"Sorted by latest progress":"Project order restored");});
document.getElementById("grid-btn")?.addEventListener("click",()=>{document.getElementById("project-grid").classList.remove("list-view");document.getElementById("grid-btn").classList.add("active");document.getElementById("grid-btn").setAttribute("aria-pressed","true");document.getElementById("list-btn").classList.remove("active");document.getElementById("list-btn").setAttribute("aria-pressed","false");});
document.getElementById("list-btn")?.addEventListener("click",()=>{document.getElementById("project-grid").classList.add("list-view");document.getElementById("list-btn").classList.add("active");document.getElementById("list-btn").setAttribute("aria-pressed","true");document.getElementById("grid-btn").classList.remove("active");document.getElementById("grid-btn").setAttribute("aria-pressed","false");});
document.getElementById("notify-btn")?.addEventListener("click",()=>{const n=allProjects.filter(p=>p.needsAction).length;toast(n+" projects need your input — filtered below");syncNav("activity","activity");setFilter("action");history.pushState(null,"","#activity");document.getElementById("projects").scrollIntoView({behavior:"smooth"});});
document.querySelectorAll("[data-nav]").forEach(a=>a.addEventListener("click",e=>{
 const act=a.dataset.nav;syncNav(act,NAV_MAP[act]);
 if(act==="tasks"||act==="activity"){setFilter("action");}
 else if(act==="deployments"){setFilter("near");}
 else if(act==="projects"||act==="overview"){setFilter("all");}
 else if(act==="domains"){setFilter("live");toast("Projects with live links");}
 else if(act==="documents"){document.getElementById("business").scrollIntoView({behavior:"smooth"});}
 else if(act==="settings"){document.getElementById("business").scrollIntoView({behavior:"smooth"});toast("Rules & gates are in Business & operations");}
}));
document.addEventListener("keydown",e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();document.getElementById("search")?.focus();}});

document.querySelectorAll("[data-mnav]").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();
 const act=a.dataset.mnav;syncNav(MNAV_MAP[act],act);
 if(act==="projects"){setFilter("all");history.replaceState(null,"","#projects");}
 else if(act==="activity"){setFilter("action");history.replaceState(null,"","#activity");toast("Projects needing your input");}
 else if(act==="reports"){history.replaceState(null,"","#reports");if(!sortByProgress)document.getElementById("sort-btn")?.click();toast("Sorted by latest progress");}
 else {history.replaceState(null,"","#business");document.getElementById("business").scrollIntoView({behavior:"smooth"});return;}
 document.getElementById("projects").scrollIntoView({behavior:"smooth"});}));

function renderBusiness(items){const g=document.getElementById("business-grid");if(!g)return;
g.innerHTML=items.map(b=>`<article class="card business-card">
<div class="project-head"><span class="proj-icon" style="background:${esc(b.color)}">${iconSvg(b.name)}</span><div><strong>${esc(b.name)}</strong><small>${esc(b.status)}</small></div></div>
<p>${esc(b.detail)}</p><p>${esc(b.detail2)}</p>
<div class="pending-strip">Pending: <strong>${esc(b.pending)}</strong></div>
${b.link?`<p><a class="btn" href="${esc(b.link)}" target="_blank" rel="noopener">${esc(b.linkLabel||"Open")}</a></p>`:""}${b.downloadNote?`<small class="biz-note">${esc(b.downloadNote)}</small>`:""}
</article>`).join("");}

document.getElementById("detail-overlay").addEventListener("keydown",e=>{if(e.key!=="Tab")return;const f=[...e.currentTarget.querySelectorAll("a,button")].filter(el=>el.offsetParent!==null);if(!f.length)return;const first=f[0],last=f[f.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}});

if(!/Mac|iPhone|iPad/.test(navigator.platform))document.querySelector(".search kbd").textContent="Ctrl+K";

document.getElementById("project-grid").addEventListener("click",e=>{const b=e.target.closest("[data-detail]");if(b){lastFocused=b;openDetail(b.dataset.detail);}});

// initial hash state (also re-synced after data load)
syncFromHash(true);
