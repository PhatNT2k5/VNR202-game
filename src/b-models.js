
/* ================= MODEL TỰ DỰNG THEO TƯ LIỆU (nguồn ghi ở thẻ Tư liệu và tu-lieu-model.md) ================= */
const camoCol=(x,z,s)=>{const n=fbm(x*(s||.16)+7,z*(s||.16)+3,3);return n<.44?0x3b4a2c:n<.6?0x5f6b40:0x9c8a62};
const VMF=()=>VM({flatShading:true,roughness:.95});

/* Xe ZIL-157: dài 6,93 m, rộng 2,32 m, cao 2,74 m, 6x6, mũi dài lưới tản nhiệt kiểu "cá sấu", chắn bùn trước tròn lớn,
   hai cầu sau sát nhau, thùng gỗ phủ bạt. Xe Trường Sơn phủ cành lá ngụy trang, đi đêm dùng "đèn gầm". Đầu xe hướng -z */
function wheelGeo(r,w,hub){const m=new MB();m.add(C(r,r,w,20).rotateZ(PI/2),0x1c1c1a,{vary:.03});
 for(const s of[-1,1])m.add(new THREE.TorusGeometry(r-.05,.07,6,20).rotateY(PI/2),0x171715,{x:s*(w/2-.03),vary:.02});
 m.add(C(r*.55,r*.55,w+.04,14).rotateZ(PI/2),hub);m.add(C(r*.2,r*.26,w+.14,8).rotateZ(PI/2),0x2a2a26);
 for(let k=0;k<16;k++){const a=k/16*PI*2;m.add(B(w*.92,.06,.13),0x121210,{y:Math.cos(a)*r,z:Math.sin(a)*r,rx:a,vary:0})}
 return m.geo()}
