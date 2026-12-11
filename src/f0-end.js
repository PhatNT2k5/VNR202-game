/* ================= CẢNH CUỐI: 30-4-1975 =================
   Sân Dinh theo tư liệu: bãi cỏ hình bầu dục đường kính 102 m, đường xe chạy vòng quanh, hồ bán nguyệt trước sảnh,
   vườn cây cổ thụ, nhà bát giác mái ngói ở góc trái. Đại lộ trước cổng hai hàng cây cao, người dân hai bên đường.
   Diễn biến theo lời kể kíp xe 390 (Nhân Dân, Đại biểu Nhân dân): xe 843 húc cổng phụ bị kẹt, chính trị viên Vũ Đăng Toàn
   ra lệnh "Lập tức đâm thẳng vào", xe 390 húc đổ cổng chính mở đường cho bộ đội theo sau, Bùi Quang Thận cắm cờ trên nóc Dinh. */
function makePavilion(){const m=new MB(),WH=0xece8dc,TL=0x8a3a28;m.add(C(5.2,5.6,.8,8),0xd8d2c2,{y:.4});
 for(let i=0;i<8;i++){const a=i/8*PI*2+PI/8;m.add(C(.22,.25,3.4,8),WH,{x:Math.cos(a)*4.2,z:Math.sin(a)*4.2,y:2.5})}
 m.add(C(5,5,.5,8),WH,{y:4.4});m.add(new THREE.ConeGeometry(6.4,2.8,8,1,true),TL,{y:6,vary:.06});m.add(C(.5,.25,.9,8),TL,{y:7.6});m.add(S(.3,8,6),0xc8a040,{y:8.2});
 for(let i=0;i<8;i++){const a=i/8*PI*2;m.add(B(.25,.25,1.4),TL,{x:Math.cos(a)*6,z:Math.sin(a)*6,y:4.8,ry:-a,rz:.5})}return m.mesh(VM({roughness:.8}),true)}
function lampGeo(){const m=new MB();m.add(C(.09,.13,4.6,8),0x2a2c2a,{y:2.3});m.add(C(.25,.3,.3,8),0x2a2c2a,{y:.15});m.add(S(.3,10,8),0xf4f0e0,{y:4.85});m.add(C(.08,.2,.2,8),0x2a2c2a,{y:4.55});return m.geo()}
function birdGeo(){const m=new MB();m.add(B(.9,.04,.22),0x1c1c1c,{x:-.42,rz:.35});m.add(B(.9,.04,.22),0x1c1c1c,{x:.42,rz:-.35});m.add(B(.16,.12,.45),0x1c1c1c);return m.geo()}

