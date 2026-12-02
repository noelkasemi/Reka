// Christmas / New Year theme, added on top of any design (Klasik, Galeri, Martini): a string of lights under the nav bar, a Santa hat on the logo,
// gift-box product cards (all in xmas.css) and light falling snow with an on/off button.
// The pages call startXmas() when the catalogue has holiday:"xmas"; the CMS calls it for itself in December and until 2 January, and dress() for the Design preview.
const HEADERS='.top,.g-top,.m-top,.a-top',LOGOS='.logo,.g-logo,.m-logo',KEY='xmasSnow';
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
export const xmasSeason=(day=new Date())=>day.getMonth()===11||day.getMonth()===0&&day.getDate()<=2;
let sheet;
const css=()=>sheet??=new Promise(done=>{document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:new URL('./xmas.css',import.meta.url).href,onload:done,onerror:done}))});
const later=ms=>new Promise(done=>setTimeout(done,ms));
const saved=()=>{try{return localStorage.getItem(KEY)!=='off'}catch{return true}};
const remember=on=>{try{localStorage.setItem(KEY,on?'on':'off')}catch{}};

// One string of bulbs along the bottom of every nav bar: a wire that sags between anchors, a bulb hanging at 4 points of each sag, each twinkling on its own beat.
function lights(root){
 for(const header of root.querySelectorAll(HEADERS)){
  header.querySelector(':scope>.xm-lights')?.remove();
  if(getComputedStyle(header).position==='static')header.style.position='relative';
  const width=Math.round(header.clientWidth||innerWidth),parts=Math.max(2,Math.round(width/110)),seg=width/parts;
  let wire='M0 3',bulbs='';
  for(let i=0;i<parts;i++){
   wire+=`Q${(i+.5)*seg} 15 ${(i+1)*seg} 3`;
   for(let k=1;k<=4;k++){const t=k/5,n=i*4+k;bulbs+=`<ellipse class="xm-b c${n%4}" cx="${((i+t)*seg).toFixed(1)}" cy="${(8+24*t*(1-t)).toFixed(1)}" rx="3.3" ry="4.6" style="--d:${(n*.37%2.4).toFixed(2)}s"/>`}
  }
  header.insertAdjacentHTML('beforeend',`<div class="xm-lights" aria-hidden="true"><i class="xm-cane"></i><svg width="${width}" height="24" viewBox="0 0 ${width} 24"><path d="${wire}"/>${bulbs}</svg></div>`);
 }
}
function hat(root){
 const logo=root.querySelector(LOGOS),box=logo?.tagName==='IMG'?logo.parentElement:logo;
 if(!box||box.querySelector(':scope>.xm-hat'))return;
 if(getComputedStyle(box).position==='static')box.style.position='relative';
 box.insertAdjacentHTML('beforeend','<i class="xm-hat" aria-hidden="true"></i>');
}

// Snow: ~16-44 small flakes on one canvas (never over taps), drawn at 30 frames a second, paused while the tab is hidden.
function flakes(host,fixed){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),list=[];
 canvas.className='xm-snow'+(fixed?' fix':'');canvas.setAttribute('aria-hidden','true');host.append(canvas);
 let w=1,h=1,id=0,last=0;
 const fit=()=>{
  const box=fixed?{width:innerWidth,height:innerHeight}:host.getBoundingClientRect();
  w=canvas.width=Math.max(1,Math.round(box.width));h=canvas.height=Math.max(1,Math.round(box.height));
  const count=Math.max(16,Math.min(44,Math.round(w*h/28000)));
  while(list.length<count)list.push({x:Math.random()*w,y:Math.random()*h,r:.9+Math.random()*1.9,v:14+Math.random()*22,s:Math.random()*6.3,a:.55+Math.random()*.4});
  list.length=count;ctx.fillStyle='#fff';ctx.strokeStyle='rgba(80,110,150,.5)';ctx.lineWidth=1;
 };
 const tick=now=>{
  id=requestAnimationFrame(tick);
  const dt=Math.min(.1,(now-last)/1000);if(dt<.033)return;last=now;
  ctx.clearRect(0,0,w,h);
  for(const f of list){
   f.y+=f.v*dt;f.s+=dt*.9;f.x+=Math.sin(f.s)*10*dt;
   if(f.y>h+4){f.y=-4;f.x=Math.random()*w}
   ctx.globalAlpha=f.a;ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,6.283);ctx.fill();ctx.stroke();
  }
 };
 addEventListener('resize',fit);
 return {canvas,
  on(){if(!id){fit();last=performance.now();id=requestAnimationFrame(tick)}},
  off(){cancelAnimationFrame(id);id=0;ctx.clearRect(0,0,w,h)},
  drop(){cancelAnimationFrame(id);id=0;removeEventListener('resize',fit);canvas.remove()}};
}
const snows=new WeakMap();
function snowing(host,{snow,button,fixed}){
 let entry=snows.get(host);
 if(entry&&(!snow||!entry.flakes.canvas.isConnected)){entry.flakes.drop();entry.button?.remove();snows.delete(host);entry=null}
 if(!snow||reduced())return;
 if(!entry){
  entry={flakes:flakes(host,fixed)};snows.set(host,entry);
  if(button){
   const toggle=entry.button=Object.assign(document.createElement('button'),{type:'button',className:'xm-snowbtn',textContent:'❄',title:'Snow on / off'});
   toggle.setAttribute('aria-label','Snow on or off');
   toggle.onclick=()=>{const on=toggle.getAttribute('aria-pressed')!=='true';toggle.setAttribute('aria-pressed',on);remember(on);on?entry.flakes.on():entry.flakes.off()};
   document.body.append(toggle);toggle.setAttribute('aria-pressed',saved());
  }
 }
 (button?saved():true)?entry.flakes.on():entry.flakes.off();
}

// Decorates one root (the page, or a preview stage). Safe to call again after the root was redrawn.
export async function dress(root,{snow=true,button=false,fixed=false,hats=true}={}){
 await css();
 lights(root);if(hats)hat(root);
 snowing(fixed?document.body:root,{snow,button,fixed});
}

// Whole page: the pages (cms:false) also switch the card styling on with data-holiday; the CMS only gets lights, snow and its button.
export async function startXmas({cms=false,snow=true}={}){
 if(!cms)document.documentElement.dataset.holiday='xmas';
 for(let tries=0;tries<24&&!document.querySelector(HEADERS);tries++)await later(250);
 await dress(document,{snow,button:true,fixed:true,hats:!cms});
 let width=innerWidth,timer;
 addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(()=>{if(innerWidth!==width){width=innerWidth;lights(document)}},200)});
}
