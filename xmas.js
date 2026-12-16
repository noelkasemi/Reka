// Christmas / New Year theme, added on top of any design (Klasik, Galeri, Martini): a pine garland with ornaments and fairy lights under the nav bar,
// a Santa hat on the logo, gift-box product cards (shake and sparkle on hover, the lid opens and the product comes out of the box on click),
// a snowy ground with little trees at the bottom of the page, and light falling snow with an on/off button. Looks are in xmas.css.
// The pages call startXmas() when the catalogue has holiday:"xmas"; the CMS calls it for itself in December and until 2 January, and dress() for the Design preview.
const HEADERS='.top,.g-top,.m-top,.a-top',LOGOS='.logo,.g-logo,.m-logo',CARDS='.card,.g-card,.m-card',KEY='xmasSnow';
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
// Phones and touch screens: no lid delay, no sparkles and no flying window. The product window just slides up at once, which is also much lighter for the phone.
const lite=()=>matchMedia('(pointer:coarse),(max-width:640px)').matches;
export const xmasSeason=(day=new Date())=>day.getMonth()===11||day.getMonth()===0&&day.getDate()<=2;
let sheet;
const css=()=>sheet??=new Promise(done=>{document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:new URL('./xmas.css',import.meta.url).href,onload:done,onerror:done}))});
const later=ms=>new Promise(done=>setTimeout(done,ms));
const saved=()=>{try{return localStorage.getItem(KEY)!=='off'}catch{return true}};
const remember=on=>{try{localStorage.setItem(KEY,on?'on':'off')}catch{}};
// The box colour is the catalogue's own button colour; a very light one falls back to a deep red so the lid and ribbon stay visible.
const accentOf=(hex,own)=>{const m=/^#?([\da-f]{6})$/i.exec(hex||'');if(!m)return '#8a1f3a';const n=parseInt(m[1],16);return !own&&(.2126*(n>>16)+.7152*(n>>8&255)+.0722*(n&255))/255>.72?'#8a1f3a':'#'+m[1]};

// Garland: a pine swag between anchors (a red bow on every anchor), four fairy lights on each swag and one ornament (ball or star) hanging from its middle.
const LAMPS=['#ffd76a','#ff8a8a','#8be0b0','#8cc8ff'],BALLS=['#d62f45','#e9b43c','#4a86d8','#d62f45','#2f9d6e'];
const STAR='M0-8 2.4-2.6 8.2-2.4 3.6 1.2 5.2 6.8 0 3.6-5.2 6.8-3.6 1.2-8.2-2.4-2.4-2.6z';
function garland(root){
 for(const header of root.querySelectorAll(HEADERS)){
  header.querySelector(':scope>.xm-garland')?.remove();
  if(getComputedStyle(header).position==='static')header.style.position='relative';
  const width=Math.round(header.clientWidth||innerWidth),k=width<700?.66:1,parts=Math.max(2,Math.round(width/(150*k))),seg=width/parts,top=4,sag=Math.round(16*k),at=t=>top+4*sag*t*(1-t);
  let rope=`M0 ${top}`,lamps='',hang='',bows='',n=0;
  for(let i=0;i<parts;i++){
   rope+=`Q${((i+.5)*seg).toFixed(1)} ${top+2*sag} ${((i+1)*seg).toFixed(1)} ${top}`;
   for(const t of [1/6,1/3,2/3,5/6]){const c=LAMPS[n%4],x=((i+t)*seg).toFixed(1),y=(at(t)+3).toFixed(1);lamps+=`<g class="xm-b" style="--d:${(n++*.43%2.6).toFixed(2)}s"><circle cx="${x}" cy="${y}" r="${(6.5*k).toFixed(1)}" fill="${c}" opacity=".3"/><circle cx="${x}" cy="${y}" r="${(2.8*k).toFixed(1)}" fill="${c}"/></g>`}
   const len=9+(i%2)*5,x=((i+.5)*seg).toFixed(1);
   hang+=`<g transform="translate(${x} ${top+sag}) scale(${k})"><g class="xm-sw" style="--d:-${(i*.7%3).toFixed(1)}s"><path d="M0 0V${len}" stroke="#c9b27a" stroke-width="1"/>`+(i%3===2
    ?`<path transform="translate(0 ${len+8})" d="${STAR}" fill="#f4c542" stroke="#d99a1e" stroke-width=".8"/>`
    :`<rect x="-2.6" y="${len}" width="5.2" height="3.2" rx="1" fill="#d9a21b"/><circle cy="${len+10}" r="7" fill="${BALLS[i%5]}"/><path d="M-4 ${len+7}a5 5 0 0 1 4-3" stroke="#fff" stroke-opacity=".75" stroke-width="1.6" fill="none" stroke-linecap="round"/>`)+'</g></g>';
  }
  for(let i=0;i<=parts;i++)bows+=`<g transform="translate(${(i*seg).toFixed(1)} ${top}) scale(${k})"><path d="M0 0C-9-8-14 1-5 3 0 4 0 0 0 0zM0 0C9-8 14 1 5 3 0 4 0 0 0 0z" fill="#d62f45"/><circle r="2.3" fill="#f4c542"/></g>`;
  header.insertAdjacentHTML('beforeend',`<div class="xm-garland" aria-hidden="true"><svg width="${width}" height="${Math.round(62*k)}" viewBox="0 0 ${width} ${Math.round(62*k)}"><path class="xm-rope" d="${rope}"/><path class="xm-needles" d="${rope}"/>${lamps}${hang}${bows}</svg></div>`);
 }
}
function hat(root){
 const logo=root.querySelector(LOGOS),box=logo?.tagName==='IMG'?logo.parentElement:logo;
 if(!box||box.querySelector(':scope>.xm-hat'))return;
 if(getComputedStyle(box).position==='static')box.style.position='relative';
 box.insertAdjacentHTML('beforeend','<i class="xm-hat" aria-hidden="true"></i>');
}

// Snowy ground with trees, snowmen and a few presents at the end of the page.
function ground(){
 if(document.querySelector('.xm-ground'))return;
 const scene=[['tr',4,1],['tr',10,.7],['sm',22,1],['gf',37,1],['tr',50,.85],['tr',56,1.1],['sm',73,.8],['tr',85,.75],['tr',92,1]];
 const html=`<div class="xm-ground" aria-hidden="true">${scene.map(([kind,x,scale])=>`<i class="xm-${kind}" style="left:${x}%;--s:${scale}"></i>`).join('')}</div>`,footer=document.querySelector('footer,.foot,.g-foot,.m-foot');
 footer?footer.insertAdjacentHTML('beforebegin',html):document.body.insertAdjacentHTML('beforeend',html);
}

// Gift boxes: every product card gets a lid, ribbon, bow and a side face (xmas.css draws them). Cards are drawn again when you filter or search, so a watcher boxes the new ones.
const GIFT='<i class="xm-gift" aria-hidden="true"><b class="xm-bs"></b><span class="xm-lidg"><b class="xm-lt"></b><b class="xm-ls"></b><b class="xm-lf"></b><b class="xm-bow"></b></span></i>';
const BITS=['❄','✦','✧','❅','★'],BITCOLORS=['#fff','#ffd76a','#ff8fa3','#bfe3ff','#fff'];
function boxes(root){for(const card of root.querySelectorAll(CARDS))if(!card.closest('dialog')&&!card.querySelector(':scope>.xm-gift'))card.insertAdjacentHTML('beforeend',GIFT)}
function burst(card,count=10){
 const host=card.querySelector(':scope>.xm-gift');if(!host||reduced()||lite())return;
 host.querySelector('.xm-burst')?.remove();
 const bits=[...Array(count)].map((_,i)=>{const angle=-Math.PI/2+(Math.random()-.5)*2.6,far=34+Math.random()*50;return `<s style="--dx:${Math.round(Math.cos(angle)*far)}px;--dy:${Math.round(Math.sin(angle)*far-8)}px;--r:${Math.round(Math.random()*360-180)}deg;--c:${BITCOLORS[i%5]};--z:${9+Math.round(Math.random()*7)}px;animation-delay:${(Math.random()*.12).toFixed(2)}s">${BITS[i%5]}</s>`}).join('');
 host.insertAdjacentHTML('beforeend',`<i class="xm-burst">${bits}</i>`);
 clearTimeout(host.__burst);host.__burst=setTimeout(()=>host.querySelector('.xm-burst')?.remove(),1200);
}
let last=null,armed=false;
// The product window slides out of the opened box. LID = how long the lid takes to open before the window starts; FLY = how long the window takes to arrive.
// A sheet may place itself with its own transform and slide-in (Galeri: translate(-50%,-50%), a bottom sheet on phones). So its own slide-in is finished first
// and this animation only uses the separate translate / scale properties, which add to the sheet's transform instead of replacing it.
const LID=560,FLY=780;
function fly(dialog,card){
 for(const run of dialog.getAnimations()){try{run.finish()}catch{}}
 const a=card.getBoundingClientRect(),b=dialog.getBoundingClientRect();
 const dx=Math.round(a.left+a.width/2-(b.left+b.width/2)),dy=Math.round(a.top+a.height*.15-(b.top+b.height/2));
 dialog.animate([{translate:`${dx}px ${dy}px`,scale:.14,opacity:0},{opacity:1,offset:.25},{translate:'0 0',scale:1,opacity:1}],{duration:FLY,easing:'cubic-bezier(.22,.9,.28,1.06)'});
 try{dialog.animate([{opacity:0},{opacity:1}],{duration:FLY*.7,pseudoElement:'::backdrop'})}catch{}
 card.__dlg=dialog;dialog.addEventListener('close',()=>card.classList.remove('xm-opening'),{once:true});
}
function arm(){
 if(armed)return;armed=true;
 // hover: the box shakes and throws a few sparkles (mouse only)
 // the visit ends when the pointer is well clear of where the box rests (24px: how far the shake swings it)
 let shaken=null;
 document.addEventListener('pointermove',event=>{
  if(!shaken)return;const {left,right,top,bottom}=shaken.box,x=event.clientX,y=event.clientY;
  if(x<left-24||x>right+24||y<top-24||y>bottom+24)shaken=null;
 },{passive:true});
 document.addEventListener('pointerover',event=>{
  if(event.pointerType!=='mouse'||reduced())return;
  const card=event.target.closest?.(CARDS);
  if(!card||card.contains(event.relatedTarget)||!card.querySelector(':scope>.xm-gift'))return;
  // one shake per visit: the shaking box slides out from under the pointer and back again, which looks like a new visit
  if(shaken?.card===card)return;
  shaken={card,box:card.getBoundingClientRect()};
  card.classList.remove('xm-shake');void card.offsetWidth;card.classList.add('xm-shake');burst(card,9);
  card.addEventListener('animationend',()=>card.classList.remove('xm-shake'),{once:true});
 });
 // click: the lid lifts off first, then the click goes on and opens the product window; buttons inside the card act at once
 document.addEventListener('click',event=>{
  if(event.__xm||!document.documentElement.dataset.holiday||lite())return;
  const card=event.target.closest?.(CARDS);
  if(!card||card.closest('dialog')||!card.querySelector(':scope>.xm-gift'))return;
  last={card,at:performance.now()};
  card.classList.add('xm-opening');burst(card,14);setTimeout(()=>{if(!card.__dlg?.open)card.classList.remove('xm-opening')},LID+FLY+1500);
  if(event.target.closest('button,a,input,select,textarea,label')||reduced()||!event.isTrusted)return;
  event.stopImmediatePropagation();event.preventDefault();
  const target=event.target,again=new MouseEvent('click',{bubbles:true,cancelable:true,composed:true,view:window,clientX:event.clientX,clientY:event.clientY});again.__xm=true;
  setTimeout(()=>(target.isConnected?target:card).dispatchEvent(again),LID);
 },true);
 new MutationObserver(list=>{for(const change of list){const dialog=change.target;if(dialog.tagName==='DIALOG'&&dialog.open&&last&&performance.now()-last.at<LID+2500&&!reduced()&&!lite()){const card=last.card;last=null;fly(dialog,card)}}}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
}
const watchers=new WeakMap();
function gifts(root){
 const host=root===document?document.body:root;
 boxes(host);arm();
 if(watchers.has(host))return;
 let queued=false;
 const watcher=new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;if(host.isConnected)boxes(host)})});
 watcher.observe(host,{childList:true,subtree:true});watchers.set(host,watcher);
}

