// Product card shared by the public catalog and the CMS preview, so what you see in the CMS is what customers get.
import {element,imageURL} from './theme.js';
import {BRANDS,waHref as brandWaHref,orderURL as brandOrderURL,pageLink} from './brand.js';
import {priceOf,formatPrice} from './price.js';
import {customCardVars} from './customcard.js';
import {quantityOn,MAX_QTY,cleanQty,qtyOf,qtyText,cleanSize,initialSelection,propertiesOf,selectedOf,pickOption,photoOf,photoPaths,orderParts,allCodes,codeFor,orderVars,choiceParams,hasPopupChoices,priceFor,hasOptionPrices,cardKey,visibleValues,imagesOf,isSoldOut} from './properties.js';
import {itemOf,orderItemOf,trackLink} from './track.js';
export {cleanSize,initialSelection};   // the size/selection rules live in properties.js (shared with the server and the CMS)

export const PHONE=BRANDS.reka.phone;
const GENERIC_NOTE=/^sipas katalogut$/i;
export const HEART_ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.5 8 3.4 4.8 6.6 4.8c2 0 3.6 1.1 5.4 3.2 1.8-2.1 3.4-3.2 5.4-3.2 3.2 0 5.1 3.2 3.9 6.5-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg>';   // the heart of the saved list (Klasik card and popup; sidebar.js)
const ORDER_ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.1 10.1a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 1.9-1.4L20.5 8H7M10 20a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm9 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z"/></svg>';

// Category order on the page: the catalogue's own list first (skipping categories with no visible product), then the rest in product order.
export const categoryNames=(catalog,products)=>{const present=new Set(products.map(product=>product.category)),listed=[...new Set((catalog?.categories||[]).filter(name=>present.has(name)))];return [...listed,...[...present].filter(name=>!listed.includes(name))]};
export const noteOf=product=>GENERIC_NOTE.test(product.note||'')?'':(product.note||'');
// The business is Reka unless a profile is passed (brand.js has the profiles).
export const waHref=(text,profile=BRANDS.reka)=>brandWaHref(profile,text);
export const cardStyleName=style=>({slate:'slate',ornate:'ornate',classic:'classic',custom:'custom',standard:'slate',compact:'slate',poster:'slate',minimal:'classic'})[style]||'slate';
// With a selection: the code of the chosen options (properties.js codeFor).
export const codeOf=(product,selection)=>{const code=selection?codeFor(product,selection):product.code;return code?'Kodi: '+code:''};
// The code line of a product window: it follows the selected options, because a size can have a code of its own. line is null when the product has no code at all.
export function codeLine(product,selection,className){
 const line=allCodes(product).length?element('p','',className):null;
 const sync=()=>{if(line){const text=codeFor(product,selection);line.textContent=text?'Kodi: '+text:'';line.hidden=!text}};
 sync();return {line,sync};
}
export const orderDetail=(product,selection)=>[product.name,codeOf(product,selection),noteOf(product),selection.variant,selection.color,...orderParts(product,selection)].filter(Boolean).join(' · ');
// The quantity counter (− 1 +) of a popup or a list row. prefix = the design's own class (qty, g-qty, m-qty) so each design styles it.
// Typing is used as it comes and tidied (whole number, 1 to 999) when the field is left; every change calls onChange.
export function qtyStepper(selection,onChange,prefix='qty'){
 if(!quantityOn)return '';   // every caller only appends the result
 const row=element('div','',prefix),box=element('div','',prefix+'-box'),minus=element('button','−',prefix+'-btn'),plus=element('button','+',prefix+'-btn'),input=element('input','',prefix+'-in');
 minus.type=plus.type='button';minus.setAttribute('aria-label','Pakëso sasinë');plus.setAttribute('aria-label','Shto sasinë');
 input.type='text';input.inputMode='numeric';input.autocomplete='off';input.setAttribute('aria-label','Sasia');
 const limits=()=>{minus.disabled=qtyOf(selection)<=1;plus.disabled=qtyOf(selection)>=MAX_QTY},paint=()=>{input.value=String(qtyOf(selection));limits()};
 const set=value=>{selection.qty=cleanQty(value);paint();onChange?.()};
 minus.onclick=()=>set(qtyOf(selection)-1);plus.onclick=()=>set(qtyOf(selection)+1);
 input.oninput=()=>{if(/^\d{1,3}$/.test(input.value.trim())){selection.qty=cleanQty(input.value);limits();onChange?.()}};
 input.onchange=()=>set(input.value);
 box.append(minus,input,plus);row.append(element('span','Sasia',prefix+'-label'),box);paint();return row;
}
// One line of the saved list's message: the order detail, then "Sasia: N" when more than one.
export const listLine=(product,selection)=>[orderDetail(product,selection),qtyText(selection)].filter(Boolean).join(' · ');
// Out of stock: the badge on the photo, and the order button turned into a grey one that does nothing (no link, no click, out of the tab order).
export const SOLD_OUT_TEXT='Nuk ka në stok';
// The red label of a Galeri / Martini box (those boxes have no order button): same words and colour as the locked order button.
export const soldOutLabel=cls=>element('span',SOLD_OUT_TEXT,cls);
// The order button of a product that is out of stock becomes a red "Nuk ka në stok" that does nothing. Plain text (no <span>), so the owner's order wording (pagetext.js) never replaces it.
export function lockOrder(button){
 button.removeAttribute('href');button.removeAttribute('target');button.removeAttribute('rel');button.removeAttribute('aria-label');
 button.replaceChildren(SOLD_OUT_TEXT);
 button.setAttribute('role','link');button.setAttribute('aria-disabled','true');button.tabIndex=-1;
 button.classList.add('is-soldout');button.onclick=event=>event.preventDefault();
 return button;
}
export const orderURL=(product,selection,profile=BRANDS.reka)=>brandOrderURL(profile,orderDetail(product,selection),pageLink(product,choiceParams(product,selection)),orderVars(product,selection,{note:noteOf(product)}));

