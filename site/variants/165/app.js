const routes={"home": "Review pool", "sample": "Work sample", "score": "Rubric", "calibrate": "Calibration"},aliases={"services": "sample", "example": "sample", "scope": "sample", "setup": "score", "review": "calibrate", "ready": "calibrate", "role0": "sample", "role1": "sample", "role2": "sample"},brand="Nestwork Desk";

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
 $('main').innerHTML=page(route)+(route==='home'?`<details><summary>How to read a response</summary><p>Underline a concrete check before awarding a point. A promise to update everyone gives no evidence that the new courier slot is possible. Score all three samples before comparing the gap.</p></details>`:'')+'<output id="msg" role="alert"></output>'
 all('a').forEach(x=>{if(x.hash==='#'+route)x.setAttribute('aria-current','page')})
 connect(route)
 if(focus)document.getElementById(focus)?.focus()
 else{$('main').focus({preventScroll:true});window.scrollTo(0,0)}
}

const samples=['I would check the print lead time with production, confirm the courier slot, then update the shared handoff sheet.','I would send a quick update to the group.','I would check the venue opening time and ask production about the revised delivery window.'],ref=[3,0,2],scores=[null,null,null]
let k=0,votes=[false,false,false]
function mast(){return `<div class="heading"><b>◍ ${brand}</b><small>Mock hiring lab · No real candidates</small></div>`}
function page(r){
 if(r==='home')return `<article><small>STUDIO COORDINATOR</small><h1>Review the work.</h1><p>A delivery moves forward two days. Which dependencies would you check before revising the schedule?</p></article><section>${samples.map((s,i)=>b('p'+i,'<i>'+['A','B','C'][i]+'</i>Sample '+(i+1)+'<small>'+(scores[i]===null?'Unrated':'Rated · '+scores[i]+'/3')+'</small>')).join('')}</section><nav>${a('calibrate','Compare scores')}<p>Use identical criteria for every fictional response.</p></nav>`
 if(r==='sample')return `<small>ANONYMOUS RESPONSE / ${k+1}</small><h1>Delivery moved</h1><blockquote>“${samples[k]}”</blockquote>${a('score','Mark evidence','cta')} ${a('home','All samples')}`
 if(r==='score')return `<h1>Evidence rubric</h1><p>${samples[k]}</p><fieldset><legend>Which actions are explicitly mentioned?</legend>${['Checks production','Checks another dependency','Updates one shared plan'].map((x,i)=>b('v'+i,x,votes[i])).join('')}</fieldset>${b('rate','Record score')} ${b('none','Record no evidence')}`
 return `<h1>Calibration</h1><p>Compare your marks with a sample second reading. A difference calls for discussion.</p>${scores.map((x,i)=>`<div class="grade">${b('p'+i,'Sample '+(i+1))}<b>${x===null?'Awaiting review':'You '+x+' / Reference '+ref[i]}</b><span>${x===null?'':x===ref[i]?'Same total · compare criteria separately':'Revisit evidence'}</span></div>`).join('')}${a('home','Review pool')}`
}
function connect(){samples.forEach((s,i)=>{on('p'+i,()=>{k=i;votes=[false,false,false];go('sample')});on('v'+i,()=>{votes[i]=!votes[i];draw('v'+i)})});on('rate',()=>{if(!votes.some(Boolean))return warn('Mark evidence or explicitly record none.');scores[k]=votes.filter(Boolean).length;go('calibrate')});on('none',()=>{scores[k]=0;go('calibrate')})}

window.addEventListener('hashchange',()=>draw())
on('reset',()=>{history.replaceState(null,'','#home');location.reload()})
draw()
