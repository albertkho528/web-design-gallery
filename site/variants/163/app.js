const routes={"home": "Chronology", "letter": "Source letter", "questions": "Question slips", "docket": "Reading order"},aliases={"services": "letter", "example": "letter", "scope": "letter", "setup": "questions", "review": "docket", "ready": "docket", "conversation0": "letter", "conversation1": "letter", "conversation2": "letter"},brand="Quiet Clause";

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
 $('main').innerHTML=page(route)+(route==='home'?`<details><summary>What the letters leave open</summary><p>The March commission names two studios. April adds captions. By May the gallery is discussing a new audience. Keep each question beside the dated letter that prompted it.</p></details>`:'')+'<output id="msg" role="alert"></output>'
 all('a').forEach(x=>{if(x.hash==='#'+route)x.setAttribute('aria-current','page')})
 connect(route)
 if(focus)document.getElementById(focus)?.focus()
 else{$('main').focus({preventScroll:true});window.scrollTo(0,0)}
}

let eventIndex=0,questions=[]
const letters=[['03 Mar','Commission','The gallery proposed a booklet. Image Studio would assemble the photographs while Text Studio would edit the essays.','Who joined the first conversation?'],['18 Apr','First layout','The first layout reached both studios. The gallery requested a list of picture captions before printing.','Which draft did each studio see?'],['06 May','Second edition','The gallery mentioned a second edition for the first time. The intended readership was left open.','What changed between editions?']]
function mast(){return `<header>${a('home',brand)} <i>Publication file · Fictional, no legal advice</i> ${a('docket','Question slips ('+questions.length+')')}</header>`}
function page(r){
 const [date,title,body,prompt]=letters[eventIndex]
 if(r==='home')return `<h1>A small publication</h1><p>Three letters between two studios and a gallery. Read an event, then bring its uncertainties to a first conversation.</p><ol>${letters.map(([d,t,s],i)=>`<li><time>${d}</time>${b('open'+i,t)}<p>${s.split('.')[0]}.</p></li>`).join('')}</ol><aside>Keep names and private details out of this exercise. No attorney relationship is created.</aside>`
 if(r==='letter')return `<article><small>${date} / FROM THE GALLERY</small><h1>${title}</h1><p>${body}</p><blockquote>${prompt}</blockquote>${a('questions','Make a question slip')}</article>`
 if(r==='questions')return `<h1>Ask about the ${title.toLowerCase()}</h1><label>Question for the discussion<textarea maxlength="160" rows="4" id="q" placeholder="Use fictional details only"></textarea></label>${b('suggest','Use the source prompt')} ${b('pin','Pin to chronology')}`
 return `<h1>Discussion order</h1>${questions.length?questions.map(([n,q],j)=>`<article><small>${letters[n][0]} · ${letters[n][1]}</small><h2>${escapeText(q)}</h2>${b('del'+j,'Remove slip')}</article>`).join(''):'<p>No questions yet. Open a dated letter to begin.</p>'}${a('home','Find another letter')}`
}
function connect(){letters.forEach((x,i)=>on('open'+i,()=>{eventIndex=i;go('letter')}));on('suggest',()=>{$('#q').value=letters[eventIndex][3]});on('pin',()=>{let t=$('#q').value.trim();if(t.length<6||!t.endsWith('?'))return warn('Write a question ending with a question mark.');questions.push([eventIndex,t]);questions.sort((a,b)=>a[0]-b[0]);go('docket')});questions.forEach((x,i)=>on('del'+i,()=>{questions.splice(i,1);draw()}))}

window.addEventListener('hashchange',()=>draw())
on('reset',()=>{history.replaceState(null,'','#home');location.reload()})
draw()
