const routes={"home": "Agenda dial", "facilitate": "Prompt deck", "reflection": "Reflection", "journal": "Session journal"},aliases={"services": "facilitate", "example": "facilitate", "scope": "facilitate", "setup": "reflection", "review": "journal", "ready": "journal", "practice0": "facilitate", "practice1": "facilitate", "practice2": "facilitate"},brand="Daybreak Practice";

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
 $('main').innerHTML=page(route)+(route==='home'?`<details><summary>Set up the room</summary><p>Leave a blank sheet at each seat for silent thinking. Arrange chairs in pairs for the rehearsal. Reserve the last block for one practical change to the next meeting.</p></details>`:'')+'<output id="msg" role="alert"></output>'
 all('a').forEach(x=>{if(x.hash==='#'+route)x.setAttribute('aria-current','page')})
 connect(route)
 if(focus)document.getElementById(focus)?.focus()
 else{$('main').focus({preventScroll:true});window.scrollTo(0,0)}
}

let durations=[5,10,10],step=0,record='',done=false,draft=''
const valid=()=>durations.reduce((x,y)=>x+y)===30
const names=['Notice','Rehearse','Reflect'],prompts=['Allow silent writing. Where do the same two voices enter the conversation?','In pairs, practice inviting a colleague to add one idea without interrupting.','Ask each pair which change made more room for another voice.']
function mast(){return `<div class="mark">${a('home',brand)}<small>Fictional team workshop</small></div>`}
function page(r){
 if(r==='home'){
 const t=durations.reduce((x,y)=>x+y),a1=durations[0]/30*360,a2=a1+durations[1]*12
 return `<h1>A quieter meeting</h1><p>Rebalance a conversation dominated by two voices. Divide a half hour between three kinds of listening.</p><section><figure style="background:conic-gradient(#d27546 ${a1}deg,#f3b64d 0 ${a2}deg,#739675 0 ${t*12}deg,#e7dfcc 0)"><strong>${t} / 30<small>minutes</small></strong></figure><div>${names.map((s,i)=>`<label><span>${s} · ${durations[i]} min</span><input id="d${i}" type="range" min="5" max="20" step="5" value="${durations[i]}"></label>`).join('')}${b('begin','Open facilitator deck')}</div></section>`
 }
 if((r==='facilitate'&&!valid())||(r==='reflection'&&(!valid()||!done)))return `<h1>Prepare the session</h1><p>Allocate exactly 30 minutes and complete all three prompt cards before reflecting.</p>${a('home','Build an agenda')}`
 if(r==='facilitate')return `<article><small>${durations[step]} MINUTES · CARD ${step+1} / 3</small><h1>${names[step]}</h1><p>${prompts[step]}</p>${b('next',step===2?'Write reflection':'Next prompt')}</article>`
 if(r==='reflection')return `<h1>What would you change?</h1><p>Use the fictional scenario. Leave out people’s names and personal details.</p><label>One action for next week<textarea id="thought" rows="4" maxlength="120">${escapeText(draft)}</textarea></label>${b('save','Keep reflection')}`
 return `<h1>Practice journal</h1>${valid()&&done&&record?`<blockquote>${escapeText(record)}</blockquote><ol>${names.map((s,i)=>'<li>'+s+' · '+durations[i]+' min</li>').join('')}</ol><p>Next meeting · check whether the opening round included more voices.</p>`:a('home','Build an agenda')}`
}
function connect(){
 durations.forEach((v,i)=>{
  const e=$('#d'+i)
  if(e)e.oninput=()=>{
   durations[i]=+e.value;record='';done=false;step=0
   e.previousElementSibling.textContent=names[i]+' · '+e.value+' min'
   const total=durations.reduce((x,y)=>x+y),a=durations[0]*12,b=a+durations[1]*12
   $('figure strong').firstChild.data=total+' / 30'
   $('figure').style.background=`conic-gradient(#d27546 ${a}deg,#f3b64d 0 ${b}deg,#739675 0 ${total*12}deg,#e7dfcc 0)`
   $('#msg').textContent=''
  }
 })
 on('begin',()=>{if(!valid())return warn('Allocate exactly 30 minutes.');step=0;done=false;record='';go('facilitate')})
 on('next',()=>{if(!valid())return go('home');if(step<2){step++;draw('next')}else{done=true;go('reflection')}})
 if($('#thought'))$('#thought').oninput=e=>{draft=e.target.value;record=''}
 on('save',()=>{if(!valid()||!done)return warn('Complete all three prompts first.');let t=$('#thought').value.trim();if(t.length<6)return warn('Write one short action.');record=t;go('journal')})
}
window.addEventListener('hashchange',()=>draw())
on('reset',()=>{history.replaceState(null,'','#home');location.reload()})
draw()
