(()=>{
const page=+document.body.dataset.page;
const {nameOf,names,paths}={"nameOf": "Working papers", "names": ["Folio", "Methods", "Reader", "Annotate", "Notes"], "paths": ["index.html", "methods.html", "findings.html", "annotate.html", "notes.html"]};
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
choose('paper',0,2);choose('lens',0,3);
const records=[
['A direction is hard to find','−0.017%','Our CUFE team’s next-day Bitcoin return forecast fell short of the historical mean on held-out 2024–2025 observations.','We paired thirty days of momentum with trailing volatility. Out-of-sample R² compares the model’s aggregate squared error with the error from a historical mean. A negative sign puts the model behind.','This test covers one model and period. It leaves other inputs and horizons open.'],
['Magnitude tells another story','−6.410','Exponential weighting recorded a lower QLIKE loss than the rolling estimate of −6.361.','The risk forecast gives the most recent observations greater influence. Its rival is a 30-day rolling volatility estimate. Compare losses on the same test dates, with lower values preferred.','A smaller volatility loss says nothing about the direction of tomorrow’s return.'],
['Trading adds another layer','−0.098','The simulated 30% volatility target recorded a net Sharpe of 0.788 against 0.886 for a fixed Bitcoin and T-bill mix.','We subtract the fixed mix from the targeted strategy at 25 basis points per unit traded. A 95% bootstrap interval for the difference spans −0.30 to +0.10.','The interval includes zero. The strategies also carried different average Bitcoin exposure.']
];
const prompts=['Which inputs would you freeze before repeating the test?','Which simpler rival could change the verdict?','What could a different test period change?'];
function view(){
 const k=+state.paper,r=records[k],mark='§ '+(k+1)+' · '+r[0];
 const anchor=records.map(([h],i)=>btn('paper',i,'§ '+(i+1)+' '+h,i===k)).join('');
 if(page===1)return `<div class="folio"><aside><small>APPARATUS / I–III</small>${anchor}</aside><article><h1>Method ${k+1}</h1><h2>${r[0]}</h2><p>${r[3]}</p><blockquote>${r[4]}</blockquote>${link(2,'Return to § '+(k+1)+' →','jump')}</article></div>`;
 if(page===2)return `<div class="reader"><small>WORKING PAPERS &nbsp; / &nbsp; CUFE · 2024–25</small><h1>Three tests of a forecast</h1>${records.map((x,i)=>`<section id="s${i}" tabindex="-1" class="${i===k?'marked':''}"><article><h2>§ ${i+1} &nbsp; ${x[0]}</h2><p>${x[2]}</p><p>${x[3]}</p></article><aside><strong>${x[1]}</strong><p>${x[4]}</p>${btn('method',i,'Method '+(i+1))} ${btn('mark',i,'Annotate § '+(i+1))}</aside></section>`).join('')}</div>`;
 if(page===3)return `<div class="folio"><aside><small>SELECT A PASSAGE</small>${anchor}</aside><article><h1>Marginalia</h1><h2>${mark}</h2><p>${r[2]}</p><blockquote>${r[4]}</blockquote>${options('lens', ['Choose a lens','Replication','Alternative baseline','Scope'],'Seminar question')}<p>${prompts[+state.lens-1]||'Choose what to ask about this passage.'}</p><button class="primary" data-do="file">File annotation →</button> ${link(2,'Read passage')}</article></div>`;
 return state.lens==='0'?`<article class="print"><small>ANNOTATION PREVIEW</small><h1>${mark}</h1><p>${r[2]}</p><blockquote>${r[4]}</blockquote>${link(3,'Choose a question for this passage','jump')}</article>`:`<article class="print"><small>ANNOTATED EXTRACT / 2024–25</small><h1>${mark}</h1><p>${r[1]} · ${r[2]}</p><blockquote>Caveat — ${r[4]}</blockquote><h2>${prompts[+state.lens-1]}</h2></article><div class="flex">${link(3,'Revise note','jump')}${btn('export','','Download annotation')}</div>`;
}
function change(){refresh()}
function action(k,v){
 if(k==='export')return download(root.querySelector('article').innerText);
 if(k==='file')return state.lens==='0'?error('Choose a discussion lens for this finding.'):go(4);
 state.paper=v;if(k==='method'||k==='mark')return go(k==='method'?1:3);
 sync();refresh()
}
mount();
if(page===2&&location.hash.startsWith('#!'))get('s'+state.paper).focus();

}
})();