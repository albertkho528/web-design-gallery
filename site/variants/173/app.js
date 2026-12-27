const routes={"home": "Entrance", "stair": "Stair hall", "landing": "Landing", "schedule": "Sign schedule"},aliases={"services": "stair", "example": "stair", "scope": "stair", "setup": "landing", "review": "schedule", "ready": "schedule", "route0": "stair", "route1": "stair", "route2": "stair"},brand="Turn Here";

const $=q=>document.querySelector(q),all=q=>Array.from(document.querySelectorAll(q))
function a(k,t=routes[k],c=''){return `<a href="#${k}" class="${c}">${t}</a>`}
function b(id,title,pressed){return `<button id="${id}" ${pressed===undefined?'':'aria-pressed="'+!!pressed+'"'}>${title}</button>`}
const escapeText=x=>String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';')
function on(id,f){const el=document.getElementById(id);if(el)el.onclick=f}
function each(q,f){all(q).forEach((x,i)=>x.onclick=()=>f(i,x))}
function warn(s,id){$('#msg').textContent=s;if(id)document.getElementById(id)?.focus();else $('#msg').scrollIntoView({block:'nearest'})}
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

 $('main').innerHTML=page(route)+'<div role="alert" id="msg"></div>'
 all('a').forEach(x=>{if(x.hash==='#'+route)x.setAttribute('aria-current','page')})
 connect(route)
 if(focus)document.getElementById(focus)?.focus()
 else{$('main').focus({preventScroll:true});window.scrollTo(0,0)}
}
const E=escapeText
function setText(sel,text){$(sel).textContent=text}
function clearError(){setText('#msg','')}

let destination='',direction='',arrival=''
const names=['Entrance directory','Stair marker','Arrival wall']
const ways=['East stairs','East lift','West stairs']
function mast(){return `<nav>${a('home',brand)}<small>Library / fictional walk</small>${a('schedule','Sign schedule')}</nav>`}
function arrow(angle){return `<svg aria-hidden="true" viewBox="0 0 60 60"><path d="M30 53V8M9 29L30 8 51 29" transform="rotate(${angle} 30 30)" stroke="currentColor" stroke-width="6" fill="none"/></svg>`}
function plan(){
 return `<figure><svg viewBox="0 0 540 285" role="img" aria-label="You are at the south entrance. East stairs and the east lift lead to the gallery. West stairs lead to North Hall.">
 <path d="M10 12H530V273H310M230 273H10Z" fill="#fff4ba" stroke="#171b23" stroke-width="6"/>
 <path d="M183 12V150H10M350 12V150H530M380 150V273M155 150V273" fill="none" stroke="#171b23" stroke-width="4"/>
 <path d="M270 245V104H${destination==='North Hall'?104:426}" stroke="#1743ac" stroke-width="10" stroke-dasharray="12 6" fill="none"/>
 <circle cx="270" cy="245" r="11" fill="#1743ac"/><g font-size="21" text-anchor="middle" fill="#171b23" font-weight="bold"><text x="95" y="52">North Hall</text><text x="440" y="52">Print Gallery</text><text x="451" y="207">Lift</text><rect x="204" y="187" width="123" height="30" fill="#fff4ba"/><text x="265" y="210">Entrance</text><text x="95" y="80">West</text><text x="440" y="80">East</text></g></svg>
 <figcaption>Start at the south entrance. The Print Gallery is upstairs in the east wing, reached by stairs or lift.</figcaption></figure>`
}
function summary(){return `<aside><h2>Visitor route</h2><ol>${[destination||'Choose destination',direction||'Choose direction',arrival||'Check room marker'].map(x=>'<li>'+x+'</li>').join('')}</ol></aside>`}
function validDir(){return direction==='East stairs'||direction==='East lift'}
function issues(){return [destination==='Print Gallery'?'': 'Entrance · match the Print Gallery poster.',validDir()?'':'Stair hall · use an east route.',arrival==='PG-2'?'':'Landing · inspect the gallery marker PG-2.'].filter(Boolean)}
function page(r){
 if(r==='home')return `<div class="entrance"><section><small>01 / GROUND FLOOR</small><h1>Find the Print Gallery</h1><p>The poster names the exhibition room. Select the matching entry in the directory.</p>
 ${b('north','North Hall · West',destination==='North Hall')}${b('change','Print Gallery · East',destination==='Print Gallery')}
 <p id="note">${destination==='Print Gallery'?'Directory matches the poster.':destination?'North Hall is in a different wing.':'Choose a destination to test the route.'}</p>${a('stair','Walk to the stair hall','cta')}</section>${plan()}</div>${summary()}`
 if(r==='stair')return `<small>02 / JUNCTION</small><h1>Which way upstairs?</h1><p>Directory selection · ${destination||'Not set'}. For the exhibition, use the east wing. The lift is the step-free option.</p>
 <div class="fork">${ways.map((x,i)=>b('way'+i,arrow([45,90,-45][i])+x+'<small>'+['Right · Level 2','Right · Step-free','Left · North Hall'][i]+'</small>',direction===x)).join('')}</div>
 <p>${validDir()?'This route serves the Print Gallery.':direction?'This branch ends at North Hall.':'Pick a direction and inspect the landing.'}</p>${a('landing','Inspect landing','cta')} ${a('home','Check directory')}${summary()}`
 if(r==='landing'){
 let east=validDir(),code=east?'PG-2':'NH-2'
 return `<small>03 / LEVEL 2</small><h1>Arrival check</h1>${direction?`<article><strong>${code}</strong><h2>${east?'Print Gallery':'North Hall'}</h2><p>${direction} · ${east?'Exhibition entrance':'Reading room'}</p></article><p>Which room code is shown on the wall? Confirm what you see, even if this is the wrong room.</p>${b('pg','PG-2',arrival==='PG-2')} ${b('nh','NH-2',arrival==='NH-2')}<p role="status">${arrival?(arrival!==code?'That code differs from the wall.':east?'Arrival confirmed at Print Gallery.':'North Hall recorded. Return to the east wing.'):'No code recorded yet.'}</p>`:`<p>The landing depends on the route. Follow the exhibition poster from the entrance or choose the east stairs or lift.</p>`}
 ${a('stair','Change direction')} ${a('schedule','Review signs','cta')}${summary()}`
 }
 return `<h1>Sign schedule</h1><p>Compare your route with the exhibition plan. Select any stop to revise the walk.</p>
 ${[destination,direction,arrival].map((x,i)=>`<div class="row"><b>${names[i]}</b><span>${x||'Not checked'}</span><span>Expected · ${['Print Gallery','East stairs or lift','PG-2'][i]}</span>${a(['home','stair','landing'][i],'Revisit '+['entrance','junction','landing'][i])}</div>`).join('')}
 ${b('audit','Check consistency')}<div role="status" id="done"></div>`
}
function connect(){
 for(const [id,x] of [['change','Print Gallery'],['north','North Hall']])on(id,()=>{if(destination!==x)direction=arrival='';destination=x;draw(id)})
 ways.forEach((x,i)=>on('way'+i,()=>{if(direction!==x)arrival='';direction=x;draw('way'+i)}))
 for(const [id,x] of [['pg','PG-2'],['nh','NH-2']])on(id,()=>{arrival=x;draw(id)})
 on('audit',()=>{const gaps=issues();if(gaps.length)return warn(gaps.join(' '));setText('#done','Route verified · Print Gallery via '+direction+' · arrival PG-2 confirmed.')})
}

window.addEventListener('hashchange',()=>draw())
on('reset',()=>{history.replaceState(null,'','#home');location.reload()})
draw()
