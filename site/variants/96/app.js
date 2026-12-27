const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const bind=(q,fn)=>all(q).forEach((x,i)=>x.onclick=()=>fn(i,x));
function press(q,i){all(q).forEach((x,j)=>x.setAttribute('aria-pressed',i===j))}
const put=(q,t)=>$(q).textContent=t;

const channels=['Exhibition','Production','Launch'],posts=[['Can the entrance panel include a tactile map?','The west wall gets direct afternoon light. Let’s move the prints.'],['The printer can run a proof on Thursday.','Should we use recycled paper for the foldout?'],['The opening needs a quiet viewing hour.','The access guide should go out with the invitation.']],roles=['Curator','Designer'];let channel=0,thread=0;const replies=Array.from({length:6},()=>[]);
function stream(i){
 channel=i;thread=i*2;press('aside button',i);put('h1',channels[i]);$('#stream').innerHTML=posts[i].map((x,j)=>'<article><i>'+roles[j][0]+'</i><div><b>'+roles[j]+'</b><small> · '+(10+j)+':15</small><p>'+x+'</p><button aria-label="Thread · '+replies[2*i+j].length+(replies[2*i+j].length===1?' reply':' replies')+' · '+roles[j]+' '+(10+j)+':15">Thread · '+replies[2*i+j].length+(replies[2*i+j].length===1?' reply':' replies')+'</button></div></article>').join('');
 bind('article button',j=>{thread=2*i+j;location.hash='thread'})
}
bind('aside button',stream);stream(0)
;(()=>{
const pages=["Channels", "Thread", "Decision", "Minutes"],paths=["home", "thread", "decision", "minutes"];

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

const minutes=[];
function renderPage(r){
 if(r===1){
 view(channels[channel]+' · '+roles[thread%2],box('Original post',posts[channel][thread%2])+replies[thread].map(s=>box('Your reply',s)).join('')+field('Local reply','Propose a next step')+saveBtn('Add reply')+link(2,'Record decision'));
 $('#save').onclick=()=>accept(s=>{replies[thread].push(s);let t=thread;stream(channel);thread=t;renderPage(1);$('#entry').focus()})
 }else if(r===2){
 view('Capture the outcome for '+channels[channel]+'.',grid(box('Discussion',posts[channel][thread%2])+replies[thread].map(s=>row('Reply',s)).join(''),field('Decision','Use a tactile entrance map')+choices('Owner',['Curator','Designer','Production lead'])+saveBtn('Save decision')),true);
 $('#save').onclick=()=>accept(s=>{minutes.unshift([channels[channel],s,$('#panel select').value]);go(3)})
 }else view(minutes.length?'Studio decisions recorded in this session.':'No decisions recorded.',minutes.map(([c,s,o])=>box(c+' / '+o,s)).join('')+link(0,'Browse discussions'))
}

mount(renderPage,cols(box('Meeting notes','Capture an outcome and give it an owner.',link(2))+box('Decision archive','Review agreements across the three studio channels.',link(3))));
})();