// Discounts. The price row of a card or popup: the price alone, or the old price struck through next to the discounted one.
// "prefix" is the design's class prefix (price, g-price, m-price); the percent badge is separate (saleBadge) because it sits on the photo.
// With a selection the price of the selected option is shown (properties.js priceFor); without one, the product's own price, as always.
export function priceBlock(product,prefix='price',selection){
 const info=selection?priceFor(product,selection):priceOf(product);if(!info)return null;
 const row=element('span','',prefix),hidden=text=>element('span',text,prefix+'-vh');
 if(info.sale===null){row.append(element('b',formatPrice(info.price),prefix+'-now'));return row}
 row.append(hidden('Çmimi i mëparshëm: '),element('s',formatPrice(info.price),prefix+'-old'),' ',hidden('Çmimi me zbritje: '),element('b',formatPrice(info.sale),prefix+'-now'));
 return row;
}
// "-15%" (rounded up, see price.js), or null when the product has no discount.
export function saleBadge(product,cls='sale-badge',selection){
 const info=selection?priceFor(product,selection):priceOf(product);if(!info||info.sale===null)return null;
 const badge=element('span','-'+info.percent+'%',cls);badge.setAttribute('aria-label','Zbritje '+info.percent+'%');return badge;
}

// Keeps the price row and the discount badge of a product in step with the selection. Returns {row, badge, refresh}: the row and the badge for the current selection
// (null when there is none; the caller puts them where they always were), and refresh(), which redraws them in place after the selection changed (placePrice(row) and
// placeBadge(badge) insert one that did not exist before). A product without option prices never changes, so refresh does nothing for it.
export function priceSync(product,selection,{prefix='price',badgeClass='sale-badge',placePrice,placeBadge}){
 const make=()=>[priceBlock(product,prefix,selection),saleBadge(product,badgeClass,selection)],dynamic=hasOptionPrices(product),state={};
 [state.row,state.badge]=make();
 state.refresh=()=>{
  if(!dynamic)return;
  const [row,badge]=make();
  if(state.row&&row)state.row.replaceWith(row);else if(state.row)state.row.remove();else if(row)placePrice(row);
  if(state.badge&&badge)state.badge.replaceWith(badge);else if(state.badge)state.badge.remove();else if(badge)placeBadge(badge);
  state.row=row;state.badge=badge;
 };
 return state;
}

