/* Kirsty's outfit engine: builds outfits around one chosen piece.
   Rules come from her styling sessions: friendly colour clashes, mixed pattern types
   (two patterns must share a colour, differ in scale, and one leads),
   no navy or plain white with the red/blue striped skirt, no forest green with tomato red. */
(function(){
const FAM_WORDS=[
 ["wine",["burgundy","wine","oxblood","plum","maroon","beet"]],["navy",["navy"]],["forest",["forest","bottle","olive","khaki"]],["mint",["mint","sage"]],
 ["coral",["coral","salmon","peach"]],["lilac",["lilac","lavender","purple"]],
 ["sky",["sky","pale blue","light blue","baby blue","aqua","chambray","turquoise","teal"]],
 ["blue",["cornflower","cobalt","mid blue","mid-blue","blue"]],
 ["pink",["pink","magenta","rose","fuchsia"]],["red",["red","tomato","cherry"]],
 ["orange",["orange","tangerine","rust","cinnamon","burnt","terracotta"]],["yellow",["yellow","butter","lemon","mustard","ochre"]],
 ["green",["green","emerald","kelly","apple","jade","lime","chartreuse"]],["brown",["brown","chocolate"]],
 ["tan",["tan","camel","oatmeal","natural","beige","stone","taupe","gold"]],["cream",["cream","ecru","ivory","off-white"]],
 ["white",["white"]],["black",["black"]],["grey",["grey","gray","charcoal","silver"]],["denim",["denim"]],["multi",["multicolour","multi"]]
];
function fam(c){c=String(c).toLowerCase();
  if(c.includes("denim")&&!c.includes("white")&&!c.includes("black"))return "denim";
  if(c.includes("white denim"))return "white"; if(c.includes("black denim"))return "black";
  for(const [f,ws] of FAM_WORDS) if(ws.some(w=>c.includes(w))) return f; return null;}
const NEUTRAL=new Set(["white","cream","tan","grey","denim","black"]);
const NAME={red:"red",pink:"pink",coral:"coral",orange:"orange",yellow:"yellow",mint:"mint",green:"green",forest:"dark green",sky:"sky blue",blue:"blue",navy:"navy",lilac:"lilac",brown:"chocolate brown",wine:"burgundy"};
const M={};function set(a,b,v){M[a+"|"+b]=v;M[b+"|"+a]=v;}
[["red","pink",3],["red","coral",0],["red","orange",-2],["red","yellow",2],["red","mint",1],["red","green",-1],["red","forest",-3],["red","sky",3],["red","blue",3],["red","navy",1],["red","lilac",0],["red","brown",2],
 ["pink","coral",1],["pink","orange",3],["pink","yellow",3],["pink","mint",3],["pink","green",3],["pink","forest",1],["pink","sky",2],["pink","blue",2],["pink","navy",2],["pink","lilac",1],["pink","brown",2],
 ["coral","orange",1],["coral","yellow",1],["coral","mint",3],["coral","green",2],["coral","forest",1],["coral","sky",3],["coral","blue",2],["coral","navy",2],["coral","lilac",1],["coral","brown",2],
 ["orange","yellow",1],["orange","mint",3],["orange","green",3],["orange","forest",1],["orange","sky",2],["orange","blue",3],["orange","navy",2],["orange","lilac",3],["orange","brown",2],
 ["yellow","mint",1],["yellow","green",1],["yellow","forest",0],["yellow","sky",3],["yellow","blue",3],["yellow","navy",2],["yellow","lilac",3],["yellow","brown",3],
 ["mint","green",0],["mint","forest",-1],["mint","sky",2],["mint","blue",2],["mint","navy",3],["mint","lilac",2],["mint","brown",2],
 ["green","forest",0],["green","sky",2],["green","blue",3],["green","navy",2],["green","lilac",1],["green","brown",2],
 ["forest","sky",0],["forest","blue",1],["forest","navy",0],["forest","lilac",0],["forest","brown",2],
 ["sky","blue",1],["sky","navy",1],["sky","lilac",1],["sky","brown",2],["blue","navy",0],["blue","lilac",1],["blue","brown",2],
 ["navy","lilac",1],["navy","brown",2],["lilac","brown",1],
 ["wine","pink",3],["wine","lilac",2],["wine","green",2],["wine","mint",2],["wine","forest",2],["wine","sky",1],["wine","red",1],["wine","coral",1],["wine","orange",0],["wine","yellow",1],["wine","navy",1],["wine","blue",1],["wine","brown",2]].forEach(x=>set(...x));
function pair(a,b){
  if(a==="multi"||b==="multi")return 1;
  if(a===b)return NEUTRAL.has(a)?0.5:1;
  const na=NEUTRAL.has(a),nb=NEUTRAL.has(b);
  if(na&&nb){if((a==="black"&&b==="navy")||(a==="navy"&&b==="black"))return -1;return 0.5;}
  if(na||nb){const n=na?a:b,c=na?b:a;if(n==="black"&&c==="navy")return -1;if(n==="black"&&c==="brown")return 0;return 1;}
  return M[a+"|"+b]??0.5;}
const lc=it=>(it.name+" "+(it.notes||"")+" "+(it.pattern||"")).toLowerCase();
function families(it){if(!it._f){const s=new Set();(it.colours||[]).forEach(c=>{const f=fam(c);if(f)s.add(f);});it._f=[...s];}return it._f;}
function mainFams(it){return families(it).slice(0,2);}
function pkind(it){const p=String(it.pattern||"").toLowerCase();if(/^solid/.test(p))return null;
  if(/stripe|breton/.test(p))return "stripe"; if(/gingham|check|tartan|plaid|windowpane|checker/.test(p))return "check";
  if(/leopard/.test(p))return "animal"; if(/dot|spot/.test(p))return "dot";
  if(/floral|flower|daisy|rose|tulip|folk/.test(p))return "floral";
  if(/print|embroider|penguin|tile|geometric|jacquard|medallion|lobster|graphic/.test(p))return "print";
  return null;}
const KIND={stripe:"stripes",check:"check",animal:"leopard",dot:"spots",floral:"florals",print:"print"};
function pscale(it){const p=lc(it);if(it.pscale)return it.pscale;if(/micro|fine|small|pin |ditsy|tiny|mini |pinstripe|seersucker/.test(p))return 1;
  if(/jumbo|wide|large|big|bold|oversized|tropical|palm|leaf|graphic|logo|slogan|placement|border/.test(p))return 3;return 2;}
/* Pattern mixing (her pattern-clash guide): share a colour, mix the scale (one big, one small), one main pattern.
   The main pattern is the bigger-scale one; if equal, the piece showing most (dress, outer layer, bottoms) leads. */
const AREA={dresses:4,playsuits:4,outerwear:3,skirts:2.5,trousers:2.5,jeans:2.5,shorts:2,knitwear:2,tops:1.5};
function patMix(x,y){const fx=families(x),fy=families(y),shared=fx.filter(f=>f!=="multi"&&fy.includes(f));
  const sx=pscale(x),sy=pscale(y);const main=sx!==sy?(sx>sy?x:y):((AREA[x.category]||1)>=(AREA[y.category]||1)?x:y);
  return {shared,diffScale:sx!==sy,main,support:main===x?y:x};}
function formality(it){const s=lc(it);
  if(it.category==="shoes"){if(/kitten|heeled|heel/.test(s))return 3;if(/knee-high|knee boots/.test(s))return 2.3;if(/doc/.test(s))return 1.6;if(/sneaker|gazelle/.test(s))return 1.2;return 1.8;}
  if(/band tee|sweatshirt|track|crochet|guns/.test(s))return 1.1;
  if(it.category==="shorts")return 1.3;
  if(/\btee\b|t-shirt|tank|polo/.test(s))return 1.6;
  if(/dress pants|blazer|velvet|sequin|satin|silk|broderie|cutwork|midi dress|maxi|appliqué|turtleneck|mock-neck|lace|feather|guipure|cowl|off-shoulder|mesh|metallic|jacquard|slip|chiffon|sequin|beaded|strapless|bandeau/.test(s))return 2.9;
  if(/jeans|denim|cord/.test(s))return 1.7;
  return 2.2;}
const OCC={"Everyday":1.6,"Lunch out":2.1,"Dinner out":2.7,"Smart casual":2.5,"Travel":1.6,"Holiday":1.8,"Special occasion":3};
const sleeveless=it=>/sleeveless|tank|halter|vest|cami|strapless|racer/.test(lc(it));
const isVest=it=>(it.category==="knitwear"&&/vest/.test(lc(it)))||/waistcoat/.test(lc(it));
const longSleeve=it=>/long-sleeve|long sleeve|three-quarter sleeve|long balloon|turtleneck|jumper|sweat|funnel|cardigan|blazer|jacket|coat/.test(lc(it));
// A busy piece (Ghanda checkerboard cardigan) only goes with block colours: no second pattern of any kind.
const busyClash=ps=>{const cl=ps.filter(p=>p&&!["shoes","bags","accessories"].includes(p.category));return cl.some(p=>p.busy)&&cl.filter(p=>pkind(p)).length>1;};
const HEAVY=/jumper|sweater|sweat|fleece|turtleneck|roll-neck|mock-neck|funnel|cardigan|blazer|jacket|coat|puffer|parka|poncho|cape|\bwool|\bcords?\b|corduroy|velvet|boucl|tweed|felt|ponte|boots?\b|clogs?\b|moccasin/;
function tempOk(it,tmax){if(tmax==null||!it)return true;const c=it.category,t=lc(it);
  if(["bags","accessories","activewear"].includes(c))return true;
  const tf=t+" "+(it.fabric||"").toLowerCase();
  /* Kirsty's lines: above 21 no long sleeves (shirts included), above 23 no jeans (denim skirts and shorts are fine). */
  const longSl=longSleeve(it)||(/shirt|blouse/.test(t)&&!/short[- ](cuffed )?sleeve|sleeveless|cap sleeve|puff|flutter|tee|t-shirt/.test(t));
  if(tmax>21){
    if(c==="outerwear")return false;
    if(HEAVY.test(t)&&!(sleeveless(it)&&!/wool|fleece|boucl|velvet|cord/.test(t)))return false;
    if(["tops","knitwear","dresses","playsuits"].includes(c)&&longSl)return false;}
  if(tmax>23&&c==="trousers"&&/jean|denim|chambray/.test((it.name+" "+(it.fabric||"")+" "+(it.pattern||"")).toLowerCase()))return false;
  if(tmax>=26){
    /* Hot day: only light fabrics on the legs. */
    if(c==="trousers"&&(/twill|chino|cargo|utility|cord|suiting|ponte|legging|wool|canvas/.test(tf)||!/linen|bamboo|silk|viscose|rayon|lyocell|tencel|cupro|voile|gauze|cheesecloth|crepe|chiffon|drawstring/.test(tf)))return false;
    if(c==="knitwear"&&!sleeveless(it))return false;
    if((c==="skirts"||c==="shorts")&&/knit|wool|cord|ponte|suede|leather|velvet|tweed/.test(tf))return false;}
  if(tmax<18&&c==="shorts")return false;
  return true;}
/* How well a piece suits a warm day: shorts, skirts, sleeveless and linen float up; long sleeves and trousers sink. */
function warmScore(it){if(!it)return 0;const c=it.category,t=lc(it)+" "+(it.fabric||"").toLowerCase();let s=0;
  if(c==="shorts")s+=3;else if(c==="skirts")s+=2;else if(c==="dresses"||c==="playsuits")s+=sleeveless(it)?3:2;
  else if(c==="tops")s+=sleeveless(it)?2:/long|shirt/.test(t)&&!/short-sleeve|short sleeve/.test(t)?-1:1;
  else if(c==="knitwear")s-=1;else if(c==="trousers")s+=/crop|culotte|3\/4/.test(t+" "+(it.hem||"")+" "+(it.sub||""))?0.5:-0.5;
  if(/linen|cheesecloth|voile|gauze|seersucker|broderie|eyelet/.test(t))s+=1;
  return s;}
const isWarmLayer=it=>it.category==="outerwear"||(it.category==="knitwear"&&/cardigan/.test(lc(it)));
const isUnder=it=>(it.category==="tops"||it.category==="knitwear")&&/basic-white-tee|basic-white-fitted-tee|basic-black-tee|basic-grey-tee|basic-black-relaxed-tee|basic-grey-relaxed-tee|basic-white-ls-crew|basic-pale-pink-ls|basic-white-linen|basic-black-turtleneck|fleece-turtleneck|uniqlo-light-blue-turtleneck|mock-neck|stripe long-sleeve|breton long-sleeve|navy-stripe-long/.test(it.id+" "+lc(it))&&!sleeveless(it);
const inSeason=(it,season)=>!it.seasons||!it.seasons.length||it.seasons.includes(season);
const short=it=>it.name.replace(/^(Gingham|Stripe|Dots) No\. \d+: /,"").replace(/^(Gorman|Boden|Zara|COS|Sportsgirl|Ghanda|Marcs|Sass|Alessandra|Country Road|Mimco|Witchery|New Look|M&S|Primark) /,"").replace(/^./,c=>c.toLowerCase());


/* Kirsty's own pattern rules (soft: they push ideas up or down, they don't forbid).
   1. A busy patterned shirt goes with plain jeans, trousers or skirt.
   2. A patterned vest goes over a plain white tee or shirt.
   3. A patterned shirt can go under a plain vest, with plain jeans or trousers. */
const isShirt=it=>(it.category==="tops")&&/shirt\b|blouse|popover/i.test(it.name)&&!/t-shirt|tee/i.test(it.name);
const patShirt=it=>isShirt(it)&&!!pkind(it);
/* A plain button shirt worn open over a tee or tank, like a light jacket. */
const isOver=it=>!!it.overshirt;
/* Crew-neck T-shirts: the only thing a shirt worn as outerwear goes over. */
const crewTee=it=>it.category==="tops"&&/\btee\b|t-shirt/i.test(it.name)&&!/v-neck|v neck|mock|polo|boat|scoop|halter|tank|cropped|crop top/i.test(it.name+" "+(it.notes||""))&&(!pkind(it)||/stripe/i.test(it.pattern||""));
/* Tanks work under a shirt layer too. */
const layerTank=it=>["tops","knitwear"].includes(it.category)&&/\btank\b|singlet/i.test(it.name)&&!/halter|crop/i.test(it.name)&&(!pkind(it)||/stripe|rib|trim/i.test(it.pattern||""));
const layerBase=it=>crewTee(it)||layerTank(it);
const openTee=it=>layerBase(it)&&!longSleeve(it);
const shirtLayer=l=>isOver(l)||(l.category==="outerwear"&&/shirt/i.test(l.name));
/* Kirsty doesn't wear a cardigan over a jumper. */
const isCardi=l=>/cardigan/i.test(l.name+" "+l.id)||(l.category==="knitwear"&&isWarmLayer(l));
const isJumper=p=>p.category==="knitwear"&&!isWarmLayer(p)&&!isVest(p)&&subOf(p,"knitwear")==="jumper";
const baseLayer=l=>/cardigan|blazer|knit jacket/i.test(l.name)||shirtLayer(l);
const onePiece=d=>d&&d.category==="dresses"&&/playsuit|jumpsuit/i.test(d.name)?(/playsuit/i.test(d.name)?"play":"jump"):null;
const jsUnder=t=>t.category==="tops"&&/\btee\b|t-shirt|breton/i.test(t.name)&&!/crop|polo|tank|cami|sleeveless/i.test(t.name)&&!sleeveless(t)&&(!pkind(t)||/strip/i.test((t.pattern||"")+" "+t.name));
const jacketL=l=>l.category==="outerwear"&&!shirtLayer(l)&&!/poncho|cape\b|vest|gilet/i.test(l.name);
const onePieceLayerOk=(ps,l)=>{const k=ps.map(onePiece).find(Boolean);if(!k)return true;return k==="play"?(jacketL(l)||isCardi(l)):jacketL(l);};
const layerOk=(ps,l)=>onePieceLayerOk(ps,l)&&!(/poncho|cape\b/i.test(l.name)&&/turtleneck|mock/i.test(l.name)&&ps.some(p=>p!==l&&/turtleneck|mock[- ]neck|funnel|hood/i.test(p.name+" "+(p.notes||""))))&&!(isCardi(l)&&ps.some(p=>p!==l&&isJumper(p)))&&(!shirtLayer(l)||ps.every(p=>p===l||!["tops","knitwear"].includes(p.category)||layerBase(p)));
/* A collared shirt can sit under a crew or scoop-neck dress with the collar showing. */
const collarShirt=it=>isShirt(it)&&(isOver(it)||/collar/i.test((it.notes||"")+it.name))&&!/band collar|band-collar|collarless|cropped|crop top|popover|open collar/i.test((it.notes||"")+it.name)&&!sleeveless(it);
const collarDress=d=>d.category==="dresses"&&(!!d.underShirts||!d.overTop&&!/1950s|pinafore|maxi|halter|strapless|one-shoulder|wrap|shirt dress|v-neck|v neck|slip|playsuit|jumpsuit|sequin|tulle|turtleneck|appliqu|cut-out|mock|stand collar|lace|feather|cowl|off-shoulder|off-the-shoulder|guipure|funnel|boat neck|mesh/i.test(d.name+" "+(d.notes||"")));
const underOk=(d,t)=>!d.underShirts||(!pkind(t)&&d.underShirts.includes(families(t)[0]));
const shortShirt=it=>isShirt(it)&&!pkind(it)&&/short sleeve|short-sleeve|short cuffed sleeve/i.test((it.notes||"")+" "+it.name);
/* A crew-neck jumper or sweatshirt worn over a collared shirt, collar and cuffs showing. */
const crewJumper=it=>it.category==="knitwear"&&!isWarmLayer(it)&&subOf(it,"knitwear")==="jumper"&&!/turtleneck|funnel|mock neck|mock-neck|polo neck|roll neck|boat neck|boat-neck/i.test(it.name+" "+(it.notes||""));
const jsOk=(j,sh)=>!pkind(j)||!pkind(sh);
/* A short-sleeve tee (plain, striped or graphic) worn over a long-sleeve collared shirt, collar and cuffs out. In saved outfits the piece listed first is the one on top. */
const teeOver=it=>it.category==="tops"&&/\btee\b|t-shirt/i.test(it.name)&&!/v-neck|v neck|mock|polo|boat|scoop|halter|tank|cropped|crop top/i.test(it.name+" "+(it.notes||""))&&!longSleeve(it)&&(!pkind(it)||/stripe|graphic|print|logo|slogan/i.test(it.pattern||""));
const shirtUnder=it=>collarShirt(it)&&subOf(it,"tops")==="lsshirt";
const teeShirtOk=(t,sh)=>!(pkind(t)&&pkind(sh));
const openShirtOn=ps=>{const sh=ps.find(isOver),b=ps.find(p=>p!==sh&&layerBase(p));return !!(sh&&b&&ps.indexOf(sh)<ps.indexOf(b));};
function layerTip(ps){const base=ps.find(p=>teeOver(p)||layerBase(p)),sh=ps.find(p=>collarShirt(p)&&p!==base);if(!base||!sh)return "";
  if(ps.indexOf(base)<ps.indexOf(sh))return teeOver(base)&&shirtUnder(sh)?`Wear the ${base.name} over the ${sh.name}, collar out, shirt cuffs rolled over the tee sleeves.`:"";
  return isOver(sh)||shirtLayer(sh)?`Wear the ${sh.name} open over the ${base.name}.`:"";}
const lsPatShirt=it=>patShirt(it)&&longSleeve(it)&&/collar/i.test(it.notes||"");
const BOT=["skirts","trousers","shorts"];
function kRules(ps){let s=0;const cl=ps.filter(p=>!["shoes","bags","accessories"].includes(p.category));
  const vest=cl.find(isVest),bots=cl.filter(p=>BOT.includes(p.category));
  for(const sh of cl.filter(patShirt)){for(const b of bots)s+=pkind(b)&&sh.setWith!==b.id?-8:1;if(vest)s+=pkind(vest)?-8:1;}
  if(vest&&pkind(vest)){const und=cl.filter(p=>p!==vest&&(p.category==="tops"||p.category==="knitwear")&&!isWarmLayer(p));
    for(const u of und){if(pkind(u))s-=8;else if(families(u)[0]==="white"||families(u)[0]==="cream")s+=1.5;else s-=0.5;}}
  return s;}

/* Per-piece pairing rules Kirsty gave: which bottoms or tops a piece goes with. Its own matching-set piece is always allowed. */
const isDenim=it=>/denim|jean/i.test(it.name+" "+(it.fabric||""));
const PAIR_RULES={
 denimBottoms:{cat:["skirts","trousers","shorts"],ok:b=>isDenim(b)&&["denim","white","sky","blue"].includes(families(b)[0])},
 whiteTeeShirt:{cat:["tops","knitwear"],ok:(t,ps)=>(isShirt(t)&&(isDenim(t)||/chambray/i.test(t.name+" "+(t.fabric||"")))&&["sky","blue","denim"].includes(families(t)[0])&&!/dark|indigo/i.test(t.name+" "+(t.colours||[]).join(" "))&&ps.some(x=>x!==t&&x.category==="tops"&&/tee|t-shirt/i.test(x.name)&&["white","cream"].includes(families(x)[0])&&!/stripe/i.test(x.name)))||t.category==="tops"&&/tee|t-shirt|shirt/i.test(t.name)&&["white","cream"].includes(families(t)[0])&&!/stripe|check|gingham/i.test(t.name)&&!isVest(t)},
 plainTops:{cat:["tops","knitwear"],ok:t=>!pkind(t)&&!/sequin|embroid|appliqu|bead|lace|feather|guipure|print|floral|spot|dot/i.test(t.name+" "+(t.pattern||"")+" "+(t.fabric||""))},
 neutralBottoms:{cat:["skirts","trousers","shorts"],ok:b=>["black","white","denim","cream"].includes(families(b)[0])&&!pkind(b)}};
function pairOk(ps){for(const it of ps){const r=it.pairRule&&PAIR_RULES[it.pairRule];if(!r)continue;
  for(const o of ps){if(o===it||o.id===it.setWith||!r.cat.includes(o.category)||isWarmLayer(o))continue;if(!r.ok(o,ps))return false;}}return true;}

/* Dress code: a dressy outfit (lace, feathers, a fitted black dress, or a dinner or special-occasion ask) gets heels, loafers or boots and a smart bag or layer, not sneakers and a denim jacket. */
const DRESSY_OCC=/dinner|special|smart/i;
const EVE_RX=/\b(sequin|satin|silk|velvet|lace|feather|guipure|metallic|beaded|chiffon|slip|cowl|off-shoulder|strapless|bandeau|tulle|taffeta|organza|dressy)/;
function dressCode(ps,ctx){const cl=ps.filter(p=>!["shoes","bags","accessories"].includes(p.category));if(!cl.length)return 0;
  const fm=Math.max(...cl.map(formality)),occ=DRESSY_OCC.test((ctx&&ctx.occ)||"");const eve=occ||cl.some(p=>/\b(dressy|sequin|tulle|beaded|satin)/.test(lc(p))||(EVE_RX.test(lc(p))&&formality(p)>=3));
  const eb=ps.some(p=>p.category==="bags"&&p.evening);if(eb&&!eve)return -9;if(fm<2.9&&!occ)return 0;
  const lvl=occ&&/special/i.test(ctx.occ)?1.5:1;let s=0;
  for(const p of ps){const t=lc(p);
    if(p.category==="shoes"){if(/sneaker|samba|gazelle|adidas|doc|slide|thong/.test(t))s-=8*lvl;else if(/heel|mule|kitten/.test(t))s+=4*lvl;else if(/loafer|boot|ballet|flat/.test(t))s+=1.5;}
    else if(p.category==="bags"){if(p.evening)s+=(eve?4:0)*lvl;else if(/clutch/.test(t))s+=3*lvl;else if(/canvas|wristlet|pouch|crossbody/.test(t))s-=2*lvl;else if(/black/.test(t))s+=1;}
    else if(isWarmLayer(p)){if(/denim|track|quilted|padded|field|scout|uniform|chore|cord/.test(t))s-=6*lvl;else if(/blazer|leather|coat|fine/.test(t))s+=2;}}
  return s;}
function score(pieces,ctx){
  const clothes=pieces.filter(p=>p.category!=="shoes"&&p.category!=="bags");
  let s=0,n=0,best=null;
  for(let i=0;i<pieces.length;i++)for(let j=i+1;j<pieces.length;j++){
    const w=(pieces[i].category==="shoes"||pieces[j].category==="shoes")?0.5:1;
    for(const a of mainFams(pieces[i]))for(const b of mainFams(pieces[j])){const v=pair(a,b);s+=v*w;n+=w;
      if(!NEUTRAL.has(a)&&!NEUTRAL.has(b)&&a!==b&&a!=="multi"&&b!=="multi"&&(!best||v>best.v))best={a,b,v,i:pieces[i],j:pieces[j]};
      if(v<=-2)s-=2;}}
  s=n?s/n*3:0;
  const cols=new Set();clothes.forEach(p=>mainFams(p).forEach(f=>{if(!NEUTRAL.has(f)&&f!=="multi")cols.add(f);}));
  if(cols.size>3)s-=(cols.size-3)*1.2;
  const pats=clothes.filter(p=>pkind(p));
  let patNote=null;
  if(pats.length===2){const [x,y]=pats;
    const m=patMix(x,y);s+=m.shared.length?1.4:-4;s+=m.diffScale?1:-1.2;
    if(pkind(x)===pkind(y)){s-=m.diffScale&&m.shared.length?1:2.5;}else{s+=0.8;}
    if(m.shared.length||m.diffScale)patNote=m;}
  else if(pats.length>2)s-=3;
  else if(pats.length===1)s+=0.6;
  // striped red/blue skirt: no navy, no plain white
  for(const p of clothes){const f=families(p);
    if(pkind(p)==="stripe"&&f.includes("red")&&(f.includes("blue")||f.includes("sky"))){
      for(const q of pieces)if(q!==p){const g=mainFams(q);if(g.includes("navy"))s-=3;if(q.basic&&g[0]==="white"&&q.category==="tops")s-=1;}}}
  const target=OCC[ctx.occ]??2;const fl=pieces.map(formality);const avg=fl.reduce((a,b)=>a+b,0)/fl.length;
  s-=Math.abs(avg-target)*1.6;
  const shoe=pieces.find(p=>p.category==="shoes");
  /* Colour-pop guides: a neutral outfit (black, navy, grey, white, denim, tan) lifted by one coloured bag or shoe; or one coloured piece with everything else neutral. */
  const NEU=f=>NEUTRAL.has(f)||f==="navy"||f==="brown";const plain=p=>mainFams(p).every(NEU);
  const allNeutral=clothes.length&&clothes.every(plain);const popAcc=pieces.filter(p=>(p.category==="shoes"||p.category==="bags")&&!plain(p)&&!/leopard|animal|multi/i.test(lc(p))).sort((x,y)=>(x.category==="bags"?0:1)-(y.category==="bags"?0:1));
  let pop=null;if(allNeutral&&popAcc.length){s+=1.5;pop={kind:"acc",p:popAcc[0]};}
  else{const col=clothes.filter(p=>!plain(p));if(col.length===1&&clothes.length>=2&&!pkind(col[0])&&["trousers","skirts","knitwear","tops"].includes(col[0].category)){s+=0.8;pop={kind:"one",p:col[0]};}}
  if(shoe){const sf=mainFams(shoe)[0];if(!NEUTRAL.has(sf)){const hit=clothes.some(p=>families(p).includes(sf));s+=hit?0.2:(allNeutral?0:-1.5);}else s+=0.4;
    const d=Math.abs(formality(shoe)-target);if(d>0.6)s-=d*1.8;}
  return {s,best,patNote,pop};
}

function reasons(o,anchor,ctx){
  const r=[];const {best,patNote,pieces}=o;
  if(o.set)r.push("Worn as the matching set.");
  if(best&&best.v>=2&&!(o.pop&&best.v<3)){const k=[best.a,best.b].sort().join("+");
    const T={"green+pink":"Pink and green, one of your strongest pairings.","pink+red":"Red and pink: a friendly clash.","mint+orange":"Orange and mint make each other brighter.",
      "blue+red":"Red and blue, picked up from your skirts.","red+sky":"Red with sky blue, like your check skirt.","mint+navy":"Navy makes mint look crisp.","coral+mint":"Coral and mint, the sorbet pairing.",
      "lilac+orange":"Orange and lilac, the lobster-skirt clash.","blue+orange":"Orange and blue sit opposite each other, so both pop.","blue+yellow":"Yellow and blue, cheerful and easy.",
      "sky+yellow":"Butter yellow with sky blue, a gentle clash.","lilac+yellow":"Yellow and lilac, soft and unexpected.","brown+mint":"Mint and chocolate, the mint-choc-chip look.","mint+pink":"Pink and mint, the sorbet pairing.","pink+sky":"Pink and sky blue, soft and fresh.","blue+pink":"Pink and blue, fresh rather than sweet.",
      "orange+pink":"Orange and pink, a warm clash.","pink+yellow":"Pink and butter yellow, sunny and sweet.","green+orange":"Orange and green, very seventies.","navy+pink":"Navy and pink, crisp and grown-up.","green+navy":"Green and navy, classic but bright.","green+sky":"Green and sky blue, fresh and outdoorsy.","blue+green":"Green and blue, fresh and outdoorsy.","red+yellow":"Red and yellow, like a picnic rug.","brown+red":"Red with chocolate brown, warm and grown-up.","brown+pink":"Pink with chocolate brown, a seventies combination.","pink+wine":"Pale pink with burgundy, same colour family at two strengths.","brown+yellow":"Butter yellow with chocolate brown, soft and grown-up.","coral+sky":"Coral and turquoise, a holiday pairing.","green+wine":"Burgundy with a hit of green, the Parisian trick."};
    r.push(T[k]||`The ${NAME[best.a]||best.a} and ${NAME[best.b]||best.b} work together.`);}
  if(o.pop&&!(best&&best.v>=3)){const p=o.pop.p;r.push(o.pop.kind==="acc"?`Neutral outfit with one pop of colour from the ${p.name.toLowerCase()}.`:`One colour, everything else neutral, so the ${p.name.toLowerCase()} is the focus.`);}
  if(patNote){const m=patNote,bits=[];
    if(m.shared.length)bits.push(`both share ${m.shared.slice(0,2).join(" and ")}`);
    if(m.diffScale)bits.push(`big ${KIND[pkind(m.main)]} with small ${KIND[pkind(m.support)]}`);
    r.push(`Pattern mix: ${bits.join(", ")}. Main pattern: ${m.main.name}.`);}
  const partner=pieces.find(p=>p!==anchor&&p.basic&&p.category!=="shoes");
  if(!patNote&&partner&&r.length<2)r.push(`The plain ${short(partner)} keeps the focus on the ${short(anchor)}.`);
  const layer=pieces.find(p=>p!==anchor&&isWarmLayer(p));
  if(layer)r.push(`Add the ${short(layer)} when it's cool.`);
  const shoe=pieces.find(p=>p.category==="shoes");
  if(shoe&&shoe!==anchor){const sf=mainFams(shoe)[0],s=lc(shoe);
    if(!NEUTRAL.has(sf))r.push(`${short(shoe).replace(/^./,c=>c.toUpperCase())} pick up the ${NAME[sf]||sf}.`);
    else if(/kitten|heel/.test(s))r.push(`${short(shoe).replace(/^./,c=>c.toUpperCase())} dress it up.`);
    else if(/doc/.test(s))r.push("Docs toughen it up.");
    else if(/sneaker|gazelle/.test(s))r.push(`${short(shoe).replace(/^./,c=>c.toUpperCase())} keep it relaxed.`);
    else r.push(`Finish with ${short(shoe)}.`);}
  return r.slice(0,3).join(" ");
}


/* ---- learning from Kirsty's likes and dislikes ---- */
function shoeType(it){const s=lc(it);if(/kitten/.test(s))return "kitten heels";if(/heeled knee|heel/.test(s))return "heeled boots";if(/knee/.test(s))return "knee boots";
  if(/doc/.test(s))return "Docs";if(/sneaker|gazelle/.test(s))return "sneakers";return "flats";}
function features(pieces,occ){
  const f=[];const P=pieces;
  for(let i=0;i<P.length;i++){f.push("it:"+P[i].id);
    for(let j=i+1;j<P.length;j++){const [a,b]=[P[i].id,P[j].id].sort();f.push("ip:"+a+"|"+b);
      for(const x of mainFams(P[i]))for(const y of mainFams(P[j]))if(x&&y)f.push("cp:"+[x,y].sort().join("+"));}}
  const cl=P.filter(p=>p.category!=="shoes"&&p.category!=="bags");
  const ks=cl.map(p=>pkind(p)||"plain").sort();f.push("pat:"+ks.join("+"));
  const sh=P.find(p=>p.category==="shoes");if(sh)f.push("so:"+occ+"|"+shoeType(sh));
  return [...new Set(f)];}
const FW={it:0.4,ip:2,cp:1,pat:1,so:1.2};
function learned(pieces,ctx){let s=0;for(const k of features(pieces,ctx.occ)){const w=ctx.W[k];if(w)s+=w*(FW[k.slice(0,k.indexOf(":"))]||1);}return s;}
function lreasons(o,anchor,ctx,items){
  const cf=new Set(o.pieces.filter(p=>!["shoes","bags","accessories"].includes(p.category)).flatMap(p=>mainFams(p)));
  const top=features(o.pieces,ctx.occ).map(k=>[k,(ctx.W[k]||0)*(FW[k.slice(0,k.indexOf(":"))]||1)]).filter(x=>x[1]>0&&!x[0].startsWith("it:")&&!x[0].startsWith("so:")&&!(x[0].startsWith("cp:")&&x[0].slice(3).split("+").some(c=>!cf.has(c)))&&!(x[0].startsWith("ip:")&&x[0].slice(3).split("|").some(id=>{const it=items.find(i=>i.id===id);return !it||["shoes","bags","accessories"].includes(it.category);}))).sort((a,b)=>b[1]-a[1]).slice(0,2);
  const nm=id=>{const it=items.find(i=>i.id===id);return it?short(it):"that piece";};
  const out=top.map(([k])=>{const v=k.slice(k.indexOf(":")+1);
    if(k.startsWith("ip:")){const [a,b]=v.split("|");return `You liked the ${nm(a)} with the ${nm(b)} before.`;}
    if(k.startsWith("cp:")){const [a,b]=v.split("+");return a===b?`You've liked outfits with lots of ${NAME[a]||a}.`:`You've liked ${NAME[a]||a} with ${NAME[b]||b}.`;}
    if(k.startsWith("pat:")){const ks=v.split("+").filter(x=>x!=="plain");return ks.length>1?`You've liked mixing ${ks.map(x=>KIND[x]||x).join(" and ")}.`:ks.length?`You've liked ${KIND[ks[0]]||ks[0]} with plain pieces.`:"You've liked keeping it plain.";}
    if(k.startsWith("so:")){const [oc,t]=v.split("|");return `You've liked ${t} for ${oc.toLowerCase()}.`;}
    return null;}).filter(Boolean);
  if(o.set)out.unshift("Worn as the matching set.");
  if(!out.length)return ctx.n<8?"A fresh combination. Tell me what you think.":"Something different to try.";
  return out.join(" ");}


/* ---- jeans length guide and hair-by-neckline guide ---- */
function hem(it){if(it.category!=="trousers"||/legging/.test(it.id))return null;if(it.hem)return it.hem;const s=(it.id+" "+it.name+" "+(it.notes||"").replace(/(picture|stand-in photo|your photo)[^.]*\./gi,"")+" "+(it.shape||"")).toLowerCase();
  return /crop|ankle|widecrop|above ankle/.test(s)?"crop":"full";}
function shoeKind(it){const s=lc(it);if(/loafer|moccasin/.test(s))return "loafer";if(/ballet|flats|slides|mary jane|clog/.test(s))return "flat";if(/sandal|thong/.test(s))return "sandal";if(/slip-on sneaker/.test(s))return "sneaker";if(/kitten|heel/.test(s)&&!/boot/.test(s))return "heel";
  if(/boot|doc/.test(s))return "boot";if(/sneaker|gazelle|samba|trainer|lace-up/.test(s))return "sneaker";if(/sandal/.test(s))return "sandal";return null;}
function hemScore(pieces){const t=pieces.find(p=>hem(p)),sh=pieces.find(p=>p.category==="shoes");if(!t||!sh)return 0;const h=hem(t),k=shoeKind(sh);
  if(h==="crop")return k==="loafer"||k==="flat"||k==="sandal"?0.5:k==="boot"?-0.8:0;
  return k==="sneaker"||k==="heel"||k==="boot"?0.4:k==="loafer"||k==="flat"?-0.9:0;}
function hemTip(pieces){const t=pieces.find(p=>hem(p)),sh=pieces.find(p=>p.category==="shoes");if(!t||!sh)return "";const h=hem(t),k=shoeKind(sh);
  if(h==="crop"&&k==="boot")return "Jeans length: a cropped hem leaves a gap over boots. Loafers or ballet flats suit this length better.";
  if(h==="full"&&(k==="flat"||k==="loafer"))return "Jeans length: a full-length hem can swamp flats. Cuff it to the ankle, or swap to sneakers, heels or boots.";
  return "";}
function shoeTip(pieces){const sh=pieces.find(p=>p.category==="shoes");if(!sh)return "";const k=shoeKind(sh),out=[];
  const legs=pieces.some(p=>p.category==="trousers"||p.category==="jeans"),bare=pieces.some(p=>["skirts","dresses","shorts"].includes(p.category)||(p.category==="playsuits"&&!/jumpsuit/.test(lc(p))));
  if(k==="boot"&&legs)out.push("Boots: trousers go over the boots, not tucked in.");
  if(k==="boot"&&bare&&/knee|calf/i.test((sh.bootH||"")+" "+lc(sh)))out.push("Tights with the boots.");
  if(k==="loafer")out.push("Loafers: bare ankles or no-show liners, no visible socks.");
  return out.join(" ");}
function hairTip(pieces){const t=pieces.find(p=>p.category==="dresses")||pieces.find(p=>(p.category==="tops"||p.category==="knitwear")&&!isWarmLayer(p));if(!t)return "";
  const s=(t.name+" "+(t.notes||"")).toLowerCase();
  if(/halter/.test(s))return "Hair: high ponytail or top knot.";
  if(/turtle|mock-neck|mock neck|funnel|stand collar|high neck/.test(s))return "Hair: sleek ponytail or low bun.";
  if(/one-shoulder|off-shoulder|strapless|bandeau/.test(s))return "Hair: low bun or soft waves.";
  if(/v-neck|deep v|wrap/.test(s))return "Hair: loose waves or a high ponytail.";
  if(/square neck|sweetheart/.test(s))return "Hair: half-up or soft curls.";
  if(/boat|bateau/.test(s))return "Hair: low bun.";
  return "";}

const notActive=i=>i&&i.category!=="activewear";
function suggest(anchor,items,ctx){if(!notActive(anchor))return [];items=items.filter(notActive);if(ctx&&ctx.tmax!=null)items=items.filter(i=>i===anchor||tempOk(i,ctx.tmax));
  const W=ctx.W||{};ctx.W=W;ctx.n=ctx.n||0;if(ctx.baseOnly)ctx.noAccessories=true;
  const seen={};(ctx.shown||[]).forEach(id=>seen[id]=(seen[id]||0)+1);
  const fresh=p=>p.reduce((t,x)=>t-(x.id!==anchor.id&&!['shoes','bags','accessories'].includes(x.category)?Math.min(seen[x.id]||0,4)*3:0),0);
  const SC=(p,c)=>{const r=ctx.rules?score(p,c):{s:0,best:null,patNote:null};r.s+=learned(p,c)+hemScore(p)+fresh(p)+kRules(p)+blockPen(p)+underBonus(p)+dressCode(p,c);return r;};
  const underBonus=ps=>{const d=ps.find(p=>p.underShirts);return d&&ps.some(t=>t.category==="tops"&&underOk(d,t)&&collarShirt(t))?6:0;};
  const BP=new Set((ctx.block&&ctx.block.pairs)||[]),BX=new Set((ctx.block&&ctx.block.pats)||[]);
  function blockPen(ps){if(!BP.size&&!BX.size)return 0;const cl=ps.filter(p=>!["shoes","bags","accessories"].includes(p.category));let s=0;
    for(let i=0;i<cl.length;i++)for(let j=i+1;j<cl.length;j++){const k=[cl[i].id,cl[j].id].sort().join("|");if(BP.has(k))s-=40;}
    if(BX.size&&cl.filter(p=>pkind(p)).length>1){const k=cl.map(p=>pkind(p)||"plain").filter(x=>x!=="plain").sort().join("+");if(BX.has(k)||BX.has("any"))s-=12;}return s;}
  const E=ctx.rules?1:Math.max(1.3,2.5/Math.sqrt(1+ctx.n/6)+0.6);
  const season=ctx.season,rnd=mulberry(ctx.seed||1);const excl0=new Set(ctx.exclude||[]),exCore=new Set(ctx.excludeCore||[]);
  const coreKey=ps=>ps.filter(p=>!["shoes","bags","accessories"].includes(p.category)).map(p=>p.id).sort().join(",");
  const excl={has:k=>{if(excl0.has(k))return true;const ps=k.split(",").map(id=>items.find(i=>i.id===id)).filter(Boolean);return exCore.has(coreKey(ps));}};
  const pool=items.filter(i=>i.id!==anchor.id&&inSeason(i,season));
  const by=c=>pool.filter(i=>c.includes(i.category));
  let tops=by(["tops","knitwear"]).filter(i=>!isWarmLayer(i)),bottoms=by(["skirts","trousers","shorts"]),dresses=by(["dresses"]);
  let shoes=by(["shoes"]),layers=pool.filter(isWarmLayer),unders=pool.filter(isUnder),bags=by(["bags"]);
  if(ctx.baseOnly)layers=layers.filter(baseLayer);const WI=ctx.with?items.find(i=>i.id===ctx.with&&i.id!==anchor.id):null;let forceLayer=false;
  if(WI){const c=WI.category;if(isWarmLayer(WI)){layers=[WI];forceLayer=true;}else if(c==="tops"||c==="knitwear")tops=[WI];else if(["skirts","trousers","shorts"].includes(c)){bottoms=[WI];dresses=[];}else if(c==="dresses"){dresses=[WI];bottoms=[];}else if(c==="shoes")shoes=[WI];else if(c==="bags")bags=[WI];}
  const cool=season==="Autumn"||season==="Winter";
  let cores=[];
  const ac=anchor.category;
  if(ac==="tops"||(ac==="knitwear"&&!isWarmLayer(anchor))){
    for(const b of bottoms)cores.push([anchor,b]);
    // A plain tee or long-sleeve can go under a vest or waistcoat.
    if((isUnder(anchor)||patShirt(anchor))&&!isVest(anchor)){const V=(WI&&isVest(WI))?[WI]:pool.filter(v=>isVest(v)&&(!patShirt(anchor)||!pkind(v)));const bs=bottoms.map(b=>[b,SC([anchor,b],ctx).s]).sort((a,b)=>b[1]-a[1]).slice(0,14).map(x=>x[0]);
      for(const v of V)for(const b of bs)cores.push([anchor,v,b]);}
    {const bs=()=>bottoms.map(b=>[b,SC([anchor,b],ctx).s]).sort((a,b)=>b[1]-a[1]).slice(0,10).map(x=>x[0]);
     if(isOver(anchor)){const U=WI&&openTee(WI)?[WI]:unders.filter(openTee);const B=bs();for(const u of U)for(const b of B)cores.push([anchor,u,b]);}
     if(openTee(anchor)){const O=WI&&isOver(WI)?[WI]:pool.filter(isOver);const B=bs();for(const o of O)for(const b of B)cores.push([o,anchor,b]);}
     if(cool||season==="Spring"){
      if(shortShirt(anchor)){const U=WI&&lsPatShirt(WI)?[WI]:pool.filter(lsPatShirt);const B=bs();for(const u of U)for(const b of B)cores.push([anchor,u,b]);}
      if(lsPatShirt(anchor)){const O=WI&&shortShirt(WI)?[WI]:pool.filter(shortShirt);const B=bs();for(const o of O)for(const b of B)cores.push([anchor,o,b]);}
      if(!(ctx.tmax>=24)){const B=bs();
       if(teeOver(anchor)){const U=WI&&shirtUnder(WI)?[WI]:pool.filter(t=>shirtUnder(t)&&teeShirtOk(anchor,t));for(const u of U)for(const b of B)cores.push([anchor,u,b]);}
       if(shirtUnder(anchor)){const T=WI&&teeOver(WI)?[WI]:pool.filter(t=>teeOver(t)&&teeShirtOk(t,anchor));for(const t of T)for(const b of B)cores.push([t,anchor,b]);}}
      if(!(season==="Spring"&&ctx.tmax>=22)){const B=bs();
       if(crewJumper(anchor)){const U=WI&&collarShirt(WI)?[WI]:pool.filter(t=>collarShirt(t)&&jsOk(anchor,t));for(const u of U)for(const b of B)cores.push([anchor,u,b]);}
       if(collarShirt(anchor)){const J=WI&&crewJumper(WI)?[WI]:pool.filter(j=>crewJumper(j)&&jsOk(j,anchor));for(const j of J)for(const b of B)cores.push([j,anchor,b]);}}
      if(collarShirt(anchor)&&!(ctx.tmax>=26)){const D=WI&&WI.category==="dresses"?[WI]:dresses;for(const d of D.filter(collarDress).filter(d=>(!pkind(anchor)||!pkind(d))&&underOk(d,anchor)))cores.push([d,anchor]);}}}
  }else if(["skirts","trousers","shorts"].includes(ac)){
    for(const t of tops)cores.push([t,anchor]);
    {const O=pool.filter(isOver);const T=tops.filter(openTee).map(t=>[t,SC([t,anchor],ctx).s]).sort((a,b)=>b[1]-a[1]).slice(0,6).map(x=>x[0]);
     if(!WI)for(const o of O)for(const t of T)cores.push([o,t,anchor]);
     else if(isOver(WI))for(const t of T)cores.push([WI,t,anchor]);}
    if(cool||season==="Spring"&&!(ctx.tmax>=22)){const rk=L=>L.map(t=>[t,SC([t,anchor],ctx).s]).sort((a,b)=>b[1]-a[1]).slice(0,4).map(x=>x[0]);
     const J=WI&&crewJumper(WI)?[WI]:rk(tops.filter(crewJumper)),Sh=WI&&collarShirt(WI)?[WI]:rk(tops.filter(collarShirt));
     for(const j of J)for(const sh of Sh)if(jsOk(j,sh))cores.push([j,sh,anchor]);
     const Te=WI&&teeOver(WI)?[WI]:rk(tops.filter(teeOver)),Su=WI&&shirtUnder(WI)?[WI]:rk(tops.filter(shirtUnder)).slice(0,3);
     for(const t of Te)for(const sh of Su)if(teeShirtOk(t,sh))cores.push([t,sh,anchor]);}
  }else if(ac==="dresses"&&(anchor.overTop||/pinafore/.test(lc(anchor)))){if(onePiece(anchor)==="jump")cores.push([anchor]);const U=(WI&&tops.includes(WI)?[WI]:tops).filter(t=>onePiece(anchor)==="jump"?jsUnder(t):!sleeveless(t)&&!isVest(t)&&(!anchor.overTop||!/shirt|blouse|polo/i.test(t.name.replace(/T-shirt/ig,""))));for(const t of U)cores.push([anchor,t]);
  }else if(ac==="dresses"){cores.push([anchor]);if(cool||season==="Spring")for(const l of layers.filter(l=>onePieceLayerOk([anchor],l)))cores.push([anchor,l]);
    if(!onePiece(anchor)&&collarDress(anchor)&&(cool||season==="Spring")&&!(ctx.tmax>=26)){const U=WI&&tops.includes(WI)?[WI]:tops.filter(t=>collarShirt(t)&&(!pkind(anchor)||!pkind(t))&&underOk(anchor,t));for(const t of U)cores.push([anchor,t]);}
    if(!cool)for(const u of unders.filter(u=>/linen|tee/.test(u.id)))cores.push([anchor]);}
  else{
    for(const d of dresses)if(!["outerwear","knitwear"].includes(anchor.category)||onePieceLayerOk([d],anchor))cores.push([d,anchor]);
    const ts=tops.filter(t=>layerOk([t],anchor)).map(t=>[t,SC([t,anchor],ctx).s]).sort((a,b)=>b[1]-a[1]).slice(0,18).map(x=>x[0]);
    const bs=bottoms.map(t=>[t,SC([t,anchor],ctx).s]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
    for(const t of ts)for(const b of bs)cores.push([t,b,anchor]);
  }
  // Vests are worn over something: each vest outfit is offered with several different tops underneath (short sleeves in summer), not just one.
  {const hot=season==="Summer"||(ctx.tmax!=null&&ctx.tmax>=24);const U0=unders.filter(u=>!hot||!longSleeve(u));const out=[];
   for(const c of cores){const v=c.find(p=>isVest(p));if(!v||c.some(p=>(isUnder(p)||patShirt(p))&&p!==v)){out.push(c);continue;}
     const U=WI&&(isUnder(WI)||patShirt(WI))?[WI]:(pkind(v)?U0:U0.concat(pool.filter(x=>patShirt(x)&&(!hot||!longSleeve(x)))));const ranked=U.filter(u=>!c.includes(u)).map(u=>[u,SC(c.concat(u),ctx).s+rnd()*E*0.8]).sort((a,b)=>b[1]-a[1]);
     const pick=[],fams=new Set();for(const [u] of ranked){const f=(mainFams(u)[0]||"")+(/shirt/i.test(u.name)?"s":"");if(fams.has(f))continue;fams.add(f);pick.push(u);if(pick.length>=3)break;}
     if(!pick.length)out.push(c);for(const u of pick)out.push(c.concat(u));}
   cores=out;}
  cores=cores.filter(pairOk);
  cores=cores.filter(c=>!busyClash(forceLayer&&WI?c.concat(WI):c));
  if(BP.size)cores=cores.filter(c=>blockPen(c)>-40);
  // pre-score cores, keep best
  {const sc=cores.map(c=>({c,s:SC(c,ctx).s+(rnd()*E)*1.2})).sort((a,b)=>b.s-a.s);
   const gk=c=>{const x=c.find(p=>p!==anchor&&['skirts','trousers','shorts','dresses'].includes(p.category))||c.find(p=>p!==anchor);return x?x.id:'';};
   const per={},keep=[];for(const x of sc){const k=gk(x.c);if(!WI&&(per[k]||0)>=3)continue;per[k]=(per[k]||0)+1;keep.push(x);}
   const firsts=new Set();const top=keep.filter(x=>{const k=gk(x.c);if(firsts.has(k))return false;firsts.add(k);return true;});
   cores=[...new Set(top.concat(keep.slice(0,120)))].map(x=>x.c);}
  const results=[];
  for(const core of cores){
    let pieces=core.slice();
    const top=pieces.find(p=>p.category==="tops"||p.category==="knitwear");
    if(top&&isVest(top)&&!pieces.some(p=>(isUnder(p)||patShirt(p))&&p!==top)){
      const u=unders.filter(u=>!pieces.includes(u)&&!busyClash(pieces.concat(u))).map(u=>[u,SC(pieces.concat(u),ctx).s]).sort((a,b)=>b[1]-a[1])[0];
      if(u)pieces.push(u[0]);
    }
    const chilly=ctx.tmax!=null&&ctx.tmax<20&&!pieces.some(longSleeve);
    const needLayer=forceLayer||chilly||(ctx.rain&&season!=="Summer"&&!(ctx.tmax>=24)&&!pieces.some(isWarmLayer))||cool&&!pieces.some(isWarmLayer)&&(pieces.some(sleeveless)||season==="Winter"||pieces.some(p=>p.category==="dresses"));
    const bare=pieces.slice();
    if(needLayer&&layers.length&&!(forceLayer&&pieces.includes(WI))&&(forceLayer||!openShirtOn(pieces))){const L=layers.filter(l=>!pieces.includes(l)&&layerOk(pieces,l)&&!busyClash(pieces.concat(l))).map(l=>[l,SC(pieces.concat(l),ctx).s+(rnd()*E)*0.8]).sort((a,b)=>b[1]-a[1])[0];if(L)pieces.push(L[0]);}
    if(busyClash(pieces))continue;
    if(ctx.baseOnly&&!forceLayer&&season!=="Winter"&&pieces.length>bare.length&&!busyClash(bare)){const b=SC(bare,ctx);results.push({pieces:bare,alts:[],s:b.s+(rnd()*E)*0.6,best:b.best,patNote:b.patNote,pop:b.pop});}
    let alts=[];
    if(!ctx.noAccessories&&!pieces.some(p=>p.category==="shoes")&&shoes.length){
      const sh=shoes.map(x=>[x,SC(pieces.concat(x),ctx).s+(rnd()*E)*1.0]).sort((a,b)=>b[1]-a[1]);if(sh[0])pieces.push(sh[0][0]);alts=sh.slice(1,3).map(x=>x[0]);}
    if(!ctx.noAccessories&&bags.length&&!pieces.some(p=>p.category==="bags")){
      const bg=bags.map(x=>[x,SC(pieces.concat(x),ctx).s+(rnd()*E)*1.0]).sort((a,b)=>b[1]-a[1])[0];if(bg&&bg[1]>-1)pieces.push(bg[0]);}
    const sc=SC(pieces,ctx);
    results.push({pieces,alts,s:sc.s+(rnd()*E)*0.6,best:sc.best,patNote:sc.patNote,pop:sc.pop});
  }
  if(ctx.baseOnly){const LEAN={Summer:1.5,Spring:0.9,Autumn:0.5,Winter:0}[season]||0;const LS=new Set(layers);
    for(const r of results)r.s-=LEAN*r.pieces.filter(p=>p!==anchor&&LS.has(p)).length;}
  results.sort((a,b)=>b.s-a.s);
  if(ctx.baseOnly&&season!=="Winter"&&!forceLayer&&results.length>1){const i=results.findIndex(r=>r.pieces.length===1&&r.pieces[0]===anchor);if(i>1){const [r]=results.splice(i,1);r.s=results[1].s+0.001;results.splice(1,0,r);}}
  const kOf=ps=>ps.map(p=>p.id).sort().join(",");
  if(!ctx.noAccessories)for(const r of results){if(!excl0.has(kOf(r.pieces))||exCore.has(coreKey(r.pieces)))continue;
    const sh=r.pieces.find(p=>p.category==="shoes"&&p!==anchor),bg=r.pieces.find(p=>p.category==="bags"&&p!==anchor);
    const shoeAlts=shoes.filter(x=>x!==sh).map(x=>[x,SC(r.pieces.map(p=>p===sh?x:p),ctx).s]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
    let done=false;for(const x of shoeAlts){const ps=r.pieces.map(p=>p===sh?x:p);if(!excl0.has(kOf(ps))){r.pieces=ps;r.variant=true;done=true;break;}}
    if(!done&&bg)for(const x of bags.filter(x=>x!==bg)){const ps=r.pieces.map(p=>p===bg?x:p);if(!excl0.has(kOf(ps))){r.pieces=ps;r.variant=true;break;}}}
  const out=[],used={};
  if(anchor.setWith){const mate=items.find(i=>i.id===anchor.setWith);
    if(mate){let pieces=[anchor,mate];const sh=ctx.noAccessories?null:shoes.map(x=>[x,SC(pieces.concat(x),ctx).s]).sort((a,b)=>b[1]-a[1])[0];if(sh)pieces.push(sh[0]);
      const sc=SC(pieces,ctx);out.push({pieces,s:99,best:sc.best,patNote:sc.patNote,pop:sc.pop,set:true});used[mate.id]=2;}}
  let basicOnly=0,mixes=0;const seenKey=new Set(),bfam={};
  const bottomFam=r=>{const b=r.pieces.find(p=>p!==anchor&&p!==WI&&['skirts','trousers','shorts'].includes(p.category));return b?(mainFams(b)[0]||'x'):null;};
  const want=ctx.count||6;
  const hasBasic=r=>r.pieces.some(p=>p!==anchor&&p.basic&&p.category!=="shoes");
  const botOf=r=>r.pieces.find(p=>p!==anchor&&['skirts','trousers','shorts','dresses','tops','knitwear'].includes(p.category)&&(['skirts','trousers','shorts','dresses'].includes(anchor.category)?['tops','knitwear'].includes(p.category):!['tops','knitwear'].includes(p.category)));
  const wild=[];if(!WI){const fams=new Set(),bestPer=new Map();for(const r of results){const b=botOf(r);if(b&&!bestPer.has(b.id))bestPer.set(b.id,r);}
    const cand=[...bestPer.values()].map(r=>[r,rnd()]).sort((x,y)=>x[1]-y[1]).map(x=>x[0]);for(const r of cand){if(wild.length>=3)break;if(kRules(r.pieces)<0||blockPen(r.pieces)<=-40||!pairOk(r.pieces))continue;if(excl.has(r.pieces.map(p=>p.id).sort().join(",")))continue;const b=botOf(r);if(!b||seen[b.id])continue;const f=mainFams(b)[0];if(fams.has(f)||f==='denim'||f==='white')continue;fams.add(f);wild.push(r);}}
  const mainWant=want-wild.length;
  for(const r of results){
    if(out.length>=mainWant)break;
    if(wild.includes(r))continue;
    if(excl.has(r.pieces.map(p=>p.id).sort().join(",")))continue;
    if(BP.size&&blockPen(r.pieces)<=-40)continue;
    if(!pairOk(r.pieces))continue;
    const mains=r.pieces.filter(p=>p!==anchor&&p!==WI&&p.category!=="shoes"&&p.category!=="bags");
    const key=mains.length?null:r.pieces.map(p=>p.id).sort().join(",");
    if(key){if(seenKey.has(key))continue;seenKey.add(key);}
    if(mains.some(p=>(used[p.id]||0)>=1))continue;
    const bf=bottomFam(r);if(bf&&(bfam[bf]||0)>=2)continue;
    if(r.patNote){if(mixes>=3)continue;mixes++;}
    const hv=r.pieces.some(p=>p!==anchor&&isVest(p));if(hv&&out.filter(o=>o.pieces.some(p=>p!==anchor&&isVest(p))).length>=3)continue;const lay=o=>o.pieces.filter(p=>p.category==="tops"||p.category==="knitwear").length>1&&!o.pieces.some(isVest)||o.pieces.some(p=>p.category==="dresses")&&o.pieces.some(p=>p.category==="tops");if(lay(r)){if(out.filter(lay).length>=Math.max(3,(anchor.underShirts||[]).length))continue;const lf=o=>o.pieces.filter(p=>p!==anchor&&(p.category==="tops"||p.category==="knitwear")).map(p=>families(p)[0]).sort().join("+");if(out.some(o=>lay(o)&&lf(o)===lf(r)))continue;}
    if(out.length===want-1&&!out.some(hasBasic)&&!hasBasic(r))continue;
    const allBasic=mains.every(p=>p.basic);
    if(allBasic&&basicOnly>=2)continue;
    if(allBasic)basicOnly++;
    mains.forEach(p=>used[p.id]=(used[p.id]||0)+1);if(bf)bfam[bf]=(bfam[bf]||0)+1;
    const sh=r.pieces.find(p=>p.category==="shoes"&&p!==anchor);
    if(sh){used["shoe:"+sh.id]=(used["shoe:"+sh.id]||0)+1;
      if(used["shoe:"+sh.id]>2&&r.alts&&r.alts.length){const alt=r.alts.find(a=>(used["shoe:"+a.id]||0)<2);
        if(alt){r.pieces=r.pieces.map(p=>p===sh?alt:p);used["shoe:"+sh.id]--;used["shoe:"+alt.id]=(used["shoe:"+alt.id]||0)+1;const sc=SC(r.pieces,ctx);r.best=sc.best;r.patNote=sc.patNote;r.pop=sc.pop;}}}
    out.push(r);
  }
  for(const r of wild){const b=botOf(r);if(out.some(o=>o.pieces.includes(b)))continue;if(r.pieces.some(p=>p!==anchor&&isVest(p))&&out.filter(o=>o.pieces.some(p=>p!==anchor&&isVest(p))).length>=3)continue;out.push(r);}
  if(out.length<want){const have=new Set(out.map(o=>o.pieces.map(p=>p.id).sort().join(",")));
    for(const r of results){if(out.length>=want)break;const k=r.pieces.map(p=>p.id).sort().join(",");if(have.has(k)||excl.has(k)||blockPen(r.pieces)<=-40||!pairOk(r.pieces))continue;
      const mains=r.pieces.filter(p=>p!==anchor&&p!==WI&&p.category!=="shoes"&&p.category!=="bags");if(mains.some(p=>(used[p.id]||0)>=2))continue;
      if(r.pieces.some(p=>p!==anchor&&isVest(p))&&out.filter(o=>o.pieces.some(p=>p!==anchor&&isVest(p))).length>=3)continue;
      const bf=bottomFam(r);if(bf&&(bfam[bf]||0)>=3)continue;if(bf)bfam[bf]=(bfam[bf]||0)+1;
      mains.forEach(p=>used[p.id]=(used[p.id]||0)+1);have.add(k);out.push(r);}}
  if(ctx.baseOnly&&season!=="Winter"&&!forceLayer&&!out.some(o=>o.pieces.length===1)){const b=results.find(r=>r.pieces.length===1&&r.pieces[0]===anchor&&!excl.has(anchor.id)&&pairOk(r.pieces));if(b){if(out.length>=want)out.splice(Math.min(1,out.length-1),1,b);else out.push(b);}}
  out.forEach(o=>{const lr=lreasons(o,anchor,ctx,items);o.why=(ctx.rules&&/fresh|different/.test(lr))?reasons(o,anchor,ctx):lr;if(o.variant)o.why="A variation on one you liked: same clothes, different shoes or bag.";o.key=o.pieces.map(p=>p.id).sort().join(",");o.tips=[hemTip(o.pieces),hairTip(o.pieces)].filter(Boolean);});
  return out;
}
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}

function finish(pieces,items,ctx){items=items.filter(notActive);ctx=ctx||{};ctx.W=ctx.W||{};const season=ctx.season;
  const base=pieces.filter(p=>!["shoes","bags"].includes(p.category));
  const wet=sh=>{if(!ctx.rain)return 0;const t=lc(sh);if(/slide|sandal|flat|ballet|mule|suede|gazelle|samba/.test(t))return -3;if(/boot|doc|loafer|sneaker/.test(t))return 1.5;return 0;};
  const sc=ps=>(ctx.rules?score(ps,ctx).s:0)+learned(ps,ctx)+hemScore(ps)+dressCode(ps,ctx)+ps.reduce((t,x)=>t+(x.category==="shoes"?wet(x):0),0);
  const shoes=items.filter(i=>i.category==="shoes"&&inSeason(i,season)).map(x=>[x,sc(base.concat(x))]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
  const best=shoes[0];const bags=items.filter(i=>i.category==="bags").map(x=>[x,sc(base.concat(best?[best,x]:[x]))]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
  return {shoes,bags};}

function addLayer(pieces,items,ctx){items=items.filter(notActive);ctx=ctx||{};ctx.W=ctx.W||{};if(ctx.season==="Summer"||ctx.tmax>=24)return null;if(pieces.some(isWarmLayer)||openShirtOn(pieces)||(!ctx.rain&&!(ctx.pick&&ctx.season==="Winter")&&pieces.some(longSleeve)))return null;const SK=new Set(ctx.skip||[]);
  const sc=ps=>(ctx.rules?score(ps,ctx).s:0)+learned(ps,ctx);
  const L=items.filter(i=>!SK.has(i.id)&&isWarmLayer(i)&&!(ctx.outerOnly&&baseLayer(i))&&inSeason(i,ctx.season)&&layerOk(pieces,i)&&!busyClash(pieces.concat(i))).map(x=>[x,sc(pieces.concat(x))]).sort((a,b)=>b[1]-a[1]);if(ctx.pick){const t=L.slice(0,4);return t.length?t[Math.floor(Math.random()*t.length)][0]:null;}return L[0]?L[0][0]:null;}

/* Sub-categories, worked out from each piece's name, notes and shape. An item's own "sub" field overrides. */
const SUBS={
 tops:[["tanks","Tanks & singlets"],["vests","Vests & waistcoats"],["sstee","Short-sleeve tees & tops"],["lstee","Long-sleeve tees & tops"],["ssshirt","Short-sleeve & sleeveless shirts"],["lsshirt","Long-sleeve shirts & blouses"]],
 knitwear:[["ktank","Knit tanks"],["kvest","Knit vests"],["ktee","Knit tees & polos"],["jumper","Jumpers & sweatshirts"]],
 outerwear:[["cardigan","Cardigans & knit jackets"],["poncho","Ponchos & capes"],["overshirt","Shirts worn open"],["blazer","Blazers"],["jacket","Jackets"],["coat","Coats"]],
 skirts:[["mini","Short & mini"],["midi","Knee & midi"],["maxi","Maxi"]],
 jeans:[["wide","Wide-leg"],["straight","Straight & skinny"],["cropped","Cropped & ankle"]],
 trousers:[["wide","Wide-leg"],["straight","Straight & tapered"],["leggings","Leggings"]],
 shorts:[["shorts","Shorts"]],
 dresses:[["tee","T-shirt & tank dresses"],["shift","Shift & swing dresses"],["shirt","Shirt & button dresses"],["pinafore","Pinafores"],["dressy","Dressy"],["maxi","Maxi"]],
 playsuits:[["playsuit","Playsuits"],["jumpsuit","Jumpsuits"]],
 shoes:[["sneakers","Sneakers"],["flats","Flats & loafers"],["sandals","Sandals & slides"],["heels","Heels"],["boots","Boots"]],
 bags:[["crossbody","Crossbody"],["clutch","Clutches & evening"],["purse","Purses, wristlets & pouches"],["tote","Totes, hobos & handbags"]],accessories:[["belts","Belts"],["other","Other"]],activewear:[["atop","Sweatshirts & tops"],["abottom","Leggings & trackpants"],["ajacket","Track jackets & hoodies"],["ashoes","Trainers"]]};
function subOf(i,dc){if(i.sub)return i.sub;const n=(i.name+" "+(i.notes||"")+" "+(i.shape||"")).toLowerCase(),nm=i.name.toLowerCase();
 const sl=/sleeveless|tank|singlet|cami\b|halter|strappy|shell|racer|crop top|bandeau|tube/.test(n)&&!/long sleeve|long-sleeve|short sleeve/.test(nm);
 const ls=/long-sleeve|long sleeve|long sleeves|turtleneck|funnel|mock-neck long|balloon|blouson|three-quarter|3\/4|batwing|cuffed sleeves|roll-tab/.test(n);
 switch(dc){
 case "activewear":{if(/trainer|sneaker|shoe/.test(nm))return "ashoes";if(/legging|track ?pant|jogger|short/.test(nm))return "abottom";if(/jacket|hood|zip/.test(nm))return "ajacket";return "atop";}
 case "tops":{if(/waistcoat|vest\b/.test(nm))return "vests";if(sl&&!/shirt\b|blouse/.test(nm))return "tanks";
   const shirt=/shirt\b|blouse|popover/.test(nm)&&!/t-shirt|tee/.test(nm);if(shirt)return ls?"lsshirt":"ssshirt";if(sl)return "tanks";return ls?"lstee":"sstee";}
 case "knitwear":{if(/vest/.test(nm))return "kvest";if(sl||/tank/.test(nm))return "ktank";if(/jumper|sweat|turtleneck|pullover|funnel/.test(nm))return "jumper";return "ktee";}
 case "outerwear":{if(/poncho|cape\b/.test(nm))return "poncho";if(/cardigan|knit jacket/.test(n))return "cardigan";if(/blazer/.test(nm))return "blazer";if(/coat|trench/.test(nm))return "coat";return "jacket";}
 case "skirts":{if(/maxi/.test(n))return "maxi";if(/mini/.test(nm)||/above[ -]the[ -]knee|above[ -]knee/.test(n))return "mini";if(/midi|pencil|knee/.test(n))return "midi";return "mini";}
 case "jeans":{if(/crop|ankle/.test(nm))return "cropped";if(/wide/.test(nm))return "wide";return "straight";}
 case "trousers":{if(/legging/.test(nm))return "leggings";if(/wide|sailor|palazzo|culotte/.test(n))return "wide";return "straight";}
 case "dresses":{if(/maxi/.test(nm))return "maxi";if(/pinafore/.test(nm))return "pinafore";if(/sequin|tulle|studded|halter|ruffle|dressy|appliqu|lace|feather|guipure|cowl|off-shoulder/.test(n))return "dressy";if(/t-shirt|tee dress|tank/.test(nm))return "tee";if(/shirt dress|button-front|button front/.test(nm))return "shirt";return "shift";}
 case "playsuits":return /jumpsuit/.test(nm)?"jumpsuit":"playsuit";
 case "shoes":{if(/sneaker|samba|gazelle|adidas/.test(n))return "sneakers";if(/boot|doc/.test(nm))return "boots";if(/heel|mule/.test(nm)&&!/flat/.test(nm))return "heels";if(/slide|sandal|thong/.test(nm))return "sandals";return "flats";}
 case "accessories":return /belt/.test(nm)?"belts":"other";
 case "bags":return /clutch|minaudi|evening/.test(nm)?"clutch":/wristlet|pouch|purse/.test(nm)?"purse":/tote|shoulder|bucket|hobo|satchel|birkin|handbag/.test(nm)?"tote":"crossbody";
 default:return SUBS[dc]?SUBS[dc][0][0]:"other";}}

/* Second ways to filter some categories (fabric, sleeve, length, heel). Each returns a key for a piece; an item's own field overrides. */
function txt(i){return (i.name+" "+(i.notes||"")+" "+(i.fabric||"")+" "+(i.pattern||"")+" "+(i.shape||"")).toLowerCase();}
const FACETS={
 tops:[["fabric","Fabric",[["knit","Knit & rib"],["linen","Linen"],["jersey","Jersey & T-shirt"],["cotton","Woven cotton"],["special","Lace, sequin & silk"]],i=>{if(i.fabricKind)return i.fabricKind;const t=txt(i);
   if(/lace(?!-up)|sequin|silk|satin|velvet|tulle/.test(t))return "special";if(/linen/.test(t))return "linen";if(/knit|rib\b|fine rib|crochet|pointelle|fleece|heattech/.test(t))return "knit";
   if(/shirt\b|blouse|gingham|smocked|shell|ruffle|seersucker|broderie|cutwork|poplin|voile|denim|chambray|twill|popover/.test(t)&&!/t-shirt/.test(t))return "cotton";return "jersey";}]],
 dresses:[["sleeve","Sleeves",[["sleeveless","Sleeveless"],["short","Short sleeve"],["long","Long & 3/4 sleeve"]],i=>{if(i.sleeve)return i.sleeve;const t=txt(i);
   if(/long sleeve|long-sleeve|long sleeves|three-quarter|3\/4|turtleneck|funnel/.test(t))return "long";if(/sleeveless|tank|halter|strap|one-shoulder|pinafore|cami/.test(t))return "sleeveless";return "short";}],
  ["length","Length",[["short","Knee or above"],["midi","Midi"],["maxi","Maxi"]],i=>{if(i.length)return i.length;const t=txt(i);if(/maxi/.test(t))return "maxi";if(/midi/.test(t))return "midi";return "short";}]],
 shoes:[["heel","Heel",[["flat","Flat"],["low","Low & kitten"],["mid","Mid & block"],["high","High"]],i=>{if(i.heel)return i.heel;const t=txt(i);
   if(/kitten|low-heel|low heel|low stacked/.test(t))return "low";if(/block|square-toe heeled|mid block/.test(t))return "mid";if(/heel|stiletto|slim-heel|pointed heeled/.test(t)&&!/flat/.test(i.name.toLowerCase()))return "high";return "flat";}],
  ["bootH","Boot height",[["ankle","Ankle"],["calf","Calf"],["knee","Knee"]],i=>{if(i.bootH)return i.bootH;const t=txt(i);if(!/boot/.test(t))return null;if(/knee/.test(t))return "knee";if(/calf/.test(t))return "calf";return "ankle";}]]};

const colFit=(x,y)=>{const A=mainFams(x),B=mainFams(y);if(!A.length||!B.length)return 0.5;let t=0;for(const a of A)for(const b of B)t+=pair(a,b);return t/(A.length*B.length);};
window.Stylist={warmScore,onePiece,jsUnder,onePieceLayerOk,tempOk,colFit,baseLayer,layerOk,layerTip,FACETS,subOf,SUBS,busyClash,addLayer,finish,coreKey:ps=>ps.filter(p=>!["shoes","bags","accessories"].includes(p.category)).map(p=>p.id).sort().join(","),suggest,features,families,pkind,formality,hemTip,hairTip,shoeTip};
})();
