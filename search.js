// The catalogue's product search, shared by the three page designs and the CMS (synced there with `npm run sync`).
// A visitor may type without ë/ç, in a dialect (Gheg "venë", "tamël"), in English or Italian, or with a typo, and still has to find the product.
// Each word of the query is looked for at three strengths; a weaker one is used only when no product matches the stronger one:
//   2 — the word itself, another Albanian ending of it, or a word that means the same (GROUPS below)
//   1 — it sounds the same (sh/s, gj/g, q/ç/c, y/i, double letters)
//   0 — one or two letters off (a typo)
import {allCodes,propertyText,isSoldOut} from './properties.js';

export const fold=text=>String(text??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ß/g,'ss').trim();
// Words of a text: decimals stay whole ("1,5" = "1.5"), numbers and letters come apart ("30cm" = "30 cm").
export const words=text=>fold(text).replace(/(\d),(?=\d)/g,'$1.').replace(/(\d)\s*[x×*]\s*(?=\d)/g,'$1 x ').replace(/(\d)(?=\p{L})/gu,'$1 ').replace(/(\p{L})(?=\d)/gu,'$1 ').match(/\d+(?:\.\d+)?|\p{L}+/gu)||[];

// Words that mean the same to a customer. One line per idea, forms separated by commas; Albanian (standard, Gheg, Tosk, everyday), English, Italian. Write them with or without ë/ç.
// A form may be two words ("akull krem"). To teach the search a new word, add it to the line of its meaning.
export const GROUPS=`
gotë,gote,kupë,kupa,glass,glasses,cup,cups,tumbler,bicchiere
filxhan,fincan,findxhan,filxhon,kupë,cup,mug,tazza
qelq,qelqi,xham,xhami,glass,vetro
kristal,kristali,crystal,cristallo
pjatë,pjata,pjat,tanir,sahan,plate,plates,dish,piatto
pjatancë,pjatance,platter,serving plate,vassoio
tas,tasa,çanak,canak,bowl,bowls,ciotola
lugë,luge,spoon,spoons,cucchiaio
pirun,piron,furketë,forke,fork,forks,forchetta
thikë,thika,thik,brisk,knife,knives,coltello
servis,servise,set,takëm,takem,komplet,cutlery,posate
tenxhere,tenxher,tendxhere,kusi,vorbë,pot,pots,pentola,casserole
tigan,tiganj,pan,frying pan,padella
tavë,tava,tepsi,tray,pan,teglia,baking tray
tabaka,sini,sinia,tray,trays,vassoio
vasketë,vasketa,kontenjer,enë,ene,container,containers,tub,vaschetta,contenitore
kuti,box,boxes,kutia,pako,paketë,scatola
paketim,paketime,ambalazh,amballazh,packaging,package,packing,imballaggio
qese,qeskë,kese,çese,trastë,traste,thes,najlon,najllon,çantë,canta,bag,bags,sacchetto,sacco,borsa
kapak,kapakë,kapaku,lid,lids,cover,coperchio
shishe,bocë,boce,botilje,bottle,bottles,bottiglia
pipa,pipë,pipëz,kashtë,straw,straws,cannuccia
doreza,dorëza,dorashka,gloves,glove,guanti
dorezë,dorez,handle,manico
pecetë,peceta,peceto,shami,salvietë,faculeta,fasoleta,facoleta,fazzoletto,napkin,napkins,serviette,tovagliolo
letër,letra,karta,paper,carta
letër higjienike,letër tualeti,toilet paper,carta igienica
tualet,toilet,wc,banjo,banjë,bathroom,nevojtore
peshqir,peshqira,towel,towels,asciugamano
pastrim,pastrues,pastrimi,larje,cleaning,clean,pulizia
higjienë,higjena,higjienik,hygiene,sanitary,igiene
prerje,prerjeje,prerëse,prerese,cutting,cutter,cut,chopping,taglio
dërrasë,derrase,drrasë,dhogë,taliere,board,boards,tagliere
rende,rendë,grirëse,girese,grater,shredder,grattugia
qërues,qëruese,peeler,pelapatate
sitë,sita,kullesë,kulluese,kullore,strainer,sieve,colander,filter,colino,setaccio
shtypëse,presëse,press,presser,masher,crusher,squeezer
rrahëse,rrahese,rrahës,whisk,beater,frusta
garuzhde,kapçe,kapce,ladle,mestolo
skimer,shkumore,shkumëmarrëse,skimmer,schiumarola
spatul,spatula,shpatull,spatola
gërshërë,gershere,gërshanë,scissors,shears,forbici
kapëse,mashë,masha,pinca,darë,tongs,pinze
hapëse,hapës,opener,corkscrew,apribottiglie,cavatappi
tapë,tapa,stopper,cork,tappo
peshore,peshojë,kandar,vagë,scale,scales,bilancia
masë,matës,mates,jigger,measure,measuring,dozator,misurino
shaker,shejker,shaiker,tundës,përzierës,mixer
trazues,përzierës,stirrer,stir,palette
blender,mikser,frullator,frullatore,mixer
mulli,muli,grinder,mill,macinino
termik,termike,thermos,thermal,insulated,termico
mbajtëse,mbajtese,holder,stand,rack,organizer,porta,supporto
shportë,shporta,shport,basket,cestino
kosh,koshi,plehra,mbeturina,bin,trash,garbage,dustbin,wastebin,pattumiera
kovë,kova,bucket,secchio
shampanjere,kovë akulli,ice bucket,champagne bucket,secchiello
dekantues,dekanter,decanter,carafe,karafë,brokë,jug,pitcher,caraffa
tavëll,taketuke,shpërthyese,ashtray,ash tray,posacenere
cigare,duhan,duhani,cigarette,tobacco,smoking,sigaretta
kapuç,kapele,shapka,kësulë,hat,cap,cuffia,cappello
gushore,përparëse,perparese,apron,bib,bibs,grembiule,bavaglino
mbulesë,mbulesa,mësallë,mesalle,tablecloth,table cloth,tovaglia
tavolinë,tavoline,tryezë,sofër,table,tavolo,tabletop
kuzhinë,kuzhina,kuzhin,kitchen,cucina
banak,banaku,bar,counter,bartender,barman,barist,barista,bancone
aksesorë,aksesore,pajisje,vegla,accessories,accessory,tools,equipment,accessori
elektrike,elektrik,electric,elettrico
zgarë,skarë,skara,zgara,grill,barbecue,bbq,griglia
furrë,furre,oven,forno
pjekje,pjek,baking,bake,roasting
brumë,brumi,dough,impasto
formë,forma,kallëp,kallep,mold,mould,shape,stampo
pastiçeri,pasticeri,pastiçerie,pastry,bakery,confectionery,pasticceria
ëmbëlsirë,ëmbëlsira,ëmbësirë,emblsina,ambelsira,tortë,dessert,sweets,cake,dolci,dolce
akullore,akull krem,ice cream,gelato,sladoled
akull,akulli,ice,ghiaccio
kafe,kafja,kafeje,kafes,coffee,espresso,caffe,cafe
çaj,caj,çaji,tea
qumësht,qumesht,tamël,milk,latte,latiere
ujë,uje,uji,water,acqua
birrë,birra,birre,beer,pub
verë,vere,venë,vena,wine,vino
shampanjë,shampanje,champagne,prosecco,flute
alkool,alkooli,pije,raki,alcohol,liquor,drink,drinks,spirits,bevande
lëng,leng,juice,succo,smoothie
koktej,koktejl,koktejlesh,cocktail,cocktails
uiski,uisk,whisky,whiskey,viski
pica,picë,pice,pizza,picerie,pizzeria
bukë,buke,buka,bread,pane
mish,mishi,meat,carne
peshk,peshku,fish,pesce
midhje,midhjesh,goca deti,mussel,mussels,oyster,shellfish,cozze
perime,zarzavate,vegetables,veggies,verdure
fruta,frutash,pemë,fruit,fruits,frutta
agrume,agrumesh,limon,portokall,citrus,lemon,agrumi
pjepër,pjeper,shalqi,melon
djathë,djath,kaçkaval,kackavall,cheese,formaggio
hudhër,hudhra,hurdhë,garlic,aglio
vezë,veze,ve,voe,egg,eggs,uova
patate,patatina,kërtollë,kartolla,potato,potatoes,fries,french fries,chips,patatine
fritura,friturë,skuqje,skuq,frying,fryer,fritto
supë,supe,çorbë,corbe,soup,zuppa,brodo
sallatë,sallate,sallata,salad,insalata
salcë,salce,sos,sauce,ketchup,majonezë,salsa
salciere,sauce cup,dip,ramekin
erëza,ereza,spice,spices,spezie
kripë,kripe,krypë,kryp,salt,sale
piper,biber,pepper,pepe
vaj,vaji,uthull,vajore,oil,vinegar,olio,oliera,cruet
pasta,makarona,makarona,noodles,spageti,spaghetti
rizoto,rizotoje,risotto,oriz,rice
burger,hamburger
sanduiç,sanduic,sandwich,toast,tost,tramezzini,panino
pita,tortilla,sufllaqe,gyro,piadina,wrap
krepa,crepe,crepes,palaçinka,petulla,pancake
brioshi,brioshe,kroasant,croissant,brioche,cornetto
waffle,vafel,gofre
donut,donuts,dhonats
bakllava,baklava
trilece,trileçe,tres leches
sushi,sushe
baby,bebe,fëmijë,femije,kid,kids,bambini
numër,numra,numrash,number,numbers,numeri
faturë,fature,fatura,kupon,kase,kasë,receipt,bill,invoice,scontrino
rrotull,rulon,rrulo,bobinë,roll,rolls,rotolo
dispenser,sensor,autocut,automatik
alumin,alumini,aluminium,aluminum,folie,foil,staniol,alluminio
pelikola,pelikulë,strec,stretch,cling film,cellofan,plastic wrap,film,pellicola
plastik,plastike,plasmas,plasmasi,plastic,plastica
karton,kartoni,karton,cardboard,carton,cartone
kraft,kraf
dru,druri,drurit,wood,wooden,legno
bambu,bamboo,bambus
inox,çelik,celik,steel,stainless,acciaio
metal,metali,metalik,metalike,metallic,metallo
gize,gizë,gusë,cast iron,ghisa
silikon,silikoni,silicone,silicon
melamin,melamine,melamina
gomë,gome,gominë,gomine,rubber,squeegee,gomma
lopatë,lopata,lopat,shovel,paddle,pizza peel,pala
letër kase,letër kasë,thermal paper,receipt paper,receipt roll,till roll,carta termica
sugarcane,kallam sheqeri,ekologjik,ekologjike,eco,ecologic,biodegradable,compostable,biodegradueshëm
përdorimshe,përdorim,njëpërdorimshe,disposable,single use,usa e getta,monouso
vakum,vakumi,vacuum,sottovuoto
mikrovalë,mikrovale,microwave,microonde
termos,dopio,double wall,dy shtresa
shtresa,shtres,layer,layers,wall
ndarje,ndarjesh,compartment,compartments,sections,scomparti
kate,katëshe,kateshe,tier,tiers
dritare,dritar,window,finestra
shkop,shkopinj,stick,sticks,skewer,bacchette,chopsticks
stikadent,kruajtëse dhëmbësh,dhembesh,toothpick,toothpicks,stuzzicadenti
shampo,shampon,shampoo
xhel,xhel dushi,dush,shower gel,soap,sapun,bagnoschiuma
losion,krem,lotion,cream,crema
hotel,hoteleri,hospitality,albergo
zi,zezë,zeze,zez,zinj,zeza,black,nero
bardhë,bardhe,bardh,white,bianco
kuqe,kuq,red,rosso
gjelbër,gjelber,jeshile,jeshil,green,verde
verdhë,verdhe,yellow,giallo
blu,kaltër,kalter,blue
gri,hiri,grey,gray,grigio
portokalli,orange,arancione
kafe,kafenjtë,brown,marrone
argjend,argjendi,silver,argento
ari,artë,arte,floriri,gold,golden,oro
rozë,roze,pink,rose,rosa
rrumbullakët,rrumbullak,rrethor,rrethore,round,circle,circular,rotondo
katror,katrore,square,quadrato
drejtkëndor,drejtkëndësh,drejtkendesh,drejtkëndëshe,rectangle,rectangular
oval,ovale,ovalle
trekëndor,trekendor,triangle,triangular
zemër,zemer,heart,cuore
lule,flower,flowers,fiore
vogël,vogel,vockël,small,mini,little,piccolo
madh,madhe,large,big,xl,grande
mesatar,mesatare,medium,medio
gjatë,gjat,long,tall,lungo
thellë,thelle,deep,profondo
sheshtë,sheshte,rrafshët,flat,piatto
transparent,transparente,tejdukshëm,clear,trasparente
`.trim().split('\n').map(line=>line.split(',').map(form=>words(form).join(' ')).filter(Boolean));