function makeZil(){const g=new THREE.Group(),OL=0x56613c,DK=0x1d1d1b,CH=0x2b2b27,WD=0x6d6544;
 const b=new MB();
 b.add(B(.95,.24,6.3),CH,{y:.82,z:.2});b.add(B(2.3,.2,.22),OL,{y:.8,z:-3.42});
 b.add(ext([[-.58,0],[.58,0],[.58,.6],[.5,.78],[.3,.86],[-.3,.86],[-.5,.78],[-.58,.6]],1.75),OL,{y:1.04,z:-2.38});
 b.add(B(1.1,.82,.06),DK,{y:1.45,z:-3.27});for(let i=-4;i<=4;i++)b.add(B(.05,.76,.07),OL,{x:i*.118,y:1.45,z:-3.31});
 const FEN=[[3.34,.9],[3.26,1.25],[3.0,1.5],[2.5,1.62],[1.9,1.62],[1.45,1.45],[1.3,1.15],[1.3,.95],[1.5,.95],[1.62,1.22],[1.95,1.4],[2.45,1.42],[2.85,1.3],[3.05,1.1],[3.1,.9]];
 for(const s of[-1,1]){b.add(side(FEN,.5),OL,{x:s*.98});b.add(C(.15,.13,.24,10).rotateX(PI/2),OL,{x:s*.98,y:1.72,z:-2.95});b.add(B(.45,.06,.5),CH,{x:s*.98,y:.98,z:-1.32});
  b.add(B(.5,.06,1.9),OL,{x:s*1.0,y:1.16,z:1.56});b.add(B(.12,.08,.04),0x8a1a1a,{x:s*.95,y:1.05,z:3.43,vary:0})}
 b.add(C(.25,.25,.7,12).rotateX(PI/2),OL,{x:-1.08,y:1.0,z:-.55});
 b.add(ext([[-1.02,0],[1.02,0],[1.02,1.0],[.94,1.2],[.72,1.3],[-.72,1.3],[-.94,1.2],[-1.02,1.0]],1.5),OL,{y:1.32,z:-.85});
 b.add(B(2.3,.14,3.3),CH,{y:1.28,z:1.72});
 for(const s of[-1,1]){for(let k=0;k<3;k++)b.add(B(.07,.16,3.3),WD,{x:s*1.12,y:1.44+k*.19,z:1.72,vary:.15});for(const z of[.2,1.2,2.2,3.3])b.add(B(.08,.62,.09),OL,{x:s*1.15,y:1.62,z})}
 for(let k=0;k<3;k++){b.add(B(2.3,.16,.07),WD,{y:1.44+k*.19,z:.1,vary:.15});b.add(B(2.3,.16,.07),WD,{y:1.44+k*.19,z:3.34,vary:.15})}
 for(const c of[[-.5,1.62,2.6],[.45,1.62,2.7],[0,1.62,1.8],[-.45,2.1,2.5]])b.add(B(.8,.62,.7),0x8a7448,{x:c[0],y:c[1],z:c[2],ry:rnd(-.2,.2),vary:.12});
 b.add(C(.35,.35,.9,10).rotateZ(PI/2),0xb8ab86,{x:.45,y:2.1,z:2.8});
 g.add(b.mesh());
 const gb=new MB();for(const s of[-1,1]){gb.add(B(.86,.5,.04),0x2a3a44,{x:s*.47,y:2.2,z:-1.61,vary:0});gb.add(B(.04,.42,.65),0x2a3a44,{x:s*1.03,y:2.2,z:-1.05,vary:0})}
 g.add(gb.mesh(VM({roughness:.15,metalness:.6}),true));
 const tb=new MB();tb.add(new THREE.CylinderGeometry(1.18,1.18,3.35,18,1,true,-PI/2,PI).rotateX(-PI/2),0x6b6a46,{y:1.92,z:1.72,sy:.72,vary:.1});
 for(const s of[-1,1])tb.add(B(.04,.42,3.35),0x6b6a46,{x:s*1.17,y:1.72,z:1.72,vary:.1});
 for(const z of[.2,1.2,2.2,3.3])tb.add(new THREE.TorusGeometry(1.2,.035,4,14,PI),0x3e4628,{y:1.92,z,sy:.72});
 g.add(tb.mesh(VM({side:THREE.DoubleSide,roughness:1})));
 const fb=new MB(),LP=[[-.7,2.75,-.9],[.5,2.8,-.7],[0,2.86,-1.1],[-.4,2.72,-.4],[.75,2.7,-.3],[-.8,2.78,.6],[.3,2.82,.9],[-.2,2.86,1.6],[.7,2.76,2.0],[-.6,2.8,2.4],[.1,2.78,2.9],[.9,2.6,1.3],[-1.0,2.5,1.8],[.25,2.05,-2.6],[-.35,2.0,-2.25],[.5,1.95,-2.0],[-1.1,2.2,-.2],[1.1,2.2,.3]];
 LP.forEach((p,i)=>fb.add(blobG(rnd(.32,.5),1,.45,i),pick([0x2d4a1e,0x3a5c26,0x24401a,0x4a6a2c]),{x:p[0],y:p[1],z:p[2],sy:.6,sx:rnd(1,1.5),vary:.18}));
 for(let i=0;i<6;i++)fb.add(C(.025,.04,1.6,4),0x4a3a26,{x:rnd(-.9,.9),y:2.7,z:rnd(-1,3),rz:rnd(-1.2,1.2),rx:rnd(-.4,.4)});
 g.add(fb.mesh(VMF()));
 const lamp=new THREE.MeshBasicMaterial({color:0x9a8a5a});for(const s of[-1,1])mk(new THREE.CircleGeometry(.12,10),lamp,g,s*.98,1.72,-3.08).rotation.y=PI;
 const sp=new THREE.SpotLight(0xffe0a0,2.2,30,.7,.6,1);sp.position.set(0,.7,-3.3);sp.target.position.set(0,0,-12);g.add(sp,sp.target);
 const wg=wheelGeo(.55,.36,0x5a6342),wheels=[];
 for(const z of[-2.4,1.0,2.12])for(const s of[-1,1]){const w=mk(wg,VM({roughness:.9}),g,s*1.0,.55,z);w.castShadow=true;wheels.push(w)}
 const sh=mk(new THREE.SphereGeometry(4.3,28,14,0,PI*2,0,PI/2),new THREE.MeshBasicMaterial({color:0x60ff90,transparent:true,opacity:.18,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),g,0,0,0);sh.scale.set(.75,.8,1.1);sh.visible=false;
 shadowAll(g);sh.castShadow=false;
 contactShade(g,4.8,9);
 const tail=new THREE.MeshBasicMaterial({color:0xff4823});
 for(const side of [-1,1]){
  const x=side*.96;
  mk(B(.32,.18,.09),mat(0x231e1b),g,x,1.12,3.37);
  mk(B(.23,.105,.04),tail,g,x,1.12,3.43);
  const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:TX.soft,color:0xff3819,opacity:.58,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
  glow.position.set(x,1.12,3.49);glow.scale.set(.76,.55,1);g.add(glow);
  mk(B(.09,.62,.045),mat(0x35352a),g,side*.76,1.62,3.405);
 }
 g.userData={wheels,shield:sh};return g}

/* Máy bay cường kích F-4 (dùng làm máy bay Mỹ ném bom chặng 1, hộ tống chặng 2): dài ~19 m, sải 11,7 m, cánh mút vểnh, đuôi ngang chúc xuống, ngụy trang Đông Nam Á */
function makeJet(){const b=new MB(),cf=(x,y,z)=>y<-.12?0xbcbdb4:camoCol(x,z,.35);
 b.add(lathe([[0,-9.6],[.5,-9.4],[.75,-8],[.95,-4],[1,0],[.9,3],[.75,5.5],[.52,7.5],[.28,8.8],[0,9.7]],14).rotateX(-PI/2),0,{sx:1.15,sy:.9,cf});
 b.add(S(.6,12,8),0x26343c,{y:.72,z:-4.6,sx:.75,sy:.65,sz:2.6,vary:0});
 for(const s of[-1,1]){b.add(B(.55,.8,3.2),0,{x:s*1.05,y:.05,z:-1.5,cf});
  b.add(ext([[s*1,-2],[s*4.6,1.4],[s*5.9,2.6],[s*5.9,3.7],[s*1,4.3]],.22).rotateX(PI/2),0,{y:-.15,cf});
  b.add(ext([[s*5.8,2.6],[s*6.6,3.3],[s*6.6,3.9],[s*5.8,3.7]],.18).rotateX(PI/2),0,{y:.15,cf});
  b.add(ext([[s*.6,6.3],[s*3.3,8.4],[s*3.3,9.3],[s*.6,9.3]],.14).rotateX(PI/2),0,{y:.05,rz:-s*.38,cf});
  b.add(C(.42,.36,.8,10).rotateX(PI/2),0x2a2a28,{x:s*.45,y:-.1,z:9.8})}
 b.add(ext([[5.2,.6],[8.3,3.3],[9.3,3.3],[9.5,.6]],.15).rotateY(-PI/2),0,{cf});
 return b.mesh(VM({roughness:.55,metalness:.25}),true)}

/* B-52D: dài 48 m, sải cánh 56 m; bụng và hông đen, lưng ngụy trang; cánh gắn cao xuôi sau, võng đầu cánh;
   8 động cơ chia 4 cụm đôi; thùng dầu lớn gần mút cánh; đuôi đứng rất cao. Mũi hướng -z */
function makeB52(){const b=new MB(),BL=0x161616;
 b.add(lathe([[0,-24.2],[.6,-24],[1.25,-20],[1.65,-14],[1.8,-6],[1.8,8],[1.75,14],[1.55,18],[1.25,21],[.8,23],[.35,23.9],[0,24.3]],18).rotateX(-PI/2),0,{sx:.85,sy:1.2,cf:(x,y,z)=>y>.55?camoCol(x,z):BL});
 b.add(B(1.9,.45,2.6),0x26323a,{y:1.85,z:-19.2,vary:0});b.add(B(1.5,.35,3),BL,{y:1.95,z:-16.2});
 const wy=x=>1.75-Math.abs(x)*.045,le=x=>-7+16.5*(Math.abs(x)-1)/27;
 for(const s of[-1,1]){
  b.add(ext([[s*1,-7],[s*28,9.5],[s*28,12.6],[s*1,6.5]],.55).rotateX(PI/2),0,{y:1.75,rz:-s*.045,cf:(x,y,z)=>y>wy(x)?camoCol(x,z):BL});
  for(const xp of[9.5,17.5]){const X=s*xp,y0=wy(xp),z0=le(xp)-.6;b.add(B(.3,.9,3.2),BL,{x:X,y:y0-.55,z:z0+1.6});
   for(const o of[-.62,.62])b.add(lathe([[0,-2.8],[.45,-2.7],[.58,-1.5],[.6,1.6],[.52,2.6],[.42,2.7],[.3,2.2],[0,2.2]],12).rotateX(-PI/2),0x262626,{x:X+o,y:y0-1.15,z:z0})}
  const ty=wy(22)-.75;b.add(lathe([[0,-5],[.45,-4.4],[.75,-2],[.75,2],[.5,4.2],[0,5]],12).rotateX(-PI/2),0,{x:s*22,y:ty,z:le(22)+2.2,cf:(x,y,z)=>y>ty?camoCol(x,z):BL});
  b.add(ext([[s*1,17],[s*10,21.6],[s*10,23.6],[s*1,24]],.35).rotateX(PI/2),0,{y:.95,cf:(x,y,z)=>y>.95?camoCol(x,z):BL})}
 b.add(ext([[15.5,1.9],[21.6,13.6],[23.9,13.6],[24.7,1.9]],.45).rotateY(-PI/2),0,{cf:(x,y,z)=>camoCol(y,z)});
 b.add(C(.45,.55,1.2,10).rotateX(PI/2),BL,{y:.4,z:24.6});
 return b.mesh(VM({roughness:.6,metalness:.2}),true)}

/* Đạn V-750 (SAM-2): dài ~10,6 m, hai tầng. Tầng đẩy nhiên liệu rắn to, 4 cánh lớn; tầng hành trình thon,
   4 cánh giữa thân, 4 cánh lái nhỏ ở mũi. Dựng dọc trục +y */
function makeMissile(){const g=new THREE.Group();
 const bo=new MB();bo.add(lathe([[0,0],[.33,0],[.33,2.5],[.27,2.65],[0,2.65]],14),0xa9ae9c,{vary:.02});
 const bf=ext([[.3,.05],[1.1,.2],[1.1,.85],[.3,1.7]],.05);for(let k=0;k<4;k++)bo.add(bf,0x9aa08c,{ry:k*PI/2+PI/4,vary:.02});
 const boM=bo.mesh(VM({roughness:.6}),true);boM.name='booster';
 const su=new MB();su.add(lathe([[0,2.6],[.26,2.6],[.26,9],[.22,9.8],[.12,10.4],[0,10.7]],14),0xe2e4dc,{vary:.02});su.add(C(.265,.265,.25,14),0xb02a22,{y:8.6,vary:0});
 const mw=ext([[.25,4.9],[.95,5.5],[.95,6.0],[.25,6.4]],.04),cn=ext([[.2,9],[.45,9.15],[.45,9.35],[.2,9.5]],.04),tf=ext([[.25,2.75],[.6,2.9],[.6,3.3],[.25,3.5]],.04);
 for(let k=0;k<4;k++){const a=k*PI/2+PI/4;su.add(mw,0xd8dad2,{ry:a,vary:0});su.add(cn,0xd8dad2,{ry:a,vary:0});su.add(tf,0xd8dad2,{ry:a,vary:0})}
 const suM=su.mesh(VM({roughness:.5}),true);g.add(boM,suM);boM.position.y=suM.position.y=-5.6;return g}
/* Bệ phóng đơn SM-63 trong ụ đất đắp: chân chữ thập 4 chân chống, mâm xoay, cần phóng */
function makeLauncher(mis){const g=new THREE.Group(),OL=0x5a6440,DK=0x2e3224,b=new MB();
 b.add(lathe([[10.6,-.3],[8.8,1.7],[7.8,1.2],[7,-.3]],30),0x6d5a3c,{vary:.14});
 for(let i=0;i<22;i++){const a=i/22*PI*2;if(Math.abs(a-PI*1.5)<.5)continue;b.add(B(.9,.32,.5),0x8c7c58,{x:Math.cos(a)*8.1,y:1.75,z:Math.sin(a)*8.1,ry:-a,vary:.12})}
 b.add(B(7,.35,.7),OL,{y:.25});b.add(B(.7,.35,7),OL,{y:.25});
 for(const p of[[3.4,0],[-3.4,0],[0,3.4],[0,-3.4]])b.add(C(.35,.5,.4,8),DK,{x:p[0],y:.2,z:p[1]});
 b.add(C(1.3,1.5,.8,16),OL,{y:.8});
 for(let i=0;i<5;i++){const a=rnd(0,PI*2);b.add(blobG(rnd(.8,1.3),1,.4,i),0x2e4a22,{x:Math.cos(a)*9,y:1.4,z:Math.sin(a)*9,sy:.7,vary:.15})}
 g.add(b.mesh());
 const az=new THREE.Group();az.position.y=1.2;g.add(az);
 const am=new MB();am.add(B(1.8,1.0,2.2),OL,{y:.4,z:.6});am.add(B(1.2,.6,.8),DK,{y:1.1,z:1.3});am.add(C(.2,.2,1.6,8).rotateZ(PI/2),DK,{y:.9,z:.6});az.add(am.mesh());
 const arm=new THREE.Group();arm.position.set(0,1.0,.6);az.add(arm);
 const rb=new MB();rb.add(B(.45,9,.35),DK,{y:4.4});for(const s of[-1,1])rb.add(B(.1,8.6,.1),OL,{x:s*.3,y:4.4,z:.25});for(let i=0;i<8;i++)rb.add(B(.06,1.25,.06),OL,{x:(i%2?.3:-.3),y:.7+i*1.05,z:.25,rz:i%2?.5:-.5});
 arm.add(rb.mesh());mis.position.set(0,5.4,-.55);arm.add(mis);
 shadowAll(g);g.userData={az,arm,mis};return g}
/* Đài điều khiển SNR-75: thùng xe kéo và cụm ăng-ten máng ngang, máng đứng */
function makeRadar(){const g=new THREE.Group(),OL=0x4e5838,DK=0x2a2e22,b=new MB();
 b.add(B(2.4,2.2,5),OL,{y:1.6});for(const z of[-1.8,1.8])for(const s of[-1,1])b.add(C(.45,.45,.3,10).rotateZ(PI/2),DK,{x:s*1.2,y:.45,z});g.add(b.mesh());
 const ant=new THREE.Group();ant.position.y=2.8;g.add(ant);const a=new MB();a.add(C(.5,.6,.4,12),DK,{y:.2});a.add(B(4.4,.7,.35),DK,{y:1.1,z:-.6,rx:-.35});a.add(B(.5,3.2,.35),DK,{x:1.5,y:1.9,z:.3,rx:-.2});a.add(C(.6,.1,.4,12).rotateX(PI/2),OL,{x:-1.4,y:1.9,z:.2});ant.add(a.mesh());
 shadowAll(g);g.userData.ant=ant;return g}

const TRK=(()=>{const p=[[-3.12,.62],[-2.82,.95],[2.82,.95],[3.12,.62],[2.78,.07],[-2.6,.07],[-2.95,.2]].map(a=>({z:a[0],y:a[1]}));const seg=[];let L=0;
 for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],l=Math.hypot(b.z-a.z,b.y-a.y);seg.push({a,b,l,s:L,ang:Math.atan2(-(b.y-a.y),b.z-a.z)});L+=l}return{seg,L}})();
