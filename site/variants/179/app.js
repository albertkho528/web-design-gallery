const routes={"home": "Evidence register", "gap": "Source inspection", "assign": "Ownership", "queue": "Open actions"},aliases={"services": "gap", "example": "gap", "scope": "gap", "setup": "assign", "review": "queue", "ready": "queue", "evidence0": "gap", "evidence1": "gap", "evidence2": "gap"},brand="Moss Index";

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

const months=['January','February','March'],owners=['Records desk','Site manager']
const originals=['JAN-1','FEB-v1','MAR-1 / MAR-2']
const records=[
 ['JAN-1','Office A','01–31 Jan','12 units','02 Feb'],
 ['FEB-v1','Office A','No period','16 units','03 Mar'],
 ['MAR-1','Office A','01–31 Mar','21 units','02 Apr'],
 ['MAR-2','Office A','01–31 Mar','19 units','04 Apr']
]
let month=1,archived=false,linked=false,choice='',reason='Version conflict'
let actions=[null,null,null]
const drafts=months.map(()=>({owner:owners[0],note:''}))
function unresolved(i){return i===1?!linked:i===2?choice==='':false}
function status(i){return [archived?'Archived':'Period confirmed',linked?'Matched by slip':'No period',choice?'Retain '+choice:'Two versions'][i]}
function why(i){return i===1?'Period absent on FEB-v1':reason}
function setMonth(i){month=i;go('gap')}
function mast(){return `<nav>${a('home',brand)} <small>OFFICE A · DEMO REGISTER</small> ${a('queue','Open actions ('+actions.filter(Boolean).length+')')}</nav>`}
function compare(left,right){
 return `<table><caption>Immutable source records</caption><thead><tr><th>Field</th><th>${left[0]}</th><th>${right[0]}</th></tr></thead><tbody>${['Site','Period','Reading','Dated'].map((x,i)=>`<tr class="${left[i+1]!==right[i+1]?'diff':''}"><th>${x}</th><td>${left[i+1]}</td><td>${right[i+1]}</td></tr>`).join('')}</tbody></table>`
}
function editor(){
 let s=actions[month],d=drafts[month]
 return `<h1>${months[month]} follow-up</h1><small>${originals[month]} / ${why(month)}</small><p>Only unresolved evidence can receive an action. Keep real names and personal details out of this demo.</p>
 ${s?`<aside><b>Saved · ${s.owner}</b><p>${E(s.note)}</p></aside>`:''}
 <label>Owner<select id="owner">${owners.map(x=>`<option ${x===d.owner?'selected':''}>${x}</option>`).join('')}</select></label><label>Follow-up note<input id="note" maxlength="140" value="${E(d.note)}" placeholder="What must the source owner verify?"></label>
 <p role="status" id="state"></p>${b('assignNow',s?'Save changes':'Assign action')} ${a('gap','Check original')}`
}
function page(r){
 if(r==='home')return `<div class="title"><h1>Quarter one</h1><p>Three monthly utility summaries. Resolve coverage and version conflicts against supporting records before assigning any work.</p></div>
 <div class="strip">${months.map((s,i)=>`<div class="c${i}"><span>${s}</span><i class="${unresolved(i)?'gap':'ok'}"></i><small>${status(i)}</small></div>`).join('')}</div>
 <h2>Source trays</h2><section>${months.map((x,i)=>b('m'+i,`<strong>${originals[i]}</strong><span>${['Dated summary','Summary + receipt','Competing revisions'][i]}</span><b>${['Archive','Match period','Compare lines'][i]}</b>`)).join('')}</section>
 <details><summary>Reading the coverage strip</summary>Solid green indicates dated evidence. Stripes mark a gap or conflict. The original files are read-only. This exercise does not certify compliance.</details>`
 if(r==='gap'){
 if(month===0)return `<h1>January archive</h1><article><small>JAN-1 · DATED COPY</small><h2>Office A / 01–31 Jan</h2><p>12 units · dated 02 Feb. The site and period are present. No missing source needs an owner.</p></article>${archived?'<p role="status">January archived · no follow-up created.</p>':b('archive','Archive reference')} ${a('home','All months')}`
 if(month===1)return `<h1>February match</h1>${compare(records[1],['Slip 18','Office A','01–28 Feb','16 units','03 Mar'])}
 <p>Slip 18 quotes FEB-v1. Site, reading and issue date match. Link the dated slip to the register or request the original period.</p>
 ${linked?'<aside>Review period · 01–28 Feb, supported by Slip 18. FEB-v1 remains unchanged.</aside>':''}
 ${b('link',linked?'Reopen missing period':'Link dated slip')} ${linked?a('home','Back to quarter'):a('assign','Request source period','cta')}`
 return `<h1>March revisions</h1>${compare(records[2],records[3])}
 <p>Correction slip C4 identifies MAR-2 as the replacement for MAR-1. Both originals stay visible. Either retain the replacement or document why a check remains open.</p>
 <div class="decisions">${b('v1','Retain MAR-1',choice==='MAR-1') }${b('v2','Retain MAR-2',choice==='MAR-2')}</div>
 ${choice?`<aside>Retained MAR-2 · 19 units. MAR-1 is superseded.</aside>${b('reopen','Reopen version conflict')} ${a('home','Back to quarter')}`:`<label>Unresolved reason<select id="reason">${['Version conflict','Correction slip needs verification'].map(x=>`<option ${reason===x?'selected':''}>${x}</option>`).join('')}</select></label>${a('assign','Verify dated version','cta')}`}`
 }
 if(r==='assign')return unresolved(month)?editor():`<h1>Record complete</h1><p>${months[month]} has no outstanding evidence issue.</p>${a('home','Inspect another month')}`
 return `<h1>Open actions</h1>${actions.filter(Boolean).length?months.map((x,i)=>{let s=actions[i];return !s?'':`<article data-month="${i}"><small>${originals[i]} · ${s.reason}</small><h2>${s.owner} · ${x}</h2><p>${E(s.note)}</p>${b('edit'+i,'Edit '+x)} ${b('source'+i,'Reconcile '+x)}</article>`}).join(''):'<p>No open action in this tab. Open February to match a period or March to compare two readings.</p>'}${a('home','Return to register')}`
}
function connect(){
 months.forEach((x,i)=>{on('m'+i,()=>setMonth(i));on('source'+i,()=>setMonth(i));on('edit'+i,()=>{month=i;go('assign')})})
 on('archive',()=>{archived=true;draw()})
 on('link',()=>{linked=!linked;actions[1]=null;draw('link')})
 on('v1',()=>warn('MAR-1 was superseded. Choose the replacement or request verification.'))
 on('v2',()=>{choice='MAR-2';actions[2]=null;draw('v2')})
 on('reopen',()=>{choice='';draw('v1')})
 if($('#reason'))$('#reason').onchange=e=>{reason=e.target.value;clearError()}
 if(!$('#owner'))return
 function edit(){
 let s=actions[month],d=drafts[month];d.owner=$('#owner').value;d.note=$('#note').value
 let changed=s&&(d.owner!==s.owner||d.note!==s.note||s.reason!==why(month))
 setText('#state',s?changed?'Unsaved changes':'Matches saved action':'New action')
 setText('#assignNow',s&&d.owner!==s.owner?'Reassign to '+d.owner:s?'Save changes':'Assign action')
 clearError()
 }
 $('#owner').onchange=edit;$('#note').oninput=edit;edit()
 on('assignNow',()=>{edit();let d=drafts[month];if(!unresolved(month))return go('gap');if(d.note.trim().length<6)return warn('Describe the follow-up in at least six characters.','note');d.note=d.note.trim();actions[month]={...d,reason:why(month)};go('queue')})
}

window.addEventListener('hashchange',()=>draw())
on('reset',()=>{history.replaceState(null,'','#home');location.reload()})
draw()
