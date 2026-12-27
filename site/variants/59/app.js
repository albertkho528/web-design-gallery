'use strict';
const site={"title": "Odd angle", "id": 59, "paths": ["home", "essay", "pair", "shelf"], "labels": ["Issue", "Essay", "Pairings", "Reading queue"]};
const subjects=['Colour','Sound','Architecture'],heads=['Colour after closing','The almost silent bar','The crooked room'];
const lines=[
 ['When the florist rolls down the shutter, the street loses its brightest green. For a few seconds a rectangle of it hangs over the pavement.','Across the road a painter mixes that missing colour. She paints the square twice, beside a red doorway and against a grey wall. The second square looks like a different season.','By morning both patches have dried. The florist opens and the experiment begins again.'],
 ['The drummer lifts both hands. A chair squeaks. Someone folds a coat. For a moment the audience is the band.','The next note lands with surprising force. Listening back, I find the room has filled that gap with a rhythm of its own.','The drummer measures the pause in breaths. In a crowded room it gets a little longer.'],
 ['The house sits between two old paths. Each wall follows a different route. A carpet laid square to either looks wrong.','The carpenter makes a bench for the narrow end. A wedge of unused floor becomes a seat that faces the garden.','I remember the room by that bench. Every line in the house seems to point towards it.']
];
const gloss=[['An afterimage','A neighbouring red','A daily return'],['A suspended beat','The room joins in','A breath as a clock'],['An awkward corner','A new use','A path for the eye']];
const initial={i:0,j:1,line:0,drafts:{},path:[]};
function keyFor(){return [s.i,s.j,s.line].join('-')}
function leaf(i,k){return `<article class="leaf"><small>${subjects[i]} / 0${k+1}</small><h2>${heads[i]}</h2><p>${lines[i][k]}</p><aside>`+['¹','²','³'][k]+' '+gloss[i][k]+'</aside></article>'}
function render(r){
 let {i,j,line:k}=s,theme=`<div class="tools themes">${tabs(subjects,i,'subject')}</div>`,chooser=`<div class="tools"><b>Read beside</b>${subjects.map((v,l)=>l!==i?button('side'+l,v,'aria-pressed="'+(l===j)+'"'):'').join('')}</div>`;
 if(!r)return `<div class="line"><h1>Between the lines</h1>${theme}</div><div class="book">${leaf(i,k)}${leaf(j,k)}</div><div class="line marks"><div class="tools">${tabs(['¹ Absence','² Context','³ Return'],k,'line')}</div>${chooser}</div><div class="line spaced">${link('essay','Read '+subjects[i])}${link('pair','Write a bridge')}</div>`;
 if(r===1)return `<div class="line"><h1>${heads[i]}</h1>${theme}</div><div class="reading">${lines[i].map((t,l)=>`<section><p>${t}</p>${button('mark'+l,'Pair passage '+(l+1)+' / '+gloss[i][l])}</section>`).join('')}</div>`;
 if(r===2)return `<div class="line"><h1>Build a bridge</h1>${chooser}</div><div class="book proof">${leaf(i,k)}${leaf(j,k)}</div><label>What connects these passages? <textarea id="reason" rows="2" maxlength="260" placeholder="Describe one shared detail.">${esc(s.drafts[keyFor()]||'')}</textarea></label>${hint}<div class="tools">${button('save',s.path.some(v=>v.key===keyFor())?'Update bridge':'Add to reading path','class="primary"')}${link('home','Change theme')}</div>`;
 return `<h1>Reading path</h1><p>Read in sequence. Move a bridge up or open it to revisit the two passages.</p>${s.path.map((v,l)=>`<article class="entry"><b>0${l+1}</b><div><h2>${subjects[v.i]} × ${subjects[v.j]} / ${gloss[v.i][v.line]}</h2><p>${esc(v.reason)}</p><div class="tools">${button('visit'+l,'Revisit bridge '+(l+1))}${l?button('up'+l,'Move bridge '+(l+1)+' up'):''}${button('drop'+l,'Remove bridge '+(l+1))}</div></div></article>`).join('')||'<p>Your path is empty. Start by connecting two passages.</p>'}${link('home','Continue reading')}`
}
function edit(el){s.drafts[keyFor()]=el.value}
function act(a,k){
 if(a==='subject'){if(k===s.j)s.j=s.i;s.i=k}
 if(a==='side')s.j=k;
 if(a==='line')s.line=k;
 if(a==='mark'){s.line=k;go('pair');return}
 if(a==='save'){let key=keyFor(),reason=(s.drafts[key]||'').trim();if(reason.length<8)return fail('Write at least eight characters to explain the link.','#reason');
 let v={key,i:s.i,j:s.j,line:s.line,reason},n=s.path.findIndex(x=>x.key===key);if(n<0)s.path.push(v);else s.path[n]=v;go('shelf');return}
 if(a==='visit'){let v=s.path[k];s.i=v.i;s.j=v.j;s.line=v.line;go('pair');return}
 if(a==='up'){let v=s.path.splice(k,1)[0];s.path.splice(k-1,0,v);paint('[data-act=visit'+(k-1)+']');return}
 if(a==='drop'){delete s.drafts[s.path[k].key];s.path.splice(k,1);paint('h1');return}
 paint('[data-act='+a+k+']')
}
'use strict';
const q=s=>document.querySelector(s),qa=s=>Array.from(document.querySelectorAll(s)),esc=v=>String(v).replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';');
const key='study.v3.'+site.id;
let s=structuredClone(initial),local=true,page;
let unreadable=false;
function validDraft(v){
 const index=(i,items)=>Number.isInteger(i)&&i>=0&&i<items.length
 return index(v.i,subjects)&&index(v.j,subjects)&&index(v.line,lines[v.i])&&!Array.isArray(v.drafts)&&Object.values(v.drafts).every(x=>typeof x==='string')&&v.path.every(t=>t&&index(t.i,subjects)&&index(t.j,subjects)&&index(t.line,lines[t.i])&&typeof t.reason==='string'&&t.key===[t.i,t.j,t.line].join('-'))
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
