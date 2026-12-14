// Reedlight Cove: cozy pixel fishing. Cast distance, read bubbles, hook, reel-bar fight with tension.
import { SPECIES, RARITY, pickSpecies } from './data-species.js?v=22';
import { SPOTS, TIMES, BAITS, GEAR, QUESTS, ACHIEVEMENTS, RECIPES } from './data-spots-gear.js?v=22';
import { px, drawFish, drawAngler, drawBoat, drawTree, drawHouse, sparkle } from './pixel-art.js?v=22';
import { sfx } from './audio-sfx.js?v=22';

const cv=document.getElementById('game'), c=cv.getContext('2d');
c.imageSmoothingEnabled=false;
const W=1280,H=720, qs=new URLSearchParams(location.search), SHOT=qs.get('shot')||'';
let seed=parseInt(qs.get('seed')||'7',10)||7;
function rng(){ seed=(seed*1664525+1013904223)>>>0; return seed/4294967296; }
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t;

const G={
  t:0, state:'idle', panel:null, spot:0, time:2, bait:2, coins:150, gems:0, energy:30, energyMax:30,
  level:1, xp:0, catches:0, dayCatch:0, dayKg:0, dayWorth:0, earned:0, dayEarned:0, dayRare:0, dayEpic:0, rare:0, epic:0, legendary:0, mythic:0,
  gear:{rod:0,reel:0,line:0,box:0,sonar:0}, food:{snack:1,meal:0,feast:0}, baitStock:[20,5,3,2], keepnet:[], journal:{}, spotsCaught:new Set(),
  charge:0, castDist:0.78, bobX:880, bobY:520, waitT:0, biteT:0, fish:null, fishKg:0,
  fight:{pos:0.5,zone:0.5,vel:0,progress:0.42,tension:46,stamina:0.68,hist:[]},
  msg:'Farther cast = rarer fish', msgT:0, particles:[], sonarT:0, luck:0, buff:'',
  questDone:new Set(), achDone:new Set(), buttons:[], shake:0, splash:0,
};
function seedDemo(){
  G.keepnet=[SPECIES[5],SPECIES[3],SPECIES[8],SPECIES[1],SPECIES[12],SPECIES[0],SPECIES[6]].map((s,i)=>({sp:s,kg:[2.4,1.1,0.6,0.2,3.8,0.7,4.6][i]}));
  SPECIES.slice(0,11).forEach(s=>G.journal[s.id]=1);
  G.dayWorth=Math.round(G.keepnet.reduce((a,k)=>a+k.sp.price*(0.6+k.kg/Math.max(1,k.sp.kg[1])*0.9),0));
  G.fish=SPECIES[13]; G.fishKg=9.64;
}
if(SHOT){ G.coins=486;G.gems=24;G.energy=24;G.level=7;G.xp=0.62;G.catches=13;G.dayCatch=7;G.dayKg=18.4;G.earned=1280;G.rare=3;G.gear={rod:2,reel:2,line:1,box:1,sonar:2};G.food={snack:2,meal:1,feast:0};G.spotsCaught=new Set([0,1]); seedDemo(); }
if(SHOT==='cover'){ G.state='fight'; G.spot=0; G.time=2; G.fight={pos:0.68,zone:0.62,vel:0,progress:0.58,tension:57,stamina:0.54,hist:Array.from({length:42},(_,i)=>0.5+Math.sin(i*0.55)*0.28)}; }
if(SHOT==='fight'){ G.state='fight'; G.spot=2; G.time=3; G.fish=SPECIES[14]; G.fishKg=68.4; G.fight={pos:0.3,zone:0.38,vel:0,progress:0.36,tension:74,stamina:0.72,hist:Array.from({length:42},(_,i)=>0.5+Math.sin(i*0.8)*0.36)}; G.sonarT=2; }
if(SHOT==='catch'){ G.state='caught'; G.spot=0; G.time=2; }
if(SHOT==='journal'){ G.state='idle'; G.panel='journal'; }
if(SHOT==='shop'){ G.state='idle'; G.panel='shop'; G.spot=0; G.time=1; }

function gearTier(id){ return G.gear[id]; }
function keepCap(){ return 8+G.gear.box*4; }
function sellBonus(){ return 1+G.gear.box*0.12; }
function zoneWidth(){ return 0.20+G.gear.reel*0.035+(G.buff==='soup'?0.05:0); }
function tensionTol(){ return 1+G.gear.line*0.28; }

function startCharge(){ if(G.state!=='idle'||G.panel) return; if(G.energy<=0){setMsg('Out of energy — eat food from BAG (I)');return;} if(G.baitStock[G.bait]<=0){setMsg('Out of '+BAITS[G.bait].name+' — buy bait in SHOP or press B');return;} G.state='charging'; G.charge=0; }
function releaseCast(){
  if(G.state!=='charging') return;
  G.castDist=clamp(0.25+G.charge*(0.62+G.gear.rod*0.09),0.25,1);
  G.bobX=560+G.castDist*560; G.state='flying'; G.waitT=0; G.energy--; G.baitStock[G.bait]--; sfx.cast();
  setMsg('Cast '+Math.round(G.castDist*18)+' m — watch for bubbles…');
}
function landBobber(){ G.state='waiting'; G.waitT=0; G.splash=1; burst(G.bobX,waterY(G.bobX),18,'#dff6ff'); sfx.plop();
  G.biteAt=(1.2+rng()*3.2)/TIMES[G.time].bite; }
