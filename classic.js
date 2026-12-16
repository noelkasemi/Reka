import {applyTheme,element,loadCatalog,imageURL,sharedSlug} from './theme.js';
import {applyLook,liveLook,currentLook,lookFor,modeButton,saveChoice,MODE_KEY} from './mode.js';
import {qtyStepper,buildOptions,cardStyleName,categoryNames,codeLine,createCard,initialSelection,listLine,lockOrder,noteOf,orderURL,preloadPhotos,priceSync,thumbStrip,HEART_ICON} from './card.js';
import {photoOf,propertyText,descriptionFor,hasRuleText,allCodes,choiceParams,restoreSelection,isSoldOut,byStock} from './properties.js';
import {itemOf,orderItemOf,productEvent,track,trackLink,trackSearch} from './track.js';
import {BRANDS,profileOf,documentTitle,heroOf,generalURL,listURL,logoMarkup,pageLink,linkedProductId,linkedChoice} from './brand.js';
import {customCardOf} from './customcard.js';
import {markedProducts} from './links.js';
import {playLink} from './linkfx.js';
import {readList,saveList} from './martini-core.js';
import {createSidebar,jumpTarget,labelsOf,scrollToBlock} from './sidebar.js';

// Classic page design. app.js loads the catalog once and passes it in; mode is "restaurant" or "bars".
export async function startClassic(preloaded,mode){

const $=selector=>document.querySelector(selector);
const norm=value=>String(value||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
let products=[],category='',style='slate',order=[],brand=BRANDS.reka,custom=null;
const selections=new Map(),nodes=new Map();
// The saved list ("Lista ime") of the phone sidebar: the same browser storage and format as Galeri's, so a list carries over between designs.
const KEY='reka-list-'+(sharedSlug()||mode);let list=[],byId=new Map(),sidebar=null,store=null;try{store=localStorage}catch{}   // even reading localStorage can throw when storage is blocked
const sheet=$('#sheet'),host=$('#products'),filters=$('#filters'),search=$('#search');

const reveal='IntersectionObserver' in window?new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('in');reveal.unobserve(entry.target)}},{rootMargin:'0px 0px -6% 0px'}):null;
const EMPTY_ICON='<svg class="empty-icon" viewBox="0 0 64 64" aria-hidden="true"><circle cx="28" cy="28" r="16"/><path d="m40 40 16 16"/></svg>';
const selectionOf=product=>{if(!selections.has(product.id))selections.set(product.id,initialSelection(product));return selections.get(product.id)};

const persist=()=>saveList(store,KEY,list.map(id=>({id,...selectionOf(byId.get(id))})));
const keep=product=>{if(list.includes(product.id))persist()};   // an option or quantity chosen on a saved product is saved with it
function toggleSave(product){const adding=!list.includes(product.id);list=adding?[...list,product.id]:list.filter(id=>id!==product.id);persist();sync();if(adding)productEvent('add_to_wishlist',product,selectionOf(product))}
// Hearts, the sidebar count and the popup's save button follow the list.
function sync(){
 for(const heart of host.querySelectorAll('[data-save]'))heart.setAttribute('aria-pressed',String(list.includes(heart.dataset.save)));
 sidebar?.sync();
 const save=sheet.querySelector('.sb-save');if(save){const on=list.includes(save.dataset.save);save.setAttribute('aria-pressed',String(on));save.lastChild.textContent=on?'E ruajtur':'Ruaj në listë'}
}

function cardFor(product,eager=false){
 const card=createCard(product,{style,selection:selectionOf(product),eager,onOpen:openSheet,onSelect:()=>keep(product),brand,custom,saved:list.includes(product.id),onSave:toggleSave});
 nodes.set(product.id,card);
 if(reveal){card.classList.add('reveal');reveal.observe(card)}
 return card;
}

