'use strict';
const site={"title": "Parcel Desk", "id": 97, "paths": ["home", "triage", "response", "log"], "labels": ["Queue", "Triage", "Response", "Log"]};
const cases=[
['Missing pickup code','My parcel is ready but the code was missing from the notice.',31,'Locker C · Arrived','Pickup notice created','Replacement code record','Check the pickup desk’s replacement notice.'],
['Damaged box','One corner arrived crushed. What should I do next?',7,'Sorted at depot','Damage reported','Packaging inspection','Record the affected items and retain packaging.'],
['Delivery time','Can I change the delivery window before dispatch?',19,'Label printed','Awaiting dispatch','Dispatch slip','Compare the requested time with the dispatch window.'],
['Wrong locker','The notice points to another station.',12,'Station mismatch','Pickup point corrected','Station confirmation','Check the updated pickup point.']
];
const initial={i:0,filter:0,files:cases.map((_,i)=>({urgent:false,checked:i===3,review:false,note:'',closed:i===3,history:i===3?['Standard · Pickup point corrected']:[]}))};
const code=i=>'PD-'+(400+i),level=f=>f.urgent?'Urgent':'Standard';
function render(r){
 const i=s.i,f=s.files[i],c=cases[i],id=code(i);
 if(!r){
 let open=s.files.filter(x=>!x.closed),late=open.filter(x=>cases[s.files.indexOf(x)][2]>24).length;
 let groups=['Urgent','Standard','Resolved'].map((title,j)=>{
 let rows=cases.map((v,k)=>k).filter(k=>(s.files[k].closed?2:s.files[k].urgent?0:1)===j).sort((a,b)=>cases[b][2]-cases[a][2]);
 if((s.filter===1&&j===2)||(s.filter===2&&j!==2))return '';
 return `<section class="lane"><h2>${['!','○','✓'][j]} ${title} <small>/ ${rows.length}</small></h2>${rows.map(k=>button('ticket'+k,`<b>${code(k)}</b><strong>${cases[k][0]}</strong><span>${j===2?'Closed':cases[k][2]+' h open'}</span><small>${s.files[k].checked?'Evidence checked':'Needs evidence'} →</small>`,'class="label"')).join('')||'<p>No cases in this lane.</p>'}</section>`}).join('');
 return `<div class="line"><h1>Exception queue</h1><div class="tools">${tabs(['All','Open','Resolved'],s.filter,'filter')}</div></div><div class="strip"><strong>${open.length} open</strong> / ${late} over 24 h / oldest first <span>Sample shift · 14:00</span></div>${groups}<p class="fine">Selected file · ${id} / ${c[0]}. Open Triage to check the record. No replies are sent.</p>`
 }
 if(r===3)return `<h1>Case ledger</h1><p>Local history only. Reopening keeps the previous resolution in the record.</p>${s.files.map((x,k)=>x.history.length?`<article class="paper"><div class="line"><h2>${code(k)} · ${cases[k][0]}</h2><b>${x.closed?'Resolved':'Open'}</b></div>${x.history.map(t=>`<p>${esc(t)}</p>`).join('')}${button((x.closed?'reopen':'ticket')+k,(x.closed?'Reopen ':'Inspect ')+code(k))}</article>`:'').join('')}${link('home','Return to queue')}`;
 const head=`<small>${id} / ${level(f)} / ${f.closed?'Resolved':c[2]+' hours open'}</small><h1>${c[0]}</h1>`;
 if(f.closed)return head+link('log','Reopen in ledger');
 if(r===1)return head+`<div class="duo"><article class="paper"><h2>Parcel scans</h2><ol><li>${c[3]}</li><li>${c[4]}</li><li>${c[5]} · ${f.checked?'verified':'missing'}</li></ol><p>${c[1]}</p></article><section><label>Priority for ${id} <select id="level">${opt(['Standard','Urgent'],+f.urgent)}</select></label><p class="spaced">${c[6]}</p>${button('evidence',f.checked?'✓ Evidence checked · undo':'Check sample evidence')}<p class="spaced">${f.urgent?'Shift lead review required.':'Desk agent review.'} You may draft before checking evidence.</p>${link('response','Prepare response')}</section></div>`;
 return head+`<div class="duo"><section><h2>${level(f)} · ${f.urgent?'Shift lead':'Desk agent'}</h2><p>${c[6]}</p><p>${f.checked?'✓ Verified':'Missing'} · ${c[5]}</p>${link('triage','Check file') }<p class="spaced">${f.urgent?(f.review?'✓ Simulated review complete':button('review','Run simulated lead review')):'Standard cases stay with the desk.'}</p></section><article class="paper"><label>Local resolution for ${id}<textarea id="note" rows="4" maxlength="300">${esc(f.note)}</textarea></label><p>Use sample text only. Nothing will be sent.</p>${button('resolve','Resolve locally','class="primary"')}${hint}</article></div>`
}
function edit(el){let f=s.files[s.i];if(el.id==='level'){f.urgent=el.value==='1';f.review=false;paint('#level')}else if(el.id==='note')f.note=el.value}
function act(a,k){
 let f=s.files[s.i];
 if(a==='filter'){s.filter=k;paint('[data-act=filter'+k+']')}
 if(a==='ticket'){s.i=k;go('triage')}
 if(a==='evidence'){f.checked=!f.checked;f.review=false;paint('[data-act=evidence]')}
 if(a==='review'){if(!f.checked)return fail('Check the sample evidence in Triage first.','[data-act=review]');f.review=true;f.history.push('Urgent · Simulated shift lead review');paint('h1')}
 if(a==='resolve'){
 if(!f.checked)return fail('Return to Triage to check the missing evidence.','#note');
 if(f.urgent&&!f.review)return fail('Run the simulated shift lead review first.','[data-act=review]');
 if(f.note.trim().length<3)return fail('Enter at least three characters.','#note');
 f.history.push(level(f)+' · Resolved locally · '+f.note.trim());f.closed=true;f.note='';go('log')}
 if(a==='reopen'){s.i=k;let t=s.files[k];t.closed=false;t.review=false;t.history.push(level(t)+' · Reopened');s.filter=0;go('triage')}
}
'use strict';
const q=s=>document.querySelector(s),qa=s=>Array.from(document.querySelectorAll(s)),esc=v=>String(v).replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';');
const key='study.v3.'+site.id;
let s=structuredClone(initial),local=true,page;
let unreadable=false;
function validDraft(v){
 const index=(i,items)=>Number.isInteger(i)&&i>=0&&i<items.length
 return index(v.i,cases)&&index(v.filter,[0,1,2])&&v.files.every(f=>f.history.every(x=>typeof x==='string'))
}
function compatible(record,shape){
 if(Array.isArray(shape))return Array.isArray(record)&&(!shape.length||(((typeof shape[0]==='string')||record.length===shape.length)&&shape.every((v,i)=>compatible(record[i],v))));
 if(typeof shape==='object')return record!==null&&typeof record==='object'&&Object.entries(shape).every(([k,v])=>compatible(record[k],v));
 return typeof record===typeof shape;
}
try{
 const raw=sessionStorage.getItem(key);
 if(raw!==null){
  try{const record=JSON.parse(raw);if(!compatible(record,initial)||!validDraft(record))throw Error();s=record}
  catch{unreadable=true}
 }
}catch{local=false}
function keep(){if(unreadable){q('#storage').textContent='Saved demo cannot be read. Memory only until you reset this demo.';return}try{sessionStorage.setItem(key,JSON.stringify(s));local=true}catch{local=false}q('#storage').textContent=local?'Changes stay in this tab.':'Memory only. Reload clears changes.'}
const button=(id,label,attrs='')=>`<button data-act="${id}" ${attrs}>${label}</button>`;
const opt=(values,i)=>values.map((v,j)=>`<option value="${j}" ${i===j?'selected':''}>${v}</option>`).join('');
const tabs=(arr,current,key)=>arr.map((v,i)=>button(key+i,v,'aria-pressed="'+(current===i)+'"')).join('');
const link=(r,t)=>`<a class="cta" href="#${r}">${t} →</a>`;
const hint='<p id="err" role="alert"></p>';
function fail(msg,id){q('#err').textContent=msg;let a=q(id);a.setAttribute('aria-invalid','true');a.setAttribute('aria-describedby','err');a.focus()}
function paint(focus){q('main').innerHTML=render(page);keep();if(focus){const t=q(focus)||q('h1');t.tabIndex=t.tagName==='H1'?-1:t.tabIndex;t.focus()}}
function load(){
 page=site.paths.indexOf(location.hash.slice(1));if(page<0)page=0;
 qa('nav a').forEach((a,i)=>i===page?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 paint();document.title=site.labels[page]+' · '+site.title;
 q('h1').tabIndex=-1;q('h1').focus({preventScroll:true});scrollTo(0,0)
}
function go(id){keep();if(location.hash==='#'+id)load();else location.hash=id}
history.scrollRestoration='manual';
window.addEventListener('hashchange',load);
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-act]');if(!b)return;
 let id=b.dataset.act,k=Number(id.replace(/\D/g,'')),a=id.replace(/\d/g,'');
 if(id==='reset'){q('dialog').showModal();return}
 if(id==='clear'){unreadable=false;s=structuredClone(initial);q('dialog').close();go('home');return}
 if(id==='cancel'){q('dialog').close();return}
 act(a,k,b);keep()
});
document.addEventListener('input',e=>{if(e.target.matches('select'))return;if(typeof edit==='function')edit(e.target);keep()});
document.addEventListener('change',e=>{if(e.target.matches('select')){edit(e.target);keep()}});
load();
