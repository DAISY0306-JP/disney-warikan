// 財布に入れたお金も、入れたときのレートで円換算を固定する（読み込み直しても消えない）
const {launch}=require('../lib');
(async()=>{const b=await launch();
const p=await b.newPage({ignoreHTTPSErrors:true,viewport:{width:390,height:844},isMobile:true,hasTouch:true});
p.on('pageerror',e=>{if(!/supabase is not defined/.test(e.message))console.log('ERR',e.message)});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(2500);
const r=await p.evaluate(()=>{const o=[];const ok=(n,c)=>o.push((c?'PASS ':'FAIL ')+n);
  localStorage.clear();document.getElementById('authShell').style.display='none';currentTripId='t1';trips=[{id:'t1',name:'ソウル'}];
  applyDataObject({members:['みゆ','あやか'],krwRate:10,wallet:{on:true,ins:[{id:'old',by:1,amount:10000,currency:'KRW'}]},expenses:[
    {id:'a',name:'焼肉',amount:20000,currency:'KRW',rate:0.1,category:'食事',date:'2026-10-08',paidBy:0,participants:[0,1],wallet:true}]});
  initAppViews();openSetSheet('wallet');
  document.getElementById('walBy').value='0';document.getElementById('walCur').value='KRW';document.getElementById('walAmt').value='30000';
  addWalletIn();
  const x=wallet.ins.find(v=>v.id!=='old');
  ok('rate recorded '+JSON.stringify(x),x&&x.currency==='KRW'&&x.rate===0.1);
  // 保存して読み込み直しても残る
  applyDataObject(JSON.parse(JSON.stringify({members,expenses,krwRate,wallet})));
  ok('rate survives reload',wallet.ins.find(v=>v.id===x.id).rate===0.1);
  // 円の入金にはレートを付けない
  document.getElementById('walBy').value='0';document.getElementById('walCur').value='JPY';document.getElementById('walAmt').value='1000';addWalletIn();
  ok('no rate for JPY',!('rate' in wallet.ins[wallet.ins.length-1]));
  // レートが変わっても、記録した分は変わらない。古い記録（レートなし）は今のレート
  krwRate=20;
  const t=memberYenTotals();
  ok('fixed rate '+t.paid.map(Math.round),Math.round(t.paid[0])===3000+1000&&Math.round(t.paid[1])===2000);
  return o;});
console.log(r.join('\n'));
await b.close();})();
