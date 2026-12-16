{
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

/* ================= COMBO và SỰ KIỆN BẤT NGỜ =================
   Combo: né sát, bắn trúng, trả lời đúng liên tiếp thì chuỗi tăng; chuỗi 5 nhân điểm x2, chuỗi 10 nhân x3.
   Trúng đòn, bắn trượt, trả lời sai, lỡ sự kiện thì mất chuỗi. Hệ số hiện trên HUD và bảng xếp hạng của phòng.
   Sự kiện bất ngờ: còi báo động, màn hình đỏ, 3 giây để bấm. Mỗi sự kiện gắn một mốc trong kịch bản thuyết trình nhóm 9. */
G.combo=0;G.cMax=0;
const CMB=[0,5,10];
function cMult(){return G.combo>=CMB[2]?3:G.combo>=CMB[1]?2:1}
function comboEl(){let e=$('#combo');if(!e){e=document.createElement('div');e.id='combo';e.innerHTML='<b></b><span></span><i><em></em></i>';document.body.appendChild(e)}return e}
function comboHud(fx){const e=comboEl(),m=cMult(),c=G.combo;e.classList.toggle('on',c>0&&!!stage&&stage!==MENU&&stage!==END);e.dataset.m=m;
 e.querySelector('b').textContent='x'+m;e.querySelector('span').textContent='Chuỗi '+c;
 const lo=m===3?CMB[2]:m===2?CMB[1]:0,hi=m===3?CMB[2]:m===2?CMB[2]:CMB[1];e.querySelector('em').style.width=(m===3?100:(c-lo)/(hi-lo)*100)+'%';
 if(fx){e.classList.remove(fx);void e.offsetWidth;e.classList.add(fx)}}
function comboUp(n,why){if(G.locked||!stage||stage===MENU||stage===END)return;const m0=cMult();G.combo+=n||1;G.cMax=Math.max(G.cMax,G.combo);const m=cMult();
 if(m>m0){comboHud('lvl');sfx('combo',m);toast('COMBO x'+m+'!','#ffd27a');if(RM.on&&RM.started)rmSync()}else comboHud('pop')}
function comboBreak(){const m0=cMult();if(G.combo>=3){comboHud('brk');sfx('bad',.5)}G.combo=0;comboHud();if(m0>1&&RM.on&&RM.started)rmSync()}
/* ---- sự kiện bất ngờ ---- */
const EV={on:false,iv:0};  // EV.on: màn chơi tạm dừng (vật cản, địch, xe đứng yên) trong lúc làm sự kiện
/* Ba kiểu thao tác (bàn phím và màn hình chạm đều chơi được):
   mash: bấm liên tục Space / chạm nút cho đủ số lần;  seq: bấm đúng chuỗi mũi tên (sai thì chỉ rung, không mất tiến độ);
   hold: giữ Space / giữ nút cho đầy thanh (thả ra thì thanh tụt chậm). */
const ARW={L:['ArrowLeft','KeyA','←'],U:['ArrowUp','KeyW','↑'],R:['ArrowRight','KeyD','→'],D:['ArrowDown','KeyS','↓']};
function surprise(o){if(EV.on||G.locked||paused)return false;EV.on=true;const A=o.act||{type:'mash',n:10},T=o.T||(A.type==='seq'?4.5:4),t0=performance.now();let done=false,prog=0,held=false,hp=0;
 const seq=A.type==='seq'?(A.keys||shuffle(['L','U','R','D']).slice(0,A.n||4)):null,need=A.type==='mash'?(A.n||10):A.type==='hold'?(A.need||1.4):seq.length;
 let e=$('#sur');if(!e){e=document.createElement('div');e.id='sur';document.body.appendChild(e)}
 const hint=A.type==='mash'?`Bấm liên tục <kbd>Space</kbd> hoặc chạm nút ${need} lần`:A.type==='hold'?'Giữ <kbd>Space</kbd> hoặc giữ nút cho đầy thanh':'Bấm đúng thứ tự: ';
 const pad=A.type==='seq'?`<div class="sq">${seq.map(k=>`<span>${ARW[k][2]}</span>`).join('')}</div>${COARSE?'':'<p class="sh2">Dùng phím mũi tên hoặc W A S D</p>'}<div class="sk"${COARSE?'':' hidden'}>${['L','U','D','R'].map(k=>`<button data-k="${k}">${ARW[k][2]}</button>`).join('')}</div>`
  :`<button id="surGo" class="${A.type}">${o.btn||'BẤM!'}</button>`;
 e.innerHTML=`<div class="sv"></div><div class="sb"><div class="st">${o.tag}</div><h2>${o.title}</h2><p>${o.fact}</p><p class="sh">${hint}</p>${pad}<div class="sp"><i></i><b></b></div><div class="sbar"><i></i></div><p class="sr"></p></div>`;
 e.className='on';sfx('siren');shake(.25,.4);if(o.start)o.start();
 const bar=e.querySelector('.sbar i'),pf=e.querySelector('.sp i'),pl=e.querySelector('.sp b'),box=e.querySelector('.sb');
 const show=()=>{const k=A.type==='hold'?hp/need:prog/need;pf.style.width=Math.min(1,k)*100+'%';pl.textContent=A.type==='hold'?Math.round(Math.min(1,k)*100)+'%':Math.min(prog,need)+'/'+need;
  if(seq)e.querySelectorAll('.sq span').forEach((x,i)=>x.classList.toggle('d',i<prog))};
 const bump=()=>{box.classList.remove('bp');void box.offsetWidth;box.classList.add('bp')};
 function press(k){if(done)return;
  if(A.type==='mash'&&k==='go'){prog++;sfx('tick');bump();show();if(prog>=need)fin()}
  else if(A.type==='seq'&&k!=='go'){if(k===seq[prog]){prog++;sfx('tick');show();if(prog>=need)fin()}else{sfx('bad',.35);box.classList.remove('wr');void box.offsetWidth;box.classList.add('wr')}}}
 const kd=ev=>{const c=ev.code;let k=null;if(c==='Space'||c==='Enter')k='go';for(const n in ARW)if(ARW[n][0]===c||ARW[n][1]===c)k=n;if(!k)return;ev.preventDefault();ev.stopImmediatePropagation();
  if(A.type==='hold'){if(k==='go')held=true;return}if(ev.repeat)return;press(k)};
 const ku=ev=>{if(ev.code==='Space'||ev.code==='Enter'){ev.preventDefault();ev.stopImmediatePropagation();held=false}};
 function off(){clearInterval(EV.iv);removeEventListener('keydown',kd,true);removeEventListener('keyup',ku,true);removeEventListener('pointerup',pu,true)}
 const pu=()=>{held=false};
 function fin(){end(true,(performance.now()-t0)/1000<T*.5)}
 function end(ok,quick){if(done)return;done=true;off();e.classList.add(ok?'ok':'no');
  const r=e.querySelector('.sr');if(ok){const pts=(o.pts||80)+(quick?40:0),m=cMult();addScore(pts);comboUp(2);sfx('ok');r.textContent=(quick?'THẦN TỐC! ':'')+o.okMsg+' +'+pts*m+(m>1?' (x'+m+')':'')}else{comboBreak();sfx('bad');r.textContent=o.failMsg}
  if(ok&&o.ok)o.ok();if(!ok&&o.fail)o.fail();setTimeout(()=>{e.className='';EV.on=false},900)}
 let last=performance.now(),hs=0;
 EV.iv=setInterval(()=>{if(paused&&!done){done=true;off();e.className='';EV.on=false;return}const now=performance.now(),dt=(now-last)/1000;last=now;
  if(A.type==='hold'){hp=held?hp+dt:Math.max(0,hp-dt*.5);if(held&&now-hs>140){hs=now;sfx('tick',.4)}box.classList.toggle('hd',held);show();if(hp>=need)fin()}
  const k=1-(now-t0)/1000/T;bar.style.width=Math.max(0,k)*100+'%';if(k<=0)end(false)},40);
 addEventListener('keydown',kd,true);addEventListener('keyup',ku,true);addEventListener('pointerup',pu,true);
 const go=e.querySelector('#surGo');if(go)go.onpointerdown=ev=>{ev.preventDefault();if(A.type==='hold')held=true;else press('go')};
 if(A.type==='mash')e.querySelector('.sv').onpointerdown=ev=>{ev.preventDefault();press('go')};
 e.querySelectorAll('.sk button').forEach(b=>b.onpointerdown=ev=>{ev.preventDefault();press(b.dataset.k)});show();
 if(ADM.autoQ)setTimeout(()=>{if(!done)fin()},500);return true}

/* ================= CÂU HỎI =================
   Lấy từ bộ đề ôn tập VNR202 nhóm cung cấp (main.json, mã câu ghi cuối mỗi dòng), chỉ chọn câu đúng phạm vi nhóm 9 thuyết trình:
   tiến trình 1954–1975, ý nghĩa thắng lợi đối với Việt Nam, kinh nghiệm lãnh đạo và hạn chế của Đảng.
   Bỏ các câu về bối cảnh lịch sử và ý nghĩa quốc tế. Đáp án đúng đặt đầu, khi hiện sẽ xáo.
   Mỗi lượt chơi tối đa 10 câu: chặng 1 hỏi 3 câu, chặng 2 hỏi 3 câu, chặng 3 hỏi 4 câu (mỗi nhóm bốc ngẫu nhiên 1 câu). */
const QB={
// Chặng 1: 1954–1965 (mỗi nhóm một mốc, theo thứ tự thời gian)
1:[
 [["Hội nghị Trung ương nào của Đảng đề ra nghị quyết mở đường cho sự bùng nổ của phong trào Đồng khởi ở miền Nam đầu năm 1960?",["Hội nghị Trung ương lần thứ 15 (1/1959)","Hội nghị Trung ương lần thứ 12 (3/1957)","Hội nghị Trung ương lần thứ 13 (12/1957)","Hội nghị Trung ương lần thứ 14 (11/1958)"]], /* qfed27a1 */
  ["Ý nghĩa quan trọng của phong trào Đồng khởi là gì?",["Chuyển cách mạng miền Nam từ thế giữ gìn lực lượng sang thế tiến công","Lật đổ chính quyền Mỹ – Diệm","Buộc Mỹ phải ngồi vào bàn đàm phán","Buộc Mỹ phải ký Hiệp định Paris"]]], /* q8ecc089 */
 [["Đại hội III (9/1960) khẳng định nhiệm vụ cách mạng nào giữ vai trò quyết định nhất đối với sự phát triển của cách mạng cả nước?",["Cách mạng xã hội chủ nghĩa ở miền Bắc","Cách mạng dân tộc dân chủ nhân dân ở miền Nam","Cách mạng hai miền đều quyết định như nhau","Các phương án trả lời đều sai"]], /* qa82c04e */
  ["Đại hội III (9/1960) của Đảng đã thông qua đường lối nào?",["Cách mạng xã hội chủ nghĩa ở miền Bắc và cách mạng dân tộc dân chủ nhân dân ở miền Nam","Đánh đuổi thực dân Pháp và can thiệp Mỹ, giành độc lập và thống nhất thật sự cho dân tộc","Cả nước quá độ đi lên chủ nghĩa xã hội","Phát triển chế độ dân chủ nhân dân, gây cơ sở cho chủ nghĩa xã hội"]]], /* q6737012 */
 [["Từ năm 1961 đến 1965, Mỹ thực hiện chiến lược chiến tranh nào ở miền Nam Việt Nam?",["Chiến tranh đặc biệt","Chiến tranh đơn phương","Chiến tranh cục bộ","Việt Nam hóa chiến tranh"]], /* qa8526f1 */
  ["Âm mưu của Mỹ trong chiến lược “Chiến tranh đặc biệt” là gì?",["Dùng người Việt đánh người Việt","Dùng người Mỹ đánh người Việt","Dùng người Đông Dương đánh người Đông Dương","Dùng người Việt đánh người Việt và người Đông Dương đánh người Đông Dương"]], /* q2c4bb0f */
  ["Sau khi Mỹ tiến hành “Chiến tranh cục bộ”, Đảng xác định nhiệm vụ và mối quan hệ giữa hai miền như thế nào?",["Miền Nam là tiền tuyến lớn, miền Bắc là hậu phương lớn; bảo vệ miền Bắc là nhiệm vụ của cả nước","Miền Nam là hậu phương lớn, miền Bắc là tiền tuyến lớn; bảo vệ miền Bắc là nhiệm vụ của cả nước","Miền Nam là tiền tuyến lớn, miền Bắc là hậu phương lớn; bảo vệ miền Bắc là nhiệm vụ của miền Bắc","Miền Nam là tiền tuyến lớn, miền Bắc là hậu phương lớn; bảo vệ miền Bắc là nhiệm vụ của miền Nam"]]] /* q02479b1 */
],
// Chặng 2: 1965–1973
2:[
 [["Sau thất bại của “Chiến tranh đặc biệt”, Mỹ chuyển sang chiến lược chiến tranh nào?",["Chiến tranh cục bộ","Chiến tranh đơn phương","Việt Nam hóa chiến tranh","Đông Dương hóa chiến tranh"]], /* q226f6b5 */
  ["Thành quả quan trọng nhất của cuộc Tổng tiến công và nổi dậy Tết Mậu Thân 1968 là gì?",["Đánh bại ý chí xâm lược của Mỹ","Đánh bại quân đội Mỹ trên chiến trường","Đánh bại quân đội Sài Gòn","Đánh đổ chính quyền Sài Gòn"]], /* q7430af2 */
  ["Đâu là hạn chế của Đảng trong lãnh đạo, chỉ đạo các hoạt động quân sự năm 1968?",["Có biểu hiện chủ quan trong đánh giá tình hình, đề ra yêu cầu chưa sát thực tế","Thiếu tính sáng tạo, bất ngờ, táo bạo","Các trận đánh không có ý nghĩa chiến lược","Không buộc được địch phải xuống thang chiến tranh"]]], /* q630a60f */
 [["Sau khi lên cầm quyền (1969), Tổng thống Mỹ Nixon thay chiến lược “Chiến tranh cục bộ” bằng chiến lược nào?",["Việt Nam hóa chiến tranh","Chiến tranh tổng lực","Chiến tranh đơn phương","Chiến tranh đặc biệt"]]], /* q97500e4 */
 [["Hiệp định Paris (1/1973) đánh dấu hoàn thành nhiệm vụ nào của cách mạng miền Nam?",["Buộc quân đội Mỹ rút khỏi miền Nam","Thống nhất đất nước","Giải phóng miền Nam","Kết thúc chiến tranh"]], /* q276c8e7 */
  ["Hội nghị Trung ương 13 (1/1967) chủ trương mở mặt trận nào để tiến công địch?",["Mặt trận ngoại giao","Mặt trận chính trị","Mặt trận quân sự","Mặt trận binh vận"]]] /* q2a74d20 */
],
// Chặng 3: tên thành phố, ngày giải phóng, rồi các câu có thể hỏi ở đó (không có câu thì không hỏi)
3:[
 ["Phước Long","6-1-1975",["Chiến thắng Phước Long (1/1975) có ý nghĩa gì đối với quyết tâm giải phóng miền Nam trong hai năm 1975 – 1976?",["Đòn thăm dò chiến lược","Đòn đánh quan trọng","Đòn đánh quyết định","Đòn đánh mở màn"]], /* qd4c0807 */
  ["Cuối 1974 – đầu 1975, khi hạ quyết tâm giải phóng miền Nam trong hai năm 1975 – 1976, Bộ Chính trị đề ra mấy kế hoạch?",["2","1","3","4"]]], /* qa8ac51a */
 ["Buôn Ma Thuột","10-3-1975",["Ngày 18-3-1975, Bộ Chính trị quyết định vấn đề gì?",["Giải phóng miền Nam trong năm 1975","Giải phóng miền Nam trong hai năm 1975 – 1976","Giải phóng miền Nam trong tháng 4 năm 1975","Giải phóng miền Nam trước mùa mưa năm 1975"]], /* q88fa26e */
  ["Cuộc Tổng tiến công và nổi dậy mùa Xuân 1975 bắt đầu bằng chiến dịch nào?",["Chiến dịch Tây Nguyên (3/1975)","Tổng tiến công Mậu Thân (1968)","Chiến dịch Huế – Đà Nẵng (3/1975)","Chiến dịch Hồ Chí Minh (4/1975)"]]], /* qaee49e7 */
 ["Huế","26-3-1975"],
 ["Đà Nẵng","29-3-1975",["Ngày 25-3-1975, Bộ Chính trị bổ sung quyết tâm chiến lược: giải phóng miền Nam khi nào?",["Trước mùa mưa năm 1975","Trong năm 1975","Cuối năm 1975","Tháng 4 năm 1975"]], /* q1b5995c */
  ["Ai ra mệnh lệnh “Thần tốc, thần tốc hơn nữa, táo bạo, táo bạo hơn nữa, tranh thủ từng phút, từng giờ, xốc tới mặt trận, giải phóng miền Nam”?",["Võ Nguyên Giáp","Văn Tiến Dũng","Trần Văn Trà","Hoàng Văn Thái"]]], /* qfa8d03a */
 ["Cửa ngõ Sài Gòn","26-4-1975",["So với Điện Biên Phủ 1954, Chiến dịch Hồ Chí Minh 1975 khác ở kết quả và ý nghĩa nào?",["Kết thúc cuộc chiến tranh giải phóng dân tộc, chấm dứt ách thống trị của thực dân, đế quốc","Đập tan kế hoạch quân sự của địch, buộc địch ký hiệp định và rút quân","Giải phóng hoàn toàn miền Bắc, tạo tiền đề hoàn thành cách mạng dân chủ nhân dân","Làm xoay chuyển cục diện, tạo điều kiện giành thắng lợi cuối cùng"]], /* q95a64dd */
  ["Nhân tố hàng đầu bảo đảm thắng lợi của kháng chiến chống Mỹ (1954 – 1975) là sự lãnh đạo của Đảng, vì Đảng:",["Có đường lối cách mạng đúng đắn, sáng tạo, độc lập tự chủ","Tranh thủ được sự giúp đỡ của các nước xã hội chủ nghĩa","Lãnh đạo xây dựng miền Bắc thành hậu phương vững mạnh","Kết hợp sức mạnh dân tộc với sức mạnh thời đại"]], /* q3a180da */
  ["Cuộc kháng chiến chống Mỹ, cứu nước (1954 – 1975) kết thúc bằng thắng lợi của chiến dịch nào?",["Chiến dịch Hồ Chí Minh","Chiến dịch Tây Nguyên","Chiến dịch Huế – Đà Nẵng","Chiến dịch Đường 14 – Phước Long"]]] /* q5b3ba39 */
]};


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

/* ================= KẾT QUẢ & ĐIỂM ================= */
function loadScores(){try{return JSON.parse(localStorage.getItem('vdl-scores')||'[]')}catch(e){return[]}}
function saveScore(){if(ADM.on)return;const a=loadScores();a.push({name:G.name,id:G.id,score:G.score,at:new Date().toLocaleString('vi-VN')});a.sort((x,y)=>y.score-x.score);try{localStorage.setItem('vdl-scores',JSON.stringify(a.slice(0,50)))}catch(e){}}
function esc(t){return String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function scoreTable(){const a=loadScores();if(!a.length)return'<p>Chưa có lượt chơi nào trên máy này.</p>';return`<table><thead><tr><th>#</th><th>Họ và tên</th><th>MSSV</th><th style="text-align:right">Điểm</th></tr></thead><tbody>${a.slice(0,10).map((r,i)=>`<tr><td>${i+1}</td><td>${esc(r.name)}</td><td>${esc(r.id)}</td><td class="n">${r.score}</td></tr>`).join('')}</tbody></table>`}
function rank(s){return s>=5000?'Xuất sắc':s>=3600?'Giỏi':s>=2200?'Khá':'Cần ôn lại giáo trình'}
function finalCard(){if(RM.on)return roomDone();saveScore();
 openCard(`<div class="tag">TOÀN THẮNG · 30-4-1975</div><h2>Đại thắng mùa Xuân 1975</h2><p>Cuộc Tổng tiến công và nổi dậy diễn ra trong 55 ngày đêm. Thắng lợi kết thúc 21 năm chiến đấu chống đế quốc Mỹ, 30 năm chiến tranh cách mạng, 117 năm chống đế quốc xâm lược.</p>
 <table><tbody><tr><td>Chặng 1 · Đường Trường Sơn</td><td class="n">${G.parts[0]}</td></tr><tr><td>Chặng 2 · Hà Nội 12 ngày đêm</td><td class="n">${G.parts[1]}</td></tr><tr><td>Chặng 3 · Tiến về Sài Gòn</td><td class="n">${G.parts[2]}</td></tr><tr><th id="fN"></th><th class="n" style="text-align:right;font-size:22px">${G.score}</th></tr></tbody></table>
 <p style="margin-top:10px">Xếp loại: <b>${rank(G.score)}</b></p><div class="row"><button id="cA">Chơi lại</button><button class="ghost" id="cS">Bảng điểm trên máy này</button></div>`);
 $('#fN').textContent=G.name+' · '+G.id;$('#cA').onclick=toMenu;$('#cS').onclick=()=>scoresCard(finalCard)}
function scoresCard(back){openCard(`<div class="tag">ĐIỂM CỦA TÔI</div><h3>Bảng điểm trên máy này</h3>${scoreTable()}<p class="note">Điểm lưu trong trình duyệt của máy đang chơi.</p><div class="row"><button id="cB">Quay lại</button></div>`);$('#cB').onclick=back}
const REF=[["Xe tải ZIL‑157, đường Trường Sơn (chặng 1)","Dài 6,93 m, rộng 2,32 m, cao 2,74 m, 6×6, mũi dài lưới tản nhiệt “cá sấu”, thùng gỗ phủ bạt, phủ cành lá ngụy trang, đi đêm bằng đèn gầm. Đường đất đỏ có cọc tiêu sơn trắng dẫn đường, bom nổ chậm được cắm cờ đánh dấu.",[["Wikipedia: ZIL‑157","https://en.wikipedia.org/wiki/ZIL-157"],["Báo Pháp luật: Kỷ vật từ con đường huyền thoại","https://baophapluat.vn/ky-vat-tu-con-duong-huyen-thoai-post39613.html"]]],
 ["Máy bay F‑4 (chặng 1, 2)","Cường kích Mỹ hai động cơ: cánh mút vểnh, đuôi ngang chúc xuống, sơn ngụy trang Đông Nam Á.",[["Wikipedia: McDonnell Douglas F‑4 Phantom II","https://en.wikipedia.org/wiki/McDonnell_Douglas_F-4_Phantom_II"]]],
 ["Tên lửa SAM‑2, bệ phóng, đài điều khiển (chặng 2)","Đạn V‑750 hai tầng: tầng đẩy nhiên liệu rắn có 4 cánh lớn, tầng hành trình nhiên liệu lỏng. Ngòi nổ cận đích. Bệ phóng đặt trong ụ đất đắp.",[["Tiền Phong: SAM‑2, khắc tinh của B‑52","https://tienphong.vn/hanh-trang-nguoi-linh/598585/SAM-2-khac-tinh-cua-%E2%80%98sieu-phao-dai-bay%E2%80%9D-B-52-tpol.html"],["Nhân Dân: SAM‑2 quật đổ pháo đài bay B‑52","https://nhandan.vn/sam-2-quat-do-phao-dai-bay-b-52-post564988.html"]]],
 ["Máy bay B‑52, Hà Nội tháng 12/1972 (chặng 2)","B‑52D bụng đen, lưng ngụy trang, cánh gắn cao xuôi sau, 8 động cơ chia 4 cụm đôi, thùng dầu lớn gần mút cánh, rải thảm bom theo dải. Cầu Long Biên với các nhịp giàn thép.",[["Nhân Dân: Hà Nội 12 ngày đêm","https://special.nhandan.vn/HaNoi12ngaydem/index.html"],["Wikipedia: Cầu Long Biên","https://vi.wikipedia.org/wiki/C%E1%BA%A7u_Long_Bi%C3%AAn"]]],
 ["Xe tăng 390 (Type 59) và 843 (T‑54)","Tháp pháo vòm, pháo 100 mm, 5 bánh chịu nặng mỗi bên, không có bánh đỡ xích, thùng dầu ngoài bên phải, 2 thùng phuy ở đuôi. Xe 843 húc cổng phụ, xe 390 húc đổ cổng chính.",[["Giáo dục Việt Nam: Hai chiến xa thành bảo vật quốc gia","https://giaoduc.net.vn/tieu-diem/anh-can-canh-2-chien-xa-huyen-thoai-tro-thanh-bao-vat-quoc-gia-post99479.gd"],["Đại biểu Nhân dân: Thời khắc xe tăng húc đổ cổng Dinh","https://daibieunhandan.vn/thoi-khac-lich-su-xe-tang-huc-do-cong-dinh-doc-lap-10371074.html"]]],
 ["Kỳ Đài Huế, Ngũ Hành Sơn (chặng 3)","Kỳ Đài 3 tầng thành gạch, cột cờ trên đỉnh, nơi cờ Giải phóng tung bay ngày 26-3-1975. Ngũ Hành Sơn là cụm núi đá vôi ven biển Đà Nẵng.",[["Wikipedia: Kỳ đài Huế","https://vi.wikipedia.org/wiki/K%E1%BB%B3_%C4%91%C3%A0i_Hu%E1%BA%BF"],["Wikipedia: Ngũ Hành Sơn","https://vi.wikipedia.org/wiki/Ng%C5%A9_H%C3%A0nh_S%C6%A1n"]]],
 ["Dinh Độc Lập","Cao 26 m, rèm hoa đá đốt trúc ở tầng 2, mái hiên và ban công tạo 3 nét ngang, lầu chữ KHẨU với cột cờ giữa, hồ bán nguyệt, bãi cỏ bầu dục 102 m, hàng rào và cổng sắt.",[["Dinh Độc Lập: Kiến trúc","https://dinhdoclap.gov.vn/en/?p=409"]]]];
function refCard(back){openCard(`<div class="tag">TƯ LIỆU THAM KHẢO</div><h3>Model tự dựng theo tư liệu</h3><div id="ref">${REF.map(r=>`<p><b>${r[0]}.</b> ${r[1]}<br>${r[2].map(l=>`<a href="${l[1]}" target="_blank" rel="noopener">${l[0]}</a>`).join(' · ')}</p>`).join('')}</div><p class="note">Mọi model, texture và âm thanh được dựng bằng mã, không dùng tài nguyên của người khác. Câu hỏi và số liệu lấy từ giáo trình Lịch sử Đảng Cộng sản Việt Nam, Chương 2, mục II.2.c và II.3.</p><div class="row"><button id="cB">Quay lại</button></div>`);$('#cB').onclick=back}
function toMenu(){closeCard();endTitle(false);G.score=0;G.parts=[0,0,0];G.combo=0;G.cMax=0;go(MENU);paused=false;$('#menu').classList.add('on')}
$('#fStart').addEventListener('submit',e=>{e.preventDefault();G.name=$('#iName').value.trim();G.id=$('#iId').value.trim();if(!G.name||!G.id)return;if(!ADM.on&&roomFromInput()===false)return;if(RM.on)return roomJoin();audio();G.score=0;G.parts=[0,0,0];G.combo=0;G.cMax=0;$("#menu").classList.remove("on");go(ST1)});
const backMenu=()=>{closeCard();$('#menu').classList.add('on')};
$('#bScores').onclick=()=>{$('#menu').classList.remove('on');scoresCard(backMenu)};
$('#bRef').onclick=()=>{$('#menu').classList.remove('on');refCard(backMenu)};


/* ================= PHÒNG CHƠI KIỂU KAHOOT ================= */
// Vào bằng đường link ?room=123456 (quét mã QR trên màn hình chủ phòng).
// Điểm gửi lên máy chủ mỗi 3 giây; hết giờ thì khoá game, chốt điểm, hiện bảng xếp hạng.
const RM={on:false,code:'',sid:'',tk:'',state:'',endsAt:0,off:0,rank:0,count:0,top:[],busy:false,started:false,done:false,lastSync:0,iv:0,lbIv:0,waitIv:0,resume:null};
const RM_API='/api/room';
async function rmApi(method,body,qs){const t0=Date.now();
 const r=await fetch(RM_API+(qs||''),{method,headers:body?{'Content-Type':'application/json'}:undefined,body:body?JSON.stringify(body):undefined,cache:'no-store'});
 let j={};try{j=await r.json()}catch(e){}
 if(!r.ok){const er=new Error(j.error||('Máy chủ phòng chơi lỗi ('+r.status+').'));er.status=r.status;throw er}
 if(j.now){RM.off=j.now-(t0+Date.now())/2}
 if(j.state)RM.state=j.state;if(j.endsAt!=null)RM.endsAt=j.endsAt;if(j.rank!=null)RM.rank=j.rank;if(j.count!=null)RM.count=j.count;if(j.top)RM.top=j.top;
 return j}
const rmNow=()=>Date.now()+RM.off;
const normSid=s=>String(s||'').toUpperCase().replace(/\s+/g,'').slice(0,20);
function mmss(ms){const s=Math.max(0,Math.ceil(ms/1000));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function rmBar(html){const b=$('#roomBar');b.hidden=false;b.innerHTML=html}
function rmSave(){try{localStorage.setItem('vdl-room',JSON.stringify({code:RM.code,sid:RM.sid,tk:RM.tk,name:G.name,id:G.id}))}catch(e){}}
function rmLoad(){try{const o=JSON.parse(localStorage.getItem('vdl-room')||'null');return o&&o.code===RM.code?o:null}catch(e){return null}}

function roomBoot(){
 const code=(new URLSearchParams(location.search).get('room')||'').replace(/\D/g,'');
 const inp=$('#iRoom');
 inp.addEventListener('input',()=>{const v=inp.value.replace(/\D/g,'').slice(0,6);if(inp.value!==v)inp.value=v;
  if(v.length===6&&v!==RM.code)rmSetCode(v,true);else if(!v&&RM.on&&!RM.started){RM.on=false;RM.code='';$('#roomBar').hidden=true;$('#bGo').textContent='Bắt đầu';$('#hostLink').hidden=false}});
 if(!/^\d{6}$/.test(code))return;
 inp.value=code;rmSetCode(code)}
// kiểm tra ô mã phòng khi bấm nút; trả về false nếu mã sai định dạng
function roomFromInput(){const v=$('#iRoom').value.replace(/\D/g,'');if(!v)return true;
 if(v.length!==6){rmBar('<span class="err">Mã phòng phải gồm đúng 6 chữ số.</span>');$('#iRoom').focus();return false}
 if(v!==RM.code)rmSetCode(v,true);return true}
function rmSetCode(code,typed){
 RM.on=true;RM.code=code;$('#bGo').textContent='Vào phòng';$('#hostLink').hidden=true;
 if(typed)try{history.replaceState(null,'',location.pathname+'?room='+code)}catch(e){}
 const sv=rmLoad();if(sv){if(!$('#iName').value)$('#iName').value=sv.name||'';if(!$('#iId').value)$('#iId').value=sv.id||''}
 rmBar(`<b>Phòng ${code}</b> · đang kiểm tra…`);
 rmApi('GET',null,'?code='+code).then(j=>{
  const st={lobby:'đang chờ chủ phòng bắt đầu',playing:'đang chơi, còn '+mmss(RM.endsAt-rmNow()),ended:'đã kết thúc'}[j.state]||j.state;
  rmBar(`<b>Phòng ${code}</b> · ${st} · ${j.count} người đã vào`)
 }).catch(e=>rmBar(`<b>Phòng ${code}</b> · <span class="err">${esc(e.message)}</span> <a href="${location.pathname}">Chơi một mình</a>`));
}

async function roomJoin(){const btn=$('#bGo');if(btn.disabled)return;btn.disabled=true;audio();
 const sv=rmLoad();
 try{
  const j=await rmApi('POST',{action:'join',code:RM.code,name:G.name,sid:G.id,tk:sv&&normSid(sv.sid)===normSid(G.id)?sv.tk:''});
  RM.sid=j.sid;RM.tk=j.tk||'';RM.resume=j.resume||null;if(RM.tk)rmSave();
  $('#menu').classList.remove('on');G.parts=[0,0,0];
  if(RM.resume&&RM.resume.d){RM.done=true;G.score=RM.resume.score;RM.started=true;
   if(j.state==='ended')return timeUp();roomDone();RM.iv=setInterval(rmTick,250);return}
  if(j.state==='ended'){G.score=RM.resume?RM.resume.score:0;RM.started=true;return timeUp()}
  if(j.state==='lobby')return rmWait();
  rmBegin();
 }catch(e){rmBar(`<b>Phòng ${RM.code}</b> · <span class="err">${esc(e.message)}</span>`)}
 finally{btn.disabled=false}
}

function rmWait(){
 openCard(`<div class="tag">PHÒNG ${RM.code}</div><h2>Đã vào phòng</h2><p>Xin chào <b id="wN"></b>. Hãy nhìn lên màn hình chiếu. Trò chơi tự bắt đầu khi chủ phòng bấm nút.</p><div class="big" id="wC">…</div><p class="note">người đang trong phòng</p><div class="timer"><i class="wait"></i></div>`,true);
 $('#wN').textContent=G.name+' · '+RM.sid;
 const tickW=async()=>{try{const j=await rmApi('GET',null,'?code='+RM.code);const c=$('#wC');if(c)c.textContent=j.count;
   if(j.state!=='lobby'){clearInterval(RM.waitIv);closeCard();if(j.state==='playing')rmBegin();else{RM.started=true;timeUp()}}}catch(e){}};
 tickW();RM.waitIv=setInterval(tickW,2000);
}

function rmBegin(){const r=RM.resume;G.score=r?r.sb:0;G.parts=[0,0,0];G.combo=0;G.cMax=0;RM.started=true;$('#hRoom').hidden=false;
 const si=r?Math.max(0,Math.min(2,r.si|0)):0;go([ST1,ST2,ST3][si]);
 if(si>0)toast('Tiếp tục từ chặng '+(si+1),'#f2c230');
 clearInterval(RM.iv);RM.iv=setInterval(rmTick,250);rmTick();
}
onGo=st=>{if(st===ST1||st===ST2||st===ST3)G.sb=G.score};

function rmTick(){if(!RM.started||G.locked)return;const left=RM.endsAt-rmNow();
 const h=$('#hRoom');h.firstChild.nodeValue=mmss(left);h.classList.toggle('warn',left<60000);
 const d=$('#dnC');if(d)d.textContent=mmss(left);
 if(left<=0||RM.state==='ended')return timeUp();
 if(Date.now()-RM.lastSync>3000)rmSync();
}
// Gửi điểm lần lượt từng gói một: lần gửi bắt buộc (về đích, hết giờ) chờ gói đang bay xong rồi mới gửi,
// để gói cũ không thể đến sau và ghi đè điểm mới. q tăng dần để máy chủ bỏ qua gói đến muộn.
async function rmSync(force){if(!RM.tk)return null;if(RM.busy&&!force)return null;
 while(RM.busy)await RM.busy;
 RM.lastSync=Date.now();RM.q=Math.max((RM.q||0)+1,Date.now());
 const body={action:'score',code:RM.code,sid:RM.sid,tk:RM.tk,score:G.score,si:G.si,sb:G.sb||0,cb:RM.done?1:cMult(),done:RM.done?1:0,q:RM.q};
 const pr=rmApi('POST',body).then(j=>{$('#hRoomL').textContent='Hạng '+j.rank+'/'+j.count;return j},e=>{$('#hRoomL').textContent='Mất kết nối…';return null});
 const mine=RM.busy=pr.then(()=>{});const j=await pr;if(RM.busy===mine)RM.busy=false;return j
}

async function timeUp(){if(G.locked)return;G.locked=true;paused=true;
 clearInterval(RM.iv);clearInterval(RM.waitIv);clearInterval(RM.lbIv);pad(null);caption('');
 if(G.sound)try{sfx('whistle')}catch(e){}
 const joined=!!RM.tk;
 openCard(`<div class="tag">PHÒNG ${RM.code} · HẾT GIỜ</div><h2>${joined?'Điểm đã được chốt':'Phòng đã kết thúc'}</h2>
 ${joined?`<div class="row stats"><div><div class="note">Điểm của bạn</div><div class="big">${G.score}</div></div><div><div class="note">Hạng</div><div class="big" id="lkR">–</div></div></div>`:''}
 <h3 style="margin-top:12px">Bảng xếp hạng</h3><div id="lkT"><p class="note">Đang tải…</p></div><p class="note">Bảng tự cập nhật trong ít giây đầu để nhận nốt điểm của các bạn khác.</p><div class="row"><button class="ghost" id="lkU">Làm mới</button></div>`,true,true);
 $('#lkU').onclick=rmLb;
 if(joined)await rmSync(true);
 rmLb();const until=Date.now()+45000;RM.lbIv=setInterval(()=>{if(Date.now()>until)clearInterval(RM.lbIv);else rmLb()},3000);
}

function roomDone(){RM.done=true;rmSync(true);
 openCard(`<div class="tag">PHÒNG ${RM.code} · VỀ ĐÍCH</div><h2>Đại thắng mùa Xuân 1975</h2><p>Bạn đã hoàn thành cả ba chặng, điểm đã gửi lên bảng xếp hạng. Kết quả chung cuộc được chốt khi hết giờ.</p>
 <div class="row stats"><div><div class="note">Điểm của bạn</div><div class="big">${G.score}</div></div><div><div class="note">Hạng</div><div class="big" id="lkR">–</div></div><div><div class="note">Còn lại</div><div class="big" id="dnC">–</div></div></div>
 <h3 style="margin-top:12px">Bảng xếp hạng</h3><div id="lkT"><p class="note">Đang tải…</p></div>`,true);
 rmLb();clearInterval(RM.lbIv);RM.lbIv=setInterval(rmLb,4000);
}

async function rmLb(){try{const j=await rmApi('GET',null,'?code='+RM.code+'&lb=1&me='+encodeURIComponent(RM.sid||''));rmFill(j)}catch(e){}}
function rmFill(j){const t=$('#lkT');if(!t)return;const r=$('#lkR');if(r)r.textContent=j.rank?j.rank+'/'+j.count:'–';
 t.innerHTML=j.top&&j.top.length?`<table><tbody>${j.top.map((p,i)=>`<tr${p.me?' class="me"':''}><td>${i+1}</td><td>${esc(p.n)}</td><td class="n">${p.s}</td></tr>`).join('')}</tbody></table>`:'<p>Chưa có ai trong bảng.</p>'}


/* ================= ADMIN MODE: chỉ chủ game dùng để test nhanh =================
   Mở bằng /?admin, nhập khoá. Khoá được máy chủ kiểm tra (biến ADMIN_KEY trên Vercel), không nằm trong mã này.
   Khi bật admin: không lưu điểm, không vào phòng chơi. */
const ADM={on:false,ts:1,fly:false,god:false,autoQ:false,skipUntil:0,yaw:0,pitch:0,keys:{},spd:30,drag:null,fr:0,ft:0,stats:false,
 onGo(st){admSync()},
 flyCam(dt){const K=this.keys,f=new V3(-Math.sin(this.yaw)*Math.cos(this.pitch),Math.sin(this.pitch),-Math.cos(this.yaw)*Math.cos(this.pitch)),r=new V3(Math.cos(this.yaw),0,-Math.sin(this.yaw)),m=new V3();
  if(K.KeyW)m.add(f);if(K.KeyS)m.sub(f);if(K.KeyD)m.add(r);if(K.KeyA)m.sub(r);if(K.KeyE)m.y+=1;if(K.KeyQ)m.y-=1;
  this.pos.addScaledVector(m,dt*this.spd*(K.ShiftLeft||K.ShiftRight?3:1));cam.position.copy(this.pos);cam.lookAt(this.pos.clone().add(f))}};
async function admVerify(key){const r=await fetch('/api/admin',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key}),cache:'no-store'});let j={};try{j=await r.json()}catch(e){}if(!r.ok)throw new Error(j.error||('Lỗi '+r.status));return true}
function adminBoot(){const q=new URLSearchParams(location.search);if(!q.has('admin')||RM.on)return;
 let saved='';try{saved=localStorage.getItem('vdl-admin')||''}catch(e){}
 const ask=msg=>{$('#menu').classList.remove('on');openCard(`<div class="tag">CHẾ ĐỘ QUẢN TRỊ</div><h3>Nhập khoá admin</h3><p class="note">Khoá được đặt trong biến môi trường ADMIN_KEY trên Vercel.</p><form id="fAdm"><input id="iAdm" type="password" autocomplete="current-password" required><p class="err" id="eAdm">${msg||''}</p><div class="row"><button type="submit">Vào admin</button><button type="button" class="ghost" id="bAdmX">Về trang chơi</button></div></form>`);
  setTimeout(()=>$('#iAdm').focus(),50);$('#bAdmX').onclick=()=>{location.href=location.pathname};
  $('#fAdm').onsubmit=async e=>{e.preventDefault();const k=$('#iAdm').value;$('#eAdm').textContent='Đang kiểm tra…';try{await admVerify(k);try{localStorage.setItem('vdl-admin',k)}catch(e){}admStart()}catch(er){$('#eAdm').textContent=er.message}}};
 if(saved)admVerify(saved).then(admStart).catch(()=>{try{localStorage.removeItem('vdl-admin')}catch(e){}ask('Khoá đã lưu không còn đúng, hãy nhập lại.')});else ask()}
