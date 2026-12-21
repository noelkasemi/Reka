// "Martini" page design: Martini&K's hero, cards and footer with the Galeri catalogue experience (sections, search, categories, saved list).
// Same catalog.json as the other designs. Pure logic lives in martini-core.js; this file is the DOM. Business details are fixed (see MARTINI).
import {element,imageURL,sharedSlug} from './theme.js';
import {applyLook,liveLook,currentLook,lookFor,luminance,modeButton,saveChoice,MODE_KEY} from './mode.js';
import {MARK_SVG,linkedProductId,linkedChoice} from './brand.js';
import {qtyStepper,codeLine,lockOrder,preloadPhotos,priceBlock,priceSync,saleBadge,soldOutLabel,syncOptions,thumbStrip} from './card.js';
import {initialSelection,propertiesOf,selectedOf,pickOption,photoOf,restoreSelection,orderParts,descriptionFor,hasRuleText,isSoldOut,byStock} from './properties.js';
import {itemOf,orderItemOf,productEvent,track,trackLink,trackSearch} from './track.js';
import {markedProducts} from './links.js';
import {playLink} from './linkfx.js';
import {createSidebar,isPhone,jumpTarget,labelsOf,scrollToBlock} from './sidebar.js';
import {MARTINI,MARTINI_DEFAULTS,MARTINI_PRESETS,MARTINI_TEXTS,martiniTheme,martiniTexts,martiniTokens,spotlightOf,searchProducts,categoryNames,groupByCategory,splitDescription,cleanSize,noteOf,orderLine,orderURL,listURL,generalURL,readList,saveList} from './martini-core.js';

export {MARTINI_DEFAULTS,MARTINI_PRESETS,MARTINI_TEXTS,martiniTheme,martiniTexts};

// Paints the palette onto a root element (the live page, or a CMS preview stage); returns the page colours.
export function paintMartini(root,theme){
 const tokens=martiniTokens(theme);
 root.classList.add('m');root.dataset.tone=luminance(tokens.paper)<.18?'dark':'light';
 for(const [name,value] of Object.entries(tokens))root.style.setProperty('--'+name,value);
 return tokens;
}

// Fonts + stylesheet, loaded once (the CMS loads them only when the Martini design is chosen).
let styles;
export function martiniStyles(){
 return styles||=Promise.all([
  ['https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500..800;1,9..144,500..700&family=Nunito:wght@400;600;700;800&display=swap',2500],
  [new URL('martini.css',import.meta.url).href,6000]
 ].map(([href,limit])=>new Promise(done=>{
  const link=element('link');link.rel='stylesheet';link.href=href;link.onload=link.onerror=()=>done();setTimeout(done,limit);document.head.append(link);
 })));
}

const E=(tag,cls='',...kids)=>{const node=element(tag,'',cls);node.append(...kids);return node};
// Icons and the mark are constant strings, never user data.
const svg=(path,cls='')=>{const wrap=element('span','','m-ico '+cls);wrap.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+path+'</svg>';return wrap};
const ICON={
 heart:'<path d="M12 20.5s-7.5-4.6-9.3-9.2C1.5 8 3.4 4.8 6.6 4.8c2 0 3.6 1.1 5.4 3.2 1.8-2.1 3.4-3.2 5.4-3.2 3.2 0 5.1 3.2 3.9 6.5-1.8 4.6-9.3 9.2-9.3 9.2z"/>',
 chat:'<path d="M4 5h16v11H9l-5 4z"/>',search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',list:'<path d="M5 7h14M5 12h14M5 17h9"/>',down:'<path d="M12 5v14M6 13l6 6 6-6"/>'
};
const markNode=()=>{const holder=element('span');holder.innerHTML=MARK_SVG;return holder.firstChild};
const logo=()=>{const img=new Image(348,114);img.className='m-brand';img.alt=MARTINI.name;img.src=new URL('logo-martini-k.png',import.meta.url).href;const link=E('a','m-logo',img);link.href='#';link.setAttribute('aria-label',MARTINI.name+', kreu');return link};
const tear=()=>{const holder=element('span');holder.innerHTML='<svg class="m-tear" viewBox="0 0 1200 30" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30V14L40 8 80 17 120 9 160 15 200 6 240 14 280 8 320 17 360 10 400 16 440 7 480 14 520 9 560 17 600 8 640 15 680 11 720 17 760 8 800 14 840 7 880 16 920 10 960 17 1000 8 1040 14 1080 9 1120 16 1160 8 1200 13V30Z"/></svg>';return holder.firstChild};
// The last two words of the title (the last one when it has fewer than three) are set in italic mint.
function titleNode(text){
 const words=text.trim().split(/\s+/),k=words.length>=3?2:1,title=E('h1','m-title');
 title.append(words.length>k?words.slice(0,-k).join(' ')+' ':'',E('em','',words.slice(-k).join(' ')));return title;
}
const sizesLine=product=>{const sizes=(product.variants||[]).map(cleanSize);return sizes.length>3?sizes.slice(0,3).join(' · ')+' +'+(sizes.length-3):sizes.join(' · ')};

