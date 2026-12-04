// Phone sidebar, shared by the three page designs (Klasik, Galeri, Martini). On a phone (up to 640 px) a ☰ button in the header opens a full-height panel:
// "Lista ime N" first (it opens only when N > 0 and then shows the liked products), then one row per category that scrolls the page to that category.
// Each design builds it with what it already has: its categories, its saved list and a jump function. Nothing here knows a design's markup.
import {element,imageURL} from './theme.js';
import {qtyStepper,syncOptions,noteOf} from './card.js';
import {propertiesOf,selectedOf,pickOption,photoOf,orderParts} from './properties.js';
import {orderItemOf,track,trackLink} from './track.js';

export const PHONE_QUERY='(max-width:640px)';
export const isPhone=()=>matchMedia(PHONE_QUERY).matches;

// The wording of the list: the owner's own text from the CMS (Texts, fonts and colours > My list), else the page's default. Text only.
const DEFAULTS={title:'Lista ime',send:'Dërgo listën në WhatsApp',clear:'Pastro listën',empty:'Lista është bosh. Shtypni ♡ te produktet që ju pëlqejnë, pastaj dërgojini të gjitha me një prekje.'};
export const labelsOf=catalog=>{
 const own=key=>{const text=catalog?.textSlots?.['drawer-'+key]?.text;return typeof text==='string'?text.trim():''};
 return Object.fromEntries(Object.entries(DEFAULTS).map(([key,fallback])=>[key,own(key)||fallback]));
};

// The section of a category: found by comparing names (a category may hold quotes, & or brackets, so no selector is ever built from it).
export const jumpTarget=(host,name)=>name?[...host.children].find(block=>block.dataset?.cat===name)||null:null;
// Brings a section to the top of the screen, just below the sticky bars (offset = their height). At once: the page may use smooth scrolling and photos load while it moves.
export const scrollToBlock=(block,offset)=>{if(block)scrollTo({top:Math.max(0,block.getBoundingClientRect().top+scrollY-offset-8),behavior:'instant'})};

// Icons are constant strings, never data.
const ICON={
 menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
 chevron:'<path d="m10 6 6 6-6 6"/>',
 chat:'<path d="M4 5h16v11H9l-5 4z"/>'
};
const icon=(path,cls='')=>{const holder=element('span','',cls);holder.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+path+'</svg>';return holder};

