const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const bind=(q,fn)=>all(q).forEach((x,i)=>x.onclick=()=>fn(i,x));
function press(q,i){all(q).forEach((x,j)=>x.setAttribute('aria-pressed',i===j))}
const put=(q,t)=>$(q).textContent=t;

const stages=['Inquiry','Proposal','Review','Won'],stage=[0,1,0,2,1,0],values=[1400,600,2800,900,1250,500];
$('#deals').innerHTML=['Garden identity','Label refresh','Transit map','Retail display','Cafe signage','Print series'].map((x,i)=>'<div class="row"><b>'+x+'<small>$'+values[i]+'</small></b><select aria-label="'+x+' stage">'+stages.map((s,j)=>'<option '+(stage[i]===j?'selected':'')+'>'+s+'</option>').join('')+'</select></div>').join('');
function draw(){put('output','$'+values.reduce((a,v,i)=>a+(stage[i]===3?0:v),0)+' open');$('figure').innerHTML=stages.map((s,j)=>{const n=stage.filter(x=>x===j).length;return '<div>'+s+' · '+n+'<i style="display:block;height:12px;width:'+(100*n/stage.length)+'%;background:'+['#481451','#692c81','#823589','#97456e'][j]+'"></i></div>'}).join('')}
all('select').forEach((x,i)=>x.onchange=()=>{stage[i]=x.selectedIndex;draw()});draw()
;(()=>{
const pages=["Pipeline", "Opportunities", "Follow-up", "Agenda"],paths=["home", "opportunities", "follow-up", "agenda"];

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

const names=all('#deals b').map(x=>x.firstChild.textContent);let selected=0,tasks=[];
function renderPage(r){
 if(r===1){view('Choose a project to plan the next conversation.',cols(names.map((s,i)=>box(s,stages[stage[i]]+' · $'+values[i],'<button class="pick" aria-label="Plan next action · '+esc(s)+'">Plan next action</button>')).join('')),true);bind('.pick',i=>{selected=i;go(2)})
 }else if(r===2){view(names[selected]+' · '+stages[stage[selected]],box('Suggested next step',['Clarify scope and timeline.','Check that the estimate covers deliverables.','Resolve feedback on the proposal.','Prepare the project handoff.'][stage[selected]])+field('Action','Confirm delivery date')+choices('Due',['Today','Tomorrow','Next week'])+saveBtn('Add to agenda'));$('#save').onclick=()=>accept(s=>{tasks.push([names[selected],s,$('#panel select').value,false]);go(3)})
 }else{view(tasks.length?'Local agenda · '+tasks.filter(x=>!x[3]).length+' remaining':'No follow-ups scheduled.',tasks.map(([name,s,d,c])=>box(name,s+' · '+d,'<button class="finish">'+(c?'Completed':'Mark done')+'</button>')).join('')+link(1,'Plan another action'));bind('.finish',i=>{tasks[i][3]=!tasks[i][3];renderPage(3);all('.finish')[i].focus()})}
}

mount(renderPage,cols(box('Next conversations','Turn a proposal or inquiry into a concrete follow-up.',link(1))+box('Daily agenda','Track actions without sending messages.',link(3))));
})();