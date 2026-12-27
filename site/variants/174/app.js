const routes={"home": "House plan", "cues": "Stage cues", "timing": "Clock check", "show": "Running order"},aliases={"services": "cues", "example": "cues", "scope": "cues", "setup": "timing", "review": "show", "ready": "show", "block0": "cues", "block1": "cues", "block2": "cues"},brand="Scene Thread";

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
 $('main').innerHTML=page(route)+(route==='home'?`<div class="extra"><h2>Opening hour</h2><p>09.00 · Opening talk<br>09.20 · Chair and microphone change<br>09.${minutes} · Discussion</p><small>Allow ten minutes for the change. Check the overlap at the cue desk.</small></div>`:'')+'<output id="msg" role="alert"></output>'
 all('a').forEach(x=>{if(x.hash==='#'+route)x.setAttribute('aria-current','page')})
 connect(route)
 if(focus)document.getElementById(focus)?.focus()
 else{$('main').focus({preventScroll:true});window.scrollTo(0,0)}
}

let seats=new Set(),minutes=25,ok=false
const chair=i=>'ABC'[Math.floor(i/6)]+(i%6+1)
function mast(){return `<nav>${a('home',brand)} <small>Demo · Opening hour</small> ${a('cues','Cue desk')} ${a('show','Running order')}</nav>`}
function page(r){
 if(r==='home')return `<h1>Seat the panel</h1><p>Mark two audience seats for the guest speakers. They will move to the stage after the opening talk.</p><figure><figcaption>STAGE</figcaption><div>${Array.from({length:18},(_,i)=>b('s'+i,chair(i),seats.has(i))).join('')}</div></figure><output>${seats.size} of 2 reserved locally</output> ${b('plan','Set stage cues')}`
 if(r==='cues')return `<h1>Stage cues</h1><ol><li><time>09:00</time> Opening talk · 20 min</li><li><time>09:20</time> Move two chairs and test microphones · 10 min</li><li><time>09:${minutes}</time> Live discussion · 20 min</li></ol><label>Start discussion at minute <input type="number" min="20" max="40" id="start" value="${minutes}"></label>${b('test','Inspect clock')}`
 if(r==='timing')return `<h1>Stage clearance</h1><div class="track"><span>Talk</span><span>Reset</span><span style="left:${minutes/60*100}%">Panel</span></div><h2>${minutes<30?30-minutes+' minutes overlap':minutes-30+' minutes spare'}</h2><p>The changeover ends at 09:30. Finish the discussion by 10:00.</p>${b('final','Lock cue sheet')} ${a('cues','Adjust timing')}`
 return `<h1>Running order</h1>${ok?`<p>Guest seats · ${[...seats].map(chair).join(' / ')}</p><ol><li>09:00　Host introduces the speaker.</li><li>09:20　Stage team moves the chairs.</li><li>09:${minutes}　Moderator starts the panel.</li><li>${minutes===40?'10:00':'09:'+(minutes+20)}　House closes.</li></ol>`:a('home','Select seats and confirm timings')}`
}
function connect(){if($('#start'))$('#start').oninput=()=>{ok=false};for(let i=0;i<18;i++)on('s'+i,()=>{if(seats.has(i))seats.delete(i);else if(seats.size<2)seats.add(i);else return warn('Release one seat before choosing another.');ok=false;draw('s'+i)});on('plan',()=>seats.size===2?go('cues'):warn('Select exactly two seats.'));on('test',()=>{let x=+$('#start').value;if(!Number.isInteger(x)||x<20||x>40)return warn('Use a whole minute from 20 to 40.');minutes=x;ok=false;go('timing')});on('final',()=>{if(seats.size!==2||minutes<30)return warn('Reserve two seats and clear the changeover conflict.');ok=true;go('show')})}

window.addEventListener('hashchange',()=>draw())
on('reset',()=>{history.replaceState(null,'','#home');location.reload()})
draw()
