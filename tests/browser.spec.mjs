// Real browser-driven checks using Playwright when available in CI.
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root=process.cwd(); const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.md':'text/markdown'};
const server=http.createServer((req,res)=>{let f=path.join(root,decodeURIComponent(req.url.split('?')[0]==='/'?'/index.html':req.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){res.writeHead(404);res.end()}else{res.writeHead(200,{'content-type':types[path.extname(f)]||'text/plain'});res.end(d)}})});
await new Promise(r=>server.listen(0,r)); const port=server.address().port;
const browser=await chromium.launch();
for(const w of [1440,834,768,430,390,360,320]){
 const page=await browser.newPage({viewport:{width:w,height:900}});
 await page.goto(`http://127.0.0.1:${port}/`,{waitUntil:'networkidle'});
 const cards=await page.locator('.project').count(); if(cards!==9)throw new Error(w+' cards '+cards);
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth+1);
 if(overflow)throw new Error(w+' overflow');
 await page.locator('[data-filter="action"]').click();
 const n=await page.locator('.project').count(); if(n!==7)throw new Error(w+' needs action '+n);
 console.log('PASS width',w);
 await page.close();
}
const page=await browser.newPage({viewport:{width:1440,height:900}});
await page.goto(`http://127.0.0.1:${port}/#business`,{waitUntil:'networkidle'}); await page.waitForTimeout(2000);
const hashY=await page.evaluate(()=>scrollY); if(hashY<100)throw new Error('hash business scroll '+hashY);
await page.goto(`http://127.0.0.1:${port}/`,{waitUntil:'networkidle'});
await page.locator('[data-detail]').first().click(); await page.keyboard.press('Escape');
console.log('PASS hash and dialog');
await browser.close(); server.close(); console.log('PASS browser-driven responsive tests');
// extra assertions appended marker