// Small words that say nothing about the product; ignored when the query has another word.
const FILLER=new Set('me pa per dhe te nje e i se ne nga a an the for with of and or to di da con il la lo per'.split(' '));
// Irregular endings that the stemmer cannot undo.
const IRREGULAR={knives:'knife',leaves:'leaf',shelves:'shelf'};
const ENDINGS=['ave','eve','ren','ve','ja','je','te','it','in','un','at','et','en','n','t','s','a','e','i','u'];
// One form for the Albanian endings (gotë, gota, gotat, gotën → got; letër, letra → letr) and the English plural.
export function stem(word){
 let out=IRREGULAR[word]||word;
 if(/^\d/.test(out))return out;
 if(out.length>4&&/(ss|sh|ch|x)es$/.test(out))out=out.slice(0,-2);
 for(const end of ENDINGS)if(out.length-end.length>=3&&out.endsWith(end)){out=out.slice(0,-end.length);break}
 return out.length>=4?out.replace(/er$/,'r'):out;
}
// How a word sounds to someone who spells it by ear.
export const sound=word=>stem(word).replace(/sch/g,'sc').replace(/ph/g,'f').replace(/ck/g,'k').replace(/xh/g,'x').replace(/gj/g,'x').replace(/sh/g,'s').replace(/zh/g,'z').replace(/ch/g,'c').replace(/dh/g,'d').replace(/th/g,'t').replace(/nj/g,'n').replace(/[qk]/g,'c').replace(/y/g,'i').replace(/w/g,'v').replace(/(.)\1+/g,'$1');

