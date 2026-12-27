const routes={"home": "Cabinet", "inventory": "Inventory", "check": "Completeness", "meeting": "Meeting notes"},aliases={"services": "inventory", "example": "inventory", "scope": "inventory", "setup": "check", "review": "meeting", "ready": "meeting", "meeting0": "inventory", "meeting1": "inventory", "meeting2": "inventory"},brand="Index Season";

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
 $('main').innerHTML=page(route)+(route==='home'?`<div class="extra"><h2>Cabinet log</h2><p>31 May · The sales file still carries the old name.<br>01 June · The incoming administrator renamed the export. Keep both periods separate.</p><small>Routine review covers the two sales files. A switch also needs a dated note and a calendar handoff.</small></div>`:'')+'<output id="msg" role="alert"></output>'
 all('a').forEach(x=>{if(x.hash==='#'+route)x.setAttribute('aria-current','page')})
 connect(route)
 if(focus)document.getElementById(focus)?.focus()
 else{$('main').focus({preventScroll:true});window.scrollTo(0,0)}
}

let branch='Switch',picked=new Set(),finished=false
const docs=['Jan–May sales export','June export · renamed','Administrator change note','Calendar handoff']
function required(){return branch==='Switch'?[0,1,2,3]:[0,1]}
function mast(){return `<div class="bar"><b>${a('home',brand)}</b><small>Fictional records · No tax advice</small></div>`}
function page(r){
 if(r==='home')return `<small>DESIGN SHOP / JUNE</small><h1>Whose files changed?</h1><p>A new administrator takes over in June. Rebuild the handoff folder or inspect the smaller routine archive.</p><section>${b('change','Switch · Administrator changed',branch==='Switch')}${b('same','Routine · Same owner',branch==='Routine')}</section><aside><b>File room</b> ${a('inventory')} ${a('check')} ${a('meeting')}</aside>`
 if(!branch)return `<h1>Choose the archive</h1><p>The handoff archive includes notes and a meeting calendar. The routine archive only covers exports.</p>${a('home','Open cabinet')}</p>`
 if(r==='inventory')return `<h1>${branch} archive</h1><p>Select the records already labeled. June uses a separate file name.</p><article>${required().map(i=>b('f'+i,(picked.has(i)?'Filed · ':'Add · ')+docs[i],picked.has(i))).join('')}</article>${a('check','Check folder','cta')}`
 if(r==='check')return `<h1>Folder audit</h1><p>${picked.size} of ${required().length} records filed</p><ul>${required().map(i=>`<li>${picked.has(i)?'Present':'Missing'} — ${docs[i]}</li>`).join('')}</ul>${b('seal','Prepare meeting')} ${a('inventory','Correct inventory')}`
 return `<h1>${finished?'Folder prepared':'Meeting on hold'}</h1>${finished?`<h2>10:00 · Records review</h2><p>Compare the January–May report with the separately named June export.</p>${branch==='Switch'?'<h2>10:20 · Administrator handoff</h2><p>Assign a reviewer to each of the two open questions. Note who keeps the calendar.</p>':''}<p>These are illustrative meetings only. Nothing has been scheduled.</p>`:a('check','Review missing items')}${a('home','Return to file room')}`
}
function connect(){for(const [id,v] of [['change','Switch'],['same','Routine']])on(id,()=>{if(branch!==v){picked.clear();finished=false}branch=v;go('inventory')});required().forEach(i=>on('f'+i,()=>{picked.has(i)?picked.delete(i):picked.add(i);finished=false;draw('f'+i)}));on('seal',()=>{if(picked.size!==required().length)return warn('Missing records. Return to the inventory.');finished=true;go('meeting')})}

window.addEventListener('hashchange',()=>draw())
on('reset',()=>{history.replaceState(null,'','#home');location.reload()})
draw()
