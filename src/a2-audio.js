
/* ================= ÂM THANH: bus trộn + vang, nhạc nền từng chặng, động cơ, âm nền, hiệu ứng lớn ================= */
// Toàn bộ âm thanh được tổng hợp bằng WebAudio (không dùng file âm thanh của người khác).
let BUS=null;
function mkBus(){const a=AC;if(!a)return null;if(a.state==='suspended')a.resume();if(BUS)return BUS;
 const comp=a.createDynamicsCompressor();comp.threshold.value=-16;comp.knee.value=12;comp.ratio.value=5;comp.attack.value=.004;comp.release.value=.25;comp.connect(a.destination);
 const master=a.createGain();master.gain.value=G.sound?1:0;master.connect(comp);
 const g=v=>{const n=a.createGain();n.gain.value=v;n.connect(master);return n};
 const L=a.sampleRate*2.4|0,ir=a.createBuffer(2,L,a.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/L,3.2)}
 const rv=a.createConvolver();rv.buffer=ir;const rvg=g(.32);rv.connect(rvg);
 BUS={master,sfx:g(.9),mus:g(.5),amb:g(.6),rv};return BUS}
function SFXOUT(){return mkBus().sfx}
function audioMute(){if(BUS)BUS.master.gain.setTargetAtTime(G.sound?1:0,AC.currentTime,.05)}
const mtof=m=>440*Math.pow(2,(m-69)/12);

// nguồn âm cơ bản: dao động / nhiễu có lọc + đường bao
function tone(type,f,t,dur,vol,out,o){o=o||{};const a=AC,os=a.createOscillator(),g=a.createGain();os.type=type;os.frequency.setValueAtTime(f,t);
 if(o.f1)os.frequency.exponentialRampToValueAtTime(o.f1,t+(o.ft||dur));if(o.det)os.detune.value=o.det;
 if(o.vib){const l=a.createOscillator(),lg=a.createGain();l.frequency.value=5.5;lg.gain.value=o.vib;l.connect(lg);lg.connect(os.detune);l.start(t);l.stop(t+dur+.1)}
 let n=os;if(o.lp){const fl=a.createBiquadFilter();fl.type='lowpass';fl.frequency.setValueAtTime(o.lp,t);if(o.lp1)fl.frequency.exponentialRampToValueAtTime(o.lp1,t+(o.lpt||dur*.4));fl.Q.value=o.q||.7;os.connect(fl);n=fl}
 n.connect(g);g.connect(out||BUS.sfx);if(o.rv){const s=a.createGain();s.gain.value=o.rv;g.connect(s);s.connect(BUS.rv)}
 const A=o.a||.005,R=Math.min(o.r||dur*.6,dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+A);g.gain.setValueAtTime(vol,t+Math.max(A,dur-R));g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 os.start(t);os.stop(t+dur+.05)}
function hiss(t,dur,vol,out,o){o=o||{};const a=AC,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=NB;s.loop=dur>1.9;
 f.type=o.ft||'bandpass';f.frequency.setValueAtTime(o.f||1000,t);if(o.f1)f.frequency.exponentialRampToValueAtTime(o.f1,t+(o.ft1||dur));f.Q.value=o.q||.8;
 s.connect(f);f.connect(g);g.connect(out||BUS.sfx);if(o.rv){const r=a.createGain();r.gain.value=o.rv;g.connect(r);r.connect(BUS.rv)}
 const A=o.a||.003;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+A);if(o.hold)g.gain.setValueAtTime(vol,t+A+o.hold);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 s.start(t,Math.random()*.5);s.stop(t+dur+.05)}

// nhạc cụ tổng hợp
const I={
 drum(t,v,f0,f1,d,out){tone('sine',f0||90,t,d||.55,.9*v,out,{f1:f1||38,ft:.18,rv:.25});hiss(t,.06,.25*v,out,{f:1400,q:.6})},
 snare(t,v,out){hiss(t,.17,.45*v,out,{ft:'highpass',f:1600,rv:.15});tone('triangle',200,t,.09,.3*v,out,{f1:140})},
 hat(t,v,out){hiss(t,.045,.12*v,out,{ft:'highpass',f:7500})},
 brass(t,m,d,v,out){for(const dt of[-8,8])tone('sawtooth',mtof(m),t,d,.07*v,out,{det:dt,a:.05,r:Math.min(.25,d*.5),lp:500,lp1:2600,lpt:.09,q:1.2,vib:d>.5?7:0,rv:.35})},
 pad(t,ms,d,v,out){for(const m of ms)for(const dt of[-11,11])tone('sawtooth',mtof(m),t,d,.025*v,out,{det:dt,a:Math.min(.7,d*.3),r:Math.min(.9,d*.4),lp:900,rv:.5})},
 bass(t,m,d,v,out){tone('triangle',mtof(m),t,d,.3*v,out,{r:d*.5});tone('sine',mtof(m-12),t,d,.25*v,out,{r:d*.5})},
 cym(t,v,out){hiss(t,2.4,.22*v,out,{ft:'highpass',f:5200,rv:.4})},
 roll(t,d,v,out){const n=Math.floor(d/.05);for(let i=0;i<n;i++){const k=i/n;I.drum(t+i*.05,(.15+.6*k*k)*v,96,74,.25,out)}I.drum(t+d,1.1*v,100,40,1.2,out);I.cym(t+d,.8*v,out)},
};