function triggerBite(){ G.state='bite'; G.biteT=0; G.fish=pickSpecies(rng,G.spot,G.time,G.bait,G.luck+(G.level-1)*0.15+(G.buff==='luck'?1:0),G.castDist);
  G.fishKg=+(lerp(G.fish.kg[0],G.fish.kg[1],Math.pow(rng(),0.7))).toFixed(2); sfx.bite(); setMsg('BITE! Press SPACE now!'); burst(G.bobX,waterY(G.bobX),26,'#fff7ae'); }
function hookFish(){
  if(G.state!=='bite') return;
  if(G.biteT>0.85){ G.state='idle'; setMsg('Too late — it slipped off. Cast again.'); return; }
  G.state='fight'; const r=G.fish.rarity;
  G.fight={pos:0.5,zone:0.5,vel:0,progress:0.18,tension:30+r*6,stamina:1,hist:[]};
  setMsg(G.fish.fight.toUpperCase()+' fight — hold to lift zone, release to drop. Keep fish in green!');
}
function landFish(){
  G.state='caught'; G.catches++; G.dayCatch++; G.dayKg=+(G.dayKg+G.fishKg).toFixed(1);
  const worth=Math.round(G.fish.price*(0.6+G.fishKg/Math.max(1,G.fish.kg[1])*0.9));
  G.dayWorth+=worth; if(G.fish.rarity>=2){G.rare++;G.dayRare++;} if(G.fish.rarity>=3){G.epic++;G.dayEpic++;} if(G.fish.rarity>=4)G.legendary++; if(G.fish.rarity===5)G.mythic++;
  G.journal[G.fish.id]=(G.journal[G.fish.id]||0)+1; G.spotsCaught.add(G.spot);
  if(G.keepnet.length<keepCap()) G.keepnet.push({sp:G.fish,kg:G.fishKg});
  G.xp+=(0.025+G.fish.rarity*0.012)/(1+G.level*0.12); if(G.xp>=1&&G.level<20){G.xp-=1;G.level++;G.energyMax+=2;G.energy=G.energyMax;setMsg('LEVEL UP Lv '+G.level+' — energy max +2, luck up, energy refilled!');sfx.quest();}
  burst(760,430,42,RARITY[G.fish.rarity].color); sfx.catchFanfare(G.fish.rarity);
  checkQuests();
}
function loseFish(why){ G.state='idle'; G.shake=8; sfx.snap(); setMsg(why); burst(G.bobX,waterY(G.bobX),20,'#ffffff'); }
function setMsg(m){ G.msg=m; G.msgT=5; }
function burst(x,y,n,col){ for(let i=0;i<n;i++) G.particles.push({x,y,vx:(rng()-0.5)*260,vy:-60-rng()*220,life:0.7+rng()*0.5,col,s:3+rng()*5}); }
function waterY(x){ return 512+Math.sin(G.t*2+x*0.01)*4; }
function dailyQuests(){ const d=new Date(); const seed=d.getFullYear()*372+d.getMonth()*31+d.getDate(); const pool=[...QUESTS]; const out=[]; let x=seed; while(out.length<4&&pool.length){ x=(x*1664525+1013904223)>>>0; out.push(pool.splice(x%pool.length,1)[0]); } return out; }
function checkQuests(){
  const vals={catches:G.dayCatch,rare:G.dayRare,earned:G.dayEarned,spots:G.spotsCaught.size,mythic:G.mythic,epic:G.dayEpic,legendary:G.legendary,species:Object.keys(G.journal).length};
  const avals={catches:G.catches,rare:G.rare,earned:G.earned,spots:G.spotsCaught.size,mythic:G.mythic,epic:G.epic,legendary:G.legendary,species:Object.keys(G.journal).length};
  for(const q of dailyQuests()) if(!G.questDone.has(q.id)&&vals[q.key]>=q.target){G.questDone.add(q.id);G.coins+=q.reward;sfx.quest();setMsg('Quest done +'+q.reward+' coins: '+q.text);}
  for(const a of ACHIEVEMENTS) if(!G.achDone.has(a.id)&&avals[a.key]>=a.target){G.achDone.add(a.id);setMsg('Achievement: '+a.text);}
}
function fishPrice(k){ return Math.round(k.sp.price*(0.6+k.kg/Math.max(1,k.sp.kg[1])*0.9)*sellBonus()); }
function sellOne(i){ const k=G.keepnet[i]; if(!k)return; const v=fishPrice(k); G.coins+=v; G.earned+=v; G.dayEarned+=v; G.keepnet.splice(i,1); sfx.coin(); setMsg('Sold '+k.sp.name+' for '+v+' coins'); checkQuests(); }
const FOODS=[{id:'snack',name:'🍙 Rice Snack',energy:8,price:35},{id:'meal',name:'🍱 Bento Meal',energy:18,price:70},{id:'feast',name:'🍲 Fisher Feast',energy:30,price:110}];
function eatFood(id){ const f=FOODS.find(x=>x.id===id); if(!G.food[id]){setMsg('No '+f.name+' — buy in SHOP');return;} if(G.energy>=G.energyMax){setMsg('Energy full');return;} G.food[id]--; G.energy=Math.min(G.energyMax,G.energy+f.energy); sfx.quest(); setMsg('Ate '+f.name+': +'+f.energy+' energy'); }
function buyFood(id){ const f=FOODS.find(x=>x.id===id); if(G.coins<f.price){setMsg('Need '+f.price+'c for '+f.name);return;} G.coins-=f.price; G.food[id]++; sfx.coin(); setMsg('Bought '+f.name); }
function sellAll(){
  if(!G.keepnet.length){setMsg('Keepnet empty');return;}
  let sum=0; for(const k of G.keepnet) sum+=k.sp.price*(0.6+k.kg/Math.max(1,k.sp.kg[1])*0.9);
  sum=Math.round(sum*sellBonus()); G.coins+=sum; G.earned+=sum; G.dayEarned+=sum; G.keepnet=[]; sfx.coin(); setMsg('Sold catch for '+sum+' coins'); checkQuests();
}
function cook(){
  if(G.keepnet.length>=2){G.keepnet.splice(0,2);G.energy=Math.min(G.energyMax,G.energy+10);G.buff='soup';setMsg('Cooked Reed Soup: +10 energy, wider reel zone');sfx.quest();}
  else setMsg('Need 2 fish in keepnet to cook');
}
function buyGear(g){
  const tier=G.gear[g.id]; if(tier>=3){setMsg(g.name+' maxed');return;}
  const price=g.prices[tier+1]; if(G.coins<price){setMsg('Need '+price+' coins for '+g.tiers[tier+1]);return;}
  G.coins-=price; G.gear[g.id]++; sfx.coin(); setMsg('Bought '+g.tiers[tier+1]+' — '+g.note);
}

