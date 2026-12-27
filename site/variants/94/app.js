const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const bind=(q,fn)=>all(q).forEach((x,i)=>x.onclick=()=>fn(i,x));
function press(q,i){all(q).forEach((x,j)=>x.setAttribute('aria-pressed',i===j))}
const put=(q,t)=>$(q).textContent=t;

const words=['buku','air','pintu','roti','kursi','kucing'],english=['book','water','door','bread','chair','cat'],sentences=['Saya membaca buku.','Saya minum air.','Pintu itu terbuka.','Ini roti saya.','Kursi itu biru.','Kucing itu tidur.'];let deck=[0,1,2,3,4,5],seen=[],retry=[];
function card(){
 const k=deck[0];put('output',deck.length+' left');$('progress').value=6-deck.length;
 put('article h1',words[k]||'Selesai');put('article p',sentences[k]||'Practice complete.');
 $('#buttons').innerHTML=deck.length?'<button class="go">Reveal meaning</button>':'<a href="#results">View results</a>';
 if(deck.length)$('#buttons button').onclick=()=>{put('article h1',english[k]);$('#buttons').innerHTML='<button>Review later</button><button class="go">I knew it</button>';bind('#buttons button',i=>{if(!i)retry.push(k);seen.push(deck.shift());card();$('#buttons').firstChild.focus()});$('#buttons button').focus()}
}
card()
;(()=>{
const pages=["Practice", "Word bank", "Quick quiz", "Results"],paths=["home", "word-bank", "quick-quiz", "results"];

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

let q=0,hits=0,missed=[],finished=false;
function renderPage(r){
 if(r===1){view('Everyday Indonesian · select a word to put it first in a fresh practice deck.',cols(words.map((w,i)=>box(w+' · '+english[i],sentences[i],'<button class="first" aria-label="Start here · '+esc(w)+'">Start here</button>')).join(''))+link(2,'Test recall'),true);bind('.first',i=>{deck=words.map((w,j)=>(i+j)%6);seen=[];retry=[];card();go(0)})
 }else if(r===2){
 if(finished){q=0;hits=0;missed=[];finished=false}
 view('Question '+(q+1)+' of 3 · choose the English meaning.',box(words[q],sentences[q])+[2,0,1].map(j=>'<button class="answer">'+english[j]+'</button>').join(''));
 bind('.answer',(i,b)=>{if(b.textContent===english[q])hits++;else missed.push(q);if(++q===3){finished=true;go(3)}else{renderPage(2);$('#panel h1').focus()}})
 }else{
 view(finished?'Quiz complete · '+hits+' of 3 correct':'Complete the quiz to see your score.',row('Flashcards seen',seen.length)+row('Review later',retry.map(i=>words[i]).join(', ')||'None')+missed.map(i=>box(words[i],english[i]+' · '+sentences[i])).join('')+link(2,finished?'Retake quiz':'Start quiz')+link(1))
 }
}

mount(renderPage,cols(box('Six useful nouns','Study the Indonesian examples before trying a translation.',link(1))+box('Short recall quiz','Check the meanings of three words and review mistakes.',link(2))));
})();