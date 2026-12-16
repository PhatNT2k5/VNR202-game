'use strict';
/* Về Dinh Độc Lập · bản 2. Toàn bộ model, texture, âm thanh đều tự dựng bằng mã, không dùng asset bên ngoài. */
const $=s=>document.querySelector(s);
const V3=THREE.Vector3,PI=Math.PI,UP=new THREE.Vector3(0,1,0),ZERO=new THREE.Vector3();
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const rndv=k=>new V3(rnd(-k,k),rnd(-k,k),rnd(-k,k));
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k;
const sstep=(a,b,v)=>{const k=clamp((v-a)/(b-a),0,1);return k*k*(3-2*k)};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const LANES1=[-4.5,-1.5,1.5,4.5],LANES3=[-3,0,3];

/* ================= TRẠNG THÁI, RENDERER ================= */
const G={name:'',id:'',score:0,parts:[0,0,0],si:0,sound:true};
let scene=null,cam=null,fx=null,stage=null,paused=false,last=0,sun=null;
const shk={a:0,t:0};
const R=new THREE.WebGLRenderer({canvas:$('#c'),antialias:true,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));
R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.15;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const ANI=Math.min(8,R.capabilities.getMaxAnisotropy()||1);

/* ================= NHIỄU (vẽ texture, địa hình) ================= */
function hash(x,y){const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)}
function vn(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);const a=hash(xi,yi),b=hash(xi+1,yi),c=hash(xi,yi+1),d=hash(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function fbm(x,y,o){let s=0,a=.5,f=1,n=0;for(let i=0;i<(o||4);i++){s+=a*vn(x*f,y*f);n+=a;f*=2;a*=.5}return s/n}
function vnp(x,y,px,py){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);const X0=((xi%px)+px)%px,X1=(X0+1)%px,Y0=((yi%py)+py)%py,Y1=(Y0+1)%py;const a=hash(X0,Y0),b=hash(X1,Y0),c=hash(X0,Y1),d=hash(X1,Y1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function tn(u,v,px,py,o){let s=0,a=.5,f=1,n=0;for(let i=0;i<o;i++){s+=a*vnp(u*px*f,v*py*f,px*f,py*f);n+=a;a*=.5;f*=2}return s/n}

/* ================= TEXTURE TỰ VẼ ================= */
function wrapTex(c,rep,raw){const t=new THREE.CanvasTexture(c);if(!raw)t.encoding=THREE.sRGBEncoding;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANI;return t}
function ctex(w,h,f,rep,raw){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return wrapTex(c,rep,raw)}
function ptex(w,h,f,rep,raw){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),id=x.createImageData(w,h),d=id.data;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const o=f(i/w,j/h),k=(j*w+i)*4;d[k]=o[0];d[k+1]=o[1];d[k+2]=o[2];d[k+3]=o[3]==null?255:o[3]}
 x.putImageData(id,0,0);return wrapTex(c,rep,raw)}
function starPath(x,cx,cy,r,c){x.fillStyle=c;x.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,rr=i%2?r*.382:r;x.lineTo(cx+rr*Math.cos(a),cy+rr*Math.sin(a))}x.closePath();x.fill()}
function textTex(lines,w,h,bg,fg){return ctex(w,h,x=>{if(bg){x.fillStyle=bg;x.fillRect(0,0,w,h);x.strokeStyle=fg;x.lineWidth=6;x.strokeRect(8,8,w-16,h-16)}x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';lines.forEach((l,i)=>{x.font=l[1];x.fillText(l[0],w/2,h*(i+1)/(lines.length+1))})})}
const TX={};
TX.soft=ctex(64,64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,255,255,.7)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)},false,true);
TX.smoke=ptex(128,128,(u,v)=>{const dx=u-.5,dy=v-.5,r=Math.sqrt(dx*dx+dy*dy)*2,n=fbm(u*5+11,v*5+3,4);const a=clamp((1-r)*1.7,0,1)*clamp(n*1.9-.25,0,1);const c=190+n*65;return[c,c,c,a*255]},false,true);
TX.cloud=ptex(256,128,(u,v)=>{const dx=(u-.5)*2,dy=(v-.58)*2.5,r=Math.sqrt(dx*dx+dy*dy),n=fbm(u*6,v*3+7,5);const a=clamp((1-r)*1.3+n*.9-.6,0,1);const c=200+50*(1-v);return[c,c,c,a*235]},false,true);
TX.ring=ctex(128,128,x=>{x.strokeStyle='#ff3b30';x.lineWidth=6;x.beginPath();x.arc(64,64,50,0,PI*2);x.stroke();x.lineWidth=8;for(let k=0;k<4;k++){const a=k*PI/2;x.beginPath();x.moveTo(64+Math.cos(a)*38,64+Math.sin(a)*38);x.lineTo(64+Math.cos(a)*62,64+Math.sin(a)*62);x.stroke()}x.fillStyle='#ff3b30';x.beginPath();x.arc(64,64,5,0,PI*2);x.fill()},false,true);
/* đường đất đỏ Trường Sơn: 14 m, 4 làn, vệt bánh xe */
TX.dirt=ptex(256,512,(u,v)=>{const xm=(u-.5)*14,n=tn(u,v,6,12,4),n2=tn(u,v,24,48,2);let r=132+n*64-32,g=80+n*38-19,b=50+n*24-12;let rut=0;
 for(const lc of LANES1)for(const o of[-.95,.95]){const dx=(xm-lc-o)/.3;rut=Math.max(rut,Math.exp(-dx*dx))}
 const k=1-rut*.36-(n2-.5)*.34+(hash(u*620,v*1220)-.5)*.15;r*=k;g*=k;b*=k;const e=sstep(5.8,7,Math.abs(xm));r=lerp(r,64,e*.7);g=lerp(g,70,e*.7);b=lerp(b,38,e*.7);
 if(hash(u*977,v*1531)>.985){r+=40;g+=34;b+=28}return[r,g,b]},true);
/* đường nhựa quốc lộ: 10 m, 3 làn */
TX.asph=ptex(256,512,(u,v)=>{const xm=(u-.5)*10,n=tn(u,v,8,16,4),n2=tn(u,v,2,4,2);const c=88+n*42-21+(hash(u*512,v*1024)-.5)*23-(n2>.62?16:0);let r=c,g=c,b=c*.96;
 if((v*10%1)<.45)for(const lx of[-1.5,1.5])if(Math.abs(xm-lx)<.08){r=g=196;b=172}
 for(const lx of[-4.65,4.65])if(Math.abs(xm-lx)<.07){r=g=190;b=168}
 if(hash(u*733,v*911)>.975){r+=18;g+=18;b+=18}return[r,g,b]},true);
