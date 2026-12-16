
/* ================= CHẶNG 2: HÀ NỘI 12 NGÀY ĐÊM (bệ phóng trên đồi, máy bay xa gần) ================= */
const HILLS2=[[0,48,15,42],[-72,-8,17,30],[-28,-42,12,28],[30,-36,13,28],[78,-4,18,32],[-130,20,22,45],[140,15,20,45]];
function h2(x,z){let h=(fbm(x*.011+5,z*.011+2,4)*34-9)*sstep(-170,-100,z);for(const b of HILLS2){const dx=x-b[0],dz=z-b[1];h+=b[2]*Math.exp(-(dx*dx+dz*dz)/(b[3]*b[3]))}return Math.max(0,h)}
/* sự kiện bất ngờ chặng 2: 12 ngày đêm B‑52 tập kích Hà Nội, Hải Phòng (kịch bản slide 2d-2) */
function ev2Kill(s,n){const L=s.planes.filter(p=>p.alive&&!p.fall).sort((a,b)=>(b.kind==='b52')-(a.kind==='b52'));for(const p of L.slice(0,n)){boom(p.g.position.clone(),3.4,.5);fx.flash(p.g.position,8,90,.5,0xffc070);s.kill(p)}}
function ev2Carpet(s){for(let i=0;i<8;i++)setTimeout(()=>{if(stage!==s)return;fx.flash(new V3(rnd(-260,260),20,-rnd(320,520)),30,260,.5,0xffa040);sfx('far',.9);shake(.2,.3)},i*170);s.ammo=Math.max(0,s.ammo-2)}
const EV2=[s=>({tag:'HÀ NỘI · 12 NGÀY ĐÊM',title:'Tốp B‑52 lọt vào tầm bắn!',fact:'Cuối năm 1972, Mỹ dùng B‑52 tập kích chiến lược vào Hà Nội, Hải Phòng. Bấm đúng chuỗi phím để đài radar khóa mục tiêu rồi phóng!',act:{type:'seq',n:4},pts:60,
  okMsg:'Loạt tên lửa trúng đích!',ok(){ev2Kill(s,1)},failMsg:'B‑52 cắt bom, trận địa mất 2 quả tên lửa.',fail(){ev2Carpet(s)}}),
 s=>({tag:'ĐIỆN BIÊN PHỦ TRÊN KHÔNG',title:'B‑52 rải thảm bom nội thành!',fact:'Quân dân miền Bắc làm nên “Điện Biên Phủ trên không”, buộc Mỹ ký Hiệp định Paris ngày 27-1-1973. Giữ để bám sát mục tiêu trên màn radar, đủ thì tên lửa tự phóng!',btn:'GIỮ ĐỂ BÁM SÁT',act:{type:'hold',need:1.4},pts:60,
  okMsg:'Bắn rơi tại chỗ!',ok(){ev2Kill(s,2)},failMsg:'Bom rơi xuống phố, trận địa mất 2 quả tên lửa.',fail(){ev2Carpet(s)}})];