// Letters to change (swapped neighbours count once), stopping early past `max`.
function distance(a,b,max){
 if(Math.abs(a.length-b.length)>max)return max+1;
 let before=[],last=Array.from({length:b.length+1},(_,j)=>j);
 for(let i=1;i<=a.length;i++){
  const row=[i];let low=i;
  for(let j=1;j<=b.length;j++){
   let value=Math.min(last[j]+1,row[j-1]+1,last[j-1]+(a[i-1]===b[j-1]?0:1));
   if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])value=Math.min(value,before[j-2]+1);
   row[j]=value;low=Math.min(low,value);
  }
  if(low>max)return max+1;
  before=last;last=row;
 }
 return last[b.length];
}
const slack=word=>/\d/.test(word)||word.length<4?0:word.length<8?1:2;
// A typo: the whole word, or the start of a longer one (the visitor is still typing). The first letter must be right for short words.
function typo(query,word){
 const max=slack(query);
 if(!max||(query.length<6&&query[0]!==word[0]))return false;
 return distance(query,word,max)<=max||(word.length>query.length&&query.length>=5&&distance(query,word.slice(0,query.length),1)<=1);
}

/* ---------- the product side ---------- */
const word=text=>({w:text,s:stem(text),p:sound(text)});
const cache=new Map();
const list=text=>{let found=cache.get(text);if(!found){if(cache.size>4000)cache.clear();cache.set(text,found=words(text).map(word))}return found};
// Sizes written one way, so "1.5 l" = "1500ml" = "1500 cc" and "30cm" = "300 mm". "30 x 40 cm" holds both 30 cm and 40 cm.
const UNITS={ml:['ml',1],cc:['ml',1],cl:['ml',10],l:['ml',1000],lt:['ml',1000],litra:['ml',1000],liter:['ml',1000],litre:['ml',1000],litres:['ml',1000],liters:['ml',1000],mm:['mm',1],cm:['mm',10],m:['mm',1000],g:['g',1],gr:['g',1],kg:['g',1000],oz:['oz',1]};
const MEASURE=new RegExp(String.raw`((?:\d+(?:\.\d+)?\s*(?:mm\s*)?[x×*]\s*)*\d+(?:\.\d+)?)\s*(${Object.keys(UNITS).join('|')})(?![a-z])`,'g');
const measures=text=>[...fold(text).replace(/(\d),(?=\d)/g,'$1.').matchAll(MEASURE)].flatMap(([,amounts,unit])=>amounts.match(/\d+(?:\.\d+)?/g).map(amount=>Math.round(Number(amount)*UNITS[unit][1]*100)/100+UNITS[unit][0]));
const compact=text=>fold(text).replace(/[^\p{L}\d]/gu,'');
const generic=/^sipas katalogut$/i;
function indexOf(product){
 const note=generic.test(product.note||'')?'':(product.note||'');
 const options=[...(product.variants||[]),...(product.colors||[]),propertyText(product)].filter(Boolean).join(' · ');
 const codes=allCodes(product);
 const name=list(String(product.name||'')),category=list(String(product.category||''));
 const detail=list([options,product.description,note,...codes].filter(Boolean).join(' · '));
 return {name,category,options:list(options),detail,codes:codes.map(compact),measures:new Set(measures([product.name,options,product.description,note].join(' · '))),
  squeezed:[compact(product.name||''),compact([product.name,product.category,options,product.description,note,...codes].join(' '))]};
}