function trackAt(s){s=((s%TRK.L)+TRK.L)%TRK.L;for(const g of TRK.seg)if(s<=g.s+g.l){const k=(s-g.s)/g.l;return[g.a.z+(g.b.z-g.a.z)*k,g.a.y+(g.b.y-g.a.y)*k,g.ang]}const g=TRK.seg[0];return[g.a.z,g.a.y,g.ang]}
let LINKG=null;
function linkGeo(){if(LINKG)return LINKG;const m=new MB();m.add(B(.58,.05,.15),0x2a2925,{vary:.1});m.add(B(.58,.04,.04),0x3a3934,{y:.04});m.add(B(.08,.1,.08),0x2a2925,{y:-.06});LINKG=m.geo();return LINKG}
const mixC=(a,b,k)=>new THREE.Color(a).lerp(new THREE.Color(b),clamp(k,0,1));
/* bộ đội ngồi trên xe (mũ cối, quân phục xanh, súng AK) */
function soldierGeo(seated,flag){const m=new MB(),UN=0x4e5e36,SK=0xc89a70,HL=0x6a7444,DK=0x22221e,y0=seated?.0:.85;
 if(seated){for(const s of[-1,1]){m.add(C(.09,.08,.48,6).rotateX(PI/2),UN,{x:s*.12,y:.1,z:-.22});m.add(C(.08,.07,.45,6),UN,{x:s*.12,y:-.12,z:-.45});m.add(B(.11,.08,.22),DK,{x:s*.12,y:-.34,z:-.5})}}
 else{for(const s of[-1,1]){m.add(C(.09,.08,.85,6),UN,{x:s*.11,y:.43});m.add(B(.11,.08,.22),DK,{x:s*.11,y:.04,z:-.04})}}
 m.add(C(.17,.15,.55,8),UN,{y:y0+.36});m.add(B(.3,.08,.18),0x3a3a2a,{y:y0+.12,z:.02});
 m.add(S(.11,8,6),SK,{y:y0+.75});m.add(new THREE.SphereGeometry(.17,10,6,0,PI*2,0,PI/2),HL,{y:y0+.79,sy:.85});m.add(C(.24,.24,.025,12),HL,{y:y0+.78});
 for(const s of[-1,1])m.add(C(.05,.045,.5,6),UN,{x:s*.21,y:y0+.4,z:-.08,rx:.5});
 m.add(B(.05,.08,.85),DK,{x:.1,y:y0+.42,z:-.25,rx:-.9});m.add(B(.04,.2,.06),0x5a3a20,{x:.1,y:y0+.18,z:.05});
 if(flag){m.add(C(.015,.015,1.3,4),0x6a5a3a,{x:.25,y:y0+.9});m.add(B(.02,.3,.45),0xd8261c,{x:.25,y:y0+1.42,z:.22});m.add(B(.022,.15,.45),0x1a7fd0,{x:.25,y:y0+1.35,z:.22})}
 return m.geo()}
function placeGeo(geo,ry,x,y,z){return geo.clone().rotateY(ry).translate(x,y,z)}
/* Họ T-54 / Type 59 (xe 843 là T-54, xe 390 là Type 59): thân dài ~6 m, tháp pháo vòm đặt lệch về trước, pháo 100 mm,
   5 bánh chịu nặng mỗi bên (khe bánh 1-2 rộng), không có bánh đỡ xích, bánh sao chủ động ở sau, 3 thùng dầu ngoài bên phải,
   ống xả bên trái, 2 thùng phuy ở đuôi, tấm chắn sóng chữ V và mắt xích dự phòng trên giáp trước, súng máy DShK trên nắp.
   Năm 1975 xe thường phủ cành lá ngụy trang và chở bộ binh ngồi trên thân. Đầu xe hướng -z */
