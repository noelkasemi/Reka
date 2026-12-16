// Google Analytics 4 events. The page's analytics block (index.html, between the <!--analytics--> markers) loads the Google tag and defines gtag().
// The CMS preview page has no such block, so every call here does nothing there; ?no-analytics (see index.html) mutes the tag in one browser.
import {orderParts,priceFor,qtyOf} from './properties.js';

const send=(...args)=>{try{if(typeof window.gtag==='function')window.gtag(...args)}catch{}};
// The catalogue, business and design are written onto each event: our Google tag ignores the page's gtag('config') and does not copy
// custom values given with gtag('set') onto events (tried on the real tag, 2026-11-26).
let common={};
// Meta (Facebook/Instagram) pixel: index.html defines fbq() only on Reka pages that are not muted; elsewhere this does nothing.
// GA4 event -> Meta standard event. An order or list is a Lead (the order itself happens in WhatsApp, so Meta cannot see a purchase); Lek amounts go under currency ALL.
const META={view_item:'ViewContent',search:'Search',whatsapp_contact:'Contact'};
const metaSend=(name,params)=>{try{if(typeof window.fbq!=='function')return;
 if(name==='whatsapp_order'||name==='whatsapp_list'){const items=params.items||[];window.fbq('track','Lead',{content_name:common.catalogue||'',content_ids:items.map(i=>i.item_id),content_type:'product',num_items:items.length,currency:'ALL',value:items.reduce((sum,i)=>sum+(Number(i.price)||0)*(Number(i.quantity)||1),0)});return}
 const standard=META[name];if(!standard)return;
 window.fbq('track',standard,name==='view_item'?{content_ids:(params.items||[]).map(i=>i.item_id),content_name:params.items?.[0]?.item_name,content_type:'product'}:name==='search'?{search_string:params.search_term}:{})}catch{}};
export const track=(name,params={})=>{send('event',name,{...common,...params});metaSend(name,params)};
// Keeps the three values, then sends the page view. index.html switches the tag's own page view off with gtag('set',{send_page_view:false})
// BEFORE gtag('js'); without that line every visit counts two page views.
export const startTracking=defaults=>{common={...defaults,...contextOf()};track('page_view')};

// ---- who sent the visitor: team link (?t=), global link (?l=), and an anonymous browser code ----
// All three go on every event, only when they have a value. Reports reads them back (team = a team member's link, link = a global share link).
// The visitor code is a random label of this browser (localStorage), not a name and not proof of one person.
export const TEAM_DAYS=30;
const CODE=/^[a-z0-9-]{1,40}$/,TEAM_KEY='reka-team',LINK_KEY='reka-link',VISITOR_KEY='reka-visitor';
const queryCode=(search,name)=>{try{const code=(new URLSearchParams(search).get(name)||'').trim().toLowerCase();return CODE.test(code)?code:''}catch{return ''}};
// The team link the visitor came through: ?t= now, else the one kept for 30 days. A newer team link replaces the older one.
export function teamCode(storage,search='',now=Date.now()){
 const fresh=queryCode(search,'t');
 try{
  if(fresh){storage.setItem(TEAM_KEY,JSON.stringify({code:fresh,at:now}));return fresh}
  const saved=JSON.parse(storage.getItem(TEAM_KEY)||'null');
  if(saved&&CODE.test(saved.code)&&Number.isFinite(saved.at)&&now-saved.at<TEAM_DAYS*86_400_000&&now>=saved.at)return saved.code;
 }catch{}
 return fresh;
}
// The global link (?l=) of this visit, kept for the tab session (the next page of the same visit has no ?l= any more).
export function linkCode(session,search=''){
 const fresh=queryCode(search,'l');
 try{if(fresh){session.setItem(LINK_KEY,fresh);return fresh}const saved=session.getItem(LINK_KEY)||'';return CODE.test(saved)?saved:''}catch{return fresh}
}
export function visitorCode(storage){
 try{
  const saved=storage.getItem(VISITOR_KEY)||'';if(/^[a-z0-9]{10}$/.test(saved))return saved;
  const code=Array.from(crypto.getRandomValues(new Uint8Array(10)),byte=>(byte%36).toString(36)).join('');
  storage.setItem(VISITOR_KEY,code);return code;
 }catch{return ''}
}
const area=name=>{try{return globalThis[name]||null}catch{return null}};
function contextOf(){
 const search=typeof location==='undefined'?'':location.search,found={team:area('localStorage')?teamCode(area('localStorage'),search):queryCode(search,'t'),link:area('sessionStorage')?linkCode(area('sessionStorage'),search):queryCode(search,'l'),visitor:area('localStorage')?visitorCode(area('localStorage')):''};
 return Object.fromEntries(Object.entries(found).filter(([,value])=>value));
}
// What an order is worth in the Google "purchase" event: one per tap (a new transaction id each time), value = listed price x quantity of every item.
// Google Analytics has no Lek, so the amounts (in Lek) are sent under the property's own currency code, USD: Google never converts them, and the CMS Reports label them as Lek.
let taps=0;
export const GA_CURRENCY='USD';
export const purchaseOf=items=>({transaction_id:(common.visitor||'anon')+'-'+Date.now().toString(36)+'-'+(++taps).toString(36),currency:GA_CURRENCY,value:items.reduce((sum,item)=>sum+(Number(item.price)||0)*(Number(item.quantity)||1),0),items});
// One product the way GA4's item reports want it: id, name, category and the chosen size, colour and options.
export const itemOf=(product,selection={})=>{
 const variant=[selection.variant,selection.color,...orderParts(product,selection)].filter(Boolean).join(' · ');
 return {item_id:product.id,item_name:product.name,item_category:product.category,...(variant&&{item_variant:variant})};
};
// An ordered item: the same fields plus how many pieces and the listed price of the chosen option (the sale price when there is one; no price key when the product has none).
export const orderItemOf=(product,selection={})=>{const price=priceFor(product,selection);return {...itemOf(product,selection),quantity:qtyOf(selection),...(price&&{price:price.sale??price.price})}};
export const productEvent=(name,product,selection)=>track(name,{items:[itemOf(product,selection)]});
// A WhatsApp link whose click carries its own event (order, list); the contact listener below skips it. params() runs at click time (the chosen option may have changed); null = nothing to count.
// An order or a list also sends Google's shop-style "purchase" with the items, quantity and price: only that event lets Reports list what was ordered (custom events cannot list items).
export const trackLink=(link,name,params)=>{link.dataset.tracked='1';link.addEventListener('click',()=>{const data=params();if(data){track(name,data);if((name==='whatsapp_order'||name==='whatsapp_list')&&data.items?.length)track('purchase',purchaseOf(data.items))}})};
// The search box: one event once the visitor stops typing, never one per letter.
let searchTimer;
export const trackSearch=term=>{clearTimeout(searchTimer);const text=term.trim();if(text.length>1)searchTimer=setTimeout(()=>track('search',{search_term:text}),900)};
// Any other WhatsApp link (header, footer, hero, "no results") counts as a contact click. A cancelled click (a card button that only opens the popup) is no contact.
export const watchContacts=()=>document.addEventListener('click',event=>{
 const link=event.target.closest?.('a[href*="wa.me"]');
 if(link&&!link.dataset.tracked&&!event.defaultPrevented)track('whatsapp_contact',{place:link.closest('footer')?'footer':link.closest('header')?'header':'page'});
});