// nhạc nền: bộ tuần tự đặt lịch trước 0,25 giây
const CH={Dm:[50,53,57],Bb:[46,50,53],C:[48,52,55],A:[45,49,52],Gm:[43,46,50],F:[41,45,48],D:[50,54,57],G:[43,47,50],Am:[45,48,52]};
const PAT={
 menu:{bpm:70,len:64,play(i,t,d){const c=[CH.Dm,CH.Bb,CH.C,CH.A][i>>4],o=BUS.mus;if(i%16===0){I.pad(t,c.map(x=>x+12),16*d,1,o);I.bass(t,c[0]-12,4*d,.6,o);I.drum(t,.5,80,40,.8,o)}if(i%16===10)I.drum(t,.25,80,40,.6,o)}},
 st1:{bpm:92,len:64,play(i,t,d){const c=[CH.Dm,CH.Dm,CH.Bb,CH.A][i>>4],o=BUS.mus,j=i%16;if(j===0)I.pad(t,c.map(x=>x+12),16*d,.8,o);
  if([0,7,8,14].includes(j))I.drum(t,j===0?.8:.45,85,40,.6,o);if(j%4===0)I.bass(t,c[0]-12,d*1.6,.7,o);if(j%2===1)I.hat(t,.35,o);
  if(i===60||i===62)I.drum(t,.5,120,70,.3,o)}},
 st2:{bpm:128,len:64,play(i,t,d){const c=[CH.Dm,CH.Bb,CH.Gm,CH.A][i>>4],o=BUS.mus,j=i%16;
  if(j===0){I.pad(t,c.map(x=>x+12),16*d,.7,o);I.brass(t,c[2]+12,d*1.5,.8,o);I.brass(t,c[0]+12,d*1.5,.8,o)}
  if(j%2===0)I.bass(t,c[0]-12+(j===6||j===14?12:0),d*.9,.55,o);if([0,6,8,10].includes(j))I.drum(t,.7,70,38,.4,o);if(j===4||j===12)I.snare(t,.7,o);I.hat(t,j%2?.2:.4,o);
  if(i>=56&&i%2===0)I.drum(t,.4,140-(i-56)*6,80,.25,o)}},
 st3:{bpm:116,len:64,mel:[62,0,66,69,74,0,73,71, 71,0,67,71,74,0,79,78, 76,0,73,69,64,0,69,73, 74,-1,-1,-1,0,0,0,0],
  play(i,t,d){const c=[CH.D,CH.G,CH.A,CH.D][i>>4],o=BUS.mus,j=i%16;
  if(j===0){I.pad(t,c.map(x=>x+12),16*d,.6,o);I.drum(t,.8,80,40,.6,o)}if(j===8)I.drum(t,.6,80,40,.5,o);
  if([0,2,3,4,6,8,10,11,12,14].includes(j))I.snare(t,j%8===0?.65:.3,o);if(j===0||j===8)I.bass(t,c[0]-12,d*3,.6,o);if(j===4||j===12)I.bass(t,c[2]-12,d*3,.5,o);
  if(i%2===0){const k=i>>1,m=this.mel[k];if(m>0){let n=1;while(this.mel[k+n]===-1)n++;I.brass(t,m,d*2*n*.92,.8,o)}}}},
 endA:{bpm:100,len:32,play(i,t,d){const o=BUS.mus;if(i===0)I.pad(t,[38,45,50,57],32*d,.9,o);if(i%4===0)I.drum(t,.75,70,36,.6,o);if(i>=16)I.snare(t,.12+(i-16)/16*.5,o);if(i%8===4)I.bass(t,38,d*2,.7,o)}},
 endB:{bpm:84,len:64,mel:[69,74,78,81, 79,78,76,74, 73,76,81,79, 78,-1,74,-1],
  play(i,t,d){const c=[CH.D,CH.G,CH.A,CH.D][i>>4],o=BUS.mus,j=i%16;
  if(j===0){c.forEach(m=>I.brass(t,m+12,d*15,.55,o));I.pad(t,c.map(x=>x+24),16*d,.6,o);I.bass(t,c[0]-12,d*15,.7,o);I.drum(t,1,90,40,1,o);if(i===0)I.cym(t,.7,o)}
  if(j===12)I.roll(t,d*4,.35,o);if(i%4===0){const k=i>>2,m=this.mel[k];if(m>0){let n=1;while(this.mel[k+n]===-1)n++;I.brass(t,m+12,d*4*n*.95,1,o)}}}},
};
const MUS={on:null,i:0,next:0,iv:0};
function music(n){MUS.on=n&&PAT[n]?n:null;MUS.i=0;if(AC)MUS.next=AC.currentTime+.08;if(!MUS.iv)MUS.iv=setInterval(musTick,50)}
function musTick(){if(!AC||!BUS||!MUS.on||!G.sound)return;const P=PAT[MUS.on],d=60/P.bpm/4,now=AC.currentTime;if(MUS.next<now-.3)MUS.next=now+.02;
 while(MUS.next<now+.25){P.play(MUS.i%P.len,MUS.next,d);MUS.next+=d;MUS.i++}}

