const routes={"home": "Contact sheet", "lightbox": "Light table", "sequence": "Sequence", "delivery": "Selection file"},aliases={"services": "lightbox", "example": "lightbox", "scope": "lightbox", "setup": "sequence", "review": "delivery", "ready": "delivery", "set0": "lightbox", "set1": "lightbox", "set2": "lightbox"},brand="Stillroom 09";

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
 $('main').innerHTML=page(route)+(route==='home'?`<div class="extra"><h2>Working sequence</h2><p>${list.length?list.map((x,j)=>(j+1)+" / "+titles[x]).join(" → "):"The sheet is empty. Start with the silhouette, then find a fold that explains how the lamp holds its shape."}</p></div>`:'')+'<output id="msg" role="alert"></output>'
 all('a').forEach(x=>{if(x.hash==='#'+route)x.setAttribute('aria-current','page')})
 connect(route)
 if(focus)document.getElementById(focus)?.focus()
 else{$('main').focus({preventScroll:true});window.scrollTo(0,0)}
}

let k=0,list=[]
const readyPair=()=>list.includes(1)&&list.some(i=>i!==1)
const titles=['Front','Fold detail','Overhead','Profile','Base','Lit study']
function frame(i){return `<svg viewBox="0 0 300 220" aria-hidden="true"><rect width="300" height="220" fill="${['#deae82','#d1baad','#b2836c','#958e87','#ccb995','#332842'][i]}"/><ellipse cx="153" cy="184" rx="99" ry="11" fill="#321d261f"/><g transform="translate(150 110) scale(${[1,2.4,.83,.75,1.6,1][i]}) translate(-150 -110)"><path d="M150 10V67" stroke="#292228" stroke-width="3"/>${i===2?Array.from({length:36},(_,j)=>`<path transform="rotate(${j*10} 150 110)" fill="${j%2?'#fff2c4':'#ead5b3'}" d="M150 110L150 8L168 9Z"/>`).join(''):Array.from({length:16},(_,j)=>`<path fill="${j%2?'#fff2c4':'#e4c18f'}" d="M${110+j*5} 58h5L${54+j*14} 165h-14Z"/>`).join('')}<ellipse cx="150" cy="110" rx="${i===2?22:0}" ry="22" fill="#644440"/></g></svg>`}
function mast(){return `<header>${a('home',brand)} <small>TABLETOP / DRAWN STUDIES</small> ${a('sequence','Picks · '+list.length)}</header>`}
function page(r){
 if(r==='home')return `<h1>Folded paper lamp</h1><section>${titles.map((x,i)=>b('frame'+i,frame(i)+'0'+(i+1)+' / '+x+(list.includes(i)?' ✓':''))).join('')}</section><p>Inspect a frame, then collect at least two views for a product sequence. Choose an establishing shot and a detail.</p>`
 if(r==='lightbox')return `<figure>${frame(k)}<figcaption><h1>${titles[k]}</h1>${b('pick',list.includes(k)?'Remove frame':'Pick frame')} ${a('home','Back to sheet')}</figcaption></figure>`
 if(r==='sequence')return `<h1>Shot order</h1><p>The first frame opens the listing. Move a later frame to the front.</p><ol>${list.map((i,j)=>`<li>${frame(i)} ${titles[i]} ${j?b('move'+j,'Make first'):'Lead frame'}</li>`).join('')}</ol>${a('home','Choose more')} ${b('lock','Prepare selection')}`
 return `<h1>Delivery list</h1>${!readyPair()?a('sequence','Finish shot order'):`<pre>${contents()}</pre>${b('file','Export selection list')}`}<p>Text only. The illustrations are studies, not client photographs.</p>`
}
const contents=()=>list.map((v,i)=>(i+1)+' / Frame 0'+(v+1)+' · '+titles[v]).join(String.fromCharCode(10))
function connect(){titles.forEach((s,i)=>on('frame'+i,()=>{k=i;go('lightbox')}));on('pick',()=>{if(list.includes(k))list=list.filter(x=>x!==k);else list.push(k);go('sequence')});list.forEach((s,i)=>on('move'+i,()=>{list.unshift(...list.splice(i,1));draw()}));on('lock',()=>!readyPair()?warn('Choose Fold detail and one overall view.'):go('delivery'));on('file',()=>download(contents()))}

window.addEventListener('hashchange',()=>draw())
on('reset',()=>{history.replaceState(null,'','#home');location.reload()})
draw()
