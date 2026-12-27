const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const bind=(q,fn)=>all(q).forEach((x,i)=>x.onclick=()=>fn(i,x));
function press(q,i){all(q).forEach((x,j)=>x.setAttribute('aria-pressed',i===j))}
const put=(q,t)=>$(q).textContent=t;

const subjects=['Missing pickup code','Damaged box','Delivery time','Wrong locker'],requests=['My parcel is ready but the code was missing from the notice.','One corner arrived crushed. What should I do next?','Can I change the delivery window before dispatch?','The locker shown in my notice is at another station.'];let ticket=0,filter=0;
const resolved=[false,false,false,true],reasons=['','','','Pickup point corrected'];
function queue(f,keep=false){
 filter=f;press('nav button',f);let ids=subjects.map((s,i)=>i).filter(i=>!f||resolved[i]===(f===2));
 if(!keep||!ids.includes(ticket))ticket=ids[0]??0;
 $('#queue').innerHTML=ids.map(i=>'<button><small>PD-'+(400+i)+' · '+(resolved[i]?'Resolved':'Open')+'</small>'+subjects[i]+'</button>').join('')||'<p>Queue clear. Return to All.</p>';
 bind('#queue button',j=>{ticket=ids[j];queue(f,true);all('#queue button')[j].focus()});press('#queue button',ids.indexOf(ticket));
 $('article').innerHTML=ids.length?'<small>Customer message / PD-'+(400+ticket)+'</small><h2>'+subjects[ticket]+'</h2><p>'+requests[ticket]+'</p><a href="'+(resolved[ticket]?'#log':'#triage')+'">'+(resolved[ticket]?'View resolution log':'Triage request')+'</a>':'<h2>No outstanding requests</h2>'
}bind('nav button',i=>queue(i));queue(0)
;(()=>{
const pages=["Queue", "Triage", "Response", "Log"],paths=["home", "triage", "response", "log"];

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

const levels=subjects.map(()=>'Standard');
const suggestions=['Request a replacement notice from the pickup desk.','Keep the packaging and record which items were affected.','Check the delivery window on the dispatch slip.','Confirm the station name with the pickup desk.'];
function renderPage(r){
 const level=levels[ticket];
 if(r===1){
 view('PD-'+(400+ticket)+' · '+subjects[ticket],grid(box('Customer request',requests[ticket]),resolved[ticket]?link(3,'Already resolved · see log'):choices('Priority',['Standard','Urgent'])+box('Routing','Urgent cases require a shift lead review in this simulation.')+saveBtn('Prepare response')),true);
 if($('#save')){
  const priority=$('#panel select');
  priority.value=level;
  priority.onchange=()=>{levels[ticket]=priority.value};
  $('#save').onclick=()=>{levels[ticket]=priority.value;go(2)}
 }
 }else if(r===2){
 view('PD-'+(400+ticket)+' · '+level+' · '+(level==='Urgent'?'Shift lead':'Desk agent'),resolved[ticket]?link(3,'See resolved cases'):box('Suggested next step',suggestions[ticket])+field('Resolution note','Describe how the request was handled')+saveBtn('Resolve locally'));
 if($('#save'))$('#save').onclick=()=>accept(s=>{resolved[ticket]=true;reasons[ticket]=level+' · '+s;queue(0,true);go(3)})
 }else{view('Resolved cases · no reply has been sent.',reasons.map((s,i)=>s?box('PD-'+(400+i)+' / '+subjects[i],s,'<button class="again" data-id="'+i+'">Reopen ticket</button>'):'').join('')+(resolved.some(Boolean)?'':box('Log empty','No tickets are currently resolved.'))+link(0,'Back to queue'));bind('.again',(i,x)=>{ticket=+x.dataset.id;reasons[ticket]='';resolved[ticket]=false;queue(0,true);go(0)})}
}

mount(renderPage,cols(box('Triage desk','Set a priority and prepare a response for the highlighted case.',link(1))+box('Resolved cases','Review the resolution notes or reopen a request.',link(3))));
})();