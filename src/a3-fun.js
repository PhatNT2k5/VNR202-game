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
