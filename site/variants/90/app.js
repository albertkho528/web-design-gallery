const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const bind=(q,fn)=>all(q).forEach((x,i)=>x.onclick=()=>fn(i,x));
function press(q,i){all(q).forEach((x,j)=>x.setAttribute('aria-pressed',i===j))}
const put=(q,t)=>$(q).textContent=t;

let diff=false;$('#diff').onclick=()=>{diff=!diff;$('#diff').setAttribute('aria-pressed',diff);all('tbody tr').forEach(r=>r.hidden=diff&&new Set([...r.cells].slice(1).map(x=>x.innerText)).size===1);put('output',all('tbody tr:not([hidden])').length+' specifications')}
;(()=>{
panelStatus();
function panelStatus(){const status=document.createElement('output');status.id='removed';status.setAttribute('role','status');$('#panel').after(status)}
const pages=["Compare", "Listening guide", "Model detail", "Shortlist"],paths=["home", "listening-guide", "model-detail", "shortlist"];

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
 function load(){put('#removed','');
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

const models=['Air','Peak','Low'],info=['Lightest build with a soft case. Designed for short listening sessions and smaller bags.','Longest listening time and a rigid shell. The headband does not fold.','Folding headband and a full day of playback, with a soft travel sleeve.'];let model=0,list=[];
function renderPage(r){
 if(r===1){view('What matters most on your next trip?',cols(['Lowest weight','Longest playback','Folding with 24 h playback'].map((s,i)=>box(s,['Keep the bag light.','Go longer between charges.','Pack flat for a long day.'][i],'<button class="priority" aria-label="See match · '+s+'">See match</button>')).join('')),true);bind('.priority',i=>{model=i;go(2)})
 }else if(r===2){
 view(models[model]+' · '+info[model],grid(all('thead svg')[model].outerHTML,all('tbody tr').map(x=>row(x.cells[0].textContent,x.cells[model+1].textContent)).join('')+saveBtn(list.includes(model)?'View shortlist':'Add to shortlist')+link(1,'Try another priority')),true);
 $('#save').onclick=()=>{if(!list.includes(model))list.push(model);go(3)}
 }else{view(list.length?'Saved for comparison in this session.':'Your shortlist is empty.',cols(list.map(i=>box(models[i],info[i],'<button class="remove">Remove '+models[i]+'</button>')).join(''))+link(1,'Find another model'),true);bind('.remove',i=>{const removed=models[list[i]];list.splice(i,1);renderPage(3);put('#removed',removed+' removed');(all('.remove')[Math.min(i,list.length-1)]||$('#panel h1')).focus()})}
}

mount(renderPage,cols(box('Find your fit','Choose by weight, battery life or packing space.',link(1))+box('Shortlist','Keep the editions you want to compare. No purchase or signup.',link(3))));
})();