// Fades the right edge of a chip row only when it actually scrolls.
const fits=new ResizeObserver(entries=>{for(const {target} of entries)target.classList.toggle('is-scroll',target.scrollWidth>target.clientWidth+1)});

// One row of chips for a property (key: "variants" | "colors" | "p:<name>"; see properties.js).
function options(product,label,values,selection,key,fallback,onChange,{compact=false}={}){
 const box=element('div','','opt'),list=element('div','','chips');
 if(!compact)box.append(element('span',label,'opt-label'));
 box.append(list);
 if(!values.length){list.append(element('span',fallback,'chip static'));return box}
 box.dataset.prop=key;list.setAttribute('role','radiogroup');list.setAttribute('aria-label',label);
 for(const value of values){
  const chip=element('button',value,'chip');chip.type='button';chip.dataset.val=value;chip.setAttribute('role','radio');chip.setAttribute('aria-checked',String(value===selectedOf(selection,key)));
  chip.onclick=()=>{pickOption(selection,key,value,product);onChange?.()};   // onChange redraws every chip row (aria-checked, and the values the rules offer)
  list.append(chip);
 }
 fits.observe(list);return box;
}

// Shows only the values the selected options offer (the product's rules), marks the selected ones, and hides a property that offers nothing.
// Everything with data-prop (a chip row, or a <select> in the list) and its data-val chips/options inside root is brought in line with the selection.
export function syncOptions(root,product,selection){
 for(const box of root.querySelectorAll('[data-prop]')){
  const key=box.dataset.prop,offered=visibleValues(product,selection,key),chosen=selectedOf(selection,key);
  if(box.tagName==='SELECT'){for(const option of box.options){const on=offered.includes(option.value);option.hidden=!on;option.disabled=!on}box.value=chosen}
  else for(const chip of box.querySelectorAll('[data-val]')){chip.hidden=!offered.includes(chip.dataset.val);chip.setAttribute('aria-checked',String(chip.dataset.val===chosen))}
  box.hidden=!offered.length;
 }
}

// Card (compact): one quiet row of chips (the sizes, or the property the owner put first), so every card stays the same height and easy to scan.
// Sheet (full): every property in the owner's order (sizes, colors, custom properties).
export function buildOptions(product,selection,onChange,{compact=false}={}){
 const box=element('div','','card-options'),change=()=>{syncOptions(box,product,selection);onChange?.()},items=propertiesOf(product);
 if(compact){const key=cardKey(product),item=items.find(property=>property.key===key);box.append(options(product,item?.name||'Përmasa',item?.values||[],selection,key,'Standard',change,{compact}))}
 else{
  if(!items.some(property=>property.key==='variants'))box.append(options(product,'Përmasa',[],selection,'variants','Standard',change));
  for(const item of items)box.append(options(product,item.name,item.values,selection,item.key,'',change));
 }
 syncOptions(box,product,selection);return box;
}

// The small photos under a popup photo (the main photo first, then the extra ones); show(path) puts one on the big photo, strip.sync(path) marks the one now shown.
// null when the product has only its main photo. The popup's photo box gets the class has-thumbs (room for the strip, see cards.css).
export function thumbStrip(product,show){
 const paths=imagesOf(product);if(paths.length<2)return null;
 const strip=element('div','','pthumbs');strip.setAttribute('role','group');strip.setAttribute('aria-label','Fotot e produktit');
 strip.sync=path=>paths.forEach((item,index)=>strip.children[index].classList.toggle('on',item===path));
 paths.forEach((path,index)=>{
  const button=element('button','','pthumb'),image=element('img');button.type='button';button.setAttribute('aria-label','Foto '+(index+1)+' nga '+paths.length);
  image.src=imageURL(path);image.alt='';image.decoding='async';button.append(image);
  button.onclick=event=>{event.stopPropagation();show(path);strip.sync(path)};strip.append(button);
 });
 for(const name of ['touchstart','touchend'])strip.addEventListener(name,event=>event.stopPropagation(),{passive:true});   // swiping the strip must not flip to the next product
 strip.sync(paths[0]);return strip;
}

// Makes the browser fetch every option photo of a product (when its popup opens), so a click on a chip swaps the photo without a pause.
export function preloadPhotos(product){for(const path of new Set(photoPaths(product)))new Image().src=imageURL(path)}

