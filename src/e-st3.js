
/* ================= CHẶNG 3: TIẾN VỀ SÀI GÒN (đường quanh co, cảnh đổi theo vùng) ================= */
const BIO=['rung','caonguyen','dongbang','venbien','venbien','dothi'];
const BIOC={rung:0x5a7a3a,caonguyen:0xa0603a,dongbang:0xffffff,venbien:0xd8c89a,dothi:0x8a8478};
const SHC={rung:0x8a6a48,caonguyen:0x9a4a2a,dongbang:0x8a7a5a,venbien:0xd0c094,dothi:0xa8a49a};
/* Khúc cua gắt: mỗi cua là một đoạn đường lượn chữ S (lệch A mét trên quãng W mét). Tốc độ an toàn tính theo bán kính cong. */
const BENDS=[[240,18,70],[420,-20,60],[700,16,90],[880,-18,64],[1250,20,58],[1400,-16,100],[1700,18,62],[1860,-20,76],[2250,16,56],[2400,-18,84],[2750,20,60],[2880,-16,70]].map(([w,A,W])=>{const R=1/(Math.abs(A)*Math.pow(PI/W,2)/2);return{w,A,W,safe:Math.round(Math.sqrt(11*R)*1.1/5)*5}});
const bendX=w=>{let x=0;for(const b of BENDS){const t=(w-b.w)/b.W;x+=t<=0?0:t>=1?b.A:b.A*(1-Math.cos(PI*t))/2}return x},
 bendD=w=>{let x=0;for(const b of BENDS){const t=(w-b.w)/b.W;if(t>0&&t<1)x+=b.A*PI/(2*b.W)*Math.sin(PI*t)}return x};
