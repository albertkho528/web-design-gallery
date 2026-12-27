(()=>{
const page=+document.body.dataset.page;
const {nameOf,names,paths,art}={"nameOf": "Project atlas", "names": ["Map", "North", "South", "Plan route", "Itinerary"], "paths": ["index.html", "north-route.html", "south-route.html", "plan-a-tour.html", "itinerary.html"], "art": "<svg viewBox=\"0 0 740 550\" aria-hidden=\"true\"><g stroke=\"#666ae0\" fill=\"none\"><path transform=\"translate(370 275) scale(0.22)\" d=\"M-300 0 Q-200 -30 -166 -140 T20 -150 Q100 -60 210 -98 T244 70 Q190 200 33 165 T-184 144 Q-369 99 -300 0Z\"/><path transform=\"translate(370 275) scale(0.269)\" d=\"M-300 0 Q-200 -30 -166 -140 T20 -150 Q100 -60 210 -98 T244 70 Q190 200 33 165 T-184 144 Q-369 99 -300 0Z\"/><path transform=\"translate(370 275) scale(0.318)\" d=\"M-300 0 Q-200 -30 -166 -140 T20 -150 Q100 -60 210 -98 T244 70 Q190 200 33 165 T-184 144 Q-369 99 -300 0Z\"/><path transform=\"translate(370 275) scale(0.367)\" d=\"M-300 0 Q-200 -30 -166 -140 T20 -150 Q100 -60 210 -98 T244 70 Q190 200 33 165 T-184 144 Q-369 99 -300 0Z\"/><path transform=\"translate(370 275) scale(0.41600000000000004)\" d=\"M-300 0 Q-200 -30 -166 -140 T20 -150 Q100 -60 210 -98 T244 70 Q190 200 33 165 T-184 144 Q-369 99 -300 0Z\"/><path transform=\"translate(370 275) scale(0.46499999999999997)\" d=\"M-300 0 Q-200 -30 -166 -140 T20 -150 Q100 -60 210 -98 T244 70 Q190 200 33 165 T-184 144 Q-369 99 -300 0Z\"/><path transform=\"translate(370 275) scale(0.514)\" d=\"M-300 0 Q-200 -30 -166 -140 T20 -150 Q100 -60 210 -98 T244 70 Q190 200 33 165 T-184 144 Q-369 99 -300 0Z\"/><path transform=\"translate(370 275) scale(0.5630000000000001)\" d=\"M-300 0 Q-200 -30 -166 -140 T20 -150 Q100 -60 210 -98 T244 70 Q190 200 33 165 T-184 144 Q-369 99 -300 0Z\"/><path transform=\"translate(370 275) scale(0.612)\" d=\"M-300 0 Q-200 -30 -166 -140 T20 -150 Q100 -60 210 -98 T244 70 Q190 200 33 165 T-184 144 Q-369 99 -300 0Z\"/><path transform=\"translate(370 275) scale(0.661)\" d=\"M-300 0 Q-200 -30 -166 -140 T20 -150 Q100 -60 210 -98 T244 70 Q190 200 33 165 T-184 144 Q-369 99 -300 0Z\"/><path transform=\"translate(370 275) scale(0.71)\" d=\"M-300 0 Q-200 -30 -166 -140 T20 -150 Q100 -60 210 -98 T244 70 Q190 200 33 165 T-184 144 Q-369 99 -300 0Z\"/><path transform=\"translate(370 275) scale(0.759)\" d=\"M-300 0 Q-200 -30 -166 -140 T20 -150 Q100 -60 210 -98 T244 70 Q190 200 33 165 T-184 144 Q-369 99 -300 0Z\"/><path transform=\"translate(370 275) scale(0.808)\" d=\"M-300 0 Q-200 -30 -166 -140 T20 -150 Q100 -60 210 -98 T244 70 Q190 200 33 165 T-184 144 Q-369 99 -300 0Z\"/><path transform=\"translate(370 275) scale(0.857)\" d=\"M-300 0 Q-200 -30 -166 -140 T20 -150 Q100 -60 210 -98 T244 70 Q190 200 33 165 T-184 144 Q-369 99 -300 0Z\"/><path transform=\"translate(370 275) scale(0.906)\" d=\"M-300 0 Q-200 -30 -166 -140 T20 -150 Q100 -60 210 -98 T244 70 Q190 200 33 165 T-184 144 Q-369 99 -300 0Z\"/><path transform=\"translate(370 275) scale(0.955)\" d=\"M-300 0 Q-200 -30 -166 -140 T20 -150 Q100 -60 210 -98 T244 70 Q190 200 33 165 T-184 144 Q-369 99 -300 0Z\"/><path transform=\"translate(370 275) scale(1.004)\" d=\"M-300 0 Q-200 -30 -166 -140 T20 -150 Q100 -60 210 -98 T244 70 Q190 200 33 165 T-184 144 Q-369 99 -300 0Z\"/><path transform=\"translate(370 275) scale(1.0530000000000002)\" d=\"M-300 0 Q-200 -30 -166 -140 T20 -150 Q100 -60 210 -98 T244 70 Q190 200 33 165 T-184 144 Q-369 99 -300 0Z\"/><path transform=\"translate(370 275) scale(1.102)\" d=\"M-300 0 Q-200 -30 -166 -140 T20 -150 Q100 -60 210 -98 T244 70 Q190 200 33 165 T-184 144 Q-369 99 -300 0Z\"/><path transform=\"translate(370 275) scale(1.151)\" d=\"M-300 0 Q-200 -30 -166 -140 T20 -150 Q100 -60 210 -98 T244 70 Q190 200 33 165 T-184 144 Q-369 99 -300 0Z\"/><path transform=\"translate(370 275) scale(1.2)\" d=\"M-300 0 Q-200 -30 -166 -140 T20 -150 Q100 -60 210 -98 T244 70 Q190 200 33 165 T-184 144 Q-369 99 -300 0Z\"/><path transform=\"translate(370 275) scale(1.249)\" d=\"M-300 0 Q-200 -30 -166 -140 T20 -150 Q100 -60 210 -98 T244 70 Q190 200 33 165 T-184 144 Q-369 99 -300 0Z\"/><path transform=\"translate(370 275) scale(1.298)\" d=\"M-300 0 Q-200 -30 -166 -140 T20 -150 Q100 -60 210 -98 T244 70 Q190 200 33 165 T-184 144 Q-369 99 -300 0Z\"/><path transform=\"translate(370 275) scale(1.347)\" d=\"M-300 0 Q-200 -30 -166 -140 T20 -150 Q100 -60 210 -98 T244 70 Q190 200 33 165 T-184 144 Q-369 99 -300 0Z\"/><path transform=\"translate(370 275) scale(1.3960000000000001)\" d=\"M-300 0 Q-200 -30 -166 -140 T20 -150 Q100 -60 210 -98 T244 70 Q190 200 33 165 T-184 144 Q-369 99 -300 0Z\"/><path transform=\"translate(370 275) scale(1.445)\" d=\"M-300 0 Q-200 -30 -166 -140 T20 -150 Q100 -60 210 -98 T244 70 Q190 200 33 165 T-184 144 Q-369 99 -300 0Z\"/><path transform=\"translate(370 275) scale(1.494)\" d=\"M-300 0 Q-200 -30 -166 -140 T20 -150 Q100 -60 210 -98 T244 70 Q190 200 33 165 T-184 144 Q-369 99 -300 0Z\"/><path transform=\"translate(370 275) scale(1.543)\" d=\"M-300 0 Q-200 -30 -166 -140 T20 -150 Q100 -60 210 -98 T244 70 Q190 200 33 165 T-184 144 Q-369 99 -300 0Z\"/><path transform=\"translate(370 275) scale(1.592)\" d=\"M-300 0 Q-200 -30 -166 -140 T20 -150 Q100 -60 210 -98 T244 70 Q190 200 33 165 T-184 144 Q-369 99 -300 0Z\"/><path transform=\"translate(370 275) scale(1.641)\" d=\"M-300 0 Q-200 -30 -166 -140 T20 -150 Q100 -60 210 -98 T244 70 Q190 200 33 165 T-184 144 Q-369 99 -300 0Z\"/><path transform=\"translate(370 275) scale(1.69)\" d=\"M-300 0 Q-200 -30 -166 -140 T20 -150 Q100 -60 210 -98 T244 70 Q190 200 33 165 T-184 144 Q-369 99 -300 0Z\"/><path transform=\"translate(370 275) scale(1.739)\" d=\"M-300 0 Q-200 -30 -166 -140 T20 -150 Q100 -60 210 -98 T244 70 Q190 200 33 165 T-184 144 Q-369 99 -300 0Z\"/></g><path stroke=\"#202148\" stroke-dasharray=\"6 6\" fill=\"none\" stroke-width=\"2\" d=\"M152 169L536 226 321 410Z\"/></svg>"};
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
choose('start',0,3);field('skip','',/^(?!.*(.).*\1)[0-3]{0,4}$/);choose('stop',0,3);
const places=[
 ['Lookout',3,'Finance · CUFE','Our team tested 30-day momentum and trailing volatility for next-day Bitcoin returns. The historical mean did better in 2024–2025.','What forecast would count as a convincing baseline?'],
 ['Harbor',4,'Simulation · Fictional','The shipyard owes $10,000 after sixty days. At 70% recovery it pays $7,000, a loss of $2,918.48 on the original purchase.','Why does the face-value shortfall differ from the loss?'],
 ['Waterstop',2,'Design · Catalogue','I designed and built a trilingual product website with interactive 3D scenes and direct WhatsApp enquiries for a waterproofing supplier.','How does an enquiry stay connected to a product?'],
 ['INTI Kepri',3,'Development · Publishing','I handled design, front-end development and SEO. Vincent Yongky Pratama built the infrastructure and CMS.','Which choices belong to the page and which to its editor?']
];
function view(){
 const seq=places.map((_,i)=>(i+Number(state.start))%4),remaining=seq.filter(i=>!state.skip.includes(i)),time=remaining.reduce((a,i)=>a+places[i][1],0);
 const s=page<3&&Math.floor(+state.stop/2)!==page-1?(page-1)*2:+state.stop;
 const map=`<div class="terrain">${art}${places.map(([n],i)=>btn('visit',i,(i+1)+' '+n,i===s)).join('')}</div>`;
 const plan=`<ol>${(page===4?remaining:seq).map(i=>`<li>${btn('visit',i,places[i][0]+' · '+places[i][1]+' min',i===s)} ${page===4?'':btn('skip',i,state.skip.includes(i)?'Restore':'Skip')}</li>`).join('')}</ol>`;
 return `<h1>${['','Northern trail','Southern trail','Pick your stops','Field itinerary'][page]}</h1><div class="atlas"><div>${map}${page<3?`<article><small>${places[s][2]}</small><h2>${places[s][0]}</h2><p>${places[s][3]}</p><b>${places[s][4]}</b></article>`:''}</div><div><h2>${time} minutes left</h2>${page===3?options('start',places.map(p=>p[0]),'Departure'):''}${plan}${page===3?btn('finish','','Make itinerary →'):link(3,'Adjust route','jump')} ${page===4&&time?btn('download','','Save route'):''}<p>Choose a named stop for its field notes. Skipped stops stay on the map for reference.</p></div></div>`
}
function change(){sync();refresh()}
function action(k,v){
 if(k==='finish')return state.skip.length===4?error('Restore at least one stop to build a route.'):go(4);
 if(k==='download')return download('Project atlas · Reading route\n'+root.querySelector('.atlas h2').innerText+'\n'+Array.from(root.querySelectorAll('ol button')).map(b=>b.innerText+'\n'+places[b.dataset.val][4]).join('\n\n'));
 if(k==='visit'){state.stop=v;const dest=+v<2?1:2;if(page!==dest)return go(dest)}
 if(k==='skip')state.skip=state.skip.includes(v)?state.skip.replace(v,''):state.skip+v;
 change()
}
mount()

}
})();