// tiếng động cơ: xung răng cưa qua lọc thấp, điều biên theo vòng tua, thêm nhiễu ầm
const ENG={n:null,kind:'',clank:0};
function engineOn(kind){engineOff();if(!AC)return;mkBus();const a=AC,t=a.currentTime;
 const o1=a.createOscillator(),o2=a.createOscillator(),lp=a.createBiquadFilter(),am=a.createGain(),g=a.createGain(),ns=a.createBufferSource(),nf=a.createBiquadFilter(),ng=a.createGain(),lfo=a.createOscillator(),lg=a.createGain();
 o1.type='sawtooth';o2.type='square';lp.type='lowpass';lp.Q.value=2.5;o1.connect(lp);o2.connect(lp);lp.connect(am);
 ns.buffer=NB;ns.loop=true;nf.type='bandpass';nf.frequency.value=kind==='tank'?160:260;nf.Q.value=1;ns.connect(nf);nf.connect(ng);ng.gain.value=.6;ng.connect(am);
 am.gain.value=.7;lfo.connect(lg);lg.gain.value=.3;lg.connect(am.gain);am.connect(g);g.gain.value=0;g.connect(BUS.sfx);
 [o1,o2,ns,lfo].forEach(n=>n.start(t));ENG.n={o1,o2,lp,g,lfo,nodes:[o1,o2,ns,lfo]};ENG.kind=kind;ENG.clank=0;engineSet(0,false)}
function engineSet(sp,on){const E=ENG.n;if(!E)return;const t=AC.currentTime,k=ENG.kind==='tank',f=(k?30:40)+sp*(k?1.3:1.5);
 E.o1.frequency.setTargetAtTime(f,t,.12);E.o2.frequency.setTargetAtTime(f*.5,t,.12);E.lfo.frequency.setTargetAtTime(f/(k?2.5:3),t,.12);E.lp.frequency.setTargetAtTime((k?200:300)+sp*9,t,.15);E.g.gain.setTargetAtTime(on?(k?.2:.13):0,t,.1)}
function engineOff(){const E=ENG.n;if(!E)return;const t=AC.currentTime;E.g.gain.setTargetAtTime(0,t,.05);E.nodes.forEach(n=>{try{n.stop(t+.4)}catch(e){}});ENG.n=null}

