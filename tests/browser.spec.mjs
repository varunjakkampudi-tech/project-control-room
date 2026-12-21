// Real browser-driven checks (Playwright, Chromium) at every required width.
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root=process.cwd();
const data=JSON.parse(fs.readFileSync('data/projects.json','utf8'));
const needs=data.projects.filter(p=>p.needsAction).length;
const scored=data.projects.filter(p=>typeof p.latest==='number').length;
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.md':'text/markdown','.png':'image/png'};
const server=http.createServer((req,res)=>{const clean=decodeURIComponent(req.url.split('?')[0]==='/'?'/index.html':req.url.split('?')[0]);
 const f=path.join(root,clean); if(!f.startsWith(root)){res.writeHead(403);res.end();return;}
 fs.readFile(f,(e,d)=>{if(e){res.writeHead(404);res.end()}else{res.writeHead(200,{'content-type':types[path.extname(f)]||'text/plain'});res.end(d)}})});
await new Promise(r=>server.listen(0,r)); const port=server.address().port;
const base=`http://127.0.0.1:${port}/`;
const browser=await chromium.launch();
const fail=m=>{throw new Error(m)};
async function navState(page){return page.evaluate(()=>({
 desktop:[...document.querySelectorAll('[data-nav].active')].map(x=>x.dataset.nav),
 desktopCurrent:[...document.querySelectorAll('[data-nav][aria-current]')].map(x=>x.dataset.nav),
 mobile:[...document.querySelectorAll('[data-mnav].active')].map(x=>x.dataset.mnav),
 mobileCurrent:[...document.querySelectorAll('[data-mnav][aria-current]')].map(x=>x.dataset.mnav)}));}
function expectNav(s,d,m,label){
 if(JSON.stringify(s.desktop)!==JSON.stringify(d?[d]:[]))fail(`${label} desktop active ${s.desktop} != ${d}`);
 if(JSON.stringify(s.desktopCurrent)!==JSON.stringify(d?[d]:[]))fail(`${label} desktop aria-current ${s.desktopCurrent} != ${d}`);
 if(JSON.stringify(s.mobile)!==JSON.stringify(m?[m]:[]))fail(`${label} mobile active ${s.mobile} != ${m}`);
 if(JSON.stringify(s.mobileCurrent)!==JSON.stringify(m?[m]:[]))fail(`${label} mobile aria-current ${s.mobileCurrent} != ${m}`);}