// On a light page a white flake would vanish, so there each flake is a white dot with a soft cool-grey shadow (no outline). Drawn once to a small sprite, then scaled per flake.
const softFlake=()=>{
 const s=64,c=document.createElement('canvas');c.width=c.height=s;const g=c.getContext('2d');
 g.shadowColor='rgba(60,95,140,.75)';g.shadowBlur=11;g.shadowOffsetY=3;g.fillStyle='#fff';g.beginPath();g.arc(s/2,s/2-1.5,10,0,6.283);g.fill();return c;
};
// Snow: ~16-44 small flakes on one canvas (never over taps), drawn at 30 frames a second, paused while the tab is hidden.
function flakes(host,fixed){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),list=[];
 canvas.className='xm-snow'+(fixed?' fix':'');canvas.setAttribute('aria-hidden','true');host.append(canvas);
 let w=1,h=1,id=0,last=0,soft;
 const fit=()=>{
  const box=fixed?{width:innerWidth,height:innerHeight}:host.getBoundingClientRect();
  w=canvas.width=Math.max(1,Math.round(box.width));h=canvas.height=Math.max(1,Math.round(box.height));
  const count=Math.max(16,Math.min(44,Math.round(w*h/28000)));
  while(list.length<count)list.push({x:Math.random()*w,y:Math.random()*h,r:.9+Math.random()*1.9,v:14+Math.random()*22,s:Math.random()*6.3,a:.55+Math.random()*.4});
  list.length=count;ctx.fillStyle='#fff';
 };
 const tick=now=>{
  id=requestAnimationFrame(tick);
  const dt=Math.min(.1,(now-last)/1000);if(dt<.033)return;last=now;
  if(document.querySelector('dialog[open]'))return;   // a product window covers the page: nothing to draw, nothing to pay for
  const mode=document.documentElement.dataset,dark=mode.look==='dark'||mode.theme==='dark';
  if(dark){ctx.strokeStyle='rgba(80,110,150,.5)';ctx.lineWidth=1}else soft??=softFlake();
  ctx.clearRect(0,0,w,h);
  for(const f of list){
   f.y+=f.v*dt;f.s+=dt*.9;f.x+=Math.sin(f.s)*10*dt;
   if(f.y>h+4){f.y=-4;f.x=Math.random()*w}
   if(dark){ctx.globalAlpha=f.a;ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,6.283);ctx.fill();ctx.stroke()}
   else{const z=f.r*4.2;ctx.globalAlpha=Math.min(1,f.a+.3);ctx.drawImage(soft,f.x-z,f.y-z,z*2,z*2)}   // core radius = 1.3 x the flake, shadow around it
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
// accent = the catalogue's button colour (the colour of the boxes); gifts/ground are for customer pages and the Design preview, not the CMS itself.
// The box colours on a page (the CMS phone calls this too, to repaint without a reload).
export function paintBox(target,{accent,own=false,ribbon,dark}={}){
 target.style.setProperty('--xm',accentOf(accent,own));ribbon&&/^#[0-9a-f]{6}$/i.test(ribbon)?target.style.setProperty('--xm-rib',ribbon):target.style.removeProperty('--xm-rib');
 for(const [name,value] of [['--xm-dtint',dark?.boxColor],['--xm-dshade',dark?.boxColor&&'color-mix(in srgb,'+dark.boxColor+' 88%,#fff)'],['--xm-dline',dark?.boxRibbon]])value?target.style.setProperty(name,value):target.style.removeProperty(name);
}
export async function dress(root,{snow=true,button=false,fixed=false,hats=true,accent,own=false,ribbon,dark,box=true,scene=false}={}){
 await css();
 const target=root===document?document.documentElement:root;
 paintBox(target,{accent,own,ribbon,dark});
 garland(root);if(hats)hat(root);
 if(box)gifts(root);if(scene)ground();
 snowing(fixed?document.body:root,{snow,button,fixed});
}

// Whole page: the pages (cms:false) also switch the card styling on with data-holiday; the CMS only gets the garland, snow and its button.
export async function startXmas({cms=false,snow=true,accent,own=false,ribbon,dark}={}){
 if(!cms)document.documentElement.dataset.holiday='xmas';
 for(let tries=0;tries<24&&!document.querySelector(HEADERS);tries++)await later(250);
 await dress(document,{snow,button:true,fixed:true,hats:!cms,box:!cms,scene:!cms,accent,own,ribbon,dark});
 // the garland fades once the page scrolls, so it never covers the sticky category bar
 const fade=()=>document.documentElement.toggleAttribute('data-xm-scrolled',scrollY>30);
 addEventListener('scroll',fade,{passive:true});fade();
 let width=innerWidth,timer;
 addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(()=>{if(innerWidth!==width){width=innerWidth;garland(document)}},200)});
}
