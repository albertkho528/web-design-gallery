'use strict';
const site={"title": "Studio register", "id": 53, "paths": ["home", "course", "plan", "policy"], "labels": ["Catalog", "Course detail", "Course plan", "Study rules"]};
const units=[
 ['ART 102','Drawing on site','Mon',14,-1,'Build a street panorama from three viewpoints. Start with pencil studies and finish with an annotated foldout.','Pencil, A4 sketchbook'],
 ['SCI 110','Field ecology','Tue',9,-1,'Compile a field diary with habitat maps. Compare observations at the edge and centre of the school garden.','Notebook, walking shoes'],
 ['ART 205','Print studio','Wed',14,0,'Produce five registered two-colour prints from field sketches. Develop a proofing sequence before the final run.','Apron, drawing portfolio'],
 ['SCI 230','Soil systems','Thu',9,1,'Compare soil samples from two gardens. Present a texture chart and discuss how site history affects the result.','Field diary, hand lens'],
 ['ART 260','Book design','Fri',14,2,'Bind a short edition pairing text and images. Test page sequence with a folded paper dummy before sewing.','Blunt folder, paper stock']
];
const initial={filter:0,i:0,j:1,plan:[],prior:[],defer:[],final:false};
const status=i=>units[i][4]===-1||s.prior.includes(units[i][4])?'Ready':s.defer.includes(i)?'Deferred':'Review required';
const full=i=>units[i][0]+' · '+units[i][1];
function syllabus(i){
 let [code,name,day,h,pre,brief,kit]=units[i];
 return `<article><small>${code} / ${day} ${h}:00–${h+2}:00</small><h2>${name}</h2><p>${brief}</p><p>Bring · ${kit}</p><h3>Prerequisite chain</h3>${pre===-1?'<p>Open entry</p>':`<div class="chain" aria-hidden="true">${units[pre][0]} ⟶ ${code}</div><p>Complete ${full(pre)} before ${code}.</p>${button('open'+pre,'Inspect '+units[pre][0])}`}<div class="spaced">${button('save'+i,(s.plan.includes(i)?'Remove ':'Plan ')+code,'class="primary"')}</div></article>`
}
function render(r){
 let i=s.i,u=units[i];
 if(!r)return `<div class="line"><h1>Autumn timetable</h1><small>Westfold School / elective folio 01</small></div><div class="line bar"><div class="tools">${tabs(['All subjects','Art','Science'],s.filter,'dept')}</div>${link('plan','Plan · '+s.plan.length)}</div><div class="week">${units.map(([code,name,day,h],k)=>`<section><h2>${day}</h2>${[9,14].map(t=>`<div><small>${t}:00</small>${t===h&&(!s.filter||code.startsWith(s.filter===1?'ART':'SCI'))?button('open'+k,`<b>${code}</b>${name}<small>${s.plan.includes(k)?status(k):'Syllabus →'}</small>`):'<span>—</span>'}</div>`).join('')}</section>`).join('')}</div><div class="line spaced"><p>Shaded blocks run for two hours. Compare syllabi before building your week.</p>${link('policy','Study rules')}</div>`;
 if(r===1)return `<small>Folio 02 / compare</small><h1>Two syllabi</h1><div class="duo">${[i,s.j].map((k,j)=>`<section><label>${j?'Compare with':'Selected course'} <select id="sel${j}">${opt(units.map((v,k)=>full(k)),k)}</select></label>${syllabus(k)}</section>`).join('')}</div><p role="status">In plan · ${s.plan.map(k=>units[k][0]+' / '+status(k)).join(', ')||'Nothing selected'}</p>${link('plan','Resolve requirements')}`;
 if(r===2)return `<small>Folio 03 / personal study plan</small><h1>${s.final?'Study plan prepared':'Check your week'}</h1>${s.plan.map(k=>{
 let v=units[k],pre=v[4],state=status(k);
 return `<article class="row"><div><small>${v[2]} / ${v[3]}:00</small><h2>${full(k)}</h2>${button('open'+k,'Inspect '+v[0])}</div><section><b>${state}</b>${pre<0?'<p>Open entry.</p>':`<p>Requires ${full(pre)} in a previous term.</p><div class="tools">${button('open'+pre,'Review '+units[pre][0]+' for '+v[0])}${button('prior'+k,(state==='Ready'?'Undo prior credit for ':'Confirm prior credit for ')+units[pre][0])}${state!=='Ready'?button('later'+k,(state==='Deferred'?'Restore ':'Defer ')+v[0]):''}</div>`}</section>${button('save'+k,'Remove '+v[0])}</article>`}).join('')||'<p>No electives yet. Select a time block in the catalog.</p>'}${hint}<p role="status">${s.final?'Ready this term · '+(s.plan.filter(k=>status(k)==='Ready').map(full).join(', ')||'None')+'. Deferred · '+(s.plan.filter(k=>status(k)==='Deferred').map(full).join(', ')||'None')+'. No enrolment was sent.':''}</p><div class="tools">${button('finish','Prepare plan','class="primary"')}${link('home','Edit timetable')}</div>`;
 return `<h1>Study rules</h1><div class="duo"><article><h2>Prior study</h2><p>Foundation courses have no prerequisites. A course listed as required must already be complete. Adding it to this term does not grant prior credit.</p><p>Confirm previous study in the plan only when the sample learner has completed it. Undo a confirmation to reopen the check.</p></article><article><h2>Deferring a course</h2><p>A deferred studio stays in your record for later. It does not count as a class this term. You can restore it from the plan.</p>${link('plan','Check your week')}</article></div>`
}
function choose(k){if(s.j===k)s.j=s.i;s.i=k;if(s.j===s.i)s.j=(k+1)%5}
function edit(el){if(el.id==='sel0'){choose(+el.value);s.filter=0}else{if(+el.value===s.i){s.i=s.j;s.filter=0}s.j=+el.value}paint('#'+el.id)}
function toggle(arr,k){let j=arr.indexOf(k);if(j<0)arr.push(k);else arr.splice(j,1)}
function act(a,k){
 if(a==='dept'){s.filter=k;choose([0,0,1][k]);s.j=[1,2,3][k];paint('[data-act=dept'+k+']');return}
 if(a==='open'){choose(k);if(s.filter&&!units[k][0].startsWith(s.filter===1?'ART':'SCI'))s.filter=0;go('course');return}
 if(a==='finish'){
 if(!s.plan.length)return fail('Choose a course first.','[data-act=finish]');
 if(s.plan.some(i=>status(i)==='Review required'))return fail('Confirm prior study or defer every flagged course.','[data-act=finish]');
 s.final=true;paint('h1');return}
 s.final=false;
 if(a==='save'){toggle(s.plan,k);s.plan.sort();s.defer=s.defer.filter(v=>v!==k)}
 if(a==='prior'){toggle(s.prior,units[k][4]);s.defer=s.defer.filter(v=>v!==k)}
 if(a==='later')toggle(s.defer,k);
 paint('[data-act='+a+k+']')
}
'use strict';
const q=s=>document.querySelector(s),qa=s=>Array.from(document.querySelectorAll(s)),esc=v=>String(v).replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';');
const key='study.v3.'+site.id;
let s=structuredClone(initial),local=true,page;
let unreadable=false;
function validDraft(v){
 const index=(i,items)=>Number.isInteger(i)&&i>=0&&i<items.length
 return index(v.i,units)&&index(v.j,units)&&index(v.filter,[0,1,2])&&[v.plan,v.prior,v.defer].every(a=>a.every(j=>index(j,units)))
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