/* ---------- the query side ---------- */
const forms=GROUPS.map(group=>group.map(form=>({form,parts:form.split(' ').map(word)})));
const byKey=new Map(),bySound=new Map();
const add=(map,key,group)=>{const found=map.get(key)||new Set();found.add(group);map.set(key,found)};
forms.forEach((group,i)=>{for(const {form,parts} of group){add(byKey,form,i);if(parts.length===1){add(byKey,parts[0].s,i);add(bySound,parts[0].p,i)}else add(bySound,parts.map(part=>part.p).join(' '),i)}});
// Which meanings a typed word (or two) can have, each with the strength of the guess.
function meanings(text){
 const parts=words(text),found=new Map(),take=(groups,level)=>{for(const i of groups||[])if(!found.has(i))found.set(i,level)};
 take(byKey.get(parts.join(' ')),2);
 if(parts.length===1){
  const only=word(parts[0]);
  if(!found.size)take(byKey.get(only.s),2);
  if(!found.size&&only.w.length>=4)for(const [key,groups] of byKey)if(key.startsWith(only.w))take(groups,2);   // still typing "knif"
  if(!found.size)take(bySound.get(only.p),1);
  if(!found.size&&slack(only.w))for(const [key,groups] of byKey)if(!key.includes(' ')&&key[0]===only.w[0]&&typo(only.w,key))take(groups,0);
 }else take(bySound.get(parts.map(word).map(part=>part.p).join(' ')),1);
 return found;
}
// The query as units: a known pair of words ("ice cream", "toilet paper") is one unit, every other word is its own.
function units(query){
 let parts=words(query);
 const kept=parts.filter(part=>!FILLER.has(part));
 const out=[];
 // Two known words written as one ("wineglass") are read as two.
 parts=parts.flatMap(part=>{
  if(part.length<6||byKey.has(part)||byKey.has(stem(part)))return [part];
  for(let at=3;at<=part.length-3;at++)if(byKey.has(part.slice(0,at))&&byKey.has(part.slice(at)))return [part.slice(0,at),part.slice(at)];
  return [part];
 });
 for(let i=0;i<parts.length;i++){
  if(/^\d/.test(parts[i])&&Object.hasOwn(UNITS,parts[i+1]||'')){out.push({text:parts[i]+parts[i+1],size:true});i++;continue}
  const pair=i+1<parts.length?parts[i]+' '+parts[i+1]:'';
  if(pair&&byKey.has(pair)){out.push({text:pair,pair:true});i++;continue}
  if(FILLER.has(parts[i])&&kept.length)continue;
  out.push({text:parts[i]});
 }
 return out.map(unit=>{
  if(unit.size)return {...unit,own:[],synonyms:[],amount:measures(unit.text)[0]};
  const own=words(unit.text).map(word),known=byKey.has(own.map(part=>part.w).join(' '));
  const synonyms=[...meanings(unit.text)].flatMap(([i,level])=>forms[i].map(form=>({parts:form.parts,level})));
  return {...unit,own,synonyms,known};
 });
}

