// 1人ずつの金額：円換算の合計（通貨ごとの表は残す）・名前をタップで1人の内訳
const {launch}=require('../lib');
(async()=>{const b=await launch();
const p=await b.newPage({ignoreHTTPSErrors:true,viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror',e=>{if(!/supabase is not defined/.test(e.message))console.log('ERR',e.message)});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(2500);
const D=process.argv[3];
const r=await p.evaluate(()=>{const o=[];const ok=(n,c)=>o.push((c?'PASS ':'FAIL ')+n);
  localStorage.clear();document.getElementById('authShell').style.display='none';currentTripId='t1';trips=[{id:'t1',name:'ソウル'}];
  applyDataObject({members:['みゆ','あやか','みさき'],wallet:{on:false,ins:[]},expenses:[
    {id:'a',name:'航空券',amount:90000,currency:'JPY',category:'交通',date:'2026-10-08',paidBy:0,participants:[0,1,2]},
    {id:'b',name:'焼肉',amount:60000,currency:'KRW',rate:0.1,category:'食事',date:'2026-10-09',paidBy:1,participants:[0,1,2]},
    {id:'c',name:'カフェ',amount:9000,currency:'KRW',rate:0.1,category:'食事',date:'2026-10-10',paidBy:1,participants:[1,2],split:{m:'ratio',v:{1:2}}}]});
  initAppViews();showTab('settle');
  ok('heading renamed',document.getElementById('sec-personal').textContent.includes('1人ずつの金額'));
  const tables=[...document.querySelectorAll('#personalSummary .pt')];
  ok('currency tables kept + yen table',tables.length===3&&tables[1].textContent.includes('₩')&&tables[2].classList.contains('pt-yen'));
  const yen=[...tables[2].querySelectorAll('.pt-row')].map(x=>x.textContent.replace(/\s+/g,''));
  // みゆ: 立て替え 90000 / 自分の分 30000+2000=32000 / あやか: 立て替え 6000+900=6900 / 自分 30000+2000+600=32600
  ok('yen rows '+yen.join(' | '),yen[0].includes('¥90,000')&&yen[0].includes('¥32,000')&&yen[1].includes('¥6,900')&&yen[1].includes('¥32,600'));
  ok('no yen table when only JPY',(()=>{const save=expenses;expenses=save.filter(e=>e.currency==='JPY');renderPersonalViews();const n=document.querySelectorAll('#personalSummary .pt-yen').length;expenses=save;renderPersonalViews();return n===0;})());
  document.querySelectorAll('#personalSummary .pt-row')[1].click(); // 円の表のあやか
  const sh=document.getElementById('memberSheet');
  ok('sheet opens',sh.classList.contains('active')&&document.getElementById('memberSheetTitle').textContent.includes('あやか'));
  const items=[...sh.querySelectorAll('.mb-item')].map(x=>x.textContent.replace(/\s+/g,''));
  ok('items newest first '+items.join(' | '),items.length===3&&items[0].startsWith('カフェ')&&items[0].includes('₩6,000')&&items[0].includes('≈¥600')&&items[2].startsWith('航空券')&&items[2].includes('¥30,000'));
  ok('hero total',sh.querySelector('.rv-total').textContent.includes('¥32,600'));
  ok('category breakdown',sh.querySelectorAll('.rv-cat').length===2);
  ok('detail text has yen total',memberDetailText(1).includes('[合計・円換算]'));
  return o;});
console.log(r.join('\n'));
await p.waitForTimeout(400);await p.screenshot({path:D+'/membersheet.png'});
await p.evaluate(()=>{closeMemberSheet();const c=document.querySelector('.container');c.scrollTop=document.getElementById('sec-personal').getBoundingClientRect().top+c.scrollTop-20;});
await p.waitForTimeout(400);await p.screenshot({path:D+'/membersheet-table.png'});
await b.close();})();
