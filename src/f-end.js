
/* ================= CẢNH CUỐI: 30-4-1975 ================= */
const END={fxN:500,init(){const s=this;Object.assign(s,{t:0,crash:-1,v:18,cap:0,leaves:[],ph:0,done:false,dist:0,ft:0});
 scene.fog=new THREE.Fog(0xc8d8e4,200,1000);
 makeSky(0x3a7ac8,0xc4d8ea,0x9aa8a0,new V3(-.4,.7,.5),0xfff4d8,600);clouds(20,[220,320],[500,1000],0xffffff,.8);
 ridges([{r:1300,h:40,f:.06,c:0x9aaab8}]);
 lights(0xe8f0ff,0x6a6040,.75,0xfff2dc,1.6,new V3(-.4,.8,.5),95);sunFollow(0,0,95);
 TX.field.repeat.set(60,60);flat(1600,1600,new THREE.MeshStandardMaterial({map:TX.field,color:LIN(0x6f8a4a),roughness:1}),0,-.03,0);
 flat(190,124,mat(0xb8b2a4,{roughness:.95}),0,.01,72);
 TX.asph.repeat.set(2.4,16);TX.asph.offset.set(0,0);flat(24,320,new THREE.MeshStandardMaterial({map:TX.asph,roughness:.95}),0,.02,292);
 for(const sx of[-1,1])flat(6,320,mat(0xb0aaa0,{roughness:1}),sx*15,.04,292);
 const o=new THREE.Object3D(),F=VMF(),inst=(geo,list,col)=>{const im=new THREE.InstancedMesh(geo,F,list.length);list.forEach((p,i)=>{o.position.set(p[0],0,p[1]);o.rotation.set(0,p[2]||0,0);o.scale.setScalar(p[3]||1);o.updateMatrix();im.setMatrixAt(i,o.matrix);if(col)im.setColorAt(i,LIN(pick(col)))});im.castShadow=im.receiveShadow=true;im.frustumCulled=false;scene.add(im);return im};
 const st=[],pk=[],sh=[];for(let z=146;z<450;z+=13)for(const sx of[-1,1])st.push([sx*rnd(18.5,19.5),z+rnd(-2,2),rnd(0,6),rnd(.9,1.2)]);
 for(let i=0;i<46;i++){const sx=Math.random()<.5?-1:1;pk.push([sx*rnd(52,92),rnd(-60,125),rnd(0,6),rnd(.9,1.4)])}
 for(let z=150;z<460;z+=6.2)for(const sx of[-1,1])if(Math.random()<.9)sh.push([sx*rnd(25,26.5),z,sx<0?PI/2:-PI/2,1]);
 inst(tg('street'),st);inst(tg('street'),pk);inst(tg('shop'),sh,[0xf2e2a8,0xd8e4ea,0xf0d0c8,0xf4f0e6,0xd8ecd0,0xe8d0a0]);
 s.p=makePalace();scene.add(s.p);s.GZ=s.p.userData.GZ;shadowAll(s.p);
 s.t390=makeTank('390');s.t390.position.set(0,0,280);scene.add(s.t390);
 s.t843=makeTank('843',true);s.t843.position.set(-31,0,136.6);s.t843.rotation.y=.12;scene.add(s.t843);
 $('#hud').classList.remove('on');pad(null);
 caption('Trưa 30-4-1975, xe tăng Lữ đoàn 203 tiến về Dinh Độc Lập. Xe 843 húc vào cổng phụ bên trái và bị kẹt lại.')},
 update(dt){const s=this;s.t+=dt;const T=s.t390,u=T.userData;u.tick(s.t);s.t843.userData.tick(s.t+1);
  if(s.t>4.2&&s.cap===0){s.cap=1;caption('Chính trị viên Vũ Đăng Toàn ra lệnh: xe 390 tiến thẳng vào cổng chính!')}
  if(s.crash<0)s.v=s.t>5?Math.min(28,s.v+dt*14):18;else s.v=Math.max(0,s.v-dt*4.5);
  if(T.position.z>62)T.position.z-=s.v*dt;else s.v=0;s.dist+=s.v*dt;u.roll(s.dist);
  if(s.v>1&&Math.random()<.6)for(const sx of[-1.3,1.3])fx.spawn(new V3(sx,.3,T.position.z+3.2),{v:new V3(rnd(-1,1),rnd(.5,1.5),1),life:1.4,s0:.8,s1:3,c0:0xb09a80,a:.35,smoke:true});
  if(s.v>1&&Math.random()<.4)fx.spawn(new V3(.55,1.8,T.position.z+3.2),{v:new V3(rnd(-.3,.3),rnd(1,2),1),life:1.5,s0:.4,s1:1.6,c0:0x3a3a3a,a:.4,smoke:true});
  if(s.crash<0&&T.position.z-3.1<=s.GZ+.2){s.crash=s.t;const P=s.p.userData;
   s.leaves=[{g:P.gL,v:new V3(-5,7,-15),a:new V3(-3.2,1,.6)},{g:P.gR,v:new V3(5,7,-15),a:new V3(-3.2,-1,-.6)}];
   for(let i=0;i<3;i++)dust(new V3(rnd(-5,5),1,s.GZ),2.4,0xa08a68);fx.flash(new V3(0,3,s.GZ),3,40,.4,0xffe0b0);sfx('boom',1);sfx('shot',.8);shake(.9,.8);
   caption('Khoảng 10 giờ 45 phút: xe tăng 390 húc đổ cổng chính Dinh Độc Lập.')}
  for(const l of s.leaves){if(l.v){l.v.y-=22*dt;l.g.position.addScaledVector(l.v,dt);l.g.rotation.x+=l.a.x*dt;l.g.rotation.y+=l.a.y*dt;l.g.rotation.z+=l.a.z*dt;if(l.g.position.y<=.15&&l.v.y<0){l.g.position.y=.15;l.g.rotation.x=-PI/2;l.g.rotation.z=0;l.v=null;dust(l.g.position.clone(),1.4,0xa08a68)}}}
  const c=s.crash<0?-1:s.t-s.crash,P=s.p.userData;
  if(s.crash<0){if(s.t<5){cam.position.set(T.position.x+9,2.4,T.position.z+5);cam.lookAt(T.position.x,1.6,T.position.z-8)}else{cam.position.set(15,4,s.GZ-14);cam.lookAt(0,2,T.position.z-2)}}
  else if(c<3.5){cam.position.set(15,4,s.GZ-14);cam.lookAt(0,2,T.position.z-2)}
  else if(c<9){const k=Math.min(1,(c-3.5)/5.5),e=k*k*(3-2*k);cam.position.set(15*(1-e)+20*e,4+32*e,(s.GZ-14)*(1-e)+56*e);cam.lookAt(0,2+29*e,(T.position.z-2)*(1-e))}
  else{cam.position.set(20+Math.sin(c*.1)*2,36,56);cam.lookAt(0,31,0)}
  P.flagOld.userData.wave(s.t);if(P.flagNew.visible)P.flagNew.userData.wave(s.t);
  if(c>=9.5&&s.ph===0){s.ph=1;caption('Lá cờ của chính quyền Sài Gòn trên nóc Dinh bị hạ xuống.')}
  if(s.ph===1){P.flagOld.position.y=Math.max(26.4,P.flagOld.position.y-dt*2.4);if(P.flagOld.position.y<=26.4){s.ph=2;s.ft=0;P.flagOld.visible=false;P.flagNew.visible=true;P.flagNew.position.y=26.4;
    caption('11 giờ 30 phút ngày 30-4-1975: lá cờ cách mạng được kéo lên trên nóc Dinh Độc Lập. Chiến dịch Hồ Chí Minh toàn thắng!')}}
  if(s.ph===2){P.flagNew.position.y=Math.min(33.3,P.flagNew.position.y+dt*1.7);if(P.flagNew.position.y>=33.3){s.ph=3;s.ft=0}}
  if(s.ph===3){s.ft+=dt;if(s.ft>4&&!s.done){s.done=true;caption('');finalCard()}}}
};

/* ================= KẾT QUẢ & ĐIỂM ================= */
function loadScores(){try{return JSON.parse(localStorage.getItem('vdl-scores')||'[]')}catch(e){return[]}}
function saveScore(){const a=loadScores();a.push({name:G.name,id:G.id,score:G.score,at:new Date().toLocaleString('vi-VN')});a.sort((x,y)=>y.score-x.score);try{localStorage.setItem('vdl-scores',JSON.stringify(a.slice(0,50)))}catch(e){}}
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
function toMenu(){closeCard();G.score=0;G.parts=[0,0,0];go(MENU);paused=false;$('#menu').classList.add('on')}
$('#fStart').addEventListener('submit',e=>{e.preventDefault();G.name=$('#iName').value.trim();G.id=$('#iId').value.trim();if(!G.name||!G.id)return;if(RM.on)return roomJoin();audio();G.score=0;G.parts=[0,0,0];$('#menu').classList.remove('on');go(ST1)});
const backMenu=()=>{closeCard();$('#menu').classList.add('on')};
$('#bScores').onclick=()=>{$('#menu').classList.remove('on');scoresCard(backMenu)};
$('#bRef').onclick=()=>{$('#menu').classList.remove('on');refCard(backMenu)};
