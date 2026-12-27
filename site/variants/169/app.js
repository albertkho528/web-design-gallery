const routes={"home": "Parallel text", "edit": "Segment editor", "terms": "Terminology", "proof": "Gallery proof"},aliases={"services": "edit", "example": "edit", "scope": "edit", "setup": "terms", "review": "proof", "ready": "proof", "format0": "edit", "format1": "edit", "format2": "edit"},brand="Margin / Marge";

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
 $('main').innerHTML=page(route)+(route==='home'?`<div class="extra" lang="fr"><small>APERÇU · CARTEL 27</small><p>${escapeText(fr.join(" "))}</p></div>`:'')+'<output id="msg" role="alert"></output>'
 all('a').forEach(x=>{if(x.hash==='#'+route)x.setAttribute('aria-current','page')})
 connect(route)
 if(focus)document.getElementById(focus)?.focus()
 else{$('main').focus({preventScroll:true});window.scrollTo(0,0)}
}

const en=['At dusk','the blue tiles catch','the last light of the courtyard.'],fr=['Au crépuscule','les carreaux bleus captent','les dernières lueurs de la cour.'];let sel=0,ok=false
function mast(){return `<nav>${a('home',brand)} ${a('terms','Lexique')} ${a('proof','Épreuve')} <small>Demo / EN + FR</small></nav>`}
function page(r){
 if(r==='home')return `<h1>A gallery at dusk</h1><small>OBJECT 27 · SELECT A FRENCH LINE TO EDIT</small><table><thead><tr><th>English</th><th>Français</th></tr></thead><tbody>${en.map((s,i)=>`<tr><td>${s}</td><td lang="fr">${b('e'+i,escapeText(fr[i]))}</td></tr>`).join('')}</tbody></table><aside>Editor’s note · The plural <i lang="fr">lueurs</i> suggests reflections scattered across the tiles.</aside>`
 if(r==='edit')return `<h1>Segment ${sel+1} / 3</h1><blockquote>${en[sel]}</blockquote><label>French line<textarea id="line" rows="3" maxlength="90" lang="fr">${escapeText(fr[sel])}</textarea></label>${b('save','Keep line and check terms')}`
 if(r==='terms')return `<h1>Terminology</h1><dl><dt>tiles</dt><dd>carreaux</dd><dt>courtyard</dt><dd>cour</dd></dl><p lang="fr">${escapeText(fr.join(' '))}</p>${b('check','Check both terms')} ${a('home','Edit lines')}`
 return `<h1>Object 27</h1>${ok?`<article><p>${en.join(' ')}</p><hr><p lang="fr">${escapeText(fr.join(' '))}</p></article><small>Both glossary terms present · editorial proof only</small>`:a('terms','Run terminology check first')}`
}
const words=t=>t.normalize('NFC').toLocaleLowerCase('fr').match(/[\p{L}\p{M}\p{N}_]+/gu)||[]
function connect(){if($('#line'))$('#line').oninput=()=>{ok=false;$('#msg').textContent=''};en.forEach((x,i)=>on('e'+i,()=>{sel=i;go('edit')}));on('save',()=>{let t=$('#line').value.trim();if(t.length<3)return warn('Enter a French line.');fr[sel]=t;ok=false;go('terms')});on('check',()=>{if(!words(fr[1]).includes('carreaux')||!words(fr[2]).includes('cour'))return warn('Restore carreaux in line 2 and cour in line 3.');ok=true;go('proof')})}

window.addEventListener('hashchange',()=>draw())
on('reset',()=>{history.replaceState(null,'','#home');location.reload()})
draw()
