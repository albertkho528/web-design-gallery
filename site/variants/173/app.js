const routes={"home": "Entrance", "stair": "Stair hall", "landing": "Landing", "schedule": "Sign schedule"},aliases={"services": "stair", "example": "stair", "scope": "stair", "setup": "landing", "review": "schedule", "ready": "schedule", "route0": "stair", "route1": "stair", "route2": "stair"},brand="Turn Here";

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
 $('main').innerHTML=page(route)+(route==='home'?`<div class="extra"><small>VISITOR ROUTE</small><p>${signs.join(" → ")}</p><strong>${new Set(signs).size===1?"One name at every stop":"Check the room name at each turn"}</strong></div>`:'')+'<output id="msg" role="alert"></output>'
 all('a').forEach(x=>{if(x.hash==='#'+route)x.setAttribute('aria-current','page')})
 connect(route)
 if(focus)document.getElementById(focus)?.focus()
 else{$('main').focus({preventScroll:true});window.scrollTo(0,0)}
}

let signs=['North Hall','Upstairs','Print Gallery'],labels=['Entrance directory','Stair marker','Arrival wall']
function mast(){return `<header>${a('home',brand)} <small>Library / demo walk</small> ${a('schedule','Sign schedule')}</header>`}
function page(r){
 if(r==='schedule')return `<h1>Sign schedule</h1>${labels.map((x,i)=>`<article><small>${x}</small><h2>${signs[i]}</h2><p>${i===0?'Match the poster title at the front door.':i===1?'Repeat the room name beside the direction cue.':'Confirm the visitor has reached the exhibition.'}</p>${a(['home','stair','landing'][i],'Visit sign')}</article>`).join('')}${b('audit','Check consistency')}<output id="done"></output>`
 const j=['home','stair','landing'].indexOf(r)
 return `<small>STOP ${j+1} / 3</small><h1>${labels[j]}</h1><figure><div>${['↗','↑','●'][j]}<strong>${signs[j]}</strong></div></figure><p>${['The exhibition poster says Print Gallery. The directory uses another name.','A visitor reaches a stair sign without a destination.','Does the room title match both earlier signs?'][j]}</p><nav>${b('change','Use Print Gallery')} ${a(['stair','landing','schedule'][j],['Walk to stairs','Visit landing','Review signs'][j])}</nav>`
}
function connect(){on('change',()=>{signs[['home','stair','landing'].indexOf(route)]='Print Gallery';draw('change');$('#msg').textContent='Confirmed · Print Gallery'});on('audit',()=>{if(new Set(signs).size>1)return warn('Room names differ. Visit each sign and match the poster.');$('#done').textContent='All three signs match the poster.'})}

window.addEventListener('hashchange',()=>draw())
on('reset',()=>{history.replaceState(null,'','#home');location.reload()})
draw()
