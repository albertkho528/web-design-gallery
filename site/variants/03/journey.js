(()=>{
const page=+document.body.dataset.page;
const {nameOf,names,paths}={"nameOf": "Quiet identity", "names": ["Index", "Web cases", "Finance cases", "Outline", "Draft"], "paths": ["index.html", "web-work.html", "finance.html", "conversation.html", "draft.html"]};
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
field('order','',/^(?!.*(.).*\1)[0-3]{0,4}$/);choose('topic',0,3);choose('end',0,2);
const labels=[['A · Product enquiry','B · Languages'],['A · CMS','B · Page titles'],['A · Benchmark','B · Risk'],['A · Refinancing','B · Loss']];
const cases=[
 ['Waterstop','Design and development','A waterproofing supplier in Batam needs to connect a product with the question a buyer wants to ask.','I designed and built the three-language catalogue and its interactive product presentation.','My role spans design and implementation. No other credit is claimed here.','A WhatsApp enquiry is available at the product level.','How does the enquiry keep a specific item in view?','How should the same product read in three languages?'],
 ['INTI Kepri','Front end and SEO','An editorial website needs structure for both visitors and future publishing.','I designed the interface and built the front end, including SEO.','Vincent Yongky Pratama built the infrastructure and CMS.','The interface and CMS responsibilities have separate owners.','Where does the page design depend on the CMS?','How would you review a new page title?'],
 ['Bitcoin research','Team analysis','A CUFE course project asks whether recent prices help predict tomorrow’s return.','I worked as part of the course team. We tested 30-day momentum and trailing volatility.','Team research. The results belong to the group.','On held-out 2024–2025 data, our forecast fell short of the historical mean.','Why use the historical mean as a baseline?','How does the volatility result differ?'],
 ['Market Lab','Interactive learning','A simulated money market puts a lender in front of a fictional shipyard promise.','I build interactive learning tools. This example links the assumed recovery to a visible payoff.','The shipyard is a fictional borrower.','A $9,918.48 purchase and $7,000 repayment leave a $2,918.48 loss.','How would you introduce the risk of refinancing?','Which assumption changes the loss most directly?']
];
cases.forEach((_,i)=>choose('q'+i,0,1));
function view(){
 const ids=[...state.order],index=cases.map(([h,r],i)=>btn('case',i,'0'+(i+1)+' / '+r+' — '+h,+state.topic===i)).join('');
 if(!page)return `<h2>Responsibilities</h2><div class="register">${index}</div>${link(3,'Outline · '+ids.length,'jump')}`;
 if(page<3){
 const i=Math.floor(+state.topic/2)===page-1?+state.topic:(page-1)*2,c=cases[i];
 return `<div class="register">${index}</div><article><div><small>CASE 0${i+1} · ${c[1]}</small><h1>${c[0]}</h1><p>${c[2]}</p></div><dl>${['My part','Attribution','Evidence'].map((t,j)=>`<dt>${t}</dt><dd>${c[j+3]}</dd>`).join('')}</dl></article><section>${options('q'+i,labels[i],'Take one question from this case')}<p class="prompt">${c[6+(+state["q"+i])]}</p>${btn('take',i,ids.includes(String(i))?'Question collected ✓':'Collect question +')} ${link(3,'Edit outline ('+ids.length+')')}</section>`;
 }
 const list=ids.map((id,j)=>{const x=cases[id];return `<li><h2>${x[0]}</h2><p>${x[5]}</p>${page===3?options('q'+id,labels[id],'Question '+(j+1))+'<p data-caption="q'+id+'">'+x[6+(+state['q'+id])]+'</p>'+btn('remove',id,'Remove '+x[0]):'<strong>'+x[6+(+state['q'+id])]+'</strong>'}</li>`}).join('');
 if(page===3)return `<h1>Conversation outline</h1><p>Collect questions from at least two cases. Edit your prompts before making an unsent copy.</p><ol>${list}</ol><div class="register">${index}</div>${options('end',['No closing prompt','What would you revisit first?','How would you test this with a reader?'],'Closing prompt')}<button class="primary" data-do="assemble">Assemble outline →</button>`;
 if(ids.length<2)return `<h1>Draft conversation</h1><p>${ids.length} of two required questions collected. The outline keeps your questions in collection order and includes the evidence for each.</p><ol>${list}</ol>${link(3,'Collect two case questions','jump')}`;
 return `<article class="letter"><small>UNSENT / CONVERSATION WITH ALBERT</small><h1>Let’s talk through ${ids.length} projects.</h1><ol>${list}</ol><p>${['','What would you revisit first?','How would you test this with a reader?'][state.end]}</p></article>${link(3,'Edit outline','jump')} ${btn('copy','','Save text')}`
}
function change(k){if(page===3&&k.startsWith('q'))root.querySelector('[data-caption="'+k+'"]').textContent=cases[k.slice(1)][6+(+state[k])];if(page===1||page===2)root.querySelector('.prompt').textContent=cases[k.slice(1)][6+(+state[k])]}
function action(k,v){
 if(k==='case'){state.topic=v;return go(+v<2?1:2)}
 if(k==='assemble')return state.order.length<2?error('Choose a second case and collect its question.'):go(4);
 if(k==='copy')return download(root.querySelector('.letter').innerText);
 if(k==='take'&&!state.order.includes(v))state.order+=v;
 if(k==='remove')state.order=state.order.replace(v,'');
 sync();refresh();message(state.order.length+' case questions in your outline.')
}
mount()

}
})();