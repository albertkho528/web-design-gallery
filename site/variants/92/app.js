const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const bind=(q,fn)=>all(q).forEach((x,i)=>x.onclick=()=>fn(i,x));
function press(q,i){all(q).forEach((x,j)=>x.setAttribute('aria-pressed',i===j))}
const put=(q,t)=>$(q).textContent=t;

const clips=['Rain on tin','Ferry bell','Night insects','Morning tram','Wet pavement','Dock ropes'],tags=['Rain · 32 s','Harbor · 12 s','Garden · 45 s','Transit · 26 s','Rain · 51 s','Harbor · 22 s'];
let matches=[],cursor=0,current=0;
function inspect(i){current=matches[i];location.hash='clip'}
function search(){
 matches=clips.map((x,i)=>i).filter(i=>(clips[i]+' '+tags[i]).toLowerCase().includes($('input').value.trim().toLowerCase()));cursor=0;
 put('output',matches.length+' records');
 $('#results').innerHTML=matches.map(i=>'<button>'+clips[i]+'<small>'+tags[i]+'</small></button>').join('')||'<p>No matches. Clear the search to see all six.</p>';
 bind('#results button',inspect);press('#results button',0)
}
$('input').oninput=search;$('input').onkeydown=e=>{if(!matches.length)return;if(e.key==='Enter')inspect(cursor);if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();cursor=(cursor+(e.key==='ArrowUp'?-1:1)+matches.length)%matches.length;press('#results button',cursor);all('#results button')[cursor].scrollIntoView({block:'nearest'})}};search()

;(()=>{
panelStatus();
function panelStatus(){const status=document.createElement('output');status.id='removed';status.setAttribute('role','status');$('#panel').after(status)}
const pages=["Search", "Clip", "Sequence", "Cue sheet"],paths=["home", "clip", "sequence", "cue-sheet"];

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

let queue=[],sheet='',draftName='';
function lines(q){let t=0;return q.map(i=>{let n=Number(tags[i].split(' ')[2]),s=row(t+'–'+(t+n)+' s',clips[i]);t+=n;return s}).join('')}
function renderPage(r){
 if(r===1){view(clips[current],box(tags[current],['Steady drops on a metal awning.','A single bell above waterfront noise.','Layered evening chirps.','A carriage crossing a bridge.','Passing tires in light rain.','A creaking mooring line.'][current])+'<div class="wave">'+Array.from({length:48},(_,j)=>'<i style="height:'+(14+Math.abs(Math.sin(j*3.4+current))*80)+'%"></i>').join('')+'</div><small>Illustrative waveform · metadata only, no audio file</small>'+saveBtn('Add to sequence'));$('#save').onclick=()=>{queue.push(current);go(2)}
 }else if(r===2){
 view('Clips play in insertion order on this planning sheet.',queue.length?lines(queue)+link(0,'Find another clip')+'<button id="undo">Remove last clip</button>'+field('Sequence name','Harbor opening')+saveBtn('Generate cue sheet'):link(0,'Choose a recording first'));
 if(queue.length){$('#entry').value=draftName;$('#entry').oninput=e=>draftName=e.target.value;$('#undo').onclick=()=>{queue.pop();renderPage(2);put('#removed','Last clip removed');($('#undo')||$('#panel h1')).focus()};$('#save').onclick=()=>accept(s=>{sheet=box(s,queue.length+' clips · timing snapshot')+lines(queue);go(3)})}
 }else view(sheet?'Cue sheet ready.':'No cue sheet yet.',sheet+link(2,'Edit sequence'))
}

mount(renderPage,cols(box('Keyboard search','Type a setting, move through matches with the arrow keys and press Enter to inspect.',link(1))+box('Sequence planner','Combine recording metadata into a timed cue sheet. No audio is streamed.',link(2))));
})();