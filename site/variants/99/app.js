const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const bind=(q,fn)=>all(q).forEach((x,i)=>x.onclick=()=>fn(i,x));
function press(q,i){all(q).forEach((x,j)=>x.setAttribute('aria-pressed',i===j))}
const put=(q,t)=>$(q).textContent=t;

const key='little-steps-demo-99-v1',days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const thisWeek=()=>{const d=new Date();d.setDate(d.getDate()-(d.getDay()+6)%7);return d.toDateString()};
const defaults=()=>({version:1,habits:['Read','Stretch','Sketch'],ids:['0','1','2'],logbook:{}});
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
let weekKey=thisWeek(),state=defaults(),message='',pending=[],bad=false,temporary=false;
function read(){
 const raw=localStorage.getItem(key);
 if(raw===null)return null;
 try{
  const x=JSON.parse(raw);
  if(!object(x)||('version' in x&&x.version!==1)||!Array.isArray(x.habits)||!x.habits.length||
    x.habits.some(h=>typeof h!=='string'||!h.trim())||new Set(x.habits.map(h=>h.toLowerCase())).size!==x.habits.length||!object(x.logbook))throw Error();
  // Old records are append-only. Keep every existing day key and make its routine ID explicit.
  if(!('ids' in x))x.ids=x.habits.map((_,i)=>String(i));
  if(!Array.isArray(x.ids)||x.ids.length!==x.habits.length||new Set(x.ids).size!==x.ids.length||
     x.ids.some(k=>typeof k!=='string'||!/^\d+$/.test(k)))throw Error();
  for(const [week,checks] of Object.entries(x.logbook)){
   if(!Number.isFinite(Date.parse(week))||!object(checks))throw Error();
   for(const [name,v] of Object.entries(checks)){
    if(!/^\d+-[0-6]$/.test(name)||!x.ids.includes(name.split('-')[0])||typeof v!=='boolean')throw Error();
   }
  }
  x.version=1;return x;
 }catch{bad=true;throw Error('Invalid record')}
}
function reflect(){
 put('#storage',message);put('#statusText',message);
 $('#retry').hidden=!temporary;$('#resetData').hidden=!bad;
}
function sync(){
 weekKey=thisWeek();
 if(!pending.length){
  try{
   const saved=read();state=saved||defaults();bad=temporary=false;
   message=saved?'Saved on this device':'Preview · no checks saved yet';
  }catch{temporary=true;message=bad?'Unrecognized saved data · session only. Original left untouched':'Storage unavailable · session only'}
 }
 paint();reflect();
}
function apply(x,op){
 let i=x.habits.findIndex(s=>s.toLowerCase()===op.name.toLowerCase());
 if(i<0){
  i=x.habits.length;x.habits.push(op.name);
  let id=i;while(x.ids.includes(String(id)))id++;x.ids.push(String(id));
 }
 if(op.day!==undefined)(x.logbook[op.week]??={})[x.ids[i]+'-'+op.day]=op.value;
}
function commit(op,after){
 if(op)pending.push(op);
 const write=()=>{
  weekKey=thisWeek();
  try{
   const prior=read()||defaults();
   pending.forEach(change=>apply(prior,change));
   localStorage.setItem(key,JSON.stringify(prior));
   state=prior;pending=[];bad=temporary=false;message='Saved on this device';
  }catch{
   pending.forEach(change=>apply(state,change));temporary=true;
   message=bad?'Unrecognized saved data · session only. Original left untouched':'Storage unavailable · session only';
  }
  paint();reflect();after?.();
 };
 if(navigator.locks?.request)navigator.locks.request(key,write);else write();
}
$('#retry').onclick=()=>commit(null,()=>window.dispatchEvent(new Event('hashchange')));
$('#resetData').onclick=()=>{
 if(!bad||!confirm('Replace unreadable demo data with the routines shown in this tab?'))return;
 try{read();sync();return}catch{}
 try{localStorage.setItem(key,JSON.stringify(state));pending=[];sync()}catch{reflect()}
};
function paint(){
 const log=state.logbook[weekKey]||{};let count=0;
 const active=$('section').contains(document.activeElement)?document.activeElement.getAttribute('aria-label'):null;
 put('#period','Week starting '+weekKey);
 $('section').innerHTML='<div class="habit"><b>Routine</b>'+days.map(x=>'<small>'+x+'</small>').join('')+'</div>';
 state.habits.forEach((s,i)=>{const a=document.createElement('div');a.className='habit';a.innerHTML='<b></b>';a.firstChild.textContent=s;
 days.forEach((d,j)=>{
  const button=document.createElement('button'),id=state.ids[i]+'-'+j;if(log[id])count++;
  button.setAttribute('aria-label',s+' '+d);button.setAttribute('aria-pressed',!!log[id]);button.textContent=log[id]?'✓':'·';
  button.onclick=()=>{const week=thisWeek();commit({name:s,week,day:j,value:week!==weekKey||!log[id]})};a.append(button)
 });$('section').append(a)});
 put('output',count+' of '+state.habits.length*7+' checks');
 if(active)all('section button').find(b=>b.getAttribute('aria-label')===active)?.focus({preventScroll:true})
}
sync();
;(()=>{
const pages=["Week", "Routines", "Review", "History"],paths=["home", "routines", "review", "history"];

const home=document.querySelector('#home'),panel=document.querySelector('#panel');
const esc=v=>String(v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
function link(i,label=pages[i]){return '<a href="#'+paths[i]+'">'+esc(label)+'</a>'}
const go=i=>{location.hash=paths[i]};
function row(name,value){return '<div class="line"><strong>'+esc(name)+'</strong><span>'+esc(value)+'</span></div>'}
function box(title,desc,action=''){return '<div class="unit"><h3>'+esc(title)+'</h3><p>'+esc(desc)+'</p>'+action+'</div>'}
const choices=(name,options)=>'<label>'+esc(name)+'<select>'+options.map(x=>'<option>'+esc(x)+'</option>').join('')+'</select></label>';
const saveBtn=t=>'<button class="go" id="save">'+esc(t)+'</button>';
const field=(label,place='')=>'<label>'+esc(label)+'<input id="entry" maxlength="70" placeholder="'+esc(place)+'"></label><output id="error" role="alert"></output>';
function accept(cb){const s=$('#entry').value.trim();if(s.length<3){put('#error','Enter at least three characters.');$('#entry').focus();return}cb(s)}
function view(lead,body,wide=false){panel.innerHTML='<h1 tabindex="-1">'+pages[route]+'</h1><p class="lead">'+esc(lead)+'</p><div class="desk '+(wide?'wide':'')+'">'+body+'</div>'}
function cols(s){return '<div class="cols">'+s+'</div>'}
function grid(a,b){return '<div class="duo"><div class="stack">'+a+'</div><div class="stack">'+b+'</div></div>'}
let route=0;
function mount(render,more){
 const menu=$('#menu');menu.innerHTML=pages.map((s,i)=>link(i)).join('');
 $('#more').innerHTML=more;
 function load(){
 if(weekKey!==thisWeek())sync();
 route=Math.max(0,paths.indexOf(location.hash.slice(1)));
 all('#menu a').forEach((x,i)=>i===route?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current'));
 home.hidden=route!==0;panel.hidden=!route;
 if(route)render(route);
 else panel.innerHTML='';
 document.title=pages[route]+' · '+$('header b').textContent;
 const target=route?panel.querySelector('h1'):home;
 target.focus({preventScroll:true});window.scrollTo(0,0);
 }
 window.addEventListener('hashchange',load);load()
}

function stats(key){return state.habits.map((s,i)=>row(s,days.filter((d,j)=>state.logbook[key]?.[state.ids[i]+'-'+j]).length+' / 7')).join('')}
function renderPage(r){
 if(r===1){
 view('Add a short, repeatable action. Habits and checks are stored in this browser when available.',grid('<h2>Your routines</h2><div id="roster">'+state.habits.map((s,i)=>row('Routine '+(i+1),s)).join('')+'</div>',field('New routine','Water plants')+saveBtn('Add to week')),true);
 $('#save').onclick=()=>accept(s=>{if(state.habits.some(x=>x.toLowerCase()===s.toLowerCase()))return put('#error','That routine already exists.');commit({name:s},()=>go(0))})
 }else if(r===2){
 view('Week beginning '+weekKey,stats(weekKey)+box('Reading your totals','Each marked day counts once. You can return to the week and toggle any day to correct it.',link(3,'See previous weeks')))
 }else{
 view(message+'. New routines show zero for prior weeks.',[...new Set([weekKey,...Object.keys(state.logbook)])].sort((a,b)=>Date.parse(b)-Date.parse(a)).map(k=>'<details open><summary>'+esc(k)+'</summary>'+stats(k)+'</details>').join('')+link(0,'Return to week'))
 }
}

function resume(){
 sync();
 if(route===1&&$('#roster'))$('#roster').innerHTML=state.habits.map((s,i)=>row('Routine '+(i+1),s)).join('')
 if(route>1)renderPage(route)
}
window.addEventListener('storage',e=>{if(e.key===key||e.key===null)resume()});
window.addEventListener('pageshow',resume);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)resume()});
function midnight(){
 const d=new Date();d.setHours(24,0,0,0);
 setTimeout(()=>{resume();midnight()},Math.max(100,d-Date.now()+20))
}
midnight();
mount(renderPage,cols(box('Build your routine','Add a habit to the current week. Keep personal details out of this local demo.',link(1))+box('Weekly totals','Count how often each routine was checked.',link(2))));
})();