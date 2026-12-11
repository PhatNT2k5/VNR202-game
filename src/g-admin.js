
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