TX.field=ptex(256,256,(u,v)=>{const n=tn(u,v,4,4,5),m=tn(u,v,32,32,2);const c=clamp(140+n*90+m*28,0,255);return[c,c,c]},true);
TX.rice=ptex(256,256,(u,v)=>{const n=tn(u,v,4,4,4),m=tn(u,v,16,16,2);const dk=Math.min(u,1-u,v,1-v)<.03;
 if(dk)return[124+n*30,108+n*24,70+n*16];const row=(Math.floor(u*48)%2)?1:.86;const wet=n<.42;
 return wet?[70*row+m*20,110*row+m*20,78*row+m*16]:[112*row+m*30,156*row+m*30,62*row+m*16]},true);
/* hố bom: lòng hố tối, gờ đất đỏ hắt lên, tia đất văng */
TX.crater=ptex(256,256,(u,v)=>{const dx=u-.5,dy=v-.5,r=Math.sqrt(dx*dx+dy*dy)*2,an=Math.atan2(dy,dx),n=fbm(u*8,v*8,4);let col,a=1;
 if(r<.56){const k=r/.56;col=[lerp(18,82,k*k),lerp(13,54,k*k),lerp(9,34,k*k)]}
 else if(r<.78){const k=(r-.56)/.22,L=1-Math.abs(k-.45)*1.4;col=[122+L*56,80+L*38,46+L*22]}
 else{const ray=.5+.5*Math.sin(an*9+n*5)*Math.sin(an*5.3+1.7),k=(r-.78)/.22;a=clamp((1-k)*(.35+.65*ray)*(.6+n*.8),0,1);col=[108,72,44]}
 const f=.8+n*.4;return[col[0]*f,col[1]*f,col[2]*f,a*255]});
TX.flag=ctex(300,200,(x,w,h)=>{x.fillStyle='#da251d';x.fillRect(0,0,w,h/2);x.fillStyle='#1a7fd0';x.fillRect(0,h/2,w,h/2);starPath(x,w/2,h/2,h*.3,'#ffde00')});
TX.flagOld=ctex(300,200,(x,w,h)=>{x.fillStyle='#f6c90e';x.fillRect(0,0,w,h);x.fillStyle='#d21f26';const s=h/15;for(const k of[-2,0,2])x.fillRect(0,h/2+k*s-s/2,w,s)});
TX.win=ctex(128,128,(x,w,h)=>{x.fillStyle='#e9e5da';x.fillRect(0,0,w,h);for(let i=0;i<2;i++)for(let j=0;j<2;j++){const g=x.createLinearGradient(0,j*64,0,j*64+60);g.addColorStop(0,'#5c7684');g.addColorStop(.5,'#2c3d47');g.addColorStop(1,'#1e2a31');x.fillStyle=g;x.fillRect(i*64+5,j*64+5,54,54)}},true);
function icon(bg,draw){return ctex(128,128,x=>{x.fillStyle=bg;x.beginPath();x.arc(64,64,58,0,PI*2);x.fill();x.lineWidth=6;x.strokeStyle='#fff';x.stroke();x.fillStyle='#fff';x.strokeStyle='#fff';draw(x)})}
TX.iShield=icon('#2e7d32',x=>{x.beginPath();x.moveTo(64,24);x.lineTo(96,36);x.lineTo(92,72);x.quadraticCurveTo(84,96,64,106);x.quadraticCurveTo(44,96,36,72);x.lineTo(32,36);x.closePath();x.fill()});
TX.iBoost=icon('#e08a00',x=>{x.beginPath();x.moveTo(72,18);x.lineTo(38,70);x.lineTo(62,70);x.lineTo(54,110);x.lineTo(90,56);x.lineTo(66,56);x.closePath();x.fill()});
TX.iCargo=icon('#8d3b1c',x=>{x.fillRect(32,44,64,48);x.fillStyle='#8d3b1c';x.fillRect(36,48,56,40);x.fillStyle='#fff';x.fillRect(32,62,64,6);x.fillRect(61,44,6,48)});

