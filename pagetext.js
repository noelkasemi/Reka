// Every piece of text on a catalogue page, per design (Klasik, Galeri, Martini): the CMS ("Texts, fonts and colours" in the Design tab) can reword it and give it its own font, size,
// size on phones and colour. Stored as catalog.textSlots = {slot: {text?, font?, size?, phone?, color?}}; the gift-box colours as catalog.box = {color?, ribbon?}.
// One table (SLOTS) says which element each slot is in each design. To make a new text editable, add a line here.
// Pure except applyPageText / describeSlots (they take a document): the CMS server validates with slotsProblem / boxProblem, the pages and the CMS preview use the rest.
import {fontByName,fontsHrefOf} from './fonts.js';

const DESIGNS=['classic','gallery','martini'];
// [slot, label, group, flags, Klasik selector, Galeri selector, Martini selector]. Flags: t = the wording can be changed, l = one line per item (a list of elements), p = it is a placeholder,
// u = the colour is not applied to the selected item (the selected category button has its own background, so the owner's colour could not read on it).
// An empty selector means that design does not have this text. A selector may list several elements: they share one style (and, without flag l, one wording).
const LIST=[
 ['wa','WhatsApp button (top bar)','Top bar','t','.wa-pill','.g-top .g-wa span','.m-top .m-wa .lbl'],
 ['list','My list button (top bar)','Top bar','t','','.g-top .g-pill span:not(.g-ico)','.m-top .m-list-btn .lbl'],
 ['eyebrow','Small line above the title','Top of the page','t','','.g-hero .g-eyebrow','.m-hero .m-eyebrow'],
 ['title','Page title','Top of the page','','.spot h1','.g-title','.m-title'],
 ['intro','Sentence under the title','Top of the page','','.spot-intro','.g-intro','.m-intro'],
 ['btn1','Main button','Top of the page','t','','.g-hero .g-btn.primary','.m-cta'],
 ['btn2','Second button','Top of the page','t','','.g-hero .g-btn.ghost',''],
 ['stamps','Three small badges','Top of the page','tl','','','.m-stamps li'],
 ['stat-n','Numbers (clients, products, year)','Top of the page','tl','','','.m-stat b'],
 ['stat-l','Names of the numbers','Top of the page','tl','','','.m-stat span'],
 ['featured-label','Label above the featured products','Featured products','t','.spot .eyebrow','','.m-spot-wrap .m-eyebrow'],
 ['featured-name','Featured product names','Featured products','','.spot-name','.g-stage-cap strong',''],
 ['featured-cta','“See more” link','Featured products','t','.spot-cta','.g-stage-go',''],
 ['section-title','Products heading','Search and categories','t','','.g-h2','.m-h2'],
 ['search','Search box text','Search and categories','tp','input[type=search]','.g-search input','.m-search input'],
 ['count','“48 products” counter','Search and categories','','.search>span','.g-count','.m-count'],
 ['all','“All” category button','Search and categories','t','.filters>button:first-child','.g-chips-row .g-chip:first-child','.m-chips .m-chip:first-child'],
 ['chips','Category buttons','Search and categories','u','.filters>button','.g-chip','.m-chip'],
 ['heading','Category headings','Search and categories','','.cat-head h2','.g-head h2','.m-head h2'],
 ['card-category','Category on the box','Product boxes','','','.g-meta small','.m-card .m-cat'],
 ['card-name','Product name on the box','Product boxes','','.card h3','.g-meta h3','.m-card .m-nm'],
 ['card-note','Note under the name','Product boxes','','.card .card-note','.g-sub','.m-card .m-pk'],
 ['card-price','Price on the box','Product boxes','',':is(.card,.g-card,.m-card) [class*=price]',':is(.card,.g-card,.m-card) [class*=price]',':is(.card,.g-card,.m-card) [class*=price]'],
 ['card-option','Size buttons on the box','Product boxes','','.card .chip','',''],
 ['card-order','Order button on the box','Product boxes','t','.card a.order span','',''],
 ['popup-category','Category','Product window','','.sheet .sheet-cat','.g-sheet small','.m-sheet .m-cat'],
 ['popup-name','Product name','Product window','','.sheet h2','.g-sheet h2','.m-sheet .m-sh-name'],
 ['popup-desc','Description','Product window','','.sheet .sheet-body>p:not([class])','.g-desc','.m-desc'],
 ['popup-note','Note','Product window','','.sheet-note','.g-note','.m-sh-note'],
 ['popup-code','Product code','Product window','','.sheet-code','.g-code','.m-sh-code'],
 ['popup-label','Option titles (Size, Colour)','Product window','','.sheet .opt-label','.g-opt-label','.m-opt-label'],
 ['popup-option','Option buttons','Product window','','.sheet .chip','.g-opt-chip','.m-opt-chip'],
 ['popup-order','Order button','Product window','t','.sheet a.order span','.g-actions a span','.m-acts a span'],
 ['popup-save','Save to my list button','Product window','t','','.g-actions button span','.m-acts button span'],
 ['drawer-title','My list heading','My list','t','','.g-dh h2','.m-dh h2'],
 ['drawer-send','Send list button','My list','t','','.g-df a span','.m-df a span'],
 ['drawer-clear','Clear list button','My list','t','','.g-link','.m-link'],
 ['drawer-empty','Empty list message','My list','t','','.g-empty-list','.m-empty-list'],
 ['empty','No products found message','Search and categories','t','main>div>h3','.g-empty h3','.m-empty h3'],
 ['foot-text','Sentence in the footer','Footer','t','.foot>div:first-child p','.g-foot-in p:not(.g-copy-line)','.m-foot-in>div:first-child p:not(.m-pow)'],
 ['foot-tag','Slogan in the footer','Footer','t','','','.m-pow'],
 ['foot-links','Links in the footer','Footer','','footer .contacts a, footer .contacts small','.g-foot a, .g-foot small','.m-links a, .m-social a'],
 ['foot-copy','Copyright line','Footer','t','footer .copy','.g-copy-line','.m-copy']
];
export const SLOTS=Object.freeze(LIST.map(([key,label,group,flags,...sel])=>Object.freeze({key,label,group,text:flags.includes('t'),list:flags.includes('l'),unpressed:flags.includes('u'),attr:flags.includes('p')?'placeholder':'',sel:Object.freeze(Object.fromEntries(DESIGNS.map((design,i)=>[design,sel[i]||''])))})));
// What the texts say before any change, for the ones that are not on the page until a window or the list is opened (the CMS shows them as hints).
const DEFAULTS={'popup-order':'Porosit në WhatsApp','popup-save':'Ruaj në listë','drawer-title':'Lista ime','drawer-send':'Dërgo listën në WhatsApp','drawer-clear':'Pastro listën','drawer-empty':'Lista është bosh. Shtypni ♡ te produktet që ju pëlqejnë.','empty':'Nuk u gjet asnjë produkt.'};
const BY=new Map(SLOTS.map(slot=>[slot.key,slot]));
export const slotsFor=design=>SLOTS.filter(slot=>slot.sel[design]);