function render(){
 const query=norm(search.value.trim());
 const shown=products.filter(product=>(!category||category===product.category)&&norm(product.name+' '+allCodes(product).join(' ')+' '+product.description+' '+product.category+' '+product.variants.join(' ')+' '+propertyText(product)+' '+noteOf(product)).includes(query));
 const grouped=!category&&!query,groups=new Map();
 if(grouped)for(const name of order)groups.set(name,[]);for(const product of shown){const key=grouped?product.category:'';if(!groups.has(key))groups.set(key,[]);groups.get(key).push(product)}for(const [key,items] of groups)if(!items.length)groups.delete(key);
 host.replaceChildren();nodes.clear();
 let index=0;
 for(const [name,items] of groups){
  const block=element('section','','cat-block'),grid=element('div','','grid');block.dataset.cat=name;   // the sidebar finds the section by this
  if(name){const head=element('div','','cat-head');head.append(element('h2',name),element('span',String(items.length)));block.append(head)}
  for(const product of items)grid.append(cardFor(product,index++<4));
  block.append(grid);host.append(block);
 }
 $('#count').textContent=shown.length+' produkte';$('#clear').hidden=!search.value;
 $('#empty').hidden=!!shown.length;
 if(!shown.length)showEmpty('Nuk u gjet asnjë produkt.','Provoni një emër tjetër ose shfaqni të gjitha kategoritë.','Pastro kërkimin',resetFilters);
}

function showEmpty(title,text,action,handler){
 const box=$('#empty');box.hidden=false;box.replaceChildren();
 box.insertAdjacentHTML('afterbegin',EMPTY_ICON);
 const button=element('button',action,'btn');button.type='button';button.onclick=handler;
 box.append(element('h3',title),element('p',text),button);
}

// Spotlight: products marked featured in the CMS (max 4), topped up with the highest-priority products so the grid is always full.
function renderSpotlight(){
 const row=$('#spot'),open=products.some(product=>!isSoldOut(product))?products.filter(product=>!isSoldOut(product)):products,featured=open.filter(product=>product.featured).slice(0,4),picks=[...featured,...open.filter(product=>!featured.includes(product))].slice(0,4);   // never one that is out of stock
 row.replaceChildren();row.hidden=!picks.length;
 for(const product of picks){
  const card=element('button','','spot-card'),picture=element('span','','spot-img'),image=element('img');
  card.type='button';image.src=imageURL(product.image);image.alt='';image.decoding='async';picture.append(image);
  card.append(picture,element('span',product.name,'spot-name'),element('span','Shiko më shumë ›','spot-cta'));
  card.onclick=()=>openSheet(product);row.append(card);
 }
}

function resetFilters(){search.value='';setCategory('')}
function setCategory(name){category=name;for(const button of filters.children)button.setAttribute('aria-pressed',String(button.dataset.name===name));render()}