// ---------- update ----------
let holding=false;
function update(dt){
  G.t+=dt; if(G.msgT>0)G.msgT-=dt; if(G.shake>0)G.shake-=dt*22; if(G.sonarT>0)G.sonarT-=dt;
  for(const p of G.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=520*dt;p.life-=dt;}
  G.particles=G.particles.filter(p=>p.life>0);
  if(G.state==='charging'){ G.charge=clamp(G.charge+dt*0.85,0,1); if(G.charge>=1) releaseCast(); }
  else if(G.state==='flying'){ G.waitT+=dt; if(G.waitT>0.55) landBobber(); }
  else if(G.state==='waiting'){ G.waitT+=dt; if(G.waitT>=G.biteAt) triggerBite(); }
  else if(G.state==='bite'){ G.biteT+=dt; if(G.biteT>0.9) loseFish('It got away — hook on the bubbles!'); }
  else if(G.state==='fight'&&!SHOT){
    const f=G.fight, r=G.fish.rarity, style=G.fish.fight;
    // rarity drives the fight: common slow+predictable, mythic fast+erratic
    const spd=0.30+r*0.10, frq=0.7+r*0.22;
    let pull=0;
    if(style==='shaker') pull=Math.sin(G.t*7*frq)*(0.45+r*0.08);
    if(style==='runner') pull=Math.sin(G.t*1.7*frq)*(0.5+r*0.08)+Math.sin(G.t*4.3*frq)*(0.08+r*0.04);
    if(style==='diver') pull=Math.sin(G.t*1.4*frq)*(0.55+r*0.08)+Math.sin(G.t*3.7*frq)*0.18;
    if(style==='dasher') pull=(Math.sin(G.t*3.1*frq)>(0.75-r*0.06)?(0.7+r*0.12):-(0.15+r*0.05));
    f.pos=clamp(f.pos+pull*dt*spd*2.2*f.stamina,0.03,0.97);
    f.zone=clamp(f.zone+(holding?0.85:-0.85)*dt,zoneWidth()/2,1-zoneWidth()/2);
    const inside=Math.abs(f.pos-f.zone)<zoneWidth()/2;
    if(inside){ f.progress+=dt*(0.20-G.fish.rarity*0.022); f.stamina-=dt*(0.075-G.fish.rarity*0.008); f.tension-=dt*16; if(Math.random()<dt*7)sfx.reel(); }
    else { f.progress-=dt*0.045; f.tension+=dt*(13+r*3)/tensionTol(); }
    if(holding&&f.tension>82) f.tension+=dt*14; // mashing spikes tension: release!
    f.tension=clamp(f.tension,0,100); f.hist.push(f.pos); if(f.hist.length>60)f.hist.shift();
    if(f.tension>=100) loseFish('Line snapped! Release when tension is red.');
    else if(f.progress>=1) landFish();
    else if(f.progress<=0) loseFish('It shook free. Keep it in the green zone.');
  }
}

