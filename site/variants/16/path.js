(()=>{
const n=Number(document.body.dataset.page)
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
const {i,articles:a,names,urls,title}=JSON.parse($('#model').textContent)
const key='kho-demo-'+i
let s={}
try{s=JSON.parse(sessionStorage.getItem(key))||{}}catch{}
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
function compatibleDraft(obj){
 if(!obj||typeof obj!=='object'||Array.isArray(obj))return false
 if(i===19&&Object.values(obj).filter(Boolean).length>2)return false
 return Object.entries(obj).every(([k,v])=>/^[123]$/.test(k)&&
 (i===16?Number.isInteger(v)&&v>=0&&(k==='2'?[0,45,90].includes(v):v<=(k==='1'?40:84)):typeof v==='boolean'))
}
if(!compatibleDraft(s)){s={};fallback=true;storageNotice()}
if(fileMode||fallback){
 const raw=new URLSearchParams(fileMode?location.search:location.hash.slice(1)).get('choices')
 if(raw)try{
  const src=JSON.parse(raw),tagged=src&&Object.hasOwn(src,'version')
  const draft=tagged?src.data:src
  if((tagged&&(src.version!==1||src.demo!==i))||!compatibleDraft(draft))throw Error()
  s=draft
 }catch{
  s={};storageNotice();document.getElementById('demoStorage').textContent='This link does not contain valid choices for this demo. Start again.'
 }
}
function safeChoices(){
 return 'choices='+encodeURIComponent(JSON.stringify({version:1,demo:i,data:s}))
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
 if(!fallback)try{sessionStorage.setItem(key,JSON.stringify(s));return}catch{fallback=!fileMode}
 if(fallback){
  storageNotice()
  try{history.replaceState(history.state,'','#'+safeChoices())}catch{}
 }
}
const feedback=text=>$('#feedback').textContent=text
if(!n)return
const next=()=>{save();location.assign(localPath(urls[n+1]))}
const result=$('#result')
const entry=(k,content)=>'<div class="record"><h2>'+a[k-1][0]+'</h2><p>'+content+'</p><a href="'+urls[k]+'">Revisit '+names[k]+' ↗</a></div>'
if(n===4)$('#reset').onclick=()=>{s={};save();location.assign(localPath(urls[1]))}
if($('#export'))$('#export').onclick=()=>{
 const l=document.createElement('a')
 l.href=URL.createObjectURL(new Blob([title+'\n\n'+all('.record').map(e=>e.querySelector('h2').textContent+'\n'+e.querySelector('p').textContent).join('\n\n')],{type:'text/plain'}))
 l.download=title+'.txt';l.click();setTimeout(()=>URL.revokeObjectURL(l.href),1000)
 feedback('Text file prepared. Nothing sent.')
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
function numbers(reserve,invoice,limit){
 const gap=Math.max(0,84-invoice-reserve)
 const loan=Math.min(limit,gap),late=gap-loan
 const end=reserve+90-84-(loan?2:0)
 return {gap,loan,late,end}
}
const reserve=s[1]??12,invoice=s[2]??0,limit=s[3]??30
if(n===4){
 const completed=[1,2,3].every(k=>s[k]!=null)
 const {gap,loan,late,end}=numbers(reserve,invoice,limit)
 if(completed){
 result.innerHTML='<h2>'+(late?'Payment missed':'Paid in full')+'</h2>'+entry(1,'Reserve of '+reserve+' tokens. First obligation of 84 tokens.')+entry(2,invoice+' collected before maturity. Funding gap of '+gap+'.')+entry(3,'Drew '+loan+' of '+limit+' available. '+(late?late+' still unpaid at the first deadline. Play stops here.':'After collecting the remaining '+(90-invoice)+' and settling the second debt of '+(loan+(loan?2:0))+', the yard holds '+end+'.'))
 feedback('Compare an on-time invoice. With the same reserve and no new debt the yard would finish with '+(reserve+6)+' tokens.')
 }else result.innerHTML=[1,2,3].map(k=>entry(k,s[k]==null?'Complete this decision.':'Confirmed · '+s[k]+' tokens')).join('')
}else{
 const slider=$('#amount'),choices=all('input[type=radio]')
 if(slider)slider.value=s[n]??slider.value
 else choices.forEach((el,k)=>el.checked=s[n]===[90,45,0][k])
 function update(){
 let value=slider?+slider.value:[90,45,0][choices.findIndex(el=>el.checked)]
 if(value==null){feedback('Select the payment timing.');return}
 const sum=n===1?value:reserve+(n===2?value:invoice)
 const {gap,loan,late}=numbers(reserve,invoice,value)
 $('.balance div').style.width=Math.min(100,(sum+(n===3?loan:0))/84*100)+'%'
 feedback(n===1?value+' reserved. Another '+(84-value)+' needed by maturity.':n===2?sum+' available. Gap of '+Math.max(0,84-sum)+' tokens.':'Limit '+value+' · Draw '+loan+' · Still due '+late+'. New obligation '+(loan+(loan?2:0))+'.')
 return value
 }
 $('form').oninput=update;update()
 $('form').onsubmit=e=>{e.preventDefault();s[n]=update();next()}
}
})()