for(const w of [1440,834,768,430,390,360,320]){
 const page=await browser.newPage({viewport:{width:w,height:900}});
 const errors=[]; page.on('pageerror',e=>errors.push(String(e))); page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await page.goto(base,{waitUntil:'networkidle'});
 if(await page.locator('.project').count()!==data.projects.length)fail(w+' cards');
 if(await page.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth+1))fail(w+' overflow');
 // derived summary labels
 const active=await page.locator('#active-count').textContent(); if(active!==String(data.projects.length))fail(w+' active count '+active);
 const note=await page.locator('#active-note').textContent(); if(note!==`${scored} scored · ${data.projects.filter(p=>p.daily).length} daily`)fail(w+' active note '+note);
 const pending=await page.locator('#pending-count').textContent(); if(pending!==String(needs))fail(w+' pending '+pending);
 expectNav(await navState(page),'overview','projects',w+' initial');
 // manual filter clears both navs, aria-pressed syncs
 await page.locator('[data-filter="action"]').click();
 if(await page.locator('.project').count()!==needs)fail(w+' needs action count');
 if(await page.locator('[data-filter="action"]').getAttribute('aria-pressed')!=='true')fail(w+' filter aria-pressed');
 expectNav(await navState(page),null,null,w+' filter clear');
 await page.locator('[data-filter="all"]').click();
 if(await page.locator('.project').count()!==data.projects.length)fail(w+' all count');
 // notifications -> activity on both navs (button hidden on mobile: dispatch click)
 await page.evaluate(()=>document.getElementById('notify-btn').click());
 expectNav(await navState(page),'activity','activity',w+' notifications');
 if(!page.url().endsWith('#activity'))fail(w+' notifications hash '+page.url());
 if(await page.locator('.project').count()!==needs)fail(w+' notifications filter');
 if(w<=620)await page.locator('.compact-row').first().click();
 // summary + first card action reachable, no child overflow
 const vis=await page.evaluate(()=>{const s=document.querySelector('.stats').getBoundingClientRect();
   const b=document.querySelector('[data-detail]'); const r=b.getBoundingClientRect();
   return {stats:s.width>0&&s.height>0,btn:r.width>0&&r.height>=32,btnInCard:r.left>=b.closest('.project').getBoundingClientRect().left-1&&r.right<=b.closest('.project').getBoundingClientRect().right+1};});
 if(!vis.stats||!vis.btn||!vis.btnInCard)fail(w+' summary/action visibility '+JSON.stringify(vis));
 if(w<=620){
   const clearance=await page.evaluate(()=>{const nav=document.querySelector('.bottom-nav').getBoundingClientRect();
     const pad=parseFloat(getComputedStyle(document.querySelector('.main')).paddingBottom);
     return {navH:nav.height,pad,bottom:Math.abs(nav.bottom-innerHeight)};});
   if(clearance.bottom>2||clearance.pad<clearance.navH)fail(w+' bottom-nav clearance '+JSON.stringify(clearance));
   // compact disclosure keyboard: focus row, Enter opens, aria-expanded syncs
   await page.goto(base,{waitUntil:'networkidle'});
   const row=page.locator('.compact-row').first(); await row.focus(); await page.keyboard.press('Enter');
   if(await row.getAttribute('aria-expanded')!=='true')fail(w+' disclosure keyboard');
   await page.keyboard.press('Enter');
   if(await row.getAttribute('aria-expanded')!=='false')fail(w+' disclosure keyboard close');
   // mobile nav click syncs desktop too
   await page.locator('[data-mnav="more"]').click(); await page.waitForTimeout(700);
   expectNav(await navState(page),'documents','more',w+' mobile more');
 }
 if(errors.length)fail(w+' console/page errors: '+errors.join(' | '));
 console.log('PASS width',w); await page.close();
}
// Deep links + hashchange/back-forward + dialog focus, desktop and mobile
for(const w of [1440,390]){
 const page=await browser.newPage({viewport:{width:w,height:900}});
 await page.goto(base+'#business',{waitUntil:'networkidle'}); await page.waitForTimeout(600);
 expectNav(await navState(page),'documents','more',w+' #business');
 const head=await page.evaluate(()=>{const r=document.querySelector('.business-head h2').getBoundingClientRect();
   return {top:r.top,bottom:r.bottom,vh:innerHeight};});
 if(head.top<0||head.top>head.vh-40)fail(w+' business heading position '+JSON.stringify(head));
 await page.goto(base+'#projects',{waitUntil:'load'}); await page.waitForTimeout(600);
 expectNav(await navState(page),'projects','projects',w+' #projects');
 await page.goBack(); await page.waitForTimeout(600);
 expectNav(await navState(page),'documents','more',w+' back to #business');
 await page.goto(base,{waitUntil:'networkidle'});
 const btn=page.locator('[data-detail]').first();
 if(w<=620){await page.locator('.compact-row').first().click();}
 await btn.click();
 if(await page.locator('#detail-overlay').isHidden())fail(w+' dialog open');
 const focused=await page.evaluate(()=>document.activeElement.id);
 if(focused!=='detail-close')fail(w+' dialog initial focus '+focused);
 await page.keyboard.press('Escape');
 if(!(await page.locator('#detail-overlay').isHidden()))fail(w+' dialog escape');
 const restored=await page.evaluate(()=>document.activeElement.hasAttribute('data-detail'));
 if(!restored)fail(w+' dialog focus restore');
 // search + Ctrl+K
 await page.keyboard.press('Control+k');
 if(await page.evaluate(()=>document.activeElement.id)!=='search')fail(w+' ctrl+k');
 await page.locator('#search').fill('oraone');
 if(await page.locator('.project').count()!==1)fail(w+' search count');
 console.log('PASS deep-link/dialog/search',w); await page.close();
}

