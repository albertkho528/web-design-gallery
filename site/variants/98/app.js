const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const bind=(q,fn)=>all(q).forEach((x,i)=>x.onclick=()=>fn(i,x));
function press(q,i){all(q).forEach((x,j)=>x.setAttribute('aria-pressed',i===j))}
const put=(q,t)=>$(q).textContent=t;

let split=0;const fonts=['Georgia,serif','Arial,sans-serif','monospace'],tones=['#fffdf6','#181818','#ffd6e1'];
function apply(){
 const [a,b]=all('aside select').map(x=>x.selectedIndex),f=$('figure');f.style.fontFamily=fonts[a];f.style.background=tones[b];f.style.color=b===1?'#fff':'#171717';f.classList.toggle('split',!!split);press('nav button',split);put('aside h2',['Serif','Sans','Mono'][a]+' / '+['Paper','Ink','Rose'][b])
}
all('aside select').forEach(x=>x.onchange=apply);bind('nav button',i=>{split=i;apply()});apply()
;(()=>{
const pages=["Style", "Copy", "Proof", "Handoff"],paths=["home", "copy", "proof", "handoff"];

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

let approved='';
function renderPage(r){
 if(r===1){
 view('Write the identity and caption for the sample poster.',field('Studio name')+'<label>Project caption<input id="caption" maxlength="100"></label>'+saveBtn('Apply and proof'));
 $('#entry').value=$('figure h1').textContent;$('#caption').value=$('figure p').textContent;
 $('#save').onclick=()=>accept(s=>{let c=$('#caption').value.trim();if(c.length<5)return put('#error','Write a caption of at least five characters.');put('figure h1',s);put('figure p',c);go(2)})
 }else if(r===2){
 view('Review the current composition before creating the handoff sheet.','<div class="proof"></div>'+saveBtn('Approve this version')+link(1,'Revise caption'),true);
 const proof=$('.proof');proof.style.cssText=$('figure').style.cssText;proof.classList.toggle('split',!!split);proof.innerHTML='<h2></h2><div>'+$('figure svg').outerHTML+'<p></p></div>';put('.proof h2',$('figure h1').textContent);put('.proof p',$('figure p').textContent);
 $('#save').onclick=()=>{approved=box($('figure h1').textContent,$('figure p').textContent)+row('Type and tone',$('aside h2').textContent)+row('Composition',split?'Split':'Stack');go(3)}
 }else view(approved?'Approved version ready for handoff. Nothing has been published.':'No proof approved yet.',approved+link(2,'Inspect current proof'))
}

mount(renderPage,cols(box('Project copy','Give the poster study a name and one line of context.',link(1))+box('Production handoff','Review typography, tone and placement before approving.',link(2))));
})();