function makeTank(num,t54,crew){const g=new THREE.Group(),GR=0x4c5c32,DK=0x1f211b,MUD=0x5e4a32,MT=0x3a3d34;
 const cf=(x,y,z)=>{const n=fbm(x*1.3+z*.7,y*2+z*1.1,3);return mixC(GR,MUD,clamp((1.05-y)*1.4,0,.85)*(.4+n*.7)).offsetHSL(0,0,(n-.5)*.06)};
 const b=new MB(),V={cf,vary:.02};
 b.add(side([[2.95,.5],[3.12,.92],[1.65,1.48],[-2.9,1.48],[-3.05,1.2],[-2.95,.5]],1.98),0,V);
 for(const s of[-1,1]){b.add(B(.66,.05,6.3),0,{x:s*1.33,y:1.12,cf,vary:.02});b.add(B(.05,.14,6.3),0,{x:s*1.65,y:1.07,cf});b.add(B(.66,.05,.5),0,{x:s*1.33,y:1.0,z:-3.25,rx:-.6,cf});
  for(const z of[-2.2,-.6,1.0,2.4])b.add(B(.05,.18,.05),DK,{x:s*1.62,y:.98,z});b.add(C(.028,.028,3.6,5).rotateX(PI/2),0x2a2a26,{x:s*.98,y:1.51,z:.6})}
 for(const z of[.25,1.35,2.45]){b.add(C(.27,.27,.98,14).rotateX(PI/2),0,{x:1.33,y:1.42,z,cf});for(const dz of[-.42,.42])b.add(C(.28,.28,.05,14).rotateX(PI/2),DK,{x:1.33,y:1.42,z:z+dz})}
 for(const z of[-1.6,-.6])b.add(B(.52,.36,.85),0,{x:-1.33,y:1.33,z,cf});b.add(B(.32,.26,.5),DK,{x:-1.38,y:1.26,z:2.25});b.add(B(.34,.06,.36),0x111111,{x:-1.38,y:1.4,z:2.25});
 for(const s of[-1,1]){b.add(C(.3,.3,.95,14).rotateZ(PI/2),0x3e4a2a,{x:s*.55,y:1.72,z:3.12});for(const dx of[-.35,0,.35])b.add(C(.31,.31,.04,14).rotateZ(PI/2),DK,{x:s*.55+dx,y:1.72,z:3.12});b.add(B(.05,.4,.05),DK,{x:s*.55,y:1.5,z:3.05})}
 for(let i=0;i<7;i++)b.add(B(1.7,.03,.07),DK,{y:1.5,z:1.45+i*.18});b.add(B(1.0,.05,.7),0,{y:1.51,z:.55,cf});
 b.add(C(.28,.28,.06,14),0,{x:-.6,y:1.5,z:-1.55,cf});for(const dx of[-.15,.15])b.add(B(.12,.07,.08),0x223028,{x:-.6+dx,y:1.54,z:-1.88});
 for(let k=0;k<4;k++){const z=-2.85+k*.35,f=-z;b.add(B(.58,.05,.17),MT,{x:.35,y:.96+(3.12-f)*.381,z,rx:-.364});b.add(B(.58,.05,.17),MT,{x:-.35,y:.96+(3.12-f)*.381,z,rx:-.364})}
 for(const s of[-1,1])b.add(B(1.05,.14,.05),0,{x:s*.42,y:1.2,z:-2.25,ry:s*.5,cf});
 b.add(C(.12,.13,.2,10).rotateX(PI/2),0x2a2a26,{x:-.95,y:1.36,z:-2.45});b.add(C(.1,.1,.02,10).rotateX(PI/2),0xd8d0a0,{x:-.95,y:1.36,z:-2.56,vary:0});for(const dx of[-.12,.12])b.add(B(.02,.22,.25),DK,{x:-.95+dx,y:1.38,z:-2.5});
 b.add(B(2.0,.1,.1),0,{y:.62,z:-3.02,cf});for(const s of[-1,1]){b.add(B(.12,.2,.2),DK,{x:s*.7,y:.58,z:-3.1});b.add(B(.12,.2,.2),DK,{x:s*.7,y:.62,z:3.0});b.add(B(.1,.08,.04),0x7a1a1a,{x:s*.85,y:1.3,z:3.02})}
 const hg=b.geo();grimeUV(hg,8);const hull=new THREE.Mesh(hg,AM({roughness:.85}));hull.castShadow=hull.receiveShadow=true;g.add(hull);
 const tur=new THREE.Group();tur.position.set(0,1.48,-.45);g.add(tur);
 const t=new MB();
 t.add(C(1.24,1.3,.1,36),DK,{y:-.02});
 t.add(lathe([[0,0],[1.3,0],[1.32,.12],[1.26,.36],[1.08,.56],[.78,.7],[.4,.77],[0,.79]],40),0,{sz:1.12,cf,vary:.015});
 t.add(new THREE.SphereGeometry(.52,18,10,0,PI*2,0,PI/2).rotateX(-PI/2).scale(1.15,.8,.7),0,{y:.34,z:-1.15,cf,vary:.015});
 t.add(C(.32,.34,.22,16),0,{x:-.48,y:.86,z:.28,cf});t.add(C(.3,.3,.06,16),DK,{x:-.48,y:.99,z:.28});for(let k=0;k<5;k++){const a=k/5*PI*2+.3;t.add(B(.08,.07,.05),0x223028,{x:-.48+Math.cos(a)*.33,y:.9,z:.28+Math.sin(a)*.33,ry:-a})}
 t.add(C(.3,.3,.08,16),0,{x:.48,y:.82,z:.22,cf});t.add(B(.05,.04,.2),DK,{x:.48,y:.88,z:.5});
 t.add(C(.05,.05,.4,6),DK,{x:.48,y:1.02,z:.22});t.add(B(.12,.14,.45),DK,{x:.48,y:1.2,z:.32});t.add(C(.03,.035,1.5,6).rotateX(PI/2),DK,{x:.48,y:1.22,z:-.45});t.add(C(.045,.045,.12,8).rotateX(PI/2),DK,{x:.48,y:1.22,z:-1.15});t.add(B(.15,.18,.25),0x3e4a2a,{x:.64,y:1.12,z:.32});
 for(const s of[-1,1]){t.add(B(.04,.04,1.3),DK,{x:s*1.2,y:.5,z:.45});for(const z of[-.15,1.05])t.add(B(.04,.12,.04),DK,{x:s*1.18,y:.45,z})}
 t.add(B(.1,.06,.12),0x223028,{x:-.2,y:.8,z:-.55});
 if(t54){t.add(C(.22,.22,.32,16).rotateX(PI/2),DK,{x:.62,y:.62,z:-1.0});t.add(C(.2,.2,.02,16).rotateX(PI/2),0x3a4a5a,{x:.62,y:.62,z:-1.17,vary:0});t.add(C(.09,.09,.15,10).rotateX(PI/2),DK,{x:-.48,y:1.1,z:.05})}
 const tg_=t.geo();grimeUV(tg_,4);const tm=new THREE.Mesh(tg_,AM({roughness:.85}));tm.castShadow=tm.receiveShadow=true;tur.add(tm);
 const gun=new THREE.Group();gun.position.set(0,.34,-1.2);tur.add(gun);
 const gb=new MB();gb.add(lathe(t54?[[0,0],[.16,0],[.16,.6],[.1,.68],[.085,1],[.078,4.3],[.13,4.4],[.13,4.95],[.08,5.05],[.08,5.35],[.095,5.35],[.095,5.45],[0,5.45]]:[[0,0],[.16,0],[.16,.6],[.1,.68],[.085,1],[.075,5.3],[.092,5.32],[.092,5.45],[0,5.45]],16).rotateX(-PI/2),0,{cf,vary:.01});
 gun.add(gb.mesh(VM({roughness:.7})));const muz=new THREE.Object3D();muz.position.set(0,0,-5.5);gun.add(muz);
 const nm=new THREE.MeshBasicMaterial({map:textTex([[num,'800 110px "Saira Condensed", Arial']],256,128,null,'#f2efe2'),transparent:true,polygonOffset:true,polygonOffsetFactor:-2});
 for(const s of[-1,1]){const p=mk(new THREE.PlaneGeometry(1.1,.55),nm,tur,s*1.255,.33,.1);p.rotation.y=s*PI/2}
 mk(C(.015,.015,2.4,4),mat(0x222222),tur,-.75,1.7,.85);
 const flag=makeFlag(1.4,.95);flag.position.set(-.75,2.5,.85);flag.rotation.y=-PI/2;tur.add(flag);
 const lf=new MB();for(const p of[[-.9,.75,.9],[.9,.7,.8],[0,.8,1.25],[-1.1,.45,-.2],[1.15,.5,.2]])lf.add(blobG(rnd(.3,.45),1,.5,p[0]*7),pick([0x34561f,0x2a4a1a,0x46682a]),{x:p[0],y:p[1],z:p[2],sy:.55,sx:1.3,vary:.18});
 for(let i=0;i<4;i++)lf.add(C(.02,.03,1.2,4),0x4a3a26,{x:rnd(-1,1),y:.8,z:rnd(.3,1.3),rz:rnd(-1.3,1.3),rx:rnd(-.5,.5)});tur.add(lf.mesh(VMF()));
 const lf2=new MB();for(const p of[[-1.3,1.55,2.6],[1.3,1.55,-2.7],[-1.25,1.5,-2.9],[.9,1.6,2.9]])lf2.add(blobG(.42,1,.5,p[2]*3),pick([0x34561f,0x2a4a1a,0x46682a]),{x:p[0],y:p[1],z:p[2],sy:.6,sx:1.4,vary:.18});g.add(lf2.mesh(VMF()));
 if(crew){const sm=new MB(),sg=soldierGeo(true);[[-.75,1.62,1.7,-PI/2],[.75,1.62,1.9,PI/2],[0,1.62,2.75,PI]].forEach(p=>sm.add(placeGeo(sg,p[3],p[0],p[1],p[2]),0,{keep:true}));g.add(sm.mesh(VM()))}
 const wheels=[],ww=new MB();ww.add(C(.41,.41,.18,22).rotateZ(PI/2),0x1a1a18,{x:.16});ww.add(C(.41,.41,.18,22).rotateZ(PI/2),0x1a1a18,{x:-.16});ww.add(C(.36,.36,.5,22).rotateZ(PI/2),0x3e4a2a,{vary:.02});ww.add(C(.12,.14,.56,8).rotateZ(PI/2),DK);
 for(let k=0;k<5;k++){const a=k/5*PI*2;ww.add(C(.07,.07,.52,8).rotateZ(PI/2),0x1e2416,{y:Math.cos(a)*.22,z:Math.sin(a)*.22});ww.add(B(.54,.06,.1),0x34401f,{y:Math.cos(a+PI/5)*.22,z:Math.sin(a+PI/5)*.22,rx:a+PI/5})}
 const wG=ww.geo(),spr=new MB();spr.add(C(.33,.33,.3,16).rotateZ(PI/2),0x353d26);spr.add(C(.12,.12,.4,8).rotateZ(PI/2),DK);for(let k=0;k<13;k++){const a=k/13*PI*2;spr.add(B(.3,.1,.1),DK,{y:Math.cos(a)*.36,z:Math.sin(a)*.36,rx:a})}
 const sG=spr.geo(),iG=C(.3,.3,.3,18).rotateZ(PI/2),wM=VM({roughness:.85});
 for(const s of[-1,1]){for(const z of[-2.25,-1.05,-.2,.65,1.5]){const w=mk(wG,wM,g,s*1.33,.45,z);wheels.push({m:w,r:.41})}
  wheels.push({m:mk(sG,wM,g,s*1.33,.62,2.82),r:.33});wheels.push({m:mk(iG,mat(0x3d4a2a),g,s*1.33,.62,-2.85),r:.3})}
 const N=Math.floor(TRK.L/.165),sp=TRK.L/N,lk=new THREE.InstancedMesh(linkGeo(),VM({roughness:.9,metalness:.35}),N*2);lk.castShadow=true;lk.receiveShadow=true;lk.frustumCulled=false;g.add(lk);const o3=new THREE.Object3D();
 const roll=d=>{for(let i=0;i<N;i++){const r=trackAt(i*sp-d);for(let s=0;s<2;s++){o3.position.set(s?1.33:-1.33,r[1],r[0]);o3.rotation.set(r[2],0,0);o3.updateMatrix();lk.setMatrixAt(i*2+s,o3.matrix)}}lk.instanceMatrix.needsUpdate=true;for(const w of wheels)w.m.rotation.x=-d/w.r};
 roll(0);shadowAll(g);contactShade(g,5.6,8.4);g.userData={tur,gun,muz,flag,tick:t=>flag.userData.wave(t),roll};return g}

