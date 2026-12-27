(()=>{
const page=+document.body.dataset.page;
const {nameOf,names,paths}={"nameOf": "Benchmark desk", "names": ["Desk", "Models", "Backtest", "Cost lab", "Ledger"], "paths": ["index.html", "model-log.html", "backtest.html", "cost-lab.html", "report.html"]};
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
num('a',1800);num('b',3600);num('c',2400);num('rate',25);choose('tab',1,2);
const valid=()=>['a','b','c'].every(k=>numOK(k,1,100000))&&numOK('rate',0,200);
const turnover=()=>[+state.a,+state.b,+state.c];
function plot(){
 if(!valid())return '<p>Plot paused · enter valid trade sizes and a rate.</p>';
 const a=turnover(),total=a.reduce((x,y)=>x+y),bp=+state.rate,charge=x=>x*bp/10000;
 let sum=0;
 const rows=a.map((x,i)=>{sum+=x;return [i+1,x,charge(x),charge(sum)]});
 return `<div class="cost"><small>CUMULATIVE CHARGES / USD</small><h2>${dollars(charge(total))}</h2><svg aria-hidden="true" viewBox="0 0 480 140"><path d="M12 10H460 M12 65H460 M12 120H460" stroke="#45616b"/><polyline points="12,120 ${rows.map(([i,x,y,z])=>i*150+','+(120-(bp?105*z/charge(total):0))).join(' ')}" stroke="#8ee6cd" stroke-width="4" fill="none"/>${rows.map(([i,x,y,z])=>`<circle cx="${i*150}" cy="${120-(bp?105*z/charge(total):0)}" r="6" fill="#8ee6cd"/>`).join('')}</svg><table><caption>Trade ledger · ${bp} bp</caption><thead><tr><th>ID</th><th>Traded</th><th>Charge</th><th>Running</th></tr></thead><tbody>${rows.map(([i,x,y,z])=>`<tr><th>T${i}</th><td>${dollars(x)}</td><td>${y>0&&y<.01?"$"+y.toFixed(6):dollars(y)}</td><td>${dollars(z)}</td></tr>`).join('')}</tbody></table><p>Compared with 25 bp · ${dollars(charge(total)-total*.0025)} difference. Only the final charge is rounded after summing. Sub-cent trades show six decimal places.</p></div>`
}
function view(){
 const tab=+state.tab;
 const content=[
 '<h2>Assumptions</h2><p>Three fictional trades, one charge per dollar traded, no taxes or price impact. The desk uses the same rate for buys and sells.</p>',
 '<h2>Calculation</h2><p>Multiply each trade by basis points ÷ 10,000. Add charges in ticket order. The plot rescales to the final charge.</p>',
 '<h2>Sensitivity</h2><p>Hold trade amounts fixed and change the rate. A zero charge is possible here because this exercise excludes spread and slippage.</p>'][tab];
 if(page===1)return `<h1>Model log</h1><table><caption>CUFE / Bitcoin · 2024–2025 held-out tests</caption><tr><th>Target</th><th>Rival</th><th>Result</th></tr><tr><th>Next-day return</th><td>Historical mean</td><td>−0.017% R²</td></tr><tr><th>Volatility</th><td>30-day rolling</td><td>−6.410 vs −6.361 QLIKE</td></tr></table><p>Thirty days of momentum and trailing volatility fell short of the return benchmark. Exponential weighting improved the separate volatility loss. The direction of the move is a different test from its scale.</p>${link(2,'Inspect the strategy comparison →','jump')}`;
 if(page===2)return `<h1>Backtest audit</h1><div class="checks"><div><small>TARGETED / NET SHARPE</small><h2>0.788</h2>30% volatility target</div><div><small>FIXED MIX / NET SHARPE</small><h2>0.886</h2>Bitcoin and T-bills</div><div><small>DIFFERENCE</small><h2>−0.098</h2>95% bootstrap interval −0.30 to +0.10</div></div><p>At 25 bp per unit traded, the simulated difference spans zero in the bootstrap interval. Average Bitcoin exposure differed too. The cost lab isolates one expense with fictional trades and cannot reproduce a Sharpe ratio.</p>${link(3,'Isolate the charge →','primary')}`;
 if(page===4)return valid()?`<h1>Expense ledger</h1>${plot()}${link(3,'Reprice trades','jump')} ${btn('export','','Download ledger')}`:link(3,'Correct trade sizes');
 return `<h1>Cost lab</h1><div class="flex" role="tablist" aria-label="Cost reference">${['Assumptions','Calculation','Sensitivity'].map((n,i)=>`<button id="t${i}" role="tab" data-do="tab" data-val="${i}" aria-selected="${i===tab}" tabindex="${i===tab?0:-1}" aria-controls="panel">${n}</button>`).join('')}</div><div class="desk"><div><section id="panel" role="tabpanel" aria-labelledby="t${tab}">${content}<div id="sense"></div></section>${['a','b','c'].map((k,i)=>input(k,'T'+(i+1)+' · USD 1–100,000',1,100000)).join('')}${input('rate','Rate · 0–200 bp',0,200)}<button class="primary" data-do="finish">Audit charges</button></div><div id="plot">${plot()}</div></div>`
}
function change(){get('plot').innerHTML=plot();get('sense').innerHTML=state.tab==='2'&&valid()?[10,25,50].map(bp=>bp+' bp → '+dollars(turnover().reduce((a,b)=>a+b)*bp/10000)).join('<br>'):''}
function action(k,v){
 if(k==='tab'){state.tab=v;sync();refresh('#t'+v);change();return}
 if(k==='export')return download(root.querySelector('.cost').innerText);
 return valid()?go(4):error('Check all three trades (1–100,000 whole dollars) and the rate (0–200 whole bp).')
}
root.onkeydown=e=>{if(e.target.role==='tab'&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();action('tab',String(e.key==='Home'?0:e.key==='End'?2:(+state.tab+(e.key==='ArrowLeft'?2:1))%3))}};
mount();if(page===3)change()

}
})();