const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const bind=(q,fn)=>all(q).forEach((x,i)=>x.onclick=()=>fn(i,x));
function press(q,i){all(q).forEach((x,j)=>x.setAttribute('aria-pressed',i===j))}
const put=(q,t)=>$(q).textContent=t;

let step=0, answers=[0,0];
const opts=[['Quiet woodland','Coastal views','Urban gardens'],['15 minutes','30 minutes','One hour']];
function render(){
 put('#step',step===3?'Ready':'Step '+(step+1)+' of 3');
 $('progress').value=step+1;
 put('h2',['What draws you outside?','How long can you walk?','Check your plan','Your next walk'][step]);
 $('#back').hidden=!step||step===3;
 put('.go',['Continue','Review','Finish setup','Start again'][step]);
 const values=opts.map((a,i)=>a[answers[i]]);
 $('#options').innerHTML=step===3?'<p>'+values.join(' · ')+'</p><p>'+['Choose a shaded loop with a leafy canopy.','Pick a waterfront path with an open horizon.','Look for a public park with a garden trail.'][answers[0]]+'</p>':(step<2?opts[step]:values).map(x=>'<button>'+(step===2?'Edit · ':'')+x+'</button>').join('');
 if(step<2)press('#options button',answers[step]);
 bind('#options button',i=>{if(step===2){step=i;render()}else{answers[step]=i;press('#options button',i)}});
}
$('.go').onclick=()=>{step=(step+1)%4;render()};
$('#back').onclick=()=>{step--;render()};
render();
;(()=>{
const pages=["Setup", "Trail guide", "Pack list", "Itinerary"],paths=["home", "trail-guide", "pack-list", "itinerary"];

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

let trail=-1,packed=[false,false,false],done=false;
const trails=['Fern loop','Headland path','Orchard beds'],notes=['Follow the creek under a canopy of ferns. Turn back at the first bridge for a shorter walk.','Start beside the old boathouse and follow the paved shore to the lookout.','Walk from the glasshouse to the herb beds, then return by the pond.'],gear=['Water bottle','Route notes','Weather layer'];
function renderPage(r){
 if(r===1){
 view('Your setup suggests '+trails[answers[0]]+'. Each walk has a short return option.',cols(trails.map((s,i)=>box(s,notes[i],'<button class="pick">Choose '+s+'</button>')).join('')),true);
 bind('.pick',i=>{trail=i;done=false;go(2)})
 }else if(r===2){
 view('Pack for '+trails[trail<0?answers[0]:trail]+'. Check all three items before you finish.',gear.map((x,i)=>'<button class="gear" aria-pressed="'+packed[i]+'">'+(packed[i]?'Packed · ':'Pack · ')+x+'</button>').join('')+link(3,'Review itinerary'));
 bind('.gear',i=>{packed[i]=!packed[i];done=false;renderPage(2);all('.gear')[i].focus()})
 }else{
 const k=trail<0?answers[0]:trail;
 view(done?'Walk confirmed for this session.':'Check the plan before heading out.',box(trails[k],notes[k])+row('Time',opts[1][answers[1]])+row('Packed',packed.filter(Boolean).length+' of 3')+(packed.every(Boolean)?done?link(0,'Edit preferences'):saveBtn('Confirm walk'):link(2,'Finish packing')));
 if($('#save'))$('#save').onclick=()=>{done=true;renderPage(3)}
 }
}
$('.go').addEventListener('click',()=>{done=false;trail=-1});
$('#options').addEventListener('click',e=>{
 const option=e.target.closest('button');
 if(option&&step<2&&option!==all('#options button')[answers[step]]){
  done=false;
  if(step===0)trail=-1;
 }
},true);

mount(renderPage,cols(box('Explore three paths','Compare the terrain and return options for each setting.',link(1))+box('Before leaving','Check your gear and confirm your walk.',link(2))));
})();