function admStart(){ADM.on=true;closeCard();$('#menu').classList.add('on');G.name='Admin';G.id='ADMIN';$('#iName').value='Admin';$('#iId').value='ADMIN';
 const p=document.createElement('div');p.id='adm';p.innerHTML=`<button id="aTog" class="aT">⚙ ADMIN</button><div id="aBody">
 <div class="aH">Nhảy tới</div><div class="aR"><button data-go="MENU">Menu</button><button data-go="ST1">Chặng 1</button><button data-go="ST2">Chặng 2</button><button data-go="ST3">Chặng 3</button><button data-go="END">Cảnh cuối</button></div>
 <div class="aH">Tua</div><div class="aR"><button data-ff="10">+10 giây</button><button data-ff="30">+30 giây</button><button id="aEnd">Gần cuối chặng</button></div>
 <div class="aH">Tốc độ</div><div class="aR" id="aTs">${[.25,.5,1,2,4].map(v=>`<button data-ts="${v}"${v===1?' class="on"':''}>${v}×</button>`).join('')}</div>
 <div class="aH">Tuỳ chọn</div><div class="aR"><button data-t="god">Bất tử</button><button data-t="autoQ">Bỏ qua câu hỏi</button><button data-t="fly">Camera tự do</button><button data-t="stats">Thông số</button><button id="aHide">Ẩn giao diện (H)</button></div>
 <div class="aH">Khác</div><div class="aR"><a href="host.html?demo=1" target="_blank" rel="noopener">Xem thử công bố top 3</a><button id="aOut">Thoát admin</button></div>
 <p class="aN" id="aStat"></p><p class="aN">Camera tự do: kéo chuột để nhìn, W A S D để đi, Q E xuống lên, Shift chạy nhanh, lăn chuột đổi tốc độ.</p></div>`;
 document.body.appendChild(p);
 const goTo=k=>{const st={MENU,ST1,ST2,ST3,END}[k];G.locked=false;$('#menu').classList.toggle('on',k==='MENU');endTitle(false);ov.classList.remove('on');paused=false;audio();if(k!=='MENU'&&!G.score)G.parts=[0,0,0];go(st)};
 p.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>goTo(b.dataset.go));
 p.querySelectorAll('[data-ff]').forEach(b=>b.onclick=()=>admFF(+b.dataset.ff));
 p.querySelectorAll('[data-ts]').forEach(b=>b.onclick=()=>{ADM.ts=+b.dataset.ts;admSync()});
 p.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const k=b.dataset.t;ADM[k]=!ADM[k];if(k==='fly'&&ADM.fly&&cam){ADM.pos=cam.position.clone();const d=new V3();cam.getWorldDirection(d);ADM.yaw=Math.atan2(-d.x,-d.z);ADM.pitch=Math.asin(clamp(d.y,-1,1))}admSync()});
 $('#aEnd').onclick=()=>{const s=stage;ADM.skipUntil=performance.now()+1500;
  if(s===ST1){s.d=Math.max(s.d,s.L-90);s.ci=5}else if(s===ST2){s.kills=Math.max(s.kills,s.goal-2);s.qi=5}else if(s===ST3){s.d=Math.max(s.d,s.L-160)}else if(s===END){if(s.crash<0){s.t=Math.max(s.t,5);s.t390.position.z=Math.min(s.t390.position.z,s.GZ+22)}else admFF(12)}
  if(ov.classList.contains('on')&&card.querySelector('.opts'))closeCard()};
 $('#aHide').onclick=admHide;$('#aTog').onclick=()=>p.classList.toggle('min');
 $('#aOut').onclick=()=>{try{localStorage.removeItem('vdl-admin')}catch(e){}location.href=location.pathname};
 addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(ADM.fly)ADM.keys[e.code]=true;if(e.code==='KeyH'&&!ADM.fly)admHide();if(e.code==='Backquote')p.classList.toggle('min')});
 addEventListener('keyup',e=>{ADM.keys[e.code]=false});
 const c=$('#c');c.addEventListener('pointerdown',e=>{if(ADM.fly){ADM.drag=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId)}});
 c.addEventListener('pointermove',e=>{if(ADM.fly&&ADM.drag){ADM.yaw-=(e.clientX-ADM.drag[0])*.004;ADM.pitch=clamp(ADM.pitch-(e.clientY-ADM.drag[1])*.004,-1.5,1.5);ADM.drag=[e.clientX,e.clientY]}});
 c.addEventListener('pointerup',()=>ADM.drag=null);c.addEventListener('wheel',e=>{if(ADM.fly){ADM.spd=clamp(ADM.spd*(e.deltaY<0?1.2:1/1.2),2,400)}},{passive:true});
 setInterval(()=>{if(!ADM.stats)return;const i=R.info.render;$('#aStat').textContent=`FPS ${ADM.fr} · draw ${i.calls} · tam giác ${(i.triangles/1000).toFixed(0)}k · hạt ${fx?fx.live.length:0} · cam ${cam?[cam.position.x,cam.position.y,cam.position.z].map(v=>v.toFixed(0)).join(','):''}`;ADM.fr=0},1000);
 (function cnt(){ADM.fr++;requestAnimationFrame(cnt)})();
 admSync();toast('Đã bật chế độ admin','#f2c230')}
function admFF(sec){const n=Math.round(sec/.05);const was=paused;ADM.skipUntil=performance.now()+2000;for(let i=0;i<n;i++){if(paused&&ov.classList.contains('on')&&card.querySelector('.opts'))closeCard();if(paused)break;stage.update(.05);fx.update(.05)}}
function admHide(){document.body.classList.toggle('admHide')}
function admSync(){const p=$('#adm');if(!p)return;p.querySelectorAll('[data-ts]').forEach(b=>b.classList.toggle('on',+b.dataset.ts===ADM.ts));p.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',!!ADM[b.dataset.t]));$('#aStat').textContent=ADM.stats?'':'';$('#c').style.cursor=ADM.fly?'grab':''}
// bất tử: bỏ qua va chạm ở chặng 1 và 3
for(const S of[ST1,ST3]){const h=S.hit;S.hit=function(...a){if(ADM.god)return;return h.apply(this,a)}}

window.__vdl={dbg:{surprise,EV1,EV2,EV3,comboUp,EV},step,go:k=>go({MENU,ST1,ST2,ST3,END}[k]),get stage(){return stage},get cam(){return cam},get paused(){return paused},G,RM,ADM};
go(MENU);requestAnimationFrame(loop);roomBoot();adminBoot();

}