/* bộ texture chung 4x4 ô (vẽ bằng mã): ngói, tường vôi, gỗ, rơm, cửa sổ, cửa, mặt tiền tiệm, biển hiệu, gạch, vỏ cây, ruộng, tôn, biển 2, cột cây số, vết bẩn, trắng */
const ATL={tile:0,plaster:1,wood:2,thatch:3,window:4,door:5,shopfront:6,sign:7,brick:8,bark:9,rice:10,tin:11,sign2:12,km:13,grime:14,plain:15};
TX.atlas=ctex(1024,1024,(x)=>{const S=256,cell=(c,f)=>{x.save();x.translate((c%4)*S,Math.floor(c/4)*S);x.beginPath();x.rect(0,0,S,S);x.clip();f(x);x.restore()};
 const noise=(n,cols,sz)=>{for(let i=0;i<n;i++){x.fillStyle=pick(cols);x.globalAlpha=rnd(.05,.25);const r=rnd(1,sz);x.fillRect(rnd(0,S),rnd(0,S),r,r)}x.globalAlpha=1};
 cell(0,()=>{x.fillStyle='#a04a2a';x.fillRect(0,0,S,S);for(let r=0;r<16;r++){const y=r*16;for(let k=-1;k<14;k++){const xx=k*20+(r%2)*10;const g=x.createLinearGradient(0,y,0,y+16);g.addColorStop(0,'#b85a34');g.addColorStop(.7,'#94442a');g.addColorStop(1,'#5a2818');x.fillStyle=g;x.fillRect(xx+1,y,18,15)}}noise(400,['#3a4a2a','#2a1a10','#d0a070'],10)});
 cell(1,()=>{x.fillStyle='#e6dab4';x.fillRect(0,0,S,S);noise(900,['#c8b890','#a89870','#f4ecd0','#8a8060'],18);const g=x.createLinearGradient(0,S*.75,0,S);g.addColorStop(0,'rgba(90,80,50,0)');g.addColorStop(1,'rgba(90,80,50,.45)');x.fillStyle=g;x.fillRect(0,0,S,S);x.strokeStyle='rgba(80,70,50,.35)';x.lineWidth=1;for(let i=0;i<4;i++){x.beginPath();let px=rnd(0,S),py=rnd(0,S);x.moveTo(px,py);for(let k=0;k<6;k++){px+=rnd(-12,12);py+=rnd(4,12);x.lineTo(px,py)}x.stroke()}});
 cell(2,()=>{for(let i=0;i<8;i++){x.fillStyle=pick(['#6b4a2e','#5e4028','#7a5634','#664630']);x.fillRect(i*32,0,31,S);x.strokeStyle='rgba(30,18,8,.35)';for(let k=0;k<5;k++){x.beginPath();const xx=i*32+rnd(3,28);x.moveTo(xx,0);x.bezierCurveTo(xx+rnd(-4,4),S*.3,xx+rnd(-4,4),S*.6,xx,S);x.stroke()}}x.fillStyle='#2a1a0e';for(let i=0;i<8;i++)x.fillRect(i*32+31,0,1,S)});
 cell(3,()=>{x.fillStyle='#9a8048';x.fillRect(0,0,S,S);for(let i=0;i<1800;i++){x.strokeStyle=pick(['#c0a060','#7a6030','#b09050','#5a4820']);x.globalAlpha=.6;x.beginPath();const xx=rnd(0,S),yy=rnd(0,S);x.moveTo(xx,yy);x.lineTo(xx+rnd(-2,2),yy+rnd(10,22));x.stroke()}x.globalAlpha=1;for(let r=1;r<5;r++){x.fillStyle='rgba(40,30,10,.35)';x.fillRect(0,r*S/5,S,3)}});
 cell(4,()=>{x.fillStyle='#e0d4ae';x.fillRect(0,0,S,S);x.fillStyle='#4a3a28';x.fillRect(28,20,200,216);for(const s of[0,1]){x.fillStyle=pick(['#3d6e6a','#3a5e7a','#4a7a4a']);x.fillRect(34+s*98,26,92,204);x.fillStyle='rgba(0,0,0,.35)';for(let k=0;k<20;k++)x.fillRect(38+s*98,32+k*10,84,3)}x.fillStyle='#d8ccaa';x.fillRect(20,236,216,14)});
 cell(5,()=>{x.fillStyle='#5a3a22';x.fillRect(0,0,S,S);for(const s of[0,1])for(let k=0;k<3;k++){x.strokeStyle='#3a2414';x.lineWidth=5;x.strokeRect(18+s*118,16+k*80,102,70);x.fillStyle='rgba(255,220,160,.06)';x.fillRect(24+s*118,22+k*80,90,58)}x.fillStyle='#2a1a0e';x.fillRect(126,0,4,S);x.fillStyle='#c0a040';x.fillRect(112,128,10,10);x.fillRect(134,128,10,10)});
 cell(6,()=>{x.fillStyle='#1e1a16';x.fillRect(0,0,S,S);x.fillStyle='#8a8478';for(let k=0;k<6;k++)x.fillRect(0,k*7,S,5);for(let r=0;r<4;r++){x.fillStyle='#4a3a2a';x.fillRect(10,70+r*45,236,5);for(let i=0;i<22;i++){x.fillStyle=pick(['#c84a2a','#e8c040','#3a8a4a','#e8e0d0','#4a6ab0','#a0602a']);x.fillRect(14+i*10.5,52+r*45,8,rnd(8,17))}}});
 const sign=(t,bg,fg)=>()=>{x.fillStyle=bg;x.fillRect(0,0,S,S);x.fillStyle=fg;x.font='800 92px "Saira Condensed", Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(t,S/2,S/2+4);noise(300,['#000','#fff'],6)};
 cell(7,sign('TẠP HÓA','#b8302a','#f8e8b0'));cell(12,sign('TIỆM MAY','#2a5a8a','#f4f0e0'));
 cell(8,()=>{x.fillStyle='#d8ccb4';x.fillRect(0,0,S,S);for(let r=0;r<16;r++)for(let k=-1;k<5;k++){x.fillStyle=pick(['#8a3e2a','#9a4a30','#7a3624','#a85438']);x.fillRect(k*64+(r%2)*32+2,r*16+2,60,13)}noise(300,['#3a2a1a','#c0a080'],8)});
 cell(9,()=>{x.fillStyle='#6a5e4e';x.fillRect(0,0,S,S);for(let i=0;i<60;i++){x.strokeStyle=pick(['#4a4034','#847866','#3a3228']);x.lineWidth=rnd(1,4);x.beginPath();const xx=rnd(0,S);x.moveTo(xx,0);x.bezierCurveTo(xx+rnd(-10,10),S*.3,xx+rnd(-10,10),S*.7,xx+rnd(-6,6),S);x.stroke()}});
 cell(10,()=>{x.fillStyle='#4a6a3a';x.fillRect(0,0,S,S);for(let i=0;i<S;i+=8){x.fillStyle=pick(['#7aa448','#6a9440','#88b050']);x.fillRect(i,0,4,S)}noise(200,['#3a5a6a','#2a4a5a'],30);x.fillStyle='#8a7a50';x.fillRect(0,0,S,10);x.fillRect(0,0,10,S)});
 cell(11,()=>{for(let i=0;i<S;i+=8){const g=x.createLinearGradient(i,0,i+8,0);g.addColorStop(0,'#8a8a84');g.addColorStop(.5,'#c0c0b8');g.addColorStop(1,'#6a6a64');x.fillStyle=g;x.fillRect(i,0,8,S)}noise(500,['#8a4a20','#6a3a18','#a0602a'],14)});
 cell(13,()=>{x.fillStyle='#ecebe4';x.fillRect(0,0,S,S);x.fillStyle='#c0262a';x.beginPath();x.moveTo(0,90);x.lineTo(0,40);x.arc(S/2,90,S/2,PI,0);x.lineTo(S,90);x.fill();x.fillStyle='#1a1a1a';x.font='800 46px "Saira Condensed", Arial';x.textAlign='center';x.fillText('QL1',S/2,150);x.font='700 34px "Be Vietnam Pro", Arial';x.fillText('SÀI GÒN',S/2,200)});
 cell(14,()=>{x.fillStyle='#e8e8e8';x.fillRect(0,0,S,S);noise(1500,['#9a9a9a','#bababa','#ffffff','#7a7a7a'],10);for(let i=0;i<40;i++){x.fillStyle='rgba(60,50,40,.12)';x.fillRect(rnd(0,S),rnd(0,S),rnd(2,5),rnd(20,80))}});
 cell(15,()=>{x.fillStyle='#fff';x.fillRect(0,0,S,S)});
});
function atlasUV(g,cell){const uv=g.attributes.uv,c=cell%4,r=Math.floor(cell/4),u0=c/4+.006,du=.25-.012,v0=1-(r+1)/4+.006,dv=.25-.012;for(let i=0;i<uv.count;i++){const u=cell===15?.5:clamp(uv.getX(i),0,1),v=cell===15?.5:clamp(uv.getY(i),0,1);uv.setXY(i,u0+u*du,v0+v*dv)}return g}
/* phủ vết bẩn toàn khối (xe cộ): chiếu 3 mặt rồi đưa vào ô grime */
function grimeUV(g,size){const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),az=Math.abs(n.getZ(i));let u,v;if(az>.5){u=p.getX(i);v=p.getY(i)}else if(ax>.5){u=p.getZ(i);v=p.getY(i)}else{u=p.getX(i);v=p.getZ(i)}uv.setXY(i,u/size+.5,v/size+.5)}return atlasUV(g,ATL.grime)}
const AM=o=>VM(Object.assign({map:TX.atlas,roughness:.92},o||{}));

