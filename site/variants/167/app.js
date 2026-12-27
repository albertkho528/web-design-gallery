const routes={"home": "Dependency map", "scopeLab": "Release scope", "milestones": "Milestones", "release": "Test plan"},aliases={"services": "scopeLab", "example": "scopeLab", "scope": "scopeLab", "setup": "milestones", "review": "release", "ready": "release", "track0": "scopeLab", "track1": "scopeLab", "track2": "scopeLab"},brand="Patchbay Studio";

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
 $('main').innerHTML=page(route)+(route==='home'?`<details><summary>Read the dependency graph</summary><ul>${modules.map((m,i)=>"<li>"+m+" · "+cost[i]+" days · "+(needs[i].map(j=>modules[j]).join(" + ")||"independent")+"</li>").join("")}</ul></details>`:'')+'<output id="msg" role="alert"></output>'
 all('a').forEach(x=>{if(x.hash==='#'+route)x.setAttribute('aria-current','page')})
 connect(route)
 if(focus)document.getElementById(focus)?.focus()
 else{$('main').focus({preventScroll:true});window.scrollTo(0,0)}
}

let selected=[false,false,false,false],cap=0
const modules=['Local store','Note viewer','Offline trial','Export'],cost=[2,1,2,3],needs=[[],[0],[0,1],[1]],spec=['Keep a note between tablet sessions.','Render the most recently saved note.','Read the saved note while disconnected.','Make a copy after reconnecting.']
function mast(){return `<div class="rail">${a('home',brand)}<small>DEMO BUILD / FIELD NOTES</small>${a('scopeLab','[ Scope ]')} ${a('milestones','[ Capacity ]')}</div>`}
function total(){return cost.reduce((s,x,i)=>s+(selected[i]?x:0),0)}
function page(r){
 if(r==='home')return `<h1>Offline field notes</h1><figure><svg viewBox="0 0 600 300" preserveAspectRatio="none"><path d="M100 150H300V60H510M300 150V244H510M100 150V60H480" fill="none" stroke="#6e9b80" stroke-width="3"/></svg>${modules.map((x,i)=>b('m'+i,x,selected[i])).join('')}</figure><output>${total()} engineering days selected</output><p>Toggle modules on the graph. The trial needs storage and a viewer. Export can wait for another release.</p>${a('scopeLab','Inspect dependencies','cta')}`
 if(r==='scopeLab')return `<h1>Module register</h1>${modules.map((x,i)=>`<section>${b('m'+i,x,selected[i])}<div>${spec[i]}<br><small>${cost[i]} d / needs ${needs[i].map(n=>modules[n]).join(' + ')||'nothing'}</small></div></section>`).join('')}${b('resolve','Validate scope')}`
 if(r==='milestones')return `<h1>First milestone</h1><p>Reserve enough days for the selected modules. Estimate includes the offline trial.</p><strong>${total()} d</strong><label>Available engineering days <input id="days" type="number" min="1" max="12" value="${cap||5}"></label>${b('commit','Create test plan')}`
 return `<h1>Release rehearsal</h1>${valid()&&cap>=total()?'<ol>'+modules.map((x,i)=>selected[i]?'<li>'+x+' · '+cost[i]+' d — '+spec[i]+'</li>':'').join('')+'</ol><p>Buffer · '+(cap-total())+(cap-total()===1?' day':' days')+'. Acceptance check: open a saved note without a connection.</p>':a('scopeLab','Complete the dependency check')}`
}
function valid(){return selected[2]&&selected.every((x,i)=>!x||needs[i].every(n=>selected[n]))}
function connect(){if($('#days'))$('#days').oninput=()=>{cap=0};modules.forEach((m,i)=>on('m'+i,()=>{selected[i]=!selected[i];cap=0;draw('m'+i)}));on('resolve',()=>valid()?go('milestones'):warn('Include Offline trial, Local store and Note viewer.'));on('commit',()=>{const v=+$('#days').value;if(!valid()||!Number.isInteger(v)||v<total()||v>12)return warn('Validate scope and allow enough time, up to 12 days.');cap=v;go('release')})}

window.addEventListener('hashchange',()=>draw())
on('reset',()=>{history.replaceState(null,'','#home');location.reload()})
draw()
