const routes={"home": "Archive", "record": "Evidence card", "compare": "Comparison notebook", "memo": "Study memo"},aliases={"services": "record", "example": "record", "scope": "record", "setup": "compare", "review": "memo", "ready": "memo", "study0": "record", "study1": "record", "study2": "record"},brand="Field Margin";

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

const observations=[
 ['Parcel','01:13','The visitor turns the parcel twice before touching the screen.','The parcel label may be difficult to locate.'],
 ['Display','01:27','The visitor looks from the barcode to the first on-screen button.','Seeing the barcode may not be enough to start scanning.'],
 ['Counter','01:48','The visitor asks where to scan the label after setting down the box.','The position of the scanner may be unclear.'],
 ['Scanner','02:03','After a staff member points below the display, the visitor moves the parcel to the reader.','A location cue may help the visitor find the reader.']
]
let ix=0,pair=[],draft='',memo='',finding=[],mood={}
const cite=i=>'S07 / N'+(i+1)+' · '+observations[i][1]
function scene(i){
 const [x,y]=[[54,119],[190,47],[97,151],[190,99]][i],bx=[20,27,61,154][i],by=[83,98,106,77][i]
 return `<svg viewBox="0 0 280 188" role="img" aria-label="${observations[i][0]} interaction at the returns kiosk"><rect width="280" height="188" rx="10" fill="#e9eeff"/><path d="M0 155H280" stroke="#b0badf" stroke-width="3"/><rect x="133" y="13" width="114" height="155" rx="10" fill="#202c66"/><rect x="145" y="26" width="90" height="52" rx="4" fill="#78dddc"/><path d="M158 42H220M158 55H205" stroke="#254373" stroke-width="5"/><rect x="154" y="89" width="72" height="18" fill="#101b49"/><path d="M163 98H218" stroke="#ffb583" stroke-width="4"/><path d="M8 154H125" stroke="#505b95" stroke-width="7"/><g transform="translate(${bx} ${by}) rotate(${i===0?-18:0} 32 23)"><rect width="62" height="45" rx="3" fill="#f4af56" stroke="#5a4227"/><path d="M31 0V45" stroke="#9a672d" stroke-width="4"/><rect x="36" y="7" width="21" height="15" fill="white"/><path d="M39 10H55V19H39Z" fill="#263568"/></g><circle cx="${x}" cy="${y}" r="25" fill="none" stroke="#de3262" stroke-width="4" stroke-dasharray="6 3"/></svg>`
}
function mast(){return `<nav>${a('home',brand+' / Lab 07')}<small>FICTIONAL KIOSK STUDY</small>${a('compare','Evidence lanes · '+pair.length+'/2')}${a('memo','Memo')}</nav>`}
function chooser(){return `<div class="picker">${observations.map(([s],i)=>b('r'+i,'N'+(i+1)+' · '+s)).join('')}</div>`}
function page(r){
 let [name,time,fact,guess]=observations[ix]
 if(r==='home')return `<small>01:13–02:03 · RETURNS STATION</small><h1>Where did the visitor pause?</h1><p>Open an action frame. Compare two moments from one fictional visit and decide whether they support the same explanation.</p><div class="strip">${observations.map(([s,t],i)=>b('r'+i,scene(i)+'<small>N'+(i+1)+' / '+t+'</small><strong>'+s+'</strong>')).join('')}</div><section class="prompt"><h2>Study question</h2><p>Did the visitor need help finding the barcode, or finding the scanner? An action can be observed. A motive needs testing.</p>${a('compare','Build a comparison')}</section>`
 if(r==='record')return `<small>${cite(ix)} · OBSERVER LOG</small><h1>${name}</h1><section class="record">${scene(ix)}<div><h2>Observed action</h2><p>${fact}</p><h2>Possible inference</h2><p>${guess}</p>${b('add',pair.includes(ix)?'Remove this citation':'Cite in notebook')}</div></section>${chooser()}${a('compare','Return to notebook')}`
 if(r==='compare')return `<h1>Evidence lanes</h1><p>Use two source frames. Label each relative to your explanation. A challenge is a reason to qualify the claim.</p>
 <section class="lanes">${[0,1].map(j=>{let n=pair[j];return n===undefined?`<article class="empty"><h2>Lane ${j+1}</h2><p>Choose a frame below to review the action before citing it.</p>${scene(j===0?0:2)}<small>Preview only · not cited</small></article>`:`<article><h2>${observations[n][0]}</h2><small>${cite(n)}</small>${scene(n)}<p>${observations[n][2]}</p><label>Relation to hypothesis · N${n+1}<select id="link${n}">${['Choose a relation','Supports','Challenges'].map((x,k)=>`<option value="${k}" ${mood[n]===k?'selected':''}>${x}</option>`).join('')}</select></label>${b('del'+n,'Remove N'+(n+1))}</article>`}).join('')}</section>
 ${chooser()}<label>Working hypothesis · fictional notes only<textarea id="idea" maxlength="180" rows="3" placeholder="What might explain the pause?">${E(draft)}</textarea></label>
 ${b('write','File hypothesis')} <span id="status">${memo?'Filed':'Draft · stays in this tab until reload'}</span>`
 if(!memo)return `<h1>Study memo</h1><p>File a hypothesis with two classified sources to see a memo here. This tab has no current memo.</p>${a('compare','Open evidence lanes','cta')}`
 let count=finding.filter(x=>x.relation===2).length
 return `<small>VISIT S07 · TWO CITATIONS</small><h1>${['Supporting observations','Mixed evidence','Two challenges'][count]}</h1><blockquote>${E(memo)}</blockquote><section class="lanes">${finding.map(({n,relation})=>`<article><h2>${relation===1?'Supports':'Challenges'}</h2><small>${cite(n)}</small><p>${observations[n][2]}</p></article>`).join('')}</section><h2>Next interview</h2><p>${count?'Ask what was hard to find before attributing the pause to the scanner.':'Ask another visitor what they looked for first. One visit cannot confirm this explanation.'}</p>${a('compare','Revise analysis')}`
}
function invalidate(){memo='';finding=[];clearError();if($('#status'))setText('#status','Unfiled draft')}
function remove(n){pair=pair.filter(x=>x!==n);delete mood[n];invalidate()}
function connect(){
 observations.forEach((x,n)=>{
 on('r'+n,()=>{ix=n;go('record')});on('del'+n,()=>{remove(n);draw('r'+n)})
 if($('#link'+n))$('#link'+n).onchange=e=>{mood[n]=+e.target.value;invalidate()}
 })
 on('add',()=>{if(pair.includes(ix))remove(ix);else if(pair.length===2)return warn('Both lanes are full. Remove one citation in the notebook.');else{pair.push(ix);invalidate()}go('compare')})
 if($('#idea'))$('#idea').oninput=e=>{draft=e.target.value;invalidate()}
 on('write',()=>{if(pair.length!==2)return warn('Cite two observations. Your hypothesis is retained.');let n=pair.find(x=>!mood[x]);if(n!==undefined)return warn('Classify both sources.','link'+n);if(draft.trim().length<8)return warn('Use at least eight characters.','idea');memo=draft.trim();finding=pair.map(n=>({n,relation:mood[n]}));go('memo')})
}

window.addEventListener('hashchange',()=>draw())
on('reset',()=>{history.replaceState(null,'','#home');location.reload()})
draw()
