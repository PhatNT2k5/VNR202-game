
/* ================= CHẶNG 3: TIẾN VỀ SÀI GÒN (đường quanh co, cảnh đổi theo vùng) ================= */
/* sự kiện bất ngờ chặng 3: Buôn Ma Thuột 10/3, truy kích đường số 7, Đà Nẵng 29/3 (kịch bản slide 2e-2, 2e-3) */
function ev3Clear(s){for(let i=s.obs.length-1;i>=0;i--){const o=s.obs[i],z=s.d-o.w;if(o.type==='crater'||z<-260||z>2)continue;boom(new V3(o.m.position.x,1.2,o.m.position.z),2,.6,{ground:true});rm(o.m);if(o.ring)rm(o.ring);if(o.el)o.el.remove();s.obs.splice(i,1)}}
function ev3Arty(s){for(let i=0;i<6;i++)setTimeout(()=>{if(stage===s)boom(new V3(rnd(-14,14),1,-rnd(60,150)),rnd(2,2.8),.6,{ground:true})},150+i*330)}
const EV3=[s=>({tag:'10/3/1975 · BUÔN MA THUỘT',title:'Đánh bất ngờ Buôn Ma Thuột!',fact:'Ta nghi binh thu hút địch lên phía Bắc Tây Nguyên rồi bất ngờ đánh Buôn Ma Thuột, mở màn Chiến dịch Tây Nguyên. Giữ để pháo binh bắn chuẩn bị, đủ thì xung phong!',btn:'GIỮ: PHÁO BẮN',act:{type:'hold',need:1.4},pts:100,
  start(){ev3Arty(s)},okMsg:'Đòn điểm huyệt trúng đích!',ok(){s.boost=4;ev3Clear(s)},failMsg:'Lỡ thời cơ, phải đánh thêm một đợt.',fail(){s.slow=2}}),
 s=>({tag:'3/1975 · ĐƯỜNG SỐ 7',title:'Địch rút chạy khỏi Tây Nguyên!',fact:'Quân ta truy kích địch rút chạy trên đường số 7, giải phóng hoàn toàn Tây Nguyên. Bấm liên tục để tăng tốc truy kích!',btn:'TRUY KÍCH!',act:{type:'mash',n:12},pts:100,
  okMsg:'Truy kích thần tốc!',ok(){s.boost=4;ev3Clear(s)},failMsg:'Địch kịp rút, ta chậm một nhịp.',fail(){s.slow=2}}),
 s=>({tag:'29/3/1975 · ĐÀ NẴNG',title:'Tiến công căn cứ Đà Nẵng!',fact:'Quân ta đập tan căn cứ quân sự liên hợp lớn nhất miền Trung tại Đà Nẵng, đẩy quân Sài Gòn vào thế tan rã. Bấm đúng thứ tự để các mũi tiến công cùng đánh vào căn cứ!',act:{type:'seq',n:3},pts:100,
  start(){ev3Arty(s)},okMsg:'Căn cứ địch tan rã!',ok(){s.boost=4;ev3Clear(s)},failMsg:'Vấp phải phòng tuyến, chậm lại.',fail(){s.slow=2}})];