function openSheet(product){
 const selection=selectionOf(product);productEvent('view_item',product,selection);
 const close=element('button','×','sheet-close');close.type='button';close.setAttribute('aria-label','Mbyll');close.onclick=()=>sheet.close();
 const picture=element('div','','sheet-image'),image=element('img');let shown=imageURL(photoOf(product,selection));image.src=shown;image.alt=product.name;picture.append(image,close);
 image.onerror=()=>{const main=imageURL(product.image);if(shown!==main){shown=main;image.src=main}};   // an option photo that cannot load shows the main photo
 const showPhoto=()=>{const next=imageURL(photoOf(product,selection));if(next!==shown){shown=next;image.src=next}strip?.sync(photoOf(product,selection))};
 preloadPhotos(product);
 const strip=thumbStrip(product,path=>{shown=imageURL(path);image.src=shown});if(strip){picture.classList.add('has-thumbs');picture.append(strip)}   // the extra photos of the product
 const prices=priceSync(product,selection,{placePrice:row=>anchor.after(row),placeBadge:badge=>picture.append(badge)});if(prices.badge)picture.append(prices.badge);
 const order=element('a','','order');order.target='_blank';order.rel='noopener';order.append(element('span','Porosit në WhatsApp'));const sold=isSoldOut(product);if(!sold)trackLink(order,'whatsapp_order',()=>({items:[orderItemOf(product,selection)]}));
 const update=()=>{if(!sold)order.href=orderURL(product,selection,brand)};update();
 const body=element('div','','sheet-body');
 body.append(element('p',product.category,'sheet-cat'),element('h2',product.name));
 if(noteOf(product))body.append(element('p',noteOf(product),'sheet-note'));
 const code=codeLine(product,selection,'sheet-code');if(code.line)body.append(code.line);
 const anchor=body.lastElementChild;   // the price row goes right after the note (or the title)
 if(prices.row)body.append(prices.row);
 const desc=product.description||hasRuleText(product)?element('p',descriptionFor(product,selection),'sheet-desc'):null;   // an option can have its own description (a rule's text)
 if(desc){desc.hidden=!desc.textContent;body.append(desc)}
 const save=element('button','','sb-save');save.type='button';save.dataset.save=product.id;save.innerHTML=HEART_ICON+'<span>Ruaj në listë</span>';save.onclick=()=>toggleSave(product);
 body.append(buildOptions(product,selection,()=>{update();code.sync();showPhoto();prices.refresh();keep(product);if(desc){desc.textContent=descriptionFor(product,selection);desc.hidden=!desc.textContent}}),...(sold?[]:[qtyStepper(selection,()=>{update();keep(product)})]),order,...(sold?[]:[save]));
 if(sold){lockOrder(order);picture.classList.add('is-soldout')}
 const inner=element('div','','sheet-inner');inner.append(picture,body);
 sheet.replaceChildren(inner);sync();sheet.showModal();
 sheet.onclose=()=>{const old=nodes.get(product.id);if(old)old.replaceWith(cardFor(product))};
}
sheet.addEventListener('click',event=>{if(event.target===sheet)sheet.close()});

search.oninput=()=>{render();trackSearch(search.value)};
$('#clear').onclick=()=>{search.value='';search.focus();render()};
// index.html is written for Reka. Another business's page takes its logo, footer text, numbers and WhatsApp links from the profile
// (the no-JavaScript text is not touched here: it only shows when this code cannot run, so the per-catalogue page sets it).
function applyBrand(profile){
 brand=profile;for(const link of document.querySelectorAll('[data-wa]'))link.href=generalURL(profile);
 if(profile.id==='reka')return;
 for(const link of document.querySelectorAll('.logo')){link.innerHTML=logoMarkup(profile);link.classList.toggle('mk',profile.logo.kind==='mark');link.setAttribute('aria-label',profile.name+', kreu')}
 const note=$('.foot .logo').parentElement.querySelector('p');note.textContent=profile.footerLine;if(profile.address)note.after(element('p',profile.address));
 const phone=$('.contacts a[href^="tel:"]');phone.href='tel:+'+profile.phone;phone.firstChild.textContent=profile.phoneLabel+' ';
 if(profile.email){const mail=element('a');mail.href='mailto:'+profile.email;mail.append(profile.email+' ',element('small','Email'));phone.after(mail)}
 $('.copy').textContent=profile.copyright;
}
applyBrand(BRANDS.reka);
// The headline (text only, never markup) and, when the catalogue has one, the sentence under it. Without a sentence the page is exactly as before.
function renderHero({title,dot,intro}){
 const head=$('#title');head.replaceChildren(title,element('span',dot));
 if(!intro)return;
 const copy=element('div','','spot-copy');head.replaceWith(copy);copy.append(head,element('p',intro,'spot-intro'));
}
addEventListener('scroll',()=>$('#fab').classList.toggle('show',scrollY>520),{passive:true});

const waitFor=image=>image.decode().catch(()=>{});

