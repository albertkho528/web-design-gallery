(()=>{
const n=Number(document.body.dataset.page)
if(!n)return
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
const {i,articles:a,names,urls,title}=JSON.parse($('#model').textContent)
const key='kho-demo-'+i
let s={}
try{s=JSON.parse(sessionStorage.getItem(key))||{}}catch{}
// File browsers may isolate sessionStorage for each physical page.
// Transfer only this demo's numeric and boolean choices on local navigation.
const fileMode=location.protocol==='file:'
if(fileMode){
 const raw=new URLSearchParams(location.search).get('choices')
 if(raw)try{
  const draft=JSON.parse(raw)
  s={}
  for(const [k,v] of Object.entries(draft)){
   if(/^[123](-[0123])?$/.test(k)&&(typeof v==='boolean'||(Number.isInteger(v)&&v>=0&&v<=100)))s[k]=v
   if(k==='extras'&&Array.isArray(v))s.extras=v.filter(i=>[0,1,2].includes(i))
  }
 }catch{}
}
const localPath=url=>fileMode?url+'?choices='+encodeURIComponent(JSON.stringify(s)):url
if(fileMode)document.addEventListener('click',event=>{
 const a=event.target.closest('a[href]')
 if(!a||!/^[-a-z0-9]+\.html$/.test(a.getAttribute('href')))return
 event.preventDefault()
 location.assign(localPath(a.getAttribute('href')))
})
function save(){try{sessionStorage.setItem(key,JSON.stringify(s))}catch{}}
const feedback=text=>$('#feedback').textContent=text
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
 result.innerHTML=a.map((x,k)=>entry(k+1,x[4].split('~')[s[k+1]]||'Choose a question at this stop.')).join('')
 const ready=Object.keys(s).length===3
 $('#export').hidden=!ready
 feedback(ready?'Your walk is complete. Revisit any stop to choose a different question.':'Visit all three stops to complete the journal.')
}else{
 const inputs=all('input')
 if(s[n]!=null)inputs[s[n]].checked=true
 $('form').onsubmit=e=>{e.preventDefault();s[n]=inputs.findIndex(el=>el.checked);next()}
}
})()
