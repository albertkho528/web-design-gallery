const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const bind=(q,fn)=>all(q).forEach((x,i)=>x.onclick=()=>fn(i,x));
function press(q,i){all(q).forEach((x,j)=>x.setAttribute('aria-pressed',i===j))}
const put=(q,t)=>$(q).textContent=t;

const topics=['Forest','Fungi','Roots','Soil','Leaves'],intro=['A forest includes the canopy, the ground beneath it and everything between.','Fungi break down fallen wood and leaves.','Roots anchor plants and absorb water.','Minerals and organic matter form the forest floor.','Leaves capture light and exchange gases.'],edges=[[1,2,3,4],[0,2,3],[0,1,4],[0,1,4],[0,2,3]];
let node=0;
function chooseNode(i){node=i;press('figure button',i);put('article h1',topics[i]);put('article p',intro[i]);put('#related','Linked notes · '+edges[i].map(j=>topics[j]).join(' / '))}
bind('figure button',chooseNode);chooseNode(0)
;(()=>{
const pages=["Network", "Reader", "Notebook", "Reading path"],paths=["home", "reader", "notebook", "reading-path"];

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

const text=['Trees shade the soil. Fallen leaves return organic material to the ground, connecting the upper canopy with the understory.','Some fungi grow around fine roots. The plant supplies sugars while fungal threads help explore the surrounding soil.','A root system branches out below ground. Its small tips reach water in spaces between soil particles.','A handful of soil holds fragments of rock and decomposing organic matter. Pores between particles hold water and air.','A broad leaf offers a surface for catching light. Water arrives through veins connected to the stem and roots.'];let saved=[];
function renderPage(r){
 if(r===1){
 view(topics[node],grid(box('Field note',intro[node]+' '+text[node],link(2,'Annotate this note')),'<h2>Follow a link</h2>'+edges[node].map(i=>'<button class="edge">'+topics[i]+'</button>').join('')),true);
 bind('.edge',i=>{chooseNode(edges[node][i]);renderPage(1);$('#panel h1').focus()})
 }else if(r===2){
 view('Connect '+topics[node].toLowerCase()+' to your reading path.',box(topics[node],text[node])+field('Connection or question','How does this link to the canopy?')+saveBtn('Append to path'));
 $('#save').onclick=()=>accept(s=>{saved.push([node,s]);go(3)})
 }else{view(saved.length?'Notes in reading order.':'Start with a concept from the network.',saved.map(([k,s],i)=>box((i+1)+' / '+topics[k],s,'<button class="revisit">Revisit</button>')).join('')+link(0,'Explore network'));bind('.revisit',i=>{chooseNode(saved[i][0]);go(1)})}
}

mount(renderPage,cols(box('How to read the map','Dashed lines indicate a relationship. Select a circle to inspect its direct neighbors.',link(1))+box('Collect connections','Write questions as you follow links through the forest.',link(3))));
})();