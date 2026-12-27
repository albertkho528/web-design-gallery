(()=>{
const page=+document.body.dataset.page;
const {nameOf,names,paths,art}={"nameOf": "The Finance Journal", "names": ["Front page", "Money desk", "Glossary", "Invoice", "Edition"], "paths": ["index.html", "money-desk.html", "glossary.html", "calculator.html", "statement.html"], "art": "<svg viewBox=\"0 0 620 420\" aria-hidden=\"true\"><rect width=\"620\" height=\"420\" fill=\"#b3d7f8\"/><circle cx=\"451\" cy=\"147\" r=\"104\" fill=\"#ffdb77\"/><path d=\"M0 286H620V420H0\" fill=\"#1941ae\"/><path d=\"M47 191L255 227 408 101 564 191 433 320 171 320Z\" fill=\"#fffef4\"/><path d=\"M47 191L305 278 564 191 433 320H171Z\" fill=\"#f4f1dd\"/><path d=\"M305 278L408 101 564 191Z\" fill=\"#719de0\"/><path d=\"M305 278L278 49 408 101Z\" fill=\"#11295b\"/><path d=\"M278 49L153 226 305 278Z\" fill=\"#fffef4\"/><path d=\"M47 191L305 278 171 320Z\" fill=\"#5081de\"/><path d=\"M0 330q39 -14 78 0t78 0t78 0t78 0t78 0t78 0t78 0t78 0\" stroke=\"#a4d5ff\" fill=\"none\"/><path d=\"M0 344q39 -14 78 0t78 0t78 0t78 0t78 0t78 0t78 0t78 0\" stroke=\"#a4d5ff\" fill=\"none\"/><path d=\"M0 358q39 -14 78 0t78 0t78 0t78 0t78 0t78 0t78 0t78 0\" stroke=\"#a4d5ff\" fill=\"none\"/><path d=\"M0 372q39 -14 78 0t78 0t78 0t78 0t78 0t78 0t78 0t78 0\" stroke=\"#a4d5ff\" fill=\"none\"/><path d=\"M0 386q39 -14 78 0t78 0t78 0t78 0t78 0t78 0t78 0t78 0\" stroke=\"#a4d5ff\" fill=\"none\"/><path d=\"M0 400q39 -14 78 0t78 0t78 0t78 0t78 0t78 0t78 0t78 0\" stroke=\"#a4d5ff\" fill=\"none\"/><path d=\"M0 414q39 -14 78 0t78 0t78 0t78 0t78 0t78 0t78 0t78 0\" stroke=\"#a4d5ff\" fill=\"none\"/></svg>"};
const root=document.getElementById('workspace'), get=id=>document.getElementById(id);
const old=/^#(?:classic$|[^!])/.test(location.hash)&&page>=3;
if(old){
 document.body.className='inside p'+page;
 document.querySelector('link[href="journey.css"]').remove();
 document.title='Original worksheet · '+nameOf;
 document.body.innerHTML=get('classic').innerHTML;
 const script=document.createElement('script');script.src='flow.js';document.body.append(script);
}else{
 const initial=location.hash.startsWith('#!')?new URLSearchParams(location.hash.slice(2)):new URLSearchParams();
 const state={}, defaults={},rules={};
 let bad=false;
 function field(key,value,pattern){
  defaults[key]=String(value);rules[key]=pattern;
  const saved=initial.get(key);
  if(saved!==null&&!pattern.test(saved))bad=true;
  state[key]=saved!==null&&pattern.test(saved)?saved:defaults[key];
 }
 const num=(key,n)=>field(key,n,/^\d{0,6}(?:\.\d{0,3})?$/);
 const choose=(k,n,max)=>field(k,n,new RegExp('^[0-'+max+']$'));
 const numOK=(k,l,h,step=1)=>state[k]!==''&&+state[k]>=l&&+state[k]<=h&&Math.abs(+state[k]/step-Math.round(+state[k]/step))<1e-7;
 const hash=()=> '#!'+new URLSearchParams(state);
 const link=(i,t=names[i],cl='')=>`<a class="${cl}" data-route="${i}" href="${paths[i]+hash()}" ${i===page?'aria-current="page"':''}>${t}</a>`;
 const btn=(key,value,text,active=false)=>`<button type="button" data-do="${key}" data-val="${value}" ${active?'aria-pressed="true"':''}>${text}</button>`;
 const options=(key,choices,label)=>`<label>${label}<select data-field="${key}">${choices.map((x,i)=>`<option value="${i}" ${+state[key]===i?'selected':''}>${x}</option>`).join('')}</select></label>`;
 const input=(k,label,lo,hi,step=1)=>`<label>${label}<input data-field="${k}" type="number" min="${lo}" max="${hi}" step="${step}" required value="${state[k]}"></label>`;
 const dollars=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD'});
 const error=msg=>{const el=get('alert');el.textContent=msg;el.focus()};
 const message=msg=>{get('info').textContent=msg};
 const go=i=>{if(sync()){if(i===page){refresh();root.focus();return}location.href=paths[i]+hash()}};
 const download=(text,suffix='txt')=>{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));a.download=nameOf+'.'+suffix;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
 };
 function sync(){
  try{history.replaceState(history.state,'',hash())}
  catch{error('The browser blocked saving this address. Copy the current choices before leaving.');return false}
  connect();return true
 }
 function connect(){
 document.querySelectorAll('a').forEach(a=>{const i=paths.indexOf(a.getAttribute('href')?.split('#')[0]);if(i>=0&&!a.hasAttribute('data-classic'))a.href=paths[i]+hash()});
 }
 function refresh(focus){
 const active=document.activeElement,d=active?.dataset;
 const target=focus||(d?.do?'[data-do="'+d.do+'"][data-val="'+d.val+'"]':d?.field?'[data-field="'+d.field+'"]':null);
 root.innerHTML=view();connect();
 if(target)(root.querySelector(target)||root.querySelector('h1')||root).focus({preventScroll:true});
 }
 function mount(){
 if([...initial.keys()].some(k=>!(Object.hasOwn(rules,k)))||[...initial.keys()].length!==new Set(initial.keys()).size)bad=true;
 if(bad){Object.assign(state,defaults);error('Invalid saved choices. Defaults shown. Reset to clear this address.')}
 document.querySelectorAll('a.skip').forEach(a=>a.onclick=e=>{e.preventDefault();const el=get('content')||root;el.focus();el.scrollIntoView()});
 refresh();
 document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-do]');if(!b)return;
 get('alert').textContent='';get('info').textContent='';
 const {do:key,val:v}=b.dataset;
 if(key==='reset'){Object.assign(state,defaults);bad=false;sync();refresh();message('Current choices reset. Earlier addresses and downloaded copies are unchanged.');return}
 action(key,v);
 });
 root.addEventListener('input',e=>{
 const k=e.target.dataset.field;if(!k)return;
 const val=e.target.value;
 if(!rules[k].test(val)){error('Check the format. Edit this field before continuing.');e.target.value=state[k];return}
 get('alert').textContent='';get('info').textContent='';
 state[k]=val;sync();change(k);
 });
 window.addEventListener('hashchange',()=>location.reload());
 window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
 }
