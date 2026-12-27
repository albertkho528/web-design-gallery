const routes={"home": "Inputs", "sensitivity": "Sensitivity", "compare": "Scenarios", "assumptions": "Assumptions"},aliases={"services": "sensitivity", "example": "sensitivity", "scope": "sensitivity", "setup": "compare", "review": "assumptions", "ready": "assumptions", "model0": "sensitivity", "model1": "sensitivity", "model2": "sensitivity"},brand="Assumption Desk";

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
 $('main').innerHTML=page(route)+(route==='home'?`<div class="extra"><h2>Control case</h2><p>Two rooms × five days × six hours gives 60 room hours before closures. Compare a saved case against this baseline to see the effect of downtime.</p><small>${plans.length} local scenarios saved</small></div>`:'')+'<output id="msg" role="alert"></output>'
 all('a').forEach(x=>{if(x.hash==='#'+route)x.setAttribute('aria-current','page')})
 connect(route)
 if(focus)document.getElementById(focus)?.focus()
 else{$('main').focus({preventScroll:true});window.scrollTo(0,0)}
}

let values=[2,5,6,4],plans=[],draft=values.map(String),valid=true
const gross=()=>values[0]*values[1]*values[2],net=()=>gross()-values[3]
function mast(){return `<header>${brand} <small>DEMO / HOURS ONLY</small></header>`}
function page(r){
 let content=''
 if(r==='home')content=`<table><thead><tr><th>Cell</th><th>Driver</th><th>Value</th></tr></thead><tbody>${['Rooms','Days','Hours per day','Closure hours'].map((x,i)=>`<tr><th>B${i+1}</th><td><label for="v${i}">${x}</label></td><td><input type="number" id="v${i}" value="${escapeText(draft[i])}"></td></tr>`).join('')}<tr><th>B5</th><td>Net room hours</td><td><output>${valid?net():"Check"}</output></td></tr></tbody></table><p>fx　B1 × B2 × B3 − B4</p>${b('run','Recalculate and inspect')}`
 if(r==='sensitivity'&&!valid)content='<p>Use whole numbers within the Assumptions limits before inspecting or saving.</p>'+a('home','Check inputs')
 else if(r==='sensitivity')content=`<p>Change only the closure assumption. Gross capacity stays at ${gross()} room hours.</p><figure>${[...new Set([0,2,4,6,8,values[3]].filter(x=>x<=gross()))].sort((a,b)=>a-b).map(x=>`<div><b>${x} h closed</b> <span style="width:${(gross()-x)/gross()*100}%"></span> <b>${gross()-x}</b></div>`).join('')}</figure><h2>Current case · ${net()} hours</h2>${b('save','Keep scenario')}`
 if(r==='compare')content=`<p>Baseline · 60 gross hours, 4 closed, 56 available.</p>${plans.map((v,i)=>`<article>Case ${i+1} / ${v.join(' × ').split(' × ').slice(0,3).join(' × ')} − ${v[3]}<h2>${v[0]*v[1]*v[2]-v[3]} h available</h2><p>${v[0]*v[1]*v[2]} gross hours · ${v[3]} closed</p>Difference from baseline · ${v[0]*v[1]*v[2]-v[3]>56?"+":""}${v[0]*v[1]*v[2]-v[3]-56} h</article>`).join('')||'<p>No scenarios saved yet.</p>'}${a('home','Change drivers')}`
 if(r==='assumptions')content=`<dl><dt>B1 · Rooms</dt><dd>Count identical rooms from 1 to 12.</dd><dt>B2 and B3 · Opening hours</dt><dd>Use one to seven days, and one to twelve hours per day for each room.</dd><dt>B4 · Closure</dt><dd>Subtract total unavailable room hours once. The chart tests alternative closures independently.</dd></dl>${a('home','Open inputs')}`
 return `<h1>${routes[r]}</h1>${content}<nav>${Object.keys(routes).map(x=>a(x)).join('')}</nav>`
}
function read(){let v=all('input').map(e=>e.value===''?-1:+e.value);return v.every((x,i)=>Number.isInteger(x)&&x>=(i===3?0:1)&&x<=[12,7,12,v[0]*v[1]*v[2]][i])?v:null}
function connect(){all('input').forEach(e=>e.oninput=()=>{draft=all('input').map(x=>x.value);let v=read();valid=!!v;if(valid)values=v;$('output').textContent=v?v[0]*v[1]*v[2]-v[3]:'Check'});on('run',()=>{if(!read())return warn('Use whole numbers within the Assumptions limits.');values=read();go('sensitivity')});on('save',()=>{if(!valid)return warn('Check inputs first.');plans.push([...values]);go('compare')})}

window.addEventListener('hashchange',()=>draw())
on('reset',()=>{history.replaceState(null,'','#home');location.reload()})
draw()
