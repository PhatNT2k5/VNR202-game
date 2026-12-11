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
/* ---- Bộ đội có khớp xương: hông, thân, đầu, cánh tay, cẳng tay, đùi, cẳng chân. Mỗi bộ phận là một InstancedMesh,
   ma trận tính theo chuỗi khớp mỗi khung hình nên chạy có vung tay, co gối, nghiêng người, nhún theo bước.
   Quân phục xanh, mũ cối, áo đạn trước ngực, ba lô con cóc, dép cao su, súng AK; vài người cầm cờ Giải phóng. ---- */
function troopGeos(){const UN=0x4e5e36,UN2=0x58683e,SK=0xc4946a,HL=0x6c7646,DK=0x24241f,WD=0x6e4626,BT=0x1e1e1a,mb=f=>{const m=new MB();f(m);return m.geo()};
 return{
  hip:mb(m=>{m.add(B(.3,.18,.2),UN,{y:-.04});m.add(B(.32,.06,.22),0x3a3626,{y:.05});m.add(B(.07,.06,.03),0xb8a050,{y:.05,z:-.115})}),
  tor:mb(m=>{m.add(C(.155,.15,.5,8),UN2,{y:.27,sz:.7});m.add(B(.34,.1,.17),UN2,{y:.49});
   m.add(B(.28,.2,.06),0x46522f,{y:.22,z:-.11});for(const x of[-.085,0,.085])m.add(B(.07,.11,.04),0x3a4428,{x,y:.19,z:-.145});
   m.add(B(.3,.3,.14),0x5e6844,{y:.3,z:.17});m.add(B(.26,.08,.12),0x535c3a,{y:.47,z:.18});m.add(C(.045,.045,.32,6).rotateZ(PI/2),0x47552f,{y:.13,z:.2});
   m.add(B(.04,.36,.02),0x3a4428,{x:-.08,y:.32,z:-.12,rz:.35})}),
  head:mb(m=>{m.add(C(.05,.055,.1,6),SK,{y:.04});m.add(S(.105,10,8),SK,{y:.16,sz:1.05});m.add(B(.09,.02,.02),0x3a2a20,{y:.17,z:-.1});
   m.add(new THREE.SphereGeometry(.165,12,6,0,PI*2,0,PI/2),HL,{y:.19,sy:.78});m.add(C(.225,.235,.022,14),HL,{y:.19});m.add(S(.026,6,4),0xd8261c,{y:.25,z:-.145,sz:.4})}),
  ua:mb(m=>{m.add(S(.062,8,6),UN2);m.add(C(.056,.047,.3,7),UN2,{y:-.15})}),
  fa:mb(m=>{m.add(C(.048,.04,.24,7),UN2,{y:-.12});m.add(S(.046,8,6),SK,{y:-.27,sx:.85})}),
  th:mb(m=>{m.add(C(.088,.066,.45,7),UN,{y:-.22})}),
  sh:mb(m=>{m.add(C(.064,.05,.38,7),UN,{y:-.19});m.add(C(.042,.045,.07,6),SK,{y:-.41});m.add(B(.1,.025,.25),BT,{y:-.455,z:-.05});m.add(B(.11,.02,.025),BT,{y:-.43,z:-.11});m.add(B(.11,.05,.02),BT,{y:-.43,z:.03})}),
  // AK: báng gỗ phía sau (+z), nòng hướng -z, gốc toạ độ ở tay cầm
  gun:mb(m=>{m.add(B(.05,.11,.26),WD,{y:-.03,z:.3});m.add(B(.055,.09,.3),DK,{z:-.02});m.add(B(.045,.2,.07),DK,{y:-.12,z:-.1,rx:.35});m.add(B(.04,.1,.05),WD,{y:-.07,z:.1,rx:-.3});
   m.add(B(.06,.06,.17),WD,{y:.005,z:-.25});m.add(C(.013,.013,.3,6).rotateX(PI/2),DK,{z:-.45});m.add(C(.01,.01,.2,5).rotateX(PI/2),DK,{y:.035,z:-.36})}),
  pole:mb(m=>{m.add(C(.017,.017,1.7,6),0x7a6040,{y:.62});m.add(S(.03,6,4),0xc8a040,{y:1.48})}),
  // cờ Mặt trận Dân tộc Giải phóng: nửa trên đỏ, nửa dưới xanh, sao vàng giữa; gốc ở cán, lá cờ kéo về -z
  cloth:mb(m=>{const W=.7,H=.46,n=6;for(let i=0;i<n;i++){const z=-(i+.5)*W/n,x=Math.sin(i*1.1)*.035;m.add(B(.015,H/2,W/n+.005),0xd8261c,{x,y:H/4,z,vary:.03});m.add(B(.015,H/2,W/n+.005),0x1a72c8,{x,y:-H/4,z,vary:.03})}
   for(const sx of[-1,1])m.add(new THREE.CircleGeometry(.09,5).rotateY(sx*PI/2),0xf6d020,{x:sx*.012+Math.sin(2.2)*.035,z:-W/2,rx:0})})}}