export const SIDEBAR_CSS=`
.sb.sb{--sb-bg:#14251c;--sb-ink:#f5f0e2;--sb-accent:#bf9d5e;--sb-on:#14251c;--sb-head:Georgia,serif;
 --sb-line:color-mix(in srgb,var(--sb-ink) 18%,transparent);--sb-soft:color-mix(in srgb,var(--sb-ink) 9%,transparent);--sb-dim:color-mix(in srgb,var(--sb-ink) 74%,transparent);
 position:fixed;inset:0 0 0 auto;margin:0;padding:0;border:0;width:100%;max-width:100%;height:100dvh;max-height:100dvh;background:var(--sb-bg);color:var(--sb-ink);overflow:hidden;animation:sb-in .3s cubic-bezier(.2,.8,.2,1)}
.sb[data-d=classic]{--sb-bg:var(--green);--sb-ink:var(--headerText);--sb-accent:var(--gold);--sb-on:var(--green);--sb-head:var(--font-heading,Georgia,serif)}
.sb[data-d=gallery]{--sb-bg:var(--gDark);--sb-ink:var(--gDarkText);--sb-accent:var(--gAccent);--sb-on:var(--gAccentText);--sb-head:var(--disp)}
.sb[data-d=martini]{--sb-bg:var(--forest);--sb-ink:var(--on-forest);--sb-accent:var(--mint);--sb-on:var(--on-mint);--sb-head:var(--font-heading,Fraunces,Georgia,serif)}
.sb[open]{display:flex;flex-direction:column}
.sb::backdrop{background:rgba(10,18,14,.6)}
@keyframes sb-in{from{transform:translateX(100%)}to{transform:none}}
.sb button,.sb select,.sb input{font:inherit;color:inherit}
.sb-in{display:flex;flex-direction:column;flex:1;min-height:0}
.sb-h{flex:none;display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:66px;padding:10px 14px 10px 18px;border-bottom:1px solid var(--sb-line)}
.sb .sb-logo{color:var(--sb-ink);pointer-events:none}
.sb .sb-logo img{filter:brightness(0) invert(1);height:24px;width:auto}
.sb .sb-logo .m-word,.sb .sb-logo .m-word span{color:var(--sb-ink)}
.sb .sb-x{flex:none;width:44px;height:44px;border:0;border-radius:50%;background:var(--sb-soft);color:var(--sb-ink);font-size:26px;line-height:1;cursor:pointer}
.sb-body{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding-bottom:calc(20px + env(safe-area-inset-bottom))}
.sb-row{display:flex;align-items:center;gap:12px;width:100%;min-height:58px;padding:0 18px;border:0;border-bottom:1px solid var(--sb-line);border-radius:0;background:transparent;color:var(--sb-ink);font:500 18px/1.2 var(--sb-head);text-align:left;cursor:pointer}
.sb-row:active{background:var(--sb-soft)}
.sb-row:focus-visible,.sb-x:focus-visible,.sb-send:focus-visible,.sb-wipe:focus-visible,.sb-rm:focus-visible{outline:2px solid var(--sb-accent);outline-offset:-3px}
.sb-t{flex:1;min-width:0;overflow-wrap:anywhere}
.sb .sb-row small{flex:none;font:600 14px/1 system-ui,sans-serif;color:var(--sb-dim)}
.sb-row .sb-go{flex:none;display:grid;place-items:center;width:22px;height:22px;color:var(--sb-dim);transition:transform .2s}
.sb-go svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.sb-list b{flex:none;display:grid;place-items:center;min-width:28px;height:28px;padding:0 8px;border-radius:99px;background:var(--sb-accent);color:var(--sb-on);font:700 14px/1 system-ui,sans-serif}
.sb-list[aria-expanded=true] .sb-go{transform:rotate(90deg)}
.sb-list:disabled{cursor:default;opacity:.6}.sb-list:disabled .sb-go{visibility:hidden}.sb-list:disabled b{background:transparent;color:var(--sb-ink);box-shadow:inset 0 0 0 1.5px var(--sb-line)}
.sb p.sb-hint{margin:0;padding:10px 18px 14px;border-bottom:1px solid var(--sb-line);font-size:14px;line-height:1.45;color:var(--sb-dim)}
.sb p.sb-label{margin:0;padding:20px 18px 8px;font:700 12px/1 system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--sb-dim)}
.sb-saved{border-bottom:1px solid var(--sb-line);background:color-mix(in srgb,var(--sb-ink) 5%,transparent)}
.sb-item{display:grid;grid-template-columns:60px minmax(0,1fr) 44px;gap:12px;align-items:start;padding:14px 8px 14px 18px;border-bottom:1px solid var(--sb-line)}
.sb-img{display:grid;place-items:center;width:60px;height:60px;border-radius:12px;background:#fff;overflow:hidden}
.sb-img img{width:100%;height:100%;padding:4px;box-sizing:border-box;object-fit:contain}
.sb-info{min-width:0;display:grid;gap:8px}
.sb .sb-info strong{font:600 16px/1.25 var(--sb-head);overflow-wrap:anywhere}
.sb-sel{display:flex;flex-wrap:wrap;gap:6px}
.sb .sb-sel select{min-height:44px;max-width:100%;padding:0 10px;border:1px solid var(--sb-line);border-radius:10px;background:var(--sb-soft);color:var(--sb-ink);font-size:16px}
.sb select option{background:var(--sb-bg);color:var(--sb-ink)}
.sb .sb-sub{font-size:14px;color:var(--sb-dim)}
.sb .sb-rm{width:44px;height:44px;border:0;background:none;color:var(--sb-dim);font-size:26px;line-height:1;cursor:pointer}
.sb-qty{display:flex;align-items:center}
.sb-qty-label{display:none}
.sb-qty-box{display:inline-flex;align-items:center;border-radius:99px;box-shadow:inset 0 0 0 1.5px var(--sb-line);overflow:hidden}
.sb-qty-btn{width:44px;height:44px;border:0;background:none;color:var(--sb-ink);font-size:22px;line-height:1;cursor:pointer}
.sb-qty-btn:disabled{opacity:.35;cursor:default}
.sb-qty-in{width:46px;height:44px;padding:0;border:0;background:none;color:var(--sb-ink);text-align:center;font-weight:600;font-size:16px}
.sb-qty-btn:focus-visible,.sb-qty-in:focus-visible{outline:2px solid var(--sb-accent);outline-offset:-3px}
.sb-df{display:grid;gap:10px;padding:16px 18px 12px}
.sb a.sb-send{display:flex;align-items:center;justify-content:center;gap:8px;min-height:52px;padding:0 18px;border-radius:99px;background:var(--sb-accent);color:var(--sb-on);font:700 16px/1.2 system-ui,sans-serif;text-align:center;text-decoration:none}
.sb-send .sb-ico svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.sb .sb-wipe{min-height:44px;border:0;background:none;color:var(--sb-dim);font-size:15px;text-decoration:underline;cursor:pointer}
/* the header button: the same round button as the light/dark one next to it */
.sb-btn{position:relative;flex:none;display:grid;place-items:center;width:42px;height:42px;padding:0;border:0;border-radius:50%;background:transparent;cursor:pointer;transition:background .2s,transform .1s}
.sb-btn:active{transform:scale(.95)}
.sb-btn svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.sb-btn b{position:absolute;top:-5px;right:-5px;display:grid;place-items:center;min-width:19px;height:19px;padding:0 5px;border-radius:99px;font:700 11px/1 system-ui,sans-serif}
.sb-btn[data-d=classic]{border:1px solid var(--border);color:var(--ink)}.sb-btn[data-d=classic] b{background:var(--button);color:var(--buttonText)}
.sb-btn[data-d=gallery]{color:var(--gInk);box-shadow:inset 0 0 0 1.5px var(--gLine)}.sb-btn[data-d=gallery] b{background:var(--gAccent);color:var(--gAccentText)}
.sb-btn[data-d=martini]{width:44px;height:44px;border:1.5px solid rgba(244,237,224,.4);color:var(--on-forest)}.sb-btn[data-d=martini] b{background:var(--mint);color:var(--on-mint)}
@media(max-width:420px){.sb-btn[data-d=classic]{width:40px;height:40px}.sb-btn[data-d=gallery]{width:38px;height:38px}}
@media(max-width:345px){.sb-btn[data-d=gallery]{width:34px;height:34px}}
@media(max-width:360px){.sb-btn[data-d=martini]{width:40px;height:40px}}
/* Klasik: a heart on the photo and a save button in the product window (Galeri and Martini have their own) */
.heart{position:absolute;right:6px;top:6px;z-index:3;display:grid;place-items:center;width:42px;height:42px;padding:0;border:0;background:none;color:#1d1d17;cursor:pointer}
.heart svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 2px rgba(255,255,255,.95)) drop-shadow(0 0 1px rgba(255,255,255,.9))}
.heart[aria-pressed=true]{color:#c8372d}.heart[aria-pressed=true] svg{fill:currentColor}
.heart:focus-visible,.sb-save:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.sb-save{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:46px;margin-top:10px;padding:0 16px;border:1.5px solid var(--border);border-radius:10px;background:transparent;color:var(--ink);font:700 14px/1 var(--font-body,Arial,Helvetica,sans-serif);cursor:pointer}
.sb-save svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.sb-save[aria-pressed=true] svg{fill:#c8372d;stroke:#c8372d}
/* phones only: the Galeri / Martini header "Lista ime" button is replaced by the sidebar button */
@media(min-width:641px){.sb-btn,.heart,.sb-save,.sb,.sb[open]{display:none}}
@media(max-width:640px){.g:not(.g-mock) .g-pill,.m:not(.m-mock) .m-list-btn{display:none}}
@media(prefers-reduced-motion:reduce){.sb{animation:none}.sb-row .sb-go{transition:none}}
`;
// The stylesheet comes with the script, so no page needs a new <link>: the three branches keep identical index.html files.
const addStyles=()=>{if(document.getElementById('sb-css'))return;const style=element('style');style.id='sb-css';style.textContent=SIDEBAR_CSS;document.head.append(style)};

