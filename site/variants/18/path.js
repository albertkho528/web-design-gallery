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
if(n===4){
 const count=Object.values(s).filter(Boolean).length
 result.innerHTML=a.map((x,k)=>entry(k+1,s[k+1]?x[8].split('~')[+x[7]]:'Still to solve. Open this challenge to earn the note.')).join('')
 feedback(count+' of 3 solved'+(count===3?' · Notebook complete!':''))
}else{
 const x=a[n-1],inputs=all('input')
 if(s[n]){inputs[+x[7]].checked=true;feedback(x[8].split('~')[+x[7]])}
 $('form').onsubmit=e=>{
 e.preventDefault()
 const k=inputs.findIndex(el=>el.checked)
 feedback(x[8].split('~')[k])
 if(k===+x[7]){s[n]=true;save();$('.next').focus()}
 }
}
})()
