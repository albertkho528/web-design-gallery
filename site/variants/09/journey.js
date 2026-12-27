(()=>{
const page=+document.body.dataset.page;
const {nameOf,names,paths,icons}={"nameOf": "Pocket Index", "names": ["All work", "Finance shelf", "Web shelf", "Queue", "Print cards"], "paths": ["index.html", "finance-shelf.html", "web-shelf.html", "pick-a-project.html", "review.html"], "icons": ["<svg aria-hidden=\"true\" viewBox=\"0 0 300 250\"><ellipse cx=\"150\" cy=\"183\" rx=\"102\" ry=\"53\" fill=\"#f8edbb\" stroke=\"#21190f\" stroke-width=\"4\"/><ellipse cx=\"150\" cy=\"169\" rx=\"102\" ry=\"53\" fill=\"#f8edbb\" stroke=\"#21190f\" stroke-width=\"4\"/><ellipse cx=\"150\" cy=\"155\" rx=\"102\" ry=\"53\" fill=\"#f8edbb\" stroke=\"#21190f\" stroke-width=\"4\"/><ellipse cx=\"150\" cy=\"141\" rx=\"102\" ry=\"53\" fill=\"#f8edbb\" stroke=\"#21190f\" stroke-width=\"4\"/><ellipse cx=\"150\" cy=\"127\" rx=\"102\" ry=\"53\" fill=\"#f8edbb\" stroke=\"#21190f\" stroke-width=\"4\"/><ellipse cx=\"150\" cy=\"113\" rx=\"102\" ry=\"53\" fill=\"#f8edbb\" stroke=\"#21190f\" stroke-width=\"4\"/><ellipse cx=\"150\" cy=\"99\" rx=\"102\" ry=\"53\" fill=\"#f8edbb\" stroke=\"#21190f\" stroke-width=\"4\"/><ellipse cx=\"150\" cy=\"85\" rx=\"102\" ry=\"53\" fill=\"#f8edbb\" stroke=\"#21190f\" stroke-width=\"4\"/><ellipse cx=\"150\" cy=\"71\" rx=\"102\" ry=\"53\" fill=\"#f8edbb\" stroke=\"#21190f\" stroke-width=\"4\"/><ellipse cx=\"150\" cy=\"57\" rx=\"102\" ry=\"53\" fill=\"#f8edbb\" stroke=\"#21190f\" stroke-width=\"4\"/><text x=\"150\" y=\"88\" text-anchor=\"middle\" font-size=\"74\" font-weight=\"bold\">₿</text></svg>", "<svg aria-hidden=\"true\" viewBox=\"0 0 600 300\"><rect width=\"600\" height=\"300\" fill=\"#d5efff\"/><circle cx=\"460\" cy=\"101\" r=\"62\" fill=\"#ffbc55\"/>\n<path d=\"M0 170L80 110 190 178 300 105 480 183 600 142V230H0\" fill=\"#a0cceb\"/>\n<path fill=\"#6494ba\" d=\"M0 205V133H65V205H108V164H180V205H450V160L493 133 544 161V93H567V204H600V233H0\"/>\n<path stroke=\"#194071\" stroke-width=\"7\" fill=\"none\" d=\"M72 221L119 38 164 220M93 117H142M42 57H321L119 30 42 57M274 57V125\"/><rect x=\"237\" y=\"118\" width=\"75\" height=\"32\" fill=\"#ed7143\"/>\n<path fill=\"#fff\" d=\"M126 210V140H197V210\"/><path stroke=\"#123574\" stroke-width=\"10\" stroke-dasharray=\"10 6\" d=\"M135 156H189\"/>\n<rect x=\"213\" y=\"166\" width=\"85\" height=\"46\" fill=\"#2263ef\"/><rect x=\"302\" y=\"166\" width=\"85\" height=\"46\" fill=\"#ff9658\"/><rect x=\"391\" y=\"166\" width=\"63\" height=\"46\" fill=\"#116e78\"/>\n<path d=\"M78 193L429 193 449 174H523L477 257H115Z\" fill=\"#102a58\"/><path d=\"M0 236Q60 220 115 236T230 236T345 236T460 236T600 236V300H0\" fill=\"#297be7\"/><path stroke=\"#99dfff\" stroke-width=\"4\" d=\"M20 259H123M170 274H400M450 254H571M201 248H310\"/></svg>", "<svg aria-hidden=\"true\" viewBox=\"0 0 300 236\"><ellipse cx=\"150\" cy=\"116\" rx=\"30\" ry=\"100\" stroke=\"#221d29\" fill=\"none\" stroke-width=\"5\"/><ellipse cx=\"150\" cy=\"116\" rx=\"70\" ry=\"100\" stroke=\"#221d29\" fill=\"none\" stroke-width=\"5\"/><ellipse cx=\"150\" cy=\"116\" rx=\"100\" ry=\"100\" stroke=\"#221d29\" fill=\"none\" stroke-width=\"5\"/><path stroke=\"#221d29\" stroke-width=\"5\" d=\"M50 116H250M64 66H236M64 166H236\"/></svg>", "<svg aria-hidden=\"true\" viewBox=\"0 0 300 300\"><rect x=\"122\" y=\"6\" width=\"56\" height=\"288\" transform=\"rotate(0 150 150)\"/><rect x=\"122\" y=\"6\" width=\"56\" height=\"288\" transform=\"rotate(30 150 150)\"/><rect x=\"122\" y=\"6\" width=\"56\" height=\"288\" transform=\"rotate(60 150 150)\"/><rect x=\"122\" y=\"6\" width=\"56\" height=\"288\" transform=\"rotate(90 150 150)\"/><rect x=\"122\" y=\"6\" width=\"56\" height=\"288\" transform=\"rotate(120 150 150)\"/><rect x=\"122\" y=\"6\" width=\"56\" height=\"288\" transform=\"rotate(150 150 150)\"/></svg>"]};
const root=document.getElementById('workspace'), get=id=>document.getElementById(id);
const old=/^#(?:classic$|[^!])/.test(location.hash)&&page>=3;
if(old){
 document.body.className='inside p'+page;
 document.querySelector('link[href="journey.css"]').remove();
 document.title='Original worksheet · '+nameOf;
 document.body.innerHTML=get('classic').innerHTML;
 const script=document.createElement('script');script.src='flow.js';document.body.append(script);
}else{
 const initial=location.hash.startsWith('#!')?new URLSearchParams(location.hash.slice(2)):new URLSearchParams();
 const state={}, defaults={},rules={};
 let bad=false;
 function field(key,value,pattern){
  defaults[key]=String(value);rules[key]=pattern;
  const saved=initial.get(key);
  if(saved!==null&&!pattern.test(saved))bad=true;
  state[key]=saved!==null&&pattern.test(saved)?saved:defaults[key];
 }
 const num=(key,n)=>field(key,n,/^\d{0,6}(?:\.\d{0,3})?$/);
 const choose=(k,n,max)=>field(k,n,new RegExp('^[0-'+max+']$'));
 const numOK=(k,l,h,step=1)=>state[k]!==''&&+state[k]>=l&&+state[k]<=h&&Math.abs(+state[k]/step-Math.round(+state[k]/step))<1e-7;
 const hash=()=> '#!'+new URLSearchParams(state);
 const link=(i,t=names[i],cl='')=>`<a class="${cl}" data-route="${i}" href="${paths[i]+hash()}" ${i===page?'aria-current="page"':''}>${t}</a>`;
 const btn=(key,value,text,active=false)=>`<button type="button" data-do="${key}" data-val="${value}" ${active?'aria-pressed="true"':''}>${text}</button>`;
 const options=(key,choices,label)=>`<label>${label}<select data-field="${key}">${choices.map((x,i)=>`<option value="${i}" ${+state[key]===i?'selected':''}>${x}</option>`).join('')}</select></label>`;
 const input=(k,label,lo,hi,step=1)=>`<label>${label}<input data-field="${k}" type="number" min="${lo}" max="${hi}" step="${step}" required value="${state[k]}"></label>`;
 const dollars=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD'});
 const error=msg=>{const el=get('alert');el.textContent=msg;el.focus()};
 const message=msg=>{get('info').textContent=msg};
 const go=i=>{if(sync()){if(i===page){refresh();root.focus();return}location.href=paths[i]+hash()}};
 const download=(text,suffix='txt')=>{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));a.download=nameOf+'.'+suffix;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
 };
 function sync(){
  try{history.replaceState(history.state,'',hash())}
  catch{error('The browser blocked saving this address. Copy the current choices before leaving.');return false}
  connect();return true
 }
 function connect(){
 document.querySelectorAll('a').forEach(a=>{const i=paths.indexOf(a.getAttribute('href')?.split('#')[0]);if(i>=0&&!a.hasAttribute('data-classic'))a.href=paths[i]+hash()});
 }
 function refresh(focus){
 const active=document.activeElement,d=active?.dataset;
 const target=focus||(d?.do?'[data-do="'+d.do+'"][data-val="'+d.val+'"]':d?.field?'[data-field="'+d.field+'"]':null);
 root.innerHTML=view();connect();
 if(target)(root.querySelector(target)||root.querySelector('h1')||root).focus({preventScroll:true});
 }
 function mount(){
 if([...initial.keys()].some(k=>!(Object.hasOwn(rules,k)))||[...initial.keys()].length!==new Set(initial.keys()).size)bad=true;
 if(bad){Object.assign(state,defaults);error('Invalid saved choices. Defaults shown. Reset to clear this address.')}
 document.querySelectorAll('a.skip').forEach(a=>a.onclick=e=>{e.preventDefault();const el=get('content')||root;el.focus();el.scrollIntoView()});
 refresh();
 document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-do]');if(!b)return;
 get('alert').textContent='';get('info').textContent='';
 const {do:key,val:v}=b.dataset;
 if(key==='reset'){Object.assign(state,defaults);bad=false;sync();refresh();message('Current choices reset. Earlier addresses and downloaded copies are unchanged.');return}
 action(key,v);
 });
 root.addEventListener('input',e=>{
 const k=e.target.dataset.field;if(!k)return;
 const val=e.target.value;
 if(!rules[k].test(val)){error('Check the format. Edit this field before continuing.');e.target.value=state[k];return}
 get('alert').textContent='';get('info').textContent='';
 state[k]=val;sync();change(k);
 });
 window.addEventListener('hashchange',()=>location.reload());
 window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
 }
