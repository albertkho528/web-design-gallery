const routes={"home": "Archive", "record": "Evidence card", "compare": "Comparison notebook", "memo": "Study memo"},aliases={"services": "record", "example": "record", "scope": "record", "setup": "compare", "review": "memo", "ready": "memo", "study0": "record", "study1": "record", "study2": "record"},brand="Field Margin";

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
 $('main').innerHTML=page(route)+(route==='home'?`<div class="extra"><h2>Observation or inference?</h2><p>“Turns the parcel twice” describes a movement. “Cannot find the scanner” offers one possible explanation. Use a second record to challenge the explanation.</p></div>`:'')+'<output id="msg" role="alert"></output>'
 all('a').forEach(x=>{if(x.hash==='#'+route)x.setAttribute('aria-current','page')})
 connect(route)
 if(focus)document.getElementById(focus)?.focus()
 else{$('main').focus({preventScroll:true});window.scrollTo(0,0)}
}

const records=[['01:13','Parcel','The visitor turns a parcel twice before touching the kiosk.'],['01:27','Display','The visitor looks from the shipping label to the first button on the screen.'],['01:48','Counter','After setting the box down, the visitor asks where to scan the label.'],['02:03','Scanner','A staff member points below the screen. The visitor moves the parcel there.']]
let ix=0,pair=[],memo='',draft=''
function mast(){return `<aside>${a('home',brand)}<small>FICTIONAL STUDY 07</small>${a('compare','Notebook ['+pair.length+']')}${a('memo','Study memo')}</aside>`}
function cite(i){return 'S07 / N'+(i+1)+' · '+records[i][0]}
function page(r){
 if(r==='home')return `<h1>The return counter</h1><p>A single simulated visit to a parcel kiosk. Locate two observations before interpreting the pause.</p><ul>${records.map(([t,x,s],i)=>`<li>${b('r'+i,'N'+(i+1)+'　'+x)}<time>${t}</time></li>`).join('')}</ul><details><summary>Evidence policy</summary>These notes describe invented actions. Explanations are hypotheses to test with another visit.</details>`
 if(r==='record')return `<article><h1>${records[ix][1]}</h1><blockquote>${records[ix][2]}</blockquote><cite>${cite(ix)} · Observer log</cite><hr>${b('add',pair.includes(ix)?'Remove citation':'Cite in notebook')}</article>`
 if(r==='compare')return `<h1>Compare evidence</h1><section>${pair.map(i=>`<div><cite>${cite(i)}</cite><p>${records[i][2]}</p>${b('del'+i,'Remove')}</div>`).join('')||'<p>Choose two records from the archive. Their citations and observations will appear here for comparison.</p>'}</section>${a('home','Find a second note')}<label>What might explain the pause?<textarea rows="3" id="idea" maxlength="180" placeholder="Fictional hypotheses only">${escapeText(draft)}</textarea></label>${b('write','File hypothesis')}`
 return `<h1>Study memo</h1>${memo?`<h2>Working hypothesis</h2><blockquote>${escapeText(memo)}</blockquote><h2>Sources</h2>${pair.map(i=>`<p>${cite(i)} — ${records[i][2]}</p>`).join('')}<h2>Next interview</h2><p>Ask what the visitor looked for before showing a different label.</p>`:a('compare','Build a cited comparison')}`
}
function remove(i){pair=pair.filter(x=>x!==i);memo=''}
function connect(){if($('#idea'))$('#idea').oninput=e=>{draft=e.target.value;memo=''};records.forEach((v,i)=>{on('r'+i,()=>{ix=i;go('record')});on('del'+i,()=>{remove(i);draw()})});on('add',()=>{if(pair.includes(ix))remove(ix);else if(pair.length===2)return warn('Remove one citation in the notebook first.');else pair.push(ix);go('compare')});on('write',()=>{if(pair.length!==2||$('#idea').value.trim().length<8)return warn('Cite two observations and add a hypothesis of at least eight characters.');memo=$('#idea').value.trim();go('memo')})}

window.addEventListener('hashchange',()=>draw())
on('reset',()=>{history.replaceState(null,'','#home');location.reload()})
draw()