/* Xe tăng địch (kiểu M48A3 của quân đội Sài Gòn, không ghi phù hiệu): thân hình thuyền, tháp pháo đúc hình trứng dài,
   pháo 90 mm hãm nòng chữ T, đèn pha lớn trên nòng, tháp chỉ huy có súng máy, giỏ đồ sau tháp,
   6 bánh chịu nặng và 5 bánh đỡ xích. Đầu xe hướng -z */
function makeEnemyTank(){const g=new THREE.Group(),OD=0x62603e,DK=0x22221e,b=new MB(),cf=(x,y,z)=>mixC(OD,0x6a5a40,clamp((1-y)*1.2,0,.7)*fbm(x+z,y*2,2));
 b.add(side([[3.25,.5],[3.45,.75],[3.4,1.0],[3.1,1.3],[2.4,1.55],[-3.1,1.55],[-3.3,1.25],[-3.2,.5]],2.2),0,{cf,vary:.02});
 for(const s of[-1,1]){b.add(B(.72,.08,.6),DK,{x:s*1.5,y:.06,z:0,sz:10.4});b.add(B(.72,.08,6.2),DK,{x:s*1.5,y:1.0});b.add(B(.8,.06,6.8),0,{x:s*1.5,y:1.14,cf});
  for(let k=0;k<6;k++){b.add(C(.36,.36,.14,16).rotateZ(PI/2),0x1e1e1a,{x:s*1.72,y:.42,z:-2.4+k*.95});b.add(C(.36,.36,.14,16).rotateZ(PI/2),0x1e1e1a,{x:s*1.28,y:.42,z:-2.4+k*.95});b.add(C(.28,.28,.32,12).rotateZ(PI/2),0x4a4a34,{x:s*1.5,y:.42,z:-2.4+k*.95})}
  for(let k=0;k<5;k++)b.add(C(.12,.12,.25,8).rotateZ(PI/2),DK,{x:s*1.5,y:.92,z:-2.2+k*1.1});b.add(C(.36,.36,.5,14).rotateZ(PI/2),0x2a2a24,{x:s*1.5,y:.62,z:3.05});b.add(C(.32,.32,.5,14).rotateZ(PI/2),0x2a2a24,{x:s*1.5,y:.62,z:-3.1})}
 for(let i=0;i<5;i++)b.add(B(1.9,.04,.08),DK,{y:1.57,z:1.6+i*.25});
 b.add(lathe([[0,0],[1.3,0],[1.4,.2],[1.32,.56],[1.02,.8],[.5,.88],[0,.9]],32),0,{y:1.55,z:.2,sz:1.45,cf,vary:.015});
 b.add(C(.45,.5,.42,14),0,{x:.5,y:2.6,z:.6,cf});b.add(C(.04,.04,.9,6).rotateX(PI/2),DK,{x:.5,y:2.9,z:.1});
 b.add(B(2.2,.5,.9),0x3a3a2a,{y:2.0,z:2.35});b.add(B(.7,.55,.45),0,{y:2.45,z:-1.75,cf});b.add(C(.24,.24,.06,14).rotateX(PI/2),0xd8e0e8,{y:2.45,z:-1.99,vary:0});
 b.add(lathe([[0,0],[.14,0],[.11,.35],[.078,4.6],[.11,4.6],[.11,4.9],[0,4.9]],14).rotateX(-PI/2),0,{y:1.95,z:-1.4,cf});b.add(B(.48,.14,.22),DK,{y:1.95,z:-6.2});
 const geo=b.geo();grimeUV(geo,8);const me=new THREE.Mesh(geo,AM({roughness:.8}));g.add(me);
 const muz=new THREE.Object3D();muz.name='muz';muz.position.set(0,1.95,-6.4);g.add(muz);shadowAll(g);return g}
/* Dinh Độc Lập (theo dinhdoclap.gov.vn): cao 26 m, 3 tầng chính; rèm hoa đá đốt trúc bao tầng 2;
   mái hiên, ban công tạo 3 nét ngang (chữ TAM); lầu chữ KHẨU trên sân thượng, cột cờ ở giữa (chữ TRUNG);
   hồ bán nguyệt trước sảnh, bãi cỏ bầu dục đường kính 102 m, hàng rào sắt và cổng chính. Mặt tiền hướng +z */
function makePalace(){const g=new THREE.Group(),WH=0xece8dc,ST=0xddd6c4,W=84,D=24,w=new MB(),gl=new MB();
 w.add(B(W+8,1.2,D+8),0xcfc8b6,{y:.6});
 for(let i=0;i<6;i++)w.add(B(30,(i+1)*.2,.42),0xd8d2c2,{y:(i+1)*.1,z:(D+8)/2+(5.5-i)*.42});
 gl.add(B(W-6,4.4,D-4),0xffffff,{y:3.4,uv:[3,2.2]});
 for(let x=-W/2+4;x<=W/2-4;x+=4)w.add(C(.32,.32,4.4,10),WH,{x,y:3.4,z:D/2-1.4});
 w.add(B(W,.7,D+1),WH,{y:5.95});
 gl.add(B(W-4,5,D-3),0xffffff,{y:8.8,uv:[3,2.5]});
 w.add(B(W+4,.7,D+6),WH,{y:11.65});
 gl.add(B(W-4,5,D-3),0xffffff,{y:14.5,uv:[3,2.5]});
 for(let x=-W/2+2;x<=W/2-2;x+=3)w.add(B(.3,5,.5),WH,{x,y:14.5,z:(D-3)/2+.25});
 w.add(B(W+4,.7,D+6),WH,{y:17.35});w.add(B(W+4,.9,.15),WH,{y:18.1,z:(D+6)/2});for(const s of[-1,1])w.add(B(.15,.9,D+6),WH,{x:s*(W+4)/2,y:18.1});
 gl.add(B(W-14,3.4,D-6),0xffffff,{y:19.4,uv:[2.4,3.4]});w.add(B(W-10,.5,D-4),WH,{y:21.35});
 for(const s of[-1,1]){w.add(B(18,3.2,.6),WH,{y:23.2,z:s*6});w.add(B(.6,3.2,12),WH,{x:s*9,y:23.2})}
 w.add(B(19.5,.45,13.5),WH,{y:25});
 w.add(B(46,20.6,22),WH,{y:10.3,z:-D/2-11});gl.add(B(44,3,.1),0xffffff,{y:8.5,z:-D/2-.05,uv:[3,3]});
 w.add(B(30,.6,10),WH,{y:5.9,z:D/2+5});for(const s of[-1,1])w.add(C(.55,.55,4.7,14),0x6b4a2e,{x:s*10,y:3.55,z:D/2+9});
 w.add(C(.12,.17,10,8),0xdedede,{y:30.1});
 g.add(w.mesh(VM({roughness:.7})));g.add(gl.mesh(new THREE.MeshStandardMaterial({map:TX.win,vertexColors:true,roughness:.3,metalness:.35})));
 const rd=new MB();rd.add(C(.17,.17,5,8),ST);for(const y of[-1.6,0,1.6])rd.add(C(.22,.22,.14,8),ST,{y});const rG=rd.geo();
 const rods=[];for(let x=-W/2+2;x<=W/2-2;x+=.75)rods.push([x,(D-3)/2+1.0]);for(let z=-(D-3)/2+.6;z<=(D-3)/2;z+=.75){rods.push([-(W-4)/2-1,z]);rods.push([(W-4)/2+1,z])}
 const rI=new THREE.InstancedMesh(rG,VM({roughness:.8}),rods.length),o=new THREE.Object3D();rods.forEach((r,i)=>{o.position.set(r[0],8.8,r[1]);o.updateMatrix();rI.setMatrixAt(i,o.matrix)});rI.frustumCulled=false;rI.castShadow=rI.receiveShadow=true;g.add(rI);
 const flagOld=makeFlag(4.8,3.2,TX.flagOld);flagOld.position.set(.15,33.3,0);g.add(flagOld);
 const flagNew=makeFlag(4.8,3.2,TX.flag);flagNew.position.set(.15,27,0);flagNew.visible=false;g.add(flagNew);
 const pd=new MB();pd.add(new THREE.CircleGeometry(15,40,PI,PI).rotateX(-PI/2),0x3d6a78,{y:.08,z:D/2+14,vary:0});const pond=pd.mesh(VM({roughness:.08,metalness:.4}),true);pond.receiveShadow=true;g.add(pond);
 const pr=new MB();pr.add(new THREE.TorusGeometry(15,.35,6,40,PI).rotateX(PI/2),0xd8d2c2,{y:.1,z:D/2+14});pr.add(B(30.6,.5,.7),0xd8d2c2,{y:.2,z:D/2+14});
 for(let i=0;i<34;i++){const a=rnd(.08,.92)*PI,r=rnd(3,13.5);pr.add(C(.65,.65,.05,10),pick([0x3f7a35,0x4e8a3a]),{x:Math.cos(a)*r,y:.14,z:D/2+14+Math.sin(a)*r});if(i%4===0)pr.add(blobG(.25,0,.2,i),0xf0a0b8,{x:Math.cos(a)*r,y:.35,z:D/2+14+Math.sin(a)*r})}
 g.add(pr.mesh());
 const lw=new MB();lw.add(new THREE.CircleGeometry(51,56).rotateX(-PI/2),0x5d8e3a,{y:.05,z:D/2+70,sz:.72,vary:.05});const lawn=lw.mesh(VM({roughness:1}),true);lawn.receiveShadow=true;g.add(lawn);
 const GZ=131,IR=0x23262a,fe=new MB();fe.add(B(180,.8,.5),WH,{y:.4,z:GZ});fe.add(B(180,.1,.1),IR,{y:3.15,z:GZ});fe.add(B(180,.1,.1),IR,{y:1.2,z:GZ});
 for(const x of[-6.6,6.6,-33.6,-26.4,-60,60,-90,90])fe.add(B(1.3,4.2,1.3),WH,{x,y:2.1,z:GZ});for(const x of[-6.6,6.6])fe.add(S(.55,10,6),WH,{x,y:4.6,z:GZ});
 g.add(fe.mesh());
 const bars=[];for(let x=-90;x<=90;x+=.45){if(Math.abs(x)<6.4||Math.abs(x+30)<3.4)continue;bars.push(x)}
 const brG=new MB();brG.add(B(.07,2.6,.07),IR);brG.add(new THREE.ConeGeometry(.08,.25,4),IR,{y:1.4});const bI=new THREE.InstancedMesh(brG.geo(),VM({roughness:.5,metalness:.5}),bars.length);bars.forEach((x,i)=>{o.position.set(x,1.9,GZ);o.updateMatrix();bI.setMatrixAt(i,o.matrix)});bI.frustumCulled=false;bI.castShadow=true;g.add(bI);
 const leaf=sc=>{const l=new MB();l.add(B(6,.15,.15),IR,{x:3,y:.3});l.add(B(6,.15,.15),IR,{x:3,y:2.9});l.add(B(.15,2.8,.15),IR,{x:.05,y:1.6});l.add(B(.15,2.8,.15),IR,{x:5.95,y:1.6});for(let x=.5;x<6;x+=.42){l.add(B(.07,2.6,.07),IR,{x,y:1.6});l.add(new THREE.ConeGeometry(.08,.25,4),IR,{x,y:3.1})}l.add(B(6.3,.12,.12),IR,{x:3,y:1.6,rz:.42});l.add(S(.35,10,6),0xc9a23a,{x:3,y:1.6});const m=l.mesh(VM({roughness:.5,metalness:.5}));m.scale.x=sc||1;return m};
 const gL=leaf();gL.position.set(-6,.2,GZ);g.add(gL);const gR=leaf();gR.position.set(6,.2,GZ);gR.rotation.y=PI;g.add(gR);const sg=leaf(.5);sg.position.set(-33,.2,GZ);sg.rotation.y=-.5;g.add(sg);
 g.userData={gL,gR,flagOld,flagNew,GZ};return g}