// ---------- drawing helpers ----------
function panel(x,y,w,h,fill='rgba(16,34,46,.88)',edge='#ffd166'){ px(c,x,y,w,h,fill); c.strokeStyle=edge;c.lineWidth=3;c.strokeRect(x+1,y+1,w-2,h-2); }
function text(str,x,y,size=18,col='#ffffff',align='left',bold=true){ c.fillStyle=col;c.font=(bold?'700 ':'')+size+'px "Trebuchet MS",Verdana,sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y); }
function chip(x,y,w,label,col='#ffd166'){ panel(x,y,w,34,'rgba(16,34,46,.85)',col); text(label,x+w/2,y+17,16,'#ffffff','center'); }
function button(x,y,w,h,label,fn,col='#ffd166',size=16){ panel(x,y,w,h,'rgba(23,52,69,.94)',col); text(label,x+w/2,y+h/2,size,'#ffffff','center'); G.buttons.push({x,y,w,h,fn}); }

function drawWorld(){
  const spot=SPOTS[G.spot], night=G.time===3, dusk=G.time===2;
  // sky bands
  const bands=night?['#141b3d','#232a5c','#3b3f73','#6d597a']:dusk?['#7ec8e3','#f7c59f','#ff9e7d','#e88ca0']:G.time===0?['#a8d8ea','#f7d6a0','#ffc98b','#ffe9c9']:['#7ec8e3','#a8ddf0','#d6f0f7','#eaf9ff'];
  bands.forEach((col,i)=>px(c,0,i*108,W,110,col));
  // sun / moon
  if(night){ px(c,1050,62,54,54,'#f4f1de'); px(c,1072,52,48,48,bands[0]); for(let i=0;i<50;i++) sparkle(c,(i*173)%1280,30+(i*61)%220,4,'#ffffff'); }
  else { const sx=dusk?980:1080, sy=dusk?300:110; px(c,sx,sy,72,72,'#ffd166'); px(c,sx+10,sy+10,52,52,'#ffe9a8'); }
  // clouds pixel
  c.fillStyle='rgba(255,255,255,.85)';
  for(const [cx,cy,s] of [[150,90,1],[520,64,0.8],[860,120,1.1],[240,170,0.7]]){ const ox=((G.t*6*s+cx)%1400)-60; px(c,ox,cy,120*s,24*s,'rgba(255,255,255,.85)'); px(c,ox+24*s,cy-18*s,70*s,20*s,'rgba(255,255,255,.85)'); }
  // distant pixel mountains
  c.fillStyle=night?'#3a4470':'#7a8fb5';
  for(const [mx,mh] of [[180,105],[430,135],[700,100],[950,125]]){ c.beginPath(); c.moveTo(mx-160,380); c.lineTo(mx,380-mh); c.lineTo(mx+160,380); c.closePath(); c.fill(); px(c,mx-12,380-mh,24,10,'rgba(255,255,255,.75)'); }
  // hills + shore
  px(c,0,360,W,90,spot.hill); px(c,0,330,420,50,spot.hill); px(c,760,340,520,44,spot.hill);
  px(c,0,424,W,26,'#e9d8a6');
  drawHouse(c,64,338);
  for(let i=0;i<9;i++) drawTree(c,250+i*118,438,0.75+((i*37)%40)/80, i%2?'#2f6b4f':'#386641', i%2?'#4e937a':'#6a994e');
  // water
  px(c,0,450,W,270,spot.water); px(c,0,450,W,10,'#dff6ff');
  for(let i=0;i<7;i++) px(c,0,486+i*34,W,16,i%2?'rgba(255,255,255,.10)':'rgba(0,0,0,.08)');
  px(c,0,650,W,70,spot.deep);
  // cast-distance bands: farther = darker water, rarer fish
  px(c,560,450,240,270,'rgba(255,255,255,.06)'); px(c,800,450,240,270,'rgba(0,40,80,.14)'); px(c,1040,450,240,270,'rgba(0,20,60,.26)');
  text('SHALLOW',680,468,14,'rgba(255,255,255,.75)','center'); text('DEEP',920,468,14,'rgba(255,255,255,.85)','center'); text('RARE ZONE',1160,468,14,'#ffd166','center');
  drawFish(c,SPECIES[1],700,590,0.55,1,G.t); drawFish(c,SPECIES[5],940,610,0.7,-1,G.t); drawFish(c,SPECIES[12],1140,585,0.85,1,G.t);
  // sparkles / lily pads / reeds
  for(let i=0;i<36;i++){ const x=(i*97+G.t*22)%1280,y=468+(i*53)%210; px(c,x,y,22,4,'rgba(255,255,255,.55)'); }
  for(const [x,y] of [[150,560],[1120,600],[980,540],[220,650]]){ px(c,x,y,64,14,'#4e937a'); px(c,x+10,y-4,44,8,'#6ab04c'); px(c,x+26,y-12,12,10,'#ffafcc'); }
  for(let i=0;i<14;i++){ const x=30+i*92,y=470+((i*29)%30); px(c,x,y-46,5,48,'#386641'); px(c,x+10,y-36,5,38,'#4e937a'); px(c,x-2,y-56,9,16,'#8a5a3b'); }
  if(night) for(let i=0;i<26;i++) sparkle(c,(i*151)%1280,480+(i*67)%200,5,'#7fffd4');
  // sonar silhouettes
  if(G.sonarT>0){ panel(880,452,360,104,'rgba(8,30,44,.55)','#57b8ff'); text('SONAR · 6.2 m · 3 fish',1060,470,16,'#bfefff','center');
    drawFish(c,SPECIES[5],950,518,0.55,1,G.t); drawFish(c,SPECIES[12],1080,528,0.7,-1,G.t); drawFish(c,SPECIES[1],1180,505,0.4,1,G.t); }
}

function rodTip(){ const bend=G.state==='fight'?34:G.state==='charging'?18:6; return {x:470,y:300+bend*0.4,bend}; }
function drawAnglerScene(){
  drawBoat(c,330,494,G.t);
  drawAngler(c,330,430,G.t,G.state==='fight'?6:0);
  const tip=rodTip();
  // rod
  c.strokeStyle='#5c3d2e'; c.lineWidth=7; c.beginPath(); c.moveTo(368,452); c.quadraticCurveTo(430,360,tip.x,tip.y); c.stroke();
  c.strokeStyle='#c98a5a'; c.lineWidth=3; c.beginPath(); c.moveTo(368,452); c.quadraticCurveTo(430,360,tip.x,tip.y); c.stroke();
  // line + bobber / fish
  let tx=G.bobX, ty=waterY(G.bobX); const showLine=G.state!=='idle'&&G.state!=='caught'&&G.state!=='charging';
  if(G.state==='flying'){ const k=G.waitT/0.55; tx=lerp(tip.x,G.bobX,k); ty=lerp(tip.y,waterY(G.bobX),k)-Math.sin(k*Math.PI)*170; }
  if(G.state==='fight'||SHOT==='cover'||SHOT==='fight'){ tx=820+Math.sin(G.t*2.4)*30; ty=452+Math.sin(G.t*5)*26; }
  if(G.state==='caught'){ tx=760; ty=430; }
  c.strokeStyle=G.state==='fight'&&G.fight.tension>78?'#ff5964':'rgba(255,255,255,.92)'; c.lineWidth=G.state==='fight'?3:2;
  if(showLine){ c.beginPath(); c.moveTo(tip.x,tip.y); c.quadraticCurveTo((tip.x+tx)/2,Math.min(tip.y,ty)+(G.state==='fight'?26:-30),tx,ty); c.stroke(); }
  if(G.state==='waiting'||G.state==='bite'||G.state==='flying'){
    px(c,tx-8,ty-14,16,14,'#e63946'); px(c,tx-8,ty-4,16,8,'#ffffff');
    if(G.state==='waiting'&&G.waitT>G.biteAt-0.8){ for(let i=0;i<5;i++) sparkle(c,tx-30+i*15,ty-16-((G.t*40+i*13)%26),4,'#dff6ff'); }
    if(G.state==='bite'){ text('!',tx,ty-58,54,'#ffd166','center'); sparkle(c,tx,ty-30,12,'#fff7ae'); }
  }
  if(G.state==='fight'||SHOT==='cover'||SHOT==='fight'){
    // splashes + fish on line, jumping
    for(let i=0;i<10;i++) px(c,tx-60+i*13,waterY(tx)-10-((G.t*110+i*19)%44),7,12,'#dff6ff');
    c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=3;for(let i=0;i<3;i++){c.beginPath();c.ellipse(tx,waterY(tx)+8,34+i*26+Math.sin(G.t*4)*4,8+i*5,0,0,Math.PI*2);c.stroke();}
    drawFish(c,G.fish,tx,ty,1.9,-1,G.t*2);
    panel(tx-150,ty-98,300,36,'rgba(16,34,46,.82)',RARITY[G.fish.rarity].color); text(G.fish.name+' · '+G.fishKg+' kg',tx,ty-80,20,RARITY[G.fish.rarity].color,'center');
  }
  if(G.state==='caught') drawFish(c,G.fish,tx,ty,1.7,-1,G.t);
  // keepnet in water beside boat
  px(c,418,528,74,54,'rgba(20,40,54,.55)'); c.strokeStyle='#b8c7c9';c.lineWidth=2;c.strokeRect(418,528,74,54);
  G.keepnet.slice(0,4).forEach((k,i)=>drawFish(c,k.sp,448,544+i*11,0.34,i%2?1:-1,G.t+i));
  text('KEEPNET '+G.keepnet.length+'/'+keepCap(),455,596,13,'#ffffff','center');
}

function drawHUD(){
  panel(14,12,1252,58,'rgba(16,34,46,.90)','#ffd166');
  text('🎣 REEDLIGHT COVE',30,41,24,'#ffd166');
  text('Lv '+G.level,300,34,19); px(c,292,50,110,9,'#243b55'); px(c,292,50,110*G.xp,9,'#7ee08a');
  text('🪙 '+G.coins,440,41,21,'#ffe9a8'); text('◆ '+G.gems,540,41,20,'#7fd4e8');
  text('⚡ '+G.energy+'/'+G.energyMax,620,41,20,'#fff7ae');
  text('🐟 CATCH '+G.dayCatch+' · '+G.dayKg+' kg',730,41,20,'#bfefff');
  text('DAY WORTH '+G.dayWorth+'c',1010,41,21,'#7ee08a'); text('v14.30',1240,706,12,'#5c677d','right');
  // left menu
  const menu=[['🗺 MAP','map'],['🛒 SHOP','shop'],['📖 JOURNAL','journal'],['★ QUESTS','quests'],['🎒 BAG','bag']];
  menu.forEach((m,i)=>button(14,86+i*56,132,46,m[0],()=>{G.panel=G.panel===m[1]?null:m[1];sfx.click();},'#57b8ff',16));
  if(!G.panel){ // spot/time/bait chips right
  chip(1016,86,250,'📍 '+SPOTS[G.spot].name,'#7ee08a');
  chip(1016,128,250,TIMES[G.time].icon+' '+TIMES[G.time].name+' · '+TIMES[G.time].note,'#ffd166');
  chip(1016,170,250,BAITS[G.bait].icon+' '+BAITS[G.bait].name+' bait x'+G.baitStock[G.bait],'#ffafcc');
  // day log right
  panel(1016,214,250,168,'rgba(16,34,46,.86)','#7ee08a');
  text('DAY LOG',1032,236,18,'#7ee08a');
  G.keepnet.slice(-5).forEach((k,i)=>{ drawFish(c,k.sp,1058,266+i*24,0.36,1,G.t); text(k.sp.name,1088,266+i*24,14,'#ffffff'); text(k.kg+'kg',1248,266+i*24,14,'#ffe9a8','right'); });
  if(!G.keepnet.length) text(G.dayCatch?('Sold · '+G.dayCatch+' caught today'):'No fish yet — cast!',1032,270,15,'#b8c7c9');
  } // bottom bar
  panel(14,650,1252,58,'rgba(16,34,46,.92)','#ffd166');
  const act=G.state==='idle'?'HOLD SPACE / MOUSE — CAST':G.state==='charging'?'RELEASE TO CAST '+Math.round((0.25+G.charge*0.8)*18)+' m':G.state==='waiting'?'WAIT FOR BUBBLES…':G.state==='bite'?'HOOK! SPACE!':G.state==='fight'?'HOLD TO REEL · RELEASE TO SLACK':'SPACE — KEEP FISHING';
  button(470,658,340,42,act,()=>{},G.state==='bite'?'#ff5964':'#ffd166',17);
  if(G.state==='charging'){ px(c,440,642,400,10,'#243b55'); px(c,440,642,400*G.charge,10,G.charge>0.85?'#ff5964':'#ffd166'); }
  text(G.msg.slice(0,34),30,679,15,'#dff6ff');
  text('[1-3] spot [T] time [B] bait [R] sonar',1250,679,14,'#b8c7c9','right');
}

function drawFightUI(){
  if(G.state!=='fight') return;
  const f=G.fight,x=540,y=566,w=620;
  panel(x-16,y-44,w+32,118,'rgba(16,34,46,.92)','#ff5964');
  text('REEL — keep the fish in the green zone',x,y-22,17,'#ffffff');
  text(G.fish.fight.toUpperCase()+' · stamina '+Math.round(f.stamina*100)+'%',x+w,y-22,16,'#ffe9a8','right');
  px(c,x,y,w,30,'#243b55');
  const zw=zoneWidth()*w; px(c,x+f.zone*w-zw/2,y,zw,30,'#37b24d');
  px(c,x+f.pos*w-5,y-6,10,42,'#ffd166'); drawFish(c,G.fish,x+f.pos*w,y+15,0.42,1,G.t*3);
  // progress + tension
  text('LAND IT',x,y+48,14,'#7ee08a'); px(c,x+82,y+40,240,14,'#243b55'); px(c,x+82,y+40,240*clamp(f.progress,0,1),14,'#37b24d');
  text('TENSION',x+350,y+48,14,f.tension>78?'#ff5964':'#ffd166'); px(c,x+438,y+40,182,14,'#243b55'); px(c,x+438+182*0.3,y+40,182*0.4,14,'rgba(55,178,77,.65)');
  px(c,x+438+182*0.85,y+36,3,22,'#ff5964'); text('SNAP',x+438+182*0.85,y+66,11,'#ff5964','center'); px(c,x+438,y+40,182*f.tension/100,14,f.tension>78?'#ff5964':f.tension>55?'#ffb340':'#57b8ff');
  // tension history sparkline
  c.strokeStyle='#7fd4e8';c.lineWidth=2;c.beginPath();
  f.hist.forEach((v,i)=>{const hx=x+i*(w/60),hy=y-34-(v-0.5)*18; i?c.lineTo(hx,hy):c.moveTo(hx,hy);}); c.stroke();
}

function drawCaught(){
  if(G.state!=='caught') return;
  const r=RARITY[G.fish.rarity], worth=Math.round(G.fish.price*(0.6+G.fishKg/Math.max(1,G.fish.kg[1])*0.9));
  panel(390,150,500,330,'rgba(16,34,46,.95)',r.color);
  text('★'.repeat(r.stars)+' '+r.name+' CATCH!',640,188,26,r.color,'center');
  drawFish(c,G.fish,640,268,2.6,-1,G.t);
  text(G.fish.name,640,338,34,'#ffffff','center');
  text(G.fishKg+' kg · worth '+worth+'c · '+SPOTS[G.spot].name+' · '+TIMES[G.time].name,640,376,19,'#ffe9a8','center');
  text('Keepnet '+G.keepnet.length+'/'+keepCap()+' · Day: '+G.dayCatch+' fish · '+G.dayKg+' kg · worth '+G.dayWorth+'c',640,408,17,'#bfefff','center');
  button(440,432,180,40,'KEEP FISHING',()=>{G.state='idle';},'#7ee08a',16);
  button(640,432,180,40,'SELL ALL [Enter]',()=>{sellAll();G.state='idle';},'#ffd166',16);
}

function drawPanel(){
  if(!G.panel) return;
  panel(190,92,900,520,'rgba(13,30,42,.97)','#ffd166');
  button(1028,104,44,40,'✕',()=>G.panel=null,'#ff5964',18);
  if(G.panel==='shop'){
    text('🛒 TACKLE SHOP — coins '+G.coins+' · keepnet '+G.dayWorth+'c',220,128,26,'#ffd166'); button(880,104,150,40,'💰 SELL FISH',()=>sellAll(),'#7ee08a',16);
    GEAR.forEach((g,i)=>{ const y=158+i*54,tier=G.gear[g.id];
      text(g.name,220,y+16,20,'#ffffff'); text(g.tiers[tier]+'  '+'●'.repeat(tier+1)+'○'.repeat(3-tier),390,y+16,18,'#7fd4e8');
      text(g.note+'  ['+({rod:['cast 11m','cast 13m','cast 16m','cast 18m'],reel:['zone 20%','zone 24%','zone 27%','zone 31%'],line:['snap tol x1','snap tol x1.3','snap tol x1.6','snap tol x1.9'],box:['cap 8','cap 12','cap 16','cap 20'],sonar:['eyes only','ping 2s','ping+depth','ping+species']}[g.id][tier])+']',390,y+40,15,'#b8c7c9');
      if(tier<3) button(880,y,170,44,'UPGRADE '+g.prices[tier+1]+'c',()=>buyGear(g),'#ffd166',16);
      else text('MAX',965,y+22,18,'#7ee08a','center');
    });
    text('FOOD (eat from BAG when energy runs out):',220,438,18,'#7ee08a'); FOODS.forEach((f,i)=>button(220+i*205,452,190,42,f.name+' +'+f.energy+'⚡ '+f.price+'c',()=>buyFood(f.id),'#7ee08a',14)); text('BAIT — click buys x5 and equips (B switches, 1 used per cast):',220,522,18,'#ffafcc');
    BAITS.forEach((b,i)=>button(220+i*205,538,190,44,b.icon+' '+b.name.split(' ')[0]+' x'+G.baitStock[i]+' · '+(b.price*5)+'c/5',()=>{const cost=b.price*5; if(G.coins<cost){setMsg('Need '+cost+'c for 5 '+b.name);return;} G.coins-=cost; G.baitStock[i]+=5; G.bait=i; sfx.coin(); setMsg('Bought 5 '+b.name+' for '+cost+'c — stock '+G.baitStock[i]);},i===G.bait?'#7ee08a':'#57b8ff',15));
    button(220,586,240,0,'',()=>{});
  }
  if(G.panel==='bag'){
    text('🎒 INVENTORY — coins '+G.coins+' · energy '+G.energy+'/'+G.energyMax,220,128,26,'#ffd166');
    text('FISH ('+G.keepnet.length+'/'+keepCap()+') — click SELL on the one you want',220,162,18,'#7fd4e8');
    if(!G.keepnet.length) text('No fish yet — go cast!',220,196,17,'#b8c7c9');
    G.keepnet.slice(0,8).forEach((k,i)=>{ const y=182+i*40; drawFish(c,k.sp,252,y+14,0.55,1,G.t);
      text(k.sp.name+' · '+k.kg+' kg',300,y+20,17,RARITY[k.sp.rarity].color);
      text(fishPrice(k)+'c',760,y+20,17,'#ffe9a8','right');
      button(800,y,120,34,'SELL',()=>sellOne(i),'#ffd166',15); });
    if(G.keepnet.length) button(800,182+Math.min(8,G.keepnet.length)*40,120,36,'SELL ALL',()=>sellAll(),'#7ee08a',15);
    text('GEAR: '+GEAR.map(g=>g.name+' '+g.tiers[G.gear[g.id]]).join(' · '),220,492,16,'#bfefff'); text('BAIT — click to equip:',220,518,16,'#ffafcc'); BAITS.forEach((b,i)=>button(430+i*160,500,150,34,b.icon+' '+b.name+' x'+G.baitStock[i],()=>{G.bait=i;sfx.click();setMsg('Bait equipped: '+b.name+' x'+G.baitStock[i]);},i===G.bait?'#7ee08a':'#57b8ff',13));
    text('FOOD:',220,562,17,'#7ee08a');
    FOODS.forEach((f,i)=>button(300+i*255,540,240,42,f.name+' x'+G.food[f.id]+' +'+f.energy+'⚡ EAT',()=>eatFood(f.id),'#7ee08a',14));
  }
  if(G.panel==='map'){
    text('🗺 SPOTS & TIMES — spot and time change the fish',220,128,26,'#ffd166');
    SPOTS.forEach((s,i)=>{ const x=220+i*290; panel(x,160,270,210,i===G.spot?'rgba(30,80,60,.95)':'rgba(23,52,69,.95)',i===G.spot?'#7ee08a':'#57b8ff');
      px(c,x+14,178,242,70,s.sky[1]); px(c,x+14,248,242,54,s.water); drawTree(c,x+60,252,0.55); drawTree(c,x+210,252,0.7);
      text(s.name,x+135,326,20,'#ffffff','center'); text(s.sub,x+135,350,14,'#bfefff','center');
      button(x+45,382,180,40,i===G.spot?'FISHING HERE':'TRAVEL',()=>{G.spot=i;G.panel=null;setMsg('Spot: '+s.name);},'#7ee08a',16); });
    TIMES.forEach((tm,i)=>button(220+i*205,440,190,52,tm.icon+' '+tm.name+'\n'+tm.note,()=>{G.time=i;setMsg(tm.name+': '+tm.note);},i===G.time?'#ffd166':'#57b8ff',16));
    text('Radar/sonar [R]: ping costs nothing, shows fish below for 2s. Gear tier '+G.gear.sonar+'.',220,540,17,'#bfefff');
    text('Recipes: '+RECIPES.map(r=>r.name+' ('+r.buff+')').join(' · '),220,572,16,'#ffe9a8');
  }
  if(G.panel==='journal'){
    text('📖 FISH JOURNAL — '+Object.keys(G.journal).length+'/'+SPECIES.length+' species',220,128,26,'#ffd166');
    let jy=152;
    for(let r=0;r<6;r++){ const list=SPECIES.filter(s=>s.rarity===r);
      text(RARITY[r].name+' ('+list.filter(s=>G.journal[s.id]).length+'/'+list.length+')',220,jy+16,17,RARITY[r].color);
      list.forEach((s,i)=>{ const x=360+(i%4)*180,y=jy+Math.floor(i/4)*54,known=G.journal[s.id];
        panel(x,y,168,46,'rgba(23,52,69,.9)',RARITY[r].color);
        if(known) drawFish(c,s,x+32,y+24,0.45,1,G.t); else text('???',x+32,y+24,16,'#5c677d','center');
        text(known?s.name:'Unknown',x+66,y+18,13,'#ffffff'); text(['Lake','River','Moon Pier'][s.spot],x+66,y+37,12,'#b8c7c9'); });
      jy+=Math.ceil(list.length/4)*54+8; }
  }
  if(G.panel==='quests'){
    text('★ QUESTS & ACHIEVEMENTS',220,128,26,'#ffd166');
    const vals={catches:G.dayCatch,rare:G.dayRare,earned:G.dayEarned,spots:G.spotsCaught.size,mythic:G.mythic,epic:G.dayEpic,legendary:G.legendary,species:Object.keys(G.journal).length};
    const avals={catches:G.catches,rare:G.rare,earned:G.earned,spots:G.spotsCaught.size,mythic:G.mythic,epic:G.epic,legendary:G.legendary,species:Object.keys(G.journal).length};
    dailyQuests().forEach((q,i)=>{ const y=162+i*50,done=G.questDone.has(q.id);
      text((done?'✓ ':'○ ')+q.text,220,y,20,done?'#7ee08a':'#ffffff');
      text(Math.min(vals[q.key],q.target)+'/'+q.target+' · reward '+q.reward+'c',1040,y,17,'#ffe9a8','right');
      px(c,220,y+18,820,10,'#243b55'); px(c,220,y+18,820*clamp(vals[q.key]/q.target,0,1),10,'#37b24d'); });
    text('ACHIEVEMENTS ('+ACHIEVEMENTS.filter(a=>G.achDone.has(a.id)).length+'/'+ACHIEVEMENTS.length+')',220,386,20,'#7fd4e8');
    ACHIEVEMENTS.forEach((a,i)=>{ const x=220+(i%3)*290,y=402+Math.floor(i/3)*38,done=G.achDone.has(a.id);
      panel(x,y,270,30,'rgba(23,52,69,.9)',done?'#ffd166':'#5c677d'); text((done?'🏆 ':'🔒 ')+a.text+' '+Math.min(avals[a.key],a.target)+'/'+a.target,x+135,y+15,14,done?'#ffe9a8':'#8d99ae','center'); });
  }
}

function draw(){
  G.buttons=[];
  c.save(); if(G.shake>0)c.translate((Math.random()-0.5)*G.shake,(Math.random()-0.5)*G.shake);
  drawWorld(); drawAnglerScene(); c.restore();
  drawHUD(); drawFightUI(); drawCaught(); drawPanel();
  for(const p of G.particles) px(c,p.x,p.y,p.s,p.s,p.col);
}

// ---------- input ----------
function press(){ if(G.panel)return; if(G.state==='idle')startCharge(); else if(G.state==='bite')hookFish(); else if(G.state==='caught')G.state='idle'; holding=true; }
function release(){ holding=false; if(G.state==='charging')releaseCast(); }
addEventListener('keydown',e=>{
  if(e.repeat)return;
  if(e.code==='Space'){e.preventDefault();press();}
  if(e.key>='1'&&e.key<='3'){G.spot=+e.key-1;setMsg('Spot: '+SPOTS[G.spot].name);}
  if(e.key==='t'||e.key==='T'){G.time=(G.time+1)%4;setMsg(TIMES[G.time].name+': '+TIMES[G.time].note);}
  if(e.key==='b'||e.key==='B'){G.bait=(G.bait+1)%4;setMsg('Bait: '+BAITS[G.bait].name+' x'+G.baitStock[G.bait]+' — '+BAITS[G.bait].note);}
  if(e.key==='r'||e.key==='R'){G.sonarT=2.2;sfx.bite();setMsg('Sonar ping — fish below!');}
  if(e.key==='Enter'){sellAll(); if(G.state==='caught')G.state='idle';}
  if(e.key==='c'||e.key==='C')cook();
  if(e.key==='s'||e.key==='S')G.panel=G.panel==='shop'?null:'shop';
  if(e.key==='m'||e.key==='M')G.panel=G.panel==='map'?null:'map';
  if(e.key==='j'||e.key==='J')G.panel=G.panel==='journal'?null:'journal';
  if(e.key==='i'||e.key==='I')G.panel=G.panel==='bag'?null:'bag';
  if(e.key==='q'||e.key==='Q')G.panel=G.panel==='quests'?null:'quests';
  if(e.key==='Escape')G.panel=null;
});
addEventListener('keyup',e=>{ if(e.code==='Space')release(); });
cv.addEventListener('pointerdown',e=>{
  const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
  for(const b of [...G.buttons].reverse()) if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h&&b.h>0){b.fn();return;}
  press();
});
addEventListener('pointerup',release);