/* ================= DỰNG HÌNH: gộp khối, tô màu từng mặt ================= */
const LIN=c=>new THREE.Color(c).convertSRGBToLinear();
const mat=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:LIN(c),roughness:.85,metalness:.05},o||{}));
const VM=o=>new THREE.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:.85,metalness:.05},o||{}));
const B=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
const C=(rt,rb,h,s,open)=>new THREE.CylinderGeometry(rt,rb,h,s||12,1,!!open);
const S=(r,ws,hs)=>new THREE.SphereGeometry(r,ws||12,hs||8);
const v2=p=>new THREE.Vector2(p[0],p[1]);
function ext(pts,depth,bev){const g=new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(v2)),{depth,bevelEnabled:!!bev,bevelSize:bev||0,bevelThickness:bev||0,bevelSegments:1,curveSegments:6});g.translate(0,0,-depth/2);return g}
/* mặt cắt dọc: x của hình = hướng tiến (về -z), đùn theo bề rộng x */
const side=(pts,w)=>ext(pts,w).rotateY(PI/2);
function lathe(pts,seg){return new THREE.LatheGeometry(pts.map(v2),seg||16)}
function blobG(r,det,jit,seed){const g=new THREE.IcosahedronGeometry(r,det==null?1:det),p=g.attributes.position;seed=seed||0;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+jit*(hash(x*3.1/r+y*1.7/r+seed,z*2.3/r-y*.7/r+seed*.37)-.5)*2;p.setXYZ(i,x*f,y*f,z*f)}g.computeVertexNormals();return g}
function triUV(g,su,sv){const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),az=Math.abs(n.getZ(i));if(az>.5)uv.setXY(i,p.getX(i)/su,p.getY(i)/sv);else if(ax>.5)uv.setXY(i,p.getZ(i)/su,p.getY(i)/sv);else uv.setXY(i,p.getX(i)/su,p.getZ(i)/sv)}return g}
const _m4=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_s=new V3(),_p=new V3(),_c=new THREE.Color();
class MB{
 constructor(atlas){this.g=[];this.atl=!!atlas}
 add(geo,col,o){o=o||{};const g=geo.index?geo.toNonIndexed():geo.clone();
  if(o.q)_q.copy(o.q);else{_e.set(o.rx||0,o.ry||0,o.rz||0);_q.setFromEuler(_e)}
  const s=o.s||1;_s.set((o.sx||1)*s,(o.sy||1)*s,(o.sz||1)*s);_p.set(o.x||0,o.y||0,o.z||0);_m4.compose(_p,_q,_s);g.applyMatrix4(_m4);
  if(o.uv)triUV(g,o.uv[0],o.uv[1]);if(this.atl){if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));atlasUV(g,o.t==null?15:o.t)}
  if(o.keep&&g.attributes.color){this.g.push(g);return this}
  const pos=g.attributes.position,n=pos.count,ca=new Float32Array(n*3),base=LIN(col),vary=o.vary==null?.06:o.vary;
  for(let i=0;i<n;i+=3){const f=1+rnd(-vary,vary);for(let k=0;k<3&&i+k<n;k++){const j=i+k;const c=o.cf?_c.copy(LIN(o.cf(pos.getX(j),pos.getY(j),pos.getZ(j)))):base;ca[j*3]=c.r*f;ca[j*3+1]=c.g*f;ca[j*3+2]=c.b*f}}
  g.setAttribute('color',new THREE.BufferAttribute(ca,3));if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*2),2));
  this.g.push(g);return this}
 geo(){return mergeG(this.g)}
 mesh(m,noShadow){const me=new THREE.Mesh(this.geo(),m||VM());if(!noShadow)me.castShadow=me.receiveShadow=true;return me}
}
function mergeG(gs){let n=0;gs.forEach(g=>n+=g.attributes.position.count);const P=new Float32Array(n*3),N=new Float32Array(n*3),Cc=new Float32Array(n*3),U=new Float32Array(n*2);let o=0;
 for(const g of gs){const c=g.attributes.position.count;P.set(g.attributes.position.array,o*3);if(g.attributes.normal)N.set(g.attributes.normal.array,o*3);if(g.attributes.color)Cc.set(g.attributes.color.array,o*3);else Cc.fill(1,o*3,(o+c)*3);if(g.attributes.uv)U.set(g.attributes.uv.array,o*2);o+=c}
 const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(P,3));r.setAttribute('normal',new THREE.BufferAttribute(N,3));r.setAttribute('color',new THREE.BufferAttribute(Cc,3));r.setAttribute('uv',new THREE.BufferAttribute(U,2));r.computeBoundingSphere();return r}
/* thanh nối 2 điểm (giàn cầu, khung) */
const _z=new V3(0,0,1);
function beam(mb,a,b,t,col){const d=new V3().subVectors(b,a),L=d.length();const q=new THREE.Quaternion().setFromUnitVectors(_z,d.normalize());mb.add(B(t,t,L),col,{x:(a.x+b.x)/2,y:(a.y+b.y)/2,z:(a.z+b.z)/2,q})}
function mk(geo,m,p,x,y,z){const o=new THREE.Mesh(geo,m);o.position.set(x||0,y||0,z||0);if(p)p.add(o);return o}
function shadowAll(o,cast,recv){o.traverse(c=>{if(c.isMesh&&!c.isInstancedMesh){c.castShadow=cast!==false;c.receiveShadow=recv!==false}});return o}
function makeFlag(w,h,tex){const g=new THREE.PlaneGeometry(w,h,14,7).translate(w/2,0,0);
 const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:tex||TX.flag,side:THREE.DoubleSide,roughness:.9}));const base=g.attributes.position.array.slice();
 m.userData.wave=t=>{const a=g.attributes.position.array;for(let i=0;i<a.length;i+=3){const x=base[i];a[i+2]=Math.sin(x*(6.2/w)-t*7)*.1*x;a[i+1]=base[i+1]-x*.025*(1+Math.sin(t*3))}g.attributes.position.needsUpdate=true;g.computeVertexNormals()};
 return m}