try{
 const catalog=preloaded||await loadCatalog(mode);
 applyBrand(profileOf(catalog));
 // Light or dark: the catalogue's own look unless the visitor chose otherwise (button in the header).
 const look=lookFor(catalog,'classic'),paint=dark=>{applyTheme(look.themes[dark?'dark':'light']);applyLook(dark)},dark0=currentLook(look)==='dark';
 document.documentElement.dataset.base=look.base;   // the look the owner designed the page in (pagetext.js applies text colours in that look only)
 paint(dark0);style=cardStyleName(catalog.cardStyle);
 // The custom card (Forma e kartës > Custom design): its settings from the catalogue; without valid ones the Hark card is used.
 custom=customCardOf(catalog);if(style==='custom'&&!custom)style='slate';
 const wa=$('.wa-pill'),actions=element('div','','top-actions');wa.replaceWith(actions);const toggle=look.toggle?modeButton({dark:dark0,onToggle:dark=>{saveChoice(MODE_KEY,dark?'dark':'light');paint(dark)}}):null;actions.append(...(toggle?[toggle]:[]),wa);
 liveLook({look,make:next=>lookFor(next,'classic'),paint,button:toggle});
 document.title=documentTitle(brand,{design:'classic',mode,name:catalog.name});renderHero(heroOf(brand,mode,catalog.texts));
 products=catalog.products.filter(product=>product.visible).sort(byStock);
 const names=order=categoryNames(catalog,products);
 byId=new Map(products.map(product=>[product.id,product]));
 const kept=readList(store,KEY,new Set(products.filter(product=>!isSoldOut(product)).map(product=>product.id)));   // a product that ran out since it was saved is dropped
 for(const item of kept)selections.set(item.id,restoreSelection(byId.get(item.id),item));
 list=kept.map(item=>item.id);
 // Phones: the ☰ button opens the sidebar (Lista ime, then the categories). A category row clears any filter and search, so its section is on the page, then scrolls there.
 sidebar=createSidebar({design:'classic',host:document.body,logo:()=>$('.top .logo').cloneNode(true),labels:labelsOf(catalog),
  categories:()=>names.map(name=>({name,count:products.filter(product=>product.category===name).length})),
  saved:{items:()=>list.map(id=>byId.get(id)).filter(Boolean).map(product=>({product,selection:selectionOf(product)})),toggle:toggleSave,clear:()=>{list=[];persist();sync()},persist,
   listHref:items=>listURL(brand,items.map(({product,selection})=>({text:listLine(product,selection),link:pageLink(product,choiceParams(product,selection))})))},
  jump:name=>{if(category||search.value)resetFilters();scrollToBlock(jumpTarget(host,name),$('.controls').offsetHeight)}});
 actions.append(sidebar.button);
 for(const name of ['',...names]){
  const button=element('button','','');button.type='button';button.dataset.name=name;button.setAttribute('aria-pressed',String(name===category));
  button.append(name||'Të gjitha',element('small',String(name?products.filter(product=>product.category===name).length:products.length)));
  button.onclick=()=>{setCategory(name);if(name)track('select_category',{category:name});scrollTo({top:Math.max(0,$('#katalogu').offsetTop-1),behavior:'smooth'})};
  filters.append(button);
 }
 const linked=products.find(product=>product.id===linkedProductId());   // a shared product link (?p=<id>) opens that product once the loading screen is gone
 {const choice=linked&&linkedChoice();if(choice)selections.set(linked.id,restoreSelection(linked,choice))}   // the options the customer picked are selected again (?v=&c=&x.Name=)
 renderSpotlight();
 render();
 if(linked)RekaLoader.whenHidden(()=>openSheet(linked));
 // A share link (?l=<code>) scrolls to its products and rings them once the loading screen is gone (not when ?p= already opens a popup).
 const marked=linked?[]:markedProducts(catalog,products);
 if(marked.length)RekaLoader.whenHidden(()=>playLink(marked.map(product=>nodes.get(product.id)).filter(Boolean),{offset:()=>$('.controls').offsetHeight}));
 // Hold the cat until the first row of photos is in, but never longer than 2.5 s.
 await Promise.race([Promise.all([...host.querySelectorAll('img')].slice(0,4).map(waitFor)),new Promise(done=>setTimeout(done,2500))]);
}catch(error){
 console.error(error);$('#count').textContent='';
 showEmpty('Katalogu nuk u ngarkua.','Kontrolloni lidhjen me internetin dhe provoni përsëri.','Provo përsëri',()=>location.reload());
}
RekaLoader.hide(900);
}