// One product card; used by the public page and by the CMS previews. Martini's card plus a ♡ in the corner of the photo.
export function createMartiniCard(product,{index=0,saved=false,selection=initialSelection(product),onOpen,onSave}={}){
 const card=E('article','m-card'),open=E('button','m-open'),photo=E('span','m-ph');
 card.dataset.id=product.id;open.type='button';
 const placeholder=()=>{photo.replaceChildren();photo.classList.add('empty');photo.dataset.initial=(product.category||product.name||'?')[0]};
 if(product.image){const image=new Image();image.alt='';image.width=800;image.height=600;image.decoding='async';image.loading=index<4?'eager':'lazy';image.onerror=placeholder;image.src=imageURL(product.image);photo.append(image)}else placeholder();
 const pack=noteOf(product)||sizesLine(product);
 const text=E('span','m-tx',E('span','m-cat',product.category),E('span','m-nm',product.name));if(pack)text.append(E('span','m-pk',pack));
 const badge=saleBadge(product,'m-sale',selection);if(badge)photo.append(badge);
 const sold=isSoldOut(product);if(sold)card.classList.add('is-soldout');
 const price=priceBlock(product,'m-price',selection);if(price)text.insertBefore(price,text.querySelector('.m-pk'));
 if(sold)text.append(soldOutLabel('m-stock'));
 open.append(photo,text);open.onclick=()=>onOpen?.(product);card.append(open);
 if(onSave&&!sold){
  const heart=E('button','m-heart',svg(ICON.heart));heart.type='button';heart.dataset.save=product.id;
  heart.setAttribute('aria-label','Ruaj '+product.name+' në listë');heart.setAttribute('aria-pressed',String(saved));
  heart.onclick=event=>{event.stopPropagation();onSave(product);heart.classList.remove('pop');void heart.offsetWidth;heart.classList.add('pop')};
  card.append(heart);
 }
 return card;
}

// Compact static page for the CMS Design tab: header, hero, chips and a few cards, painted with the draft palette.
export function createMartiniMock(stage,{theme,products,cards=products.slice(0,2),texts}){
 paintMartini(stage,theme);stage.classList.add('m-mock');stage.replaceChildren();
 const art=E('div','m-art');
 spotlightOf(products.filter(product=>product.image),3).forEach((product,i)=>{const image=new Image();image.alt='';image.src=imageURL(product.image);art.append(E('figure','m-fl '+'abc'[i],image))});
 const chips=E('div','m-chips');['Të gjitha','Kategoria 2','Kategoria 3'].forEach((label,i)=>{const chip=E('span','m-chip',label);chip.setAttribute('aria-pressed',String(!i));chips.append(chip)});
 stage.append(
  E('div','m-top',E('div','m-wrap',logo(),E('span','m-list-btn',svg(ICON.list),'Lista ime'))),
  E('div','m-hero',E('div','m-wrap',E('div','m-hero-in',E('div','',E('p','m-eyebrow',MARTINI.since),titleNode(texts.title),E('p','m-intro',texts.intro)),art))),
  E('div','m-bar',chips),
  E('div','m-grid',...cards.map((product,i)=>createMartiniCard(product,{index:i,onOpen:()=>{},onSave:()=>{}})))
 );
}

