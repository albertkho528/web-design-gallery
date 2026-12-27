const routes={"home": "Skills roster", "availability": "Time grid", "handoffs": "Ownership chain", "crew": "Call sheet"},aliases={"services": "availability", "example": "availability", "scope": "availability", "setup": "handoffs", "review": "crew", "ready": "crew", "crew0": "availability", "crew1": "availability", "crew2": "availability"},brand="Loose Assembly";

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
 $('main').innerHTML=page(route)+(route==='home'?`<div class="extra"><h2>Handoff window</h2><p>Three possible meeting hours, one shared slot. Choose a crew with coordination, copy, layout and code covered, then compare who can attend together.</p><small>${crew().length} of four people selected</small></div>`:'')+'<output id="msg" role="alert"></output>'
 all('a').forEach(x=>{if(x.hash==='#'+route)x.setAttribute('aria-current','page')})
 connect(route)
 if(focus)document.getElementById(focus)?.focus()
 else{$('main').focus({preventScroll:true});window.scrollTo(0,0)}
}

const team=['Producer','Writer','Designer','Developer'],skills=[['Coordination','Copy'],['Copy'],['Layout'],['Code']],hours=[[1,1,0],[0,1,1],[1,1,1],[0,1,1]]
let chosen=[false,false,false,false],hour=-1,ready=false
const crew=()=>team.map((s,i)=>i).filter(i=>chosen[i]),missing=()=>['Coordination','Copy','Layout','Code'].filter(x=>!crew().some(i=>skills[i].includes(x)))
function mast(){return `<div class="logo">${a('home',brand)}<span>LOCAL CREW LAB</span></div>`}
function page(r){
 if(r==='home')return `<h1>One launch day.</h1><p>Build an exhibition page team. Fill four skills and find one shared hour for the handoff. The producer can also write copy.</p><section>${team.map((x,i)=>b('person'+i,'<b>'+x+'</b><small>'+skills[i].join(' + ')+'</small>'+(chosen[i]?'Remove':'Add'),chosen[i])).join('')}</section><output>${missing().length?'Needed · '+missing().join(', '):'All skills covered'}</output>${b('find','Find shared time')}`
 if(r==='availability')return `<h1>Shared hours</h1><p>Choose a time column when everyone is free. Times are local to the fictional studio.</p><table><thead><tr><th>Role</th>${[10,11,12].map((t,i)=>'<th>'+b('h'+i,t+':00')+'</th>').join('')}</tr></thead><tbody>${crew().map(i=>`<tr><th>${team[i]}</th>${hours[i].map(v=>'<td class="t'+v+'">'+(v?'Free':'Busy')+'</td>').join('')}</tr>`).join('')}</tbody></table>${a('home','Change crew')}`
 if(r==='handoffs')return `<h1>Who hands off?</h1>${hour<0?a('home','Select roles and find a shared hour to assign each handoff'):`<ol>${crew().map(i=>'<li><b>'+team[i]+'</b><p>'+['Confirm scope'+(chosen[1]?'':' and supply final copy'),'Pass approved wording to design','Deliver layout to development','Prepare preview for review'][i]+'.</p></li>').join('')}</ol>${b('lock','Confirm local call sheet')}`}`
 return `<h1>Call sheet</h1>${ready?`<time>${10+hour}:00</time><h2>Exhibition handoff</h2><p>${crew().map(i=>team[i]).join(' / ')}</p><p>All four skills covered. No invitation sent.</p>${a('handoffs','Review ownership')}`:a('home','Assemble a crew')}`
}
function connect(){team.forEach((x,i)=>on('person'+i,()=>{chosen[i]=!chosen[i];hour=-1;ready=false;draw('person'+i)}));on('find',()=>missing().length?warn('Cover all four skills first.'):go('availability'));for(let j=0;j<3;j++)on('h'+j,()=>{if(missing().length||!crew().every(i=>hours[i][j]))return warn('This slot does not cover the full crew.');hour=j;ready=false;go('handoffs')});on('lock',()=>{ready=true;go('crew')})}

window.addEventListener('hashchange',()=>draw())
on('reset',()=>{history.replaceState(null,'','#home');location.reload()})
draw()
