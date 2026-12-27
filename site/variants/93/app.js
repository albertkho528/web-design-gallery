const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const bind=(q,fn)=>all(q).forEach((x,i)=>x.onclick=()=>fn(i,x));
function press(q,i){all(q).forEach((x,j)=>x.setAttribute('aria-pressed',i===j))}
const put=(q,t)=>$(q).textContent=t;

let tracks='1fr 1fr',tracksDraft=tracks,snippet='';
function recipe(i){tracks=['1fr 1fr','1fr 3fr','1fr 2fr 1fr'][i];tracksDraft=tracks;snippet='';press('aside button',i);put('pre','grid-template-columns: '+tracks+';');$('figure').style.gridTemplateColumns=tracks}
bind('aside button',recipe);recipe(0)
;(()=>{
const pages=["Recipes", "Playground", "Inspector", "Snippet"],paths=["home", "playground", "inspector", "snippet"];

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

function renderPage(r){
 if(r===1){
 view('Enter one to four whole fractional sizes from 1fr through 9fr.',box('Syntax','Use spaces between tracks. For a narrow rail next to a wide column, enter 1fr 3fr.')+field('Column list')+saveBtn('Render grid'));
 $('#entry').value=tracksDraft;$('#save').onclick=()=>{const x=$('#entry').value.trim().split(/ +/);if(x.length>4||!x.every(t=>/^[1-9]fr$/.test(t)))return put('#error','Use one to four valid fr values.');tracksDraft=x.join(' ');snippet='';go(2)}
 }else if(r===2){
 view(tracksDraft,grid('<div class="preview" style="grid-template-columns:'+tracksDraft+'">'+$('figure').innerHTML+'</div>',field('Class name','layout')+saveBtn('Generate CSS')+link(1,'Change tracks')),true);
 $('#save').onclick=()=>{const name=$('#entry').value;if(!/^[a-z][a-z0-9-]*$/.test(name))return put('#error','Start with a lowercase letter. Use letters, digits and hyphens.');snippet='.'+name+' { display: grid; grid-template-columns: '+tracksDraft+'; gap: 10px; }';go(3)}
 }else{
 view(snippet?'CSS ready. Select the declaration and copy it into your stylesheet.':'Generate a rule in the inspector first.',snippet?'<label>Generated rule<textarea readonly rows="5">'+snippet+'</textarea></label>'+saveBtn('Select code')+link(0,'Explore recipes'):link(2));
 if(snippet)$('#save').onclick=()=>$('#panel textarea').select()
 }
}

mount(renderPage,cols(box('Fractional tracks','Size columns as shares of the remaining width after gaps.',link(1))+box('Export','Turn a tested arrangement into a class rule for a grid container.',link(3))));
})();