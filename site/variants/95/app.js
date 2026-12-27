const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const bind=(q,fn)=>all(q).forEach((x,i)=>x.onclick=()=>fn(i,x));
function press(q,i){all(q).forEach((x,j)=>x.setAttribute('aria-pressed',i===j))}
const put=(q,t)=>$(q).textContent=t;

const palettes=[['#f4bb38','#fea49b','#c6aaff','#72dbc4'],['#612211','#aa4529','#e78166','#ffc9ae'],['#877d7a','#b56b59','#db5330','#ff3b00']];
function lesson(i){press('section button',i);put('h1',['Hue','Value','Saturation'][i]);put('section p',['Hue is a color family. Compare yellow with violet, then look at the shift from pink to green.','Value describes light and dark. Notice how the same warm family ranges from deep brown to pale peach.','Saturation describes color intensity. Compare the muted gray-red with the vivid orange-red.'][i]);all('circle').forEach((x,j)=>x.setAttribute('fill',palettes[i][j]))}
bind('section button',lesson);lesson(0)
;(()=>{
const pages=["Lessons", "Studio", "Knowledge check", "Progress"],paths=["home", "studio", "knowledge-check", "progress"];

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

let light=45,result=null;
function renderPage(r){
 if(r===1){view('Keep hue and saturation fixed. Adjust lightness to change the sample.',grid('<div id="swatch"></div>','<label>Lightness<input type="range" min="10" max="90" value="'+light+'"></label><output></output>'+link(2,'Check your understanding')),true);
 const x=$('#panel input');x.oninput=()=>{light=x.value;$('#swatch').style.background='hsl(15 80% '+light+'%)';put('#panel output','HSL · 15° / 80% / '+light+'%')};x.oninput()
 }else if(r===2){
 view('Which control did you change in the studio?',box('Your sample','HSL · 15° / 80% / '+light+'%')+['Hue','Saturation','Lightness'].map(s=>'<button class="answer">'+s+'</button>').join(''));bind('.answer',i=>{result=i;go(3)})
 }else view(result===null?'No check submitted yet.':result===2?'Lesson complete.':'Try the studio again.',box('Reading HSL','The final percentage sets lightness. Hue stayed at 15 degrees and saturation stayed at 80%.')+row('Your answer',['Hue','Saturation','Lightness'][result]||'Pending')+link(1,'Adjust sample')+link(2,'Retry question'))
}

mount(renderPage,cols(box('Practice','Explore lightness in a controlled color sample.',link(1))+box('Check your progress','Review what changed in the exercise and test your understanding.',link(2))));
})();