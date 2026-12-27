const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const bind=(q,fn)=>all(q).forEach((x,i)=>x.onclick=()=>fn(i,x));
function press(q,i){all(q).forEach((x,j)=>x.setAttribute('aria-pressed',i===j))}
const put=(q,t)=>$(q).textContent=t;

let cards=[['Sketch cover',0],['Select portraits',0],['Check captions',1],['Proof interview',1],['Write foreword',2]];
const lanes=['Queue','Editing','Ready'];
function draw(focus){
 $('.grid').innerHTML=lanes.map((x,i)=>'<section><h2>'+x+' / '+cards.filter(c=>c[1]===i).length+'</h2></section>').join('');
 cards.forEach(([name,i],j)=>{
 let a=document.createElement('article');a.innerHTML='<h3 tabindex="-1"></h3><nav></nav>';a.firstChild.textContent=name;all('section')[i].append(a);
 if(j===focus)a.firstChild.focus();
 lanes.forEach((x,k)=>{if(k===i)return;let b=document.createElement('button');b.textContent='To '+x;b.setAttribute('aria-label',name+' to '+x);b.onclick=()=>{cards[j][1]=k;draw(j)};a.lastChild.append(b)})
 });
 put('output',cards.filter(c=>c[1]===2).length+' of '+cards.length+' ready');
}
$('.go').onclick=()=>{let x=$('input');if(!x.value.trim()){put('output','Enter a task name first.');x.focus();return}cards.push([x.value.trim(),0]);x.value='';draw(cards.length-1)};
draw()
;(()=>{
const pages=["Board", "Assignment", "Proof desk", "Print list"],paths=["home", "assignment", "proof-desk", "print-list"];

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

let active=-1,owner='',checklist=[false,false],approved=[];
function renderPage(r){
 if(r===1){const ids=cards.map((c,i)=>i).filter(i=>cards[i][1]!==2);
 view('Pick a story that still needs editorial work.',ids.length?choices('Story',ids.map(i=>cards[i][0]))+choices('Responsible desk',['Copy desk','Art desk','Production'])+saveBtn('Send to proof desk'):box('All stories ready','Add another task from the board.',link(0)));
 if($('#save'))$('#save').onclick=()=>{active=ids[$('#panel select').selectedIndex];owner=all('#panel select')[1].value;cards[active][1]=1;checklist=[false,false];draw();go(2)}
 }else if(r===2){
 if(active<0||cards[active][1]===2)return view('No proof in review.',link(1,'Assign a story'));
 view(cards[active][0]+' / '+owner,grid(box('Check the source file','Verify names against the interview notes and confirm image permissions.'),['Names checked','Image rights checked'].map((x,i)=>'<button class="proof" aria-pressed="'+checklist[i]+'">'+x+(checklist[i]?' ✓':'')+'</button>').join('')+saveBtn('Approve proof')+'<output role="alert"></output>'),true);
 bind('.proof',i=>{checklist[i]=!checklist[i];renderPage(2);all('.proof')[i].focus()});$('#save').onclick=()=>{if(!checklist.every(Boolean)){put('#panel output','Complete both checks first.');return}cards[active][1]=2;approved[active]=owner;draw();go(3)}
 }else view('Ready for Issue 04 · '+cards.filter(x=>x[1]===2).length+' tasks',cards.map(([s,j],i)=>j===2?row(s,approved[i]||'Board selection'):'').join('')+link(1,'Assign more work'))
}

mount(renderPage,cols(box('Editorial handoff','Choose a desk to own the next proof.',link(1))+box('Press queue','Review the pieces currently marked ready.',link(3))));
})();