// Nav/hash collision sequences, every filter, grid/list, focus trap, mobile nav
{
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 const counts={all:data.projects.length,
  progress:data.projects.filter(p=>typeof p.latest==='number'&&p.latest<90).length,
  near:data.projects.filter(p=>typeof p.latest==='number'&&p.latest>=90).length,
  daily:data.projects.filter(p=>p.daily).length,
  completed:data.projects.filter(p=>p.completed).length,
  action:needs};
 await page.goto(base+'#top',{waitUntil:'networkidle'});
 for(const [f,n] of Object.entries(counts)){
   await page.locator(`[data-filter="${f}"]`).click();
   if(await page.locator('.project').count()!==n)fail('filter '+f+' count');
   if(await page.locator(`[data-filter="${f}"]`).getAttribute('aria-pressed')!=='true')fail('filter '+f+' pressed');
   for(const o of Object.keys(counts))if(o!==f&&await page.locator(`[data-filter="${o}"]`).getAttribute('aria-pressed')!=='false')fail('filter '+o+' unpressed');
 }
 // exact reproduced sequences
 await page.goto(base+'#top',{waitUntil:'networkidle'});
 await page.locator('[data-nav="tasks"]').click(); await page.waitForTimeout(500);
 expectNav(await navState(page),'tasks','activity','tasks from #top');
 if(await page.locator('.project').count()!==needs)fail('tasks filter count');
 await page.locator('[data-nav="domains"]').click(); await page.waitForTimeout(500);
 expectNav(await navState(page),'domains','projects','live links after tasks');
 const liveN=data.projects.filter(p=>p.live).length;
 if(await page.locator('.project').count()!==liveN)fail('live links count');
 await page.locator('[data-nav="deployments"]').click(); await page.waitForTimeout(500);
 expectNav(await navState(page),'deployments','projects','deployments');
 if(await page.locator('.project').count()!==counts.near)fail('deployments count');
 await page.goBack(); await page.waitForTimeout(500);
 expectNav(await navState(page),'domains','projects','back to live links');
 // grid/list aria-pressed
 await page.locator('[data-nav="projects"]').click(); await page.waitForTimeout(300);
 await page.locator('#list-btn').click();
 if(await page.locator('#list-btn').getAttribute('aria-pressed')!=='true')fail('list pressed');
 if(await page.locator('#grid-btn').getAttribute('aria-pressed')!=='false')fail('grid unpressed');
 await page.locator('#grid-btn').click();
 if(await page.locator('#grid-btn').getAttribute('aria-pressed')!=='true')fail('grid pressed');
 // dialog focus trap: Tab from last focusable wraps to close button
 await page.locator('[data-detail]').first().click();
 await page.evaluate(()=>{const f=[...document.querySelectorAll('#detail-overlay a, #detail-overlay button')].filter(e=>e.offsetParent!==null);f[f.length-1].focus();});
 await page.keyboard.press('Tab');
 if(await page.evaluate(()=>document.activeElement.id)!=='detail-close')fail('focus trap wrap');
 await page.keyboard.press('Shift+Tab');
 const wrappedBack=await page.evaluate(()=>document.activeElement.closest('#detail-overlay')!==null&&document.activeElement.id!=='detail-close');
 if(!wrappedBack)fail('focus trap shift wrap');
 await page.keyboard.press('Escape');
 console.log('PASS nav-hash/filter/grid-list/focus-trap'); await page.close();
 const mp=await browser.newPage({viewport:{width:390,height:900}});
 await mp.goto(base,{waitUntil:'networkidle'});
 await mp.locator('[data-mnav="activity"]').click(); await mp.waitForTimeout(500);
 expectNav(await navState(mp),'activity','activity','mobile activity');
 if(await mp.locator('.project').count()!==needs)fail('mobile activity count');
 await mp.locator('[data-mnav="reports"]').click(); await mp.waitForTimeout(500);
 expectNav(await navState(mp),'projects','reports','mobile reports');
 await mp.locator('[data-mnav="projects"]').click(); await mp.waitForTimeout(500);
 expectNav(await navState(mp),'projects','projects','mobile projects');
 if(await mp.locator('.project').count()!==data.projects.length)fail('mobile projects count');
 console.log('PASS mobile nav sequences'); await mp.close();
}
await browser.close(); server.close(); console.log('PASS browser-driven responsive tests');
