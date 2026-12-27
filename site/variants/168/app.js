const routes={"home": "Role table", "outage": "09.00 outage", "update": "09.20 update", "debrief": "09.45 debrief"},aliases={"services": "outage", "example": "outage", "scope": "outage", "setup": "update", "review": "debrief", "ready": "debrief", "exercise0": "outage", "exercise1": "outage", "exercise2": "outage"},brand="Juniper Table";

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

const roles=['Host','Shift lead','Recorder']
const objective=['Keep both sites on one account of events.','Check which crew still needs a usable rota.','Distinguish a direct check from a forwarded message.']
const firstTasks=['Ask both desk coordinators','Check the shift with the west crew','Read the dated shift ledger']
const evidence=['East can read the rota. West still sees a blank board.','The west crew is using yesterday’s paper rota. East has not replied.','The last confirmed entry was at 08:58. Neither location has verified recovery.']
let role=0,branch='',decision='',owner='Host',next='',mistakes=[],log=[]
function resetRound(i){role=i;branch='';decision='';owner=roles[i];next='';mistakes=[];log=[]}
function mast(){return `<nav>${a('home',brand)}<small>FICTIONAL DRILL · NO MESSAGES SENT</small>${a('debrief','Exercise log')}</nav>`}
function clock(){return `<div class="clock"><span>09:00 · Outage</span><span>09:20 · Reports</span><span>09:45 · Debrief</span></div>`}
function reports(){
 return branch==='direct'?evidence[role]:'Only a forwarded message says service returned. Neither desk has confirmed it.'
}
function page(r){
 if(r==='home')return `<h1>A missing rota</h1><p>The shift board has gone quiet. Take a role at the table and decide which reports your team can rely on.</p>
 <section class="table">${roles.map((x,i)=>b('role'+i,'<strong>'+x+'</strong><small>'+objective[i]+'</small>')).join('')}</section>
 ${clock()}<details><summary>Facilitator notes</summary>Time advances with each decision. The next call can change which facts are available. Starting a role clears this attempt.</details>`
 if(r==='outage')return `<small>${roles[role]} / ${objective[role]}</small><h1>The board goes quiet</h1>
 <div class="timeline"><article><time>09:00</time><p>Both crews lose access to the shared shift list.</p></article>
 <article><time>09:06</time><p>A forwarded note says the board is working again. It has no site label.</p></article></div>
 <h2>Which lead will you follow?</h2><div class="paths">${b('correct',firstTasks[role],branch==='direct')}${b('wait','Log the message and wait for desk calls',branch==='wait')}</div><p>Each option advances to the 09:20 briefing with different evidence.</p>`
 if(r==='update'&&!branch)return `<h1>09:20 briefing</h1><p>No source has been checked yet. A forwarded note alone does not confirm which team has access.</p>${a('outage','Start the 09:00 check','cta')}`
 if(r==='update')return `<small>${roles[role]} · 09:20</small><h1>Two sites ask for news</h1>
 <div class="reports"><article><b>09:12 · Forwarded</b><p>“Everything is back.” No source is named.</p></article><article><b>09:18 · ${branch==='direct'?'Direct check':'Call pending'}</b><p>${reports()}</p></article></div>
 <h2>Set the next check</h2><div class="fields"><label>Owner<select id="owner">${roles.map(x=>`<option ${x===owner?'selected':''}>${x}</option>`).join('')}</select></label><label>Next check · 09:21–09:44<input type="time" id="next" min="09:21" max="09:44" value="${next}"></label></div>
 <div class="paths">${b('bad','Treat the forwarded update as confirmation') }${b('correct',branch==='wait'?'Request both desk checks':role===0?'Flag West as unresolved':role===1?'Verify the west crew’s current list':'Record the last verified timestamp')}</div>
 <p>${a('outage','Revisit the first call')}</p>`
 return `<small>09:45 / ${roles[role]}</small><h1>Debrief</h1>
 <h2>${decision?'Handoff recorded':'Handoff incomplete'}</h2><p>${objective[role]}</p>
 <ol>${log.map(x=>'<li>'+x+'</li>').join('')}<li>${decision?decision+' · '+owner+' at '+next:'No current follow-up confirmed.'}</li></ol>
 ${mistakes.length?'<details open><summary>Earlier attempts</summary>'+mistakes.map(x=>'<p>'+x+'</p>').join('')+'</details>':''}
 <p>${decision?(branch==='wait'?'The desks still need separate checks. No recovery was recorded.':'The next owner can distinguish confirmed observations from the forwarded message.'):'Complete both decisions before using this log.'}</p>
 ${a(branch?'update':'outage',branch?'Review follow-up':'Start the exercise','cta')} ${a('home','Try a different role')}`
}
function connect(r){
 roles.forEach((x,i)=>on('role'+i,()=>{resetRound(i);go('outage')}))
 if(r==='outage'){
  function choose(v){branch=v;decision='';log=[v==='direct'?firstTasks[role]:'Wait for desk calls',reports()];go('update')}
  on('correct',()=>choose('direct'));on('wait',()=>choose('wait'))
 }
 if(r==='update'&&branch){
  const edit=()=>{owner=$('#owner').value;next=$('#next').value;decision='';clearError()}
  $('#next').oninput=edit;$('#owner').onchange=edit
  on('bad',()=>{edit();mistakes=['The forwarded note was treated as verified. No site confirmed full recovery.'];warn('Unverified recovery. The follow-up is open. Check the available evidence.','correct')})
  on('correct',()=>{edit();if(next<'09:21'||next>'09:44'||next.length!==5)return warn('Set the next check between 09:21 and 09:44.','next');decision=$('#correct').textContent;go('debrief')})
 }
}

window.addEventListener('hashchange',()=>draw())
on('reset',()=>{history.replaceState(null,'','#home');location.reload()})
draw()
