const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const bind=(q,fn)=>all(q).forEach((x,i)=>x.onclick=()=>fn(i,x));
function press(q,i){all(q).forEach((x,j)=>x.setAttribute('aria-pressed',i===j))}
const put=(q,t)=>$(q).textContent=t;

let week=0,day=3;const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
function draw(){
 const a=[[134,178,121,248,185,90,109],[161,98,156,184,130,102,79]][week];
 press('nav button',week);put('#sum',a.reduce((x,y)=>x+y)+' total');
 $('#plot').innerHTML=a.map((x,i)=>'<button style="height:'+x/2.6+'%">'+x+'<span>'+days[i]+'</span></button>').join('');
 bind('#plot button',i=>{day=i;detail()});
 function detail(){press('#plot button',day);put('#day',days[day]);put('#plays',a[day]+' plays');let n=39+day*5+week*4;$('#mix').innerHTML='<i style="width:'+n+'%"></i>';put('#note',n+'% returning · '+(100-n)+'% new')}
 detail()
}bind('nav button',i=>{week=i;draw()});draw();
;(()=>{
const pages=["Audience", "Episodes", "Report editor", "Brief"],paths=["home", "episodes", "report-editor", "brief"];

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

const series=['Night markets','A quiet port','Making bread'],shares=[.42,.33,.25];let episode=0,brief=null,captured=null;
function snapshot(){const count=Number($('#plays').textContent.split(' ')[0]);return row('Period',week?'Last week':'This week')+row('Day',days[day])+row('All plays',count)+row(series[episode],Math.round(count*shares[episode])+' estimated plays')}
function renderPage(r){
 if(r===1){
 view('Estimated episode mix for '+days[day]+'. Select a story for the weekly brief.',series.map((x,i)=>box(x,Math.round(100*shares[i])+'% of daily plays · '+['Food after sunset','Meet the ferry crew','A morning at the bakery'][i],'<div class="share" style="width:'+shares[i]*180+'%"></div><button class="pick" aria-label="Use this episode · '+esc(x)+'">Use this episode</button>')).join(''));bind('.pick',i=>{episode=i;go(2)})
 }else if(r===2){
 view('Give the editor a snapshot of the current selection.',grid(snapshot(),field('Report title','Monday notes')+choices('Audience',['Editorial','Production'])+saveBtn('Create brief')),true);
 if(captured&&captured.week===week&&captured.day===day&&captured.episode===episode){
  $('#entry').value=captured.title;$('#panel select').value=captured.audience
 }
 $('#save').onclick=()=>accept(s=>{captured={week,day,episode,title:s,audience:$('#panel select').value};brief=box(s,'Prepared for '+$('#panel select').value)+snapshot()+box('Method','Episode plays use the sample audience mix multiplied by total daily plays, rounded to the nearest play.');go(3)})
 }else{view(brief?'Brief ready for review.':'No brief yet.',(brief||'')+link(2,brief?'Revise brief':'Build a brief'));
 if(captured)$('#panel a').onclick=()=>{({week,day,episode}=captured);draw()}
 }
}

mount(renderPage,cols(box('Episode mix','See which stories contributed to the selected day.',link(1))+box('Method','The total combines seven daily counts. Listener type uses illustrative percentages.',link(2))));
})();