const BIO=['rung','caonguyen','dongbang','venbien','venbien','dothi'];
const BIOC={rung:0x5a7a3a,caonguyen:0xa0603a,dongbang:0xffffff,venbien:0xd8c89a,dothi:0x8a8478};
const SHC={rung:0x8a6a48,caonguyen:0x9a4a2a,dongbang:0x8a7a5a,venbien:0xd0c094,dothi:0xa8a49a};
const cx3=w=>22*Math.sin(w/170)+10*Math.sin(w/61+1.3),dcx3=w=>22/170*Math.cos(w/170)+10/61*Math.cos(w/61+1.3);
const T3L=200,AMP={rung:14,caonguyen:22,dongbang:0,venbien:2.5,dothi:0};
const TCOL={rung:[0x2e4a22,0x3a5a2a],caonguyen:[0x8a4226,0x4a6a2a],dongbang:[0x4e6e34,0x5a7a3a],venbien:[0xd8c89a,0xc8b88a],dothi:[0x6e6a5e,0x7a7468]};
const ST3={fxN:650,
 ampAt(w){const f=clamp(w/(this.L/6),0,5.999),i=Math.floor(f),k=sstep(.82,1,f-i);return lerp(AMP[BIO[i]],AMP[BIO[Math.min(5,i+1)]],k)},
 seaAt(w){const f=clamp(w/(this.L/6),0,5.999),i=Math.floor(f),v=b=>b==='venbien'?1:0;return lerp(v(BIO[i]),v(BIO[Math.min(5,i+1)]),sstep(.82,1,f-i))*(i>0&&BIO[i-1]!=='venbien'&&BIO[i]==='venbien'?sstep(0,.12,f-i):1)},
 h3(X,w){const dx=X-cx3(w),a=Math.abs(dx);let h=sstep(9,32,a)*this.ampAt(w)*fbm(X*.02+4,w*.015,4);const sf=this.seaAt(w);if(sf>0&&dx<-38)h-=sstep(38,70,-dx)*3*sf;return h},
 build(c){const s=this,p=c.m.geometry.attributes.position,col=c.m.geometry.attributes.color;for(let i=0;i<p.count;i++){const X=p.getX(i),w=c.wc-p.getZ(i),y=s.h3(X,w);p.setY(i,y);const b=s.bioAt(w),a=Math.abs(X-cx3(w)),n=fbm(X*.06,w*.06,3),T=TCOL[b];
   const k=_c.set(T[n>.5?1:0]);if(b==='caonguyen'&&n>.58)k.set(0x4a6a2a);if(a<9.5)k.lerp(_c2.set(SHC[b]),.6);if(y<-.25)k.set(0xb0a070);if(y>10)k.lerp(_c2.set(0x2a4420),.5);k.convertSRGBToLinear();col.setXYZ(i,k.r,k.g,k.b)}
  p.needsUpdate=col.needsUpdate=true;c.m.geometry.computeVertexNormals();c.m.geometry.computeBoundingSphere()},
 init(){const s=this;G.si=2;Object.assign(s,{L:3000,d:0,base:25,boost:0,slow:0,shield:0,inv:0,lane:1,x:0,vx:0,yo:0,roll:0,cx:0,obs:[],sh:[],es:[],items:[],spT:2.5,itT:5,rl:0,t:0,done:false,recoil:0,bio:'rung',pend:[]});aimLayer();
 s.evs=[{at:1.55/6,o:EV3[0]},{at:2.45/6,o:EV3[1]},{at:3.5/6,o:EV3[2]}];s.st=QB[3].map((x,i)=>({name:x[0],date:x[1],q:x.length>2?pick(x.slice(2)):null,at:(i+1)/6*s.L,sign:null,asked:false}));
 s.bioAt=w=>BIO[clamp(Math.floor(w/(s.L/6)),0,5)];s.off=w=>cx3(w)-cx3(s.d);
 scene.fog=new THREE.Fog(0xbcd2e2,110,520);
 makeSky(0x2f6cc0,0xbcd4e8,0x8a9a8a,new V3(.45,.6,-.7),0xfff0c8,500);
 ridges([{r:1300,h:150,f:.04,c:0x8aa0b4},{r:1050,h:80,f:.07,c:0x6c8494}]);clouds(24,[200,320],[500,1100],0xffffff,.85);
 lights(0xdfe9ff,0x5a5030,.75,0xfff0d8,1.7,new V3(.45,.75,-.6),40);
 TX.field.repeat.set(56,16);s.tm=VM({map:TX.field,roughness:1});
 s.ch=[0,1,2].map(i=>{const ge=new THREE.PlaneGeometry(700,T3L,90,34).rotateX(-PI/2);ge.setAttribute('color',new THREE.BufferAttribute(new Float32Array(ge.attributes.position.count*3),3));const m=new THREE.Mesh(ge,s.tm);m.receiveShadow=true;scene.add(m);const c={m,wc:i*T3L+T3L/2-60};s.build(c);return c});
 s.sea=flat(1400,1400,mat(0x2c6a8c,{roughness:.12,metalness:.4}),0,-.6,-400);s.sea.visible=false;
 const rg=new THREE.PlaneGeometry(10,340,1,85).rotateX(-PI/2).translate(0,0,-150),sg=new THREE.PlaneGeometry(17,340,1,85).rotateX(-PI/2).translate(0,0,-150);
 TX.asph.repeat.set(1,17);s.road=new THREE.Mesh(rg,new THREE.MeshStandardMaterial({map:TX.asph,bumpMap:TX.asph,bumpScale:.065,roughness:.84}));s.road.position.y=.04;s.road.receiveShadow=true;scene.add(s.road);
 s.shm=mat(SHC.rung,{roughness:1});s.shoulder=new THREE.Mesh(sg,s.shm);s.shoulder.position.y=.015;s.shoulder.receiveShadow=true;scene.add(s.shoulder);
 s.rx0=Float32Array.from(rg.attributes.position.array.filter((v,i)=>i%3===0));s.sx0=Float32Array.from(sg.attributes.position.array.filter((v,i)=>i%3===0));
 const sd=()=>Math.random()<.5?-1:1,F=AM({flatShading:true}),bi=(w,set)=>set.includes(s.bioAt(w)),face=(x,w)=>(x<0?PI/2:-PI/2)-Math.atan(dcx3(w));
 const D=(k,n,set,xf,o,op)=>new Deco(tg(k),F,n,w=>{const b=s.bioAt(w),on=set.includes(b),x=on?xf(b,w):0;return Object.assign({x,y:s.h3(cx3(w)+x,w),s:on?rnd(.8,1.3):0,r:rnd(0,6)},o&&on?o(x,w):{})},360,30,Object.assign({cast:true},op||{}));
 const PAST=[0xf2e2a8,0xd8e4ea,0xf0d0c8,0xf4f0e6,0xd8ecd0,0xe8d8b8];
 s.deco=[roadsideGrass(6.55,(x,w)=>s.h3(cx3(w)+x,w),w=>s.bioAt(w)==='dothi'),D('jungle',110,['rung'],()=>sd()*rnd(10,70)),D('bamboo',46,['rung','dongbang'],b=>sd()*(b==='rung'?rnd(8,30):rnd(55,72))),
  D('rubber',140,['rung','caonguyen'],()=>sd()*(10+4*Math.floor(rnd(0,12)))),D('pine',60,['caonguyen'],()=>sd()*rnd(16,80)),D('coffee',200,['caonguyen'],()=>sd()*rnd(7.5,40)),
  D('palm',100,['dongbang','venbien'],b=>b==='dongbang'?sd()*rnd(52,75):(Math.random()<.5?-rnd(9,38):rnd(9,55))),
  D('house',44,['dongbang','venbien'],b=>b==='dongbang'?sd()*rnd(57,76):(Math.random()<.35?-rnd(14,30):rnd(14,50)),x=>({r:(x<0?PI/2:-PI/2)+rnd(-.25,.25),s:rnd(.9,1.1)})),
  D('hut',18,['rung','caonguyen'],()=>sd()*rnd(14,45),x=>({r:(x<0?PI/2:-PI/2)+rnd(-.4,.4),s:1})),
  D('shop',80,['dothi'],()=>-11.3,(x,w)=>({r:face(x,w),s:Math.random()<.1?0:1,sy:pick([1,1,1.5]),c:LIN(pick(PAST))}),{grid:true,colored:true}),
  D('shop2',80,['dothi'],()=>11.3,(x,w)=>({r:face(x,w),s:Math.random()<.1?0:1,sy:pick([.67,1,1]),c:LIN(pick(PAST))}),{grid:true,colored:true}),
  D('street',60,['dothi'],()=>sd()*rnd(7.8,8.8)),D('pole',40,['dongbang','venbien','dothi'],()=>sd()*6.9,null,{cast:false}),
  D('bush',140,['rung','caonguyen','dongbang','venbien'],b=>sd()*(b==='dongbang'?rnd(52,70):rnd(7.5,25))),D('rock',30,['caonguyen','venbien'],()=>sd()*rnd(8,40)),
  D('km',4,BIO,()=>6.6,(x,w)=>({r:-PI/2-Math.atan(dcx3(w)),s:1}),{grid:true}),
  D('person',90,['dongbang','venbien','dothi'],()=>sd()*rnd(6.4,7.8),(x,w)=>({r:face(x,w)+rnd(-.3,.3),s:rnd(.92,1.05),c:LIN(pick([0xffffff,0xd8e4f0,0x3a3a3a,0x8a6a4a,0xf0e0c0]))}),{colored:true,cast:false}),
  D('flagger',44,['dongbang','venbien','dothi'],()=>sd()*rnd(6.4,7.8),(x,w)=>({r:face(x,w)+rnd(-.3,.3),s:rnd(.92,1.05),c:LIN(pick([0xffffff,0xd8e4f0,0x3a3a3a,0xf0e0c0]))}),{colored:true,cast:false}),
  D('boat',24,['venbien'],()=>-rnd(40,46),null,{cast:false}),D('paddy',80,['dongbang'],()=>0,(x,w)=>({r:-Math.atan(dcx3(w)),s:1,y:0}),{grid:true,cast:false}),
  D('apc',12,BIO.slice(0,5),()=>sd()*rnd(8.5,12),(x,w)=>({s:1,r:rnd(0,6)}))];
 s.apc=s.deco[s.deco.length-1];
 s.lm=[];const kd=makeKyDai();scene.add(kd);s.lm.push({g:kd,w:s.st[2].at+40,x:62,fl:kd.userData.flag});
 const k1=makeKarst();scene.add(k1);s.lm.push({g:k1,w:s.st[3].at+70,x:115});const k2=makeKarst();k2.rotation.y=2;k2.scale.setScalar(.8);scene.add(k2);s.lm.push({g:k2,w:s.st[3].at+260,x:140});
 s.tk=makeTank('390',false,true);scene.add(s.tk);
 const sh=mk(new THREE.SphereGeometry(4.6,28,14,0,PI*2,0,PI/2),new THREE.MeshBasicMaterial({color:0x60ff90,transparent:true,opacity:.18,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),s.tk);sh.scale.set(.85,.75,1.3);sh.visible=false;s.shieldM=sh;
 const SB=new MB();for(let row=0;row<2;row++)for(let k=0;k<5;k++)SB.add(blobG(.5,1,.2,k+row*5).scale(1.15,.45,.6),0xa8956a,{x:-2.3+k*1.15+row*.55,y:.23+row*.42,ry:rnd(-.1,.1),vary:.1});for(let k=-2;k<=2;k++)SB.add(new THREE.TorusGeometry(.45,.025,4,12).rotateY(PI/2),0x5a564c,{x:k,y:.45,z:-1.1});SB.add(C(.04,.04,1.2,4),0x5a4a3a,{x:-2.2,y:.6,z:-1.1});SB.add(C(.04,.04,1.2,4),0x5a4a3a,{x:2.2,y:.6,z:-1.1});
 const WR=new MB(),bc=(x,y,z)=>fbm(x*2+z,y*3,3)>.55?0x6a3a20:0x2b2724;WR.add(B(2.3,1.3,4.2),0,{y:.95,cf:bc});WR.add(B(2.1,1.1,1.6),0,{y:2.0,z:-1.2,cf:bc});for(const z of[-1.5,1.5])for(const x of[-1.1,1.1])WR.add(C(.45,.45,.3,10).rotateZ(PI/2),0x1e1c1a,{x,y:.45,z});
 const CR=new MB();CR.add(lathe([[2.2,0],[1.75,.36],[1.4,.3],[1.1,0]],20),0x7a6a58,{vary:.15});
 s.G={sb:SB.geo(),wr:WR.geo(),cr:CR.geo(),decal:new THREE.PlaneGeometry(5.2,5.2).rotateX(-PI/2),ring:new THREE.RingGeometry(1.3,1.75,36).rotateX(-PI/2),beam:new THREE.CylinderGeometry(.55,.55,7,14,1,true),shell:new THREE.SphereGeometry(.2,6,4)};
 s.M={vm:VM({roughness:1}),vmf:VMF(),decal:new THREE.MeshStandardMaterial({map:TX.crater,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-2}),shell:new THREE.MeshBasicMaterial({color:0xffe9a0}),eshell:new THREE.MeshBasicMaterial({color:0xff7050}),red:new THREE.MeshBasicMaterial({color:0xff2a2a,transparent:true,opacity:.7,depthWrite:false})};
 s.etM=makeEnemyTank();
 setHud({name:'Chặng 3 · Tiến về Sài Gòn',sub:'Tiếp theo: '+s.st[0].name,date:'1-1975',stat:'Bình thường',statL:'Tốc độ',prog:0});pad('lrf');
 cam.position.set(1.6,5.4,12.5);cam.lookAt(0,1.6,-18);sunFollow(0,0,-10);
 intro('CHẶNG 3 · 1 – 4/1975','Tiến về Sài Gòn',`<p>Hiệp định Paris đã buộc Mỹ rút quân, nhưng chính quyền Sài Gòn phá hoại hiệp định. Bộ Chính trị quyết tâm giải phóng hoàn toàn miền Nam.</p><p>Lái xe tăng <b>390</b> qua rừng Phước Long, cao nguyên đất đỏ Buôn Ma Thuột, đồng bằng và Kỳ Đài Huế, bờ biển Đà Nẵng tới cửa ngõ Sài Gòn. ◀ ▶ hoặc A / D để đổi làn, <b>Space</b> hoặc nút <b>BẮN</b> để phá vật cản. <b>Pháo thủ:</b> xe tăng địch hiện kèm <b>vòng ngắm co lại</b>, khi vòng chuyển xanh thì bấm Space hoặc chạm thẳng vào xe địch để bắn trúng (+100). Hố bom không phá được, phải tránh.</p><p>Tới mỗi thành phố, trả lời câu hỏi, đúng thì được <b>“thần tốc”</b>.</p>`)},
 key(c){if(c==='Space')this.fire();const l0=this.lane;if(c==='ArrowLeft'||c==='KeyA')this.lane=Math.max(0,this.lane-1);if(c==='ArrowRight'||c==='KeyD')this.lane=Math.min(2,this.lane+1);if(this.lane!==l0)sfx('clank',.45)},point(e){const s=this;const o=s.obs.find(o=>o.type==='etank'&&!o.fired&&!o.dead&&o.el&&o.scr&&Math.hypot(o.scr[0]-e.clientX,o.scr[1]-e.clientY)<95);if(o)return s.aimShot(o,o.aim.t>=AIM1);this.fire()},
 aimShot(o,perfect){const s=this;if(s.rl>0||s.done)return;s.rl=.45;s.recoil=.45;o.dead=true;const u=s.tk.userData,p=new V3();
  const tp=o.m.position.clone();tp.y+=1.4;u.tur.rotation.y=Math.atan2(-(tp.x-s.x),-tp.z)-s.tk.rotation.y;u.tur.updateMatrixWorld&&u.tur.updateMatrixWorld(true);u.muz.getWorldPosition(p);
  fx.flash(p,6,40,.25,0xffd080);for(let i=0;i<8;i++)fx.spawn(p,{v:new V3(rnd(-3,3),rnd(-1,2),rnd(-14,-6)),life:rnd(.1,.25),s0:1.4,s1:2.6,c0:0xfff0b0,c1:0xff6010,add:true});
  for(let k=1;k<=10;k++)fx.spawn(p.clone().lerp(tp,k/10),{life:.18,s0:.5,c0:0xffd080,add:true,flow:false});sfx('shot');shake(.15,.2);
  if(o.el)o.el.classList.add('hit');s.pend.push({o,t:.14,perfect})},
 fire(){const s=this;if(s.rl>0||s.done)return;{const g=s.obs.filter(o=>o.type==='etank'&&!o.fired&&!o.dead&&o.aim&&o.aim.t>=AIM1).sort((a,b)=>b.aim.t-a.aim.t)[0];if(g)return s.aimShot(g,true)}s.rl=.5;s.recoil=.45;const u=s.tk.userData,p=new V3();u.muz.getWorldPosition(p);
  fx.flash(p,6,40,.25,0xffd080);for(let i=0;i<8;i++)fx.spawn(p,{v:new V3(rnd(-3,3),rnd(-1,2),rnd(-14,-6)),life:rnd(.1,.25),s0:1.4,s1:2.6,c0:0xfff0b0,c1:0xff6010,add:true});for(let i=0;i<8;i++)fx.spawn(p,{v:new V3(rnd(-3,3),rnd(0,2),rnd(-5,0)),life:rnd(1,2),s0:1,s1:4,c0:0x9a9488,a:.6,drag:1,smoke:true});
  s.sh.push({m:mk(s.G.shell,s.M.shell,scene),w:s.d+5.5,ln:s.lane});sfx('shot');shake(.15,.2)},
 spawn(){const s=this,r=Math.random(),ln=Math.random()<.45?s.lane:Math.floor(rnd(0,3)),w=s.d+240,g=new THREE.Group();let type;
  if(r<.3){type='barr';const m=mk(s.G.sb,s.M.vm,g);m.castShadow=true}
  else if(r<.52){type='wreck';const m=mk(s.G.wr,s.M.vm,g);m.rotation.y=rnd(-.5,.5);m.castShadow=true}
  else if(r<.72){type='crater';mk(s.G.decal,s.M.decal,g,0,.06,0);mk(s.G.cr,s.M.vm,g).receiveShadow=true}
  else{type='etank';const m=s.etM.clone();m.rotation.y=PI;g.add(m);g.userData.muz=m.getObjectByName('muz')}
  scene.add(g);const o={type,ln,w,m:g,fired:false};if(type==='etank'){o.ring=mk(s.G.ring,s.M.red.clone(),scene);o.ring.visible=false}s.obs.push(o);s.place(o)},
 place(o){const s=this,x=LANES3[o.ln]+s.off(o.w),z=s.d-o.w;o.m.position.set(x,0,z);o.m.rotation.y=-Math.atan(dcx3(o.w))},
 item(){const s=this,type=Math.random()<.5?'shield':'boost',ln=Math.floor(rnd(0,3)),w=s.d+240,col=type==='shield'?0x50ff80:0xffc030,g=new THREE.Group();
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:type==='shield'?TX.iShield:TX.iBoost,transparent:true,depthWrite:false,fog:false}));sp.scale.set(1.8,1.8,1);sp.position.y=1.8;g.add(sp);
  mk(s.G.beam,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.16,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),g,0,3.5,0);scene.add(g);s.items.push({type,ln,w,m:g,sp,t:0})},
 hit(dmg,msg){const s=this;if(s.inv>0||EV.on)return;if(s.shield>0){s.inv=.6;toast('Khiên bảo vệ!','#8cf0a0');return}s.inv=1.2;s.slow=1.5;comboBreak();addScore(-dmg);toast(msg+' −'+dmg,'#ff8a7a');shake(.6,.5)},
 sign(st){const s=this,g=signBoard([[st.name.toUpperCase(),'800 64px "Saira Condensed", Arial'],[st.date,'600 40px "Be Vietnam Pro", Arial']],'#b81d24','#fff6d8');
  for(const dx of[3.4,4.6]){mk(C(.04,.04,5,5),mat(0x555555),g,dx,2.5,0);const f=makeFlag(1.5,1);f.position.set(dx,4.5,0);g.add(f)}scene.add(g);return g},
 update(dt){const s=this;s.t+=dt;['boost','slow','shield','inv'].forEach(k=>{if(s[k]>0)s[k]-=dt});s.rl-=dt;
  const v=s.base*(s.boost>0?1.5:1)*(s.slow>0?.55:1);s.d+=v*dt;fx.flowZ=v;
  const c0=cx3(s.d),hd=-Math.atan(dcx3(s.d));
  const rp=s.road.geometry.attributes.position,sp=s.shoulder.geometry.attributes.position;for(let i=0;i<rp.count;i++){const z=rp.getZ(i),o=cx3(s.d-z)-c0;rp.setX(i,s.rx0[i]+o);sp.setX(i,s.sx0[i]+o)}rp.needsUpdate=sp.needsUpdate=true;
  TX.asph.offset.y=s.d/20;for(const c of s.ch){if(c.wc+T3L/2<s.d-25){c.wc+=3*T3L;s.build(c)}c.m.position.set(-c0,0,s.d-c.wc)}s.sea.position.x=-c0;
  const b=s.bioAt(s.d);s.bio=b;s.sea.visible=b==='venbien'||s.bioAt(s.d+450)==='venbien';
  s.shm.color.lerp(LIN(SHC[b]),Math.min(1,dt*.8));
  for(const it of s.apc.it){const z=s.d-it.w;if(it.s>0&&z>-160&&z<20&&Math.random()<.08)fx.spawn(new V3(it.x+s.off(it.w),2,z),{v:new V3(rnd(-.4,.4),rnd(2,4),0),life:rnd(3,5),s0:1.5,s1:6,c0:0x2e2a26,a:.55,smoke:true});if(it.s>0&&z>-80&&z<10&&Math.random()<.1)fx.spawn(new V3(it.x+s.off(it.w)+rnd(-.8,.8),1.2,z+rnd(-1,1)),{v:new V3(0,rnd(1,2),0),life:.7,s0:.8,s1:.3,c0:0xffa040,c1:0xff3000,add:true})}
  s.deco.forEach(d=>d.upd(s.d,s.off));
  for(const l of s.lm){const z=s.d-l.w;l.g.visible=z<120&&z>-700;l.g.position.set(l.x+s.off(l.w),Math.min(0,s.h3(cx3(l.w)+l.x,l.w)),z);if(l.fl&&l.g.visible)l.fl.userData.wave(s.t)}
  // đổi làn có quán tính: lò xo giảm chấn kéo xe sang làn mới, thân xe bẻ lái theo hướng chạy, nghiêng ra ngoài khi ôm cua, tháp pháo trễ nhịp rồi về giữa
  const tx=LANES3[s.lane],ax=58*(tx-s.x)-12.5*s.vx;s.vx+=ax*dt;s.x+=s.vx*dt;const u=s.tk.userData;
  const yo=-Math.atan2(s.vx,Math.max(10,v))*1.6;s.yo+=(yo-s.yo)*Math.min(1,dt*10);s.roll+=(clamp(ax*.0005,-.055,.055)-s.roll)*Math.min(1,dt*8);
  const sq=Math.min(.07,Math.abs(s.vx)*.012);s.tk.position.set(s.x,Math.sin(s.t*14)*.02-sq*.5,0);s.tk.rotation.set(Math.sin(s.t*7.3)*.006-sq*.25,hd+s.yo,s.roll);
  if(Math.abs(s.vx)>2.2&&Math.random()<.75){const sd=Math.sign(s.vx);for(const z of[-2.4,2.2])fx.spawn(new V3(s.x-sd*1.6,.25,z),{v:new V3(-sd*rnd(2,5),rnd(.8,2.2),rnd(0,2)),life:rnd(.6,1.1),s0:.6,s1:2.2,c0:s.bio==="caonguyen"?0xa86a48:0xb09a7a,a:.3,smoke:true})}
  u.roll(s.d);u.tick(s.t);s.recoil=Math.max(0,s.recoil-dt*1.6);u.gun.position.z=-1.2+s.recoil;s.tk.visible=s.inv>0&&s.shield<=0?Math.floor(s.t*12)%2===0:true;
  s.shieldM.visible=s.shield>0;if(s.shield>0)s.shieldM.material.opacity=.12+.08*Math.sin(s.t*8);
  if(Math.random()<.6)for(const sx of[-1.3,1.3])fx.spawn(new V3(s.x+sx,.3,3.2),{v:new V3(rnd(-1,1),rnd(.5,1.5),2),life:1.4,s0:.8,s1:3.2,c0:s.bio==='caonguyen'?0xa86a48:0xb09a7a,a:.4,smoke:true});
  if(Math.random()<.4)fx.spawn(new V3(s.x+.55,1.8,3.2),{v:new V3(rnd(-.3,.3),rnd(1,2),1),life:1.5,s0:.4,s1:1.6,c0:0x3a3a3a,a:.4,smoke:true});
  if(s.boost>0)for(let i=0;i<2;i++)fx.spawn(new V3(s.x+rnd(-2.5,2.5),rnd(.3,3),rnd(-6,4)),{v:new V3(0,0,60),life:.25,s0:.18,c0:0xffe7a0,add:true,a:.6});
  cam.fov=lerp(cam.fov,s.boost>0?70:60,dt*3);cam.updateProjectionMatrix();
  const nearSt=s.st.some(st=>Math.abs(st.at-s.d-200)<70);
  for(const e of s.evs)if(!e.done&&s.d>=e.at*s.L&&surprise(e.o(s)))e.done=true;
  if(s.d<s.L-200&&!nearSt&&!EV.on){s.spT-=dt;if(s.spT<=0){s.spawn();s.spT=rnd(1.3,2.2)*(30/v)}s.itT-=dt;if(s.itT<=0){s.item();s.itT=rnd(6,9)}}
  for(let i=s.obs.length-1;i>=0;i--){const o=s.obs[i];s.place(o);const z=s.d-o.w;
   if(o.type==='wreck'&&Math.random()<.12)fx.spawn(new V3(o.m.position.x,2,z),{v:new V3(0,rnd(1.5,3),0),life:3,s0:1.5,s1:5,c0:0x2a2624,a:.55,smoke:true});
   if(o.type==='etank'){if(!o.aim&&z>-215&&!o.fired){o.aim={t:0};o.el=aimEl()}if(o.aim&&!o.fired)o.aim.t+=dt;if(o.el)aimUpd(o);o.ring.visible=!o.fired&&!!o.aim;if(o.ring.visible){o.ring.position.set(LANES3[o.ln]+s.off(s.d+6),.09,-6);o.ring.material.opacity=.4+.35*Math.sin(s.t*14)}
    if(!o.fired&&!o.dead&&((o.aim&&o.aim.t>=AIM2)||z>-30)){if(o.el)o.el.remove();o.el=null;o.fired=true;o.ring.visible=false;const p=new V3();o.m.userData.muz.getWorldPosition(p);fx.flash(p,5,40,.25,0xffc070);for(let k=0;k<6;k++)fx.spawn(p,{v:rndv(3),life:.3,s0:1.5,s1:3,c0:0xfff0b0,c1:0xff5010,add:true});sfx('shot',.6);s.es.push({m:mk(s.G.shell,s.M.eshell,scene),w:o.w-6,ln:o.ln})}}
   if(z>-3.8&&z<3&&!o.hit){if(Math.abs(s.x-LANES3[o.ln])<1.7){o.hit=true;
     if(o.type==='crater'){s.hit(20,'Sa xuống hố bom!');dust(new V3(s.x,.5,-1),1.4,0x8a7458)}else{boom(new V3(o.m.position.x,1,z),1.4,null,{ground:true});s.hit(40,o.type==='etank'?'Đâm vào xe tăng địch!':'Va phải vật cản!');rm(o.m);if(o.ring)rm(o.ring);if(o.el)o.el.remove();s.obs.splice(i,1);continue}}}
   if(!o.hit&&!o.dead&&!o.dg&&z>3){o.dg=true;if(Math.abs(s.x-LANES3[o.ln])<3.4)comboUp()}
   if(z>25){rm(o.m);if(o.ring)rm(o.ring);if(o.el)o.el.remove();s.obs.splice(i,1)}}
  {const tu=s.tk.userData.tur;tu.rotation.y+=(-s.yo*.75-tu.rotation.y)*Math.min(1,dt*2.5)}
  for(let i=s.pend.length-1;i>=0;i--){const q=s.pend[i];q.t-=dt;if(q.t>0)continue;s.pend.splice(i,1);const o=q.o,k=s.obs.indexOf(o);if(k<0)continue;
   boom(new V3(o.m.position.x,1.2,o.m.position.z),2.2,.8,{ground:true});const pts=q.perfect?100:50;addScore(pts);comboUp(q.perfect?2:1);toast(q.perfect?'CHÍNH XÁC! Diệt xe tăng địch +100':'Diệt xe tăng địch +50',q.perfect?'#ffd27a':'#fff');
   rm(o.m);if(o.ring)rm(o.ring);if(o.el)o.el.remove();s.obs.splice(k,1)}
  for(let i=s.sh.length-1;i>=0;i--){const h=s.sh[i];h.w+=280*dt;h.m.position.set(LANES3[h.ln]+s.off(h.w),1.85,s.d-h.w);fx.spawn(h.m.position,{life:.1,s0:.6,c0:0xffd080,add:true,flow:false});
   let hit=null;for(const o of s.obs)if(o.type!=='crater'&&o.ln===h.ln&&h.w>=o.w-2&&h.w<o.w+4){hit=o;break}
   if(hit){boom(new V3(hit.m.position.x,1.2,hit.m.position.z),hit.type==='etank'?2.2:1.6,.7,{ground:true});addScore(hit.type==='etank'?50:25);comboUp();if(hit.type==='etank')toast('Diệt xe tăng địch! +50','#ffd27a');rm(hit.m);if(hit.ring)rm(hit.ring);if(hit.el)hit.el.remove();s.obs.splice(s.obs.indexOf(hit),1);rm(h.m);s.sh.splice(i,1);continue}
   if(h.w>s.d+270){rm(h.m);s.sh.splice(i,1)}}
  for(let i=s.es.length-1;i>=0;i--){const e=s.es[i];e.w-=140*dt;e.m.position.set(LANES3[e.ln]+s.off(e.w),1.9,s.d-e.w);fx.spawn(e.m.position,{life:.12,s0:.7,c0:0xff9060,add:true,flow:false});
   if(e.w<=s.d+1.5){if(Math.abs(s.x-LANES3[e.ln])<1.6){boom(new V3(s.x,1.6,-1),1.3,null);s.hit(35,'Trúng đạn xe tăng địch!')}else boom(new V3(e.m.position.x,.5,e.m.position.z),1,.4,{ground:true});rm(e.m);s.es.splice(i,1)}}
  for(let i=s.items.length-1;i>=0;i--){const it=s.items[i];it.t+=dt;const z=s.d-it.w;it.m.position.set(LANES3[it.ln]+s.off(it.w),0,z);it.sp.position.y=1.8+Math.sin(it.t*3)*.25;
   if(Math.abs(z)<2.6&&Math.abs(s.x-LANES3[it.ln])<1.7){sfx('pick');comboUp();if(it.type==='shield'){s.shield=8;toast('Khiên bảo vệ 8 giây','#8cf0a0')}else{s.boost=5;toast('Thần tốc!','#ffd27a');addScore(15)}rm(it.m);s.items.splice(i,1);continue}
   if(z>25){rm(it.m);s.items.splice(i,1)}}
  let cur=null;for(const st of s.st){if(st.sign===null&&st.at-s.d<300)st.sign=s.sign(st);if(st.sign){const z=s.d-st.at+2;st.sign.position.set(8.5+s.off(st.at),0,z);st.sign.rotation.y=-.35-Math.atan(dcx3(st.at));st.sign.children.forEach(c=>c.userData.wave&&c.userData.wave(s.t));if(z>40){rm(st.sign);st.sign=false}}
   if(!st.asked&&s.d>=st.at){st.asked=true;if(!st.q){toast('Giải phóng '+st.name+'!','#ffd27a');sfx('ok')}else ask(st.q,'TRẠM '+st.name.toUpperCase(),ok=>{if(ok){s.boost=6;toast('THẦN TỐC! Tăng tốc','#ffd27a')}else{s.slow=3;toast('Chậm lại…','#ffb0a0')}})}
   if(st.asked)cur=st}
  const nx=s.st.find(st=>!st.asked);
  setHud({prog:s.d/s.L,date:cur?cur.date:'1-1975',sub:(nx?'Tiếp theo: '+nx.name:'Tiến vào Dinh Độc Lập')+(s.shield>0?' · Khiên '+Math.ceil(s.shield)+' s':''),stat:s.boost>0?'Thần tốc':s.slow>0?'Chậm':'Bình thường'});
  if(!s.done&&s.d>=s.L){s.done=true;pad(null);openCard(`<div class="tag">26 – 30/4/1975 · CHIẾN DỊCH HỒ CHÍ MINH</div><h2>Tiến vào trung tâm Sài Gòn</h2><p>Sau 4 ngày đêm tiến công, các cánh quân tiến vào nội đô. Mục tiêu cuối cùng: <b>Dinh Độc Lập</b>.</p><div class="row"><button id="cN">Xem trận cuối</button></div>`);$('#cN').onclick=()=>{closeCard();go(END)}}
  const fw=new V3(-Math.sin(hd),0,-Math.cos(hd)),rt=new V3(Math.cos(hd),0,-Math.sin(hd));
  s.cx+=(s.x-s.cx)*Math.min(1,dt*3.2);cam.position.set(s.cx,5.4,0).addScaledVector(fw,-12.5).addScaledVector(rt,1.6);cam.lookAt(s.off(s.d+18)+s.cx*.6+(s.x-s.cx)*.5,1.6,-18);sunFollow(s.x,0,-10)}
};