const cx3=w=>14*Math.sin(w/170)+6*Math.sin(w/61+1.3)+bendX(w),dcx3=w=>14/170*Math.cos(w/170)+6/61*Math.cos(w/61+1.3)+bendD(w);
const KMH=v=>Math.round(v*1.1),DEPOTS=[1120,2120];
const T3L=200,AMP={rung:14,caonguyen:22,dongbang:0,venbien:2.5,dothi:0};
const TCOL={rung:[0x2e4a22,0x3a5a2a],caonguyen:[0x8a4226,0x4a6a2a],dongbang:[0x4e6e34,0x5a7a3a],venbien:[0xd8c89a,0xc8b88a],dothi:[0x6e6a5e,0x7a7468]};
const ST3={fxN:650,
 ampAt(w){const f=clamp(w/(this.L/6),0,5.999),i=Math.floor(f),k=sstep(.82,1,f-i);return lerp(AMP[BIO[i]],AMP[BIO[Math.min(5,i+1)]],k)},
 seaAt(w){const f=clamp(w/(this.L/6),0,5.999),i=Math.floor(f),v=b=>b==='venbien'?1:0;return lerp(v(BIO[i]),v(BIO[Math.min(5,i+1)]),sstep(.82,1,f-i))*(i>0&&BIO[i-1]!=='venbien'&&BIO[i]==='venbien'?sstep(0,.12,f-i):1)},
 h3(X,w){const dx=X-cx3(w),a=Math.abs(dx);let h=sstep(9,32,a)*this.ampAt(w)*fbm(X*.02+4,w*.015,4);const sf=this.seaAt(w);if(sf>0&&dx<-38)h-=sstep(38,70,-dx)*3*sf;return h},
 build(c){const s=this,p=c.m.geometry.attributes.position,col=c.m.geometry.attributes.color;for(let i=0;i<p.count;i++){const X=p.getX(i),w=c.wc-p.getZ(i),y=s.h3(X,w);p.setY(i,y);const b=s.bioAt(w),a=Math.abs(X-cx3(w)),n=fbm(X*.06,w*.06,3),T=TCOL[b];
   const k=_c.set(T[n>.5?1:0]);if(b==='caonguyen'&&n>.58)k.set(0x4a6a2a);if(a<9.5)k.lerp(_c2.set(SHC[b]),.6);if(y<-.25)k.set(0xb0a070);if(y>10)k.lerp(_c2.set(0x2a4420),.5);k.convertSRGBToLinear();col.setXYZ(i,k.r,k.g,k.b)}
  p.needsUpdate=col.needsUpdate=true;c.m.geometry.computeVertexNormals();c.m.geometry.computeBoundingSphere()},
 init(){const s=this;G.si=2;Object.assign(s,{L:3000,d:0,v:10,gas:false,boost:0,inv:0,x:0,t:0,done:false,bio:'rung',fuel:80,T:140,left:140,skid:0,skX:0,bi:0,bMax:0,artT:3,warn:'',lowF:false,bends:BENDS.map(b=>({...b,sign:null,done:false,max:0,sk:false})),dep:DEPOTS.map(w=>({w,sign:null,on:false}))});
 s.st=QB[3].map((x,i)=>({name:x[0],date:x[1],q:pick(x.slice(2)),at:(i+1)/6*s.L,sign:null,asked:false}));
 s.bioAt=w=>BIO[clamp(Math.floor(w/(s.L/6)),0,5)];s.off=w=>cx3(w)-cx3(s.d);
 scene.fog=new THREE.Fog(0xbcd2e2,110,520);
 makeSky(0x2f6cc0,0xbcd4e8,0x8a9a8a,new V3(.45,.6,-.7),0xfff0c8,500);
 ridges([{r:1300,h:150,f:.04,c:0x8aa0b4},{r:1050,h:80,f:.07,c:0x6c8494}]);clouds(24,[200,320],[500,1100],0xffffff,.85);
 lights(0xdfe9ff,0x5a5030,.75,0xfff0d8,1.7,new V3(.45,.75,-.6),40);
 TX.field.repeat.set(56,16);s.tm=VM({map:TX.field,roughness:1});
 s.ch=[0,1,2].map(i=>{const ge=new THREE.PlaneGeometry(700,T3L,90,34).rotateX(-PI/2);ge.setAttribute('color',new THREE.BufferAttribute(new Float32Array(ge.attributes.position.count*3),3));const m=new THREE.Mesh(ge,s.tm);m.receiveShadow=true;scene.add(m);const c={m,wc:i*T3L+T3L/2-60};s.build(c);return c});
 s.sea=flat(1400,1400,mat(0x2c6a8c,{roughness:.12,metalness:.4}),0,-.6,-400);s.sea.visible=false;
 const rg=new THREE.PlaneGeometry(10,340,1,85).rotateX(-PI/2).translate(0,0,-150),sg=new THREE.PlaneGeometry(17,340,1,85).rotateX(-PI/2).translate(0,0,-150);
 TX.asph.repeat.set(1,17);s.road=new THREE.Mesh(rg,new THREE.MeshStandardMaterial({map:TX.asph,roughness:.95}));s.road.position.y=.04;s.road.receiveShadow=true;scene.add(s.road);
 s.shm=mat(SHC.rung,{roughness:1});s.shoulder=new THREE.Mesh(sg,s.shm);s.shoulder.position.y=.015;s.shoulder.receiveShadow=true;scene.add(s.shoulder);
 s.rx0=Float32Array.from(rg.attributes.position.array.filter((v,i)=>i%3===0));s.sx0=Float32Array.from(sg.attributes.position.array.filter((v,i)=>i%3===0));
 const sd=()=>Math.random()<.5?-1:1,F=AM({flatShading:true}),bi=(w,set)=>set.includes(s.bioAt(w)),face=(x,w)=>(x<0?PI/2:-PI/2)-Math.atan(dcx3(w));
 const D=(k,n,set,xf,o,op)=>new Deco(tg(k),F,n,w=>{const b=s.bioAt(w),on=set.includes(b),x=on?xf(b,w):0;return Object.assign({x,y:s.h3(cx3(w)+x,w),s:on?rnd(.8,1.3):0,r:rnd(0,6)},o&&on?o(x,w):{})},360,30,Object.assign({cast:true},op||{}));
 const PAST=[0xf2e2a8,0xd8e4ea,0xf0d0c8,0xf4f0e6,0xd8ecd0,0xe8d8b8];
 s.deco=[D('jungle',110,['rung'],()=>sd()*rnd(10,70)),D('bamboo',46,['rung','dongbang'],b=>sd()*(b==='rung'?rnd(8,30):rnd(55,72))),
  D('rubber',140,['rung','caonguyen'],()=>sd()*(10+4*Math.floor(rnd(0,12)))),D('pine',60,['caonguyen'],()=>sd()*rnd(16,80)),D('coffee',200,['caonguyen'],()=>sd()*rnd(7.5,40)),
  D('palm',100,['dongbang','venbien'],b=>b==='dongbang'?sd()*rnd(52,75):(Math.random()<.5?-rnd(9,38):rnd(9,55))),
  D('house',44,['dongbang','venbien'],b=>b==='dongbang'?sd()*rnd(57,76):(Math.random()<.35?-rnd(14,30):rnd(14,50)),x=>({r:(x<0?PI/2:-PI/2)+rnd(-.25,.25),s:rnd(.9,1.1)})),
  D('hut',18,['rung','caonguyen'],()=>sd()*rnd(14,45),x=>({r:(x<0?PI/2:-PI/2)+rnd(-.4,.4),s:1})),
  D('shop',80,['dothi'],()=>-11.3,(x,w)=>({r:face(x,w),s:Math.random()<.1?0:1,sy:pick([1,1,1.5]),c:LIN(pick(PAST))}),{grid:true,colored:true}),
  D('shop2',80,['dothi'],()=>11.3,(x,w)=>({r:face(x,w),s:Math.random()<.1?0:1,sy:pick([.67,1,1]),c:LIN(pick(PAST))}),{grid:true,colored:true}),
  D('street',60,['dothi'],()=>sd()*rnd(7.8,8.8)),D('pole',40,['dongbang','venbien','dothi'],()=>sd()*6.9,null,{cast:false}),
  D('bush',140,['rung','caonguyen','dongbang','venbien'],b=>sd()*(b==='dongbang'?rnd(52,70):rnd(7.5,25))),D('rock',30,['caonguyen','venbien'],()=>sd()*rnd(8,40)),
  D('grass',520,['rung','caonguyen','dongbang','venbien'],()=>sd()*rnd(8.3,15),null,{cast:false}),D('km',4,BIO,()=>6.6,(x,w)=>({r:-PI/2-Math.atan(dcx3(w)),s:1}),{grid:true}),
  D('person',90,['dongbang','venbien','dothi'],()=>sd()*rnd(6.4,7.8),(x,w)=>({r:face(x,w)+rnd(-.3,.3),s:rnd(.92,1.05),c:LIN(pick([0xffffff,0xd8e4f0,0x3a3a3a,0x8a6a4a,0xf0e0c0]))}),{colored:true,cast:false}),
  D('flagger',44,['dongbang','venbien','dothi'],()=>sd()*rnd(6.4,7.8),(x,w)=>({r:face(x,w)+rnd(-.3,.3),s:rnd(.92,1.05),c:LIN(pick([0xffffff,0xd8e4f0,0x3a3a3a,0xf0e0c0]))}),{colored:true,cast:false}),
  D('boat',24,['venbien'],()=>-rnd(40,46),null,{cast:false}),D('paddy',80,['dongbang'],()=>0,(x,w)=>({r:-Math.atan(dcx3(w)),s:1,y:0}),{grid:true,cast:false}),
  D('apc',12,BIO.slice(0,5),()=>sd()*rnd(8.5,12),(x,w)=>({s:1,r:rnd(0,6)}))];
 s.apc=s.deco[s.deco.length-1];
 s.lm=[];const kd=makeKyDai();scene.add(kd);s.lm.push({g:kd,w:s.st[2].at+40,x:62,fl:kd.userData.flag});
 const k1=makeKarst();scene.add(k1);s.lm.push({g:k1,w:s.st[3].at+70,x:115});const k2=makeKarst();k2.rotation.y=2;k2.scale.setScalar(.8);scene.add(k2);s.lm.push({g:k2,w:s.st[3].at+260,x:140});
 s.tk=makeTank('390',false,true);scene.add(s.tk);
 setHud({name:'Chặng 3 · Thần tốc về Sài Gòn',sub:'Tiếp theo: '+s.st[0].name,date:'1-1975',stat:'0 km/h',statL:'Tốc độ',prog:0});pad('gas');tach(true);
 intro('CHẶNG 3 · 1 – 4/1975','Tiến về Sài Gòn',`<p>Hiệp định Paris đã buộc Mỹ rút quân, nhưng chính quyền Sài Gòn phá hoại hiệp định. Bộ Chính trị quyết tâm giải phóng hoàn toàn miền Nam.</p><p>Lái xe tăng <b>390</b> qua rừng Phước Long, cao nguyên đất đỏ Buôn Ma Thuột, đồng bằng và Kỳ Đài Huế, bờ biển Đà Nẵng tới cửa ngõ Sài Gòn. Giữ <b>Space</b> (hoặc giữ chuột, giữ nút <b>GA</b>) để tăng tốc, nhả ra để phanh. Gặp biển <b>CUA GẮT</b> phải giảm dưới tốc độ ghi trên biển, vào cua quá nhanh xe sẽ văng ra lề. Dừng ở <b>trạm xăng dã chiến</b> (dưới 15 km/h) để tiếp nhiên liệu. Về tới Sài Gòn trước hạn để được thưởng.</p><p>Ở mỗi trạm, trả lời đúng để được thêm nhiên liệu và <b>“thần tốc”</b>.</p>`)},
 key(c){if(c==='Space'||c==='ArrowUp'||c==='KeyW')this.gas=true},keyUp(c){if(c==='Space'||c==='ArrowUp'||c==='KeyW')this.gas=false},
 point(){this.gas=true},pointUp(){this.gas=false},
 hit(dmg,msg){const s=this;s.inv=1.2;addScore(-dmg);toast(msg+' −'+dmg,'#ff8a7a');shake(.7,.6)},
 sign(st){const s=this,g=signBoard([[st.name.toUpperCase(),'800 64px "Saira Condensed", Arial'],[st.date,'600 40px "Be Vietnam Pro", Arial']],'#b81d24','#fff6d8');
  for(const dx of[3.4,4.6]){mk(C(.04,.04,5,5),mat(0x555555),g,dx,2.5,0);const f=makeFlag(1.5,1);f.position.set(dx,4.5,0);g.add(f)}scene.add(g);return g},
 bendSign(b){const g=signBoard([['CUA GẮT','800 70px "Saira Condensed", Arial'],['≤ '+b.safe+' km/h','800 56px "Saira Condensed", Arial']],'#f2c230','#1a1a1a');scene.add(g);
  const ch=new THREE.Group(),cm=new THREE.MeshBasicMaterial({map:textTex([[b.A>0?'▶▶':'◀◀','800 110px Arial']],256,128,'#f2c230','#1a1a1a')});
  for(let k=0;k<5;k++){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.8),cm);m.userData.k=k;m.userData.pl=1;ch.add(m);const p=mk(C(.05,.05,1.4,5),mat(0x333333),ch,0,.7,0);p.userData.k=k}scene.add(ch);b.ch=ch;return g},
 depotSign(dp){const g=signBoard([['TRẠM XĂNG','800 64px "Saira Condensed", Arial'],['dừng dưới 15 km/h','600 40px "Be Vietnam Pro", Arial']],'#2f3a22','#f2e6b8');
  const dr=new MB();for(let k=0;k<8;k++)dr.add(C(.3,.3,.9,10),k%2?0x3a5a2a:0x6a5a3a,{x:-1.5+(k%4)*.7,y:.45+(k>3?.9:0),z:-1+(k%2)*.4});dr.add(B(3,.1,2),0x5a4a30,{y:.02});mk(dr.geo(),VMF(),g,0,0,-3);scene.add(g);return g},
 update(dt){const s=this;s.t+=dt;if(s.boost>0)s.boost-=dt;if(s.inv>0)s.inv-=dt;
  // ga / phanh / nhiên liệu
  const vmax=(s.fuel>0?46:8)*(s.boost>0?1.2:1);
  if(s.skid>0){s.skid-=dt;s.v=Math.max(2,s.v-40*dt)}
  else if(s.gas&&s.fuel>0)s.v=Math.min(vmax,s.v+(s.v<20?16:9)*dt);else s.v=Math.max(s.gas?Math.min(s.v,8):0,s.v-(s.gas?8:24)*dt);
  if(s.v>vmax)s.v=Math.max(vmax,s.v-20*dt);
  s.fuel=Math.max(0,s.fuel-(s.gas?1.35:.2)*dt);if(s.fuel<=0&&!s.lowF){s.lowF=true;toast('Hết nhiên liệu! Tới trạm xăng','#ff8a7a')}if(s.fuel>5)s.lowF=false;
  if(!s.done)s.left-=dt;
  const v=s.v;s.d+=v*dt;fx.flowZ=v;
  const c0=cx3(s.d),hd=-Math.atan(dcx3(s.d));
  const rp=s.road.geometry.attributes.position,sp=s.shoulder.geometry.attributes.position;for(let i=0;i<rp.count;i++){const z=rp.getZ(i),o=cx3(s.d-z)-c0;rp.setX(i,s.rx0[i]+o);sp.setX(i,s.sx0[i]+o)}rp.needsUpdate=sp.needsUpdate=true;
  TX.asph.offset.y=s.d/20;for(const c of s.ch){if(c.wc+T3L/2<s.d-25){c.wc+=3*T3L;s.build(c)}c.m.position.set(-c0,0,s.d-c.wc)}s.sea.position.x=-c0;
  const b=s.bioAt(s.d);s.bio=b;s.sea.visible=b==='venbien'||s.bioAt(s.d+450)==='venbien';
  s.shm.color.lerp(LIN(SHC[b]),Math.min(1,dt*.8));
  for(const it of s.apc.it){const z=s.d-it.w;if(it.s>0&&z>-160&&z<20&&Math.random()<.08)fx.spawn(new V3(it.x+s.off(it.w),2,z),{v:new V3(rnd(-.4,.4),rnd(2,4),0),life:rnd(3,5),s0:1.5,s1:6,c0:0x2e2a26,a:.55,smoke:true});if(it.s>0&&z>-80&&z<10&&Math.random()<.1)fx.spawn(new V3(it.x+s.off(it.w)+rnd(-.8,.8),1.2,z+rnd(-1,1)),{v:new V3(0,rnd(1,2),0),life:.7,s0:.8,s1:.3,c0:0xffa040,c1:0xff3000,add:true})}
  s.deco.forEach(d=>d.upd(s.d,s.off));
  for(const l of s.lm){const z=s.d-l.w;l.g.visible=z<120&&z>-700;l.g.position.set(l.x+s.off(l.w),Math.min(0,s.h3(cx3(l.w)+l.x,l.w)),z);if(l.fl&&l.g.visible)l.fl.userData.wave(s.t)}
  // khúc cua: biển báo, cọc tiêu, chấm điểm vào cua
  let warn=null;
  for(const bd of s.bends){const z0=s.d-bd.w;
   if(bd.sign===null&&bd.w-s.d<260)bd.sign=s.bendSign(bd);
   if(bd.sign){const sw=bd.w-70,out=bd.A>0?-1:1;bd.sign.position.set(8+s.off(sw),0,s.d-sw);bd.sign.rotation.y=-.35-Math.atan(dcx3(sw));
    bd.ch.children.forEach(m=>{const k=m.userData.k,w=bd.w+bd.W*(.1+k*.2),side=out*6.4;m.position.set(side+s.off(w),m.userData.pl?1.6:.7,s.d-w);m.rotation.y=-Math.atan(dcx3(w))});
    if(s.d-bd.w-bd.W>60){rm(bd.sign);rm(bd.ch);bd.sign=false}}
   const pre=bd.w-s.d;if(!warn&&!bd.done&&pre<170&&pre>-bd.W)warn=bd;
   if(!bd.done&&s.d>=bd.w-8&&s.d<=bd.w+bd.W){bd.max=Math.max(bd.max,KMH(v));if(!bd.sk&&KMH(v)>bd.safe+4){bd.sk=true;s.skid=2.2;s.skX=(bd.A>0?-1:1)*rnd(3.5,5);s.hit(40,'Vào cua quá nhanh, xe văng ra lề!');sfx('skid');for(let k=0;k<6;k++)dust(new V3(s.x+rnd(-2,2),.5,rnd(-2,2)),1.3,s.bio==='caonguyen'?0xa86a48:0x9a8a6a)}}
   if(!bd.done&&s.d>bd.w+bd.W){bd.done=true;if(!bd.sk){addScore(40);toast('Vào cua chuẩn! +40','#a6e88a')}}}
  // trạm xăng dã chiến
  for(const dp of s.dep){if(dp.sign===null&&dp.w-s.d<260)dp.sign=s.depotSign(dp);if(dp.sign){dp.sign.position.set(8+s.off(dp.w),0,s.d-dp.w);dp.sign.rotation.y=-.3-Math.atan(dcx3(dp.w));if(s.d-dp.w>60){rm(dp.sign);dp.sign=false}}
   const inZ=s.d>dp.w-12&&s.d<dp.w+30;if(inZ&&KMH(v)<=15&&s.fuel<100){s.fuel=Math.min(100,s.fuel+38*dt);if(!dp.on){dp.on=true;toast('Đang tiếp nhiên liệu…','#a6e88a');sfx('pick')}}}
  // pháo kích hai bên đường cho không khí chiến trường
  s.artT-=dt;if(s.artT<=0){s.artT=rnd(1.8,4);const w=s.d+rnd(60,170),side=Math.random()<.5?-1:1;boom(new V3(side*rnd(14,40)+s.off(w),.5,s.d-w),rnd(1.2,2),.35,{ground:true,lite:true})}
  // xe tăng: bám đường, văng khi vào cua nhanh
  s.x=s.skid>0?lerp(s.x,s.skX,Math.min(1,dt*3)):lerp(s.x,0,Math.min(1,dt*1.5));
  const u=s.tk.userData,lean=warn&&s.d>=warn.w?(warn.A>0?-1:1)*Math.min(.12,Math.max(0,KMH(v)-warn.safe)*.01):0;
  s.tk.position.set(s.x,Math.sin(s.t*14)*.02*Math.min(1,v/20),0);s.tk.rotation.y=hd+(s.skid>0?Math.sin(s.t*9)*.35:0)+lean*3;s.tk.rotation.z=lean;
  u.roll(s.d);u.tick(s.t);s.tk.visible=s.inv>0?Math.floor(s.t*12)%2===0:true;
  if(v>3&&Math.random()<.6)for(const sx of[-1.3,1.3])fx.spawn(new V3(s.x+sx,.3,3.2),{v:new V3(rnd(-1,1),rnd(.5,1.5),2),life:1.4,s0:.8,s1:3.2*Math.min(1,v/25)+.5,c0:s.bio==='caonguyen'?0xa86a48:0xb09a7a,a:.4,smoke:true});
  if(Math.random()<(s.gas?.7:.25))fx.spawn(new V3(s.x+.55,1.8,3.2),{v:new V3(rnd(-.3,.3),rnd(1,2),1),life:1.5,s0:.4,s1:s.gas?2.2:1.2,c0:0x3a3a3a,a:s.gas?.55:.35,smoke:true});
  if(s.boost>0)for(let i=0;i<2;i++)fx.spawn(new V3(s.x+rnd(-2.5,2.5),rnd(.3,3),rnd(-6,4)),{v:new V3(0,0,60),life:.25,s0:.18,c0:0xffe7a0,add:true,a:.6});
  cam.fov=lerp(cam.fov,60+Math.max(0,v-25)*.4,dt*3);cam.updateProjectionMatrix();
  // trạm hỏi đáp
  let cur=null;for(const st of s.st){if(st.sign===null&&st.at-s.d<300)st.sign=s.sign(st);if(st.sign){const z=s.d-st.at+2;st.sign.position.set(8.5+s.off(st.at),0,z);st.sign.rotation.y=-.35-Math.atan(dcx3(st.at));st.sign.children.forEach(c=>c.userData.wave&&c.userData.wave(s.t));if(z>40){rm(st.sign);st.sign=false}}
   if(!st.asked&&s.d>=st.at){st.asked=true;s.gas=false;ask(st.q,'TRẠM '+st.name.toUpperCase(),ok=>{if(ok){s.boost=6;s.fuel=Math.min(100,s.fuel+30);toast('THẦN TỐC! +30% nhiên liệu','#ffd27a')}else{s.fuel=Math.min(100,s.fuel+10);toast('Chỉ nhận được ít nhiên liệu','#ffb0a0')}})}
   if(st.asked)cur=st}
  const nx=s.st.find(st=>!st.asked);s.warn=warn;
  setHud({prog:s.d/s.L,date:cur?cur.date:'1-1975',sub:nx?'Tiếp theo: '+nx.name:'Tiến vào Dinh Độc Lập',stat:KMH(v)+' km/h'});
  tachUpd(s,warn);
  if(!s.done&&s.d>=s.L){s.done=true;s.gas=false;pad(null);tach(false);const tb=Math.max(0,Math.round(s.left))*6,fb=Math.round(s.fuel)*2;addScore(tb+fb);
   openCard(`<div class="tag">26 – 30/4/1975 · CHIẾN DỊCH HỒ CHÍ MINH</div><h2>Tiến vào trung tâm Sài Gòn</h2><p>${s.left>0?`Về sớm hơn hạn <b>${Math.round(s.left)} giây</b> (+${tb} điểm).`:'Về chậm hơn hạn, không có thưởng thời gian.'} Nhiên liệu còn <b>${Math.round(s.fuel)}%</b> (+${fb} điểm).</p><p>Sau 4 ngày đêm tiến công, các cánh quân tiến vào nội đô. Mục tiêu cuối cùng: <b>Dinh Độc Lập</b>.</p><div class="row"><button id="cN">Xem trận cuối</button></div>`);$('#cN').onclick=()=>{closeCard();go(END)}}
  const fw=new V3(-Math.sin(hd),0,-Math.cos(hd)),rt=new V3(Math.cos(hd),0,-Math.sin(hd));
  cam.position.set(s.x*.5,5.4,0).addScaledVector(fw,-12.5-Math.min(3,v*.05)).addScaledVector(rt,1.6);cam.lookAt(s.off(s.d+18)+s.x*.6,1.6,-18);sunFollow(s.x,0,-10)}
};
/* đồng hồ tốc độ, nhiên liệu, thời hạn chặng 3 */
function tach(on){let e=$('#tach');if(!e){e=document.createElement('div');e.id='tach';e.innerHTML='<div class="sp"><b id="tkV">0</b><span>km/h</span></div><div class="bar"><i id="tkB"></i><em id="tkS"></em></div><div class="row2"><div>Nhiên liệu<div class="bar f"><i id="tkF"></i></div></div><div>Thời hạn<div id="tkT">--</div></div></div><div id="tkW"></div>';document.body.appendChild(e)}e.hidden=!on}
function tachUpd(s,w){const k=KMH(s.v);$('#tkV').textContent=k;$('#tkB').style.width=Math.min(100,k/55*100)+'%';const S=$('#tkS');if(w){S.style.display='block';S.style.left=Math.min(100,w.safe/55*100)+'%'}else S.style.display='none';
 $('#tkF').style.width=s.fuel+'%';$('#tkF').classList.toggle('low',s.fuel<20);$('#tkT').textContent=s.left>0?Math.ceil(s.left)+' s':'Quá hạn';$('#tkT').classList.toggle('low',s.left<20);
 const W=$('#tkW');if(w){const over=k>w.safe;W.textContent=s.d<w.w?`Cua gắt sau ${Math.max(0,Math.round(w.w-s.d))} m · giảm dưới ${w.safe} km/h`:`Đang vào cua · tối đa ${w.safe} km/h`;W.className=over?'bad':'ok'}else{const dp=s.dep.find(d=>d.w-s.d<160&&d.w-s.d>-30);W.textContent=dp?`Trạm xăng sau ${Math.max(0,Math.round(dp.w-s.d))} m · dừng dưới 15 km/h`:'';W.className='ok'}
 $('#tach').classList.toggle('gas',!!s.gas)}
