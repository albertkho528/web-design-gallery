'use strict';
const site={"title": "Lantern weekend", "id": 58, "paths": ["home", "event", "saved", "map"], "labels": ["Programme", "Show notes", "My weekend", "Venues"]};
const days=['Fri 14','Sat 15','Sun 16'],venues=['Paper mill','Courtyard'];
const shows=[
 ['Paper suns','Fold Club','The makers collect translucent offcuts from the print room. Join them at long tables to build a second sunset against the windows.'],
 ['Yard choir','Between Floors','Neighbours sing from opposite balconies. Listen from the centre as a phrase crosses the square.'],
 ['Shadow kitchen','Pan Players','A sieve and a ladle become the moon and a kite in a tabletop shadow play. Stay to inspect the tiny set.'],
 ['Lantern parade','Wick Walkers','A procession of hinged paper creatures gathers at the clock. Follow the tail or watch from the covered arcade.'],
 ['Dusk prints','River Ink','This two-person press makes a skyline from two blocks. Take a turn at the roller and leave a print on the communal line.'],
 ['Closing circle','Afterglow Ensemble','Six storytellers trade lines by lantern light. The final voice comes from the old clock balcony.']
];
const initial={day:0,stage:0,list:0,walk:[[],[],[]],path:[0,0,0]};
const time=m=>Math.floor(m/60)+':'+String(m%60).padStart(2,'0')
function journey(d){
 let start=[1230,1107,1125][d],walk=[8,16][s.path[d]],slack=start-1095-walk
 let plan=days[d]+' · '+shows[2*d][0]+' → '+shows[2*d+1][0]+'\nLeave Paper mill 18:15 + '+walk+' min via '+(s.path[d]?'River arch':'Sun Lane')+' = '+time(1095+walk)+' at Courtyard. Curtain '+time(start)+' · '+Math.abs(slack)+' min '+(slack<0?'late':'spare')+'.'
 return {start,walk,slack,plan}
}
const sign=j=>j?'✦':'◒';
function map(){let detour=s.path[s.day];return `<div class="map"><svg viewBox="0 0 620 420" aria-hidden="true"><defs><pattern id="bricks" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M0 18L18 0" stroke="#604276" stroke-width="3"/></pattern></defs><rect width="620" height="420" fill="#281238"/><path fill="url(#bricks)" d="M0 0H312V162H0ZM365 0H620V103H365ZM0 209H194V420H0ZM253 237H620V420H253Z"/><path d="M-30 183H645M335 -10V204H224V460" stroke="#623e80" stroke-width="30" fill="none"/><path d="${detour?'M131 90H48V369H225V184H468V311':'M131 90V184H468V311'}" stroke="#faff97" stroke-width="7" stroke-dasharray="10 9" fill="none"/><g fill="#fff" font-size="19" font-family="monospace"><text x="450" y="146">SUN LANE</text><text x="268" y="227">${detour?16:8} min →</text><text x="30" y="392">WEST GATE</text></g><circle cx="132" cy="102" r="71" fill="#281238" stroke="#ff9fdd" stroke-width="6"/><path d="M88 110L114 76L139 110L168 76V137H88Z" stroke="#ff9fdd" stroke-width="7" fill="none"/><path d="M468 231L492 280L553 309L495 332L468 386L441 332L384 309L441 281Z" fill="#281238" stroke="#76ffee" stroke-width="7"/></svg>${venues.map((v,j)=>button('stage'+j,v,'aria-pressed="'+(s.stage===j)+'"')).join('')}</div>`}
function render(r){
 let j=s.stage,d=s.day,{start,walk:minutes,slack,plan}=journey(d),hour=['17:00–18:15',time(start)+'–'+time(start+60)],paths=`<h3>Choose the crossing</h3><div class="tools">${tabs(['Sun Lane · 8 min','River arch · 16 min'],s.path[d],'path')}</div><p>${s.path[d]?'Head west first and loop south beneath the arch to avoid the crowd.':'Walk east along the level street, then turn south at the balcony.'} Saturday has just twelve minutes between shows.</p>`,x=shows[2*d+j],walk=s.walk[d],date=`<div class="tools dates">${tabs(days,d,'day')}</div>`;
 if(!r)return `<div class="line"><h1>Sun Lane</h1>${date}</div><div class="spread"><section><div class="tools spaced">${tabs(['Street plan','Plain list'],s.list,'view')}</div>${s.list?venues.map((v,k)=>button('stage'+k,v+' · '+hour[k]+' / '+shows[d*2+k][0],'class="list" aria-pressed="'+(k===j)+'"')).join(''):map()}</section><aside class="rail"><small>August / ${days[d]} / ${j?'Later':'Early'}</small><h2>${venues[j]}</h2><p>${hour[j]}</p><h3>${x[0]}</h3><p>With ${x[1]}</p>${link('event','Open show notes')}<hr>${button('stage'+(1-j),(j?'Earlier':'Later')+' · '+venues[1-j]+' / '+hour[1-j],'class="other"')}</aside></div><div class="line spaced"><p>Sample programme · Choose a day, then a sign. ${minutes} min on this route. Saturday’s tight changeover depends on the crossing.</p>${link('saved','My walking order')}</div>`;
 if(r===1)return `<div class="line"><h1>${x[0]}</h1>${date}</div><div class="spread"><article class="poster"><small>${days[d]} / ${hour[j]}</small><h2>${venues[j]}</h2><p>${x[2]}</p><strong>By ${x[1]}</strong></article><section><h2>Build the walk</h2>${venues.map((v,k)=>button('stage'+k,v+' / '+shows[d*2+k][0],'class="list" aria-pressed="'+(j===k)+'"')).join('')}<p class="spaced">${button('save',walk.includes(j)?'Remove '+x[0]:'Add '+x[0],'class="primary"')}</p>${link('saved','Review walk · '+walk.length)}</section></div>`;
 if(r===2)return `<div class="line"><h1>My weekend</h1>${date}</div><p>${days.map((v,k)=>v+' · '+s.walk[k].length+(s.walk[k].length===1?' stop':' stops')).join(' / ')}</p>${walk.map((k,i)=>`<article class="stop"><small>0${i+1} / ${hour[k]}</small><h2>${venues[k]} · ${shows[2*d+k][0]}</h2>${button('remove'+k,'Remove '+shows[2*d+k][0])}</article>`).join('')||'<p>No stops for this day. Open show notes to add one.</p>'}${paths}${walk.length===2?`<p class="transfer">${plan}</p>`:''}${hint}<div class="tools spaced">${button('check','Check two-stop walk')}${link('event','Choose a show')}${link('map','Walking directions')}</div><output></output>`;
 return `<h1>Between the signs</h1><div class="spread">${map()}<article><h2>${venues[j]}</h2><p>${j?'Look for the four-point light below the balcony. Level seating lines the arcade. The later show starts at '+time(start)+'.':'Find the pink sawtooth sign above the red doors by the west gate. Workshops begin at 17:00. Step-free tables are beside the window.'}</p>${paths}${link('event','Read '+days[d]+' show notes')}</article></div>`
}
function act(a,k){
 let walk=s.walk[s.day];
 if(a==='day')s.day=k;
 if(a==='path')s.path[s.day]=k;
 if(a==='stage')s.stage=k;
 if(a==='view')s.list=k;
 if(a==='save'){if(walk.includes(s.stage))walk.splice(walk.indexOf(s.stage),1);else walk.push(s.stage);walk.sort();go('saved');return}
 if(a==='remove')walk.splice(walk.indexOf(k),1);
 if(a==='check'){if(walk.length!==2)return fail('Choose both venues on the same day to check the transfer.','[data-act=check]');let {plan,slack}=journey(s.day);if(slack<0)return fail('Missed by '+(-slack)+' minutes. Try Sun Lane.','[data-act=path0]');q('output').innerHTML='Walk checked · Both shows fit. No tickets booked. <a class="cta dl" download="walk.txt" href="data:text/plain;charset=utf-8,'+encodeURIComponent('Fictional walk\n'+plan)+'">Save walking notes</a>';return}
 paint(a==='remove'?'h1':'[data-act='+a+k+']')
}
'use strict';
const q=s=>document.querySelector(s),qa=s=>Array.from(document.querySelectorAll(s)),esc=v=>String(v).replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';');
const key='study.v3.'+site.id;
let s=structuredClone(initial),local=true,page;
let unreadable=false;
function compatible(v){
 const bit=i=>i===0||i===1
 const three=(a,f)=>Array.isArray(a)&&a.length===3&&a.every(f)
 return v&&[0,1,2].includes(v.day)&&bit(v.stage)&&bit(v.list)&&three(v.walk,x=>Array.isArray(x)&&x.length<=2&&x.every(bit)&&new Set(x).size===x.length)&&(!Object.hasOwn(v,'path')||three(v.path,bit))
}
try{
 const raw=sessionStorage.getItem(key);
 if(raw!==null){
  try{const record=JSON.parse(raw);if(!compatible(record,initial))throw Error();s={...initial,...record,path:record.path||[0,0,0]};s.walk.forEach(a=>a.sort())}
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
