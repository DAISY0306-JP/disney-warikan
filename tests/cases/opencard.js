// 1人ずつの金額：最初から開いている・閉じたことを覚える・開いたら中身が見える位置までスクロールする
const {launch}=require('../lib');
(async()=>{const b=await launch();
const p=await b.newPage({ignoreHTTPSErrors:true,viewport:{width:390,height:844},isMobile:true,hasTouch:true});
p.on('pageerror',e=>{if(!/supabase is not defined/.test(e.message))console.log('ERR',e.message)});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(2500);
const setup=()=>p.evaluate(()=>{
  document.getElementById('authShell').style.display='none';currentTripId='t1';trips=[{id:'t1',name:'ソウル'}];
  applyDataObject({members:['みゆ','あやか','みさき'],wallet:{on:false,ins:[]},expenses:Array.from({length:9},(_,k)=>({id:'e'+k,name:'x'+k,amount:1000*(k+1),currency:k%2?'KRW':'JPY',category:'その他',date:'2026-10-08',paidBy:k%3,participants:[0,1,2]}))});
  initAppViews();showTab('settle');
});
await p.evaluate(()=>localStorage.clear());await setup();
const out=[];const ok=(n,c)=>out.push((c?'PASS ':'FAIL ')+n);
ok('open by default',await p.evaluate(()=>!document.getElementById('cardPersonal').classList.contains('collapsed')));
// 閉じる → 覚える
await p.evaluate(()=>{const c=document.querySelector('.container');c.scrollTop=1e6;});
await p.tap('#sec-personal');await p.waitForTimeout(200);
ok('closed after tap',await p.evaluate(()=>document.getElementById('cardPersonal').classList.contains('collapsed')));
await p.reload();await p.waitForTimeout(2500);await setup();
ok('closed state remembered',await p.evaluate(()=>document.getElementById('cardPersonal').classList.contains('collapsed')));
// 一番下で開く → 中身が下のタブより上に見える
await p.evaluate(()=>{const c=document.querySelector('.container');c.scrollTop=1e6;});await p.waitForTimeout(200);
await p.tap('#sec-personal');await p.waitForTimeout(900);
const r=await p.evaluate(()=>{const t=document.querySelector('#personalSummary .pt-row').getBoundingClientRect(),f=document.getElementById('footerBar').getBoundingClientRect();return{row:t.bottom,tab:f.top,open:!document.getElementById('cardPersonal').classList.contains('collapsed')};});
ok('reopened '+JSON.stringify(r),r.open&&r.row<r.tab);
await p.screenshot({path:process.argv[3]+'/opencard.png'});
await p.reload();await p.waitForTimeout(2500);await setup();
ok('open state remembered',await p.evaluate(()=>!document.getElementById('cardPersonal').classList.contains('collapsed')));
console.log(out.join('\n'));
await b.close();})();