/* ---- pháo thủ: vòng ngắm co lại quanh xe tăng địch (vẽ bằng DOM, chiếu từ 3D ra màn hình) ---- */
const AIM1=1.9,AIM2=3.0;
function aimLayer(){let a=document.getElementById('aims');if(!a){a=document.createElement('div');a.id='aims';document.body.appendChild(a)}a.innerHTML='';return a}
function aimEl(){const e=document.createElement('div');e.className='aimR';e.innerHTML='<i></i><b></b>';aimLayer.l=document.getElementById('aims')||aimLayer();aimLayer.l.appendChild(e);return e}
const _ap=new V3();
function aimUpd(o){const e=o.el;_ap.copy(o.m.position);_ap.y+=1.5;_ap.project(cam);const W=innerWidth,H=innerHeight,x=(_ap.x+1)/2*W,y=(1-_ap.y)/2*H;o.scr=[x,y];
 const t=o.aim.t,r=t<AIM1?150-110*(t/AIM1):40,on=_ap.z<1&&x>-50&&x<W+50;e.style.display=on?'':'none';e.style.transform=`translate(${x}px,${y}px)`;e.style.setProperty('--r',r+'px');
 e.classList.toggle('go',t>=AIM1);e.querySelector('b').textContent=t>=AIM1?'BẮN!':''}