// âm nền: dế đêm rừng, gió, tiếng ầm xa, đám đông
const AMB={nodes:[]};
function ambOn(kind){ambOff();if(!AC||!kind)return;mkBus();const a=AC,t=a.currentTime,N=AMB.nodes;
 const noise=(type,f,q,v)=>{const s=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain(),l=a.createOscillator(),lg=a.createGain();s.buffer=NB;s.loop=true;fl.type=type;fl.frequency.value=f;fl.Q.value=q;
  g.gain.value=v;l.frequency.value=rnd(.05,.2);lg.gain.value=v*.6;l.connect(lg);lg.connect(g.gain);s.connect(fl);fl.connect(g);g.connect(BUS.amb);s.start(t,Math.random());l.start(t);N.push(s,l)};
 if(kind==='jungle'){noise('lowpass',380,.5,.12);
  for(const f of[4300,5100]){const o=a.createOscillator(),g=a.createGain(),l1=a.createOscillator(),g1=a.createGain(),l2=a.createOscillator(),g2=a.createGain();o.frequency.value=f;
   l1.type='square';l1.frequency.value=rnd(26,34);g1.gain.value=.5;l2.type='square';l2.frequency.value=rnd(.6,1.1);g2.gain.value=.5;
   const gg=a.createGain();gg.gain.value=0;l1.connect(g1);g1.connect(gg.gain);l2.connect(g2);g2.connect(g.gain);g.gain.value=.5;o.connect(gg);gg.connect(g);const out=a.createGain();out.gain.value=.012;g.connect(out);out.connect(BUS.amb);
   [o,l1,l2].forEach(n=>{n.start(t);N.push(n)})}}
 if(kind==='city'){noise('lowpass',520,.5,.1);noise('lowpass',110,.7,.35)}
 if(kind==='field'){noise('bandpass',480,.6,.12);noise('lowpass',90,.7,.25)}
 if(kind==='crowd'){noise('bandpass',650,.9,.08);noise('bandpass',1300,1.2,.04);noise('lowpass',120,.7,.2)}}
function ambOff(){const t=AC?AC.currentTime:0;AMB.nodes.forEach(n=>{try{n.stop(t+.1)}catch(e){}});AMB.nodes=[]}

function audioStage(st){if(!AC)return;mkBus();
 music(st===MENU?'menu':st===ST1?'st1':st===ST2?'st2':st===ST3?'st3':st===END?'endA':null);
 if(st===ST1)engineOn('truck');else if(st===ST3||st===END)engineOn('tank');else engineOff();
 ambOn(st===ST1?'jungle':st===ST2?'city':st===ST3?'field':st===END?'crowd':'');
 if(st===ST2)setTimeout(()=>{if(stage===ST2)sfx('siren')},700)}
let lastPz=null,ambT=3;
function audioTick(dt){if(!AC||!BUS)return;const t=AC.currentTime,p=!!(paused||G.locked),s=stage;
 if(p!==lastPz){lastPz=p;BUS.mus.gain.setTargetAtTime(p?.2:.5,t,.25);BUS.amb.gain.setTargetAtTime(p?.2:.6,t,.25)}
 if(ENG.n){let sp=0;if(s===ST1)sp=(s.v||0)*(s.boost>0?1.6:1);else if(s===ST3)sp=(s.base||0)*(s.boost>0?1.5:1)*(s.slow>0?.55:1);else if(s===END)sp=s.v||0;
  engineSet(sp,!p&&(sp>.5||s===END));if(ENG.kind==='tank'&&!p){ENG.clank+=sp*dt;if(ENG.clank>2.4){ENG.clank=0;sfx('clank',Math.min(1,sp/25))}}}
 if(!p&&s&&s!==MENU&&s!==END){ambT-=dt;if(ambT<=0){ambT=rnd(2.5,6);sfx(s===ST2&&Math.random()<.6?'flak':'far',rnd(.5,1))}}}