// design: 'classic' | 'gallery' | 'martini' (palette); host: element the panel is added to (inherits the design's colour variables); logo(): a fresh copy of the header logo;
// categories(): [{name,count}] in page order; saved: {items():[{product,selection}], toggle(product), clear(), persist(), listHref(items)}; jump(name): called once the panel is closed.
// Returns {button (put it in the header), open(expandList), sync() (call whenever the saved list changed)}.
export function createSidebar({design,host,logo,categories,saved,jump,labels=labelsOf()}){
 addStyles();
 const dialog=element('dialog','','sb'),button=element('button','','sb-btn'),badge=element('b');
 dialog.dataset.d=button.dataset.d=design;dialog.setAttribute('aria-label','Menyja');
 button.type='button';button.setAttribute('aria-haspopup','dialog');button.append(icon(ICON.menu).firstChild,badge);
 let expanded=false;
 const count=()=>saved.items().length,close=()=>{if(dialog.open)dialog.close()},go=()=>icon(ICON.chevron,'sb-go');

 const mark=logo();mark.classList.add('sb-logo');mark.removeAttribute('href');   // no link, so the panel does not put its first focus on the logo
 const closeBtn=element('button','×','sb-x');closeBtn.type='button';closeBtn.setAttribute('aria-label','Mbyll');closeBtn.onclick=close;
 const listRow=element('button','','sb-row sb-list'),listCount=element('b');listRow.type='button';listRow.append(element('span',labels.title,'sb-t'),listCount,go());
 const hint=element('p',labels.empty,'sb-hint'),box=element('div','','sb-saved'),cats=element('nav','','sb-cats');
 box.hidden=true;cats.setAttribute('aria-label','Kategoritë');
 listRow.onclick=()=>{if(!count())return;expanded=!expanded;paint()};
 dialog.append(element('div','','sb-in'));
 dialog.firstChild.append(element('div','','sb-h'),element('div','','sb-body'));
 dialog.querySelector('.sb-h').append(mark,closeBtn);
 dialog.querySelector('.sb-body').append(listRow,hint,box,element('p','Kategoritë','sb-label'),cats);

 // One liked product: photo, name, the pickers of its options (a select each), quantity, remove. A change is saved at once and the message of the send link follows.
 function itemRow({product,selection},onChange){
  const image=element('img'),tile=element('span','','sb-img'),info=element('div','','sb-info');
  const show=()=>{const path=photoOf(product,selection);if(path){image.src=imageURL(path);tile.hidden=false}else tile.hidden=true};image.alt='';show();tile.append(image);
  info.append(element('strong',product.name));
  const pickers=propertiesOf(product).filter(item=>item.values.length>1);
  if(pickers.length){
   const controls=element('div','','sb-sel');
   for(const item of pickers){
    const select=element('select');select.dataset.prop=item.key;select.setAttribute('aria-label',item.name+' për '+product.name);
    for(const value of item.values)select.append(new Option(value,value));select.value=selectedOf(selection,item.key);
    select.onchange=()=>{pickOption(selection,item.key,select.value,product);show();syncOptions(info,product,selection);saved.persist();onChange()};
    controls.append(select);
   }
   info.append(controls);syncOptions(controls,product,selection);
  }else info.append(element('span',[noteOf(product),selection.variant,selection.color,...orderParts(product,selection)].filter(Boolean).join(' · ')||product.category,'sb-sub'));
  info.append(qtyStepper(selection,()=>{saved.persist();onChange()},'sb-qty'));
  const remove=element('button','×','sb-rm');remove.type='button';remove.setAttribute('aria-label','Hiq '+product.name);
  remove.onclick=()=>{saved.toggle(product);(dialog.querySelector('.sb-rm')||closeBtn).focus()};   // the design redraws the rows through sync()
  const row=element('div','','sb-item');row.append(tile,info,remove);return row;
 }
 function drawList(){
  const items=saved.items(),send=element('a','','sb-send'),wipe=element('button',labels.clear,'sb-wipe');
  send.append(icon(ICON.chat,'sb-ico'),element('span',labels.send));send.target='_blank';send.rel='noopener';
  const refresh=()=>{send.href=saved.listHref(items)};refresh();
  trackLink(send,'whatsapp_list',()=>items.length?{item_count:items.length,items:items.map(({product,selection})=>orderItemOf(product,selection))}:null);
  wipe.type='button';wipe.onclick=()=>{saved.clear();closeBtn.focus()};
  const foot=element('div','','sb-df');foot.append(send,wipe);
  box.replaceChildren(...items.map(item=>itemRow(item,refresh)),foot);
 }
 function drawCategories(){
  cats.replaceChildren(...categories().map(({name,count:total})=>{
   const row=element('button','','sb-row sb-cat');row.type='button';row.append(element('span',name,'sb-t'),element('small',String(total)),go());
   row.onclick=()=>{track('select_category',{category:name});close();jump(name)};
   return row;
  }));
 }

 // The count in the button and in the first row; the list is redrawn when it is showing.
 function paint(){
  const total=count();if(!total)expanded=false;
  badge.textContent=String(total);badge.hidden=!total;button.setAttribute('aria-label','Menyja'+(total?', '+labels.title+' '+total:''));
  listCount.textContent=String(total);listRow.disabled=!total;listRow.setAttribute('aria-expanded',String(expanded));
  hint.hidden=!!total;box.hidden=!expanded;
  if(expanded)drawList();
 }
 const open=(expand=false)=>{expanded=!!expand&&count()>0;drawCategories();if(!dialog.open)dialog.showModal();paint();dialog.querySelector('.sb-body').scrollTop=0};
 button.onclick=()=>open();
 dialog.addEventListener('click',event=>{if(event.target===dialog)close()});
 dialog.addEventListener('close',()=>{expanded=false;paint()});
 matchMedia(PHONE_QUERY).addEventListener?.('change',event=>{if(!event.matches)close()});   // a phone turned sideways or a window made wide: no phone panel over a desktop page
 host.append(dialog);paint();
 return {button,open,sync:paint};
}
