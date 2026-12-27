const routes={"home": "Contact sheet", "lightbox": "Light table", "sequence": "Sequence", "delivery": "Selection file"},aliases={"services": "lightbox", "example": "lightbox", "scope": "lightbox", "setup": "sequence", "review": "delivery", "ready": "delivery", "set0": "lightbox", "set1": "lightbox", "set2": "lightbox"},brand="Stillroom 09";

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

const titles=['Front','Fold detail','Overhead','Profile','Base','Lit study']
const alt=['Wide pleated shade suspended on a central cord, seen straight on.','Macro view of a paper ridge, stitch holes and overlapping seam.','Top ring viewed down the axis, with radial folds and an off-center cord.','Narrow side silhouette with an offset joint and a shallow sloping rim.','Underside looking into the open rim, with a triangular wire support and socket.','The shade casts an amber pool and a long diagonal shadow on a dark wall.']
const kind=i=>[1,4].includes(i)?'Detail':'Establishing'
const pictures=[
 '<rect width="320" height="240" fill="#b9a499"/><ellipse cx="160" cy="207" rx="121" ry="9" fill="#604d4633"/><path stroke="#362620" stroke-width="5" d="M160 0V59"/><path fill="#f8e6c8" d="M111 52H209L290 183H30Z"/>'+Array.from({length:9},(_,i)=>`<path d="M${111+11*i} 52h5L${44+29*i} 183H${30+29*i}Z" fill="#bd8c62"/>`).join(''),
 '<rect width="320" height="240" fill="#e7ba82"/><path d="M0 0H95L6 240H0M143 0H228L147 240H60M269 0H320V143L277 240H190" fill="#fff3db"/><path d="M90 237L161 0" stroke="#ad734b" stroke-width="4"/><path d="M99 237L170 0" stroke="#704026" stroke-dasharray="3 13" stroke-width="5"/>',
 '<rect width="320" height="240" fill="#91583e"/><g transform="translate(160 120)">'+Array.from({length:32},(_,i)=>`<path transform="rotate(${i*11.25})" fill="${i%2?'#ffefd4':'#db9d67'}" d="M0 0L0 -110L21.6 -108Z"/>`).join('')+'<circle r="38" fill="#573c30" stroke="#f3d8ad" stroke-width="6"/><path d="M0 0Q62 -21 33 -128" stroke="#262121" stroke-width="5" fill="none"/></g>',
 '<rect width="320" height="240" fill="#a3a49b"/><path d="M141 0V58H180" fill="none" stroke="#222" stroke-width="5"/><path d="M122 50L175 60 230 166 85 188Z" fill="#f8e2b4"/><path d="M122 50L151 56 134 181 85 188Z" fill="#bf905d"/><path d="M175 60L166 177 230 166Z" fill="#8d5f44"/><path d="M85 188Q180 201 230 166Z" fill="#412e23"/><path d="M125 50L110 184M152 56L151 178M170 60L194 170" stroke="#eeb876" stroke-width="5"/>',
 '<rect width="320" height="240" fill="#ddad83"/><ellipse cx="160" cy="120" rx="135" ry="95" fill="#fbe6bd" stroke="#966646" stroke-width="6"/><ellipse cx="160" cy="120" rx="113" ry="77" fill="#80553d"/><path d="M160 28L160 108 54 177M160 108L267 176" fill="none" stroke="#e8c995" stroke-width="7"/><ellipse cx="160" cy="111" rx="34" ry="23" fill="#392b23" stroke="#fae1ad" stroke-width="8"/><ellipse cx="160" cy="110" rx="18" ry="10" fill="#d6a571"/>',
 '<defs><radialGradient id="halo"><stop stop-color="#ffba4f"/><stop offset="1" stop-color="#312536"/></radialGradient></defs><rect width="320" height="240" fill="url(#halo)"/><path d="M162 0V77" stroke="#161219" stroke-width="4"/><path fill="#ffdc77" d="M131 70H189L247 144H73Z"/><path fill="#fff7ca" d="M144 70L123 144H199L176 70Z"/><ellipse cx="160" cy="146" rx="87" ry="10" fill="#ffffe1"/><path d="M75 152L18 240H305L245 152" fill="#ffcd6433"/><ellipse cx="164" cy="216" rx="124" ry="12" fill="#ffd68366"/>'
]
let k=0,other=1,list=[],prepared=''
function frame(i){return `<svg role="img" aria-label="${alt[i]}" viewBox="0 0 320 240">${pictures[i]}</svg>`}
function coverage(){return ['Establishing','Detail'].filter(x=>!list.some(i=>kind(i)===x))}
function mast(){return `<nav>${a('home',brand)}<small>ILLUSTRATED STUDIES · DEMO</small>${a('sequence','Sequence / '+list.length)}</nav>`}
function card(i,id){return `<figure>${frame(i)}<figcaption><h2>${titles[i]}</h2><small>${kind(i)}</small><p>${alt[i]}</p>${b(id,(list.includes(i)?'Remove ':'Pick ')+titles[i],list.includes(i))}</figcaption></figure>`}
function page(r){
 if(r==='home')return `<h1>Folded paper lamp</h1><section>${titles.map((x,i)=>b('frame'+i,frame(i)+'0'+(i+1)+' / '+x+'<small>'+kind(i)+(list.includes(i)?' · Picked':'')+'</small>')).join('')}</section><p>Open a study for a side-by-side inspection. Select at least one establishing view and one detail. The first pick leads the sequence.</p>${a('sequence','Arrange selection')}`
 if(r==='lightbox')return `<div class="bar"><h1>Light table</h1><label>Compare with <select id="other">${titles.map((x,i)=>i===k?'':`<option value="${i}" ${i===other?'selected':''}>${x}</option>`).join('')}</select></label></div><div class="pair">${card(k,'pick')+card(other,'second')}</div>${a('sequence','Arrange selection','cta')} ${a('home','Inspect more frames')}`
 if(r==='sequence')return `<h1>Shot order</h1><p>${coverage().length?'Missing coverage · '+coverage().join(' and '):'Both shot classes covered.'} The first frame leads the listing.</p><ol>${list.map((i,j)=>`<li>${frame(i)}<b>${j+1} / ${titles[i]} · ${kind(i)}</b>${j?b('move'+j,'Lead with '+titles[i]):'Lead shot'}${b('drop'+j,'Remove '+titles[i])}</li>`).join('')}</ol>${a('home','Choose more')} ${b('lock','Prepare selection')}`
 return `<h1>Delivery list</h1>${validated()?`<pre>${contents()}</pre>${b('file','Export selection list')}`:'<p>No prepared selection. Compare a whole view with a detail, then confirm their order.</p>'+a('lightbox','Start on the light table')}<p>Local text file only. No photographs or client data.</p>${a('sequence','Review order')}`
}
const contents=()=>list.map((v,i)=>(i+1)+' / Frame 0'+(v+1)+' · '+titles[v]+' · '+kind(v)).join(String.fromCharCode(10))
function validated(){return !coverage().length&&prepared===contents()}
function connect(){
 titles.forEach((x,i)=>on('frame'+i,()=>{k=i;other=kind(i)==='Detail'?0:1;go('lightbox')}))
 if($('#other'))$('#other').onchange=e=>{other=+e.target.value;draw('other')}
 function toggle(i){if(list.includes(i))list=list.filter(x=>x!==i);else list.push(i);prepared=''}
 on('pick',()=>{toggle(k);go('sequence')})
 on('second',()=>{toggle(other);draw('second')})
 list.forEach((v,j)=>{on('move'+j,()=>{list.unshift(...list.splice(j,1));prepared='';draw('drop0')});on('drop'+j,()=>{toggle(v);draw(list.length?'drop0':'lock')})})
 on('lock',()=>{if(coverage().length)return warn('Missing '+coverage().join(' and ')+'. Pick both shot classes.');prepared=contents();go('delivery')})
 on('file',()=>validated()?download(contents()):warn('Selection changed. Check coverage and prepare again.'))
}

window.addEventListener('hashchange',()=>draw())
on('reset',()=>{history.replaceState(null,'','#home');location.reload()})
draw()
