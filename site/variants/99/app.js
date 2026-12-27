const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const bind=(q,fn)=>all(q).forEach((x,i)=>x.onclick=()=>fn(i,x));
function press(q,i){all(q).forEach((x,j)=>x.setAttribute('aria-pressed',i===j))}
const put=(q,t)=>$(q).textContent=t;

const key='little-steps-demo-99-v1',monday=new Date();monday.setDate(monday.getDate()-(monday.getDay()+6)%7);
const weekKey=monday.toDateString(),days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];let habits=['Read','Stretch','Sketch'],logbook={};
try{let state=JSON.parse(localStorage.getItem(key));if(state){habits=state.habits;logbook=state.logbook}}catch{}
function storeHabits(){try{localStorage.setItem(key,JSON.stringify({habits,logbook}));put('#storage','Saved on this device')}catch{put('#storage','Storage unavailable · session only')}}
function paint(){
 const log=logbook[weekKey]??={};let count=0;
 put('#period','Week starting '+weekKey);
 $('section').innerHTML='<div class="habit"><b>Routine</b>'+days.map(x=>'<small>'+x+'</small>').join('')+'</div>';
 habits.forEach((s,i)=>{const a=document.createElement('div');a.className='habit';a.innerHTML='<b></b>';a.firstChild.textContent=s;
 days.forEach((d,j)=>{const button=document.createElement('button'),id=i+'-'+j;if(log[id])count++;button.setAttribute('aria-label',s+' '+d);button.setAttribute('aria-pressed',!!log[id]);button.textContent=log[id]?'✓':'·';button.onclick=()=>{log[id]=!log[id];storeHabits();paint();all('section button')[i*7+j].focus()};a.append(button)});$('section').append(a)});
 put('output',count+' of '+habits.length*7+' checks')
}
put('#storage','Use the circles to log or undo a check.');paint()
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

function stats(key){return habits.map((s,i)=>row(s,days.filter((d,j)=>logbook[key]?.[i+'-'+j]).length+' / 7')).join('')}
function renderPage(r){
 if(r===1){
 view('Add a short, repeatable action. Habits and checks are stored in this browser when available.',grid('<h2>Your routines</h2>'+habits.map((s,i)=>row('Routine '+(i+1),s)).join(''),field('New routine','Water plants')+saveBtn('Add to week')),true);
 $('#save').onclick=()=>accept(s=>{if(habits.some(x=>x.toLowerCase()===s.toLowerCase()))return put('#error','That routine already exists.');habits.push(s);storeHabits();paint();go(0)})
 }else if(r===2){
 view('Week beginning '+weekKey,stats(weekKey)+box('Reading your totals','Each marked day counts once. You can return to the week and toggle any day to correct it.',link(3,'See previous weeks')))
 }else{
 view('Weeks saved on this device. New routines show zero for weeks before they were added.',Object.keys(logbook).reverse().map(k=>'<details open><summary>'+esc(k)+'</summary>'+stats(k)+'</details>').join('')+link(0,'Return to week'))
 }
}

mount(renderPage,cols(box('Build your routine','Add a habit to the current week. Keep personal details out of this local demo.',link(1))+box('Weekly totals','Count how often each routine was checked.',link(2))));
})();