const END={fxN:900,init(){const s=this;Object.assign(s,{t:0,st:0,crash:-1,v:18,cap:0,leaves:[],ph:0,done:false,dist:0,ft:0,sl:1,mus:0,cheer:0,title:0});
 const D=24,LZ=D/2+70,GZ=131;s.GZ=GZ;
 scene.fog=new THREE.Fog(0xc8d8e4,220,1100);
 makeSky(0x3a7ac8,0xc4d8ea,0x9aa8a0,new V3(-.4,.7,.5),0xfff4d8,600);clouds(22,[220,320],[500,1000],0xffffff,.8);
 ridges([{r:1300,h:40,f:.06,c:0x9aaab8}]);
 lights(0xe8f0ff,0x6a6040,.75,0xfff2dc,1.6,new V3(-.4,.8,.5),110);sunFollow(0,0,95);
 // mặt đất: thành phố, khuôn viên cỏ, sân lát trước sảnh, đường vòng quanh bãi cỏ, đường vào từ cổng
 TX.field.repeat.set(60,60);flat(1600,1600,new THREE.MeshStandardMaterial({map:TX.field,color:LIN(0x7a7a68),roughness:1}),0,-.03,0);
 const grass=new THREE.MeshStandardMaterial({map:TX.field,color:LIN(0x5f8a3c),roughness:1});
 flat(186,124,grass,0,.012,70);
 const pave=mat(0xcfc8b8,{roughness:.9}),drive=mat(0x8e8a82,{roughness:.95});
 flat(122,34,pave,0,.022,29);
 const ring=new THREE.Mesh(new THREE.RingGeometry(51,58.5,90).rotateX(-PI/2),drive);ring.scale.set(1,1,.72);ring.position.set(0,.03,LZ);ring.receiveShadow=true;scene.add(ring);
 flat(16,16,drive,0,.032,GZ-6);for(const sx of[-1,1])flat(10,18,drive,sx*40,.031,40);
 // đại lộ trước cổng: lòng đường rộng, vỉa hè hai bên
 TX.asph.repeat.set(3,16);TX.asph.offset.set(0,0);flat(30,330,new THREE.MeshStandardMaterial({map:TX.asph,roughness:.95}),0,.02,297);
 for(const sx of[-1,1]){flat(7,330,mat(0xb6b0a4,{roughness:1}),sx*18.5,.04,297);flat(.4,330,mat(0xe8e4dc),sx*15.2,.08,297)}
 flat(60,8,new THREE.MeshStandardMaterial({map:TX.asph,roughness:.95}),0,.021,GZ+5);
 const o=new THREE.Object3D(),F=VMF(),inst=(geo,list,col,m)=>{const im=new THREE.InstancedMesh(geo,m||F,list.length);list.forEach((p,i)=>{o.position.set(p[0],p[4]||0,p[1]);o.rotation.set(0,p[2]||0,0);o.scale.setScalar(p[3]||1);o.updateMatrix();im.setMatrixAt(i,o.matrix);if(col)im.setColorAt(i,LIN(pick(col)))});im.castShadow=im.receiveShadow=true;im.frustumCulled=false;scene.add(im);return im};
 // cây: hàng cây cao hai bên đại lộ, vườn cây cổ thụ quanh khuôn viên
 const st=[],old=[],sh=[],bush=[],lamps=[];
 for(let z=146;z<460;z+=12)for(const sx of[-1,1])st.push([sx*rnd(21.5,22.5),z+rnd(-2,2),rnd(0,6),rnd(1.05,1.35)]);
 for(let z=6;z<126;z+=rnd(9,13))for(const sx of[-1,1]){old.push([sx*rnd(68,74),z,rnd(0,6),rnd(1.3,1.7)]);if(Math.random()<.8)old.push([sx*rnd(80,88),z+rnd(-4,4),rnd(0,6),rnd(1.2,1.6)])}
 for(let x=-60;x<=60;x+=rnd(10,14))if(Math.abs(x)>14)old.push([x,rnd(-26,-22),rnd(0,6),rnd(1.3,1.6)]);
 for(let i=0;i<40;i++){const sx=Math.random()<.5?-1:1;st.push([sx*rnd(60,150),rnd(150,320),rnd(0,6),rnd(1,1.4)])}
 for(let z=152;z<470;z+=6.2)for(const sx of[-1,1])if(Math.random()<.9)sh.push([sx*rnd(27,28.5),z,sx<0?PI/2:-PI/2,1]);
 inst(tg('street'),st);inst(tg('street'),old);inst(tg('shop'),sh,[0xf2e2a8,0xd8e4ea,0xf0d0c8,0xf4f0e6,0xd8ecd0,0xe8d0a0]);
 // bờ rào cây xén trong hàng rào, bồn hoa trước sảnh, đèn dọc đường vào
 const hd=new MB();for(let x=-88;x<88;x+=2.2){if(Math.abs(x)<9||Math.abs(x+33)<5)continue;hd.add(B(2.3,1.3,1.2),0x2f5a26,{x,y:.65,z:GZ-2.2,vary:.12})}
 for(const sx of[-1,1])for(let z=16;z<44;z+=2.2)hd.add(B(1.2,1,2.3),0x356a2a,{x:sx*61,y:.5,z,vary:.12});
 for(const sx of[-1,1])for(let i=0;i<10;i++){const x=sx*rnd(22,56),z=rnd(15,20);hd.add(blobG(rnd(.5,.8),1,.4,i),pick([0xd83020,0xf0b020,0xe04848]),{x,y:.4,z,sy:.6,vary:.15});hd.add(blobG(.7,1,.4,i+5),0x3a6a2a,{x:x+rnd(-.6,.6),y:.25,z:z+rnd(-.5,.5),sy:.4})}
 const hdm=hd.mesh(VM({roughness:1}),true);hdm.castShadow=true;
 for(let z=GZ-14;z>LZ+44;z-=6)for(const sx of[-1,1])lamps.push([sx*9.5,z,0,1]);
 for(let a=0;a<PI*2;a+=PI/10){const x=Math.cos(a)*60,z=LZ+Math.sin(a)*60*.72;if(Math.abs(x)<10&&z>LZ)continue;lamps.push([x,z,0,1])}
 inst(lampGeo(),lamps,null,VM({roughness:.5,metalness:.3}));
 const pav=makePavilion();pav.position.set(-72,0,16);pav.rotation.y=.3;scene.add(pav);shadowAll(pav);
 // Dinh Độc Lập, xe 843 kẹt ở cổng phụ, xe 390 và đoàn xe tăng theo sau
 s.p=makePalace();scene.add(s.p);shadowAll(s.p);
 s.t390=makeTank('390',false,true);s.t390.position.set(0,0,280);scene.add(s.t390);
 s.t843=makeTank('843',true);s.t843.position.set(-31,0,136.6);s.t843.rotation.y=.12;scene.add(s.t843);
 s.fol=[[-4,312,[[-4,GZ+8],[-4,GZ-8],[-20,GZ-14],[-30,108]]],[4,340,[[3,GZ+8],[3,GZ-8],[22,GZ-16],[32,106]]],[0,372,[[0,GZ+8],[0,GZ-10],[-8,GZ-18],[-12,100]]]].map(([x,z,path],i)=>{
  const m=makeTank('',i===1,true);m.position.set(x,0,z);scene.add(m);return{m,path,k:0,dist:0,v:0}});
 // dân chúng hai bên đại lộ (người vẫy cờ, nhảy mừng)
 s.crowd=[];const cP=[],cF=[];for(let z=150;z<340;z+=1.1)for(const sx of[-1,1]){const n=Math.random()<.55?2:1;for(let k=0;k<n;k++){const p={x:sx*rnd(15.8,21.2),z:z+rnd(-.5,.5),r:sx<0?PI/2+rnd(-.5,.5):-PI/2+rnd(-.5,.5),ph:rnd(0,9),sp:rnd(5,9),j:rnd(.05,.25)};(Math.random()<.18?cF:cP).push(p)}}
 const mkC=(geo,L)=>{const im=new THREE.InstancedMesh(geo,F,L.length);L.forEach((p,i)=>im.setColorAt(i,LIN(pick([0xf4f4f0,0xe8e0d0,0x3a5aa0,0xd8c890,0xf0f0f0,0x8a9aa8,0xc84a3a,0x404040]))));im.castShadow=true;im.frustumCulled=false;scene.add(im);s.crowd.push({im,L})};
 mkC(tg('person'),cP);mkC(tg('flagger'),cF);
 // bộ binh chạy vào sân sau khi cổng đổ
 s.inf=[];const iA=new THREE.InstancedMesh(soldierGeo(false,false),VM(),22),iB=new THREE.InstancedMesh(soldierGeo(false,true),VM(),8);
 [iA,iB].forEach((im,b)=>{im.castShadow=true;im.frustumCulled=false;scene.add(im);for(let i=0;i<im.count;i++){const tx=rnd(-26,26),tz=rnd(17,22)+(b?0:rnd(0,8));
  s.inf.push({im,i,x:rnd(-6,6),z:GZ+rnd(6,22),tx,tz,d:rnd(.5,4.5)+b*.6,sp:rnd(5,7),ph:rnd(0,6),y:-50})}});
 // chim trong vườn cây bay lên khi cổng đổ
 s.birds=[];const bm=new THREE.InstancedMesh(birdGeo(),VM(),36);bm.frustumCulled=false;scene.add(bm);s.bm=bm;
 for(let i=0;i<36;i++){const sx=Math.random()<.5?-1:1;s.birds.push({p:new V3(sx*rnd(60,85),rnd(18,24),rnd(40,128)),v:new V3(sx*rnd(2,5),rnd(5,9),rnd(-6,-1)),ph:rnd(0,6),on:false})}
 s.deb=[];
 $('#hud').classList.remove('on');pad(null);
 caption('Trưa 30-4-1975, xe tăng Lữ đoàn 203 tiến về Dinh Độc Lập. Xe 843 húc vào cổng phụ bên trái và bị kẹt lại.');
 s.upd(0)},
 // dt thật -> dt cảnh (chậm lại lúc húc cổng)
 update(dt){const s=this;s.sl=s.crash<0?1:Math.min(1,.16+Math.max(0,(s.t-s.crash-.35))*.55);s.st+=dt;s.upd(dt*s.sl)},
 upd(dt){const s=this;s.t+=dt;const T=s.t390,u=T.userData,GZ=s.GZ,P=s.p.userData;u.tick(s.t);s.t843.userData.tick(s.t+1);
  if(s.t>4.2&&s.cap===0){s.cap=1;caption('Chính trị viên Vũ Đăng Toàn ra lệnh: "Lập tức đâm thẳng vào!"');sfx('gear')}
  // xe 390: tăng tốc, húc cổng, chạy vào sân rồi dừng trước bãi cỏ
  if(s.crash<0)s.v=s.t>5?Math.min(30,s.v+dt*14):18;else s.v=T.position.z>60?Math.max(7,s.v-dt*5):Math.max(0,s.v-dt*7);
  if(T.position.z>54)T.position.z-=s.v*dt;else s.v=0;s.dist+=s.v*dt;u.roll(s.dist);
  if(s.v>1&&Math.random()<.6)for(const sx of[-1.3,1.3])fx.spawn(new V3(sx,.3,T.position.z+3.2),{v:new V3(rnd(-1,1),rnd(.5,1.5),1),life:1.4,s0:.8,s1:3,c0:0xb09a80,a:.35,smoke:true});
  if(s.v>1&&Math.random()<.45)fx.spawn(new V3(.55,1.8,T.position.z+3.2),{v:new V3(rnd(-.3,.3),rnd(1,2),1),life:1.5,s0:.4,s1:1.6,c0:0x3a3a3a,a:.4,smoke:true});
  if(s.crash<0&&T.position.z-3.1<=GZ+.2){s.crash=s.t;
   s.leaves=[{g:P.gL,v:new V3(-6,8,-17),a:new V3(-3.4,1.2,.7)},{g:P.gR,v:new V3(6,8,-17),a:new V3(-3.4,-1.2,-.7)}];
   const bg=new THREE.BoxGeometry(.08,2.4,.08),bmat=mat(0x23262a,{metalness:.5,roughness:.5});
   for(let i=0;i<14;i++){const m=new THREE.Mesh(bg,bmat);m.position.set(rnd(-5,5),rnd(1,2.6),GZ);m.castShadow=true;scene.add(m);s.deb.push({g:m,v:new V3(rnd(-7,7),rnd(4,11),rnd(-18,-6)),a:new V3(rnd(-9,9),rnd(-9,9),rnd(-9,9))})}
   for(let i=0;i<70;i++)fx.spawn(new V3(rnd(-3,3),rnd(1,2.6),GZ),{v:new V3(rnd(-9,9),rnd(2,12),rnd(-16,-2)),life:rnd(.5,1.1),s0:.35,s1:.1,c0:0xfff0b0,c1:0xff8020,add:true,g:22,drag:.6});
   for(let i=0;i<4;i++)dust(new V3(rnd(-6,6),1,GZ+rnd(-2,2)),2.8,0xa08a68);
   fx.flash(new V3(0,3,GZ),5,60,.5,0xffe0b0);fx.ring(new V3(0,.3,GZ),26,1.2,0xe8d0a0);shake(1.2,1.1);
   music(null);sfx('crash');setTimeout(()=>sfx('clang',.9),700);setTimeout(()=>sfx('clang',.7),1150);
   s.birds.forEach(b=>b.on=true);
   caption('10 giờ 45 phút: xe tăng 390 húc đổ cổng chính Dinh Độc Lập, mở đường cho bộ đội tiến vào.')}
  for(const l of s.leaves.concat(s.deb)){if(l.v){l.v.y-=22*dt;l.g.position.addScaledVector(l.v,dt);l.g.rotation.x+=l.a.x*dt;l.g.rotation.y+=l.a.y*dt;l.g.rotation.z+=l.a.z*dt;
   if(l.g.position.y<=.12&&l.v.y<0){l.g.position.y=.12;if(l.a.y!==undefined&&s.leaves.includes(l)){l.g.rotation.x=-PI/2;l.g.rotation.z=0;dust(l.g.position.clone(),1.6,0xa08a68);sfx('clang',.6)}else{l.g.rotation.z=PI/2}l.v=null}}}
  const c=s.crash<0?-1:s.t-s.crash;
  if(c>=2.6&&s.mus===0){s.mus=1;music('st3');sfx('cheer',.8)}
  if(c>=4&&s.cap===1){s.cap=2;caption('Bộ đội theo sau xe tăng tràn vào sân Dinh. Đại đội trưởng Bùi Quang Thận cầm cờ chạy vào trong Dinh.')}
  // đoàn xe tăng theo sau
  for(const f of s.fol){const m=f.m;let v;if(s.crash<0)v=s.v;else{const tgt=f.path[f.k];if(!tgt){v=0}else{v=Math.min(16,f.v+dt*8,3+Math.hypot(tgt[0]-m.position.x,tgt[1]-m.position.z)*1.2);const dx=tgt[0]-m.position.x,dz=tgt[1]-m.position.z,L=Math.hypot(dx,dz);
     if(m.position.z>GZ+12&&c<1.2)v=Math.max(0,f.v-dt*18);
     if(L<3){f.k++}else{const yaw=Math.atan2(-dx,-dz);let dy=yaw-m.rotation.y;dy=Math.atan2(Math.sin(dy),Math.cos(dy));m.rotation.y+=dy*Math.min(1,dt*3);m.position.x-=Math.sin(m.rotation.y)*v*dt;m.position.z-=Math.cos(m.rotation.y)*v*dt}}}
   if(s.crash<0)m.position.z-=v*dt;f.v=v;f.dist+=v*dt;m.userData.roll(f.dist);m.userData.tick(s.t+f.k);
   if(v>1&&Math.random()<.35)fx.spawn(m.position.clone().add(new V3(rnd(-1.3,1.3),.3,0)),{v:new V3(rnd(-1,1),rnd(.5,1.5),0),life:1.2,s0:.8,s1:3,c0:0xb09a80,a:.3,smoke:true})}
  // dân chúng nhảy mừng, vẫy cờ (mạnh hơn sau khi cổng đổ)
  const ex=s.crash<0?.5:1.3,O=END._o||(END._o=new THREE.Object3D());
  for(const cr of s.crowd){cr.L.forEach((p,i)=>{const b=Math.abs(Math.sin(s.t*p.sp+p.ph))*p.j*ex;O.position.set(p.x,b,p.z);O.rotation.set(0,p.r+Math.sin(s.t*2+p.ph)*.25,Math.sin(s.t*p.sp*.5+p.ph)*.06*ex);O.scale.setScalar(1);O.updateMatrix();cr.im.setMatrixAt(i,O.matrix)});cr.im.instanceMatrix.needsUpdate=true}
  // bộ binh
  let ims=new Set();for(const q of s.inf){ims.add(q.im);if(c<q.d){q.y=-50}else{const dx=q.tx-q.x,dz=q.tz-q.z,L=Math.hypot(dx,dz);let run=0;if(L>.4){const k=Math.min(1,q.sp*dt/L);q.x+=dx*k;q.z+=dz*k;run=1}q.y=0;
    const r=Math.atan2(dx,dz)+PI;O.position.set(q.x,run?Math.abs(Math.sin(s.t*11+q.ph))*.18:0,q.z);O.rotation.set(run?.25:0,run?r:PI+Math.sin(s.t+q.ph)*.4,0);O.scale.setScalar(1.05);O.updateMatrix();q.im.setMatrixAt(q.i,O.matrix);continue}
   O.position.set(0,-50,0);O.updateMatrix();q.im.setMatrixAt(q.i,O.matrix)}ims.forEach(im=>im.instanceMatrix.needsUpdate=true);
  // chim
  s.birds.forEach((b,i)=>{if(b.on){b.p.addScaledVector(b.v,dt);b.v.y+=dt*.6}O.position.copy(b.on?b.p:new V3(0,-80,0));O.rotation.set(0,Math.atan2(b.v.x,b.v.z),0);O.scale.set(1,1+Math.sin(s.t*14+b.ph)*.8,1);O.updateMatrix();s.bm.setMatrixAt(i,O.matrix)});s.bm.instanceMatrix.needsUpdate=true;
  // máy quay
  if(s.crash<0){if(s.t<4.6){cam.position.set(T.position.x+9,2.4,T.position.z+5);cam.lookAt(T.position.x,1.6,T.position.z-8)}else{cam.position.set(9,1.8,GZ-11);cam.lookAt(0,2.2,T.position.z-2)}}
  else if(c<2.4){const k=c/2.4;cam.position.set(9-2*k,1.8+.6*k,GZ-11-2*k);cam.lookAt(0,2,T.position.z-2)}
  else if(c<8){const k=Math.min(1,(c-2.4)/2);cam.position.set(T.position.x+7+3*k,4+3*k,T.position.z+12+6*k);cam.lookAt(0,9,T.position.z-60)}
  else if(c<14){const k=(c-8)/6,e=k*k*(3-2*k);cam.position.set(70-25*e,26-8*e,150-40*e);cam.lookAt(0,8,60-20*e)}
  else if(c<19){const k=Math.min(1,(c-14)/5),e=k*k*(3-2*k);cam.position.set(45*(1-e)+20*e,18+18*e,110*(1-e)+56*e);cam.lookAt(0,8+23*e,40*(1-e))}
  else{const a=(c-19)*.08;cam.position.set(Math.sin(a)*58+0,36+Math.sin(c*.2)*2,Math.cos(a)*58);cam.lookAt(0,30.5,0)}
  sunFollow(cam.position.x*.5,0,cam.position.z*.5+20);
  // hạ cờ cũ, kéo cờ Giải phóng
  P.flagOld.userData.wave(s.t);if(P.flagNew.visible)P.flagNew.userData.wave(s.t);
  if(c>=15&&s.ph===0){s.ph=1;caption('Lá cờ của chính quyền Sài Gòn trên nóc Dinh bị hạ xuống.');music(null)}
  if(s.ph===1){P.flagOld.position.y=Math.max(26.4,P.flagOld.position.y-dt*2.4);if(P.flagOld.position.y<=26.4){s.ph=2;s.ft=0;P.flagOld.visible=false;P.flagNew.visible=true;P.flagNew.position.y=26.4;sfx('roll',3.9)}}
  if(s.ph===2){P.flagNew.position.y=Math.min(33.3,P.flagNew.position.y+dt*1.7);if(P.flagNew.position.y>=33.3){s.ph=3;s.ft=0;
    sfx('fanfare');sfx('cheer',1.3);setTimeout(()=>music('endB'),2400);
    for(let i=0;i<5;i++)setTimeout(()=>{if(stage===END)sfx('cheer',.9)},1500+i*2600);
    caption('11 giờ 30 phút ngày 30-4-1975: Bùi Quang Thận cắm lá cờ Giải phóng trên nóc Dinh Độc Lập. Chiến dịch Hồ Chí Minh toàn thắng!');
    for(let i=0;i<60;i++)fx.spawn(new V3(rnd(-3,3),33+rnd(-1,2),rnd(-3,3)),{v:new V3(rnd(-4,4),rnd(1,5),rnd(-4,4)),life:rnd(1.4,2.4),s0:.5,s1:.2,c0:0xffe070,c1:0xff4020,add:true,g:2,drag:.8})}}
  if(s.ph===3){s.ft+=dt;if(s.ft>2&&Math.random()<.3)fx.spawn(new V3(rnd(-30,30),rnd(36,44),rnd(-20,30)),{v:new V3(rnd(-1,1),-rnd(1,2),rnd(-1,1)),life:3,s0:.35,c0:0xe8202a,a:.9,g:.3,drag:.2,rs:3});
   if(s.ft>3.5&&!s.title){s.title=1;caption('');endTitle(true)}
   if(s.ft>10&&!s.done){s.done=true;endTitle(false);finalCard()}}}
};
function endTitle(on){let e=$('#endTitle');if(!e){e=document.createElement('div');e.id='endTitle';e.innerHTML='<div class="d">30 · 4 · 1975</div><div class="l">GIẢI PHÓNG HOÀN TOÀN MIỀN NAM<br>THỐNG NHẤT ĐẤT NƯỚC</div>';document.body.appendChild(e)}e.classList.toggle('on',!!on)}
