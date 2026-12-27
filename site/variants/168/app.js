const routes={"home": "Role table", "outage": "09.00 outage", "update": "09.20 update", "debrief": "09.45 debrief"},aliases={"services": "outage", "example": "outage", "scope": "outage", "setup": "update", "review": "debrief", "ready": "debrief", "exercise0": "outage", "exercise1": "outage", "exercise2": "outage"},brand="Juniper Table";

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
 $('main').innerHTML=page(route)+(route==='home'?`<div class="extra"><h2>Exercise clock</h2><p><time>09.00</time> · Assign the first update.<br><time>09.20</time> · Reconcile requests from two sites.<br><time>09.45</time> · Compare the recorded handoff.</p><small>Exercise time advances when you choose. There is no timer.</small></div>`:'')+'<output id="msg" role="alert"></output>'
 all('a').forEach(x=>{if(x.hash==='#'+route)x.setAttribute('aria-current','page')})
 connect(route)
 if(focus)document.getElementById(focus)?.focus()
 else{$('main').focus({preventScroll:true});window.scrollTo(0,0)}
}

let role=0,first=false,second=false
const roles=['Host','Shift lead','Recorder'],duties=['Name one update owner','Identify the affected shift','Log when the board went quiet'],follow=['Agree a time for the next update','Confirm both sites heard the same message','List an unresolved ownership question']
function mast(){return `<header>${a('home',brand)} <small>TABLETOP / SIMULATION ONLY</small></header>`}
function page(r){
 if(r==='home')return `<h1>A missing rota</h1><p>The fictional shift board is unavailable. Pick a seat for a 45-minute communication rehearsal.</p><section>${roles.map((x,i)=>b('role'+i,x)).join('')}</section><details><summary>Facilitator notes</summary>Read each card aloud. No live systems, credentials or incident data are involved. End by comparing who owned the update.</details>`
 if(role<0)return `<article><small>FACILITATOR BRIEFING</small><h1>Take a seat</h1><p>The shift board is unavailable. Start at 09.00 with a role to receive your two exercise cards.</p>${roles.map((x,i)=>b('role'+i,'Start as '+x)).join('')}</article>`
 if(r==='debrief')return `<h1>09.45 / Debrief</h1><h2>${roles[role]} checklist</h2><ol><li>${first?'Done':'Open'} · ${duties[role]}</li><li>${second?'Done':'Open'} · ${follow[role]}</li></ol><p>Who would own the next update if the usual coordinator were absent?</p>${a('home','Try a different role')}`
 let n=r==='outage'
 return `<article><time>${n?'09.00':'09.20'}</time><small>${roles[role]} · facilitator card</small><h1>${n?'The board goes quiet':'Two sites ask for news'}</h1><p>${n?'Shift leads cannot see their rota. Name a coordinator for the next update.':'One site heard the rota was restored. The other is still waiting. Restoration has not been confirmed.'}</p>${b('bad',n?'Wait without assigning a role':'Report recovery without confirmation')}${b('correct',n?duties[role]:follow[role])}</article>`
}
function connect(){roles.forEach((x,i)=>on('role'+i,()=>{role=i;first=second=false;go('outage')}));on('bad',()=>{second=false;if(route==='outage')first=false;warn('Pause the drill. Clarify ownership and use confirmed information.')});on('correct',()=>{if(route==='outage'){first=true;go('update')}else if(first){second=true;go('debrief')}else warn('Complete the outage card first.')})}

window.addEventListener('hashchange',()=>draw())
on('reset',()=>{history.replaceState(null,'','#home');location.reload()})
draw()
