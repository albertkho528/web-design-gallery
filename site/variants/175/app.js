const routes={"home": "Route map", "lane": "Lane notes", "load": "Load bay", "manifest": "Manifest"},aliases={"services": "lane", "example": "lane", "scope": "lane", "setup": "load", "review": "manifest", "ready": "manifest", "lane0": "lane", "lane1": "lane", "lane2": "lane"},brand="Forkline";

const $=q=>document.querySelector(q),all=q=>Array.from(document.querySelectorAll(q))
function a(k,t=routes[k],c=''){return `<a href="#${k}" class="${c}">${t}</a>`}
function b(id,title,pressed){return `<button id="${id}" ${pressed===undefined?'':'aria-pressed="'+!!pressed+'"'}>${title}</button>`}
const escapeText=x=>String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';')
function on(id,f){const el=document.getElementById(id);if(el)el.onclick=f}
function each(q,f){all(q).forEach((x,i)=>x.onclick=()=>f(i,x))}
function warn(s){$('#msg').textContent=s;$('#msg').scrollIntoView({block:'nearest'})}
function go(k){if(k===route)draw();else location.hash=k}
function download(s){let x=document.createElement('a');x.href='data:text/plain;charset=utf-8,'+encodeURIComponent(s);x.download=brand+'.txt';x.click()}
let route='home'
function draw(focus){
 let key=location.hash.slice(1)||'home';route=Object.hasOwn(routes,key)?key:aliases[key]||'home'
 if(!Object.hasOwn(routes,route))route='home'
 if(route!==key)history.replaceState(null,'','#'+route)
 document.body.dataset.view=route
 document.title=routes[route]+' · '+brand+' · Fictional demo'
 $('#top').innerHTML=mast(route)
 $('main').innerHTML=page(route)+(route==='home'?`<details><summary>Warehouse inventory · sample weights</summary><ul>${items.map((x,i)=>"<li>"+x+" · "+weights[i]+" kg per unit · "+load[i]+" aboard</li>").join("")}</ul></details>`:'')+'<output id="msg" role="alert"></output>'
 all('a').forEach(x=>{if(x.hash==='#'+route)x.setAttribute('aria-current','page')})
 connect(route)
 if(focus)document.getElementById(focus)?.focus()
 else{$('main').focus({preventScroll:true});window.scrollTo(0,0)}
}

let lane=0,load=[0,0,0],sent=false
const hubs=['Quay','Ridge'],limit=[10,16],items=['Gear kit','Panel','Packing crate'],weights=[4,7,2]
const kg=()=>weights.reduce((s,x,i)=>s+x*load[i],0)
function mast(){return `<div class="badge">${a('home',brand)}<small>SIMULATED NETWORK</small> ${a('load','Load bay · '+kg()+' kg')}</div>`}
function page(r){
 if(r==='home')return `<h1>Part dispatch</h1><figure><svg viewBox="0 0 800 340" preserveAspectRatio="none" aria-hidden="true"><rect width="800" height="340" fill="#dde7d8"/><path d="M390 0Q320 146 486 188T480 340" stroke="#9ad6ef" stroke-width="72" fill="none"/><path d="M93 170L329 70H514L702 170" fill="none" stroke="#b34121" stroke-width="8"/><path d="M93 170L325 262H535L702 170" fill="none" stroke="#142d4a" stroke-width="8" stroke-dasharray="14 5"/></svg><b>Parts</b><b>Depot</b>${b('quay','Quay · 10 kg')+' '+b('ridge','Ridge · 16 kg')}</figure><h2>Select a transfer point</h2><p>Follow one replacement part from the warehouse to the regional depot. Load limits are illustrative.</p>`
 if(r==='lane')return `<h1>${hubs[lane]} transfer</h1><ol><li>Warehouse · seal and count the parts.</li><li>${lane?'Ridge · change vehicles at the yard.':'Quay · hand the sealed load to the ferry desk.'}</li><li>Regional depot · reconcile quantities.</li></ol>${a('load','Load this route','cta')}`
 if(r==='load')return `<h1>${hubs[lane]} load bay</h1><output>${kg()} / ${limit[lane]} kg</output><strong>${kg()>limit[lane]?kg()-limit[lane]+" kg over capacity":""}</strong><meter aria-label="Route capacity in kilograms" min="0" max="${limit[lane]}" value="${kg()}"></meter>${items.map((x,i)=>`<section><b>${x} · ${weights[i]} kg</b>${b('sub'+i,'−')} ${load[i]} ${b('plus'+i,'+')}</section>`).join('')}${b('issue','Issue manifest')} ${a('home','Change route')}`
 return `<h1>Transfer manifest</h1>${sent?`<article>Parts warehouse / ${hubs[lane]} / Regional depot<hr>${items.map((x,i)=>load[i]?'<p>'+x+' × '+load[i]+'</p>':'').join('')}<hr>Total ${kg()} kg · remaining ${limit[lane]-kg()} kg</article>`:a('load','Prepare a load')}`
}
function connect(){['quay','ridge'].forEach((x,i)=>on(x,()=>{lane=i;sent=false;go('lane')}));items.forEach((x,i)=>['sub','plus'].forEach((id,j)=>{let t=id+i;if($('#'+t))$('#'+t).setAttribute('aria-label',(j?'Add ':'Remove ')+x);on(t,()=>{sent=false;load[i]=Math.max(0,load[i]+(j?1:-1));draw(t)})}));on('issue',()=>{if(!kg()||kg()>limit[lane])return warn('Add at least one item and stay within the route limit.');sent=true;go('manifest')})}

window.addEventListener('hashchange',()=>draw())
on('reset',()=>{history.replaceState(null,'','#home');location.reload()})
draw()
