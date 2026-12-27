const CONFIG={
  "id": 7,
  "fields": [
    [
      "Question",
      [
        "Was the return model better?|Check the team’s held-out return comparison.",
        "How much does the shipyard pay?|Use the fictional 70% recovery case.",
        "Who built the CMS?|Check the division of work for INTI Kepri."
      ]
    ],
    [
      "Proposed source",
      [
        "Historical mean comparison|Test window 2024–2025. The return model fell short.",
        "Settlement calculation|70% of $10,000 equals $7,000.",
        "Project credit|Vincent Yongky Pratama built the infrastructure and CMS."
      ]
    ]
  ],
  "end": "check.log|Change one selection to test a different pairing. The saved log includes your question, evidence and result.",
  "paths": [
    "index.html",
    "research-md.html",
    "build-md.html",
    "run-check.html",
    "log.html"
  ]
};
(()=>{
document.querySelectorAll('a[href^="#"]').forEach(link=>link.onclick=e=>{e.preventDefault();const el=document.querySelector(link.hash);el.tabIndex=-1;el.focus();el.scrollIntoView()});
const {id,fields,end,paths}=CONFIG, form=document.getElementById('setup'),result=document.getElementById('result');
const read=()=>location.hash.slice(1).split(',').map((v,i)=>{
 const f=fields[i]?.[1],n=Number(v);
 if(!f||!/^\d{1,6}(\.\d{1,2})?$/.test(v))return null;
 if(typeof f[0]==='string')return Number.isInteger(n)&&f[n]?n:null;
 return n>=f[0]&&n<=f[1]&&Math.abs(n/f[2]-Math.round(n/f[2]))<1e-6?n:null;
});
function render(){
 const values=read(),valid=values.length===fields.length&&!values.includes(null);
 if(form){
 if(valid)values.forEach((v,i)=>form.elements['q'+i].value=String(v));
 form.onsubmit=e=>{
 e.preventDefault();
 const data=new FormData(form);
 const saved='#'+fields.map((_,i)=>Number(data.get('q'+i))).join(',');
 try{history.replaceState(history.state,'',saved)}catch{
 let notice=document.getElementById('warning');
 if(!notice){notice=document.createElement('p');notice.id='warning';notice.role='alert';form.append(notice)}
 notice.textContent='Address could not be saved. Your answers remain on this page.';return}
 location.href=paths[4]+saved;
 };
 return;
 }
 if(!result)return;
 const edit=document.getElementById('edit'),save=document.getElementById('save');
 edit.href=paths[3]+(valid?location.hash:'');save.hidden=!valid;
 result.replaceChildren();
 if(!valid){result.textContent='No completed choices here yet. Open the worksheet to get started.';edit.textContent='Open worksheet →';return}
 edit.textContent='← Edit choices';
 const [a,b,c]=values;
 const cash=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD'});
 function row(title,body,percent,link){
 const div=document.createElement('div'),h=document.createElement('h2'),p=document.createElement('p');
 div.className='chunk';h.className='sub';h.textContent=title;p.textContent=body;div.append(h,p);
 if(percent!=null){const bar=document.createElement('div');bar.className='meter';bar.innerHTML='<div></div>';bar.firstChild.style.width=percent+'%';div.append(bar)}
 if(link){const l=document.createElement('a');l.href=link;l.textContent='Read route notes →';div.append(l)}
 result.append(div);
 }
 function pick(i,v=values[i]){return fields[i][1][v].split('|')}
 if(id===2||id===8){
 const count=id===2?a:b,rate=id===2?b:a,total=count*10000,paid=count*9918.48,returned=count*rate*100,net=Math.round((returned-paid)*100)/100;
 row(cash(net)+' · '+(net<0?'loss':net>0?'gain':'break-even'),count+' × $9,918.48 paid. At '+rate+'% recovery, '+cash(returned)+' comes back on day 60.',rate);
 row('Shortfall of '+cash(total-returned),'The promise was '+cash(total)+'. Full repayment would have earned '+cash(total-paid)+'. Break-even recovery is 99.1848%.');
 if(id===8)row('Against the 70% case',cash(returned-count*7000)+' difference in cash received for the same position. '+(rate<70?'This case is harsher than the harbor stress example.':rate===70?'You matched the stress example.':'The extra cash reduces the shortfall versus the stress example.'));
 }else if(id===4){
 for(let j=0;j<=b;j++){const k=(a+j)%3,[name,body]=pick(0,k);row((j*2)+'–'+(j*2+2)+' min · '+name,body,null,paths[k===2?2:1])}
 }else if(id===5){
 const cost=a*b/10000;
 row(cash(cost)+' cost',cash(a)+' traded at '+b+' bp. That consumes '+(cost/100).toFixed(3)+'% of the hypothetical account.',100*b/200);
 row(cash(a*.0025)+' reference','At 25 bp on the same amount. Both bars use a 200 bp scale.',12.5);
 row(cash(Math.abs(cost-a*.0025))+' difference',b===25?'You matched the reference.':b>25?'The selected rate increases the charge.':'The selected rate leaves more of the gross result intact.');
 }else{
 if(id!==10)fields.forEach((f,i)=>{const [label,body]=pick(i);row(label,body)});
 const verdict=[0,1,2][a]===b;
row(verdict?'PASS · evidence matches':'REVIEW · try again',[
'The historical mean is the baseline for next-day returns. A volatility loss cannot answer this question.',
'Recovery is a scenario input. The fictional day-60 payment equals $10,000 times the assumed recovery fraction.',
'The CMS and infrastructure belong to Vincent Yongky Pratama’s scope. Albert handled the front end, design and SEO.'
][a]);
 }
 save.onclick=()=>{
 const url=URL.createObjectURL(new Blob([document.title+'\nLocal demo\n\n'+result.innerText+'\n\n'+end.split('|')[1]],{type:'text/plain'}));
 const l=document.createElement('a');l.href=url;l.download=paths[4].replace('.html','.txt');l.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
 };
}
render();addEventListener('hashchange',render);
})();
