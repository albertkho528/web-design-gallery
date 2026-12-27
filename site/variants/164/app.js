const routes={"home": "Queue map", "stage": "Stage analysis", "pilot": "Pilot choices", "actions": "Action register"},aliases={"services": "stage", "example": "stage", "scope": "stage", "setup": "pilot", "review": "actions", "ready": "actions", "sprint0": "stage", "sprint1": "stage", "sprint2": "stage"},brand="Relay Method";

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
 $('main').innerHTML=page(route)+(route==='home'?`<div class="extra"><small>PILOT LOG</small><p>${register.length?register.length+" experiments recorded. Review the longest delays first.":"Start with a single delay. Compare the time spent waiting for evidence with the time spent waiting for a decision."}</p></div>`:'')+'<output id="msg" role="alert"></output>'
 all('a').forEach(x=>{if(x.hash==='#'+route)x.setAttribute('aria-current','page')})
 connect(route)
 if(focus)document.getElementById(focus)?.focus()
 else{$('main').focus({preventScroll:true});window.scrollTo(0,0)}
}

let active=1,trial=-1,register=[]
const names=['Draft','Review','Decision'],hours=[2,46,72],notes=['Monday · A draft arrives just after review. The team spends two hours preparing it.','Wednesday · A second reviewer asks for context already attached to a different copy.','Friday · Nobody owns the final decision. Work waits through another queue.'],tests=['Try a submission cutoff','Keep one shared evidence sheet','Rotate the decision owner']
function mast(){return `<nav>${a('home',brand+' / Flow lab')} ${a('actions','Actions ['+register.length+']')} <small>Simulation · 120 hours</small></nav>`}
function page(r){
 if(r==='home')return `<h1>Where does work wait?</h1><figure><figcaption>Release approval / 5 days</figcaption><div class="ribbon"><i></i><i></i><i></i></div><p>2 h work · 118 h waiting</p></figure><section>${names.map((x,i)=>b('s'+i,x+' / '+hours[i]+' h')).join('')}</section><aside><h2>Read the queue</h2><p>The ribbon scales to elapsed time. Inspect a stage to design an experiment around the delay.</p></aside>`
 if(r==='stage')return `<h1>${names[active]}</h1><strong>${hours[active]} h</strong><p>${notes[active]}</p><meter aria-label="Elapsed hours" min="0" max="120" value="${hours[active]}"></meter><p>${Math.round(hours[active]/1.2)}% of the total elapsed time</p>${a('pilot','Choose a pilot','cta')}`
 if(r==='pilot')return `<h1>Test a change</h1><p>${names[active]} · ${hours[active]} h baseline. Assign the lead to one trial.</p><section>${tests.map((x,i)=>b('t'+i,x,i===trial)).join('')}</section><label>Lead <select id="owner"><option>Release editor</option><option>Team coordinator</option></select></label>${b('save','Prioritize trial')}`
 return `<h1>Action register</h1><p>Longest baseline first. Compare elapsed hours after one release cycle.</p>${register.map(([i,t,o])=>`<article><b>${names[i]} / ${hours[i]} h</b><h2>${tests[t]}</h2>Owner · ${o}</article>`).join('')||'<p>No trial assigned yet.</p>'}${a('home','Inspect another stage')}`
}
function connect(){const stored=register.find(x=>x[0]===active);if(stored&&$('#owner'))$('#owner').value=stored[2];names.forEach((x,i)=>{on('s'+i,()=>{active=i;trial=register.find(x=>x[0]===i)?.[1]??-1;go('stage')});on('t'+i,()=>{trial=i;all('section button').forEach((x,j)=>x.setAttribute('aria-pressed',j===i))})});on('save',()=>{if(trial<0)return warn('Choose a change to test.');register=register.filter(x=>x[0]!==active);register.push([active,trial,$('#owner').value]);register.sort((x,y)=>hours[y[0]]-hours[x[0]]);go('actions')})}

window.addEventListener('hashchange',()=>draw())
on('reset',()=>{history.replaceState(null,'','#home');location.reload()})
draw()