/* ---------- matching ---------- */
// Strength of one typed word against one product word: [level, how good], or null. Numbers are never guessed at.
function hit(q,t){
 if(q.w===t.w)return [2,1.2];
 if(/^\d/.test(q.w))return t.w.startsWith(q.w)?[1,.8]:null;
 if(t.w.startsWith(q.w))return [2,1];
 if(q.s===t.s&&q.w.length>=3)return [2,1];
 if(q.w.length>=4&&t.w.includes(q.w))return [2,.7];
 if(q.p.length>=3&&(q.p===t.p||(q.p.length>=4&&t.p.startsWith(q.p))))return [1,1];
 if(typo(q.w,t.w))return [0,1];
 return null;
}
// A synonym must be the whole word (any ending), never just its first letters.
const same=(s,t)=>s.w===t.w||(s.w.length>=3&&s.s===t.s)||(s.w.length>=5&&t.w.startsWith(s.w));
// Best [level, score] of one unit in one product; a name counts most, then the category, then the options and the text.
function score(unit,index){
 let best=null;
 const offer=(level,points)=>{if(!best||level>best[0]||(level===best[0]&&points>best[1]))best=[level,points]};
 if(unit.size)return index.measures.has(unit.amount)?[2,60]:null;
 const text=unit.own.map(part=>part.w).join('');
 for(const [field,weight] of [[index.name,100],[index.category,45],[index.detail,25]]){
  if(unit.own.length===1){
   // A word that is itself a known one ("whisk") counts less as the mere start of another ("whisky").
   for(const t of field){const found=hit(unit.own[0],t);if(found)offer(found[0],weight*found[1]*(unit.known&&t.w!==unit.own[0].w&&t.s!==unit.own[0].s?.55:1))}
  }else if(unit.own.every(q=>field.some(t=>same(q,t))))offer(2,weight*1.2);
 }
 for(const [field,weight] of [[index.name,80],[index.category,35],[index.options,20]])
  for(const {parts,level} of unit.synonyms)if(parts.every(s=>field.some(t=>same(s,t))))offer(level,parts.every(s=>field.some(t=>s.w===t.w))?weight:weight*.85);
 // Written together or apart ("hotdog", "PJ2041", "GN 1/2").
 const joined=unit.pair?compact(unit.text):text;
 if(joined.length>=(/\d/.test(joined)?3:5)){
  if(!best&&index.squeezed[0].includes(joined))offer(2,70);
  else if(index.codes.some(code=>code.includes(joined)))offer(2,90);
  else if(index.squeezed[1].includes(joined))offer(unit.own.length>1||/\d/.test(joined)?2:1,15);
 }
 return best;
}