field('pins','',/^(?!.*(.).*\1)[0-3]{0,4}$/);
const labels=[['A · Test period','B · Volatility'],['A · Recovery','B · Shortfall'],['A · Product name','B · Language'],['A · Headline','B · Roles']];
const cards=[
 ['Bitcoin','A CUFE team study using 30-day momentum and trailing volatility. The historical mean did better on 2024–2025 returns.','Can readers locate the test window?','What changes if we compare volatility instead?'],
 ['Market Lab','A fictional shipyard pays $7,000 on a $10,000 promise. The original price was $9,918.48.','Where does the recovery assumption appear?','Is the difference between loss and shortfall clear?'],
 ['Waterstop','I designed and developed a three-language catalogue with product-specific WhatsApp enquiries.','Can a buyer identify the product at enquiry?','What happens when a buyer changes language?'],
 ['INTI Kepri','I handled design, front-end development and SEO. Vincent Yongky Pratama built the infrastructure and CMS.','Does the headline tell a reader where they are?','Are responsibilities easy to distinguish?']
];
cards.forEach((_,i)=>choose('q'+i,0,2));
const done=()=>state.pins.length>=2&&[...state.pins].every(i=>state['q'+i]!=='0');
function view(){
 const pinned=[...state.pins],stack=`<div class="stack">${pinned.map((i,j)=>`<span>0${j+1} / ${cards[i][0]}</span>`).join('')||'Nothing pinned yet.'}${link(3,'Review queue ('+pinned.length+') →')}</div>`;
 if(page<=2)return `<h1>${['Pocket picks','Finance shelf','Web shelf'][page]}</h1>${stack}<div class="shelf">${(page===1?[0,1]:page===2?[2,3]:[0,1,2,3]).map(i=>`<div class="card c${i}"><div>${icons[i]}</div><h2>${cards[i][0]}</h2><p>${cards[i][1]}</p>${btn('pin',i,(state.pins.includes(i)?'Unpin ':'Pin ')+cards[i][0],state.pins.includes(i))}</div>`).join('')}</div>`;
 if(page===4)return done()?`<h1>Review cards</h1><div class="paper">${pinned.map((i,j)=>`<article class="card c${i}"><small>CARD ${j+1} / ${pinned.length}</small><h2>${cards[i][0]}</h2><p>${cards[i][1]}</p><strong>${cards[i][1+(+state['q'+i])]}</strong><hr><p>Review notes</p></article>`).join('')}</div><div class="flex">${link(3,'Reorder cards','jump')}${btn('print','','Print cards')}${btn('save','','Save text')}</div>`:`<h1>Print preview</h1><p>Each card needs a reference project and a review question. The queue sets print order. Pin at least two before printing.</p>${stack}${link(3,'Finish the queue','jump')}`;
 return `<h1>Sort your stack</h1>${stack}<p>Pin two to four projects. Move cards up and choose one question per project.</p>${pinned.map((i,j)=>`<section class="card c${i}"><h2>${j+1}. ${cards[i][0]}</h2>${options('q'+i,['Select a prompt',...labels[i]],'Review question for '+cards[i][0])}<p data-caption="q${i}">${state['q'+i]==='0'?'Choose a topic to see its full question.':cards[i][1+(+state['q'+i])]}</p>${j?btn('up',i,'Move '+cards[i][0]+' up'):''} ${btn('pin',i,'Remove '+cards[i][0])}</section>`).join('')}<div class="flex">${link(1,'Finance shelf')}${link(2,'Web shelf')}<button class="primary" data-do="finish">Make print cards</button></div>`
}
function change(k){root.querySelector('[data-caption="'+k+'"]').textContent=state[k]==='0'?'Choose a topic to see its full question.':cards[k.slice(1)][1+(+state[k])]}
function action(k,v){
 if(k==='save')return download(root.querySelector('.paper').innerText);
 if(k==='print')return window.print();
 if(k==='finish')return done()?go(4):error('Pin at least two projects and choose a prompt for every card.');
 if(k==='pin')state.pins=state.pins.includes(v)?state.pins.replace(v,''):state.pins+v;
 if(k==='up'){const p=[...state.pins],j=p.indexOf(v);[p[j-1],p[j]]=[p[j],p[j-1]];state.pins=p.join('')}
 sync();refresh(k==='up'?'[data-field="q'+v+'"]':null);
 if(k==='up')document.activeElement.scrollIntoView({block:'nearest'});
 message('Queue · '+([...state.pins].map(i=>cards[i][0]).join(' then ')||'empty'))
}
mount()

}
})();