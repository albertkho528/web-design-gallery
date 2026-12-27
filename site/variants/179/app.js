const routes={"home": "Evidence register", "gap": "Source inspection", "assign": "Ownership", "queue": "Open actions"},aliases={"services": "gap", "example": "gap", "scope": "gap", "setup": "assign", "review": "queue", "ready": "queue", "evidence0": "gap", "evidence1": "gap", "evidence2": "gap"},brand="Moss Index";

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
 $('main').innerHTML=page(route)+(route==='home'?`<details><summary>Evidence rule · Office A</summary><p>A filename alone cannot confirm the period covered. Two versions need a source owner to identify which one to retain. Leave unknown months open until the supporting record arrives.</p></details>`:'')+'<output id="msg" role="alert"></output>'
 all('a').forEach(x=>{if(x.hash==='#'+route)x.setAttribute('aria-current','page')})
 connect(route)
 if(focus)document.getElementById(focus)?.focus()
 else{$('main').focus({preventScroll:true});window.scrollTo(0,0)}
}

let month=1,owners=['','',''],questions=['','','']
const names=['January','February','March'],status=['Labeled','No period','Two versions'],evidence=['Site · Office A / 01–31 Jan / dated summary','Site · Office A / period absent / file FEB-v1','Site · Office A / 01–31 Mar / versions dated 2 and 4 April'],asks=['Archive reference','Request source period','Confirm active version']
function mast(){return `<nav>${a('home',brand)} <small>Office A · Fictional records</small> ${a('queue','Owner queue')}</nav>`}
function page(r){
 if(r==='home')return `<h1>Quarter one</h1><div class="coverage">${names.map((x,i)=>`<div><small>${x}</small><div class="dots">${Array.from({length:10},(_,j)=>'<i></i>').join('')}</div>${b('m'+i,status[i])}</div>`).join('')}</div><h2>Utility summaries</h2><p>Solid marks indicate a single labeled record. Rings mark an unknown period. Paired marks indicate competing versions. Open a status to inspect its source.</p>`
 if(r==='gap')return `<h1>${names[month]} source</h1><article><small>OFFICE A · INTERNAL COPY</small><p>${evidence[month]}</p><b>${status[month]}</b></article><p>${['Retain this file reference for the quarter.','The filename alone cannot establish the reporting period.','Two dates appear. Ask the document owner which version is active.'][month]}</p>${a('assign',asks[month],'cta')}`
 if(r==='assign')return `<h1>${asks[month]}</h1><p>${names[month]} · The source stays unchanged while the owner investigates.</p><label>Owner <select id="owner"><option>Records desk</option><option>Site manager</option></select></label><label>Follow-up note<input id="note" maxlength="140" placeholder="What should the owner verify?"></label>${b('assignNow','Assign action')}`
 return `<h1>Owner queue</h1>${owners.some(Boolean)?names.map((s,i)=>owners[i]?`<details open><summary>${owners[i]} · ${s}</summary><b>${asks[i]}</b><p>${escapeText(questions[i])}</p><small>Open · awaiting source confirmation</small></details>`:'').join(''):'<p>No action assigned. Inspect the missing February period or March versions.</p>'}${a('home','Return to register')}`
}
function connect(){if($('#owner')){$('#owner').value=owners[month]||'Records desk';$('#note').value=questions[month]}names.forEach((s,i)=>on('m'+i,()=>{month=i;go('gap')}));on('assignNow',()=>{let q=$('#note').value.trim();if(q.length<6)return warn('Describe the follow-up action.');owners[month]=$('#owner').value;questions[month]=q;go('queue')})}

window.addEventListener('hashchange',()=>draw())
on('reset',()=>{history.replaceState(null,'','#home');location.reload()})
draw()