const subtitle=product=>[noteOf(product),product.colors.length?product.colors.length+' ngjyra':''].filter(Boolean).join(' · ');

export function createCard(product,{style='slate',selection=initialSelection(product),eager=false,onOpen,onSelect,brand=BRANDS.reka,custom,saved=false,onSave}={}){
 if(style==='custom'&&!custom)style='slate';   // a custom card without (valid) settings is the Hark card
 const card=element('article','','card '+style),picture=element('div','','product-image'),image=element('img'),body=element('div','','card-body');
 let shown=imageURL(photoOf(product,selection));   // the photo of the selected option, else the main photo (properties.js)
 card.dataset.title=product.name.length>20?'long':'normal';
 if(style==='custom'){const {vars,data}=customCardVars(custom);for(const [name,value] of Object.entries(vars))card.style.setProperty(name,value);for(const [name,value] of Object.entries(data))card.setAttribute('data-'+name,value)}
 image.src=shown;image.alt=product.name;image.decoding='async';
 image.loading=eager?'eager':'lazy';
 const ready=()=>{image.classList.add('loaded');picture.classList.add('ready')};
 image.onload=ready;image.onerror=()=>{const main=imageURL(product.image);if(shown!==main){shown=main;image.src=main}else picture.classList.add('ready')};   // an option photo that cannot load shows the main photo
 const showPhoto=()=>{const next=imageURL(photoOf(product,selection));if(next!==shown){shown=next;image.src=next}};
 if(image.complete&&image.naturalWidth)ready();
 picture.append(image);
 const title=element('h3',product.name);title.title=product.name;
 const choices=hasPopupChoices(product);   // a colour or a custom property to choose: the order button opens the popup, where it is chosen
 const order=element('a','','order'),label=element('span',choices&&onOpen?(product.colors.length?'Zgjidh ngjyrën':'Zgjidh opsionet'):'Porosit');
 order.innerHTML=ORDER_ICON;order.append(label);order.target='_blank';order.rel='noopener';
 const sold=isSoldOut(product),once=()=>({...selection,qty:1}),update=()=>{if(sold)return;order.href=orderURL(product,once(),brand);order.setAttribute('aria-label','Porosit '+orderDetail(product,selection)+' në WhatsApp')};   // the card orders one piece, whatever the popup's counter says
 // Image and title open the full view; products with colors send the order button there too, since the color is picked in the full view.
 if(onOpen){
  picture.classList.add('is-link');picture.tabIndex=0;picture.setAttribute('role','button');picture.setAttribute('aria-label','Shiko detajet: '+product.name);
  picture.onclick=()=>onOpen(product);picture.onkeydown=event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();onOpen(product)}};
  title.classList.add('is-link');title.onclick=()=>onOpen(product);
  if(choices)order.onclick=event=>{event.preventDefault();onOpen(product)};
 }
 if(!sold&&!(choices&&onOpen))trackLink(order,'whatsapp_order',()=>({items:[orderItemOf(product,once())]}));   // a card that only opens the popup is no order
 const note=element('p',subtitle(product),'card-note');
 const prices=priceSync(product,selection,{placePrice:row=>note.after(row),placeBadge:badge=>picture.append(badge)});   // the price row and the badge follow the selected option
 body.append(title,note,buildOptions(product,selection,()=>{update();showPhoto();prices.refresh();onSelect?.()},{compact:true}),order);
 if(prices.row)note.after(prices.row);if(prices.badge)picture.append(prices.badge);
 update();if(sold){lockOrder(order);card.classList.add('is-soldout')}
 // The heart of the saved list (phones only, see sidebar.js): on the right of the photo, since the sale badge is on the left. Not on a product that is out of stock.
 if(onSave&&!sold){
  const heart=element('button','','heart');heart.type='button';heart.dataset.save=product.id;heart.innerHTML=HEART_ICON;
  heart.setAttribute('aria-label','Ruaj '+product.name+' në listë');heart.setAttribute('aria-pressed',String(saved));
  heart.onclick=event=>{event.stopPropagation();onSave(product)};heart.onkeydown=event=>event.stopPropagation();   // the photo opens the popup on Enter/Space: not when the heart has the key
  picture.append(heart);
 }
 card.append(picture,body);return card;
}
