const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const bind=(q,fn)=>all(q).forEach((x,i)=>x.onclick=()=>fn(i,x));
function press(q,i){all(q).forEach((x,j)=>x.setAttribute('aria-pressed',i===j))}
const put=(q,t)=>$(q).textContent=t;

let colors=['#b74026','#27726a','#f0a732','#7452ae'];
$('section').innerHTML=['Home','Groceries','Travel','Savings'].map((x,i)=>'<label><span class="row"><span><i style="background:'+colors[i]+'"></i>'+x+'</span><b></b></span><input type="range" min="0" max="2000" step="25"></label>').join('');
let sliders=all('input');
function draw(){
 let n=0,parts=sliders.map((x,i)=>{let start=n;n+=+x.value;all('section b')[i].textContent='$'+x.value;return colors[i]+' '+start/20+'% '+n/20+'%'});
 sliders.forEach(x=>x.max=2000-n+Number(x.value));$('figure').style.background='conic-gradient('+parts.join(',')+',#ebddcb 0)';put('output','$'+(2000-n))
}
function reset(){sliders.forEach((x,i)=>{x.max=2000;x.value=[850,375,200,225][i];x.oninput=draw});draw()}
$('#reset').onclick=reset;reset()
;(()=>{
const pages=["Envelopes", "Allocation", "Transfer", "Statement"],paths=["home", "allocation", "transfer", "statement"];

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

const labels=['Home','Groceries','Travel','Savings'];let records=[];
function breakdown(){return sliders.map((x,i)=>row(labels[i]+' · '+x.value/20+'%','$'+x.value)).join('')+row('Unassigned',$('#home output').textContent)}
function renderPage(r){
 if(r===1)view('Share of the $2,000 monthly total.',grid(breakdown(),box('Moving money','A transfer changes two envelopes by the same amount. It leaves the unassigned balance alone.',link(2))),true)
 else if(r===2){
 view('Move a multiple of $25 between sample envelopes.',choices('From',labels)+choices('To',labels)+field('Amount in whole dollars','25')+saveBtn('Move allocation'));
 all('#panel select')[1].selectedIndex=1;
 $('#save').onclick=()=>{const [i,j]=all('#panel select').map(x=>x.selectedIndex),v=+$('#entry').value;
 if(i===j||!Number.isInteger(v)||v<=0||v%25||v>+sliders[i].value){put('#error','Choose different envelopes and a positive multiple of $25 within the source balance.');return}
 sliders[i].value-=v;sliders[j].max=2000;sliders[j].value=+sliders[j].value+v;draw();records.unshift(row(labels[i]+' to '+labels[j],'$'+v));go(3)}
 }else view(records.length?'Transfer recorded. Current balances include all slider edits.':'No transfers since reset.',grid('<h2>Transfer history</h2>'+records.join('')+link(2),'<h2>Current balances</h2>'+breakdown()),true)
}
$('#reset').addEventListener('click',()=>{records=[]})

mount(renderPage,cols(box('Allocation details','Inspect each envelope as a share of the monthly total.',link(1))+box('Transfer history','Review transfers made since the last reset.',link(3))));
})();