/* ================= BẦU TRỜI, MÂY ================= */
// Mây chiếu lên vòm trời. Dùng lại bản đồ nhiễu giữa các cảnh.
const skyNoise=ptex(256,256,(u,v)=>{
 const n=255*tn(u,v,6,6,5);
 return [n,n,n];
},true,true);
function makeSky(top,mid,bot,sd,sc,pw){
 const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
 uniforms:{top:{value:new THREE.Color(top)},mid:{value:new THREE.Color(mid)},bot:{value:new THREE.Color(bot)},sd:{value:sd.clone().normalize()},sc:{value:new THREE.Color(sc)},pw:{value:pw||300},weather:{value:skyNoise}},
 vertexShader:'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:`
 uniform vec3 top,mid,bot,sd,sc;
 uniform float pw;
 uniform sampler2D weather;
 varying vec3 vP;
 void main(){
   vec3 ray=normalize(vP);
   float h=ray.y, s=max(dot(ray,sd),0.);
   float night=1.-step(.3,mid.r);
   vec3 c=mix(mid,top,pow(max(0.,h),.55));
   c=mix(c,bot,clamp(-h*5.,0.,1.));
   vec2 uv=ray.xz*.105/(max(h,0.)+.08);
   float n=texture2D(weather,uv).r*.76+texture2D(weather,uv*3.7).r*.24;
   float rim=texture2D(weather,uv+sd.xz*.012).r;
   float cover=smoothstep(.44,.67,n)*smoothstep(.0,.17,h);
   vec3 shade=mix(mid*.76,sc,clamp(.48+(n-rim)*1.6+.46*pow(s,6.),0.,1.));
   c=mix(c,shade*mix(1.,.34,night),cover*.86);
   c+=sc*(.16*pow(s,9.)+.48*pow(s,pw*.24))*(1.-cover*.8);
   c+=sc*(1.-smoothstep(.016,.019,length(ray-sd)));
   gl_FragColor=vec4(c,1.);
 }`});
 const s=new THREE.Mesh(new THREE.SphereGeometry(1500,32,16),m);s.renderOrder=-10;s.frustumCulled=false;scene.add(s);scene.userData.sky=s;return s}
function clouds(n,yr,rr,col,op,zc){const a=[];for(let i=0;i<n;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:TX.cloud,color:col,transparent:true,opacity:op*rnd(.6,1),depthWrite:false,fog:false}));
 const an=rnd(-PI*.85,-PI*.15),r=rnd(rr[0],rr[1]);sp.position.set(Math.cos(an)*r,rnd(yr[0],yr[1]),Math.sin(an)*r+(zc||0));const w=rnd(160,340);sp.scale.set(w,w*.42,1);scene.add(sp);a.push(sp)}return a}
function stars(n,col){const p=[];for(let i=0;i<n;i++){const a=rnd(0,PI*2),e=rnd(.05,1.4);p.push(Math.cos(a)*Math.cos(e)*1300,Math.sin(e)*1300,Math.sin(a)*Math.cos(e)*1300)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const s=new THREE.Points(g,new THREE.PointsMaterial({color:col||0xdde6ff,size:1.5,sizeAttenuation:false,fog:false,transparent:true,opacity:.85}));s.frustumCulled=false;scene.add(s);return s}
/* dãy núi xa bao quanh (chạy theo camera) */
function ridges(layers){const g=new THREE.Group();layers.forEach((L,li)=>{const N=160,pos=[],idx=[];for(let i=0;i<=N;i++){const a=-PI+i/N*PI*2,h=L.h*(.35+fbm(i*L.f+li*13,li*7.1,4)*1.2);const x=Math.cos(a)*L.r,z=Math.sin(a)*L.r;pos.push(x,-30,z,x,h,z);if(i<N){const k=i*2;idx.push(k,k+2,k+1,k+1,k+2,k+3)}}
 const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));ge.setIndex(idx);const m=new THREE.Mesh(ge,new THREE.MeshBasicMaterial({color:L.c,fog:false,side:THREE.DoubleSide}));m.renderOrder=-9;m.frustumCulled=false;g.add(m)});scene.add(g);scene.userData.ridges=g;return g}

/* ================= ÁNH SÁNG ================= */
function lights(sky,gnd,hi,sc,si,dir,sh){scene.add(new THREE.HemisphereLight(sky,gnd,hi));const d=new THREE.DirectionalLight(sc,si);d.userData.dir=dir.clone().normalize().multiplyScalar(90);d.position.copy(d.userData.dir);scene.add(d,d.target);
 // Ánh sáng hắt từ phía đối diện giúp tách hình khối khỏi nền.
 const fill=new THREE.DirectionalLight(si<1?0x849fd6:0xbcdcff,.36);
 fill.position.set(-dir.x,.28,-dir.z);scene.add(fill);
 if(sh){d.castShadow=true;d.shadow.mapSize.set(2048,2048);const c=d.shadow.camera;c.left=-sh;c.right=sh;c.top=sh;c.bottom=-sh;c.near=1;c.far=260;d.shadow.bias=-.0006;d.shadow.normalBias=.04}sun=d;return d}
function sunFollow(x,y,z){if(!sun)return;sun.target.position.set(x,y,z);sun.position.copy(sun.target.position).add(sun.userData.dir)}

/* ================= TRANG TRÍ CUỘN THEO QUÃNG ĐƯỜNG (InstancedMesh) ================= */
class Deco{
 constructor(geo,m,n,place,ahead,behind,o){o=o||{};this.place=place;this.A=ahead;this.Bh=behind;this.col=!!o.colored;
  this.im=new THREE.InstancedMesh(geo,m,n);this.im.frustumCulled=false;this.im.castShadow=!!o.cast;this.im.receiveShadow=o.recv!==false;scene.add(this.im);this.it=[];this.o=new THREE.Object3D();
  for(let i=0;i<n;i++){const w=o.grid?-behind+(i+.5)*(ahead+behind)/n:rnd(-behind,ahead);const p=Object.assign({y:0,r:0,s:1},place(w));p.w=w;this.it.push(p);if(this.col)this.im.setColorAt(i,p.c||_c.set(0xffffff))}
  if(this.col&&this.im.instanceColor)this.im.instanceColor.needsUpdate=true;this.upd(0)}
 upd(d,xo){const o=this.o;let cc=false;for(let i=0;i<this.it.length;i++){let p=this.it[i];
   if(p.w-d<-this.Bh){const w=p.w+this.A+this.Bh;p=this.it[i]=Object.assign({y:0,r:0,s:1},this.place(w));p.w=w;if(this.col){this.im.setColorAt(i,p.c||_c.set(0xffffff));cc=true}}
   o.position.set(p.x+(xo?xo(p.w):0),p.y,d-p.w);o.rotation.set(0,p.r,p.rz||0);const s=p.s;o.scale.set(s*(p.sx||1),s*(p.sy||1),s*(p.sx||1));o.updateMatrix();this.im.setMatrixAt(i,o.matrix)}
  this.im.instanceMatrix.needsUpdate=true;if(cc&&this.im.instanceColor)this.im.instanceColor.needsUpdate=true}
}

/* ================= HIỆU ỨNG BOM ĐẠN ================= */
class FX{
 constructor(n){this.pool=[];this.live=[];this.flowZ=0;
  for(let i=0;i<n;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:TX.soft,transparent:true,depthWrite:false}));s.visible=false;s.frustumCulled=false;s.userData={v:new V3(),c0:new THREE.Color(),c1:new THREE.Color()};scene.add(s);this.pool.push(s)}
  this.L=[0,1,2,3].map(()=>{const l=new THREE.PointLight(0xffa040,0,60,1.5);scene.add(l);return{l,t:0,d:1,i:0}});
  this.rg=[];for(let i=0;i<8;i++){const m=new THREE.Mesh(new THREE.RingGeometry(.82,1,40).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:0xffd9a0,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.visible=false;scene.add(m);this.rg.push({m,t:1,d:1,r:1})}}
 spawn(p,o){const s=this.pool.pop();if(!s)return;const u=s.userData;s.visible=true;s.position.copy(p);u.v.copy(o.v||ZERO);u.c0.set(o.c0);u.c1.set(o.c1==null?o.c0:o.c1);u.life=o.life;u.t=0;u.s0=o.s0;u.s1=o.s1==null?o.s0:o.s1;u.a=o.a==null?1:o.a;u.g=o.g||0;u.dr=o.drag||0;u.flow=o.flow!==false;u.rs=o.rs||0;u.fi=o.fadeIn||0;
  s.material.map=o.smoke?TX.smoke:TX.soft;s.material.blending=o.add?THREE.AdditiveBlending:THREE.NormalBlending;s.material.rotation=Math.random()*6;s.scale.set(u.s0,u.s0,1);s.material.color.copy(u.c0);s.material.opacity=u.a;this.live.push(s)}
 flash(p,i,dist,dur,col){let L=this.L[0];for(const x of this.L)if(x.t<L.t)L=x;L.l.position.copy(p);L.l.color.set(col||0xffa040);L.l.distance=dist;L.i=i;L.t=dur;L.d=dur}
 ring(p,r,dur,col){let R0=this.rg[0];for(const x of this.rg)if(x.t/x.d>R0.t/R0.d)R0=x;R0.m.position.copy(p);R0.m.material.color.set(col||0xffd9a0);R0.r=r;R0.t=0;R0.d=dur;R0.m.visible=true}
 update(dt){const fz=this.flowZ*dt;for(let i=this.live.length-1;i>=0;i--){const s=this.live[i],u=s.userData;u.t+=dt;const k=u.t/u.life;if(k>=1){s.visible=false;this.live.splice(i,1);this.pool.push(s);continue}
   u.v.y-=u.g*dt;if(u.dr)u.v.multiplyScalar(Math.max(0,1-u.dr*dt));s.position.addScaledVector(u.v,dt);if(u.flow)s.position.z+=fz;const sc=u.s0+(u.s1-u.s0)*Math.sqrt(k);s.scale.set(sc,sc,1);s.material.rotation+=u.rs*dt;s.material.color.copy(u.c0).lerp(u.c1,Math.min(1,k*1.6));s.material.opacity=u.a*(1-k)*(u.fi?Math.min(1,u.t/u.fi):1)}
  for(const L of this.L){if(L.t>0){L.t-=dt;L.l.intensity=L.i*Math.max(0,L.t/L.d);L.l.position.z+=fz}else L.l.intensity=0}
  for(const r of this.rg){if(!r.m.visible)continue;r.t+=dt;const k=r.t/r.d;if(k>=1){r.m.visible=false;continue}const sc=r.r*(.15+Math.sqrt(k));r.m.scale.set(sc,1,sc);r.m.material.opacity=.7*(1-k);r.m.position.z+=fz}}
}
/* nổ: chớp sáng, cầu lửa, khói cuộn, mảnh văng có trọng lực, sóng xung kích sát đất */
function boom(p,s,vol,o){s=s||1;o=o||{};const N=o.lite?.4:1;fx.flash(p,6*s,50*s,.55,0xffa850);
 for(let i=0;i<10*N;i++)fx.spawn(p.clone().add(rndv(.6*s)),{v:rndv(6*s),life:rnd(.3,.6),s0:1.6*s,s1:6*s,c0:0xffffff,c1:0xff7a1a,add:true,drag:3});
 for(let i=0;i<10*N;i++)fx.spawn(p.clone().add(rndv(1*s)),{v:new V3(rnd(-3,3)*s,rnd(1,5)*s,rnd(-3,3)*s),life:rnd(.6,1.1),s0:2*s,s1:5*s,c0:0xffc060,c1:0x8a2a08,add:true,drag:2});
 for(let i=0;i<14*N;i++)fx.spawn(p.clone().add(rndv(1.4*s)),{v:new V3(rnd(-2.5,2.5)*s,rnd(2,6)*s,rnd(-2.5,2.5)*s),life:rnd(2,4),s0:2.4*s,s1:10*s,c0:o.smokeC||0x6a5a4a,c1:0x1c1a18,a:.85,drag:.9,smoke:true,rs:rnd(-.5,.5),fadeIn:.15});
 for(let i=0;i<16*N;i++)fx.spawn(p,{v:new V3(rnd(-1,1),rnd(.5,1.6),rnd(-1,1)).multiplyScalar(14*s),life:rnd(.6,1.3),s0:.35*s,s1:.1*s,c0:0xfff0a0,c1:0xff5010,add:true,g:20*s});
 if(o.ground){fx.ring(new V3(p.x,.15,p.z),9*s,.7);for(let i=0;i<12*N;i++)fx.spawn(new V3(p.x+rnd(-1,1)*s,.5,p.z+rnd(-1,1)*s),{v:new V3(rnd(-1,1)*4*s,rnd(6,13)*s,rnd(-1,1)*4*s),life:rnd(1.2,2),s0:1.2*s,s1:4*s,c0:o.dirt||0x6b4a30,a:.9,g:12*s,smoke:true})}
 sfx('boom',vol==null?Math.min(1,.45+s*.2):vol)}
function dust(p,s,col){for(let i=0;i<8;i++)fx.spawn(p.clone().add(rndv(.8*s)),{v:new V3(rnd(-2,2),rnd(1,3),rnd(-2,2)).multiplyScalar(s),life:rnd(1,2),s0:1.2*s,s1:4.5*s,c0:col||0x8a7250,a:.6,drag:1,smoke:true})}
function shake(a,t){shk.a=Math.max(shk.t>0?shk.a:0,a);shk.t=Math.max(shk.t,t)}

/* ================= ÂM THANH TỔNG HỢP ================= */
let AC=null,NB=null,lastBoom=0;
function audio(){if(AC)return AC;try{AC=new(window.AudioContext||window.webkitAudioContext)();NB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){AC=null}return AC}
function sfx(k,v){if(!G.sound)return;const a=audio();if(!a)return;v=v==null?1:v;if(SFX2[k]){SFX2[k](v);return}const t=a.currentTime,gn=a.createGain();gn.connect(SFXOUT());
 if(k==='boom'){if(t-lastBoom<.07&&v<.9)return;lastBoom=t;thump(v)}
 if(k==='ok'||k==='bad'||k==='pick'||k==='whistle'){const o=a.createOscillator();o.connect(gn);
  if(k==='whistle'){o.type='sine';o.frequency.setValueAtTime(1500,t);o.frequency.exponentialRampToValueAtTime(420,t+1.4);gn.gain.setValueAtTime(.0001,t);gn.gain.exponentialRampToValueAtTime(.06*v,t+.25);gn.gain.exponentialRampToValueAtTime(.001,t+1.5);o.start(t);o.stop(t+1.55);return}
  if(k==='pick'){o.type='square';o.frequency.setValueAtTime(520,t);o.frequency.exponentialRampToValueAtTime(1300,t+.18);gn.gain.setValueAtTime(.08,t);gn.gain.exponentialRampToValueAtTime(.001,t+.3);o.start(t);o.stop(t+.32);return}
  o.type='triangle';o.frequency.setValueAtTime(k==='ok'?660:220,t);if(k==='ok')o.frequency.setValueAtTime(880,t+.12);gn.gain.setValueAtTime(.22,t);gn.gain.exponentialRampToValueAtTime(.001,t+.45);o.start(t);o.stop(t+.5);return}
 const src=a.createBufferSource(),f=a.createBiquadFilter();src.buffer=NB;src.connect(f);f.connect(gn);
 if(k==='boom'){f.type='lowpass';f.frequency.setValueAtTime(1000,t);f.frequency.exponentialRampToValueAtTime(50,t+1.3);gn.gain.setValueAtTime(.9*v,t);gn.gain.exponentialRampToValueAtTime(.001,t+1.5);src.start(t,Math.random());src.stop(t+1.6)}
 else if(k==='launch'){f.type='bandpass';f.Q.value=.8;f.frequency.setValueAtTime(200,t);f.frequency.exponentialRampToValueAtTime(1500,t+1.6);gn.gain.setValueAtTime(.001,t);gn.gain.exponentialRampToValueAtTime(.5*v,t+.15);gn.gain.exponentialRampToValueAtTime(.001,t+2.2);src.start(t);src.stop(t+2.3)}
 else if(k==='shot'){f.type='lowpass';f.frequency.setValueAtTime(2600,t);f.frequency.exponentialRampToValueAtTime(90,t+.5);gn.gain.setValueAtTime(.85*v,t);gn.gain.exponentialRampToValueAtTime(.001,t+.6);src.start(t);src.stop(t+.7)}
 else if(k==='jet'){f.type='bandpass';f.Q.value=.6;f.frequency.setValueAtTime(300,t);f.frequency.linearRampToValueAtTime(900,t+1.2);f.frequency.linearRampToValueAtTime(220,t+3);gn.gain.setValueAtTime(.001,t);gn.gain.exponentialRampToValueAtTime(.35*v,t+1.1);gn.gain.exponentialRampToValueAtTime(.001,t+3.2);src.start(t);src.stop(t+3.3)}
 else if(k==='flak'){f.type='highpass';f.frequency.value=900;gn.gain.setValueAtTime(.12*v,t);gn.gain.exponentialRampToValueAtTime(.001,t+.12);src.start(t,Math.random());src.stop(t+.14)}
}

/* ================= GIAO DIỆN ================= */
const ov=$('#ov'),card=$('#card');
function setHud(o){if(o.name!=null)$('#stName').firstChild.nodeValue=o.name;if(o.sub!=null)$('#stSub').textContent=o.sub;if(o.date!=null)$('#hDate').firstChild.nodeValue=o.date;if(o.stat!=null)$('#hStat').firstChild.nodeValue=o.stat;if(o.statL!=null)$('#hStatL').textContent=o.statL;if(o.prog!=null)$('#prog').style.width=Math.min(100,o.prog*100)+'%';$('#hScore').firstChild.nodeValue=G.score}
let toastT=0;function toast(m,c){const t=$('#toast');t.textContent=m;t.style.color=c||'#fff';t.style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>t.style.opacity=0,1300)}
function caption(m){const c=$('#cap');if(!m){c.style.opacity=0;return}c.textContent=m;c.style.opacity=1}
function addScore(n){if(G.locked)return;if(n>0)n=Math.round(n*cMult());G.score=Math.max(0,G.score+n);G.parts[G.si]+=n;$('#hScore').firstChild.nodeValue=G.score}
const COARSE=!!(window.matchMedia&&matchMedia('(pointer: coarse)').matches);
function pad(m){$('#pad').classList.toggle('on',!!m&&COARSE);const lr=m==='lr'||m==='lrf';$('#bL').style.display=$('#bR').style.display=lr?'':'none';$('#bF').style.display=(m==='fire'||m==='lrf'||m==='gas')?'':'none';$('#bF').textContent=m==='gas'?'GA':'BẮN'}
function openCard(html,nf,force){if(G.locked&&!force)return;card.innerHTML=html;ov.classList.add('on');if(/HOÀN THÀNH|CHIẾN DỊCH HỒ CHÍ MINH/.test(html))sfx('win');paused=true;const b=card.querySelector('button');if(b&&!nf)setTimeout(()=>b.focus(),30)}
function closeCard(){if(G.locked)return;ov.classList.remove('on');paused=false}
function intro(tag,title,html,cb){if(ADM.autoQ){setTimeout(()=>{if(cb)cb()},0);return}openCard(`<div class="tag">${tag}</div><h2>${title}</h2>${html}<div class="row"><button id="cGo">Bắt đầu</button></div>`);$('#cGo').onclick=()=>{closeCard();if(cb)cb()}}
function ask(q,tag,cb){if(ADM.autoQ||performance.now()<ADM.skipUntil){setTimeout(()=>cb(true),0);return}
 paused=true;const order=shuffle(q[1].map((a,i)=>({a,i})));const LIM=15;const t0=performance.now();let done=false;
 openCard(`<div class="tag">${tag} · 15 GIÂY</div><h3 id="qq"></h3><div class="timer"><i id="tb"></i></div><div class="opts">${order.map((o,k)=>`<button data-k="${k}"></button>`).join('')}</div><p class="note" id="fb">Trả lời càng nhanh càng được nhiều điểm.</p>`,true);if(document.activeElement)document.activeElement.blur();
 $('#qq').textContent=q[0];const bs=[...card.querySelectorAll('.opts button')];bs.forEach((b,k)=>b.textContent=String.fromCharCode(65+k)+'. '+order[k].a);
 const tb=$('#tb');let lastSec=LIM+1;const iv=setInterval(()=>{if(G.locked){clearInterval(iv);done=true;return}const r=1-(performance.now()-t0)/1000/LIM;const sec=Math.ceil(r*LIM);if(sec<lastSec&&sec>0){lastSec=sec;sfx(sec<=5?'tick2':'tick')}tb.style.width=Math.max(0,r)*100+'%';if(r<=0)fin(-1)},100);
 function fin(k){if(done||G.locked)return;done=true;clearInterval(iv);bs.forEach(b=>b.disabled=true);const ci=order.findIndex(o=>o.i===0);bs[ci].classList.add('ok');const ok=k===ci;let pts=0;
  if(ok){pts=100+Math.round(100*Math.max(0,1-(performance.now()-t0)/1000/LIM));const cm=cMult();addScore(pts);pts=pts*cm+(cm>1?` (x${cm})`:'');comboUp(1);sfx('ok')}else{comboBreak();if(k>=0)bs[k].classList.add('bad');sfx('bad')}
  $('#fb').textContent=ok?`Chính xác! +${pts} điểm.`:(k<0?'Hết giờ! ':'Chưa đúng. ')+'Đáp án: '+order[ci].a;
  const c=document.createElement('button');c.textContent='Tiếp tục';c.style.marginTop='10px';c.onclick=()=>{closeCard();cb(ok)};c.disabled=true;card.appendChild(c);setTimeout(()=>{c.disabled=false;c.focus()},700)}
 bs.forEach(b=>b.onclick=()=>fin(+b.dataset.k));
}

/* ================= VÒNG LẶP ================= */
function resize(){R.setSize(window.innerWidth,window.innerHeight,false);if(cam){cam.aspect=window.innerWidth/window.innerHeight;cam.updateProjectionMatrix()}}
window.addEventListener('resize',resize);
function disposeScene(){if(!scene)return;scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose())})}
let onGo=null;
function go(st){disposeScene();{const am=document.getElementById('aims');if(am)am.innerHTML=''}scene=new THREE.Scene();sun=null;cam=new THREE.PerspectiveCamera(60,1,.1,3200);fx=new FX(st.fxN||500);stage=st;resize();paused=false;caption('');$('#c').classList.remove('cross');st.init();audioStage(st);comboHud();if(onGo)onGo(st);if(ADM.on)ADM.onGo(st)}
function step(dt){dt*=ADM.ts;audioTick(dt);if(stage&&!paused){if(!EV.on)stage.update(dt);fx.update(dt);if(shk.t>0&&!EV.on){shk.t-=dt;const a=shk.a*Math.min(1,shk.t*3);cam.position.x+=rnd(-a,a);cam.position.y+=rnd(-a,a)}}
 if(ADM.fly&&cam)ADM.flyCam(dt/ADM.ts);if(scene){const u=scene.userData;if(u.sky)u.sky.position.copy(cam.position);if(u.ridges)u.ridges.position.set(cam.position.x,0,cam.position.z)}}
function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000||0);last=t;step(dt);if(scene&&cam)R.render(scene,cam)}
const KEYS=['Space','ArrowLeft','ArrowRight','ArrowUp','KeyA','KeyD'];
window.addEventListener('keyup',e=>{if(stage&&stage.keyUp)stage.keyUp(e.code)});
const relG=()=>{if(stage&&stage.keyUp)stage.keyUp('Space');if(stage&&stage.pointUp)stage.pointUp()};
window.addEventListener('keydown',e=>{if(paused||!stage||e.target.tagName==='INPUT'||ADM.fly)return;if(KEYS.includes(e.code))e.preventDefault();if(e.repeat)return;if(stage.key)stage.key(e.code)});
const press=code=>e=>{e.preventDefault();if(!paused&&stage&&stage.key)stage.key(code)};
$('#bL').addEventListener('pointerdown',press('ArrowLeft'));$('#bR').addEventListener('pointerdown',press('ArrowRight'));$('#bF').addEventListener('pointerdown',press('Space'));['pointerup','pointercancel','pointerleave'].forEach(k=>{$('#bF').addEventListener(k,relG);$('#c').addEventListener(k,relG)});
$('#c').addEventListener('pointerdown',e=>{if(!paused&&stage&&stage.point&&!ADM.fly)stage.point(e)});
$('#snd').onclick=()=>{G.sound=!G.sound;$('#snd').textContent='Âm thanh: '+(G.sound?'Bật':'Tắt');if(G.sound)audio();audioMute()};
function rm(o,disp){if(!o)return;if(o.parent)o.parent.remove(o);if(disp)o.traverse(c=>{if(c.geometry)c.geometry.dispose()})}
function flat(w,h,m,x,y,z,sw,sh){const p=mk(new THREE.PlaneGeometry(w,h,sw||1,sh||1).rotateX(-PI/2),m,scene,x,y,z);p.receiveShadow=true;return p}
