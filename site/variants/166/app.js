const routes={"home": "Storyboard", "crop": "Format studio", "calendar": "Channel calendar", "brief": "Creative brief"},aliases={"services": "crop", "example": "crop", "scope": "crop", "setup": "calendar", "review": "brief", "ready": "brief", "kit0": "crop", "kit1": "crop", "kit2": "crop"},brand="Postermill";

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
 $('main').innerHTML=page(route)+(route==='home'?`<div class="extra"><h2>Three nights on the street</h2><p>Thursday introduces the repair stand. Friday catches people at the door. Saturday reaches the riders still on their way. Give each surface its own night.</p><strong>${dates.filter(d=>d>=0).length} / 3 placements scheduled</strong></div>`:'')+'<output id="msg" role="alert"></output>'
 all('a').forEach(x=>{if(x.hash==='#'+route)x.setAttribute('aria-current','page')})
 connect(route)
 if(focus)document.getElementById(focus)?.focus()
 else{$('main').focus({preventScroll:true});window.scrollTo(0,0)}
}

const channels=['Street poster','Door decal','Phone story'],copy=['MIDNIGHT','FIX HERE','RIDE ON'],slots=['Thu','Fri','Sat'];let k=0,dates=[-1,-1,-1],treatment=['Wide','Wide','Wide']
function wheel(i){return `<svg viewBox="0 0 240 240" aria-hidden="true"><circle cx="120" cy="120" r="98" stroke="currentColor" fill="none" stroke-width="12"/>${Array.from({length:12+i*5},(_,j)=>`<path d="M120 24L120 216" transform="rotate(${j*180/(12+i*5)} 120 120)" stroke="currentColor" stroke-width="2"/>`).join('')}<circle cx="120" cy="120" r="30" fill="currentColor"/></svg>`}
function mast(){return `<header>${a('home',brand.toUpperCase())}<small>Midnight market / concept</small>${a('calendar','Release dates')}</header>`}
function page(r){
 if(r==='home')return `<h1>Bike repair after dark</h1><section>${channels.map((x,i)=>b('shot'+i,copy[i]+wheel(i)+'<small>'+x+'</small>')).join('')}</section><p>Open a panel to reframe the wheel for a repair stand. Each sighting carries one short message, from a poster across the street to a story on a phone.</p>${a('brief','Check the brief')}`
 if(r==='crop')return `<h1>${channels[k]}</h1><figure class="${treatment[k]}">${wheel(k)}<figcaption>${copy[k]}</figcaption></figure><nav>${b('wide','Whole wheel',treatment[k]==='Wide')}${b('tight','Close crop',treatment[k]==='Tight')}${a('calendar','Schedule placement')}</nav>`
 if(r==='calendar')return `<h1>Release nights</h1><p>Select one day per channel. Leave a night between the first and last sighting by using all three days.</p>${channels.map((x,i)=>`<article><b>${x}</b>${slots.map((s,j)=>b('d'+i+j,s,dates[i]===j)).join('')}</article>`).join('')}${b('build','Assemble brief')}`
 return `<h1>Midnight repair brief</h1>${new Set(dates).size===3&&!dates.includes(-1)?slots.map((x,j)=>{let i=dates.indexOf(j);return `<aside aria-label="${x} · ${channels[i]}">${wheel(i)}<div><h2>${x} · ${channels[i]}</h2>${copy[i]} / ${treatment[i]} crop</div></aside>`}).join(''):a('calendar','Schedule three distinct nights')}<p>Audience · cyclists looking for the repair stand. Repeat the wheel at every stop. Nothing is published.</p>`
}
function connect(){channels.forEach((x,i)=>{on('shot'+i,()=>{k=i;go('crop')});slots.forEach((s,j)=>on('d'+i+j,()=>{dates[i]=j;draw('d'+i+j)}))});for(const t of ['Wide','Tight'])on(t.toLowerCase(),()=>{treatment[k]=t;draw(t.toLowerCase())});on('build',()=>dates.includes(-1)||new Set(dates).size<3?warn('Use a different night for every channel.'):go('brief'))}

window.addEventListener('hashchange',()=>draw())
on('reset',()=>{history.replaceState(null,'','#home');location.reload()})
draw()
