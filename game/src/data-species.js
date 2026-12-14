// Species table: rarity common..mythic, habitat, active time, bait, fight style, price.
export const RARITY = [
  { name:'COMMON', color:'#b8c7c9', stars:1 },
  { name:'UNCOMMON', color:'#7ee08a', stars:2 },
  { name:'RARE', color:'#57b8ff', stars:3 },
  { name:'EPIC', color:'#c07bff', stars:4 },
  { name:'LEGENDARY', color:'#ffb340', stars:5 },
  { name:'MYTHIC', color:'#ff5f8f', stars:6 },
 {id:'voidray',name:'Void Lantern Ray',rarity:5,spot:2,time:[3],bait:2,kg:[25,80],price:2100,fight:'dasher',body:'#2b2d5c',fin:'#00f5d4',belly:'#9bf6ff',pattern:'glow'},
 {id:'ancient',name:'Ancient Reed Turtlefish',rarity:5,spot:0,time:[0,3],bait:0,kg:[60,160],price:2800,fight:'diver',body:'#386641',fin:'#a7c957',belly:'#f2e8cf',pattern:'plates'},
];
// fight: shaker=fast spikes, runner=long pulls, diver=heavy steady, dasher=bursts
export const SPECIES = [
 {id:'perch',name:'Sun Perch',rarity:0,spot:0,time:[0,1,2],bait:0,kg:[0.2,0.9],price:14,fight:'shaker',body:'#f2b04a',fin:'#d96c2c',belly:'#ffe3a3',pattern:'bars'},
 {id:'minnow',name:'Reed Minnow',rarity:0,spot:0,time:[0,1],bait:0,kg:[0.05,0.3],price:7,fight:'dasher',body:'#a8c8b8',fin:'#6f9a86',belly:'#eef6da',pattern:'stripe'},
 {id:'carp',name:'Mud Carp',rarity:0,spot:0,time:[1,2,3],bait:1,kg:[0.8,3.2],price:22,fight:'diver',body:'#b08954',fin:'#7d5a33',belly:'#e8cf9e',pattern:'scales'},
 {id:'trout',name:'Brook Trout',rarity:1,spot:1,time:[0,1],bait:2,kg:[0.4,1.8],price:38,fight:'runner',body:'#7fb069',fin:'#e07a5f',belly:'#f4f1de',pattern:'spots'},
 {id:'catfish',name:'Whisker Catfish',rarity:1,spot:0,time:[2,3],bait:1,kg:[1.5,6],price:46,fight:'diver',body:'#5d6d7e',fin:'#3d4a59',belly:'#cfd8dc',pattern:'whiskers'},
 {id:'bass',name:'Lantern Bass',rarity:1,spot:0,time:[2,3],bait:2,kg:[0.7,3.5],price:52,fight:'shaker',body:'#4e937a',fin:'#2f6b57',belly:'#ffe9a8',pattern:'glow'},
 {id:'pike',name:'River Pike',rarity:2,spot:1,time:[0,1,2],bait:3,kg:[2,8],price:95,fight:'runner',body:'#6a994e',fin:'#386641',belly:'#f2e8cf',pattern:'long'},
 {id:'koi',name:'Ember Koi',rarity:2,spot:0,time:[0,2],bait:1,kg:[1,4],price:120,fight:'dasher',body:'#f4f1de',fin:'#e63946',belly:'#ffffff',pattern:'patches'},
 {id:'eel',name:'Glass Eel',rarity:2,spot:1,time:[3],bait:0,kg:[0.3,1.2],price:110,fight:'dasher',body:'#bfefff',fin:'#7fd4e8',belly:'#ffffff',pattern:'long'},
 {id:'snapper',name:'Coral Snapper',rarity:2,spot:2,time:[1,2],bait:3,kg:[1.2,5],price:105,fight:'shaker',body:'#ef6f6c',fin:'#c4454a',belly:'#ffd9c0',pattern:'stripe'},
 {id:'tuna',name:'Bluefin Runner',rarity:3,spot:2,time:[0,1],bait:3,kg:[8,35],price:260,fight:'runner',body:'#355070',fin:'#1d3557',belly:'#eaf4ff',pattern:'sleek'},
 {id:'sturgeon',name:'Old Sturgeon',rarity:3,spot:1,time:[2,3],bait:1,kg:[10,45],price:300,fight:'diver',body:'#8d99ae',fin:'#5c677d',belly:'#edf2f4',pattern:'plates'},
 {id:'moonfish',name:'Moon Moth Fish',rarity:4,spot:2,time:[3],bait:2,kg:[2,7],price:620,fight:'dasher',body:'#e9e4ff',fin:'#9d8cff',belly:'#ffffff',pattern:'glow'},
 {id:'goldcarp',name:'Gilded Carp King',rarity:4,spot:0,time:[0],bait:1,kg:[5,15],price:700,fight:'diver',body:'#ffc300',fin:'#ff8500',belly:'#fff3b0',pattern:'scales'},
 {id:'emberkoi',name:'Ember Koi Sage',rarity:4,spot:1,time:[2],bait:1,kg:[4,11],price:660,fight:'shaker',body:'#ff6b35',fin:'#ffd166',belly:'#fff3b0',pattern:'patches'},
 {id:'levi',name:'Reedlight Leviathan',rarity:5,spot:2,time:[3],bait:3,kg:[40,120],price:2400,fight:'runner',body:'#12355b',fin:'#ff5f8f',belly:'#7fd4e8',pattern:'glow'},
 {id:'guppy',name:'Bubble Guppy',rarity:0,spot:2,time:[0,1,2],bait:0,kg:[0.05,0.4],price:9,fight:'dasher',body:'#ffafcc',fin:'#ff70a6',belly:'#fff0f6',pattern:'spots'},
 {id:'salmon',name:'Copper Salmon',rarity:1,spot:1,time:[0,2],bait:2,kg:[1,5],price:64,fight:'runner',body:'#e5989b',fin:'#b56576',belly:'#ffe5d9',pattern:'sleek'},
 {id:'angler',name:'Pier Angler',rarity:3,spot:2,time:[3],bait:3,kg:[3,12],price:340,fight:'diver',body:'#3a506b',fin:'#1c2541',belly:'#5bc0be',pattern:'glow'},
];
export function pickSpecies(rng, spot, time, bait, luck, dist){
  const pool = SPECIES.map(s=>{
    let w = [100,36,10,3,0.9,0.22][s.rarity];
    if(s.spot!==spot) w*=0.08;
    if(!s.time.includes(time)) w*=0.12;
    if(s.bait===bait) w*=2.4; else w*=0.55;
    w *= 1 + luck*s.rarity*0.35;
    w *= dist>0.72 ? (1+s.rarity*0.5) : 1;
    return {s,w};
  });
  let total = pool.reduce((a,p)=>a+p.w,0), r = rng()*total;
  for(const p of pool){ r-=p.w; if(r<=0) return p.s; }
  return pool[0].s;
}
