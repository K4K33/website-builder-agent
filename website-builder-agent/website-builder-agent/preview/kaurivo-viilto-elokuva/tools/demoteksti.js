// Aja: node tools/demoteksti.js (palvelin portissa 8771). PASS, kun tehollinen koko ≥ 14 px ja kuva ≤ 70 % ruudun korkeudesta.
// Demokuvien tehollinen tekstikoko: demon pienin teksti 18 px × näyttöleveys / kaappauksen CSS-leveys (luonnollinen / 2).
const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();let fail=0;
for(const [w,h] of [[390,844],[768,1024],[900,800],[1000,800],[1100,800],[1200,800],[1366,768],[1440,900],[1600,900],[1920,1080]]){const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:2});
for(const pg of ['index','palvelut','prosessi','hinnat','yhteys']){await p.goto(`http://localhost:8771/kaurivo-viilto/${pg}.html`,{waitUntil:'load'});
 await p.evaluate(async()=>{for(const i of document.querySelectorAll('main img'))i.loading='eager';});
 await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,60));}});
 await p.waitForTimeout(800);
 const r=await p.evaluate(async H=>{const out=[];for(const i of document.querySelectorAll('main .shot img, main .join img')){
  if(/poster|siru-vanha|ikkunapoyta/.test(i.currentSrc))continue; await i.decode().catch(()=>{});
  const bm=await createImageBitmap(await (await fetch(i.currentSrc)).blob()); const r=i.getBoundingClientRect();
  const fs=/siru-uusi-j/.test(i.currentSrc)?180:18;out.push({f:i.currentSrc.split('/').pop(),eff:+(fs*r.width/(bm.width/2)).toFixed(1),hp:Math.round(r.height/H*100)});}return out},h);
 for(const x of r){const ok=x.eff>=14&&x.hp<=70;if(!ok)fail++;console.log(ok?'PASS':'FAIL',w,pg,x.f,'teho',x.eff+'px','korkeus',x.hp+'%');}}
await p.close();}
console.log(fail?'FAIL '+fail:'PASS kaikki');await b.close();})();