// The products that answer the query, best first: [{product, score}]. Every word has to match;
// when no product has them all, those with the most words are returned instead (partial), so a near miss still shows something.
export function rankProducts(products,query,{partial=true}={}){
 const asked=units(query);
 if(!asked.length)return String(query??'').trim()?[]:products.map(product=>({product,score:0}));
 const rows=products.map((product,at)=>({product,at,index:indexOf(product)}));
 // A product code typed with any spacing or dashes ("25-3040", "dm 790") is looked up whole.
 const code=compact(query);
 if(/\d/.test(code)&&code.length>=4&&!measures(query).length){
  const exact=rows.filter(row=>row.index.codes.some(own=>own.includes(code))||row.index.squeezed[1].includes(code));
  if(exact.length)return exact.map(({product})=>({product,score:90,lead:false}));
 }
 for(const row of rows)row.hits=asked.map(unit=>score(unit,row.index));
 const need=asked.map((_,i)=>Math.max(-1,...rows.map(row=>row.hits[i]?row.hits[i][0]:-1)));
 for(const row of rows){
  row.hits=row.hits.map((found,i)=>found&&found[0]>=(need[i]===1?0:need[i])?found:null);   // a sound-alike and a typo are both guesses, so both show
  row.matched=row.hits.filter(Boolean).length;
  // Is the thing itself what was asked for ("Gota …") rather than something for it ("Mbajtëse për Gota")?
  const head={...row.index,name:row.index.name.slice(0,1),category:[],detail:[],options:[],codes:[],measures:new Set(),squeezed:['','']};
  row.lead=asked.some((unit,i)=>row.hits[i]&&score(unit,head)?.[0]===row.hits[i][0]);
  row.score=row.hits.reduce((sum,found)=>sum+(found?found[1]:0),0)/asked.length;
  const whole=compact(query);
  if(asked.length>1&&whole.length>=3&&row.index.squeezed[0].startsWith(whole))row.score+=40;
  else if(asked.length>1&&whole.length>=3&&row.index.squeezed[0].includes(whole))row.score+=20;
 }
 const most=Math.max(0,...rows.map(row=>row.matched));
 if(!most||(!partial&&most<asked.length))return [];
 // A near miss has to share a real word: a lone number or one or two letters ("1 …", "… b") says nothing about the product.
 const real=row=>row.hits.some((found,i)=>found&&(asked[i].size||!/^(\d+(\.\d+)?|.{1,2})$/.test(asked[i].text)));
 return rows.filter(row=>row.matched===most&&(most===asked.length||real(row))).sort((a,b)=>b.score-a.score||b.lead-a.lead||a.at-b.at).map(({product,score,lead})=>({product,score,lead}));
}

// What a page shows for its search box and category button. A search that finds nothing inside the chosen category looks through the whole catalogue.
// Results come grouped by how well they match (in the name, then the category, then the text); inside a group the page's own order stands, and out of stock stays last.
export function findProducts(products,{query='',category=''}={}){
 const inside=category?products.filter(product=>product.category===category):products;
 if(!String(query).trim())return inside;
 let ranked=rankProducts(inside,query);
 if(!ranked.length&&category)ranked=rankProducts(products,query);
 const band=value=>value>=75?3:value>=60?2:value>=30?1:0;
 const place=new Map(products.map((product,at)=>[product,at]));
 return ranked.sort((a,b)=>Number(isSoldOut(a.product))-Number(isSoldOut(b.product))||band(b.score)-band(a.score)||b.lead-a.lead||place.get(a.product)-place.get(b.product)).map(row=>row.product);
}

// The plain filter for the CMS lists: the products that match, in the order they were given (that order can be dragged there).
export function matching(products,query){
 if(!String(query??'').trim())return products;
 const found=new Set(rankProducts(products,query).map(row=>row.product));
 return products.filter(product=>found.has(product));
}
