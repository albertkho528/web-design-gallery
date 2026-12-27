const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const bind=(q,fn)=>all(q).forEach((x,i)=>x.onclick=()=>fn(i,x));
function press(q,i){all(q).forEach((x,j)=>x.setAttribute('aria-pressed',i===j))}
const put=(q,t)=>$(q).textContent=t;

const palettes=[['#f4bb38','#fea49b','#c6aaff','#72dbc4'],['#612211','#aa4529','#e78166','#ffc9ae'],['#877d7a','#b56b59','#db5330','#ff3b00']];
let unit=0;function lesson(i){unit=i;press('section button',i);put('h1',['Hue','Value','Saturation'][i]);put('section p',['Hue is a color family. Compare yellow with violet, then look at the shift from pink to green.','Value describes light and dark. Notice how the same warm family ranges from deep brown to pale peach.','Saturation describes color intensity. Compare the muted gray-red with the vivid orange-red.'][i]);all('circle').forEach((x,j)=>x.setAttribute('fill',palettes[i][j]))}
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

const names=['Hue','Value','Saturation'],controls=['Hue','Saturation','Lightness'];
const axes=[0,2,1],settings=[[15,80,45],[15,80,45],[15,80,45]],results=[null,null,null];
const feedback=['Hue turns around the color wheel in degrees.','In HSL, the last percentage moves the sample between black and white.','The middle percentage moves from neutral gray toward intense color.'];
function renderPage(r){
 const axis=axes[unit],values=settings[unit],result=results[unit];
 const label=()=>values[0]+'° / '+values[1]+'% / '+values[2]+'%';
 if(r===1){
  view(names[unit]+' · '+feedback[unit],grid('<div id="swatch"></div>','<label>'+controls[axis]+'<input type="range" min="'+(axis?10:0)+'" max="'+(axis?90:359)+'" value="'+values[axis]+'"></label><output></output>'+link(2,'Check your understanding')),true);
  const x=$('#panel input');
  function show(){ $('#swatch').style.background='hsl('+values[0]+' '+values[1]+'% '+values[2]+'%)';put('#panel output','HSL · '+label()) }
  x.oninput=()=>{values[axis]=+x.value;results[unit]=null;show()};show()
 }else if(r===2){
  view('Which control belongs to the '+names[unit]+' exercise?',box('Your sample','HSL · '+label())+controls.map(s=>'<button class="answer">'+s+'</button>').join(''));
  bind('.answer',i=>{results[unit]=i;go(3)})
 }else view(result===null?'No check submitted yet.':result===axis?'Lesson complete.':'Try the studio again.',box(names[unit],feedback[unit])+row('Your answer',controls[result]||'Pending')+names.map((n,i)=>row(n,results[i]===null?'Pending':results[i]===axes[i]?'Complete':'Retry')).join('')+link(1,'Adjust sample')+link(2,'Retry question'))
}

mount(renderPage,cols(box('Practice','Try the control for the selected lesson.',link(1))+box('Check your progress','Review what changed in the exercise and test your understanding.',link(2))));
})();