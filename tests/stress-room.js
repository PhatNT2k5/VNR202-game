// Thử tải phòng chơi: node dev/server.js (nên kèm DEV_LAG=150), rồi: SERIAL=1 node tests/stress-room.js http://127.0.0.1:3000 60 early
// Stress test API phòng chơi: N người, gửi điểm dồn dập, trùng điểm, tải lại trang, gửi chồng (force), kết thúc sớm.
const SERIAL=process.env.SERIAL==='1';const BASE=process.argv[2]||'http://127.0.0.1:3300',N=+process.argv[3]||50,EARLY=process.argv[4]==='early';
const post=b=>fetch(BASE+'/api/room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}).then(async r=>({st:r.status,j:await r.json()}));
const get=q=>fetch(BASE+'/api/room'+q).then(r=>r.json());
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const {j:c}=await post({action:'create',minutes:1});const code=c.code,key=c.key;
 const P=[];
 await Promise.all([...Array(N)].map(async(_,i)=>{const sid='SE'+(180000+i);const {st,j}=await post({action:'join',code,name:'Người '+i,sid});
  if(st!==200)console.log('join fail',sid,st,j);P.push({sid,tk:j.tk,score:0,sent:[],last:0,i})}));
 // cùng MSSV vào từ 2 máy cùng lúc
 const dup=await Promise.all([post({action:'join',code,name:'A',sid:'DUP1'}),post({action:'join',code,name:'B',sid:'DUP1'})]);
 console.log('dup join statuses',dup.map(d=>d.st+':'+(d.j.tk?'tk':'-')));
 const {j:ra}=await post({action:'join',code,name:'R',sid:'REORD'});
 await post({action:'start',code,key});
 // gói mới (q=6) gửi trước, gói cũ (q=5) đến sau
 {const s2=await post({action:'score',code,sid:'REORD',tk:ra.tk,score:200,q:6});const s1=await post({action:'score',code,sid:'REORD',tk:ra.tk,score:100,q:5});console.log('reorder: server giữ',s1.j.score,'(đúng là 200), accepted gói cũ =',s1.j.accepted)}
 const t0=Date.now(),DUR=EARLY?20000:60000;let stop=false,issues=[];
 const samples=[];
 // host poll
 const hostLoop=(async()=>{while(!stop){const j=await get(`?code=${code}&lb=1&key=${key}`);samples.push(j);
   if(j.players.length!==P.length+2)issues.push('host thấy '+j.players.length+'/'+P.length+' người');
   const sids=new Set(j.players.map(p=>p.sid));if(sids.size!==j.players.length)issues.push('trùng sid trên bảng');
   for(let k=1;k<j.players.length;k++)if(j.players[k].s>j.players[k-1].s)issues.push('sai thứ tự');
   await sleep(500)}})();
 const play=P.map(async p=>{let busy=null;
  const sync=async(force,done)=>{ if(busy&&!force)return; if(SERIAL)while(busy)await busy; const s=p.score;
    const run=async()=>{const r=await post({action:'score',code,sid:p.sid,tk:p.tk,score:s,si:Math.min(2,s/1500|0),sb:0,cb:1+(s%3),done:done?1:0,q:Date.now()});
      if(r.st!==200)issues.push('score '+r.st+' '+JSON.stringify(r.j));else if(r.j.accepted)p.acc=s;return r};
    const pr=run(),bb=pr.catch(()=>{});busy=bb;try{return await pr}finally{if(busy===bb)busy=null}};
  while(!stop){await sleep(200+Math.random()*400);
   // điểm tăng theo bậc 100 → nhiều người trùng điểm, đổi hạng liên tục
   if(Math.random()<.5)p.score+=100*(1+(Math.random()*3|0));
   if(Math.random()<.02){p.score=Math.max(0,p.score-300)} // tải lại trang: quay về điểm đầu chặng
   if(Math.random()<.03){const {st,j}=await post({action:'join',code,name:'Người '+p.i,sid:p.sid,tk:p.tk});if(st!==200)issues.push('rejoin '+st)}
   sync(Math.random()<.15);
  }
  // hết giờ: gửi chốt điểm (force, có thể chồng lên lần gửi đang bay)
  p.final=p.score;await sync(true,false);
 });
 if(EARLY){await sleep(DUR);await post({action:'end',code,key});stop=true}
 else{const st=await get('?code='+code);await sleep(st.endsAt-st.now+50);stop=true}
 await Promise.all(play);await hostLoop;await sleep(300);
 const fin=await get(`?code=${code}&lb=1&key=${key}`);const m=new Map(fin.players.map(p=>[p.sid,p]));
 let lost=0,wrong=0;for(const p of P){const f=m.get(p.sid);if(!f){lost++;continue}if(f.s!==p.final){wrong++;if(wrong<6)console.log('sai điểm',p.sid,'server',f.s,'client cuối',p.final)}}
 console.log(`N=${N} players on board=${fin.players.length} (gồm DUP1) mất=${lost} sai điểm chốt=${wrong} samples=${samples.length}`);
 const u=[...new Set(issues)];console.log('issues',issues.length,u.slice(0,10));
 process.exit(0);
})();
