
/* ================= MÀN HÌNH CHỜ: xe tăng 390 lúc hoàng hôn ================= */
const MENU={fxN:160,init(){scene.fog=new THREE.Fog(0xc0805a,50,190);
 makeSky(0x23314e,0xc8845a,0x3a2a22,new V3(-1,.1,-.5),0xffb070,160);
 ridges([{r:1000,h:110,f:.05,c:0x4a3038},{r:800,h:60,f:.09,c:0x2e2026}]);
 lights(0xffd9b0,0x2a2016,.6,0xffc890,1.7,new V3(-1,.45,-.5),18);
 TX.field.repeat.set(14,14);flat(220,220,new THREE.MeshStandardMaterial({map:TX.field,color:LIN(0x6a5a3a),roughness:1}),0,0,0);
 const tr=new THREE.InstancedMesh(tg('jungle'),AM({flatShading:true}),46),o=new THREE.Object3D();for(let i=0;i<46;i++){const a=rnd(0,PI*2),r=rnd(24,90);o.position.set(Math.cos(a)*r,0,Math.sin(a)*r);o.rotation.y=rnd(0,6);o.scale.setScalar(rnd(.8,1.5));o.updateMatrix();tr.setMatrixAt(i,o.matrix)}tr.castShadow=true;scene.add(tr);
 // Tầng cây xa bao quanh bãi đất, không đổ bóng động.
 const forest=new THREE.InstancedMesh(tg('jungle'),AM({flatShading:true}),120);
 for(let i=0;i<forest.count;i++){
  const a=i*2.4,r=58+hash(i,7)*53;
  o.position.set(Math.cos(a)*r,0,Math.sin(a)*r);
  o.rotation.y=a;o.scale.setScalar(1+hash(i,8)*1.2);
  o.updateMatrix();forest.setMatrixAt(i,o.matrix);
 }
 scene.add(forest);
 meadow();this.t=makeTank('390');scene.add(this.t);this.time=0;this.sm=0;pad(null);$('#hud').classList.remove('on')},
 update(dt){this.time+=dt;cam.position.set(Math.sin(this.time*.13)*10.5,3.2,Math.cos(this.time*.13)*10.5);cam.lookAt(0,1.3,0);this.t.userData.tick(this.time);
  this.sm-=dt;if(this.sm<=0){this.sm=.3;fx.spawn(new V3(rnd(-40,40),0,rnd(-40,-15)),{v:new V3(rnd(-.5,.5),rnd(.8,1.6),0),life:7,s0:5,s1:14,c0:0x5a4a40,a:.3,smoke:true,fadeIn:1})}}};

/* ================= CHẶNG 1: ĐƯỜNG TRƯỜNG SƠN (đêm, 4 làn) ================= */
const T1L=160;
function h1(x,w){const a=Math.abs(x),e=sstep(8,26,a);return e*(fbm(x*.025+3.1,w*.014,4)*42+(a-8)*.14)}
/* sự kiện bất ngờ chặng 1: bám kịch bản (Mỹ mở rộng chiến tranh sang Lào, ném bom chặn tuyến chi viện; Đường 9 – Nam Lào 1971) */
const EV1=[s=>({tag:'TRƯỜNG SƠN · BÁO ĐỘNG',title:'Bom cày nát mặt đường!',fact:'Mỹ mở rộng chiến tranh sang Lào, ném bom ngày đêm hòng cắt đứt tuyến chi viện từ hậu phương miền Bắc. San lấp hố bom để xe qua!',btn:'SAN LẤP!',act:{type:'mash',n:10},
  start(){for(let i=0;i<7;i++)setTimeout(()=>{if(stage===s)boom(new V3(rnd(-9,9),.6,-rnd(30,90)),rnd(1.4,2.2),null,{ground:true,dirt:0x6b4a30})},200+i*380)},
  okMsg:'Đường thông, xe vượt trọng điểm!',ok(){s.boost=3},failMsg:'Bom rơi sát xe, mất 8% hàng.',fail(){s.cargo=Math.max(0,s.cargo-8);boom(new V3(s.x+2.5,.6,-5),1.8,null,{ground:true,dirt:0x6b4a30});shake(.6,.5)}}),
 s=>({tag:'1971 · ĐƯỜNG 9 – NAM LÀO',title:'Địch hành quân cắt đường chi viện!',fact:'Quân dân ba nước Đông Dương phối hợp đập tan cuộc hành quân lớn Đường 9 – Nam Lào. Theo hướng giao liên chỉ để rẽ sang đường vòng, giữ mạch chi viện!',act:{type:'seq',n:4},
  start(){for(let i=0;i<5;i++)setTimeout(()=>{if(stage===s)boom(new V3(rnd(-30,30),1,-rnd(80,160)),2.4,null,{ground:true})},300+i*450)},
  okMsg:'Đường chi viện thông suốt!',ok(){s.boost=3;s.cargo=Math.min(100,s.cargo+5)},failMsg:'Xe phải dừng chờ, chậm tiến độ.',fail(){s.slow=2}})];