// The CMS can override just the first few numbers. Keep the original wording for its editor.
export function createMartiniStats(catalog){
 const text=catalog.textSlots?.['stat-n']?.text,lines=typeof text==='string'?text.trim().split('\n'):[];
 const motion=matchMedia('(prefers-reduced-motion: reduce)'),animate=!motion.matches&&'IntersectionObserver' in window;
 const counters=[],stats=E('div','m-stats');
 MARTINI.stats.forEach(({to,suffix,label},i)=>{
  const original=to+suffix,final=lines[i]?.trim()||original,out=E('b','',final);
  out.dataset.ptOrig=original;
  stats.append(E('div','m-stat',out,E('span','',label)));
  const number=final.match(/^(\d+)(\+?)$/);
  if(animate&&number&&Number.isSafeInteger(Number(number[1]))){
   counters.push({node:out.firstChild,to:Number(number[1]),suffix:number[2],final});
   out.firstChild.nodeValue='0'+number[2];
  }
 });
 if(!counters.length)return stats;

 // The loader covers an already intersecting hero. Observe the row only after the fade.
 RekaLoader.whenHidden(()=>{
  const observer=new IntersectionObserver(entries=>{
   if(!entries.at(-1).isIntersecting)return;
   observer.disconnect();
   let previous,elapsed=0;
   const resetClock=()=>{previous=undefined};
   document.addEventListener('visibilitychange',resetClock);
   const step=now=>{
    if(!document.hidden)elapsed+=now-(previous??now);
    previous=now;
    const k=motion.matches?1:Math.min(1,elapsed/1300);
    for(const {node,to,suffix,final} of counters)node.nodeValue=k===1?final:Math.floor(to*(1-(1-k)**3))+suffix;
    if(k<1)requestAnimationFrame(step);
    else document.removeEventListener('visibilitychange',resetClock);
   };
   requestAnimationFrame(step);
  },{threshold:.3});
  observer.observe(stats);
 });
 return stats;
}