const ST2={fxN:800,init(){const s=this;G.si=1;Object.assign(s,{kills:0,other:0,goal:20,ammo:12,qi:0,planes:[],ms:[],bombs:[],deb:[],fires:[],spT:1,t:0,refill:0,qPend:0,endT:0,done:false,flakT:0,ringT:null});
 s.qs=QB[2].map(g=>pick(g));s.qAt=[3,9,15];s.evs=[{at:6,o:EV2[0]},{at:12,o:EV2[1]}];s.cz=40;s.camY=h2(0,40)+3.2;
 scene.fog=new THREE.Fog(0x141c30,320,1700);fx.flowZ=0;
 const sky=makeSky(0x03060f,0x1a2236,0x0c0e14,new V3(.5,.5,-1),0x8fa6d8,900);stars(1800);
 const moon=new THREE.Sprite(new THREE.SpriteMaterial({map:TX.soft,color:0xe8eeff,fog:false,transparent:true,depthWrite:false}));moon.position.copy(new V3(.5,.5,-1).normalize().multiplyScalar(1350));moon.scale.set(60,60,1);sky.add(moon);
 ridges([{r:1500,h:70,f:.05,c:0x0d121c}]);
 lights(0x3a4a70,0x0a0a10,.6,0x8fa0d0,.55,new V3(.5,.9,-1),120);sunFollow(0,0,-10);
 TX.field.repeat.set(60,40);const tg2=new THREE.PlaneGeometry(1600,1100,150,110).rotateX(-PI/2).translate(0,0,-420);const tp=tg2.attributes.position,tcol=new Float32Array(tp.count*3);
 for(let i=0;i<tp.count;i++){const x=tp.getX(i),z=tp.getZ(i),y=h2(x,z);tp.setY(i,y);const n=fbm(x*.05,z*.05,3);const k=_c.set(z>-150?(y>6?(n>.5?0x2a3a22:0x22321c):0x2e3a26):0x1a1e1c);k.convertSRGBToLinear();tcol.set([k.r,k.g,k.b],i*3)}
 tg2.setAttribute('color',new THREE.BufferAttribute(tcol,3));tg2.computeVertexNormals();const ter=new THREE.Mesh(tg2,VM({map:TX.field,roughness:1}));ter.receiveShadow=true;scene.add(ter);
 const riv=flat(1900,58,mat(0x0e1a26,{roughness:.12,metalness:.75}),0,.6,-330);riv.receiveShadow=false;
 const br=makeBridge(140,28);br.position.set(-160,0,-290);scene.add(br);
 const n=760,bg=new MB();bg.add(B(1,1,1),0xffffff,{y:.5,vary:0});bg.add(B(1.04,.05,1.04),0x6a6a66,{y:1,vary:0});const ci=new THREE.InstancedMesh(bg.geo(),VM({roughness:.95}),n),o=new THREE.Object3D(),wp=[],wc=[];
 for(let i=0;i<n;i++){const x=rnd(-700,700),z=rnd(-175,-820);if(Math.abs(z+330)<40||(Math.abs(x+160)<10&&z>-460)){i--;continue}const h=rnd(4,z<-450?26:16)*(Math.random()<.1?1.6:1),w=rnd(7,17),d=rnd(7,15);
  o.position.set(x,0,z);o.rotation.y=rnd(-.15,.15);o.scale.set(w,h,d);o.updateMatrix();ci.setMatrixAt(i,o.matrix);ci.setColorAt(i,LIN(pick([0x2a2e36,0x33363a,0x262a30,0x3a3630,0x2e3238])));
  if(Math.random()<.35)for(let k=0;k<2;k++){wp.push(x+rnd(-w/2,w/2),rnd(1.5,h-1),z+d/2+.2);const c=new THREE.Color(pick([0xffc870,0xffb050,0xffe0a0]));wc.push(c.r,c.g,c.b)}}
 ci.frustumCulled=false;scene.add(ci);if(ci.instanceColor)ci.instanceColor.needsUpdate=true;
 const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute(wp,3));wg.setAttribute('color',new THREE.Float32BufferAttribute(wc,3));scene.add(new THREE.Points(wg,new THREE.PointsMaterial({size:4.5,map:TX.soft,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:false,vertexColors:true})));
 const F=AM({flatShading:true}),plant=(geo,cnt,f)=>{const im=new THREE.InstancedMesh(geo,F,cnt);for(let i=0;i<cnt;i++){let x,z,k=0;do{x=rnd(-260,260);z=rnd(-140,90);k++}while((Math.abs(x)<24&&Math.abs(z-40)<56)||k<1);
   if(HILLS2.slice(1,5).some(b=>Math.hypot(x-b[0],z-b[1])<12)){i--;continue}o.position.set(x,h2(x,z)-.3,z);o.rotation.set(0,rnd(0,6),0);o.scale.setScalar(rnd(.7,1.4)*f);o.updateMatrix();im.setMatrixAt(i,o.matrix)}im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;scene.add(im)};
 plant(tg('jungle'),130,1);plant(tg('bush'),160,1.2);plant(tg('bamboo'),30,1);
 s.cl=clouds(18,[230,330],[350,900],0x6a7490,.5);
 s.sl=[];const cm=new THREE.MeshBasicMaterial({color:0xcfe0ff,transparent:true,opacity:.055,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
 for(const p of[[-200,-230],[-80,-260],[60,-240],[190,-210],[0,-420],[-320,-400],[300,-380]]){const c=mk(new THREE.ConeGeometry(9,520,20,1,true).translate(0,-260,0).rotateX(PI),cm,scene,p[0],0,p[1]);s.sl.push(c)}
 s.misProto=makeMissile();s.b52=makeB52();s.jetM=makeJet();s.bG=new THREE.CylinderGeometry(.3,.3,1.6,6);s.bM=mat(0x1a1a1a);
 s.LN=HILLS2.slice(1,5).map(p=>{const m=s.misProto.clone();const l=makeLauncher(m);l.position.set(p[0],h2(p[0],p[1])-.5,p[1]);scene.add(l);l.userData.az.rotation.y=Math.atan2(p[0]*.01,1);l.userData.arm.rotation.x=-.55;return{g:l,loaded:true,rt:0}});
 const rd=makeRadar();rd.position.set(14,h2(14,30)-.2,30);rd.rotation.y=.5;scene.add(rd);s.radar=rd;
 s.ring=new THREE.Sprite(new THREE.SpriteMaterial({map:TX.ring,transparent:true,depthTest:false,fog:false}));s.ring.visible=false;s.ring.renderOrder=5;scene.add(s.ring);
 cam.position.set(0,s.camY,s.cz);cam.lookAt(0,s.camY+62,-300);$('#c').classList.add('cross');
 setHud({name:'Chặng 2 · Hà Nội 12 ngày đêm',sub:'B‑52 bị hạ: 0/20',date:'18/12/1972',stat:'12',statL:'Tên lửa SAM‑2',prog:0});pad(null);
 intro('CHẶNG 2 · 18 – 30/12/1972','Hà Nội – Điện Biên Phủ trên không',`<p>Mỹ dùng pháo đài bay <b>B‑52</b> rải thảm bom Hà Nội, Hải Phòng trong 12 ngày đêm. Trận địa tên lửa của ta đặt trên các ngọn đồi ven thành phố.</p><p><b>Bấm hoặc chạm vào máy bay</b> để phóng tên lửa <b>SAM‑2</b>. Máy bay ở xa trông nhỏ và khó trúng hơn; máy bay chiến thuật nhỏ, bay nhanh. Tên lửa bám mục tiêu, tầng đẩy tách ra, đầu đạn nổ khi tới gần. Trong 12 ngày đêm, quân dân ta bắn rơi 34 chiếc B‑52; nhiệm vụ của bạn là hạ <b>13 chiếc B‑52</b>. Trả lời đúng để nạp thêm đạn.</p>`)},
 spawnPlane(){const s=this,kind=Math.random()<.72?'b52':'jet';
  for(let tr=0;tr<10;tr++){const D=rnd(170,540),e=rnd(13,34)*PI/180,y=s.camY+D*Math.tan(e),z=s.cz-D;
   if(s.planes.some(p=>p.alive&&Math.abs(p.g.position.y-y)<30&&Math.abs(p.g.position.z-z)<90))continue;
   const dir=Math.random()<.5?1:-1,sp=kind==='b52'?rnd(22,42)+Math.min(10,s.kills*.3):rnd(58,82);const g=(kind==='b52'?s.b52:s.jetM).clone();
   const p={kind,g,v:new V3(dir*sp,0,rnd(-4,4)),alive:true,fall:false,D,span:kind==='b52'?56:12,drop:0,dropT:0,bombed:Math.random()<.25};
   g.position.set(-dir*(D*1.15+70),y,z);g.rotation.y=Math.atan2(-p.v.x,-p.v.z);g.rotation.z=dir*.04;scene.add(g);s.planes.push(p);
   if(kind==='b52'&&Math.random()<.22){const g2=s.b52.clone(),p2=Object.assign({},p,{g:g2,v:p.v.clone(),bombed:false});g2.position.copy(g.position).add(new V3(-dir*rnd(150,200),rnd(-14,14),rnd(-60,60)));g2.rotation.copy(g.rotation);scene.add(g2);s.planes.push(p2)}
   return}},
 point(e){const s=this;if(s.done)return;if(s.ammo<=0){toast('Hết đạn! Đang nạp…','#ffb0a0');return}
  const L=s.LN.find(l=>l.loaded);if(!L){toast('Bệ phóng đang nạp đạn','#ffd27a');return}
  const r=$('#c').getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top,kf=(r.height/2)/Math.tan(cam.fov*PI/360);let best=null,bd=1e9;
  for(const p of s.planes){if(!p.alive)continue;_p.copy(p.g.position).project(cam);if(_p.z>1)continue;const sx=(_p.x+1)/2*r.width,sy=(1-_p.y)/2*r.height,dist=cam.position.distanceTo(p.g.position),th=Math.max(42,(p.span/2)/dist*kf*1.1),dd=Math.hypot(sx-mx,sy-my);if(dd<th&&dd/th<bd){bd=dd/th;best=p}}
  const ray=new THREE.Raycaster();ray.setFromCamera({x:mx/r.width*2-1,y:-my/r.height*2+1},cam);const aim=best?best.g.position.clone():ray.ray.at(420,new V3());
  const u=L.g.userData,lp=L.g.position,dx=aim.x-lp.x,dz=aim.z-lp.z,el=Math.atan2(aim.y-lp.y,Math.hypot(dx,dz));u.az.rotation.y=Math.atan2(-dx,-dz);u.arm.rotation.x=-clamp(PI/2-el,.35,1.2);L.g.updateMatrixWorld(true);
  const pos=new V3(),q=new THREE.Quaternion();u.mis.getWorldPosition(pos);u.mis.getWorldQuaternion(q);
  const m=s.misProto.clone();m.position.copy(pos);m.quaternion.copy(q);scene.add(m);u.mis.visible=false;L.loaded=false;L.rt=2.4;
  s.ms.push({g:m,dir:UP.clone().applyQuaternion(q),sp:40,t:0,tg:best,aim,sep:false});s.ammo--;if(best){s.ring.visible=true;s.ringT=best}
  for(let i=0;i<26;i++)fx.spawn(lp.clone().add(new V3(rnd(-3,3),rnd(0,1.5),rnd(-3,3))),{v:new V3(rnd(-7,7),rnd(.5,3),rnd(-7,7)),life:rnd(2,4),s0:2,s1:8,c0:0xa89c88,a:.7,drag:.6,smoke:true});
  fx.flash(pos,7,80,.7,0xffc070);shake(.12,.3);sfx('launch')},
 det(m,near){const s=this,p=m.g.position.clone();boom(p,near?3.2:2,.5);scene.remove(m.g);let n=0;for(const pl of s.planes)if(pl.alive&&pl.g.position.distanceTo(p)<(pl.kind==='b52'?32:22)){s.kill(pl);n++}if(!n){comboBreak();if(G.combo===0&&!near)toast('Trượt!','#ffb0a0')}if(s.ringT===m.tg){s.ring.visible=false;s.ringT=null}},
 kill(p){const s=this;p.alive=false;p.fall=true;p.v.set(p.v.x*.55,-4,rnd(-3,3));p.rz=rnd(-.5,.5)*(p.kind==='b52'?1:3);p.rx=rnd(.1,.3);
  comboUp();if(p.kind==='b52'){s.kills++;addScore(60);toast('B‑52 bốc cháy! '+Math.min(s.kills,s.goal)+'/'+s.goal,'#ffd27a');if(s.qi<s.qs.length&&s.kills>=s.qAt[s.qi]&&!s.qPend)s.qPend=1.1;if(s.kills>=s.goal&&!s.endT)s.endT=4}
  else{s.other++;addScore(40);toast('Hạ máy bay chiến thuật Mỹ! +40','#ffd27a')}},
 update(dt){const s=this;s.t+=dt;cam.position.set(Math.sin(s.t*.3)*.15,s.camY,s.cz);cam.lookAt(0,s.camY+62,-300);
  s.sl.forEach((c,i)=>{c.rotation.z=Math.sin(s.t*.3+i*1.7)*.5;c.rotation.x=-.2+Math.sin(s.t*.23+i)*.22});s.radar.userData.ant.rotation.y=Math.sin(s.t*.5)*.8;
  s.cl.forEach((c,i)=>{c.position.x+=dt*(3+i%3);if(c.position.x>1200)c.position.x=-1200});
  s.spT-=dt;if(s.spT<=0&&s.kills<s.goal){if(s.planes.filter(p=>p.alive).length<9)s.spawnPlane();s.spT=Math.max(1.5,2.6-s.kills*.05)*rnd(.7,1.3)}
  for(let i=s.planes.length-1;i>=0;i--){const p=s.planes[i],g=p.g;
   if(p.alive){g.position.addScaledVector(p.v,dt);
    if(p.kind==='b52'&&!p.bombed&&Math.abs(g.position.x)<260&&Math.random()<dt*.8){p.bombed=true;p.drop=16;p.dropT=0}
    if(p.drop>0){p.dropT-=dt;if(p.dropT<=0){p.dropT=.11;p.drop--;const b=mk(s.bG,s.bM,scene);b.position.copy(g.position);b.position.y-=2.5;s.bombs.push({m:b,v:p.v.clone().multiplyScalar(.9),D:p.D})}}
    if(Math.abs(g.position.x)>p.D*1.2+140){scene.remove(g);s.planes.splice(i,1)}}
   else{p.v.y-=9*dt;g.position.addScaledVector(p.v,dt);g.rotation.z+=p.rz*dt;g.rotation.x+=p.rx*dt;const big=p.kind==='b52'?1:.5;
    const wp=new V3(rnd(-10,10)*big,1,rnd(-4,8)*big).applyQuaternion(g.quaternion).add(g.position);
    fx.spawn(wp,{v:rndv(2),life:rnd(.3,.6),s0:5*big,s1:9*big,c0:0xffd070,c1:0xff3000,add:true});fx.spawn(wp,{v:new V3(rnd(-1,1),rnd(1,3),0),life:rnd(3,5),s0:5*big,s1:16*big,c0:0x3a3330,c1:0x121212,a:.8,smoke:true,rs:rnd(-.4,.4)});
    if(g.position.y<4){boom(new V3(g.position.x,6,g.position.z),6*big+2,.7,{ground:true});s.fires.push({p:new V3(g.position.x,1,g.position.z),t:12,k:2.4*big});scene.remove(g);s.planes.splice(i,1)}}}
  for(let i=s.bombs.length-1;i>=0;i--){const b=s.bombs[i];b.v.y-=30*dt;b.m.position.addScaledVector(b.v,dt);b.m.rotation.z=Math.atan2(b.v.x,-b.v.y);
   if(b.m.position.y<=Math.max(0,b.m.position.z>-150?h2(b.m.position.x,b.m.position.z):0)){const p=b.m.position.clone();p.y+=2;const sc=2.4+b.D/170;boom(p,sc,.16,{ground:true,dirt:0x4a3a30,smokeC:0x4a4038,lite:true});if(Math.random()<.25)s.fires.push({p:new V3(p.x,1,p.z),t:8,k:sc*.6});scene.remove(b.m);s.bombs.splice(i,1)}}
  for(let i=s.fires.length-1;i>=0;i--){const f=s.fires[i];f.t-=dt;if(Math.random()<.6)fx.spawn(f.p.clone().add(new V3(rnd(-3,3)*f.k,0,rnd(-3,3)*f.k)),{v:new V3(0,rnd(3,7)*f.k,0),life:rnd(.6,1.2),s0:3*f.k,s1:1*f.k,c0:0xffb040,c1:0xff2000,add:true});if(Math.random()<.25)fx.spawn(f.p.clone(),{v:new V3(rnd(-1,1),rnd(4,8),0),life:6,s0:4*f.k,s1:18*f.k,c0:0x2a2626,a:.55,smoke:true,rs:.2});if(f.t<=0)s.fires.splice(i,1)}
  for(let i=s.ms.length-1;i>=0;i--){const m=s.ms[i];m.t+=dt;m.sp=Math.min(430,m.sp+dt*190);
   let tgt=m.aim;if(m.tg&&m.tg.alive){const d=m.tg.g.position.distanceTo(m.g.position);tgt=m.tg.g.position.clone().addScaledVector(m.tg.v,d/m.sp)}
   if(m.t>.3){const w=tgt.clone().sub(m.g.position).normalize();m.dir.lerp(w,Math.min(1,dt*(m.tg?5:2))).normalize()}
   m.g.position.addScaledVector(m.dir,m.sp*dt);m.g.quaternion.setFromUnitVectors(UP,m.dir);
   const tail=m.g.position.clone().addScaledVector(m.dir,-5.8);if(Math.random()<.6)fx.spawn(tail,{v:rndv(1.2),life:rnd(2.2,3.6),s0:1.4,s1:6,c0:0xc0b8ac,c1:0x5a5a5a,a:.55,drag:.5,smoke:true});fx.spawn(tail,{life:.08,s0:2.6,c0:0xfff0c0,c1:0xff8020,add:true});
   if(!m.sep&&m.t>1.1){m.sep=true;const bo=m.g.getObjectByName('booster');if(bo){scene.attach(bo);s.deb.push({m:bo,v:m.dir.clone().multiplyScalar(m.sp*.25),t:0})}}
   if(m.tg&&m.tg.alive&&m.g.position.distanceTo(m.tg.g.position)<(m.tg.kind==='b52'?20:14)){s.det(m,true);s.ms.splice(i,1);continue}
   let near=false;for(const p of s.planes)if(p.alive&&p.g.position.distanceTo(m.g.position)<(p.kind==='b52'?16:10)){near=true;break}
   if(near||m.t>8||m.g.position.y>900){s.det(m,near);s.ms.splice(i,1)}}
  for(let i=s.deb.length-1;i>=0;i--){const d=s.deb[i];d.t+=dt;d.v.y-=9.8*dt;d.m.position.addScaledVector(d.v,dt);d.m.rotation.x+=dt*2;if(d.t>7||d.m.position.y<0){scene.remove(d.m);s.deb.splice(i,1)}}
  for(const L of s.LN)if(!L.loaded){L.rt-=dt;if(L.rt<=0&&s.ammo>s.LN.filter(l=>l.loaded).length){L.loaded=true;L.g.userData.mis.visible=true}}
  if(s.ring.visible&&s.ringT){if(s.ringT.alive){s.ring.position.copy(s.ringT.g.position);const k=cam.position.distanceTo(s.ring.position)*.085;s.ring.scale.set(k,k,1);s.ring.material.rotation+=dt}else s.ring.visible=false}
  s.flakT-=dt;if(s.flakT<=0){s.flakT=rnd(.04,.14);const o=new V3(rnd(-300,300),0,rnd(-160,-320)),dv=new V3(rnd(-25,25),rnd(140,190),rnd(-15,15));for(let k=0;k<3;k++)fx.spawn(o.clone().addScaledVector(dv,k*.05),{v:dv,life:rnd(1,1.6),s0:1.6,c0:pick([0xffd070,0xff6040]),c1:0xff3010,add:true});
   if(Math.random()<.35){const bp=new V3(rnd(-300,300),rnd(120,260),rnd(-160,-420));fx.spawn(bp,{life:.25,s0:10,c0:0xffd890,add:true});fx.spawn(bp,{life:rnd(2,3.5),s0:4,s1:12,c0:0x4a4540,a:.65,smoke:true});if(Math.random()<.3)sfx('flak',.6)}}
  if(s.ammo<=0&&s.ms.length===0&&!s.refill&&!s.qPend&&!s.done){s.refill=4;toast('Hết đạn! Trận địa đang nạp đạn…','#ffb0a0')}
  if(s.refill>0){s.refill-=dt;if(s.refill<=0){s.refill=0;s.ammo+=5;addScore(-30);toast('Đã nạp thêm 5 quả (−30 điểm)','#ffd27a')}}
  if(!s.qPend)for(const e of s.evs)if(!e.done&&s.kills>=e.at&&!s.endT&&surprise(e.o(s)))e.done=true;
  if(s.qPend>0){s.qPend-=dt;if(s.qPend<=0){s.qPend=0;const q=s.qs[s.qi];s.qi++;ask(q,'NẠP ĐẠN '+s.qi+'/'+s.qs.length,ok=>{s.ammo+=ok?10:5;toast(ok?'Nạp thêm 10 quả tên lửa!':'Chỉ nạp được 5 quả',ok?'#a6e88a':'#ffb0a0')})}}
  if(s.endT>0&&!s.qPend){s.endT-=dt;if(s.endT<=0&&!s.done){s.done=true;return s.finish()}}
  setHud({prog:s.kills/s.goal,stat:String(s.ammo),sub:'B‑52 bị hạ: '+Math.min(s.kills,s.goal)+'/'+s.goal+(s.other?' · máy bay khác: '+s.other:''),date:(18+Math.min(12,Math.floor(s.kills/s.goal*12)))+'/12/1972'})},
 finish(){openCard(`<div class="tag">CHẶNG 2 HOÀN THÀNH</div><h2>“Điện Biên Phủ trên không”</h2><p>Trong 12 ngày đêm (18 đến 30-12-1972), quân và dân miền Bắc bắn rơi <b>84 máy bay, trong đó có 34 B‑52</b> và 5 F‑111A, bắt sống 43 giặc lái.</p><p>Ngày 15-1-1973, Mỹ tuyên bố ngừng mọi hoạt động phá hoại miền Bắc. Ngày <b>27-1-1973, Hiệp định Paris</b> được ký kết: Mỹ phải chấm dứt chiến tranh, rút hết quân viễn chinh và quân chư hầu khỏi miền Nam. Ta đã “đánh cho Mỹ cút”, tiến lên “đánh cho ngụy nhào”.</p><div class="row"><button id="cN">Sang chặng 3</button></div>`);$('#cN').onclick=()=>{closeCard();go(ST3)}}
};
