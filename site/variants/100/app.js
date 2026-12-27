const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const bind=(q,fn)=>all(q).forEach((x,i)=>x.onclick=()=>fn(i,x));
function press(q,i){all(q).forEach((x,j)=>x.setAttribute('aria-pressed',i===j))}
const put=(q,t)=>$(q).textContent=t;

let notes=[['Quiet seats',21,26,'Host'],['Book swap',65,28,'Guest'],['Repair cafe',50,71,'Host']],selected=0;
const picker=document.createElement('select');
const label=document.createElement('label');
label.textContent='Select any note';label.append(picker);$('aside h2').after(label);
picker.onchange=()=>{selected=picker.selectedIndex;board()};
function place(preferred){
 const candidates=[preferred,...[22,49,77].flatMap(y=>[17,50,83].map(x=>[x,y]))];
 return candidates.find(([x,y])=>notes.every(([,a,b])=>Math.abs(a-x)>=31||Math.abs(b-y)>=27))||preferred
}
function board(){
 picker.replaceChildren(...notes.map(([name],i)=>new Option(name,String(i))));
 picker.selectedIndex=selected;

 $('figure').innerHTML='';notes.forEach(([s,x,y],i)=>{const b=document.createElement('button');b.textContent=s;b.style.cssText='left:'+x+'%;top:'+y+'%;background:'+['#fff38a','#fcbbdb','#83ebca','#d2befa'][i%4];b.onclick=()=>{selected=i;board();all('figure button')[i].focus()};b.onkeydown=e=>{let n=['ArrowUp','ArrowLeft','ArrowRight','ArrowDown'].indexOf(e.key);if(n!==-1){selected=i;e.preventDefault();move(n);all('figure button')[i].focus()}};$('figure').append(b)});
 press('figure button',selected);const [s,x,y,role]=notes[selected];put('output',s+' · '+role+' · '+x+', '+y)
}
function move(i){let a=notes[selected];a[1]=Math.min(83,Math.max(17,a[1]+[0,-5,5,0][i]));a[2]=Math.min(78,Math.max(22,a[2]+[-5,0,0,5][i]));board()}
bind('.move button',move);board()
;(()=>{
const pages=["Board", "Add", "Vote", "Results"],paths=["home", "add", "vote", "results"];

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

let votes={};
function who(){return $('#home select').value}
function renderPage(r){
 if(r===1){
 view('Posting as '+who()+'. Write one short idea for a library improvement.',field('Idea · up to 18 characters','Reading garden')+choices('Placement',['Right side','Center','Lower left'])+saveBtn('Place note'));
 $('#entry').maxLength=18;$('#save').onclick=()=>accept(s=>{if(notes.some(x=>x[0].toLowerCase()===s.toLowerCase()))return put('#error','That idea is already on the board.');let pos=[[81,69],[48,47],[19,70]][$('#panel select').selectedIndex];notes.push([s,...place(pos),who()]);selected=notes.length-1;board();go(0)})
 }else if(r===2){
 view(who()+' · choose one idea. Voting again replaces this role’s choice.',cols(notes.map(([s,x,y,role],i)=>box(s,role,'<button class="vote" aria-pressed="'+(votes[who()]===i)+'" aria-label="'+(votes[who()]===i?'Voted':'Vote for this idea')+' · '+esc(s)+'">'+(votes[who()]===i?'Voted':'Vote for this')+'</button>')).join('')),true);
 bind('.vote',i=>{votes[who()]=i;go(3)})
 }else{
 const ranked=notes.map(([s],i)=>[s,Object.values(votes).filter(x=>x===i).length]).sort((a,b)=>b[1]-a[1]);
 view(Object.keys(votes).length+' of 2 local roles voted.',ranked.map(([s,n])=>row(s,n+' / 2')).join('')+box('Pass the device','Switch the role on the board before the next vote. Both people use this browser.',link(0,'Return to board')))
 }
}

mount(renderPage,cols(box('Workshop prompt','Imagine a library people want to spend an afternoon in. Add one improvement.',link(1))+box('Local vote','Each role gets one vote. Results update on this device alone.',link(3))));
})();