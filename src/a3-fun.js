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
const EV={on:false,iv:0};
function surprise(o){if(EV.on||G.locked||paused)return false;EV.on=true;const T=o.T||3,t0=performance.now();let done=false;
 let e=$('#sur');if(!e){e=document.createElement('div');e.id='sur';document.body.appendChild(e)}
 e.innerHTML=`<div class="sv"></div><div class="sb"><div class="st">${o.tag}</div><h2>${o.title}</h2><p>${o.fact}</p><button id="surGo">${o.btn||'BẤM!'}</button><div class="sbar"><i></i></div><p class="sr"></p></div>`;
 e.className='on';sfx('siren');shake(.25,.4);if(o.start)o.start();
 const bar=e.querySelector('.sbar i'),key=ev=>{if(ev.code==='Space'||ev.code==='Enter'){ev.preventDefault();ev.stopImmediatePropagation();hit()}};
 function end(ok,quick){if(done)return;done=true;clearInterval(EV.iv);removeEventListener('keydown',key,true);e.classList.add(ok?'ok':'no');
  const r=e.querySelector('.sr');if(ok){const pts=(o.pts||80)+(quick?40:0),m=cMult();addScore(pts);comboUp(2);sfx('ok');r.textContent=(quick?'THẦN TỐC! ':'')+o.okMsg+' +'+pts*m+(m>1?' (x'+m+')':'')}else{comboBreak();sfx('bad');r.textContent=o.failMsg}
  if(ok&&o.ok)o.ok();if(!ok&&o.fail)o.fail();setTimeout(()=>{e.className='';EV.on=false},1300)}
 function hit(){if(done)return;end(true,(performance.now()-t0)/1000<1.2)}
 EV.iv=setInterval(()=>{if(paused&&!done){done=true;clearInterval(EV.iv);removeEventListener('keydown',key,true);e.className='';EV.on=false;return}
  const k=1-(performance.now()-t0)/1000/T;bar.style.width=Math.max(0,k)*100+'%';if(k<=0)end(false)},50);
 addEventListener('keydown',key,true);e.querySelector('#surGo').onpointerdown=ev=>{ev.preventDefault();hit()};e.querySelector('.sv').onpointerdown=ev=>{ev.preventDefault();hit()};
 if(ADM.autoQ)setTimeout(hit,500);return true}
