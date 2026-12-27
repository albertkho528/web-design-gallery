'use strict';
const site={"title": "Folio Deals", "id": 85, "paths": ["home", "opportunities", "follow-up", "agenda"], "labels": ["Pipeline", "Opportunities", "Follow-up", "Agenda"]};
const titles=['Garden identity','Label refresh','Transit map','Retail display','Cafe signage','Print series'],cost=[1400,600,2800,900,1250,500],phases=['Inquiry','Proposal','Review','Won'],due=['Today','Tomorrow','Next week'];
const initial={i:0,mode:0,deals:[0,1,0,2,1,0].map((stage,i)=>({stage,due:0,draft:'',events:[['Brief received for garden launch','Estimate for two sizes sent','Route list supplied','Store team marked up the proof','Sign measurements agreed','Six print concepts requested'][i]]})),tasks:[]};
function render(r){
 let i=s.i,f=s.deals[i],open=cost.reduce((a,b,j)=>a+(s.deals[j].stage===3?0:b),0),win=s.deals.filter(x=>x.stage===3).length;
 let total=`<div class="stats"><strong>$${open.toLocaleString('en-US')} open</strong><span>${win} / 6 won · ${Math.round(win/6*100)}% converted</span><span>${s.tasks.filter(t=>!t.done).length} due action${s.tasks.filter(t=>!t.done).length===1?"":"s"}</span></div>`;
 if(!r)return `<div class="line"><h1>Pipeline</h1><div>${tabs(['Board','Compact list'],s.mode,'mode')}</div></div>${total}<p>Stage count · each track spans all six projects</p><div class="${s.mode?'compact':'board'}">${phases.map((phase,j)=>{
 let ids=titles.map((_,i)=>i).filter(i=>s.deals[i].stage===j);
 return `<section><h2>${phase} · ${ids.length}</h2><div class="track"><div style="width:${100*ids.length/6}%"></div></div>${ids.map(k=>button('deal'+k,`<strong>${titles[k]}</strong><span>$${cost[k]}</span><small>${s.tasks.filter(t=>!t.done&&t.i===k).length} due →</small>`)).join('')||'<p>No projects</p>'}</section>`}).join('')}</div>`;
 let selector=`<label>Project <select id="project">${opt(titles,i)}</select></label>`,suggest=['Clarify scope and timeline.','Check that the estimate covers deliverables.','Resolve feedback on the proposal.','Prepare the project handoff.'][f.stage];
 if(r===1)return `<div class="line"><h1>${titles[i]}</h1>${selector}</div>${total}<div class="duo"><article><small>Activity / $${cost[i]}</small><ol>${f.events.map(t=>'<li>'+esc(t)+'</li>').join('')}</ol></article><section><label>${titles[i]} stage <select id="stage">${opt(phases,f.stage)}</select></label><p class="spaced">${suggest}</p>${link('follow-up','Plan action for '+titles[i])}</section></div>`;
 if(r===2)return `<h1>Next conversation</h1><article class="sheet">${selector}<p class="spaced">${phases[f.stage]} · ${suggest}</p><label>Action for ${titles[i]}<textarea id="draft" rows="3" maxlength="160">${esc(f.draft)}</textarea></label><div class="line"><label>Due <select id="due">${opt(due,f.due)}</select></label>${button('add','Schedule locally','class="primary"')}</div>${hint}</article>`;
 return `<h1>Agenda</h1><p role="alert" id="duplicate"></p>${total}${[...due,'Completed'].map((label,j)=>`<section class="group"><h2>${label}</h2><div>${s.tasks.map((t,k)=>(t.done?3:t.due)!==j?'':`<div class="line task"><div><b>${titles[t.i]}</b><p>${esc(t.text)}</p></div>${t.done?'':`<label>Move <select id="move${k}" aria-label="Reschedule ${titles[t.i]} action ${k+1}">${opt(due,t.due)}</select></label>`}${button('done'+k,(t.done?'Restore ':'Complete ')+titles[t.i]+' #'+(k+1))}</div>`).join('')||'No actions'}</div></section>`).join('')}${link('home','Review pipeline')}`
}
function edit(el){
 let i=+el.value,f=s.deals[s.i];
 if(el.id==='project')s.i=i;
 if(el.id==='draft'){f.draft=el.value;return}
 if(el.id==='due'){f.due=i;return}
 if(el.id==='stage'){f.events.push(phases[f.stage]+' → '+phases[i]);f.stage=i}
 if(el.id.startsWith('move')){let t=s.tasks[+el.id.slice(4)];t.due=i;s.deals[t.i].events.push('Rescheduled · '+t.text+' / '+due[i])}
 paint('#'+el.id)
}
function act(a,k){
 if(a==='mode'){s.mode=k;paint('[data-act=mode'+k+']')}
 if(a==='deal'){s.i=k;go('opportunities')}
 if(a==='add'){let f=s.deals[s.i],text=f.draft.trim();if(text.length<3)return fail('Describe the action in at least three characters.','#draft');
 if(s.tasks.some(t=>t.i===s.i&&!t.done&&t.text===text))return fail('Already scheduled. Change the due date in Agenda.','#draft');
 s.tasks.push({text,i:s.i,due:f.due,done:false});f.events.push('Scheduled · '+text+' / '+due[f.due]);f.draft='';f.due=0;go('agenda')}
 if(a==='done'){let t=s.tasks[k];
 if(t.done&&s.tasks.some(x=>!x.done&&x.i===t.i&&x.text===t.text)){
  q('#duplicate').textContent='This action is already open. Change its due date instead.'
  return
 }
 t.done=!t.done;s.deals[t.i].events.push((t.done?'Completed':'Restored')+' · '+t.text);paint('[data-act=done'+k+']')}
}
'use strict';
const q=s=>document.querySelector(s),qa=s=>Array.from(document.querySelectorAll(s)),esc=v=>String(v).replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';');
const key='study.v3.'+site.id;
let s=structuredClone(initial),local=true,page;
let unreadable=false;
function validDraft(v){
 const index=(i,items)=>Number.isInteger(i)&&i>=0&&i<items.length
 return index(v.i,titles)&&index(v.mode,[0,1])&&v.deals.every(d=>index(d.stage,phases)&&index(d.due,due)&&d.events.every(x=>typeof x==='string'))&&v.tasks.every(t=>t&&index(t.i,titles)&&index(t.due,due)&&typeof t.done==='boolean'&&typeof t.text==='string')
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
