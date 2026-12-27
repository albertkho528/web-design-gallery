'use strict';
const site={"title": "Hue School", "id": 95, "paths": ["home", "studio", "knowledge-check", "progress"], "labels": ["Lessons", "Studio", "Knowledge check", "Progress"]};
const props=['Hue','Value','Saturation'],data=[
 [32,210,'°',359,'Rotate from orange towards blue.','Which coordinate turns around the colour wheel?',['Lightness','Hue','Saturation'],1,'Hue is the angle around the wheel. Here saturation and lightness stayed fixed.'],
 [24,68,'%',100,'Lift the lightness of this violet.','Which setting makes this sample lighter at fixed hue and saturation?',['Increase lightness','Increase saturation','Decrease lightness'],0,'The last HSL percentage sets lightness. Here we use it to explore light and dark.'],
 [18,84,'%',100,'Intensify the red without changing lightness.','Which change moves a colour away from grey?',['Lower saturation','Rotate hue','Increase saturation'],2,'Saturation is the middle HSL percentage. Reducing it to zero gives grey.']
];
const initial={i:0,records:data.map(d=>({value:d[0],attempts:[]}))};
function hsl(i,v){return [v+'deg 72% 52%','263deg 58% '+v+'%','8deg '+v+'% 55%'][i]}
function cards(i,f,d){return `<div class="samples">${[d[1],f.value].map((v,k)=>`<section><small>${k?'Your mix':'Reference'}</small><div class="swatch" style="background:hsl(${hsl(i,v)})"></div><b>${hsl(i,v)}</b></section>`).join('')}</div>`}
function render(r){
 let i=s.i,f=s.records[i],d=data[i],name=['Hue angle','Lightness','Saturation'][i],unit=d[2],last=f.attempts.at(-1);
 if(r===0)return `<div class="line"><h1>Match the sample</h1><div class="tools">${tabs(props,i,'topic')}</div></div><p>${d[4]} Set ${name.toLowerCase()} to <strong>${d[1]}${unit}</strong>.</p>${cards(i,f,d)}<div class="line spaced"><p>HSL readout · angle / saturation / lightness</p>${link('studio','Tune '+name.toLowerCase())}</div>`;
 if(r===1)return `<small>${props[i]} / Calibration</small><h1>${name} studio</h1>${cards(i,f,d)}<div class="instrument"><label for="dial">${name} · target ${d[1]}${unit}</label><input aria-describedby="read" id="dial" type="range" min="0" max="${d[3]}" value="${f.value}"><output id="read">${reading()}</output><div class="tools spaced">${button('test','Compare and continue','class="primary"')}${button('retry','Restore starting mix')}</div>${hint}</div>`;
 if(r===2)return `<small>${props[i]} / Knowledge check</small><h1>${d[5]}</h1>${f.value!==d[1]?`<p>Match the target ${d[1]}${unit} first. Current value · ${f.value}${unit}.</p>${link('studio','Continue matching')}`:`<p>Matched · ${hsl(i,f.value)}</p><div class="answers">${d[6].map((v,j)=>button('answer'+j,v)).join('')}</div>`}`;
 return `<h1>Lab notebook</h1><p>${s.records.filter(x=>x.attempts.some(a=>a.ok)).length} of 3 topics mastered. Each attempt records the submitted mix.</p>${s.records.map((x,j)=>`<section class="result"><div><h2>${props[j]}</h2><small>${x.attempts.some(a=>a.ok)?'Mastered':'In practice'}</small></div><div>${x.attempts.slice().reverse().map(y=>`<p><b>${y.ok?'Correct':'Try again'} · ${y.v}${data[j][2]}</b> / ${y.answer}<br>${data[j][8]}</p>`).join('')||'No attempts yet.'}</div>${button('again'+j,'Practise '+props[j])}</section>`).join('')}${link('home','Choose challenge')}`
}
function reading(){let i=s.i,v=s.records[i].value,d=data[i];return v+d[2]+' · '+(v===d[1]?'Exact match':(v<d[1]?'Increase by ':'Decrease by ')+Math.abs(v-d[1])+d[2])}
function edit(el){let v=+el.value;s.records[s.i].value=v;q('#read').textContent=reading();q('#err').textContent='';el.removeAttribute('aria-invalid');el.setAttribute('aria-describedby','read');q('.samples section:last-child b').textContent=hsl(s.i,v);q('.samples section:last-child .swatch').style.background='hsl('+hsl(s.i,v)+')'}
function act(a,k){
 let f=s.records[s.i],d=data[s.i];
 if(a==='topic'){s.i=k;paint('[data-act=topic'+k+']')}
 if(a==='retry'){f.value=d[0];paint('#dial')}
 if(a==='test'){if(f.value!==d[1]){f.attempts.push({v:f.value,answer:reading(),ok:false});return fail('Not matched. '+reading(),'#dial')}go('knowledge-check')}
 if(a==='answer'){f.attempts.push({v:f.value,answer:d[6][k],ok:k===d[7]});go('progress')}
 if(a==='again'){s.i=k;go('studio')}
}
'use strict';
const q=s=>document.querySelector(s),qa=s=>Array.from(document.querySelectorAll(s)),esc=v=>String(v).replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';');
const key='study.v3.'+site.id;
let s=structuredClone(initial),local=true,page;
let unreadable=false;
function validDraft(v){
 const index=(i,items)=>Number.isInteger(i)&&i>=0&&i<items.length
 return index(v.i,data)&&v.records.every((f,j)=>Number.isInteger(f.value)&&f.value>=0&&f.value<=data[j][3]&&f.attempts.every(t=>t&&typeof t.answer==='string'&&typeof t.ok==='boolean'&&Number.isInteger(t.v)&&t.v>=0&&t.v<=data[j][3]))
}
function compatible(record,shape){
 if(Array.isArray(shape))return Array.isArray(record)&&(!shape.length||(((typeof shape[0]==='string')||record.length===shape.length)&&shape.every((v,i)=>compatible(record[i],v))));
 if(typeof shape==='object')return record!==null&&typeof record==='object'&&Object.entries(shape).every(([k,v])=>compatible(record[k],v));
 return typeof record===typeof shape;
}
try{
 const raw=sessionStorage.getItem(key);
 if(raw!==null){
  try{const record=JSON.parse(raw);if(!compatible(record,initial)||!validDraft(record))throw Error();s=record}
  catch{unreadable=true}
 }
}catch{local=false}
function keep(){if(unreadable){q('#storage').textContent='Saved demo cannot be read. Memory only until you reset this demo.';return}try{sessionStorage.setItem(key,JSON.stringify(s));local=true}catch{local=false}q('#storage').textContent=local?'Changes stay in this tab.':'Memory only. Reload clears changes.'}
const button=(id,label,attrs='')=>`<button data-act="${id}" ${attrs}>${label}</button>`;
const opt=(values,i)=>values.map((v,j)=>`<option value="${j}" ${i===j?'selected':''}>${v}</option>`).join('');
const tabs=(arr,current,key)=>arr.map((v,i)=>button(key+i,v,'aria-pressed="'+(current===i)+'"')).join('');
const link=(r,t)=>`<a class="cta" href="#${r}">${t} →</a>`;
const hint='<p id="err" role="alert"></p>';
function fail(msg,id){q('#err').textContent=msg;let a=q(id);a.setAttribute('aria-invalid','true');a.setAttribute('aria-describedby','read err');a.focus()}
function paint(focus){q('main').innerHTML=render(page);keep();if(focus){const t=q(focus)||q('h1');t.tabIndex=t.tagName==='H1'?-1:t.tabIndex;t.focus()}}
function load(){
 page=site.paths.indexOf(location.hash.slice(1));if(page<0)page=0;
 qa('nav a').forEach((a,i)=>i===page?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 paint();document.title=site.labels[page]+' · '+site.title;
 q('h1').tabIndex=-1;q('h1').focus({preventScroll:true});scrollTo(0,0)
}
function go(id){keep();if(location.hash==='#'+id)load();else location.hash=id}
history.scrollRestoration='manual';
window.addEventListener('hashchange',load);
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-act]');if(!b)return;
 let id=b.dataset.act,k=Number(id.replace(/\D/g,'')),a=id.replace(/\d/g,'');
 if(id==='reset'){q('dialog').showModal();return}
 if(id==='clear'){unreadable=false;s=structuredClone(initial);q('dialog').close();go('home');return}
 if(id==='cancel'){q('dialog').close();return}
 act(a,k,b);keep()
});
document.addEventListener('input',e=>{if(e.target.matches('select'))return;if(typeof edit==='function')edit(e.target);keep()});
document.addEventListener('change',e=>{if(e.target.matches('select')){edit(e.target);keep()}});
load();
