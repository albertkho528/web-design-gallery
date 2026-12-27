const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const bind=(q,fn)=>all(q).forEach((x,i)=>x.onclick=()=>fn(i,x));
function press(q,i){all(q).forEach((x,j)=>x.setAttribute('aria-pressed',i===j))}
const put=(q,t)=>$(q).textContent=t;

let day=2,book={2:{0:'Planning',2:'Focus',4:'Break'},4:{3:'Focus'}};
function draw(){
 press('nav button',day);let arr=book[day]??={};
 $('section').innerHTML=Array.from({length:7},(_,i)=>'<button>'+String(i+9).padStart(2,'0')+':00<span class="'+(arr[i]?'busy':'')+'">'+(arr[i]?arr[i].replaceAll('&','&amp;').replaceAll('<','&lt;'):'+  Free hour')+'</span></button>').join('');
 bind('section button',i=>{if(arr[i])delete arr[i];else arr[i]=$('select').value;draw();all('section button')[i].focus()});
 put('output',(day+10)+' May · '+Object.keys(arr).length+(Object.keys(arr).length===1?' hour booked':' hours booked'))
}
bind('nav button',i=>{day=i;draw()});draw()
;(()=>{
const pages=["Calendar", "Week summary", "New block", "Booking"],paths=["home", "week-summary", "new-block", "booking"];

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

let latest=null,canceled=false;
function renderPage(r){
 if(r===1){
 view('Week of 10 May · choose a day to reserve time.',cols(all('#home nav button').map((x,i)=>box(x.textContent.slice(0,3)+' '+(10+i)+' May',(7-Object.keys(book[i]||{}).length)+' free hours','<button class="date" aria-label="Plan this day · '+x.textContent.slice(0,3)+' '+(10+i)+' May">Plan this day</button>')).join('')),true);
 bind('.date',i=>{day=i;draw();go(2)})
 }else if(r===2){
 let slots=Array.from({length:7},(_,i)=>i).filter(i=>!book[day][i]);
 view((10+day)+' May · one-hour blocks in local time.',slots.length?choices('Available start',slots.map(i=>String(i+9).padStart(2,'0')+':00'))+field('Block label','Team sketch session')+saveBtn('Reserve hour'):box('Day full','Choose another date or clear an hour.',link(1)));
 if($('#save'))$('#save').onclick=()=>accept(s=>{let h=slots[$('#panel select').selectedIndex];book[day][h]=s;latest=[day,h,s];canceled=false;draw();go(3)})
 }else{
 const valid=latest&&book[latest[0]][latest[1]]===latest[2];
 view(canceled?'Reservation canceled.':valid?'Hour reserved in this calendar.':'No active reservation.',(valid?box(latest[2],(latest[0]+10)+' May · '+(latest[1]+9)+':00–'+(latest[1]+10)+':00',saveBtn('Cancel reservation')):'')+link(0,'Check calendar'));
 if(valid)$('#save').onclick=()=>{delete book[latest[0]][latest[1]];latest=null;canceled=true;draw();renderPage(3)}
 }
}

mount(renderPage,cols(box('Seven-day overview','Find open hours across the entire week.',link(1))+box('Custom blocks','Name a reservation and review it before returning to the calendar.',link(2))));
})();