export async function startMartini(catalog){
 for(const link of [...document.querySelectorAll('link[rel=stylesheet]')])if(!/loader\.css/.test(link.getAttribute('href'))&&!link.hasAttribute('data-fonts'))link.remove();
 await martiniStyles();
 const products=catalog.products.filter(product=>product.visible).sort(byStock);
 const texts=martiniTexts(catalog),names=categoryNames(catalog,products),reduceMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 document.title=MARTINI.name+' — Katalogu i produkteve';
 const root=E('div','m');document.body.className='';document.body.removeAttribute('style');document.body.replaceChildren(root);
 let category='',query='',shown=products,firstPaint=true;
 // Saved list ("Lista ime"): remembered in the browser per catalogue; hearts, header count and floating button always follow `list`.
 const byId=new Map(products.map(product=>[product.id,product])),KEY='martini-list-'+(sharedSlug()||'martini'),selections=new Map();
 let store=null;try{store=localStorage}catch{}   // even reading `localStorage` can throw when storage is blocked
 const selectionOf=product=>{if(!selections.has(product.id))selections.set(product.id,initialSelection(product));return selections.get(product.id)};
 const savedItems=readList(store,KEY,new Set(products.filter(product=>!isSoldOut(product)).map(product=>product.id)));   // a product that ran out since it was saved is dropped
 for(const item of savedItems)selections.set(item.id,restoreSelection(byId.get(item.id),item));   // a size, colour or custom value that no longer exists falls back to the first
 let list=savedItems.map(item=>item.id);
 const persist=()=>saveList(store,KEY,list.map(id=>({id,...selectionOf(byId.get(id))})));
 const toggleSave=product=>{const adding=!list.includes(product.id);list=list.includes(product.id)?list.filter(id=>id!==product.id):[...list,product.id];persist();sync();if(adding)productEvent('add_to_wishlist',product,selectionOf(product))};

 // Light or dark: the catalogue's own look unless the visitor chose otherwise (the button in the header).
 const look=lookFor(catalog,'martini',martiniTheme(catalog.theme));
 const paint=dark=>{const tokens=paintMartini(root,look.themes[dark?'dark':'light']);document.body.style.background=tokens.paper;document.querySelector('meta[name="theme-color"]')?.setAttribute('content',tokens.forest);applyLook(dark)};
 const dark0=currentLook(look)==='dark';paint(dark0);document.documentElement.dataset.base=look.base;   // the look the owner designed the page in (pagetext.js applies text colours in that look only)

 // Header
 const wa=E('a','m-wa',svg(ICON.chat),E('span','lbl','WhatsApp'));wa.href=generalURL();wa.target='_blank';wa.rel='noopener';wa.setAttribute('aria-label','Na shkruani në WhatsApp');
 const listBtn=E('button','m-list-btn',svg(ICON.list),E('span','lbl','Lista ime'),E('b','','0'));listBtn.type='button';listBtn.setAttribute('aria-label','Lista ime');
 const toggle=look.toggle?modeButton({dark:dark0,onToggle:dark=>{saveChoice(MODE_KEY,dark?'dark':'light');paint(dark)}}):null;
 liveLook({look,make:next=>lookFor(next,'martini',martiniTheme(next.theme)),paint,button:toggle});
 const top=E('header','m-top',E('div','m-wrap',logo(),E('div','m-tools',...[toggle,wa,listBtn].filter(Boolean))));

 // Hero: headline, stamps, counters, floating products and the featured strip
 const picks=spotlightOf(products,5);
 const art=E('div','m-art');art.setAttribute('aria-hidden','true');
 picks.filter(product=>product.image).slice(0,3).forEach((product,i)=>{const image=new Image();image.alt='';image.width=800;image.height=600;image.src=imageURL(product.image);art.append(E('figure','m-fl '+'abc'[i],image))});
 if(!art.children.length)art.hidden=true;
 const cta=E('a','m-cta','Shfleto katalogun ',svg(ICON.down));cta.href='#katalogu';
 const stats=createMartiniStats(catalog);
 const spot=E('div','m-spot'),spotWrap=E('div','m-spot-wrap',E('p','m-eyebrow','Të përzgjedhura'),spot);
 spot.append(...picks.map((product,i)=>createMartiniCard(product,{index:i,selection:selectionOf(product),saved:list.includes(product.id),onOpen:item=>openSheet(item,picks),onSave:toggleSave})));
 if(!picks.length)spotWrap.hidden=true;
 const hero=E('section','m-hero',E('div','m-wrap',E('div','m-hero-in',E('div','',E('p','m-eyebrow',MARTINI.since),titleNode(texts.title),E('p','m-intro',texts.intro),E('ul','m-stamps',...MARTINI.stamps.map(stamp=>E('li','',stamp))),cta,stats),art),spotWrap),tear());

 // Search + categories
 const input=element('input');input.type='search';input.placeholder='Kërkoni një produkt…';input.autocomplete='off';input.setAttribute('aria-label','Kërkoni një produkt');
 const clear=E('button','m-clear','×');clear.type='button';clear.hidden=true;clear.setAttribute('aria-label','Pastro kërkimin');
 const count=E('span','m-count');count.setAttribute('role','status');count.setAttribute('aria-live','polite');
 const find=E('div','m-wrap m-find',E('h2','m-h2','Produktet'),E('label','m-search',svg(ICON.search),input,clear,count));
 const chips=E('div','m-chips'),chipFor=new Map();chips.setAttribute('role','group');chips.setAttribute('aria-label','Kategoritë e produkteve');
 const paintChips=()=>{for(const [name,chip] of chipFor)chip.setAttribute('aria-pressed',String(name===category))};
 for(const name of ['',...names]){
  const total=name?products.filter(product=>product.category===name).length:products.length;
  const chip=E('button','m-chip',name||'Të gjitha',E('small','',String(total)));chip.type='button';
  chip.onclick=()=>{category=name;if(name)track('select_category',{category:name});paintChips();refresh();chip.scrollIntoView({inline:'center',block:'nearest',behavior:reduceMotion()?'auto':'smooth'})};
  chipFor.set(name,chip);chips.append(chip);
 }
 const bar=E('div','m-bar',E('div','m-wrap',chips));
 const host=E('main','m-wrap m-main'),empty=E('div','m-wrap m-empty');host.id='katalogu';empty.hidden=true;

 // Footer + floating list button + dialogs
 const external=link=>{link.target='_blank';link.rel='noopener';return link};
 const waLink=external(E('a','','Na shkruani në WhatsApp',E('small','','Porosi dhe pyetje')));waLink.href=generalURL();
 const tel=E('a','',MARTINI.phoneLabel,E('small','','Telefononi'));tel.href='tel:+'+MARTINI.phone;
 const mail=E('a','',MARTINI.email,E('small','','Email'));mail.href='mailto:'+MARTINI.email;
 const social=E('div','m-social',...[['Facebook',MARTINI.facebook],['Instagram',MARTINI.instagram],['LinkedIn',MARTINI.linkedin]].map(([label,href])=>{const link=external(E('a','',label));link.href=href;return link}));
 const foot=E('footer','m-foot',E('div','m-wrap',E('div','m-foot-in',E('div','',logo(),E('p','',MARTINI.blurb),E('p','m-pow',MARTINI.tagline)),E('div','m-links',waLink,tel,mail,E('address','',MARTINI.address)),social),E('p','m-copy','© '+new Date().getFullYear()+' '+MARTINI.name+' Shpk')));
 const fab=E('button','m-fab',svg(ICON.list),E('span','','Lista ime · '),E('b','','0'));fab.type='button';
 const sheet=E('dialog','m-sheet'),drawer=E('dialog','m-drawer');sheet.setAttribute('aria-label','Detajet e produktit');drawer.setAttribute('aria-label','Lista ime');
 root.append(top,hero,find,bar,host,empty,foot,fab,sheet,drawer);

 /* ---------- rendering ---------- */
 const seen=!reduceMotion()&&'IntersectionObserver' in window?new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('in');seen.unobserve(entry.target)}},{rootMargin:'0px 0px -5% 0px'}):null;
 const reveal=cards=>{if(!seen)return;cards.forEach((card,i)=>{card.classList.add('rise');card.style.animationDelay=(i%4)*70+'ms';seen.observe(card)})};
 function render(){
  shown=searchProducts(products,{query,category});
  const sections=!category&&!query.trim()?groupByCategory(shown,names):(shown.length?[['',shown]]:[]);
  host.replaceChildren();let index=0;
  for(const [name,items] of sections){
   const block=E('section','m-block'),grid=E('div','m-grid');block.dataset.cat=name;   // the sidebar finds the section by this
   if(name)block.append(E('div','m-head',E('i','m-dia'),E('h2','',name),E('span','m-n',String(items.length))));
   for(const product of items)grid.append(createMartiniCard(product,{index:index++,selection:selectionOf(product),saved:list.includes(product.id),onOpen:item=>openSheet(item,shown),onSave:toggleSave}));
   block.append(grid);host.append(block);
  }
  count.textContent=shown.length+(shown.length===1?' produkt':' produkte');clear.hidden=!query;
  host.hidden=!shown.length;empty.hidden=!!shown.length;
  if(!shown.length){
   const reset=E('button','m-btn mint','Pastro kërkimin'),ask=external(E('a','m-btn ghost','Pyetni në WhatsApp'));reset.type='button';ask.href=generalURL();
   reset.onclick=()=>{input.value=query='';category='';paintChips();refresh();input.focus()};   // focus moves on, because this button is hidden along with the empty state
   empty.replaceChildren(E('h3','','Nuk u gjet asnjë produkt.'),E('p','','Provoni një emër tjetër ose shfaqni të gjitha kategoritë.'),reset,ask);
  }
  if(firstPaint){firstPaint=false;reveal([...host.querySelectorAll('.m-card'),...spot.children])}   // rise-in on the first paint only, so typing and chips do not blink
 }
 // After a change the visitor made, bring the start of the results into view below the sticky bars.
 const bars=()=>top.offsetHeight+bar.offsetHeight;
 function refresh(){render();if(host.getBoundingClientRect().top<bars())host.scrollIntoView({block:'start',behavior:'instant'})}
 input.oninput=()=>{query=input.value;refresh();trackSearch(query)};
 input.onkeydown=event=>{if(event.key==='Escape'&&input.value){input.value=query='';refresh()}};
 clear.onclick=()=>{input.value=query='';refresh();input.focus()};

 function sync(){
  for(const heart of root.querySelectorAll('[data-save]'))heart.setAttribute('aria-pressed',String(list.includes(heart.dataset.save)));
  listBtn.lastChild.textContent=fab.querySelector('b').textContent=String(list.length);
  listBtn.setAttribute('aria-label','Lista ime, '+list.length+(list.length===1?' produkt':' produkte'));
  sidebar.sync();
  fab.classList.toggle('on',list.length>0&&!sheet.open&&!drawer.open);
  const saveBtn=sheet.querySelector('.m-save');
  if(saveBtn){const on=list.includes(sheetList[sheetIndex]?.id);saveBtn.setAttribute('aria-pressed',String(on));saveBtn.lastChild.textContent=on?'E ruajtur':'Ruaj në listë'}
 }
 // Phones: the ☰ button opens the sidebar (Lista ime, then the categories). A category row clears any filter and search, so its section is on the page, then scrolls there.
 const sidebar=createSidebar({design:'martini',host:root,logo,labels:labelsOf(catalog),
  categories:()=>names.map(name=>({name,count:products.filter(product=>product.category===name).length})),
  saved:{items:()=>list.map(id=>byId.get(id)).filter(Boolean).map(product=>({product,selection:selectionOf(product)})),toggle:toggleSave,clear:()=>{list=[];persist();sync()},persist,listHref:items=>listURL(items)},
  jump:name=>{
   if(category||query){input.value=query='';category='';paintChips();render()}
   scrollToBlock(jumpTarget(host,name),bars());
  }});
 top.querySelector('.m-tools').append(sidebar.button);
 listBtn.onclick=fab.onclick=()=>isPhone()?sidebar.open(true):openDrawer();   // on a phone the list is in the sidebar

 // The sticky header + chip bar height, so anchors and scrollIntoView land below them.
 const setStack=()=>document.documentElement.style.setProperty('--stack',bars()+'px');
 setStack();addEventListener('resize',setStack);if('ResizeObserver' in window){const watcher=new ResizeObserver(setStack);watcher.observe(bar);watcher.observe(top)}

 /* ---------- dialogs: product sheet and the list drawer ---------- */
 const openers=new Map();
 const open=dialog=>{openers.set(dialog,document.activeElement);dialog.showModal();sync()};   // the window is visible as soon as it is open (the slide-in is a CSS animation only)
 const close=dialog=>{if(dialog.open)dialog.close()};   // at once: no waiting for an exit animation
 for(const dialog of [sheet,drawer]){
  dialog.addEventListener('cancel',event=>{event.preventDefault();close(dialog)});
  dialog.addEventListener('click',event=>{if(event.target===dialog)close(dialog)});
  dialog.addEventListener('close',()=>{sync();const from=openers.get(dialog);openers.delete(dialog);if(from?.isConnected)from.focus({preventScroll:true})});   // focus goes back to what opened it
 }
 const choice=(product,values,selection,key,label,onChange)=>{
  const box=E('div','m-opt',E('span','m-opt-label',label)),row=E('div','m-opt-row');box.dataset.prop=key;row.setAttribute('role','radiogroup');row.setAttribute('aria-label',label);
  for(const value of values){const chip=E('button','m-opt-chip',value);chip.type='button';chip.dataset.val=value;chip.setAttribute('role','radio');chip.setAttribute('aria-checked',String(value===selectedOf(selection,key)));
   chip.onclick=()=>{pickOption(selection,key,value,product);persist();onChange?.()};row.append(chip)}   // onChange redraws the rows (selected chip, values the rules offer)
  // radio-group keys: arrows move the choice inside the group, and must not step to another product
  row.addEventListener('keydown',event=>{
   const forward=event.key==='ArrowRight'||event.key==='ArrowDown',back=event.key==='ArrowLeft'||event.key==='ArrowUp';
   if(!forward&&!back)return;
   const chips=[...row.children].filter(chip=>!chip.hidden),at=chips.indexOf(document.activeElement);if(at<0)return;
   event.preventDefault();event.stopPropagation();
   const next=chips[(at+(forward?1:-1)+chips.length)%chips.length];next.focus();next.click();
  });
  box.append(row);return box;
 };
 let sheetList=products,sheetIndex=0;
 function openSheet(product,from=shown){sheetList=from.length?from:products;sheetIndex=Math.max(0,sheetList.indexOf(product));renderSheet();if(!sheet.open)open(sheet)}
 const step=delta=>{sheetIndex=(sheetIndex+delta+sheetList.length)%sheetList.length;renderSheet();(sheet.querySelector('.m-nav.'+(delta<0?'l':'r'))||sheet.querySelector('.m-x')).focus()};
 function renderSheet(){
  const product=sheetList[sheetIndex],selection=selectionOf(product);productEvent('view_item',product,selection);
  const variants=(product.variants||[]).map(cleanSize),colors=product.colors||[],custom=propertiesOf(product).filter(item=>item.key.startsWith('p:'));
  const readText=()=>{   // the description (an option can have its own) split into spec lines and text
   const {rows,text}=splitDescription(descriptionFor(product,selection)),specs=[...rows];
   if(variants.length===1&&!rows.some(([label])=>label==='Përmasa'))specs.push(['Përmasa',variants[0]]);
   if(colors.length===1&&!rows.some(([label])=>label==='Ngjyra'))specs.push(['Ngjyra',colors[0]]);
   for(const item of custom)if(item.values.length===1&&!rows.some(([label])=>label===item.name))specs.push([item.name,item.values[0]]);   // a custom property with one value is a spec line, like a single size or colour
   return {text,specs};
  };
  const first=readText();
  const photo=E('div','m-sh-ph'),closeBtn=E('button','m-x','×');closeBtn.type='button';closeBtn.setAttribute('aria-label','Mbyll');closeBtn.onclick=()=>close(sheet);
  let shown=photoOf(product,selection),image=null;   // the photo of the selected option, else the main photo (properties.js)
  if(shown){image=new Image();image.alt=product.name;image.src=imageURL(shown);image.onerror=()=>{if(shown!==product.image){shown=product.image;image.src=imageURL(shown)}};photo.append(image)}else{photo.classList.add('empty');photo.dataset.initial=(product.category||product.name||'?')[0]}   // an option photo that cannot load shows the main photo
  const showPhoto=()=>{const next=photoOf(product,selection);if(image&&next&&next!==shown){shown=next;image.src=imageURL(next)}strip?.sync(next)};preloadPhotos(product);
  photo.append(closeBtn);
  const strip=image?thumbStrip(product,path=>{shown=path;image.src=imageURL(path)}):null;if(strip){photo.classList.add('has-thumbs');photo.append(strip)}   // the extra photos of the product
  const prices=priceSync(product,selection,{prefix:'m-price',badgeClass:'m-sale',placePrice:row=>anchor.after(row),placeBadge:badge=>photo.append(badge)});if(prices.badge)photo.append(prices.badge);
  if(sheetList.length>1){
   for(const [delta,label,path] of [[-1,'Para','<path d="m14 6-6 6 6 6"/>'],[1,'Pas','<path d="m10 6 6 6-6 6"/>']]){const button=E('button','m-nav '+(delta<0?'l':'r'),svg(path));button.type='button';button.setAttribute('aria-label',label);button.onclick=event=>{event.stopPropagation();step(delta)};photo.append(button)}
   photo.append(E('span','m-pos',(sheetIndex+1)+' / '+sheetList.length));
  }
  let x0=0,y0=0;
  photo.addEventListener('touchstart',event=>{x0=event.touches[0].clientX;y0=event.touches[0].clientY},{passive:true});
  photo.addEventListener('touchend',event=>{const dx=event.changedTouches[0].clientX-x0,dy=event.changedTouches[0].clientY-y0;if(sheetList.length>1&&Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)step(dx<0?1:-1)});
  const name=E('h2','m-sh-name',product.name);name.id='m-sh-name';
  const body=E('div','m-sh-body',E('p','m-cat',product.category),name);
  const note=noteOf(product);if(note&&!first.specs.some(([,value])=>value===note))body.append(E('p','m-sh-note',note));
  const code=codeLine(product,selection,'m-sh-code');if(code.line)body.append(code.line);
  const anchor=body.lastElementChild;   // the price row goes right after the note (or the title)
  if(prices.row)body.append(prices.row);
  const textNodes=({specs,text})=>{const nodes=[];if(specs.length){const dl=E('dl','m-specs');for(const [label,value] of specs)dl.append(E('div','',E('dt','',label),E('dd','',value)));nodes.push(dl)}if(text)nodes.push(E('p','m-desc',text));return nodes};
  const textHost=hasRuleText(product)?E('div','m-info'):body;if(textHost!==body)body.append(textHost);textHost.append(...textNodes(first));   // redrawn when an option has its own description
  const order=E('a','m-btn mint',svg(ICON.chat),E('span','','Porosit në WhatsApp'));order.target='_blank';order.rel='noopener';const sold=isSoldOut(product);if(!sold)trackLink(order,'whatsapp_order',()=>({items:[orderItemOf(product,selection)]}));
  const update=()=>{if(sold)return;order.href=orderURL(product,selection);order.setAttribute('aria-label','Porosit '+orderLine(product,selection)+' në WhatsApp')};update();
  const changed=()=>{update();code.sync();showPhoto();prices.refresh();syncOptions(body,product,selection);if(textHost!==body)textHost.replaceChildren(...textNodes(readText()))};
  for(const item of propertiesOf(product))if(item.values.length>1)body.append(choice(product,item.values,selection,item.key,item.name,changed));   // in the owner's order (sizes, colours, custom by default)
  syncOptions(body,product,selection);
  const save=E('button','m-btn ghost m-save',svg(ICON.heart),E('span','','Ruaj në listë'));save.type='button';save.onclick=()=>toggleSave(product);
  body.append(...(sold?[]:[qtyStepper(selection,()=>{update();persist()},'m-qty')]),E('div','m-acts',order,...(sold?[]:[save])));
  if(sold){lockOrder(order);photo.classList.add('is-soldout')}
  sheet.setAttribute('aria-labelledby','m-sh-name');sheet.removeAttribute('aria-label');
  sheet.replaceChildren(E('div','m-sheet-in',photo,body));sync();
 }
 addEventListener('keydown',event=>{if(!sheet.open||sheetList.length<2)return;if(event.key==='ArrowRight')step(1);else if(event.key==='ArrowLeft')step(-1)});

 function openDrawer(){renderDrawer();open(drawer)}
 function renderDrawer(){
  const items=list.map(id=>byId.get(id)).filter(Boolean);
  const closeBtn=E('button','m-x','×');closeBtn.type='button';closeBtn.setAttribute('aria-label','Mbyll');closeBtn.onclick=()=>close(drawer);
  const rows=E('div','m-dl');
  const send=E('a','m-btn mint',svg(ICON.chat),E('span','','Dërgo listën në WhatsApp'));send.target='_blank';send.rel='noopener';trackLink(send,'whatsapp_list',()=>items.length?{item_count:items.length,items:items.map(product=>orderItemOf(product,selectionOf(product)))}:null);
  const refreshSend=()=>{send.href=items.length?listURL(items.map(product=>({product,selection:selectionOf(product)}))):'#';send.setAttribute('aria-disabled',String(!items.length))};
  send.onclick=event=>{if(!items.length)event.preventDefault()};
  for(const product of items){
   const selection=selectionOf(product),thumb=E('span','m-item-img'),info=E('div','',E('strong','',product.name)),variants=(product.variants||[]).map(cleanSize),colors=product.colors||[];
   const thumbSource=photoOf(product,selection);let thumbImg=null;if(thumbSource){thumbImg=new Image();thumbImg.alt='';thumbImg.src=imageURL(thumbSource);thumb.append(thumbImg)}
   const pick=(values,key,label)=>{const select=element('select');select.dataset.prop=key;select.setAttribute('aria-label',label+' për '+product.name);for(const value of values)select.append(new Option(value,value));select.value=selectedOf(selection,key);select.onchange=()=>{pickOption(selection,key,select.value,product);const next=photoOf(product,selection);if(thumbImg&&next)thumbImg.src=imageURL(next);syncOptions(info,product,selection);persist();refreshSend()};return select};
   const pickers=propertiesOf(product).filter(item=>item.values.length>1);
   if(pickers.length){const controls=E('div','m-sel');for(const item of pickers)controls.append(pick(item.values,item.key,item.name));info.append(controls);syncOptions(controls,product,selection)}
   else info.append(E('span','m-sub',[noteOf(product),selection.variant,selection.color,...orderParts(product,selection)].filter(Boolean).join(' · ')||product.category));
   info.append(qtyStepper(selection,()=>{persist();refreshSend()},'m-qty'));
   const remove=E('button','m-rm','×');remove.type='button';remove.setAttribute('aria-label','Hiq '+product.name);
   remove.onclick=()=>{toggleSave(product);renderDrawer();(drawer.querySelector('.m-rm')||drawer.querySelector('.m-x')).focus()};
   rows.append(E('div','m-item',thumb,info,remove));
  }
  if(!items.length)rows.append(E('p','m-empty-list','Lista është bosh. Shtypni ♡ te produktet që ju pëlqejnë, pastaj dërgojini të gjitha me një prekje.'));
  const wipe=E('button','m-link','Pastro listën');wipe.type='button';wipe.onclick=()=>{list=[];persist();sync();renderDrawer();drawer.querySelector('.m-x').focus()};
  refreshSend();
  drawer.replaceChildren(E('div','m-dw',E('div','m-dh',E('h2','','Lista ime'),closeBtn),rows,E('div','m-df',send,items.length?wipe:E('span'))));
 }

 const linked=products.find(product=>product.id===linkedProductId());   // a shared product link (?p=<id>) opens that product once the loading screen is gone
 {const choice=linked&&linkedChoice();if(choice)selections.set(linked.id,restoreSelection(linked,choice))}   // the options the customer picked are selected again (?v=&c=&x.Name=)
 paintChips();render();sync();
 if(linked)RekaLoader.whenHidden(()=>openSheet(linked,products));
 // A share link (?l=<code>) scrolls to its products and rings them once the loading screen is gone (not when ?p= already opens a popup). Looked up in the catalogue only: the hero repeats some products.
 const marked=linked?[]:markedProducts(catalog,products);
 if(marked.length)RekaLoader.whenHidden(()=>playLink(marked.map(product=>host.querySelector('[data-id="'+CSS.escape(product.id)+'"]')).filter(Boolean),{offset:bars}));
 await Promise.race([Promise.all([...root.querySelectorAll('.m-grid img')].slice(0,4).map(image=>image.decode().catch(()=>{}))),new Promise(done=>setTimeout(done,2500))]);
}
