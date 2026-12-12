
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
