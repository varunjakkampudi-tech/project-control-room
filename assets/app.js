"use strict";
function tickClock(){const now=new Date();const hour=Number(new Intl.DateTimeFormat("en-IN",{timeZone:"Asia/Kolkata",hour:"numeric",hour12:false}).format(now));
document.getElementById("greeting").textContent=hour<12?"Good morning":hour<17?"Good afternoon":"Good evening";
document.getElementById("clock-date").textContent=new Intl.DateTimeFormat("en-IN",{timeZone:"Asia/Kolkata",weekday:"short",day:"numeric",month:"short",year:"numeric"}).format(now);
document.getElementById("clock-time").textContent=new Intl.DateTimeFormat("en-IN",{timeZone:"Asia/Kolkata",hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:true}).format(now).toUpperCase()+" IST";}
tickClock();setInterval(tickClock,1000);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let allProjects=[],activeFilter="all";
function metaLink(label,href,text,dot){const inner=`<small>${label}</small><span><i class="dot ${dot}"></i>${esc(text)}</span>`;return href?`<a href="${esc(href)}" target="_blank" rel="noopener">${inner}</a>`:`<div>${inner}</div>`;}
function card(p){const scored=typeof p.latest==="number";const change=scored&&typeof p.previous==="number"?p.latest-p.previous:null;
const changeHtml=change===null?"":`<span class="change${change===0?" flat":""}">${change>0?"▲ "+change+"%":change===0?"■ 0%":"▼ "+Math.abs(change)+"%"}</span>`;
const score=scored?`<div class="score-row"><div><small>Previous</small><strong>${p.previous}%</strong></div><span class="arrow">→</span><div><small>Latest</small><strong>${p.latest}%</strong></div>${changeHtml}</div>
<div class="bar-row"><div class="bar" role="progressbar" aria-label="${esc(p.name)} progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p.latest}"><span style="width:${p.latest}%"></span></div><b>${p.latest}%</b></div>`
:`<div class="score-row"><div><small>Yesterday</small><strong>Daily</strong></div><span class="arrow">→</span><div><small>Latest</small><strong>5 PM</strong></div><span class="change">▲ live</span></div>
<div class="bar-row"><div class="bar"><span style="width:100%"></span></div><b>Daily</b></div>`;
const nonePending=/^none/i.test(p.pending);
const compact=`<div class="compact-row"><span class="compact-dot" style="background:${esc(p.color)}"></span><div class="compact-main"><strong>${esc(p.name)}</strong><small>${esc(p.subtitle)} · ${esc(p.domainShort)}</small><div class="bar"><span style="width:${scored?p.latest:100}%"></span></div></div><div class="compact-score"><strong>${scored?p.latest+"%":"Daily"}</strong><small>${scored?"prev "+p.previous+"%":"5 PM IST"}</small></div><span class="compact-chevron">›</span></div>`;
return `<article class="card project" data-name="${esc(p.name.toLowerCase())}">${compact}<div class="card-detail">
<div class="project-head"><span class="proj-icon" style="background:${esc(p.color)}">${esc(p.icon)}</span><div><h2>${esc(p.name)}${p.daily?'<span class="daily-badge">DAILY</span>':""}</h2><small>${esc(p.subtitle)}</small></div><span class="updated">${esc(p.updated)}</span><span class="dots">···</span></div>
${score}
<div class="meta">${metaLink("◉ GitHub",p.repo,p.repo?"main · synced":"—",p.repo?"green":"gray")}${metaLink("○ Live",p.live,p.liveLabel,p.live?"green":"amber")}${metaLink("↗ Domain",p.live,p.domainShort,p.live?"green":"gray")}</div>
<div class="pending-strip${nonePending?" none":""}">${nonePending?"✓ <b>Nothing pending</b>":`♙ Pending from owner: <b>${esc(p.pending)}</b>`}</div>
<div class="card-actions"><a class="btn" href="${esc(p.testPack)}" download>⇩ Download test pack</a><a class="btn" href="${esc(p.envTemplate)}" download>&lt;/&gt; Env template</a></div>
</div></article>`;}
function render(){const q=document.getElementById("search").value.trim().toLowerCase();
const list=allProjects.filter(p=>{
if(q&&!(p.name+" "+p.subtitle+" "+p.pending).toLowerCase().includes(q))return false;
if(activeFilter==="progress")return typeof p.latest==="number"&&p.latest<90;
if(activeFilter==="near")return typeof p.latest==="number"&&p.latest>=90;
if(activeFilter==="daily")return !!p.daily;
if(activeFilter==="action")return !/^none/i.test(p.pending);
return true;});
document.getElementById("project-grid").innerHTML=list.length?list.map(card).join(""):'<p class="empty">No projects match.</p>';}
document.getElementById("search").addEventListener("input",render);
document.querySelectorAll(".filter").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".filter").forEach(x=>x.classList.remove("active"));b.classList.add("active");activeFilter=b.dataset.filter;render();}));
fetch("data/projects.json").then(r=>{if(!r.ok)throw new Error(r.status);return r.json();}).then(data=>{
allProjects=data.projects;
document.getElementById("updated-at").textContent=data.updated_at_ist;
document.getElementById("footer-note").textContent=`Last full audit ${data.updated_at_ist} · 9 projects checked`;
const scored=data.projects.filter(p=>typeof p.latest==="number");
const avg=Math.round(scored.reduce((s,p)=>s+p.latest,0)/scored.length*10)/10;
const prevAvg=Math.round(scored.reduce((s,p)=>s+p.previous,0)/scored.length*10)/10;
document.getElementById("overall-value").textContent=avg+"%";
document.getElementById("overall-bar").style.width=avg+"%";
document.getElementById("overall-bar-label").textContent=avg+"%";
document.getElementById("overall-bar-wrap").setAttribute("aria-valuenow",avg);
document.getElementById("overall-note").innerHTML=`across 9 projects &nbsp;<span class="change">▲ ${(avg-prevAvg).toFixed(1)}% vs previous</span>`;
document.getElementById("deployed-count").textContent=data.projects.filter(p=>p.live).length;
document.getElementById("pending-count").textContent=data.projects.filter(p=>!/^none/i.test(p.pending)).length;
render();document.getElementById("project-grid").addEventListener("click",e=>{const row=e.target.closest(".compact-row");if(row)row.parentElement.classList.toggle("open");});}).catch(()=>{document.getElementById("load-error").hidden=false;});
