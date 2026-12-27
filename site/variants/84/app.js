const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const bind=(q,fn)=>all(q).forEach((x,i)=>x.onclick=()=>fn(i,x));
function press(q,i){all(q).forEach((x,j)=>x.setAttribute('aria-pressed',i===j))}
const put=(q,t)=>$(q).textContent=t;

const items=['Clay mug','Tea bowl','Salt jar','Pourer','Bud vase'],qty=[21,15,6,14,9];let k=0,log=[];
$('#items').innerHTML=items.map((x,i)=>'<button><div><i style="background:'+['#df8f62','#9bac9e','#dab56d','#776660','#bf8163'][i]+'"></i>'+x+'</div><span></span></button>').join('');
function update(){press('#items button',k);put('h2',items[k]);put('output',qty[k]);$('nav button').disabled=!qty[k];all('nav button')[1].disabled=qty[k]>=9999;all('#items span').forEach((x,i)=>x.textContent='A'+(i+1)+' / '+qty[i])}
let pending=null;
bind('#items button',i=>{k=i;update()});
bind('nav button',i=>{
 qty[k]+=i?1:-1;
 if(pending?.bin===k){
  if(i)pending.received++;
  else pending.removed++;
 }
 log.unshift('<p>'+items[k]+' '+(i?'+1':'−1')+' = '+qty[k]+'</p>');$('#history').innerHTML=log.join('');update()});update()
;(()=>{
const pages=["Inventory", "Stocktake", "Reconcile", "Journal"],paths=["home", "stocktake", "reconcile", "journal"];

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

let posted=false;
function renderPage(r){
 if(r===1){
 view('Count every piece in the selected bin. Change bins in Inventory.',row('Selected bin','A'+(k+1)+' · '+items[k])+row('On hand',qty[k])+field('Physical count','Whole pieces')+choices('Reason',['Cycle count','Damaged ware','New delivery'])+saveBtn('Review difference'));
 if(pending?.bin===k){$('#entry').value=pending.count;$('#panel select').value=pending.reason}
 $('#save').onclick=()=>{
  const s=$('#entry').value.trim();
  if(!/^[0-9]{1,4}$/.test(s)){put('#error','Use a whole number from 0 to 9999.');return}
  // Recounting the same bin keeps the movements since its first review.
  if(pending?.bin!==k)pending={bin:k,opening:qty[k],received:0,removed:0};
  pending.count=+s;
  pending.reason=$('#panel select').value;
  posted=false;go(2)
 }
 }else if(r===2){
 if(!pending)return view('No count waiting.',link(1,'Start a count'));
 const {bin:j,count:n,reason,opening,received,removed}=pending;
 const changes=[];
 if(received)changes.push('Receipt +'+received);
 if(removed)changes.push('Removal −'+removed);
 const movement=changes.length?changes.join(' · ')+' since first review ('+opening+' → '+qty[j]+').':'No changes since first review.';
 const context='<p id="correction-context"><strong>Bin A'+(j+1)+' · '+esc(items[j])+'</strong><br>'+esc(movement)+'</p>';
 view(items[j]+' · '+reason,row('Current',qty[j])+row('Counted',n)+row('Difference',n-qty[j])+context+saveBtn('Apply correction')+link(1,'Recount'));
 $('#save').setAttribute('aria-describedby','correction-context');
 $('#panel a').onclick=()=>{k=j;update()};
 $('#save').onclick=()=>{log.unshift('<p>'+items[j]+' · '+reason+' · '+qty[j]+' to '+n+'</p>');qty[j]=n;update();$('#history').innerHTML=log.join('');pending=null;posted=true;go(3)}
 }else view(posted?'Count posted.':'Adjustment history for this session.',(log.length?log.join(''):box('No adjustments','Use the stock slip or post a count.'))+link(0,'Return to inventory'))
}

mount(renderPage,cols(box('Cycle count','Compare a shelf count with the running inventory.',link(1))+box('Adjustment history','Review single-piece changes and full counts.',link(3))));
})();