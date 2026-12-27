(()=>{
const page=+document.body.dataset.page;
const {nameOf,names,paths}={"nameOf": "Working Drawing", "names": ["Plan", "Layers", "Arithmetic", "Size a grid", "Drawing"], "paths": ["index.html", "layer-key.html", "grid-specs.html", "size-a-grid.html", "dimensions.html"]};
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
num('width',960);num('margin',24);num('tracks',4);choose('layer',0,2);
const valid=()=>numOK('width',320,2000)&&numOK('margin',8,64)&&numOK('tracks',1,12);
function drawing(){
 if(!valid())return '<p>Drawing paused. Correct the dimensions to continue.</p>';
 const w=+state.width,m=+state.margin,n=+state.tracks,t=(w-2*m-16*(n-1))/n,l=+state.layer;
 return `<figure><figcaption>${w} px / ${n} tracks / ${['Track faces','Gutters','Margins'][l]}</figcaption><svg role="img" aria-label="Scaled grid, ${t.toFixed(2)} pixels per track" viewBox="0 0 ${w} ${w*.38}"><rect width="${w}" height="100%" fill="#0b2d73"/>${[0,w-m].map(x=>`<rect x="${x}" width="${m}" height="100%" fill="${l===2?'#ffea62':'#3565b0'}"/>`).join('')}${Array.from({length:n},(_,i)=>`<rect class="track" x="${m+i*(t+16)}" width="${t}" height="100%" fill="${l===0?'#ffea62':'#81b4f5'}"/>${i===n-1?'':`<rect x="${m+i*(t+16)+t}" width="16" height="100%" fill="${l===1?'#ffea62':'#0b2d73'}"/>`}`).join('')}</svg><div class="measure">← ${m} px | ${w-2*m} px | ${m} px →</div></figure><table><caption>Dimensions · CSS px</caption><tr><th>Track × ${n}</th><td>${t.toFixed(2)} each</td><td>${(w-2*m-16*(n-1))} total</td></tr><tr><th>Gutter × ${n-1}</th><td>16 each</td><td>${16*(n-1)} total</td></tr><tr><th>Margin × 2</th><td>${m} each</td><td>${m*2} total</td></tr><tr><th>Canvas</th><td colspan="2">${w} px</td></tr></table><p>${t<80?'Narrow tracks. Span several columns for text.':'Check the longest label at this width.'} Individual widths rounded to 0.01 px.</p>`
}
function view(){
 const notes=['The track is the smallest repeating area. Select a layer to isolate that dimension in yellow.','Gutters separate adjacent tracks. Twelve columns leave eleven internal gaps. One column has none.','Margins stay outside the content width. Both edges use the same measurement.'];
 const tools=`<div class="flex">${['Tracks','Gutters','Margins'].map((t,i)=>btn('layer',i,t,i===+state.layer)).join('')}</div><p>${notes[state.layer]}</p><div class="flex">${btn('width',320,'320 px')}${btn('width',1440,'1440 px')}</div>`;
 return `<h1>${['','Layer inspection','Grid arithmetic','Set dimensions','Dimension sheet'][page]}</h1><div class="draft"><div id="board">${drawing()}</div><aside>${tools}${page===1?link(2,'Read measurements →','jump'):page===2?'<p>Subtract both margins and all the 16 px gutters from the canvas. Divide by track count. One two-track span contains two widths plus one gap.</p>'+link(3,'Set a custom width →','jump'):page===3?input('width','Canvas · 320–2000 px',320,2000)+input('margin','Margin · 8–64 px',8,64)+input('tracks','Tracks · 1–12',1,12)+btn('finish','','Issue drawing →'):link(3,'Revise drawing','jump')+(valid()?btn('save','','Save dimensions'):'')}</aside></div>`
}
function change(){get('board').innerHTML=drawing()}
function action(k,v){
 if(k==='finish')return valid()?go(4):error('Use whole values. Check canvas, margin and track limits.');
 if(k==='save')return download(get('board').innerText);
 state[k]=v;sync();refresh()
}
mount()

}
})();