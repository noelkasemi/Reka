// Product properties and their photos. A product has sizes (variants) and colours, and optionally custom properties (any name, any values, e.g. Material: Steel).
// Any value of any property can have its own photo; the photo of the selected option is shown on the card and in the popup. Pure (no DOM, no imports): the pages,
// the CMS form and the server all use this one file (npm run sync copies it to reka-cms/public/ and reka-cms/lib/). Its only import is the pure price.js.
//
// On a product (all optional):  properties: [{name, values:[text]}]
//                               photos: {"variants":{"24 cm":path}, "colors":{"Red":path}, "p:<property name>":{"Steel":path}}
//                               prices: {"variants":{"24 cm":{price,salePrice?}}, "colors":{...}, "p:<property name>":{...}}   (same keys as photos; price.js rules)
//                               more: [path]   extra photos of the product itself (the main photo `image` is the featured one)
//                               order: [key]   the owner's property priority: the popup lists them in this order and the compact card shows the first one
//                               rules: [{key, value, only?:{key, values:[text]}, text?}]   "when key = value": offer only these values of another property, and/or show this description
// A selection (what the customer picked):{variant, color, props:{[name]:value}, recent:[property keys, last click first]}; saved lists may hold older ones without props/recent.
import {priceOf,MAX_PRICE} from './price.js';
export const cleanSize=value=>String(value).replace(/^[Øø]\s*/,'').trim();
export const LIMITS=Object.freeze({properties:8,name:40,values:40,value:100,photos:40,prices:100,codes:100,code:60,more:8,rules:60,text:2000});
const BUILTIN=new Set(['size','sizes','colour','color','colours','colors','permasa','ngjyra','permasat','ngjyrat']);
const fold=text=>String(text).normalize('NFD').replace(/[̀-ͯ]/g,'').trim().toLowerCase();
const PHOTO=/^(assets\/(?:[\w-]+\/)*[\w.-]+|uploads\/[\w.-]+|https:\/\/(www\.)?reka\.al\/[^\s"<>]+)$/;   // same rule as the main photo (lib/products.mjs)
const plain=value=>!!value&&typeof value==='object'&&!Array.isArray(value);
const own=(object,key)=>plain(object)&&Object.hasOwn(object,key);
const customOf=product=>(Array.isArray(product?.properties)?product.properties:[]).filter(item=>plain(item)&&typeof item.name==='string'&&Array.isArray(item.values));

// The properties that have values, in display order: sizes, colours, then the custom ones. key: "variants" | "colors" | "p:<name>".
export function propertiesOf(product){
 const list=[],sizes=(product?.variants||[]).map(cleanSize),colors=product?.colors||[];
 if(sizes.length)list.push({key:'variants',name:'Përmasa',values:sizes});
 if(colors.length)list.push({key:'colors',name:'Ngjyra',values:[...colors]});
 for(const item of customOf(product)){const values=item.values.filter(value=>typeof value==='string'&&value);if(values.length)list.push({key:'p:'+item.name,name:item.name,values})}
 const order=Array.isArray(product?.order)?product.order:[];   // the owner's priority first; properties it does not name keep their default place after it
 return [...order.map(key=>list.find(item=>item.key===key)),...list].filter((item,index,all)=>item&&all.indexOf(item)===index);
}
// The property the compact card shows: the first of the owner's order that exists, else the sizes (as always).
export const cardKey=product=>(Array.isArray(product?.order)?product.order:[]).find(key=>propertiesOf(product).some(item=>item.key===key))||'variants';
const rulesOf=product=>(Array.isArray(product?.rules)?product.rules:[]).filter(rule=>plain(rule)&&typeof rule.key==='string'&&typeof rule.value==='string');
const onlyOf=rule=>plain(rule.only)&&typeof rule.only.key==='string'&&Array.isArray(rule.only.values)?rule.only:null;
const setValue=(selection,key,value)=>{if(key==='variants')selection.variant=value;else if(key==='colors')selection.color=value;else{selection.props=selection.props||{};selection.props[key.slice(2)]=value}};
// The values of a property that the selected options offer: all of them, unless a rule that matches the selection limits them.
export function visibleValues(product,selection,key){
 let values=propertiesOf(product).find(item=>item.key===key)?.values||[];
 for(const rule of rulesOf(product)){const only=onlyOf(rule);if(only&&only.key===key&&selectedOf(selection,rule.key)===rule.value)values=values.filter(value=>only.values.includes(value))}
 return values;
}
// After a pick (keep = the property just picked): every other property whose selected value is no longer offered moves to the first offered one ('' when none is offered).
// A few passes, so a chain of rules settles; rules that point at each other cannot loop for ever.
export function settle(product,selection,keep=''){
 const keys=propertiesOf(product).map(item=>item.key);
 for(let pass=0;pass<4;pass++){
  let changed=false;
  for(const key of keys){
   if(key===keep&&!pass)continue;
   const offered=visibleValues(product,selection,key),now=selectedOf(selection,key);
   if(offered.includes(now)||(!offered.length&&!now))continue;
   setValue(selection,key,offered[0]||'');changed=true;
  }
  if(!changed)break;
 }
 return selection;
}
export const initialSelection=product=>settle(product,{variant:cleanSize(product?.variants?.[0]||''),color:product?.colors?.[0]||'',props:Object.fromEntries(propertiesOf(product).filter(item=>item.key.startsWith('p:')).map(item=>[item.name,item.values[0]])),recent:[]});
export function selectedOf(selection,key){
 if(key==='variants')return selection?.variant||'';
 if(key==='colors')return selection?.color||'';
 return key.startsWith('p:')&&own(selection?.props,key.slice(2))?selection.props[key.slice(2)]:'';
}
// The customer picked a value: store it and remember this property was clicked last. With the product, the other properties follow its rules (settle).
export function pickOption(selection,key,value,product){
 setValue(selection,key,value);
 selection.recent=[key,...(selection.recent||[]).filter(item=>item!==key)];
 if(product)settle(product,selection,key);
}
export const optionPhoto=(product,key,value)=>{const map=product?.photos?.[key];return own(product?.photos,key)&&own(map,value)&&typeof map[value]==='string'?map[value]:''};
// The selected options in the order of the photo and price rule: the property clicked last first (before any click: sizes, colours, custom in order).
// Returns what pick(key,value) finds for the first selected option that has something, else null.
function firstSelected(product,selection,pick){
 for(const key of [...(selection?.recent||[]),...propertiesOf(product).map(item=>item.key)]){const found=pick(key,selectedOf(selection,key));if(found)return found}
 return null;
}
// The photo to show: the selected option of the property clicked last that has one, else the main photo.
export const photoOf=(product,selection)=>firstSelected(product,selection,(key,value)=>optionPhoto(product,key,value))||product.image;
// The stored price entry {price,salePrice?} of a value, or null.
export const optionPrice=(product,key,value)=>{const entry=own(product?.prices,key)&&own(product.prices[key],value)?product.prices[key][value]:null;return plain(entry)?entry:null};
// The price block to show ({price,sale,percent} as priceOf, or null): the selected option of the property clicked last that has a valid price replaces the product's own price and discount
// (a plain priced option shows no discount even when the product has one); with none, the product's own price.
export const priceFor=(product,selection)=>firstSelected(product,selection,(key,value)=>{const entry=optionPrice(product,key,value);return entry?priceOf({price:entry.price,salePrice:entry.salePrice}):null})||priceOf(product);
// Does the product have a usable option price (so its price can change with the selection)?
export const hasOptionPrices=product=>propertiesOf(product).some(item=>item.values.some(value=>{const entry=optionPrice(product,item.key,value);return !!entry&&priceOf(entry)!==null}));
// The CMS form's specific messages for one option's fields (undefined/null = empty field). '' when fine.
export function optionPriceProblem(price,salePrice){
 const has=number=>number!==undefined&&number!==null;
 if(has(price)&&!(Number.isInteger(price)&&price>=1&&price<=MAX_PRICE))return 'Price must be a whole number from 1 to 10 000 000.';
 if(has(salePrice)){
  if(!has(price))return 'Enter the price before the sale price.';
  if(!Number.isInteger(salePrice)||salePrice<1||salePrice>=price)return 'Sale price must be a whole number lower than the price.';
 }
 return '';
}
// Every value (a size, a colour, a custom value) can have its own product code: product.codes[key][value], like the prices. Sizes are often separate products, each with its own code.
export const optionCode=(product,key,value)=>{const map=own(product?.codes,key)&&own(product.codes[key],value)?product.codes[key][value]:'';return typeof map==='string'?map.trim():''};
// The code to show and order: the codes of the selected options (all different ones, joined with " / "), else the product's own code.
export const codeFor=(product,selection)=>{const found=[...new Set(propertiesOf(product).map(item=>optionCode(product,item.key,selectedOf(selection,item.key))).filter(Boolean))];return found.length?found.join(' / '):typeof product?.code==='string'?product.code.trim():''};
// Every code a customer could search for.
export const allCodes=product=>[product?.code,...propertiesOf(product).flatMap(item=>item.values.map(value=>optionCode(product,item.key,value)))].filter(code=>typeof code==='string'&&code.trim());
// The description to show: the one of the selected option (property clicked last first) that has its own (a rule's text), else the product's.
export const descriptionFor=(product,selection)=>firstSelected(product,selection,(key,value)=>rulesOf(product).find(rule=>rule.key===key&&rule.value===value&&typeof rule.text==='string'&&rule.text.trim())?.text)||product.description||'';
export const hasRuleText=product=>rulesOf(product).some(rule=>typeof rule.text==='string'&&rule.text.trim());
// The extra photos of the product itself, the main photo first (every photo the popup can step through).
export const imagesOf=product=>[product?.image,...(Array.isArray(product?.more)?product.more:[])].filter((path,index,all)=>typeof path==='string'&&path&&all.indexOf(path)===index);
// Every uploaded path a product can show besides its main photo: extra photos and option photos.
export const photoPaths=product=>[...(Array.isArray(product?.more)?product.more:[]),...Object.values(plain(product?.photos)?product.photos:{}).flatMap(map=>plain(map)?Object.values(map):[])].filter(path=>typeof path==='string');
// Extra words for the order message: only the custom properties ("Material: Steel"); size and colour are added by the callers as before.
export const orderParts=(product,selection)=>propertiesOf(product).filter(item=>item.key.startsWith('p:')).map(item=>[item.name,selectedOf(selection,item.key)]).filter(([,value])=>value).map(([name,value])=>name+': '+value);
// Quantity: how many pieces the customer asks for (a whole number from 1 to 999). It is part of the selection (selection.qty, absent = 1) and is kept with a saved list.
// Out of stock (CMS: "Out of stock"): the product stays on the page after the ones that can be ordered, with a badge, and its order button cannot be used.
export const isSoldOut=product=>product?.soldOut===true;
// The page order: what can be ordered first, each group by the owner's priority (the sort is stable, so equal priorities keep the catalogue order).
export const byStock=(a,b)=>Number(isSoldOut(a))-Number(isSoldOut(b))||(b.priority||0)-(a.priority||0);
export const MAX_QTY=999;
export const cleanQty=value=>{const count=Math.floor(Number(value));return Number.isFinite(count)?Math.min(MAX_QTY,Math.max(1,count)):1};
// Martini&K catalogues take no quantity (app.js turns it off): no counter, and every order is one piece, also from a list saved earlier.
export let quantityOn=true;
export const setQuantity=on=>{quantityOn=on};
export const qtyOf=selection=>quantityOn?cleanQty(selection?.qty):1;
export const qtyText=selection=>qtyOf(selection)>1?'Sasia: '+qtyOf(selection):'';
// The variables of the order message (CMS: Design > Order message): the product, its code, one for every property ({Material}, {Size}...) and the code of each ({Material code}).
// Names are matched without capitals or accents. extra: the message parts only the caller knows ({note}...).
const ALIAS={variants:['size'],colors:['color','colour']};
export function orderVars(product,selection,extra={}){
 const vars={},set=(name,value)=>{vars[fold(name)]=value||''};
 for(const item of propertiesOf(product)){
  const value=selectedOf(selection,item.key),code=optionCode(product,item.key,value);
  for(const name of [item.name,...(ALIAS[item.key]||[])]){set(name,value);set(name+' code',code)}
 }
 set('product',product?.name);set('name',product?.name);set('code',codeFor(product,selection));set('quantity',qtyOf(selection)>1?String(qtyOf(selection)):'');   // empty at 1, so [Sasia: {quantity}] only shows above 1
 for(const [name,value] of Object.entries(extra))set(name,value);
 return vars;
}
// What the customer chose, as the pairs the product link carries: [['v','50ml'],['c','Red'],['x.Material','Steel']] (only properties with something to choose from).
export const choiceParams=(product,selection)=>propertiesOf(product).filter(item=>item.values.length>1).map(item=>[item.key==='variants'?'v':item.key==='colors'?'c':'x.'+item.name,selectedOf(selection,item.key)]).filter(([,value])=>value);
export const propertyText=product=>customOf(product).flatMap(item=>[item.name,...item.values.filter(value=>typeof value==='string')]).join(' ');
// A selection read back from a saved list: every value must still exist, otherwise the first one is used (as for sizes today).
export function restoreSelection(product,saved){
 const selection=initialSelection(product);if(!plain(saved))return selection;
 const lists=Object.fromEntries(propertiesOf(product).map(item=>[item.key,item.values]));
 if((lists.variants||[]).includes(saved.variant))selection.variant=saved.variant;
 if((lists.colors||[]).includes(saved.color))selection.color=saved.color;
 for(const name of Object.keys(selection.props))if(own(saved.props,name)&&(lists['p:'+name]||[]).includes(saved.props[name]))selection.props[name]=saved.props[name];
 if(saved.qty!==undefined)selection.qty=cleanQty(saved.qty);
 selection.recent=(Array.isArray(saved.recent)?saved.recent:[]).filter((key,index,all)=>own(lists,key)&&all.indexOf(key)===index);
 return settle(product,selection);
}
// A property was renamed in the CMS form: its photos follow the new name, unless that would take them from another row that still has the old name
// (a new row being typed "Handle c" next to an existing "Handle") or overwrite the photos of a row that has the new name. otherNames: the names of the other rows.
// (codes move the same way as photos and prices)
export function movePropertyPhotos(photos,from,to,otherNames){
 if(from===to||!own(photos,'p:'+from)||own(photos,'p:'+to)||otherNames.includes(from)||otherNames.includes(to))return {photos,moved:false};
 const {['p:'+from]:map,...rest}=photos;
 return {photos:{...rest,['p:'+to]:map},moved:true};
}
// Does the customer have to choose something the compact card does not show (a colour, or another property with more than one value)? Then the card's order button opens the popup.
export const hasPopupChoices=product=>propertiesOf(product).some(item=>item.key!==cardKey(product)&&(item.key==='colors'||item.values.length>1));
// The product as the CMS saves it: names trimmed, empty and duplicate properties and values dropped, and photos kept only for values that still exist. Returns a copy.
export function tidyProduct(product){
 const out={...product},seen=new Set(),properties=[];
 for(const item of customOf(product)){
  const name=item.name.trim(),values=[...new Set(item.values.filter(value=>typeof value==='string').map(value=>value.trim()).filter(Boolean))];
  if(name&&values.length&&!seen.has(fold(name))){seen.add(fold(name));properties.push({name,values})}
 }
 if(properties.length)out.properties=properties;else delete out.properties;
 const allowed={variants:new Set((product.variants||[]).map(cleanSize)),colors:new Set(product.colors||[])};
 for(const item of properties)allowed['p:'+item.name]=new Set(item.values);
 // photos and prices are kept only for values that still exist (and entries that are usable); empty maps are removed
 const prune=(source,usable)=>{
  const kept={};
  for(const [key,map] of Object.entries(plain(source)?source:{})){
   if(!own(allowed,key)||!plain(map))continue;
   const entries=Object.fromEntries(Object.entries(map).filter(([value,item])=>allowed[key].has(value)&&usable(item)));
   if(Object.keys(entries).length)kept[key]=entries;
  }
  return kept;
 };
 const photos=prune(product.photos,path=>typeof path==='string'&&path),prices=prune(product.prices,entry=>plain(entry)&&priceOf(entry)!==null);
 if(Object.keys(photos).length)out.photos=photos;else delete out.photos;
 if(Object.keys(prices).length)out.prices=prices;else delete out.prices;
 const codes=prune(product.codes,text=>typeof text==='string'&&text.trim()&&text.trim().length<=LIMITS.code);
 for(const map of Object.values(codes))for(const value of Object.keys(map))map[value]=map[value].trim();
 if(Object.keys(codes).length)out.codes=codes;else delete out.codes;
 // extra photos: text only, no repeats, never the main photo again; order and rules: only properties and values that still exist
 const more=[...new Set((Array.isArray(product.more)?product.more:[]).filter(path=>typeof path==='string'&&path&&path!==product.image))];
 if(more.length)out.more=more;else delete out.more;
 const lists=Object.fromEntries(propertiesOf(out).map(item=>[item.key,item.values])),order=[...new Set((Array.isArray(product.order)?product.order:[]).filter(key=>own(lists,key)))],rules=[];
 if(order.length)out.order=order;else delete out.order;
 for(const rule of rulesOf(product)){
  if(!own(lists,rule.key)||!lists[rule.key].includes(rule.value))continue;
  const kept={key:rule.key,value:rule.value},only=onlyOf(rule),text=typeof rule.text==='string'?rule.text.trim():'';
  if(only&&only.key!==rule.key&&own(lists,only.key)){const values=lists[only.key].filter(value=>only.values.includes(value));if(values.length||!only.values.length)kept.only={key:only.key,values}}   // values that all vanished: the limit goes too
  if(text)kept.text=text;
  if(kept.only||kept.text)rules.push(kept);
 }
 if(rules.length)out.rules=rules;else delete out.rules;
 return out;
}
// The rows of the CMS form ([{name, values}] as typed, before tidyProduct drops anything): '' when fine, otherwise what the owner should fix (empty rows are ignored).
export function propertyRowsProblem(rows){
 const names=new Set(),used=rows.filter(row=>row.name.trim()||row.values.length);
 if(used.length>LIMITS.properties)return 'Up to '+LIMITS.properties+' custom properties.';
 for(const {name,values} of used){
  const label=name.trim();
  if(!label)return 'Give every property a name.';
  if(label.length>LIMITS.name)return 'Property names can have '+LIMITS.name+' characters at most.';
  if(BUILTIN.has(fold(label)))return '“'+label+'” is already a field above (Size and Color). Use a different name.';
  if(names.has(fold(label)))return '“'+label+'” is used twice. Property names must be different.';names.add(fold(label));
  if(!values.length)return 'Add at least one value to “'+label+'”.';
  if(values.length>LIMITS.values)return 'Up to '+LIMITS.values+' values per property (“'+label+'”).';
  if(values.some(value=>value.length>LIMITS.value))return 'A value of “'+label+'” is longer than '+LIMITS.value+' characters.';
 }
 return '';
}
// '' when fine, otherwise the message the server shows (English: the CMS wording of this feature).
export function propertiesProblem(product){
 const BAD='Custom properties are not valid.',BADP='Option photos are not valid.',BADPRICE='Option prices are not valid.';
 if(product.properties!==undefined){
  if(!Array.isArray(product.properties)||product.properties.length>LIMITS.properties)return BAD;
  const names=new Set();
  for(const item of product.properties){
   if(!plain(item)||Object.keys(item).some(key=>key!=='name'&&key!=='values')||typeof item.name!=='string')return BAD;
   const name=item.name.trim();
   if(!name||name.length>LIMITS.name||BUILTIN.has(fold(name))||names.has(fold(name)))return BAD;names.add(fold(name));
   if(!Array.isArray(item.values)||!item.values.length||item.values.length>LIMITS.values||new Set(item.values).size!==item.values.length)return BAD;
   if(item.values.some(value=>typeof value!=='string'||!value.trim()||value.length>LIMITS.value))return BAD;
  }
 }
 const list=value=>Array.isArray(value)?value:[],allowed={variants:new Set(list(product.variants).map(cleanSize)),colors:new Set(list(product.colors))};
 for(const item of customOf(product))allowed['p:'+item.name]=new Set(item.values);
 // photos, prices and codes hang on the values of the product: {property key: {value: ...}}
 const hung=(source,limit,check)=>{
  if(!plain(source))return false;
  let count=0;
  for(const [key,map] of Object.entries(source)){
   if(!own(allowed,key)||!plain(map))return false;
   for(const [value,item] of Object.entries(map)){if(!allowed[key].has(value)||!check(item))return false;count++}
  }
  return count<=limit;
 };
 if(product.photos!==undefined&&!hung(product.photos,LIMITS.photos,path=>typeof path==='string'&&PHOTO.test(path)&&!path.includes('..')))return BADP;
 if(product.prices!==undefined&&!hung(product.prices,LIMITS.prices,entry=>plain(entry)&&!Object.keys(entry).some(field=>field!=='price'&&field!=='salePrice')&&typeof entry.price==='number'&&(entry.salePrice===undefined||typeof entry.salePrice==='number')&&!optionPriceProblem(entry.price,entry.salePrice)))return BADPRICE;
 if(product.codes!==undefined&&!hung(product.codes,LIMITS.codes,code=>typeof code==='string'&&!!code.trim()&&code.length<=LIMITS.code))return 'Option codes are not valid.';
 // extra photos, property order and rules (checked against the properties the product really has)
 const known={...product,variants:Array.isArray(product.variants)?product.variants:[],colors:Array.isArray(product.colors)?product.colors:[]},lists=Object.fromEntries(propertiesOf(known).map(item=>[item.key,item.values]));
 if(product.more!==undefined&&(!Array.isArray(product.more)||product.more.length>LIMITS.more||new Set(product.more).size!==product.more.length||product.more.some(path=>typeof path!=='string'||!PHOTO.test(path)||path.includes('..')||path===product.image)))return 'More photos are not valid.';
 if(product.order!==undefined&&(!Array.isArray(product.order)||product.order.length>Object.keys(lists).length||new Set(product.order).size!==product.order.length||product.order.some(key=>!own(lists,key))))return 'Property order is not valid.';
 if(product.rules!==undefined){
  const BADR='Rules are not valid.';
  if(!Array.isArray(product.rules)||product.rules.length>LIMITS.rules)return BADR;
  for(const rule of product.rules){
   if(!plain(rule)||Object.keys(rule).some(field=>!['key','value','only','text'].includes(field))||typeof rule.key!=='string'||!own(lists,rule.key)||!lists[rule.key].includes(rule.value))return BADR;
   if(rule.only===undefined&&rule.text===undefined)return BADR;
   if(rule.text!==undefined&&(typeof rule.text!=='string'||!rule.text.trim()||rule.text.length>LIMITS.text))return BADR;
   const only=rule.only;
   if(only!==undefined&&(!plain(only)||Object.keys(only).some(field=>field!=='key'&&field!=='values')||typeof only.key!=='string'||only.key===rule.key||!own(lists,only.key)||!Array.isArray(only.values)||new Set(only.values).size!==only.values.length||only.values.some(value=>!lists[only.key].includes(value))))return BADR;
  }
 }
 return '';
}
