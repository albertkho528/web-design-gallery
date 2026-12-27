const routes={"home": "Clock drawing", "decision": "Decision record", "revisions": "Revision list", "handoff": "Handoff sheet"},aliases={"services": "decision", "example": "decision", "scope": "decision", "setup": "revisions", "review": "handoff", "ready": "handoff", "review0": "decision", "review1": "decision", "review2": "decision"},brand="Datum Wheel";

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
 $('main').innerHTML=page(route)+(route==='home'?`<details><summary>Revision register · issue B</summary><ol>${names.map((x,i)=>"<li>"+x+" · "+roles[i]+" · "+(records[i]?"recorded":"open")+"</li>").join("")}</ol></details>`:'')+'<output id="msg" role="alert"></output>'
 all('a').forEach(x=>{if(x.hash==='#'+route)x.setAttribute('aria-current','page')})
 connect(route)
 if(focus)document.getElementById(focus)?.focus()
 else{$('main').focus({preventScroll:true});window.scrollTo(0,0)}
}

let part=2,records={}
const names=['Dial','Case','Rear cover'],old=['Front','Housing','Outer shell'],roles=['Graphic desk','Model desk','Drawing desk']
function mast(){return `<div class="stamp">${a('home',brand)} <small>DW / 14 · CONCEPT ONLY</small> ${a('revisions','Revisions')}</div>`}
function page(r){
 if(r==='home')return `<h1>Clock assembly</h1><figure><svg viewBox="0 0 680 290" aria-hidden="true"><path d="M0 145H680" stroke="#213d58" stroke-dasharray="6 6"/>${[120,340,560].map((x,i)=>`<g transform="translate(${x} 145)"><ellipse rx="81" ry="118" fill="${['#ffe39b','#8ee0db','#cbd5fc'][i]}" stroke="#142c47" stroke-width="3"/><ellipse rx="66" ry="102" fill="none" stroke="#142c47"/>${i===0?'<path d="M-34 -30L0 0 20 -68" fill="none" stroke="#142c47" stroke-width="6"/>':i===1?'<ellipse rx="47" ry="73" fill="#f8fcff" stroke="#142c47"/>':'<rect x="-28" y="-39" width="56" height="78" fill="none" stroke="#142c47"/>'}</g>`).join('')}</svg><figcaption>${names.map((s,i)=>b('part'+i,s)).join('')}</figcaption></figure><p>Select a layer. Issue A uses drawing labels that differ from the parts list. Issue B needs a single reference for each part.</p>`
 if(r==='decision')return `<small>RECORD D-0${part+1}</small><h1>${names[part]}</h1><dl><dt>Overview · A</dt><dd>${old[part]}</dd><dt>Component list · B</dt><dd>${names[part]}</dd></dl><p>The assembly illustration still carries the earlier reference. Choose which term to carry into the drawing handoff.</p>${b('old','Retain '+old[part])} ${b('new','Adopt '+names[part])}`
 if(r==='revisions')return `<h1>Revision list</h1>${names.map((s,i)=>`<div class="rev">${b('part'+i,'D-0'+(i+1)+' '+s)}<strong>${records[i]||'Unresolved'}</strong></div>`).join('')}<label>Note to drawing owners<input id="note" maxlength="80" placeholder="Illustration update"></label>${b('send','Create handoff sheet')}`
 return `<h1>Drawing handoff</h1>${handoff?`<article>${handoff}</article>`:'<p>No drawing changes prepared.</p>'}${a('revisions','Inspect records')}`
}
let handoff='',draft=''
function connect(){if($('#note')){$('#note').value=draft;$('#note').oninput=e=>{draft=e.target.value;handoff=''}};names.forEach((s,i)=>on('part'+i,()=>{part=i;go('decision')}));for(const [id,arr] of [['old',old],['new',names]])on(id,()=>{records[part]=arr[part];handoff='';go('revisions')});on('send',()=>{let n=$('#note').value.trim();if(!Object.keys(records).length||n.length<6)return warn('Resolve a label and enter a handoff note.');handoff=Object.keys(records).map(i=>'<h2>'+roles[i]+'</h2><p>Use “'+records[i]+'” in the illustration and list.</p>').join('')+'<hr>'+escapeText(n);go('handoff')})}

window.addEventListener('hashchange',()=>draw())
on('reset',()=>{history.replaceState(null,'','#home');location.reload()})
draw()