const TROOP_PARTS=['hip','tor','head','ua','ua','fa','fa','th','th','sh','sh','gun','pole','cloth'];
function makeTroops(n,nFlag){const GE=troopGeos(),mt=VM({roughness:.9}),ims={};
 for(const k of['hip','tor','head','ua','fa','th','sh','gun','pole','cloth']){const cnt=k==='ua'||k==='fa'||k==='th'||k==='sh'?n*2:k==='pole'||k==='cloth'?nFlag:k==='gun'?n-nFlag:n;
  const im=new THREE.InstancedMesh(GE[k],k==='cloth'?VM({roughness:.95,side:THREE.DoubleSide}):mt,cnt);im.castShadow=true;im.frustumCulled=false;scene.add(im);ims[k]=im;
  const H=new THREE.Object3D();H.position.set(0,-60,0);H.updateMatrix();for(let i=0;i<cnt;i++)im.setMatrixAt(i,H.matrix)}
 // sắc độ quân phục hơi khác nhau giữa từng người (vải bạc màu, lấm bụi)
 const L=[];for(let i=0;i<n;i++){const f=rnd(.82,1.08),dusty=rnd(0,.25),c=new THREE.Color(f,f*(1-dusty*.15),f*(1-dusty*.35));
  ['hip','tor','ua','fa','th','sh'].forEach(k=>{const im=ims[k];if(k==='ua'||k==='fa'||k==='th'||k==='sh'){im.setColorAt(i*2,c);im.setColorAt(i*2+1,c)}else im.setColorAt(i,c)});
  ims.head.setColorAt(i,new THREE.Color(rnd(.9,1.08),rnd(.9,1.05),rnd(.88,1)));
  const flag=i<nFlag,W1=new THREE.Color(1,1,1);if(!flag)ims.gun.setColorAt(i-nFlag,W1);else{ims.pole.setColorAt(i,W1);ims.cloth.setColorAt(i,W1)}
  L.push({i,flag,gi:i-nFlag,mode:flag?2:(Math.random()<.5?0:1),sc:rnd(.95,1.06),x:0,z:0,v:0,yaw:PI,ph:rnd(0,6.3),ph2:rnd(0,6.3),k:0,path:null,run:0,ta:0,on:false,y:0,jump:rnd(0,1)<.55})}
 return{ims,L,n,nFlag}}
const _tm=[...Array(15)].map(()=>new THREE.Matrix4()),_tT=new THREE.Matrix4(),_tE=new THREE.Euler(),_tQ=new THREE.Quaternion(),_tP=new V3(),_tS=new V3(1,1,1),_tI=new THREE.Matrix4();
function tj(out,par,x,y,z,rx,ry,rz,ord){_tE.set(rx,ry,rz,ord||'YXZ');_tQ.setFromEuler(_tE);_tP.set(x,y,z);_tT.compose(_tP,_tQ,_tS);return out.multiplyMatrices(par,_tT)}
/* tư thế: trộn giữa chạy (k=1) và mừng chiến thắng (k=0) */
function troopPose(q,t){const w=q.run,ph=q.ph,s=Math.sin(ph),c=Math.cos(ph),ch=t*(q.jump?5.2:3.4)+q.ph2,cs=Math.sin(ch);
 const P={};
 // chân: đùi vung trước sau, gối gập mạnh lúc nhấc chân về trước
 const knee=a=>-(.18+1.25*Math.pow(Math.max(0,Math.cos(a+.35)),1.6));
 P.tL=lerp(0,.12+.78*s,w);P.tR=lerp(0,.12-.78*s,w);P.kL=lerp(-.05,knee(ph),w);P.kR=lerp(-.05,knee(ph+PI),w);
 const hop=q.jump?Math.max(0,Math.sin(ch))*.32:0;
 if(w<1&&hop>0){const bend=(1-Math.max(0,Math.sin(ch)))*.5*(1-w);P.tL+=bend;P.tR+=bend;P.kL-=bend*2;P.kR-=bend*2}
 P.bob=lerp(hop,.075*Math.abs(Math.sin(ph))-.03,w);P.lean=lerp(-.04+(q.jump?.0:Math.sin(ch*.5)*.05),-.3,w);P.tw=lerp(0,.16*s,w);P.sway=lerp(Math.sin(t*1.3+q.ph2)*.04,.05*c,w);
 P.hd=lerp(-.25,.22,w);P.look=lerp(Math.sin(t*.7+q.ph2)*.35,0,w);
 // tay
 if(q.mode===0){// ôm súng chéo ngực khi chạy, giơ súng ngang đầu khi mừng
  const g=.06*Math.sin(ph*2)*w;
  P.aL=[lerp(2.75+cs*.15,.95+g,w),lerp(-.25,.35,w)];P.eL=lerp(.25,1.35,w);
  P.aR=[lerp(2.75+cs*.15,.35+g,w),lerp(.25,-.15,w)];P.eR=lerp(.25,1.55,w);
  P.gun=[lerp(0,.04,w),lerp(1.22+cs*.06,.26,w),lerp(-.12,-.24,w),lerp(0,1.0,w),lerp(PI/2,0,w),lerp(0,-.85,w)]}
 else{// tay phải xách súng, tay trái vung; khi mừng giơ súng lên trời, tay trái vẫy
  P.aL=[lerp(2.6+cs*.25,-.85*s+.25,w),lerp(-.35+cs*.15,-.08,w)];P.eL=lerp(.35+cs*.3,1.45+.2*c,w);
  P.aR=q.mode===2?[lerp(2.95+cs*.1,2.35+.08*s,w),lerp(.12,.15,w)]:[lerp(2.9+cs*.12,.55*s+.55,w),lerp(.15,-.05,w)];P.eR=q.mode===2?lerp(.15,.3,w):lerp(.15,1.25,w)}
 return P}
