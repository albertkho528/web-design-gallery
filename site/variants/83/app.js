const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const bind=(q,fn)=>all(q).forEach((x,i)=>x.onclick=()=>fn(i,x));
function press(q,i){all(q).forEach((x,j)=>x.setAttribute('aria-pressed',i===j))}
const put=(q,t)=>$(q).textContent=t;

let ack=false;$('.go').onclick=()=>{ack=!ack;put('#status',ack?'ACKNOWLEDGED':'NEEDS REVIEW');put('.go',ack?'Reopen':'Acknowledge');$('#log').insertAdjacentHTML('afterbegin','<p>09:55 &nbsp; '+(ack?'Acknowledged locally':'Reopened locally')+'</p>')};
;(()=>{
const pages=["Monitor", "Incident", "Runbook", "Postmortem"],paths=["home", "incident", "runbook", "postmortem"];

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

let checked=[false,false],summary='';
const steps=['Check response time','Check queue depth'];
function renderPage(r){
 if(r===1){
 view('Image worker · latency above the 250 ms threshold for eight minutes.',grid(row('Opened','09:29 UTC')+row('Peak','380 ms')+row('Recovered','09:37 UTC')+row('Owner',ack?'You · local':'Unassigned'),box('Impact','Delayed thumbnail rendering. Gateway requests continued to respond.',ack?link(2,'Open runbook'):link(0,'Acknowledge on monitor'))),true)
 }else if(r===2){
 view('Review the simulated recovery readings before closing the incident.',steps.map((s,i)=>box(s,checked[i]?['09:55 · 112 ms, below the threshold.','09:55 · 3 jobs pending, below the limit of 12.'][i]:'Snapshot available. No live service is queried.','<button class="run" aria-label="'+(checked[i]?'Checked':'Run check')+' · '+esc(s)+'" aria-pressed="'+checked[i]+'">'+(checked[i]?'Checked':'Run check')+'</button>')).join('')+link(3,'Write postmortem'));
 bind('.run',i=>{checked[i]=true;renderPage(2);all('.run')[i].focus()})
 }else{
 view(summary?'Review closed.':'Record the recovery decision.',summary?box('Closure note',summary)+link(1):!ack?link(0,'Acknowledge first'):!checked.every(Boolean)?link(2,'Complete both checks'):field('Follow-up action','Review queue capacity')+saveBtn('Close review'));
 if($('#save'))$('#save').onclick=()=>accept(s=>{summary=s;put('#status','REVIEW CLOSED');renderPage(3)})
 }
}
$('.go').addEventListener('click',()=>{summary=''})

mount(renderPage,cols(box('Incident record','Inspect the timing, scope and ownership of the image worker alert.',link(1))+box('Recovery procedure','Verify two recovery readings before writing a follow-up.',link(2))));
})();