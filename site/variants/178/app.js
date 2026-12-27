const routes={"home": "Specimens", "applications": "Scale test", "feedback": "Feedback round", "votes": "Ballot record"},aliases={"services": "applications", "example": "applications", "scope": "applications", "setup": "feedback", "review": "votes", "ready": "votes", "identity0": "applications", "identity1": "applications", "identity2": "applications"},brand="Countershape";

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
 $('main').innerHTML=page(route)+(route==='home'?`<div class="extra"><h2>Review order</h2><p>First read the smallest ticket. Then step back from the banner and check whether the mark still reads beside the title.</p><small>${reviewer.map((x,i)=>x+" · "+(votes[i]===null?"pending":"recorded")).join(" / ")}</small></div>`:'')+'<output id="msg" role="alert"></output>'
 all('a').forEach(x=>{if(x.hash==='#'+route)x.setAttribute('aria-current','page')})
 connect(route)
 if(focus)document.getElementById(focus)?.focus()
 else{$('main').focus({preventScroll:true});window.scrollTo(0,0)}
}

let option=0,round=0,votes=[null,null],notes=['','']
const names=['Cut circle','Echo bars'],reviewer=['Venue team','Design team']
function symbol(i){return `<svg viewBox="0 0 220 220" aria-hidden="true">${i===0?'<circle cx="110" cy="110" r="103"/><path d="M0 90H220V130H0Z" fill="#ff5745"/>':Array.from({length:5},(_,j)=>`<rect x="${12+j*41}" y="${j%2?15:55}" width="32" height="${j%2?190:110}" rx="16"/>`).join('')}</svg>`}
function mast(){return `<header>${a('home',brand)} ${a('votes','Ballots '+votes.filter(x=>x!==null).length+'/2')} <small>Fictional music hall</small></header>`}
function page(r){
 if(r==='home')return `<h1>Open rehearsal</h1><section>${names.map((x,i)=>b('pick'+i,symbol(i)+x)).join('')}</section><p>Compare two identities for a public rehearsal. Check legibility at three sizes, then record the venue and studio perspectives on this device.</p>`
 if(r==='applications')return `<h1>${names[option]}</h1><figure>${['Ticket / 18','Poster / 80','Banner / 160'].map((s,i)=>`<div>${symbol(option)}<b>OPEN<br>REHEARSAL</b><small>${s}</small></div>`).join('')}</figure>${a('feedback','Review as '+reviewer[round],'cta')} ${a('home','Compare option')}`
 if(r==='feedback')return `<small>PASS THE DEVICE / ROUND ${round+1}</small><h1>${reviewer[round]}</h1><p>Vote for ${names[option]}. What stayed clear or became difficult to read at the smallest size?</p><label>Observation<textarea id="note" rows="3" maxlength="140">${votes[round]===option?escapeText(notes[round]):""}</textarea></label>${b('vote','Record this vote')} ${a('home','Switch specimen')}`
 return `<h1>${votes.some(x=>x===null)?'Review in progress':votes[0]===votes[1]?'Shared preference':'Split vote'}</h1>${reviewer.map((s,i)=>`<article><b>${s}</b><div>${names[votes[i]]||'Awaiting ballot'}<p>${escapeText(notes[i])}</p></div>${b('rev'+i,'Review option')}</article>`).join('')}<p>Reviewers share this device. Results are visible to both.</p>`
}
function connect(){names.forEach((s,i)=>{on('pick'+i,()=>{option=i;go('applications')});on('rev'+i,()=>{round=i;go('home')})});on('vote',()=>{let t=$('#note').value.trim();if(t.length<6)return warn('Add a short observation first.');votes[round]=option;notes[round]=t;go('votes')})}

window.addEventListener('hashchange',()=>draw())
on('reset',()=>{history.replaceState(null,'','#home');location.reload()})
draw()