function troopDraw(T,q,t){const P=troopPose(q,t),M=_tm,ims=T.ims,i=q.i,sc=q.sc;
 tj(M[0],_tI,q.x,q.y+P.bob,q.z,0,q.yaw,0);if(sc!==1)M[0].scale(_tP.set(sc,sc,sc));
 tj(M[1],M[0],0,.92,0,0,P.tw,P.sway);tj(M[2],M[1],0,.07,0,P.lean,-P.tw*1.7,-P.sway*.6);tj(M[3],M[2],0,.55,0,P.hd+(-P.lean*.6),P.look,0);
 tj(M[4],M[2],-.215,.48,0,P.aL[0],0,P.aL[1]);tj(M[5],M[4],0,-.3,0,P.eL,0,0);
 tj(M[6],M[2],.215,.48,0,P.aR[0],0,P.aR[1]);tj(M[7],M[6],0,-.3,0,P.eR,0,0);
 tj(M[8],M[1],-.1,0,0,P.tL,0,-.03);tj(M[9],M[8],0,-.45,0,P.kL,0,0);tj(M[10],M[1],.1,0,0,P.tR,0,.03);tj(M[11],M[10],0,-.45,0,P.kR,0,0);
 ims.hip.setMatrixAt(i,M[1]);ims.tor.setMatrixAt(i,M[2]);ims.head.setMatrixAt(i,M[3]);
 ims.ua.setMatrixAt(i*2,M[4]);ims.fa.setMatrixAt(i*2,M[5]);ims.ua.setMatrixAt(i*2+1,M[6]);ims.fa.setMatrixAt(i*2+1,M[7]);
 ims.th.setMatrixAt(i*2,M[8]);ims.sh.setMatrixAt(i*2,M[9]);ims.th.setMatrixAt(i*2+1,M[10]);ims.sh.setMatrixAt(i*2+1,M[11]);
 if(q.mode===0){const g=P.gun;tj(M[12],M[2],g[0],g[1],g[2],g[3],g[4],g[5],'ZXY');ims.gun.setMatrixAt(q.gi,M[12])}
 else if(q.mode===1){tj(M[12],M[7],0,-.27,0,-PI/2,0,0);ims.gun.setMatrixAt(q.gi,M[12])}
 else{tj(M[12],M[7],0,-.27,0,0,0,PI);ims.pole.setMatrixAt(i,M[12]);const wv=Math.sin(t*7+q.ph2)*.35+Math.sin(t*11.3+q.ph)*.12;tj(M[13],M[12],0,1.22,0,0,wv+(q.run>.5?0:Math.sin(t*2.4+q.ph)*.6),0);ims.cloth.setMatrixAt(i,M[13])}}
function troopHide(T,q){const H=_tm[14];H.makeTranslation(0,-60,0);const ims=T.ims,i=q.i;
 ['hip','tor','head'].forEach(k=>ims[k].setMatrixAt(i,H));['ua','fa','th','sh'].forEach(k=>{ims[k].setMatrixAt(i*2,H);ims[k].setMatrixAt(i*2+1,H)});
 if(q.flag){ims.pole.setMatrixAt(i,H);ims.cloth.setMatrixAt(i,H)}else ims.gun.setMatrixAt(q.gi,H)}
