(()=>{
const page=+document.body.dataset.page,main=document.querySelector('main'),get=id=>document.getElementById(id)
if(page>=3&&/^#(?:classic$|[0-9.,]+$)/.test(location.hash)){
 document.body.className='inside p'+page;document.querySelector('link[href="journey.css"]').remove();document.title='Original worksheet · Quiet identity';document.body.innerHTML=get('classic').innerHTML;const script=document.createElement('script');script.src='flow.js';document.body.append(script);return
}
const paths=['index.html','web-work.html','finance.html','conversation.html','draft.html'],labels=['Index','Web cases','Finance cases','Credit check','Record'],legacy=[
  "How does the enquiry keep a specific item in view?",
  "How should the same product read in three languages?",
  "Where does the page design depend on the CMS?",
  "How would you review a new page title?",
  "Why use the historical mean as a baseline?",
  "How does the volatility result differ?",
  "How would you introduce the risk of refinancing?",
  "Which assumption changes the loss most directly?"
],
cases=[
 ['Waterstop','Product inquiry','A catalog rehearsal follows a sample fitting from the language switcher to a draft inquiry. Who owned the handoff?',['Lay out the product tile','Connect the inquiry button'],['Layout desk','Integration desk','Language desk'],[
 ['UI 14','Layout desk','Initialed the drawing for the tile, including the stock code and inquiry position.'],
 ['QA 05','Language desk','Reviewed the French button label. No layout or code was assigned in this pass.'],
 ['JS 09','Integration desk','Bound the inquiry button to the selected fitting and checked the code in a local draft.']],[0,2]],
 ['INTI Kepri','Editorial system','An issue proof and its publishing tool have different authors. A sign-off is not a build credit.',['Build the issue header','Configure the publishing schema'],['Publishing desk','Interface desk','Copy desk'],[
 ['CMS 06','Publishing desk','Created the publishing schema and mapped the required title and byline fields.'],
 ['ED 18','Copy desk','Approved the headline. The issue header already existed at this point.'],
 ['UI 11','Interface desk','Implemented the responsive issue header and the two-line title treatment.']],[2,0]],
 ['Bitcoin research','Research exercise','A simulated return worksheet separates the person specifying the benchmark from the person checking a risk calculation. No financial results are asserted.',['Define the reference forecast','Validate the risk column'],['Calculations desk','Methods desk','Review desk'],[
 ['QA 08','Review desk','Compared each risk entry with an independent check. Signed the validation sheet.'],
 ['M 17','Methods desk','Specified the expanding historical mean as the reference forecast in the study plan.'],
 ['C 04','Calculations desk','Generated a sample price series. No validation task appears in this entry.']],[1,0]],
 ['Market Lab','Learning prototype','A mock lending lesson separates writing a scenario from implementing its payoff display.',['Write the shipyard scenario','Program the recovery control'],['Story desk','Illustration desk','Simulation desk'],[
 ['A 12','Illustration desk','Supplied a crane silhouette for the lesson cover. The scenario was already written.'],
 ['D 03','Simulation desk','Connected the recovery control to the payoff display and checked both endpoints.'],
 ['S 02','Story desk','Drafted the narrative of a shipyard waiting for a replacement loan.']],[2,1]]
]
const initial=new URLSearchParams(location.hash.startsWith('#!')?location.hash.slice(2):''),defaults={topic:'0',order:'',end:'0',q0:'0',q1:'0',q2:'0',q3:'0',c0:'0000',c1:'0000',c2:'0000',c3:'0000',opened:'0000'}
let state={...defaults},invalid=false
for(const [k,v] of initial){
 let re=k==='order'?/^(?!.*(.).*\1)[0-3]{0,4}$/:k==='topic'?/^[0-3]$/:k==='end'?/^[0-2]$/:k==='opened'?/^[01]{4}$/:k.startsWith('c')?/^[0-3]{4}$/:/^[01]$/
 if(Object.hasOwn(defaults,k)&&re.test(v)&&initial.getAll(k).length===1)state[k]=v;else invalid=true
}
const normalize=()=>{if(page===1&&+state.topic>1)state.topic='0';if(page===2&&+state.topic<2)state.topic='2'}
const hash=()=> '#!'+new URLSearchParams(state),seq=(a,f)=>a.map(f).join(''),link=(i,t=labels[i],cl='')=>`<a class="${cl}" href="${paths[i]+hash()}" data-route="${i}">${t}</a>`
function sync(){
 try{history.replaceState(history.state,'',hash())}catch{invalid=true}
 document.querySelectorAll('[data-route]').forEach(a=>{a.href=paths[a.dataset.route]+hash();if(+a.dataset.route===page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
}
function mark(i){return `<svg viewBox="0 0 320 260" aria-hidden="true"><rect width="320" height="260" fill="#dffe72"/><g fill="none" stroke="#252322" stroke-width="19">${seq([0,1,2,3],(_,j)=>`<path transform="translate(${25+j*35} ${210-j*12})" d="${['M0 0V-86A48 48 0 0 1 96-86V0','M0 0h100v-130H0Z','M0 0l30-94 28 42 42-91','M0 0q93-10 100-135'][i]}"/>`)}</g><text x="265" y="235" font-size="25" font-family="monospace">0${i+1}</text></svg>`}
function credit(i,j){
 const c=cases[i],v=state['c'+i],who=+v[j*2]-1,src=+v[j*2+1]-1,doc=c[5][src],name=c[4][who]
 let reason=who<0?'Assign a contributor.':src<0?'Choose source evidence.':doc[1]!==name?'Unsupported credit. The source is signed by '+doc[1]+'.':c[6][j]!==src?'Unsupported credit. This source documents another activity.':'Verified'
 return {reason,name,doc,ok:reason==='Verified',work:c[3][j]}
}
function select(j,k,t,a,v){return `<label>${t}<select id="cell${2*j+k}" data-cell="${2*j+k}">${seq(['Choose…',...a],(x,h)=>`<option value="${h}" ${h===v?'selected':''}>${x}</option>`)}</select></label>`}
function assess(){
 let i=+state.topic
 for(let j of [0,1]){let result=credit(i,j);get('test'+j).className=result.ok?'yes':'no';get('test'+j).textContent=result.reason}
 get('msg').textContent=''
}
function register(i){return `<div class="register">${seq(cases,(c,j)=>`<button id="case${j}" data-case="${j}" aria-pressed="${j===i}"><small>0${j+1} / ${j<2?'WEB':'FIN'}</small> <strong>${c[0]}</strong><span>${j===i?'●':'→'}</span></button>`)}</div>`}
function view(){
 const i=+state.topic,c=cases[i],kind=i<2?1:2,v=state['c'+i],started=state.opened[i]==='1',checked=[credit(i,0),credit(i,1)],complete=started&&checked.every(x=>x.ok)
 const sources=`<div class="sources">${seq(c[5],([id,name,n])=>`<article><small>${id} / SOURCE</small><p>${n}</p><strong>Signed · ${name}</strong></article>`)}</div>`
 if(!page)return `<div class="index"><div><small>QI / Independent study</small><h1>Who did<br>the work?</h1><p>Follow one case from the original notes to an evidence-backed credit. Choose a file to open its three sources.</p></div><div>${register(i)}<p>Only the selected case appears in your record.</p></div></div><section class="ribbon">${mark(i)}<div><small>Active file / 0${i+1}</small><h2>${c[0]}</h2><p>${c[2]}</p>${link(kind,'Read the sources →','solid')}</div></section><section class="method"><h2>How to read a credit</h2><p>A signature identifies the desk. The note identifies the work. Check both before assigning credit. These fictional exercises make no claims about real project contributors.</p></section>`
 if(page<3)return `<div class="dossier"><aside><p><strong>Case index</strong></p>${register(i)}</aside><article class="active" data-case-id="${i}"><small>Case 0${i+1} / ${c[1]}</small><h1>${c[0]}</h1><p>${c[2]}</p><h2>Source slips</h2>${sources}<button class="solid" id="take" data-val="${i}">${started?'Resume':'Check'} ${c[0]} credits →</button></article></div>`
 if(!started)return `<section class="empty"><small>File 0${i+1} / ${c[0]}</small><h1>${page===3?'No credits assigned':'No verified record'}</h1><p>Start with the source slips for one case. Match each activity to its contributor and evidence.</p>${link(kind,'Open '+c[0],'solid')} ${link(0,'Change file')}</section>`
 if(page===3)return `<section class="check"><small>Single case / ${c[0]}</small><h1>Verify the credits</h1><p>Choose the desk responsible for each activity and the signed source that shows its work.</p>${seq(checked,(x,j)=>`<fieldset><legend>${j+1} / ${x.work}</legend>${select(j,0,'Contributor',c[4],+v[j*2])}${select(j,1,'Source',c[5].map(x=>x[0]),+v[j*2+1])}<output id="test${j}" role="status"></output></fieldset>`)}<div class="actions"><button id="check" class="solid">Check and open record →</button>${link(kind,'Return to case')}</div><h2>Evidence / ${c[0]}</h2>${sources}</section>`
 if(!complete)return `<section class="empty"><small>${c[0]}</small><h1>Record withheld</h1><p>${checked.filter(x=>!x.ok).length} of 2 activities still need support.</p>${link(3,'Resolve credits','solid')}</section>`
 return `<article class="record"><small>Responsibility record · fictional exercise</small><h1>${c[0]}</h1>${seq(checked,x=>`<section><h2>${x.work}</h2><strong>${x.name}</strong><p>${x.doc[0]} — ${x.doc[2]}</p></section>`)}<p>Two credits checked against the fictional source file. No other credit inferred.</p></article><div class="actions"><button id="export" class="solid">Export record (.txt)</button>${link(3,'Edit assignments')}</div>`
}
function render(){
 normalize();document.querySelector('nav').innerHTML=seq(labels,(t,i)=>link(i,t))
 let saved=state.order?`<details class="saved"><summary>Previously saved questions (${state.order.length})</summary>${seq([...state.order],v=>'<p>'+cases[+v][0]+' · '+legacy[2*v+(+state['q'+v])]+'</p>')}<p>${['','What would you revisit first?','How would you test this with a reader?'][state.end]}</p><button id="old">Download previous outline</button></details>`:''
 main.innerHTML='<div id="msg" role="alert"></div>'+view()+saved
 if(get('cell0'))assess()
 if(invalid)get('msg').textContent='Invalid saved fields ignored. Check the current choices.'
 sync()
}
function download(name,body){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:'text/plain'}));a.download=name+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
main.onchange=e=>{if(!e.target.hasAttribute('data-cell'))return;let id='c'+state.topic,a=[...state[id]];a[+e.target.dataset.cell]=e.target.value;state[id]=a.join('');sync();assess()}
document.onclick=e=>{
 let b=e.target.closest('button');if(!b)return;let i=+state.topic
 if(b.dataset.case!==undefined){let j=+b.dataset.case;state.topic=String(j);let p=j<2?1:2;if(page===p){render();get('case'+j).focus()}else location.href=paths[p]+hash()}
 if(b.id==='take'){let arr=[...state.opened];arr[i]='1';state.opened=arr.join('');sync();location.href=paths[3]+hash()}
 if(b.id==='check'){let j=[0,1].find(j=>!credit(i,j).ok);if(j===undefined)location.href=paths[4]+hash();else{get('msg').textContent='Activity '+(j+1)+' · '+credit(i,j).reason;get('cell'+(2*j+(state['c'+i][2*j]==='0'?0:1))).focus()}}
 if(b.id==='export'&&get('workspace').querySelector('.record'))download('responsibility-'+(i+1),document.querySelector('.record').innerText)
 if(b.id==='old')download('previous-outline',document.querySelector('.saved').innerText.split('Download previous')[0])
 if(b.id==='reset'){state={...defaults};invalid=false;render();main.focus();get('msg').textContent='Reset complete. Previous history and downloads stay separate.'}
}
window.addEventListener('hashchange',()=>location.reload())
render()
})()
