(()=>{
const page=+document.body.dataset.page;
const {nameOf,names,paths,art}={"nameOf": "Harbor Demo", "names": ["Harbor", "Books", "Receipts", "Reserves", "Exceptions"], "paths": ["index.html", "borrower.html", "lesson.html", "run-scenario.html", "settlement.html"], "art": "<svg aria-hidden=\"true\" viewBox=\"0 0 600 300\"><rect width=\"600\" height=\"300\" fill=\"#d5efff\"/><circle cx=\"460\" cy=\"101\" r=\"62\" fill=\"#ffbc55\"/>\n<path d=\"M0 170L80 110 190 178 300 105 480 183 600 142V230H0\" fill=\"#a0cceb\"/>\n<path fill=\"#6494ba\" d=\"M0 205V133H65V205H108V164H180V205H450V160L493 133 544 161V93H567V204H600V233H0\"/>\n<path stroke=\"#194071\" stroke-width=\"7\" fill=\"none\" d=\"M72 221L119 38 164 220M93 117H142M42 57H321L119 30 42 57M274 57V125\"/><rect x=\"237\" y=\"118\" width=\"75\" height=\"32\" fill=\"#ed7143\"/>\n<path fill=\"#fff\" d=\"M126 210V140H197V210\"/><path stroke=\"#123574\" stroke-width=\"10\" stroke-dasharray=\"10 6\" d=\"M135 156H189\"/>\n<rect x=\"213\" y=\"166\" width=\"85\" height=\"46\" fill=\"#2263ef\"/><rect x=\"302\" y=\"166\" width=\"85\" height=\"46\" fill=\"#ff9658\"/><rect x=\"391\" y=\"166\" width=\"63\" height=\"46\" fill=\"#116e78\"/>\n<path d=\"M78 193L429 193 449 174H523L477 257H115Z\" fill=\"#102a58\"/><path d=\"M0 236Q60 220 115 236T230 236T345 236T460 236T600 236V300H0\" fill=\"#297be7\"/><path stroke=\"#99dfff\" stroke-width=\"4\" d=\"M20 259H123M170 274H400M450 254H571M201 248H310\"/></svg>"};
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
choose('hull',2,4);choose('dock',3,4);num('wages',0);num('steel',0);num('debt',0);
const dates=['Mon 12','Tue 13','Wed 14','Thu 15','Fri 16'];
const claims=[['wages',1,3400,'Crew'],['steel',2,4800,'Steel'],['debt',4,10000,'Paper']];
function valid(){return claims.every(([k,,amt])=>numOK(k,0,amt))&&claims.reduce((s,[k])=>s+Number(state[k]),0)<=4000}
function ledger(){
 let balance=1400;
 return dates.map((day,i)=>{
 const income=(+state.hull===i?8200:0)+(+state.dock===i?5600:0);
 const item=claims.find(x=>x[1]===i),release=item?+state[item[0]]:0;
 const due=item?item[2]:0;balance+=income+release-due;
 return {day,income,due,release,balance,tag:item?item[3]:'—'}
 })
}
function schedule(){
 if(!valid())return '<p>Reserve plan exceeds available funds or a bill amount. Correct the allocations.</p>';
 const rows=ledger(),issues=rows.filter(x=>x.balance<0);
 return `<h2>${issues.length?issues.length+' days short':'All dates covered'}</h2><div class="week">${rows.map(r=>`<div class="${r.balance<0?'short':''}"><b>${r.day}</b><p>In ${r.income}</p><p>${r.tag} ${r.due||''}</p><p>Reserve +${r.release}</p><strong>${dollars(r.balance)}</strong></div>`).join('')}</div><p>Unused reserve · ${dollars(4000-claims.reduce((s,[k])=>s+Number(state[k]),0))}</p>${issues.map(x=>'<p>'+x.day+' · carry forward '+dollars(-x.balance)+' unpaid.</p>').join('')}`
}
function view(){
 const receipts=options('hull',dates,'Hull repair · $8,200')+options('dock',dates,'Dock rental · $5,600');
 const allocation=claims.map(([k,d,n,t])=>input(k,t+' · '+dates[d]+' · max $'+n,0,n)).join('');
 const tops=['Harbor operations','The yard’s books','Move incoming cash','Release reserves','Exception register'];
 return `<small>HARBOR QUARTER / FICTIONAL WEEK · MAY 12–16</small><h1>${tops[page]}</h1>${page===1?`<div class="port">${art}<div><h2>Opening cash $1,400</h2><p>Two customers owe $13,800. Three obligations total $18,200. A $4,000 reserve may be released against a bill on its due day.</p><p>Receipts arrive before bills on each date. A negative balance tracks overdue obligations that carry forward. No fees or new borrowing are assumed.</p></div></div>`:''}
 ${page===2?'<div class="port"><div>'+receipts+'</div><p>Move payment dates to see when cash arrives relative to crew wages and steel delivery. A later receipt cannot erase a shortfall on an earlier day.</p></div>':''}
 ${page===3?'<div class="bills">'+allocation+'</div><p>Allocate up to $4,000 in whole dollars. Funds left in reserve stay outside the operating balance.</p>':''}
 <div id="week">${schedule()}</div><div class="flex">${page===3?'<button class="primary" data-do="close">Close the week →</button>':page===4?link(2,'Revise receipts','jump')+link(3,'Reallocate','jump')+(valid()?btn('save','','Download register'):''):link(page+1,page===1?'Schedule receipts →':'Allocate reserves →','primary')}</div>`
}
function change(){get('week').innerHTML=schedule()}
function action(k){if(k==='save')return download(get('week').innerText);return valid()?go(4):error('Use whole dollars up to each bill, with no more than $4,000 across all bills.')}
mount()

}
})();