const HEX=/^#[0-9a-f]{6}$/i,PARTS=['text','font','size','phone','color','dark'];
const sizeOk=value=>Number.isInteger(value)&&value>=8&&value<=120;
// What a catalogue really stores: only known slots and valid values, empty ones left out.
export function slotsOf(value){
 const out={};
 if(!value||typeof value!=='object'||Array.isArray(value))return out;
 for(const [key,part] of Object.entries(value)){
  const slot=BY.get(key);if(!slot||!part||typeof part!=='object')continue;
  const entry={};
  if(slot.text&&typeof part.text==='string'&&part.text.trim())entry.text=part.text.trim();
  if(fontByName(part.font))entry.font=part.font;
  if(sizeOk(part.size))entry.size=part.size;
  if(sizeOk(part.phone))entry.phone=part.phone;
  if(HEX.test(part.color))entry.color=part.color.toLowerCase();
  if(HEX.test(part.dark))entry.dark=part.dark.toLowerCase();
  if(Object.keys(entry).length)out[key]=entry;
 }
 return out;
}
// The server rule: '' when fine, otherwise the message to show.
export function slotsProblem(value){
 if(value===undefined)return '';
 if(!value||typeof value!=='object'||Array.isArray(value))return 'The text settings are not valid.';
 for(const [key,part] of Object.entries(value)){
  const slot=BY.get(key);
  if(!slot||!part||typeof part!=='object'||Array.isArray(part)||Object.keys(part).some(name=>!PARTS.includes(name)))return 'The text settings are not valid.';
  if(part.text!==undefined&&(!slot.text||typeof part.text!=='string'||part.text.length>600))return 'The text settings are not valid.';
  if(part.font!==undefined&&part.font!==''&&!fontByName(part.font))return 'The text settings are not valid.';
  for(const name of ['size','phone'])if(part[name]!==undefined&&part[name]!==null&&!sizeOk(part[name]))return 'Text sizes must be whole numbers from 8 to 120.';
  if(['color','dark'].some(name=>part[name]!==undefined&&part[name]!==''&&!HEX.test(part[name])))return 'The text settings are not valid.';
 }
 return '';
}
// The gift boxes of the Christmas theme: box colour and ribbon colour, each optional.
export const boxOf=value=>Object.fromEntries(['color','ribbon'].filter(key=>HEX.test(value?.[key])).map(key=>[key,value[key].toLowerCase()]));
export const boxProblem=value=>value===undefined||(value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).every(key=>(key==='color'||key==='ribbon')&&(value[key]===''||HEX.test(value[key]))))?'':'The box colours are not valid.';

