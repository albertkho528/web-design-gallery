const routes={"home": "June ledger", "payout": "Saturday payouts", "exceptions": "Exception register", "close": "Close checklist"},aliases={"services": "payout", "example": "payout", "scope": "payout", "setup": "exceptions", "review": "close", "ready": "close", "close0": "payout", "close1": "payout", "close2": "payout"},brand="Tallyfern";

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
 $('main').innerHTML=page(route)+(route==='home'?`<details><summary>Source slips · register 14</summary><p>RS14 records a $20 return after the till closed. PF14 lists a $24 processing charge. Both entries belong to the Saturday payout.</p></details>`:'')+'<output id="msg" role="alert"></output>'
 all('a').forEach(x=>{if(x.hash==='#'+route)x.setAttribute('aria-current','page')})
 connect(route)
 if(focus)document.getElementById(focus)?.focus()
 else{$('main').focus({preventScroll:true});window.scrollTo(0,0)}
}

let fee=false,refund=false,cleared=false
function mast(){return `<header><b>${brand} ✳</b> <small>SHOP BOOKS / DEMO</small></header><nav>${Object.keys(routes).map(x=>a(x)).join('')}</nav>`}
function page(r){
 let due=800-20*refund-24*fee
 if(r==='home')return `<h1>June deposits</h1><div class="total">Bank statement <b>$1,536</b> <span>${cleared?'All matched':'1 exception'}</span></div>
 <table><thead><tr><th>Batch</th><th>Register</th><th>Bank</th><th>Gap</th></tr></thead><tbody><tr><th>Thu 12</th><td>$460</td><td>$460</td><td>—</td></tr><tr><th>Fri 13</th><td>$320</td><td>$320</td><td>—</td></tr><tr class="hot"><th>${a('payout','Sat 14')}</th><td>$${due}</td><td>$756</td><td>$${due-756}</td></tr></tbody></table><section><h2>Close notes</h2><p>The shop recorded forty Saturday receipts. The bank combined the payout after adjustments. Match the batch against the return slip and processor record.</p>${a('payout','Inspect Saturday')}</section>`
 if(r==='payout')return `<small>REGISTER 14 / COUNTER</small><h1>Saturday payouts</h1><article>Gross sales <b>$800</b><hr>${b('refund','Apply return slip · −$20',refund)} ${b('fee','Apply processor fee · −$24',fee)}<hr>Expected deposit <b>$${due}</b><br>Bank statement <b>$756</b><h2>Unmatched · $${due-756}</h2>${b('match','Match batch')}</article>`
 if(r==='exceptions')return `<h1>Exception register</h1><section><h2>${cleared?'Resolved · $44':'Open · Saturday'}</h2><p>${cleared?'Return slip RS14 and fee note PF14 explain the full difference. The register now matches the $756 deposit.':'Check both source records and match the adjusted payout before closing.'}</p>${a('payout','Check source records')}</section>${a('close','Prepare checklist','cta')}`
 return `<h1>Shop close</h1><article><h2>${cleared?'Ready to archive':'Awaiting match'}</h2><p>Statement total $1,536 · three batches</p><ol><li>Keep the two matched weekday slips.</li><li>Saturday · ${cleared?'archive RS14 and PF14':'resolve outstanding match'}.</li><li>Save a copy of the deposit register.</li></ol>${cleared?b('export','Download checklist'):a('payout')}</article>`
}
function connect(){on('refund',()=>{refund=!refund;cleared=false;draw('refund')});on('fee',()=>{fee=!fee;cleared=false;draw('fee')});on('match',()=>{if(!fee||!refund)return warn('Unmatched balance. Apply both source adjustments.');cleared=true;go('exceptions')});on('export',()=>download(Array.from($('article').querySelectorAll('h2,p,li'),e=>e.textContent).join('\n')))}

window.addEventListener('hashchange',()=>draw())
on('reset',()=>{history.replaceState(null,'','#home');location.reload()})
draw()