/* Kỳ Đài Huế: 3 tầng thành gạch thu nhỏ dần, có lỗ châu mai; cột cờ trên đỉnh. Ngày 26-3-1975 cờ Giải phóng tung bay trên Kỳ Đài */
function makeKyDai(){const g=new THREE.Group(),b=new MB(),BR=0x7a4a38,BR2=0x6a3e30,STN=0x8d8578;let y=0;
 [[34,5.5],[27,5],[20,4.8]].forEach(([w,h],i)=>{b.add(B(w,h,w),BR,{y:y+h/2,vary:.08,cf:(x,yy,z)=>{const n=fbm(x*.4+i,yy*.6+z*.4,3);return n>.64?0x6f6a52:(Math.floor(yy*3)%2?BR:BR2)}});
  b.add(B(w+.6,.5,w+.6),STN,{y:y+h+.25});for(let k=-w/2+1;k<=w/2-1;k+=2)for(const s of[-1,1]){b.add(B(.8,.7,.5),BR,{x:k,y:y+h+.85,z:s*w/2});b.add(B(.5,.7,.8),BR,{x:s*w/2,y:y+h+.85,z:k})}y+=h+.5});
 for(let i=0;i<8;i++)b.add(B(6,.4,1),STN,{y:.2+i*.4,z:17+(8-i)*.6+.3,sy:1});
 b.add(C(.2,.38,30,10),0xd8d8d0,{y:y+15});g.add(b.mesh());
 const f=makeFlag(9,6,TX.flag);f.position.set(.3,y+26.5,0);g.add(f);g.userData.flag=f;shadowAll(g);return g}
/* Ngũ Hành Sơn (Đà Nẵng): cụm núi đá vôi */
function makeKarst(){const b=new MB();[[0,0,14,1.9],[26,-12,10,1.5],[-22,10,9,1.7],[10,24,7,1.4],[-30,-18,6,1.6]].forEach((k,i)=>b.add(blobG(k[2],2,.45,i*3),0,{x:k[0],y:k[2]*k[3]*.35,z:k[1],sy:k[3],cf:(x,y,z)=>fbm(x*.15,z*.15+y*.12,3)>.52?0x5e7a40:0x9a968a,vary:.1}));const m=b.mesh(VMF());return m}
/* Cầu Long Biên: giàn thép, các nhịp hẫng nhô cao trên trụ */
function makeBridge(len,sp){const b=new MB(),IR=0x2a2c30,n=Math.round(len/sp),Y=12;
 for(let i=0;i<=n;i++){b.add(B(5,Y+4,4),0x4a4640,{y:Y/2-2,z:-i*sp})}
 const top=s=>Y+4+5*Math.abs(Math.cos(PI*s/sp));
 for(const x of[-3,3]){let pb=null,pt=null;for(let s=0;s<=len;s+=sp/10){const bP=new V3(x,Y,-s),tP=new V3(x,top(s),-s);b.add(B(.3,top(s)-Y,.3),IR,{x,y:(Y+top(s))/2,z:-s});if(pb){beam(b,pb,bP,.4,IR);beam(b,pt,tP,.4,IR);beam(b,pb,tP,.22,IR)}pb=bP;pt=tP}}
 b.add(B(6,.4,len),0x34322e,{y:Y,z:-len/2});
 return b.mesh(VM({roughness:.6,metalness:.4}),true)}