num('count',1);num('paid',70);
const valid=()=>numOK('count',1,20)&&numOK('paid',0,100,.01);
function figures(){
 if(!valid())return '<p>Check the invoice amounts below.</p>';
 const n=+state.count,f=n*10000,paid=f*+state.paid/100;
 return `<div class="receipt"><b>${n} promises · ${state.paid}% recovery</b><p>01 May · Paid ${dollars(n*9918.48)}</p><p>30 June · Collected ${dollars(paid)}</p><strong>${dollars(paid-n*9918.48)} net</strong><p>Unpaid face value ${dollars(f-paid)}. The discount absorbed ${dollars(f-n*9918.48)} of the gap between cost and face.</p></div>`
}
const terms=[['Face value','The printed amount due at maturity. One promise commits the fictional issuer to $10,000.'],['Discount','The $81.52 difference between the purchase price and face value for one promise.'],['Refinancing','A second borrowing used to pay the first lender. A late customer invoice can make that borrowing necessary.'],['Recovery','The fraction of face ultimately collected. The 70% case assumes a $7,000 settlement per promise.']];
function view(){
 const chapter=(i,date,h,copy)=>`<section><time>${date}</time><div><h2>${h}</h2><p>${copy}</p><details><summary>${terms[i][0]} in context</summary>${terms[i][1]}</details></div></section>`;
 const clip=`<aside><small>YOUR EDITION · SIMULATED USD</small>${figures()}${link(3,'Change the figures','jump')}</aside>`;
 if(page===1)return `<div class="mast">The Finance Journal</div><h1>Sixty days at the shipyard</h1><div class="press"><article><p>In our fictional May issue, a customer invoice arrives late. Follow the paper from sale to settlement. The original example stays in print beside your revised figures.</p>${art}${chapter(1,'01 MAY','The yard needs cash','A lender parts with $9,918.48 for a promise due in 60 days. Even an uneventful voyage earns only the $81.52 discount.')}${chapter(2,'14 JUN','A receipt slips','The yard expects a customer payment after the paper falls due. A second lender may decline to bridge the gap.')}${chapter(3,'30 JUN','A partial settlement','For every $10,000 promised, the original case returns $7,000. Against purchase price that leaves a $2,918.48 loss.')}${link(2,'Look up the terms →')}</article>${clip}</div>`;
 if(page===2)return `<h1>Words on the invoice</h1><div class="lex">${terms.map(([h,p],i)=>`<div><small>TERM 0${i+1}</small><h2>${h}</h2><p>${p}</p>${link(i===3?3:1,i===3?'Change recovery →':'Read the column →')}</div>`).join('')}</div>`;
 if(page===3)return `<div class="mast">Market Lab / Reader’s edition</div><h1>Rewrite the settlement</h1><div class="press"><article><h2>Original invoice</h2><p>One promise at 70% recovery pays $7,000. Vary either assumption and watch the adjacent clipping change.</p>${input('count','Promises · 1 to 20',1,20)}${input('paid','Recovery · 0 to 100% in hundredths',0,100,.01)}<button data-do="publish" class="primary">Print new figures →</button></article><aside id="clipping">${figures()}</aside></div>`;
 return !valid()?link(3,'Review the invoice'):`<div class="edition"><small>30 JUNE / FICTIONAL SETTLEMENT</small><h1>What came back?</h1>${figures()}<p>Compared with the original single promise at 70%, your overall result changes by ${dollars(+state.count*(+state.paid*100-9918.48)+2918.48)}. No fees or probabilities are assumed.</p><div class="flex">${link(1,'Read annotated article','primary')}${link(3,'Edit amounts')}${btn('clip','','Save clipping')}</div></div>`
}
function change(){get('clipping').innerHTML=figures()}
function action(k){if(k==='clip')return download(root.innerText);valid()?go(4):error('Use 1–20 whole promises and 0–100% recovery with up to two decimals.')}
mount()

}
})();