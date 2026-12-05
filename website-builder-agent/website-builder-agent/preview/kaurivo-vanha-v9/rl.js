// Photo + graphic layers: owner's two photos as endpoints, designed process in between.
const W=1280,H=853,K=W/1600,C=64,NX=W/C,NY=Math.ceil(H/C);
const bez=(t)=>{let a=0,b=1,x;for(let i=0;i<18;i++){x=(a+b)/2;const u=1-x,xx=3*u*u*x*.4+3*u*x*x*.2+x*x*x;xx<t?a=x:b=x}const u=1-x;return 3*u*u*x*0+3*u*x*x*1+x*x*x};
const cl=x=>Math.min(1,Math.max(0,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},eo=x=>1-(1-x)**3;
const img=u=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u});
const DIR={tub:[0,1],toilet:[-1,0],vanity:[1,0],curtain:[0,-1],rod:[0,-1],mirror:[0,-1],shelf:[1,0],s_window:[0,0],s_door:[0,0]};
const OUT={tub:.06,toilet:.10,vanity:.14,curtain:.04,rod:.02,mirror:.12,s_window:.2,s_door:.2};
const IN={tub:.66,toilet:.68,vanity:.64,curtain:.72,rod:.70,mirror:.66,shelf:.68,s_window:.56,s_door:.56};
export async function mountLayers(cv,{base='rt/',reduce=false}={}){
 const m=await (await fetch(base+'meta.json')).json();
 cv.width=W;cv.height=H;const g=cv.getContext('2d');
 const L={};await Promise.all([['old_wall','old_wall.webp'],['new_wall','new_wall.webp']].map(async([k,f])=>L[k]=await img(base+f)));
 const F={old:{},new:{}};
 await Promise.all(['old','new'].flatMap(s=>Object.entries(m[s]).map(async([k,v])=>{F[s][k]={im:await img(base+v.file),b:v.box.map(n=>n*K)}})));
 // concrete backing, generated once
 const cc=document.createElement('canvas');cc.width=W;cc.height=H;{const x=cc.getContext('2d');x.fillStyle='#8a8782';x.fillRect(0,0,W,H);
  let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<9000;i++){const a=rnd()*.10;x.fillStyle=rnd()<.5?`rgba(30,28,26,${a})`:`rgba(255,250,240,${a})`;x.fillRect(rnd()*W,rnd()*H,1+rnd()*5,1+rnd()*3)}
  for(let i=0;i<40;i++){x.fillStyle=`rgba(40,38,35,${.015+rnd()*.025})`;x.beginPath();x.ellipse(rnd()*W,rnd()*H,40+rnd()*160,20+rnd()*80,0,0,7);x.fill()}}
 // per-cell order: diagonal wave + jitter
 const ord=[],jit=[];for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=j*NX+i;let s=(k*9301+49297)%233280/233280;jit[k]=s;ord[k]=(i/NX*.55+(1-j/NY)*.25+s*.2)}
 const lab=(t,x,y,a)=>{if(a<.02)return;g.save();g.globalAlpha=a;g.font='600 15px ui-sans-serif,system-ui,sans-serif';const w=g.measureText(t).width+20;g.fillStyle='rgba(11,11,13,.82)';g.fillRect(x,y-18,w,28);g.fillStyle='#f3efe6';g.fillText(t,x+10,y+1);g.restore()};
 const dim=(x1,y1,x2,y2,t,a)=>{if(a<.02)return;g.save();g.strokeStyle='#ffb23d';g.fillStyle='#ffb23d';g.lineWidth=2;g.globalAlpha=Math.min(1,a);
  const ex=x1+(x2-x1)*cl(a),ey=y1+(y2-y1)*cl(a);g.beginPath();g.moveTo(x1,y1);g.lineTo(ex,ey);g.stroke();
  for(const[px,py]of[[x1,y1],[ex,ey]]){g.beginPath();g.arc(px,py,4,0,7);g.fill()}
  if(a>.9){g.font='600 15px ui-sans-serif,system-ui,sans-serif';const w=g.measureText(t).width+14,cx=(x1+x2)/2,cy=(y1+y2)/2;g.fillStyle='#0b0b0d';g.fillRect(cx-w/2,cy-12,w,24);g.fillStyle='#ffb23d';g.fillText(t,cx-w/2+7,cy+5)}g.restore()};
 const fix=(s,k,p0,p1,vis)=>{const f=F[s][k];if(!f||!f.im||vis<=0)return;const[bx,by,x2,y2]=f.b,d=DIR[k]||[0,0];const t=1-vis,off=eo(t)*(d[0]*W*.18+0),oy=bez(t)*(d[1]*H*.22);
  g.save();g.globalAlpha=vis;g.shadowColor='rgba(0,0,0,'+(.45*Math.min(1,t*4))+')';g.shadowBlur=28*Math.min(1,t*4);g.shadowOffsetY=10*Math.min(1,t*4);g.drawImage(f.im,bx+d[0]*bez(t)*W*.16,by+oy,x2-bx,y2-by);g.restore()};
 function draw(p){
  g.clearRect(0,0,W,H);
  const dem=cl((p-.20)/.24),wipe=ss(.48,.56,p),tl=cl((p-.54)/.18);
  // base concrete behind everything
  g.drawImage(cc,0,0);
  // old wall cells (fade into concrete, tumble down)
  if(p<.46&&L.old_wall){for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=j*NX+i,q=cl(dem*1.7-ord[k]*1.05);if(q>=1)continue;
    const x=i*C,y=j*C,fall=eo(q)*38*(.5+jit[k]),sc=1-q*.18;g.save();g.globalAlpha=1-ss(.5,1,q);
    g.translate(x+C/2,y+C/2+fall);g.rotate((jit[k]-.5)*q*.5);g.scale(sc,sc);
    g.drawImage(L.old_wall,x,y,C,C,-C/2,-C/2,C,C);if(q>0){g.strokeStyle='rgba(255,178,61,'+(.9*(1-q))+')';g.lineWidth=2;g.strokeRect(-C/2,-C/2,C,C)}g.restore()}}
  // old fixtures leave
  if(p<.24)for(const k of Object.keys(F.old)){const a=OUT[k]??.1,v=1-ss(a,a+.12,p);fix('old',k,0,0,v)}
  // bare shell: joint grid + measurements
  const bare=ss(.40,.46,p)*(1-ss(.56,.62,p));
  if(bare>0){g.save();g.globalAlpha=bare*.35;g.strokeStyle='#2a2825';g.lineWidth=1;for(let i=0;i<=NX;i++){g.beginPath();g.moveTo(i*C,0);g.lineTo(i*C,H);g.stroke()}for(let j=0;j<=NY;j++){g.beginPath();g.moveTo(0,j*C);g.lineTo(W,j*C);g.stroke()}g.restore()}
  const dm=ss(.42,.52,p)*(1-ss(.60,.66,p));
  dim(W*.2,H*.16,W*.2,H*.92,'2,4 m',dm);dim(W*.2,H*.94,W*.78,H*.94,'1,7 m',dm);
  // waterproofing membrane wipe (bottom to top)
  if(wipe>0&&p<.86){g.save();g.globalAlpha=.88*(1-ss(.62,.72,p));g.fillStyle='#3b6d86';const h=H*wipe;g.fillRect(0,H-h,W,h);g.restore()}
  // new wall cells build in
  if(tl>0&&L.new_wall){for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=j*NX+i,q=cl(tl*1.7-(1-ord[k])*1.05);if(q<=0)continue;
    const x=i*C,y=j*C,sc=.8+.2*eo(q);g.save();g.globalAlpha=Math.min(1,q*2);g.translate(x+C/2,y+C/2);g.scale(sc,sc);
    g.drawImage(L.new_wall,x,y,C,C,-C/2,-C/2,C,C);if(q<.9){g.strokeStyle='rgba(255,178,61,'+(.9*(1-q))+')';g.lineWidth=2;g.strokeRect(-C/2,-C/2,C,C)}g.restore()}}
  // new fixtures arrive
  for(const k of Object.keys(F.new)){const a=IN[k]??.84;fix('new',k,0,0,ss(a,a+.08,p))}
  const dust=ss(.2,.3,p)*(1-ss(.5,.56,p));
  if(dust>0){g.save();for(let i=0;i<60;i++){const r=((i*7919)%1000)/1000,r2=((i*104729)%1000)/1000,ph=(p*1.4+r)%1;g.globalAlpha=dust*.35*(1-ph);g.fillStyle='#d9d5cc';g.beginPath();g.arc(r*W+Math.sin(ph*6+i)*20,H*(.25+r2*.6)+ph*90,1+r2*2.2,0,7);g.fill()}g.restore()}
  // stage names come from the page beats
 }
 let cur=-1;const jump=p=>{p=cl(p);if(Math.abs(p-cur)<.0008)return;cur=p;draw(p)};
 return{jump};
}