/* ================= CÂY, NHÀ (dùng chung cho InstancedMesh) ================= */
// Một cụm cỏ dùng chung, mỗi lá uốn theo hai đoạn, màu tối dần về gốc.
function vergeGrass(){
 const pos=[],colors=[];
 for(let i=0;i<32;i++){
  const x=hash(i,1)*2-1,z=hash(i,2)*2-1,h=.13+.46*hash(i,3);
  const a=i*2.4,dx=Math.sin(a),dz=Math.cos(a),w=.032;
  const blade=(u,t)=>[x+dx*u+dz*t*t*h*.64,h*t-.025,z+dz*u-dx*t*t*h*.64];
  const v=[blade(-w,0),blade(w,0),blade(-w*.65,.58),blade(w*.65,.58),blade(0,1)];
  const tip=LIN(i%4?0x89984a:0xd9a853);
  for(const j of [0,1,2,2,1,3,2,3,4]){
   pos.push(...v[j]);
   const light=j<2?.09:j<4?.56:1;
   colors.push(tip.r*light,tip.g*light,tip.b*light);
  }
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 g.computeVertexNormals();
 return g;
}
function roadsideGrass(edge,height,urban){
 return new Deco(tg('verge'),VM({side:THREE.DoubleSide}),360,w=>{
  const x=(hash(w,2)<.5?-1:1)*(edge+hash(w,3)*2.8);
  return {x,y:height(x,w),s:urban&&urban(w)?0:.65+hash(w,5)*.8,r:hash(w,4)*6};
 },360,30,{grid:true});
}
function meadow(){
 const grass=new THREE.InstancedMesh(tg('verge'),VM({side:THREE.DoubleSide}),500);
 const o=new THREE.Object3D();
 for(let i=0;i<grass.count;i++){
  const a=i*2.4,r=4+hash(i,9)*25;
  o.position.set(Math.sin(a)*r,0,Math.cos(a)*r);
  o.rotation.y=a;o.scale.setScalar(.4+hash(i,10)*1.4);
  o.updateMatrix();grass.setMatrixAt(i,o.matrix);
 }
 grass.receiveShadow=true;scene.add(grass);
}
function contactShade(parent,w,l){
 const m=new THREE.MeshBasicMaterial({map:TX.soft,color:0x100c08,transparent:true,opacity:.84,depthWrite:false});
 mk(new THREE.PlaneGeometry(w,l).rotateX(-PI/2),m,parent,0,.095,0);
}
const TREE={
 verge:vergeGrass,
 jungle:()=>{const m=new MB(true);
  for(let i=0;i<7;i++){
   const a=i*2.4,x=Math.cos(a),z=Math.sin(a);
   beam(m,new V3(0,5+i*.35,0),new V3(x*2,8+i*.43,z*2),.19,0x66513b);
   m.add(blobG(1.35,1,.38,i),i%2?0x467531:0x345b24,{x:x*2.45,y:8.3+i*.43,z:z*2.45,sy:.61,vary:.17});
   m.add(C(.12,.34,1.65,5),0x655338,{x:x*.42,z:z*.42,y:.58,rz:x*.5,rx:-z*.5});
  }
 m.add(C(.22,.42,10,7),0x9a8a78,{y:5,t:ATL.bark});m.add(C(.1,.16,3.5,5),0x9a8a78,{x:.9,y:8.2,rz:-.7,t:ATL.bark});m.add(C(.1,.16,3,5),0x9a8a78,{x:-.8,y:7.6,rz:.75,t:ATL.bark});
  [[0,10.6,0,3,0x234a1e],[1.9,9.4,.6,2.2,0x2f5a26],[-1.8,9.1,-.7,2.1,0x1d3d18],[.4,11.8,.3,1.8,0x386a2c],[-.6,8.4,1.4,1.5,0x2a5222]].forEach((b,i)=>m.add(blobG(b[3],1,.38,i+1),b[4],{x:b[0],y:b[1],z:b[2],sy:.72,vary:.14}));return m.geo()},
 bamboo:()=>{const m=new MB(true);for(let i=0;i<9;i++){const a=i/9*PI*2+rnd(0,.5),r=rnd(.1,.5),h=rnd(7,10);m.add(C(.05,.08,h,5),0x8a9a42,{x:Math.cos(a)*(r+h*.08),y:h/2,z:Math.sin(a)*(r+h*.08),rz:-Math.cos(a)*.16,rx:Math.sin(a)*.16})}
  for(let i=0;i<8;i++){const a=i/8*PI*2;m.add(blobG(1.3,1,.45,i),0x4f7a2e,{x:Math.cos(a)*1.4,y:rnd(6.5,9.5),z:Math.sin(a)*1.4,sx:.8,sy:1.5,vary:.15})}return m.geo()},
 dead:()=>{const m=new MB(true);m.add(C(.18,.34,8,6),0x5a524a,{y:4,t:ATL.bark});m.add(C(.06,.12,3,4),0x3e3a34,{x:.8,y:6.4,rz:-.8});m.add(C(.05,.1,2.4,4),0x3e3a34,{x:-.7,y:5.4,rz:.9});m.add(C(.05,.08,2,4),0x3e3a34,{z:.6,y:7.2,rx:.7});return m.geo()},
 bush:()=>{const m=new MB(true);[[0,.6,0,1.1],[.8,.45,.3,.8],[-.7,.5,-.2,.85]].forEach((b,i)=>m.add(blobG(b[3],1,.4,i+7),pick([0x2b4a20,0x355a26,0x24401b]),{x:b[0],y:b[1],z:b[2],sy:.75,vary:.15}));return m.geo()},
 palm:()=>{const m=new MB(true);let x=0,y=0;const lean=rnd(.06,.12);for(let i=0;i<7;i++){const h=1.3;m.add(C(.16-i*.01,.19-i*.01,h+.05,7),0xb8a890,{x:x+lean*h/2,y:y+h/2,rz:-lean,t:ATL.bark});m.add(C(.2-i*.01,.2-i*.01,.08,7),0x6a5a48,{x:x+lean*h,y:y+h});x+=lean*h;y+=h}
  const leaf=ext([[0,0],[1.4,.32],[2.8,.38],[4,.22],[4.6,0],[4,-.22],[2.8,-.38],[1.4,-.32]],.04);
  for(let k=0;k<11;k++)m.add(leaf.clone().rotateX(PI/2).rotateZ(-rnd(.25,.8)).rotateY(k/11*PI*2+rnd(0,.3)),pick([0x3f7a2c,0x4e8a34,0x35682a,0x5a8a30]),{x,y:y+.1,vary:.1});
  for(let k=0;k<4;k++)m.add(S(.17,6,5),0x5a6a24,{x:x+Math.cos(k*1.6)*.25,y:y-.25,z:Math.sin(k*1.6)*.25});return m.geo()},
 rubber:()=>{const m=new MB(true);m.add(C(.16,.2,5.5,7),0xd0c8b8,{y:2.75,t:ATL.bark});m.add(C(.205,.205,.25,7),0x3a3026,{y:1.3});m.add(C(.03,.04,.2,5),0xe8e4d8,{y:1.05,z:.2});m.add(blobG(2.2,1,.35,2),0x2f5a26,{y:6.4,sy:.85,vary:.14});m.add(blobG(1.6,1,.35,5),0x3a6a2c,{y:7.6,x:.5,sy:.8,vary:.14});return m.geo()},
 street:()=>{const m=new MB(true);m.add(C(.32,.5,13,8),0xb0a088,{y:6.5,t:ATL.bark});m.add(C(.52,.52,.6,8),0xe8e4dc,{y:.3});m.add(blobG(3.4,1,.35,3),0x2f6a2a,{y:14.5,sy:.8,vary:.14});m.add(blobG(2.4,1,.35,8),0x3c7a30,{y:16.2,x:.8,sy:.8,vary:.14});m.add(blobG(2.2,1,.35,9),0x285a22,{y:13.4,x:-1.8,sy:.8,vary:.14});return m.geo()},
 pine:()=>{const m=new MB(true);m.add(C(.15,.25,9,6),0x8a7058,{y:4.5,t:ATL.bark});for(let i=0;i<5;i++)m.add(new THREE.ConeGeometry(2.6-i*.48,2.4,9),0x24442a,{y:3.6+i*1.45,vary:.12});return m.geo()},
 /* nhà ngói ba gian (Huế, ven biển): nền gạch, tường vôi, hiên cột gỗ, 3 cửa, mái ngói 4 mái có bờ nóc cong, chum nước, đống rơm */
 house:()=>{const m=new MB(true);m.add(B(9,.45,7.2),0xb8ae9c,{y:.22,t:ATL.plaster});m.add(B(7.6,3,5),0xffffff,{y:1.95,z:-.5,t:ATL.plaster});
  for(const x of[-2.4,0,2.4])m.add(B(1.3,2.2,.06),0xffffff,{x,y:1.55,z:2.03,t:ATL.door});for(const s of[-1,1]){m.add(B(.06,1.2,1.1),0xffffff,{x:s*3.83,y:2,z:-.5,t:ATL.window});m.add(B(.06,1.2,1.1),0xffffff,{x:s*3.83,y:2,z:-.5,ry:PI,t:ATL.window})}
  for(const x of[-3.5,-1.2,1.2,3.5]){m.add(C(.12,.14,3,8),0xffffff,{x,y:1.95,z:2.95,t:ATL.wood});m.add(B(.36,.15,.36),0xa09888,{x,y:.52,z:2.95})}
  m.add(new THREE.ConeGeometry(6.4,2.7,4,1).rotateY(PI/4).scale(1.25,1,.98),0xffffff,{y:4.75,z:.3,t:ATL.tile});m.add(B(11.3,.12,.12),0xffffff,{y:3.42,z:4.6,t:ATL.wood});
  m.add(B(4.6,.3,.34),0x7a3a22,{y:6.0,z:.3});for(const s of[-1,1])m.add(B(.7,.22,.3),0x7a3a22,{x:s*2.55,y:6.18,z:.3,rz:s*.55});
  m.add(lathe([[0,0],[.35,0],[.55,.35],[.5,.75],[.32,.92],[.34,1.0]],12),0x6a3e22,{x:4.9,z:3.4});m.add(new THREE.ConeGeometry(1.4,2.6,10),0xffffff,{x:-6.2,y:1.3,z:1.5,t:ATL.thatch});
  m.add(C(.06,.06,1.3,5),0xffffff,{x:2.6,y:.65,z:5.6,t:ATL.wood});m.add(B(.6,.08,.6),0xffffff,{x:2.6,y:1.32,z:5.6,t:ATL.wood});return m.geo()},
 /* nhà sàn Tây Nguyên: cột gỗ, sàn cao, vách ván, mái tranh dốc, cầu thang */
 hut:()=>{const m=new MB(true);for(let x=-2.4;x<=2.41;x+=1.6)for(const z of[-1.5,0,1.5])m.add(C(.12,.14,2.1,6),0x8a7a66,{x,y:1.05,z,t:ATL.wood});
  m.add(B(6,.2,4),0xffffff,{y:2.15,t:ATL.wood});m.add(B(5.6,1.8,3.6),0xffffff,{y:3.15,t:ATL.wood});m.add(B(.9,1.5,.05),0xffffff,{x:-1,y:3,z:1.82,t:ATL.door});m.add(B(.8,.7,.05),0xffffff,{x:1.4,y:3.3,z:1.82,t:ATL.window});
  for(const s of[-1,1])m.add(B(7.4,.25,3.4),0xffffff,{y:4.95,z:s*1.12,rx:s*.85,t:ATL.thatch});m.add(B(7.6,.3,.35),0x6a5a30,{y:6.2});
  for(const s of[-1,1])m.add(ext([[-1.8,0],[1.8,0],[0,2.1]],.08).rotateY(PI/2),0x8a7040,{x:s*2.82,y:4.05});
  for(const s of[-1,1])m.add(B(.08,.08,2.6),0x6a5a40,{x:2.1+s*.3,y:1.1,z:2.7,rx:.9});for(let k=0;k<4;k++)m.add(B(.6,.05,.08),0x6a5a40,{x:2.1,y:.35+k*.48,z:3.45-k*.37});return m.geo()},
 /* nhà ống phố Sài Gòn: mặt tiền hẹp, tầng trệt bán hàng có mái hiên tôn và biển hiệu, tầng trên cửa chớp, ban công lan can sắt */
 shop:()=>shopG(2,ATL.sign),shop2:()=>shopG(3,ATL.sign2),
 pole:()=>{const m=new MB(true);m.add(C(.1,.13,8,6),0xffffff,{y:4,t:ATL.wood});m.add(B(1.6,.1,.1),0x5a4a3a,{y:7.6});for(const x of[-.7,0,.7])m.add(C(.05,.05,.15,5),0xd0d0c8,{x,y:7.72});return m.geo()},
 marker:()=>{const m=new MB(true);m.add(C(.06,.07,1,6),0xeeeee4,{y:.5});m.add(C(.065,.065,.12,6),0xb02a22,{y:.94});return m.geo()},
 rock:()=>{const m=new MB(true);m.add(blobG(1,1,.45,3),0x6a665c,{y:.3,sy:.6,vary:.12});return m.geo()},
 coffee:()=>{const m=new MB(true);m.add(blobG(.8,1,.35,4),0x1f4a1c,{y:.8,sy:1.1,vary:.18});m.add(blobG(.55,1,.35,6),0x2a5a22,{y:1.4,x:.2,vary:.18});m.add(C(.05,.06,.5,4),0x4a3a2a,{y:.2});return m.geo()},
 grass:()=>{const m=new MB(true);for(let i=0;i<7;i++){const a=i/7*PI*2;m.add(new THREE.ConeGeometry(.05,rnd(.5,.9),3),pick([0x4a6a2a,0x5a7a32,0x6a7a3a]),{x:Math.cos(a)*.12,y:.3,z:Math.sin(a)*.12,rz:Math.cos(a)*.35,rx:-Math.sin(a)*.35})}return m.geo()},
 km:()=>{const m=new MB(true);m.add(B(.45,.75,.16),0xffffff,{y:.42,t:ATL.km});m.add(B(.5,.08,.2),0xb0a898,{y:.04});return m.geo()},
 /* người dân đội nón lá, có người cầm cờ */
 person:()=>{const m=new MB(true);for(const s of[-1,1])m.add(C(.08,.07,.8,6),0x2a2a2a,{x:s*.1,y:.4});m.add(C(.17,.15,.6,8),0xf4f4f0,{y:1.1});for(const s of[-1,1])m.add(C(.05,.045,.55,5),0xf4f4f0,{x:s*.22,y:1.1,rz:s*.15});
  m.add(S(.11,8,6),0xc89a70,{y:1.52});m.add(new THREE.ConeGeometry(.3,.22,12),0xe8d8a0,{y:1.68});return m.geo()},
 flagger:()=>{const m=new MB(true);m.add(tg('person').clone(),0,{keep:true});m.add(C(.015,.015,1.4,4),0x6a5a3a,{x:.3,y:1.6,z:.1});m.add(B(.02,.3,.46),0xd8261c,{x:.3,y:2.15,z:.33});m.add(B(.022,.3,.46),0x1a7fd0,{x:.3,y:1.85,z:.33});return m.geo()},
 boat:()=>{const m=new MB(true);m.add(lathe([[0,.06],[.8,.1],[1.05,.35],[1.1,.52]],16),0x8a6a40,{t:ATL.thatch});m.add(lathe([[1.05,.52],[1.0,.35],[.76,.15],[0,.11]],16),0x6a5030,{t:ATL.thatch});m.add(new THREE.TorusGeometry(1.08,.04,4,18).rotateX(PI/2),0x4a3a22,{y:.52});return m.geo()},
 /* một hàng ruộng lúa hai bên đường (bờ ruộng ở mép ô) */
 paddy:()=>{const m=new MB(true);for(const s of[-1,1])for(let k=0;k<3;k++)m.add(B(15,.08,5),0xffffff,{x:s*(16+k*15.2),y:.04,t:ATL.rice});return m.geo()},
 /* xác xe M113 bỏ lại ven đường */
 apc:()=>{const m=new MB(true),c=(x,y,z)=>fbm(x*2+z,y*3,3)>.5?0x6a3a20:0x2e2a26;m.add(side([[2.4,.4],[2.6,1.0],[2.2,1.8],[-2.4,1.8],[-2.4,.4]],2.6),0,{cf:c});for(const s of[-1,1])m.add(B(.4,.7,4.8),0x1e1c1a,{x:s*1.35,y:.4});m.add(C(.25,.3,.4,8),0x2a2622,{x:.6,y:2.0,z:-.5});return m.geo()},
};
function shopG(fl,sg){const m=new MB(true),H=fl*3.4,W=4.6;m.add(B(W,H,10),0xffffff,{y:H/2,z:-5,t:ATL.plaster});m.add(B(W-.6,2.8,.08),0xffffff,{y:1.5,z:.04,t:ATL.shopfront});
 for(const s of[-1,1])m.add(B(.3,H,.3),0xf4f0e6,{x:s*(W/2-.15),y:H/2,z:.12,t:ATL.plaster});m.add(B(W,.08,1.5),0xffffff,{y:3.0,z:.72,rx:.2,t:ATL.tin});m.add(B(W-.4,.75,.1),0xffffff,{y:3.55,z:.16,t:sg});
 for(let f=1;f<fl;f++){const y=f*3.4;for(const s of[-1,1])m.add(B(1.15,1.6,.06),0xffffff,{x:s*1.05,y:y+1.6,z:.04,t:ATL.window});m.add(B(W,.12,.9),0xd8d0c0,{y:y+.12,z:.45});m.add(B(W,.06,.06),0x2a2a28,{y:y+1.0,z:.88});for(let k=0;k<12;k++)m.add(B(.03,.85,.03),0x2a2a28,{x:-W/2+.2+k*.385,y:y+.55,z:.88})}
 const trim=fl===2?0x24706c:0xab4a32;
 for(let i=0;i<13;i++)m.add(B(.35,.27,.07),i%2?0xffedc0:trim,{x:(i-6)*.35,y:2.73,z:1.44});
 for(let f=1;f<fl;f++)for(const side of [-1,1]){
  const y=f*3.4,x=side*1.05;
  for(const edge of [-1,1])m.add(B(.36,1.65,.08),trim,{x:x+edge*.78,y:y+1.6,z:.11});
  m.add(B(1.05,.27,.32),0xb26949,{x,y:y+.33,z:.62});
  for(let j=-1;j<=1;j++)m.add(blobG(.23,0,.25,j+4),0x4d8035,{x:x+j*.3,y:y+.56,z:.66});
 }
 m.add(B(W,.7,.22),0xf0ebe0,{y:H+.35,z:-.1,t:ATL.plaster});m.add(B(W,.12,.3),0xd8d0c0,{y:H-.3,z:0});m.add(C(.5,.5,1.1,10),0x9a9a94,{x:1.2,y:H+.55,z:-6});return m.geo()}
const TG={};function tg(k){return TG[k]||(TG[k]=TREE[k]())}
/* biển báo bên đường */
function signBoard(lines,bg,fg){const g=new THREE.Group(),pm=mat(0x6b5235);mk(C(.1,.12,4,6),pm,g,-1.7,2,0);mk(C(.1,.12,4,6),pm,g,1.7,2,0);
 mk(B(4.4,1.8,.12),new THREE.MeshStandardMaterial({map:textTex(lines,512,210,bg,fg),roughness:.8}),g,0,3.5,0);shadowAll(g);return g}
