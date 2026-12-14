// Procedural pixel art: fish by species, angler, boat, trees, house. One palette, hard outlines.
export function px(c,x,y,w,h,col){ c.fillStyle=col; c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h)); }
export function drawFish(c, sp, x, y, scale, flip=1, t=0){
  const s=scale, wag=Math.sin(t*10)*3*s;
  c.save(); c.translate(x,y); c.scale(flip,1);
  // forked tail
  px(c,-38*s,-14*s+wag*0.4,16*s,9*s,sp.fin); px(c,-38*s,5*s+wag*0.4,16*s,9*s,sp.fin);
  px(c,-28*s,-6*s,12*s,12*s,sp.fin);
  // body: tapered nose to the right, dark outline rows first
  const rows=[[-20,-9,40,5],[-25,-5,52,5],[-27,0,58,6],[-25,5,52,5],[-18,9,38,5]];
  for(const [rx,ry,rw,rh] of rows) px(c,(rx-1)*s,(ry-1)*s,(rw+2)*s,(rh+2)*s,'rgba(10,25,35,.55)');
  for(const [rx,ry,rw,rh] of rows) px(c,rx*s,ry*s,rw*s,rh*s,sp.body);
  px(c,24*s,-3*s,8*s,7*s,sp.body);
  px(c,-18*s,5*s,40*s,7*s,sp.belly);
  // dorsal + pectoral fins
  px(c,-6*s,-14*s,16*s,6*s,sp.fin); px(c,2*s,6*s,12*s,5*s,sp.fin);
  // patterns
  if(sp.pattern==='bars'){ for(let i=0;i<3;i++) px(c,(-12+i*12)*s,-7*s,5*s,15*s,sp.fin); }
  if(sp.pattern==='spots'){ for(let i=0;i<7;i++) px(c,(-16+(i*37)%36)*s,(-5+(i*23)%11)*s,4*s,4*s,sp.fin); }
  if(sp.pattern==='stripe') px(c,-24*s,-1*s,50*s,4*s,sp.fin);
  if(sp.pattern==='patches'){ px(c,-14*s,-7*s,14*s,9*s,sp.fin); px(c,8*s,1*s,12*s,8*s,sp.fin); }
  if(sp.pattern==='scales'){ for(let i=0;i<4;i++) for(let j=0;j<2;j++) px(c,(-18+i*11)*s,(-5+j*8)*s,6*s,3*s,sp.fin); }
  if(sp.pattern==='plates'){ for(let i=0;i<4;i++) px(c,(-16+i*12)*s,-9*s,5*s,5*s,sp.fin); }
  if(sp.pattern==='glow'){ px(c,-2*s,-18*s,4*s,8*s,sp.fin); px(c,-4*s,-22*s,8*s,6*s,'#fff7ae'); }
  if(sp.pattern==='whiskers'){ px(c,24*s,4*s,14*s,2*s,'#e8eef2'); px(c,24*s,8*s,12*s,2*s,'#e8eef2'); }
  // gill + eye + mouth
  px(c,14*s,-7*s,3*s,15*s,'rgba(0,0,0,.25)');
  px(c,19*s,-4*s,6*s,6*s,'#ffffff'); px(c,21*s,-3*s,4*s,4*s,'#14202b');
  px(c,25*s,3*s,5*s,2*s,'#14202b');
  c.restore();
}
export function drawAngler(c,x,y,t,lean=0){
  const bob=Math.sin(t*2)*2;
  // legs / boots
  px(c,x-14,y+34+bob,11,20,'#3d5a80'); px(c,x+4,y+34+bob,11,20,'#355070');
  px(c,x-16,y+52+bob,15,6,'#5c3d2e'); px(c,x+3,y+52+bob,15,6,'#5c3d2e');
  // coat
  px(c,x-18,y-2+bob+lean,36,40,'#e07a5f'); px(c,x-18,y+28+bob+lean,36,8,'#c95f43');
  px(c,x-4,y-2+bob+lean,8,40,'#f4f1de');
  // arm to rod
  px(c,x+12,y+8+bob+lean,26,9,'#e07a5f'); px(c,x+34,y+8+bob+lean,9,9,'#f2c09a');
  // head + hat
  px(c,x-13,y-34+bob+lean,27,30,'#f2c09a');
  px(c,x-20,y-38+bob+lean,42,8,'#f2cc8f'); px(c,x-13,y-50+bob+lean,28,14,'#e9b872');
  px(c,x+4,y-22+bob+lean,5,5,'#14202b'); px(c,x+8,y-12+bob+lean,7,3,'#b5654d');
  px(c,x-13,y-16+bob+lean,6,14,'#6d4c41');
}
export function drawBoat(c,x,y,t){
  const bob=Math.sin(t*1.7)*3;
  px(c,x-95,y+bob,190,14,'#8a5a3b'); px(c,x-82,y+13+bob,164,16,'#6d452b');
  px(c,x-62,y+28+bob,124,12,'#54331f');
  for(let i=0;i<5;i++) px(c,x-80+i*36,y+2+bob,4,24,'rgba(0,0,0,.22)');
  px(c,x-95,y-4+bob,190,6,'#c98a5a');
  // lantern + crate + bucket
  px(c,x-78,y-34+bob,6,30,'#54331f'); px(c,x-86,y-48+bob,22,20,'#ffd166'); px(c,x-82,y-44+bob,14,12,'#fff3b0');
  px(c,x+52,y-22+bob,34,22,'#a9744f'); px(c,x+52,y-22+bob,34,5,'#c98a5a');
  px(c,x+24,y-16+bob,22,16,'#57b8b2'); px(c,x+24,y-16+bob,22,4,'#bfefff');
}
export function drawTree(c,x,y,s,col='#2f6b4f',col2='#4e937a'){
  px(c,x-4*s,y-34*s,8*s,36*s,'#5c3d2e');
  px(c,x-24*s,y-72*s,48*s,26*s,col); px(c,x-18*s,y-92*s,36*s,24*s,col2); px(c,x-10*s,y-108*s,20*s,20*s,col);
  px(c,x-16*s,y-64*s,8*s,6*s,'rgba(255,255,255,.25)');
}
export function drawHouse(c,x,y){
  px(c,x,y,150,86,'#f4e3c1'); px(c,x-12,y-34,174,36,'#b5654d'); px(c,x+8,y-52,134,22,'#c97b5f');
  px(c,x+18,y+22,34,64,'#7d5a3b'); px(c,x+78,y+18,42,36,'#ffe9a8'); px(c,x+96,y+18,4,36,'#7d5a3b'); px(c,x+78,y+34,42,4,'#7d5a3b');
  px(c,x+118,y-72,20,34,'#9a8c98');
}
export function sparkle(c,x,y,s,col='#fff7ae'){ px(c,x-s,y-2,s*2,4,col); px(c,x-2,y-s,4,s*2,col); }