// A colour is the owner's choice for the look the page starts in (the design sets data-base on <html>, see mode.js lookFor): in the other look the page keeps its own
// generated colours, which are checked for contrast, so a colour picked on the light page can never turn dark text on the dark page (or the other way round).
const BASE_LOOK='html:is(:not([data-base]),[data-base=light]:not([data-look=dark]),[data-base=dark][data-look=dark]) ';
// The stylesheet text for one design: font, size, size on phones, colour.
export function slotCSS(design,raw){
 let css='';
 for(const [key,part] of Object.entries(slotsOf(raw))){
  const slot=BY.get(key),selector=slot.sel[design];if(!selector)continue;
  const declarations=[part.font&&'font-family:'+fontByName(part.font).stack,part.size&&'font-size:'+part.size+'px'].filter(Boolean).map(rule=>rule+'!important').join(';');
  if(declarations)css+=selector+'{'+declarations+'}\n';
  if(part.color)css+=BASE_LOOK+':is('+selector+')'+(slot.unpressed?':not([aria-pressed=true])':'')+'{color:'+part.color+'!important}\n';
  if(part.dark)css+='html[data-base=light][data-look=dark] :is('+selector+')'+(slot.unpressed?':not([aria-pressed=true])':'')+'{color:'+part.dark+'!important}\n';   // picked for the dark look of a light page
  if(part.phone)css+='@media(max-width:640px){'+selector+'{font-size:'+part.phone+'px!important}}\n';
 }
 return css;
}

const firstText=element=>[...element.childNodes].find(node=>node.nodeType===3&&node.nodeValue.trim());
const find=(doc,selector)=>{try{return [...doc.querySelectorAll(selector)]}catch{return []}};
function setText(element,text){
 const node=firstText(element);if(!node)return;
 const old=node.nodeValue.trim();if(old===text)return;
 element.dataset.ptOrig??=old;node.nodeValue=node.nodeValue.replace(old,()=>text);
}
function strings(doc,design,slots){
 for(const [key,part] of Object.entries(slots)){
  if(key==='stat-n')continue;   // createMartiniStats uses these lines as targets. Reapplying them would overwrite the count.
  const slot=BY.get(key);if(!part.text||!slot.sel[design])continue;
  const lines=slot.list?part.text.split('\n'):[part.text];
  find(doc,slot.sel[design]).forEach((element,index)=>{
   const text=(slot.list?lines[index]:lines[0])?.trim();if(!text)return;
   if(slot.attr){if(element.getAttribute(slot.attr)!==text){element.dataset.ptOrig??=element.getAttribute(slot.attr)||'';element.setAttribute(slot.attr,text);element.setAttribute('aria-label',text)}}
   else setText(element,text);
  });
 }
}
// Puts the catalogue's text settings on a page: the style now, the wording now and again whenever the page draws something new (search, filters, a window opening).
export function applyPageText(doc,design,raw){
 const slots=slotsOf(raw);
 if(!Object.keys(slots).length)return;
 let style=doc.getElementById('pt-style');
 if(!style){style=doc.createElement('style');style.id='pt-style';doc.head.append(style)}
 style.textContent=slotCSS(design,slots);
 const href=fontsHrefOf(Object.values(slots).map(part=>part.font));
 if(href&&!doc.querySelector('link[data-pt]')){const link=doc.createElement('link');link.rel='stylesheet';link.href=href;link.dataset.pt='';doc.head.append(link)}
 if(!Object.values(slots).some(part=>part.text))return;
 const run=()=>strings(doc,design,slots);
 run();
 let queued=false;
 new MutationObserver(()=>{if(queued)return;queued=true;(doc.defaultView||window).requestAnimationFrame(()=>{queued=false;run()})}).observe(doc.body,{childList:true,subtree:true});
}
// For the CMS: what each slot of the design looks like on a page right now (its own wording before any change, and its size).
export function describeSlots(doc,design){
 const out={};
 for(const slot of slotsFor(design)){
  const elements=find(doc,slot.sel[design]);if(!elements.length){out[slot.key]={text:DEFAULTS[slot.key]||'',size:0,count:0};continue}
  const text=slot.attr?elements.map(element=>element.dataset.ptOrig??element.getAttribute(slot.attr)??'')[0]:[...new Set(elements.map(element=>element.dataset.ptOrig??firstText(element)?.nodeValue.trim()??''))].filter(Boolean).join(slot.list?'\n':' / ');
  const computed=doc.defaultView.getComputedStyle(elements[0]),rgb=String(computed.color).match(/^rgb\((\d+), (\d+), (\d+)\)$/);
  out[slot.key]={text,size:Math.round(parseFloat(computed.fontSize))||0,count:elements.length,...(rgb?{color:'#'+rgb.slice(1).map(v=>Number(v).toString(16).padStart(2,'0')).join('')}:{})};
 }
 return out;
}