// hiệu ứng mới (sfx() gọi tới đây trước)
function thump(v){if(!BUS)return;tone('sine',72,AC.currentTime,.7,.7*Math.min(1.2,v),BUS.sfx,{f1:26,ft:.5,rv:.3})}
const SFX2={
 ok(v){const t=AC.currentTime;[76,79,84,88].forEach((m,i)=>{tone('sine',mtof(m),t+i*.07,.6,.16,BUS.sfx,{rv:.35});tone('triangle',mtof(m+12),t+i*.07,.25,.04,BUS.sfx)})},
 bad(v){const t=AC.currentTime;tone('sawtooth',mtof(50),t,.22,.12,BUS.sfx,{lp:900});tone('sawtooth',mtof(45),t+.2,.4,.12,BUS.sfx,{lp:700,f1:mtof(43)})},
 combo(v){const t=AC.currentTime,b=v>=3?79:74;[0,4,7,12].forEach((d,i)=>{tone('square',mtof(b+d),t+i*.055,.18,.07,BUS.sfx,{lp:3200,rv:.25});tone('sine',mtof(b+d+12),t+i*.055,.3,.06,BUS.sfx)})},
 tick(v){tone('square',1900,AC.currentTime,.03,.04,BUS.sfx,{lp:4000})},
 tick2(v){const t=AC.currentTime;tone('square',2500,t,.04,.07,BUS.sfx,{lp:5000});tone('square',2500,t+.09,.04,.05,BUS.sfx,{lp:5000})},
 win(v){const t=AC.currentTime,o=BUS.sfx;[62,66,69].forEach((m,i)=>I.brass(t+i*.16,m+12,.17,1.2,o));[62,66,69,74].forEach(m=>I.brass(t+.5,m+12,1.6,1.1,o));I.drum(t+.5,1,90,40,1,o);I.cym(t+.5,.6,o)},
 siren(v){const t=AC.currentTime,a=AC,o=a.createOscillator(),f=a.createBiquadFilter(),g=a.createGain();o.type='sawtooth';f.type='lowpass';f.frequency.value=1400;o.connect(f);f.connect(g);g.connect(BUS.amb);
  const sg=a.createGain();sg.gain.value=.5;g.connect(sg);sg.connect(BUS.rv);
  for(let k=0;k<2;k++){const b=t+k*4.4;o.frequency.setValueAtTime(260,b);o.frequency.exponentialRampToValueAtTime(820,b+1.8);o.frequency.setValueAtTime(820,b+2.6);o.frequency.exponentialRampToValueAtTime(260,b+4.4)}
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.09,t+.8);g.gain.setValueAtTime(.09,t+8);g.gain.exponentialRampToValueAtTime(.0001,t+8.8);o.start(t);o.stop(t+9)},
 far(v){const t=AC.currentTime;hiss(t,1.6,.25*v,BUS.amb,{ft:'lowpass',f:260,f1:60,a:.02,rv:.6});tone('sine',55,t,1,.25*v,BUS.amb,{f1:30})},
 clank(v){const t=AC.currentTime;hiss(t,.05,.07*v,BUS.sfx,{ft:'highpass',f:2600});tone('square',420+Math.random()*120,t,.04,.025*v,BUS.sfx,{lp:2000})},
 skid(v){const t=AC.currentTime;hiss(t,1.1,.35,BUS.sfx,{f:1300,q:4,f1:700,a:.02,rv:.2});hiss(t,.8,.3,BUS.sfx,{ft:'lowpass',f:500});tone('sawtooth',70,t,.9,.1,BUS.sfx,{f1:40,lp:300})},
 gear(v){const t=AC.currentTime;tone('sawtooth',90,t,.5,.12,BUS.sfx,{f1:160,lp:600});hiss(t,.3,.1,BUS.sfx,{f:300})},
 crash(v){const t=AC.currentTime,o=BUS.sfx;
  hiss(t,1.9,1,o,{ft:'lowpass',f:4200,f1:160,a:.002,rv:.5});tone('sine',64,t,1.2,1,o,{f1:24,ft:.8,rv:.4});
  for(const[k,f]of[[0,330],[0,488],[.02,731],[.05,1046],[.07,1513],[.13,2219],[.13,612]])tone('sine',f,t+k,rnd(1.3,2.6),.09,o,{rv:.6,r:2});
  hiss(t+.12,.6,.6,o,{ft:'lowpass',f:2400,f1:300});hiss(t+.3,1.4,.18,o,{f:1900,q:5,f1:900,rv:.3})},
 clang(v){const t=AC.currentTime;for(const f of[420,633,951,1377])tone('sine',f*(v||1),t,1.1,.06,BUS.sfx,{rv:.5,r:1});hiss(t,.12,.3,BUS.sfx,{ft:'highpass',f:1500})},
 cheer(v){const t=AC.currentTime,a=AC,d=(v||1)*7;for(let i=0;i<12;i++){const c=rnd(450,2600);hiss(t+rnd(0,.6),d,rnd(.03,.07),BUS.amb,{f:c,f1:c*rnd(.8,1.25),q:rnd(2,5),a:rnd(.4,1),hold:d*.5,rv:.4})}
  for(let i=0;i<5;i++){const b=t+rnd(.3,d*.6);tone('sine',rnd(1700,2200),b,.5,.03,BUS.amb,{f1:rnd(2400,3000),ft:.25,rv:.3})}},
 roll(v){I.roll(AC.currentTime,v||2.5,1,BUS.sfx)},
 fanfare(v){const t=AC.currentTime,o=BUS.sfx;[[62,.0],[66,.18],[69,.36]].forEach(([m,k])=>I.brass(t+k,m+12,.18,1.3,o));
  [50,57,62,66,69,74].forEach(m=>I.brass(t+.56,m+12,2.6,1.2,o));I.roll(t+.56,.6,.8,o);I.cym(t+.56,1,o);I.drum(t+1.4,1,90,40,1.2,o)},
};