/* di chuyển: tăng tốc, đi theo các điểm mốc, tránh xe tăng, giảm tốc rồi dừng lại mừng */
function troopStep(T,q,dt,t,obst){if(!q.path)return;const tg=q.path[Math.min(q.k,q.path.length-1)],dx=tg[0]-q.x,dz=tg[1]-q.z,L=Math.hypot(dx,dz),last=q.k>=q.path.length-1;
 const want=last?Math.min(q.sp,L*1.4):q.sp;q.v+=(want-q.v)*Math.min(1,dt*(want>q.v?2.2:4));
 if(!last&&L<2.5)q.k++;
 if(L>.15&&q.v>.2){const yw=Math.atan2(-dx,-dz);let d=yw-q.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));q.yaw+=d*Math.min(1,dt*6);q.x-=Math.sin(q.yaw)*q.v*dt;q.z-=Math.cos(q.yaw)*q.v*dt}
 else{q.ta+=dt;let d=q.fy-q.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));q.yaw+=d*Math.min(1,dt*2.5)}
 for(const o of obst){const ox=q.x-o.x,oz=q.z-o.z,r=Math.hypot(ox,oz);if(r<o.r&&r>1e-3){q.x=o.x+ox/r*o.r;q.z=o.z+oz/r*o.r}}
 q.ph+=q.v*dt/2.3*PI*2;q.run=clamp(q.v/4,0,1)}

const END={fxN:900,init(){const s=this;Object.assign(s,{t:0,st:0,crash:-1,v:18,cap:0,leaves:[],ph:0,done:false,dist:0,ft:0,sl:1,mus:0,cheer:0,title:0,cc:null});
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
 s.tr=makeTroops(36,5);
 s.tr.L.forEach((q,j)=>{const x0=rnd(-5,5),flagLead=j===0;q.x=x0;q.z=GZ+rnd(5,28);q.yaw=0;q.sp=flagLead?7.2:rnd(5.4,7);q.d=flagLead?1.2:rnd(.5,3.2)+(q.z-GZ)*.04;
  const tx=flagLead?0:rnd(-27,27),tz=flagLead?14:q.flag?rnd(16,26):rnd(22,98);q.path=[[x0*.5,GZ-3],[lerp(x0,tx,.45)+rnd(-3,3),lerp(GZ,tz,.5)],[tx,tz]];q.fy=Math.atan2(tx,tz)});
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
  // bộ binh: chạy có khớp, tránh xe tăng, tới nơi thì giơ súng, vẫy cờ mừng
  {const tr=s.tr,ob=[{x:T.position.x,z:T.position.z+1.5,r:2.6},{x:T.position.x,z:T.position.z-1.6,r:2.6},{x:s.t843.position.x,z:s.t843.position.z,r:3.4}];for(const f of s.fol)ob.push({x:f.m.position.x,z:f.m.position.z,r:3.4});
   for(const q of tr.L){if(c<q.d){troopHide(tr,q);continue}troopStep(tr,q,dt,s.t,ob);troopDraw(tr,q,s.t)}
   for(const k in tr.ims)tr.ims[k].instanceMatrix.needsUpdate=true}
  // chim
  s.birds.forEach((b,i)=>{if(b.on){b.p.addScaledVector(b.v,dt);b.v.y+=dt*.6}O.position.copy(b.on?b.p:new V3(0,-80,0));O.rotation.set(0,Math.atan2(b.v.x,b.v.z),0);O.scale.set(1,1+Math.sin(s.t*14+b.ph)*.8,1);O.updateMatrix();s.bm.setMatrixAt(i,O.matrix)});s.bm.instanceMatrix.needsUpdate=true;
  // máy quay
  if(s.crash<0){if(s.t<4.6){cam.position.set(T.position.x+9,2.4,T.position.z+5);cam.lookAt(T.position.x,1.6,T.position.z-8)}else{cam.position.set(9,1.8,GZ-11);cam.lookAt(0,2.2,T.position.z-2)}}
  else if(c<2.4){const k=c/2.4;cam.position.set(9-2*k,1.8+.6*k,GZ-11-2*k);cam.lookAt(0,2,T.position.z-2)}
  else if(c<4.6){const k=Math.min(1,(c-2.4)/2);cam.position.set(T.position.x+7+3*k,4+3*k,T.position.z+12+6*k);cam.lookAt(0,9,T.position.z-60)}
  else if(c<9.6){// máy quay thấp trong sân nhìn ra cổng: bộ đội ùa qua cổng, chạy ào qua hai bên máy quay
   const k=(c-4.6)/5,e=k*k*(3-2*k);cam.position.set(4.5-1.5*e,2.3+.4*e,GZ-34-16*e);cam.lookAt(-.5,1.5-.3*e,GZ-2-22*e)}
  else if(c<14){const k=(c-9.6)/4.4,e=k*k*(3-2*k);cam.position.set(70-25*e,26-8*e,150-40*e);cam.lookAt(0,8,60-20*e)}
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
