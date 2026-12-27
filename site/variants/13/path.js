(()=>{
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)]
const {id,names,steps,title,finish}=JSON.parse($('#model').textContent)
const key='portfolio-path-'+id
let values={}
try{values=JSON.parse(sessionStorage.getItem(key))||{}}catch{}
// File browsers may isolate sessionStorage for each physical page.
// Transfer only this demo's numeric and boolean choices on local navigation.
const fileMode=location.protocol==='file:'
let fallback=!fileMode&&location.hash.startsWith('#choices=')
function storageNotice(){
 if(document.getElementById('demoStorage'))return
 const info=document.createElement('p');info.id='demoStorage';info.setAttribute('role','status')
 info.textContent='Browser storage unavailable. This demo carries choices in the page address. Keep this tab open.'
 const main=document.querySelector('main')||document.body;main.prepend(info)
}
if(fallback)storageNotice()
if(fileMode||fallback){
 const raw=new URLSearchParams(fileMode?location.search:location.hash.slice(1)).get('choices')
 if(raw)try{
  const draft=JSON.parse(raw)
  values={}
  for(const [k,v] of Object.entries(draft)){
   if(/^[123](-[0123])?$/.test(k)&&(typeof v==='boolean'||(Number.isInteger(v)&&v>=0&&v<=100)))values[k]=v
   if(k==='extras'&&Array.isArray(v))values.extras=v.filter(i=>[0,1,2].includes(i))
   if(id===13&&k==='duration'&&/^\d+$/.test(String(v))&&Number(v)>=15&&Number(v)<=60&&Number(v)%5===0)values.duration=String(v)
   if(id===15&&k==='count'&&/^\d+$/.test(String(v))&&Number(v)>=1&&Number(v)<=100)values.count=String(v)
  }
 }catch{}
}
function safeChoices(){
 const draft={}
 for(const [k,v] of Object.entries(values)){
  if(/^[123](-[0123])?$/.test(k)&&(typeof v==='boolean'||(Number.isInteger(v)&&v>=0&&v<=100)))draft[k]=v
  if(k==='extras'&&Array.isArray(v))draft.extras=v.filter(i=>[0,1,2].includes(i))
   if(id===13&&k==='duration'&&/^\d+$/.test(String(v))&&Number(v)>=15&&Number(v)<=60&&Number(v)%5===0)draft.duration=String(v)
   if(id===15&&k==='count'&&/^\d+$/.test(String(v))&&Number(v)>=1&&Number(v)<=100)draft.count=String(v)
 }
 return 'choices='+encodeURIComponent(JSON.stringify(draft))
}
const localPath=url=>fileMode?url+'?'+safeChoices():fallback?url+'#'+safeChoices():url
document.addEventListener('click',event=>{
 if(!fileMode&&!fallback)return
 const inPage=event.target.closest('a[href^="#"]')
 if(fallback&&inPage){
  const target=document.getElementById(inPage.hash.slice(1))
  if(target){event.preventDefault();target.tabIndex=-1;target.focus();target.scrollIntoView()}
  return
 }
 const a=event.target.closest('a[href]')
 if(!a||!/^[-a-z0-9]+\.html$/.test(a.getAttribute('href')))return
 event.preventDefault()
 location.assign(localPath(a.getAttribute('href')))
})
function save(){
 if(!fallback)try{sessionStorage.setItem(key,JSON.stringify(values));return}catch{fallback=!fileMode}
 if(fallback){
  storageNotice()
  try{history.replaceState(history.state,'','#'+safeChoices())}catch{}
 }
}
const route=n=>names[n].toLowerCase().replaceAll(' ','-')+'.html'
const go=n=>{save();location.href=localPath(route(n))}
const page=Number(document.body.dataset.page||0)
if(!page){
 if(id===11){choose(values[1]??0);$('#fit .cta').onclick=()=>{values[1]=active;go(1)}}
 if(id===14){show(values[1]??0);all('.case button').forEach((b,i)=>b.onclick=()=>{values[1]=i;go(1)})}
 if(id===15){
 pick(values[1]??1)
 const checks=all('#extras input')
 checks.forEach((c,k)=>c.checked=!!values.extras?.includes(k));refresh()
 function sync(){values[1]=all('#plans button').indexOf(plan);values.extras=checks.flatMap((c,k)=>c.checked?[k]:[]);save()}
 $('#plans').addEventListener('click',sync);$('#extras').addEventListener('change',sync)
 $('aside .cta').onclick=()=>{sync();go(1)}
 }
 return
}
const set=(q,v)=>$(q).textContent=v
function proof(){
 if(id===11){
 const nodes=$('#nodes')
 nodes.replaceChildren()
 ;[['Catalog','Specification','Enquiry'],['Profile','Activity','Join'],['Scenario','Decision','Outcome']][values[1]??0].forEach((text,i)=>{
 const block=document.createElement('b');block.textContent=text;nodes.append(block)
 })
}
if(id===12){
 set('#sign',selected(1)||'Stall for rent')
 set('#motto',['See what came out of the oven','Bring the coat with the torn cuff','One chair left by the window'][values[1]]||'Choose a neighbor to open the shutters')
 set('#leave',[selected(2),selected(3)].filter(Boolean).join('  ✶  '))
 $('.sign').dataset.style=values[2]??0
}
if(id===13){
 const slider=$('#duration')
 function timing(){
 const n=+slider.value,a=Math.round((n-2)*.3),b=Math.round((n-2)*.4)
 set('#timing',n+' min · Mandate '+a+' / Evidence '+b+' / Exercise '+(n-a-b-2)+' / Corrections 2')
 }
 slider.value=values.duration||30;timing()
 slider.oninput=()=>{values.duration=slider.value;save();timing()}
}
if(id===15){
 const slider=$('#count')
 const n=values[2]??0
 slider.min=[1,6,31][n];slider.max=[5,30,100][n]
 function total(){
 const count=+slider.value,langs=values.extras?.includes(0)?2:1
 set('#total',count+' × '+langs+' language'+(langs===1?'':'s')+' = '+(count*langs)+' records to check. Illustrative inventory.')
 }
 slider.value=values.count||slider.min;total()
 slider.oninput=()=>{values.count=slider.value;save();total()}
}
const art=$('#proof')
 if(art){
 art.src='art'+(values[1]??0)+'.svg'
 art.style.aspectRatio=['2/1','1','3/4'][values[2]??0]
 art.style.objectFit='cover'
 set('#caption',steps[0][3].split('~')[values[1]??0])
 $('#caption').style.font=['900 2rem Arial','16px monospace','italic 2rem Georgia'][values[3]??0]
 }
 if(id===15){
 const extras=['Extra language — assign a reviewer for every translation.','Custom artwork — list the required sizes and crops.','Content editing — include a publishing test.']
 set('#package',(values.extras||[]).map(i=>extras[i]).join(' ')||'Base scope only. Change extras in the planner.')
 }
}
const selected=n=>steps[n-1][3].split('~')[values[n]]
const note=n=>steps[n-1][4].split('~')[values[n]]
if(page<4){
 const fields=all('input[type=radio]')
 function render(){
 fields.forEach((field,i)=>field.checked=values[page]===i)
 set('#response',note(page)||'Choose an option to see the effect.')
 proof()
 }
 fields.forEach((field,i)=>field.onchange=()=>{values[page]=i;save();render()})
 $('form').onsubmit=e=>{e.preventDefault();go(page+1)}
 render()
}else{
 proof()
 let ready=true,lines=[title+' / '+names[4],'Local demo','']
 steps.forEach((step,i)=>{
 const n=i+1,answer=selected(n)
 if(!answer)ready=false
 set('#answer'+n,answer||'Choice needed')
 set('#note'+n,note(n)||'Open this section to complete your selection.')
 lines.push(step[2],answer,note(n),'')
 })
 if(id===15)lines.push($('#package').textContent)
 lines.push(finish)
 $('#download').hidden=!ready
 set('#progress',ready?'Complete · Ready to keep':steps.filter((_,i)=>selected(i+1)).length+' of 3 complete · Finish all sections to export')
 $('#download').onclick=()=>{
 const summary=document.querySelector('#timing,#total,#nodes,#motto')?.innerText||'';const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([[...lines,summary].join('\n')],{type:'text/plain'}))
 link.download=title+'.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1500)
 set('#progress','Text file prepared · Nothing sent')
 }
 $('#clear').onclick=()=>{values={};go(1)}
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
})()