const ST1={fxN:650,init(){const s=this;G.si=0;Object.assign(s,{L:2300,d:0,v:22,lane:1,x:LANES1[1],cargo:40,inv:0,slow:0,shield:0,boost:0,ci:0,spawnT:2.2,itemT:4,jetT:6,ambT:2,obs:[],items:[],jets:[],t:0,done:false,flT:1.5,signs:[]});
 s.cps=[.22,.5,.78].map(k=>k*s.L);s.evs=[{at:.36,o:EV1[0]},{at:.64,o:EV1[1]}];s.qs=QB[1].map(g=>pick(g));
 scene.fog=new THREE.FogExp2(0x1a2438,.0092);
 const sky=makeSky(0x050a18,0x1a2438,0x0c1220,new V3(-.35,.32,-1),0x9fb4e0,700);stars(1500);
 const moon=new THREE.Sprite(new THREE.SpriteMaterial({map:TX.soft,color:0xeef2ff,fog:false,transparent:true,depthWrite:false}));moon.position.copy(new V3(-.35,.32,-1).normalize().multiplyScalar(1350));moon.scale.set(70,70,1);sky.add(moon);
 ridges([{r:1100,h:150,f:.04,c:0x0f1828},{r:900,h:95,f:.07,c:0x0b121d}]);
 lights(0x4a6290,0x141a0c,.75,0xa8bce8,.95,new V3(-.35,.8,-1),42);
 TX.field.repeat.set(26,16);s.tm=VM({map:TX.field,roughness:1});
 s.ch=[0,1,2].map(i=>{const ge=new THREE.PlaneGeometry(260,T1L,60,36).rotateX(-PI/2);ge.setAttribute('color',new THREE.BufferAttribute(new Float32Array(ge.attributes.position.count*3),3));const m=new THREE.Mesh(ge,s.tm);m.receiveShadow=true;scene.add(m);const c={m,wc:i*T1L+T1L/2-60};s.build(c);return c});
 TX.dirt.repeat.set(1,300/28);TX.dirt.offset.y=0;s.road=flat(14,300,new THREE.MeshStandardMaterial({map:TX.dirt,bumpMap:TX.dirt,bumpScale:.15,roughness:.84}),0,.03,-130);
 const sd=()=>Math.random()<.5?-1:1,F=AM({flatShading:true});
 s.deco=[roadsideGrass(7.65,h1),new Deco(tg('jungle'),F,170,w=>{const x=sd()*rnd(10.5,75);return{x,y:h1(x,w)-.3,s:rnd(.8,1.6),r:rnd(0,6)}},330,30,{cast:true}),
  new Deco(tg('bamboo'),F,46,w=>{const x=sd()*rnd(8.6,22);return{x,y:h1(x,w),s:rnd(.8,1.2),r:rnd(0,6)}},330,30,{cast:true}),
  new Deco(tg('dead'),F,34,w=>{const x=sd()*rnd(8.4,40);return{x,y:h1(x,w),s:rnd(.8,1.4),r:rnd(0,6)}},330,30,{cast:true}),
  new Deco(tg('bush'),F,130,w=>{const x=sd()*rnd(7.4,16);return{x,y:h1(x,w),s:rnd(.6,1.3),r:rnd(0,6)}},330,30),
  new Deco(tg('rock'),F,40,w=>{const x=sd()*rnd(7.3,24);return{x,y:h1(x,w),s:rnd(.5,1.4),r:rnd(0,6)}},330,30),
  new Deco(tg('marker'),F,70,w=>({x:(Math.random()<.5?-1:1)*7.35,s:1,r:0}),330,30)];
 s.tr=makeZil();scene.add(s.tr);
 const R1=new MB();R1.add(lathe([[2.4,0],[1.85,.42],[1.5,.34],[1.2,0]],22),0x7a5232,{vary:.16});
 const BM=new MB();BM.add(lathe([[0,-1.1],[.12,-1],[.26,-.6],[.27,.5],[.2,.9],[.1,1.1],[0,1.15]],12),0x3a3f33);for(let k=0;k<4;k++)BM.add(B(.03,.4,.5),0x3a3f33,{y:-.95,ry:k*PI/2,x:Math.cos(k*PI/2)*.2,z:Math.sin(k*PI/2)*.2});BM.add(C(.27,.27,.08,12),0xb8a030,{y:.2});
 const LG=new MB();LG.add(C(.36,.42,3.6,9).rotateZ(PI/2),0x4a3826,{vary:.12});for(const s2 of[-1,1])LG.add(C(.36,.36,.03,9).rotateZ(PI/2),0x9a7a52,{x:s2*1.8});LG.add(C(.08,.12,1.6,5),0x4a3826,{x:.6,y:.6,z:.3,rx:.6,rz:-.4});for(let i=0;i<4;i++)LG.add(blobG(.6,1,.4,i),0x2a4a1e,{x:rnd(-1.4,1.4),y:.5,z:rnd(-.4,.6),sy:.6,vary:.15});
 const FG=new MB();FG.add(C(.025,.025,1.5,4),0x5a4a3a,{x:.9,y:.75});
 s.G={decal:new THREE.PlaneGeometry(5.8,5.8).rotateX(-PI/2),rim:R1.geo(),water:new THREE.CircleGeometry(.95,18).rotateX(-PI/2),clod:blobG(.28,0,.4,5),bomb:BM.geo(),log:LG.geo(),pole:FG.geo(),flag:new THREE.PlaneGeometry(.55,.36).translate(.28,0,0),ring:new THREE.RingGeometry(1.3,1.75,36).rotateX(-PI/2),beam:new THREE.CylinderGeometry(.55,.55,7,14,1,true)};
 s.M={decal:new THREE.MeshStandardMaterial({map:TX.crater,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-2}),vm:VM({roughness:1}),vmf:VMF(),water:mat(0x1c2626,{roughness:.05,metalness:.6}),bomb:VM({roughness:.5,metalness:.3}),red:new THREE.MeshBasicMaterial({color:0xff2a2a,transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false}),flag:new THREE.MeshBasicMaterial({color:0xd8261c,side:THREE.DoubleSide})};
 s.jetM=makeJet();
 s.fl=[0,1].map(()=>{const l=new THREE.PointLight(0xffe2a8,0,110,1.3);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:TX.soft,color:0xfff2c8,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));sp.scale.set(6,6,1);sp.visible=false;scene.add(l,sp);return{l,sp,on:false,t:0,p:new V3()}});
 setHud({name:'Chặng 1 · Đường Trường Sơn',sub:'Hậu phương lớn chi viện tiền tuyến lớn',date:'1969',stat:'40%',statL:'Hàng chi viện',prog:0});$('#hud').classList.add('on');pad('lr');
 cam.position.set(s.x*.55,5.2,11.5);cam.lookAt(s.x*.4,1.2,-12);sunFollow(s.x,0,-12);
 intro('CHẶNG 1 · 1969 – 1972','Đường Trường Sơn',`<p>Từ năm 1969, Mỹ thực hiện chiến lược “Việt Nam hóa chiến tranh”, đánh phá ác liệt tuyến chi viện của miền Bắc cho miền Nam.</p><p>Đồng chí lái chiếc <b>ZIL‑157</b> chở hàng vào tiền tuyến trong đêm, trên con đường 4 làn có cọc tiêu dẫn đường. Né <b>hố bom</b>, <b>cây đổ</b>, <b>bom nổ chậm</b> (cờ đỏ đánh dấu) và <b>vòng đỏ</b> báo bom từ máy bay địch sắp rơi.</p><ul class="steps"><li><b>Khiên xanh:</b> chống bom 7 giây.</li><li><b>Tia sét vàng:</b> tăng tốc 4 giây.</li><li><b>Thùng hàng:</b> thêm 6% hàng chi viện.</li></ul><p class="note">Điều khiển: ◀ ▶ hoặc A / D (nút trên màn hình cảm ứng). Qua mỗi binh trạm, trả lời đúng để nhận thêm hàng.</p>`)},
 build(c){const p=c.m.geometry.attributes.position,col=c.m.geometry.attributes.color;for(let i=0;i<p.count;i++){const x=p.getX(i),w=c.wc-p.getZ(i),y=h1(x,w);p.setY(i,y);const a=Math.abs(x),n=fbm(x*.08,w*.08,3);
   let k=_c.set(a<8.3?0x5e4230:n>.55?0x3a5a2a:0x2c4820);if(a>=8.3&&a<10)k.lerp(_c2.set(0x4a3a26),.5);if(y>20)k.lerp(_c2.set(0x203a1c),.6);k.convertSRGBToLinear();col.setXYZ(i,k.r,k.g,k.b)}
  p.needsUpdate=col.needsUpdate=true;c.m.geometry.computeVertexNormals();c.m.geometry.computeBoundingSphere()},
 key(c){if(c==='ArrowLeft'||c==='KeyA')this.lane=Math.max(0,this.lane-1);if(c==='ArrowRight'||c==='KeyD')this.lane=Math.min(3,this.lane+1)},
 addObs(type,ln,z,fresh,y0){const s=this,g=new THREE.Group(),x=LANES1[ln],o={type,ln,x,z,m:g,t:0};
  if(type==='crater'){mk(s.G.decal,s.M.decal,g,0,.05,0).receiveShadow=true;const r=mk(s.G.rim,s.M.vm,g,0,0,0);r.castShadow=r.receiveShadow=true;r.scale.setScalar(rnd(.9,1.08));
   if(Math.random()<.4)mk(s.G.water,s.M.water,g,rnd(-.2,.2),.07,rnd(-.2,.2));
   for(let i=0;i<6;i++){const a=rnd(0,PI*2),rr=rnd(2.1,2.9),c=mk(s.G.clod,s.M.vmf,g,Math.cos(a)*rr,.1,Math.sin(a)*rr);c.scale.setScalar(rnd(.6,1.4));c.castShadow=true}
   if(fresh)o.smk=7}
  else if(type==='ubomb'){const b=mk(s.G.bomb,s.M.bomb,g,0,.3,0);b.rotation.set(0,rnd(-.6,.6),PI/2+.15);b.castShadow=true;const d=mk(s.G.decal,s.M.decal,g,0,.04,0);d.scale.setScalar(.45);mk(s.G.pole,s.M.vm,g);mk(s.G.flag,s.M.flag,g,.9,1.32,0)}
  else if(type==='log'){const l=mk(s.G.log,s.M.vmf,g,0,.42,0);l.rotation.y=rnd(-.25,.25);l.castShadow=true}
  else if(type==='fall'){o.T=1.9;o.y0=y0||45;const ri=mk(s.G.ring,s.M.red.clone(),g,0,.08,0);o.ring=ri;const b=mk(s.G.bomb,s.M.bomb,g,0,o.y0,0);b.rotation.x=PI;o.bomb=b;sfx('whistle',.7)}
  g.position.set(x,0,z);scene.add(g);s.obs.push(o);return o},
 spawn(){const s=this,r=Math.random(),n=Math.random()<.4?2:1;const used=[];
  for(let k=0;k<n;k++){let ln=(k===0&&Math.random()<.45)?s.lane:pick([0,1,2,3].filter(l=>!used.includes(l)));used.push(ln);
   const type=k===0?(r<.42?'crater':r<.7?'ubomb':'log'):'crater';s.addObs(type,ln,-115-k*rnd(0,10))}},
 item(){const s=this,r=Math.random(),type=r<.36?'shield':r<.66?'boost':'cargo',ln=pick([0,1,2,3].filter(l=>!s.obs.some(o=>o.ln===l&&o.z<-95)));if(ln==null)return;
  const g=new THREE.Group(),col={shield:0x50ff80,boost:0xffc030,cargo:0xff8a50}[type];
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:{shield:TX.iShield,boost:TX.iBoost,cargo:TX.iCargo}[type],transparent:true,depthWrite:false,fog:false}));sp.scale.set(1.6,1.6,1);sp.position.y=1.5;g.add(sp);
  const bm=mk(s.G.beam,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.16,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),g,0,3.5,0);
  const ri=mk(s.G.ring,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false}),g,0,.07,0);ri.scale.setScalar(.7);
  g.position.set(LANES1[ln],0,-115);scene.add(g);s.items.push({type,ln,x:LANES1[ln],z:-115,m:g,sp,t:rnd(0,6)})},
 jet(){const s=this,m=s.jetM.clone();m.position.set(rnd(-14,14),rnd(40,55),70);scene.add(m);const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:TX.soft,color:0xff9a40,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));gl.scale.set(3,3,1);gl.position.set(0,-.1,10.4);m.add(gl);
  s.jets.push({m,vx:rnd(-3,3),drop:false});sfx('jet',.8)},
 evTick(){const s=this;for(const e of s.evs)if(!e.done&&s.d>=e.at*s.L&&surprise(e.o.call?e.o(s):e.o))e.done=true},
 hit(dmg,msg,crater){const s=this;if(s.inv>0||EV.on)return;if(s.shield>0){s.inv=.6;toast('Khiên bảo vệ!','#8cf0a0');fx.flash(new V3(s.x,2,0),3,20,.3,0x60ff90);return}
  s.inv=1.6;s.slow=1;s.cargo=Math.max(0,s.cargo-dmg*.4);comboBreak();addScore(-dmg);toast(msg+' −'+dmg,'#ff8a7a');shake(crater?.25:.5,.5);if(crater)dust(new V3(s.x,.5,-1),1.2,0x6a4a30)},
 update(dt){const s=this;s.t+=dt;['slow','shield','boost'].forEach(k=>{if(s[k]>0)s[k]-=dt});s.inv-=dt;
  const v=s.v*(s.slow>0?.6:1)*(s.boost>0?1.6:1);s.d+=v*dt;fx.flowZ=v;
  for(const c of s.ch){if(c.wc+T1L/2<s.d-25){c.wc+=3*T1L;s.build(c)}c.m.position.z=s.d-c.wc}
  TX.dirt.offset.y+=v*dt/28;s.deco.forEach(d=>d.upd(s.d));
  const tx=LANES1[s.lane];s.x+=(tx-s.x)*Math.min(1,dt*7);const u=s.tr.userData;s.tr.position.set(s.x,Math.sin(s.t*19)*.03+(s.slow>.6?Math.sin(s.t*40)*.05:0),0);s.tr.rotation.z=(s.x-tx)*.05;s.tr.rotation.y=(s.x-tx)*.07;
  u.wheels.forEach(w=>w.rotation.x-=v*dt/.55);s.tr.visible=s.inv>0&&s.shield<=0?Math.floor(s.t*12)%2===0:true;
  u.shield.visible=s.shield>0;if(s.shield>0)u.shield.material.opacity=.12+.08*Math.sin(s.t*8)+(s.shield<2?.1*Math.sin(s.t*30):0);
  if(Math.random()<.5)fx.spawn(new V3(s.x+.7,.9,3.4),{v:new V3(rnd(-.3,.3),rnd(.6,1.2),1),life:1.2,s0:.5,s1:1.8,c0:0x3a3a3a,a:.35,smoke:true});
  if(Math.random()<.7)fx.spawn(new V3(s.x+rnd(-1.1,1.1),.25,3.4),{v:new V3(rnd(-.6,.6),rnd(.3,.9),2),life:rnd(1,1.8),s0:.7,s1:2.6,c0:0x7a5236,a:.4,smoke:true});
  if(s.boost>0)for(let i=0;i<2;i++)fx.spawn(new V3(s.x+rnd(-2,2),rnd(.3,3),rnd(-6,4)),{v:new V3(0,0,60),life:.25,s0:.18,c0:0xffe7a0,add:true,a:.6});
  cam.fov=lerp(cam.fov,s.boost>0?70:60,dt*3);cam.updateProjectionMatrix();
  s.evTick();
  if(s.d<s.L-90&&!EV.on){s.spawnT-=dt;if(s.spawnT<=0){s.spawn();s.spawnT=rnd(.95,1.45)*(26/v)}
   s.itemT-=dt;if(s.itemT<=0){s.item();s.itemT=rnd(5,8)}s.jetT-=dt;if(s.jetT<=0){s.jet();s.jetT=rnd(8,12)}}
  for(let i=s.jets.length-1;i>=0;i--){const j=s.jets[i];j.m.position.z-=94*dt;j.m.position.x+=j.vx*dt;
   if(!j.drop&&j.m.position.z<-12){j.drop=true;const ls=shuffle([0,1,2,3]).slice(0,Math.random()<.5?1:2);if(Math.random()<.5&&!ls.includes(s.lane))ls[0]=s.lane;ls.forEach((ln,k)=>s.addObs('fall',ln,-rnd(60,80)-k*9,false,j.m.position.y))}
   if(j.m.position.z<-600){rm(j.m);s.jets.splice(i,1)}}
  for(let i=s.obs.length-1;i>=0;i--){const o=s.obs[i];o.z+=v*dt;o.m.position.z=o.z;
   if(o.type==='fall'){o.t+=dt;const k=o.t/o.T;o.bomb.position.y=o.y0*(1-k*k);o.ring.material.opacity=.45+.4*Math.sin(o.t*18);o.ring.scale.setScalar(1+.12*Math.sin(o.t*18));
    if(k>=1){boom(new V3(o.x,.6,o.z),1.6,null,{ground:true,dirt:0x6b4a30});shake(.35,.35);if(Math.abs(o.x-s.x)<1.9&&Math.abs(o.z)<3.6)s.hit(30,'Trúng bom!');else if(Math.abs(o.x-s.x)<4.2&&Math.abs(o.z)<7)comboUp();rm(o.m);s.obs.splice(i,1);s.addObs('crater',o.ln,o.z,true);continue}}
   else if(!o.hit&&Math.abs(o.z)<(o.type==='crater'?2:2.3)&&Math.abs(o.x-s.x)<1.7){o.hit=true;
    if(o.type==='ubomb'){boom(new V3(o.x,.8,o.z),1.5,null,{ground:true});shake(.5,.5);rm(o.m);s.obs.splice(i,1);s.hit(30,'Bom nổ chậm!');s.addObs('crater',o.ln,o.z,true);continue}
    else if(o.type==='log')s.hit(20,'Vướng cây đổ!');else s.hit(15,'Sa xuống hố bom!',true)}
   if(o.smk>0){o.smk-=dt;if(Math.random()<.35)fx.spawn(new V3(o.x+rnd(-.6,.6),.4,o.z+rnd(-.6,.6)),{v:new V3(rnd(-.3,.3),rnd(1,2),0),life:rnd(2,3),s0:1,s1:3.8,c0:0x3a3430,a:.5,smoke:true});if(Math.random()<.25)fx.spawn(new V3(o.x+rnd(-.9,.9),.2,o.z+rnd(-.9,.9)),{v:new V3(0,rnd(.5,1.5),0),life:.8,s0:.25,c0:0xffa040,c1:0xff3000,add:true})}
   if(!o.hit&&!o.dg&&o.type!=='fall'&&o.z>2.6){o.dg=true;if(Math.abs(o.x-s.x)<3.4)comboUp()}
   if(o.z>25){rm(o.m);s.obs.splice(i,1)}}
  for(let i=s.items.length-1;i>=0;i--){const it=s.items[i];it.z+=v*dt;it.t+=dt;it.m.position.z=it.z;it.sp.position.y=1.5+Math.sin(it.t*3)*.25;
   if(Math.abs(it.z)<2.3&&Math.abs(it.x-s.x)<1.7){sfx('pick');fx.flash(new V3(it.x,2,it.z),3,20,.4,0xffffff);
    comboUp();if(it.type==='shield'){s.shield=7;toast('Khiên bảo vệ 7 giây','#8cf0a0')}else if(it.type==='boost'){s.boost=4;toast('Tăng tốc!','#ffd27a');addScore(15)}else{s.cargo=Math.min(100,s.cargo+6);addScore(20);toast('+6% hàng chi viện','#ffb890')}
    rm(it.m);s.items.splice(i,1);continue}
   if(it.z>25){rm(it.m);s.items.splice(i,1)}}
  s.ambT-=dt;if(s.ambT<=0){s.ambT=rnd(1.8,4);const x=(Math.random()<.5?-1:1)*rnd(28,90),z=-rnd(70,220);boom(new V3(x,h1(x,s.d-z)+2,z),2.6,.2,{ground:true})}
  s.flT-=dt;for(const f of s.fl){if(!f.on&&s.flT<=0){f.on=true;f.t=0;f.p.set(rnd(-18,18),32,-rnd(25,75));s.flT=rnd(3,6)}
   if(f.on){f.t+=dt;f.p.y-=1.4*dt;f.p.z+=v*dt;const fade=Math.min(1,f.t*2)*Math.max(0,Math.min(1,(9-f.t)/1.5));f.l.position.copy(f.p);f.l.intensity=2.6*fade*(.85+.15*Math.random());f.sp.position.copy(f.p);f.sp.visible=true;f.sp.material.opacity=fade;
    if(Math.random()<.4)fx.spawn(f.p.clone().add(new V3(0,.6,0)),{v:new V3(rnd(-.2,.2),.3,0),life:3,s0:.6,s1:2,c0:0x9a9a9a,a:.25,smoke:true});if(f.t>9||f.p.z>30){f.on=false;f.l.intensity=0;f.sp.visible=false}}}
  for(let i=0;i<5;i++)if(!s.signs[i]&&s.cps[i]-s.d<300&&s.cps[i]>s.d){const g=new THREE.Group(),sb=signBoard([['BINH TRẠM '+(i+1),'800 70px "Saira Condensed", Arial'],['Đoàn 559 · Đường Trường Sơn','600 34px "Be Vietnam Pro", Arial']],'#6b1d16','#ffe9c0');sb.position.set(9.6,0,0);sb.rotation.y=-.3;g.add(sb);
    const h=new THREE.Mesh(tg('hut'),s.M.vmf);h.position.set(15,0,-4);h.rotation.y=-.4;h.castShadow=true;g.add(h);const fl=makeFlag(1.6,1.05);fl.position.set(12,4.2,2);g.add(fl);mk(C(.04,.04,4.6,5),mat(0x444444),g,12,2.3,2);g.userData.fl=fl;scene.add(g);s.signs[i]=g}
  s.signs.forEach((g,i)=>{if(g&&g.parent){g.position.z=s.d-s.cps[i];g.userData.fl.userData.wave(s.t);if(g.position.z>40)rm(g)}});
  if(s.ci<s.cps.length&&s.d>=s.cps[s.ci]){const q=s.qs[s.ci];s.ci++;ask(q,'BINH TRẠM '+s.ci+'/'+s.cps.length,ok=>{s.cargo=Math.min(100,s.cargo+(ok?14:4));toast(ok?'Nhận thêm hàng chi viện!':'Chỉ nhận được ít hàng',ok?'#a6e88a':'#ffb0a0')})}
  if(!s.done&&s.d>=s.L){s.done=true;return s.finish()}
  const fxs=[];if(s.shield>0)fxs.push('Khiên '+Math.ceil(s.shield)+' s');if(s.boost>0)fxs.push('Tăng tốc '+Math.ceil(s.boost)+' s');
  setHud({prog:s.d/s.L,stat:Math.round(s.cargo)+'%',date:String(1969+Math.min(3,Math.floor(s.d/s.L*4))),sub:fxs.length?fxs.join(' · '):'Hậu phương lớn chi viện tiền tuyến lớn'});
  cam.position.set(s.x*.55,5.2,11.5);cam.lookAt(s.x*.4,1.2,-12);sunFollow(s.x,0,-12)},
 finish(){const s=this,b=Math.round(s.cargo)*5;addScore(b);pad(null);
  openCard(`<div class="tag">CHẶNG 1 HOÀN THÀNH</div><h2>Hàng đã tới tiền tuyến</h2><p>Hàng chi viện còn nguyên: <b>${Math.round(s.cargo)}%</b> (+${b} điểm).</p><p>Theo giáo trình, hậu phương miền Bắc xã hội chủ nghĩa đã bảo đảm <b>80% bộ đội chủ lực, 70% vũ khí và lương thực, 65% thực phẩm</b> cho chiến trường miền Nam.</p><div class="row"><button id="cN">Sang chặng 2</button></div>`);$('#cN').onclick=()=>{closeCard();go(ST2)}}
};
const _c2=new THREE.Color();
