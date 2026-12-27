(()=>{
let page=+document.body.dataset.page;
const {nameOf,names,paths}={"nameOf": "Signal Shell", "names": ["~/home", "inputs", "tests", "run", "log"], "paths": ["index.html", "research-md.html", "build-md.html", "run-check.html", "log.html"]};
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
 if(key==='reset'){invalidate();Object.assign(state,defaults);bad=false;sync();refresh();message('Current choices reset. Earlier addresses and downloaded copies are unchanged.');return}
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
choose('claim',0,2);choose('test',0,3);field('failed','',/^[1-3]?$/);
field('run','',/^[a-f0-9]{24}$|^$/);
const receiptKey='signal-shell:last-run';
let localReceipt='';
function signature(){return JSON.stringify([state.run,state.claim,state.test,state.failed])}
function verified(){
 if(!state.run||+state.test!==+state.claim+1)return false;
 if(localReceipt)return localReceipt===signature();
 try{return sessionStorage.getItem(receiptKey)===signature()}catch{return false}
}
function invalidate(){
 state.run='';localReceipt='';
 try{sessionStorage.removeItem(receiptKey)}catch{}
}
const cases=[
 ['btc','Did the return model beat its rival?','target = next_day_return\nfeatures = momentum_30d, trailing_volatility\nwindow = 2024..2025','compare_squared_error','OOS R² = −0.017%','The historical mean had the lower total squared error. A volatility loss measures a different target.'],
 ['yard','What remains after settlement?','face = 10000.00\nrecovery = 0.70\nprice = 9918.48','reconcile_cash','net = −$2,918.48','70% of face returns $7,000. Subtracting the purchase price gives the loss. This borrower is fictional.'],
 ['cms','Who built the CMS?','project = INTI Kepri\nfront_end = Albert Kho\ninfrastructure = Vincent Yongky Pratama','trace_credits','CMS = Vincent Yongky Pratama','Albert handled front-end development, design and SEO. Infrastructure and CMS belong to the collaborator’s scope.']
];
function view(){
 const i=+state.claim,c=cases[i],tree=cases.map((x,j)=>btn('claim',j,'▸ '+x[0]+'.input',j===i)).join('');
 const file=`<pre>${c[2]}</pre>`;
 const commands=cases.map((x,j)=>btn('test',j+1,'$ '+x[3],+state.test===j+1)).join('');
 const screens=[`<h1>Evidence explorer</h1>${tree}`,`<h1>${c[1]}</h1>${file}<p>Inspect the available variables before choosing a test.</p>${link(2,'ls ./tests →','jump')}`,`<h1>Test registry</h1>${cases.map((x,j)=>`<details open><summary>${x[3]}</summary>Reads ${['forecast errors and a return baseline','face, recovery fraction and purchase price','a project ownership record'][j]}. ${btn('load',j+1,'Load '+x[3])}</details>`).join('')}`,`<h1>${c[1]}</h1>${file}<div class="commands">${commands}</div><p>${state.failed?'Last mismatch · '+cases[+state.failed-1][3]+' returned '+cases[+state.failed-1][4]:''}</p><button class="primary" data-do="run">Run selected check</button>`,`<h1>Check log</h1>${verified()?`<h2>PASS / ${c[3]}</h2><pre>${c[4]}</pre><p>${c[5]}</p>${state.failed?'<p>Corrected from '+cases[+state.failed-1][3]+' · '+cases[+state.failed-1][4]+'</p>':''}${btn('save','','Save transcript')}`:`<h2>Awaiting a matching test</h2><p>${c[1]}</p>${file}<p>Run a command against this input to create an evidence record.</p>`} ${link(3,'Rerun →','jump')}`];
 return `<div class="terminal"><aside><small>~/CLAIMS</small>${tree}<p>Active file<br>${c[0]}.input</p>${link(1,'View input')}</aside><article><small>~/${c[0]} / ${names[page]}</small>${screens[page]}</article></div>`
}
function change(){}
function action(k,v){
 if(['claim','test','load','run'].includes(k))invalidate();
 if(k==='claim'){state.claim=v;state.test='0';state.failed='';return go(1)}
 if(k==='test'||k==='load'){state.test=v;if(k==='load')return go(3);sync();return refresh()}
 if(k==='save'&&!verified()){refresh();return error('Run this check again before saving.')}
 if(k==='save')return download(cases[state.claim][1]+'\n'+root.querySelector('article').innerText);
 if(!+state.test)return error('Choose one test to run.');
 if(+state.test!==+state.claim+1){state.failed=state.test;sync();refresh();return error('Conflict. '+cases[+state.test-1][4]+' answers “'+cases[+state.test-1][1]+'” Try a test that reads this file.')}
 state.run=Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>n.toString(16).padStart(2,'0')).join('');
 try{sessionStorage.setItem(receiptKey,signature())}
 catch{
  localReceipt=signature();page=4;refresh();root.focus();
  message('Storage unavailable. Save the transcript here before leaving.');return
 }
 go(4)
}
mount()

}
})();