const {chromium}=require('playwright');const fs=require('fs');const FT=process.argv[2];
const C={
 nykyinen:null,
 figtree:{f:'figtree-latin-wght-normal.woff2',w:'300 900',css:''},
 onest:{f:'onest-latin-wght-normal.woff2',w:'100 900',css:''},
 archivo:{f:'archivo-latin-wdth-normal.woff2',w:'100 900',st:'62% 125%',css:'h1,h2,h3,.nm,[data-name]{font-stretch:115%}body{font-stretch:105%}'}};
(async()=>{const b=await chromium.launch();
for(const [k,c] of Object.entries(C))for(const pg of ['index','yhteys'])for(const w of [1440,390]){
 const ctx=await b.newContext({viewport:{width:w,height:w>800?900:844},reducedMotion:'reduce'});const p=await ctx.newPage();
 await p.route('**/__ft/*',r=>r.fulfill({body:fs.readFileSync(FT+'/fonts/'+r.request().url().split('/').pop()),contentType:'font/woff2'}));
 await p.goto(`http://localhost:8765/${pg}.html`,{waitUntil:'load'});
 if(c){const face=fam=>`@font-face{font-family:${fam};src:url(/__ft/${c.f}) format("woff2");font-weight:${c.w};${c.st?'font-stretch:'+c.st+';':''}font-display:block}`;
  await p.addStyleTag({content:face('FT')+'*{font-family:FT,sans-serif!important}'+c.css});}
 await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(800);
 const used=await p.evaluate(()=>[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family+':'+f.style).join(','));
 const out=`${FT}/${k}-${pg}-${w}.png`;await p.screenshot({path:out,fullPage:true});console.log(k,pg,w,used);await ctx.close();}
await b.close();})();
