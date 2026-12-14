// Tiny WebAudio sfx: cast whoosh, plop, bite ding, reel clicks, catch jingle, coin.
let ctx=null;
function ac(){ if(!ctx) ctx=new (window.AudioContext||window.webkitAudioContext)(); if(ctx.state==='suspended') ctx.resume(); return ctx; }
function tone(f0,f1,dur,type='sine',vol=0.12,when=0){
  try{ const a=ac(),o=a.createOscillator(),g=a.createGain(),t=a.currentTime+when;
  o.type=type; o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+dur);
  g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.001,t+dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t+dur+0.02);}catch(e){}
}
export const sfx={
  cast(){tone(900,220,0.28,'triangle',0.08);},
  plop(){tone(420,90,0.18,'sine',0.16);},
  bite(){tone(1180,1180,0.09,'square',0.07); tone(1560,1560,0.12,'square',0.07,0.1);},
  reel(){tone(700,520,0.05,'square',0.035);},
  snap(){tone(1400,180,0.22,'sawtooth',0.1);},
  catchFanfare(r=0){[523,659,784,1046].forEach((f,i)=>tone(f,f,0.16,'triangle',0.11,i*0.09)); if(r>=3)[1318,1568].forEach((f,i)=>tone(f,f,0.22,'triangle',0.11,0.38+i*0.11));},
  coin(){tone(1320,1760,0.1,'square',0.06);},
  click(){tone(800,800,0.04,'square',0.04);},
  quest(){[784,988,1175].forEach((f,i)=>tone(f,f,0.14,'triangle',0.09,i*0.08));},
};