let last=performance.now();
function frame(now){ const dt=Math.min(0.05,(now-last)/1000); last=now; update(SHOT?0.016:dt); draw(); requestAnimationFrame(frame); }
requestAnimationFrame(frame);
// save + daily quest reset
function saveGame(){ if(SHOT)return; try{ localStorage.setItem('reedlight',JSON.stringify({date:new Date().toDateString(),coins:G.coins,gems:G.gems,energy:G.energy,energyMax:G.energyMax,level:G.level,xp:G.xp,catches:G.catches,dayCatch:G.dayCatch,dayKg:G.dayKg,dayWorth:G.dayWorth,earned:G.earned,rare:G.rare,epic:G.epic,legendary:G.legendary,mythic:G.mythic,gear:G.gear,food:G.food,baitStock:G.baitStock,journal:G.journal,questDone:[...G.questDone],achDone:[...G.achDone],keepnet:G.keepnet.map(k=>({id:k.sp.id,kg:k.kg}))})); }catch(e){} }
function loadGame(){ if(SHOT)return; try{ const d=JSON.parse(localStorage.getItem('reedlight')||'null'); if(!d)return;
  Object.assign(G,{coins:d.coins,gems:d.gems,energy:d.energy,energyMax:d.energyMax,level:d.level,xp:d.xp,catches:d.catches,earned:d.earned,rare:d.rare,epic:d.epic||0,legendary:d.legendary||0,mythic:d.mythic,gear:d.gear,food:d.food,baitStock:d.baitStock,journal:d.journal,achDone:new Set(d.achDone)});
  G.keepnet=(d.keepnet||[]).map(k=>({sp:SPECIES.find(x=>x.id===k.id),kg:k.kg})).filter(k=>k.sp);
  if(d.date===new Date().toDateString()){ G.dayCatch=d.dayCatch;G.dayKg=d.dayKg;G.dayWorth=d.dayWorth;G.questDone=new Set(d.questDone); }
  else { G.dayCatch=0;G.dayKg=0;G.dayWorth=0;G.dayEarned=0;G.dayRare=0;G.dayEpic=0;G.spotsCaught=new Set();G.questDone=new Set();G.energy=G.energyMax; setMsg('New day — quests reset, energy refilled!'); }
 }catch(e){} }
loadGame(); setInterval(saveGame,3000); addEventListener('beforeunload',saveGame);
window.__reedlight={G,sellAll,cook,startCharge,releaseCast,hookFish};
