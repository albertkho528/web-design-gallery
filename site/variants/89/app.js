const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const bind=(q,fn)=>all(q).forEach((x,i)=>x.onclick=()=>fn(i,x));
function press(q,i){all(q).forEach((x,j)=>x.setAttribute('aria-pressed',i===j))}
const put=(q,t)=>$(q).textContent=t;

const data=[[5,4],[9,11],[13,6],[17,17],[22,10],[26,22],[31,15],[36,26]];
function draw(f){
 press('nav button',f);$('figure').innerHTML=[0,15,30].map(x=>'<span style="bottom:'+x/30*100+'%">'+x+'</span>').join('');$('#key').innerHTML='';
 data.forEach(([age,h],i)=>{if(f&&i%2!==f-1)return;
 let desc=(i+1)+' · '+(i%2?'Birch':'Pine')+' · '+age+' yr · '+h+' m';
 $('figure').insertAdjacentHTML('beforeend','<button class="'+(i%2?'birch':'')+'" aria-label="'+desc+'" style="left:'+age*2.5+'%;bottom:'+h/30*100+'%">'+(i+1)+'</button>');
 $('#key').insertAdjacentHTML('beforeend','<button>'+desc+'</button>')
 });
 function choose(i){press('figure button',i);press('#key button',i);put('output','Sample '+all('#key button')[i].textContent)}
 bind('figure button',choose);bind('#key button',choose);choose(0)
}
bind('nav button',draw);draw(0)
;(()=>{
const pages=["Plot", "Specimens", "Compare", "Field note"],paths=["home", "specimens", "compare", "field-note"];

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

let picks=[0,1],note='';
const notes=new Map(),pairKey=()=>picks.join('-');
function sample(i){return 'Tree '+(i+1)+' · '+(i%2?'Birch':'Pine')}
function comparison(){return cols(picks.map(i=>box(sample(i),data[i][0]+' years · '+data[i][1]+' m','<div class="tree" style="height:'+data[i][1]*5+'px"></div>')).join(''))+row('Height difference',Math.abs(data[picks[0]][1]-data[picks[1]][1])+' m')}
function renderPage(r){
 if(r===1){
 view('Choose two distinct observations from the simulated sample.',grid(choices('First specimen',data.map((x,i)=>sample(i)))+choices('Second specimen',data.map((x,i)=>sample(i)))+saveBtn('Compare trees')+'<output role="alert"></output>',box('Sampling notes','Eight synthetic observations describe different trees. Height differences between individual trees cannot measure growth over time.')),true);
 all('#panel select').forEach((x,i)=>x.selectedIndex=picks[i]);$('#save').onclick=()=>{const next=all('#panel select').map(x=>x.selectedIndex);if(next[0]===next[1])return put('#panel output','Select two different trees.');picks=next;note=notes.get(pairKey())||'';go(2)}
 }else if(r===2){view('Observed height in metres, with age at measurement.',comparison()+field('Interpretation','Describe one difference')+saveBtn('Record note'));$('#entry').value=note;$('#save').onclick=()=>accept(s=>{note=s;notes.set(pairKey(),s);go(3)})
 }else view(note?'Field note recorded.':'No field note yet.',(note?box('Interpretation',note)+comparison():'')+link(1,'Select another pair'))
}

mount(renderPage,cols(box('Sampling method','The plot contains four observations of each species. Ages are shown in years.',link(1))+box('Paired observations','Compare individual trees and write a short field note.',link(2))));
})();