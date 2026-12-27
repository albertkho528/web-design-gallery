'use strict';
if(typeof catalog!=='undefined' && Array.isArray(catalog) && catalog.length &&
   catalog.every(x=>x && Array.isArray(x.routes) && x.routes.length && x.thumbs?.desktop)){

const byId=id=>document.getElementById(id);
const all=selector=>[...document.querySelectorAll(selector)];
const lookup=new Map(catalog.map(x=>[x.id,x]));
const fields={purpose:'Purpose',industry:'Business type',style:'Visual language',layout:'Layout',interaction:'Interaction',density:'Content density',motion:'Motion',audience:'Audience',goal:'Goal'};
const notes={...fields,desktopNotes:'Desktop',mobileNotes:'Mobile',strengths:'Strengths',tradeoffs:'Tradeoffs',accessibility:'Accessibility considerations'};
const path=x=>'variants/'+x.id+'/';
const storeKey='ak-favorites-v1',limit=12;
const query=byId('search'),grid=byId('grid'),favorites=byId('favorites'),viewer=byId('viewer'),stage=byId('stage'),frame=stage.querySelector('iframe'),brief=byId('brief'),box=byId('compareBox');
const text=(id,value)=>byId(id).textContent=value;
const press=(el,on)=>el.setAttribute('aria-pressed',String(on));
const on=(id,fn)=>byId(id).onclick=fn;
function element(tag,parent,content){
  const el=document.createElement(tag);
  if(content!==undefined) el.textContent=content;
  parent.append(el);return el;
}
let interior=false;
let saved=new Set(),pairs=new Set(),only=false,collection='',page=1,phone=false,current,fromCompare=false;
// Pending actions stay local if browser storage is unavailable.
const pending=new Map();
function loadSaved(){
  const data=JSON.parse(localStorage.getItem(storeKey)||'[]');
  const latest=new Set((Array.isArray(data)?data:[]).filter(id=>lookup.has(id)));
  for(const [id,add] of pending)add?latest.add(id):latest.delete(id);
  saved=latest;
  // Preserve new IDs written by another version. Present only items this catalog knows.
  return (Array.isArray(data)?data:[]).filter(id=>typeof id==='string' && /^\d{2,}$/.test(id) && !lookup.has(id));
}
function readSaved(){try{loadSaved()}catch{/* Keep the last readable choices. */}}
readSaved();
window.addEventListener('storage',event=>{
  if(event.key!==storeKey && event.key!==null)return;
  readSaved();
  if(only&&!box.open&&!viewer.open){
    const active=document.activeElement;
    const card=active?.closest('article[data-id]');
    render();
    if(card){
      const next=grid.querySelector('[data-id="'+card.dataset.id+'"]');
      (next?.querySelector('.'+active.classList[0])||favorites).focus({preventScroll:true});
    }
  }else sync();
  if(brief.open)refreshBrief();
});
const searchText=x=>[x.id,x.task,x.routes.map(r=>r.label).join(" "),x.title,x.sector,x.keywords,x.collection,x.rationale,x.description,...Object.keys(notes).map(key=>x[key])].join(' ').toLowerCase();
const index=new Map(catalog.map(x=>[x.id,searchText(x)]));
const sectorPicker={value:''}, controls={}, general='General studies';
const select=k=>controls[k];
const tally=rows=>rows.reduce((m,x)=>m.set(x,(m.get(x)||0)+1),new Map());
const full=catalog.filter(x=>x.scope==='Full website');
const counts=tally(full.map(x=>x.sector)), groups=tally(full.filter(x=>x.sector===general).map(x=>x.collection));
const published=m=>[...m].filter(([,n])=>n>=10);
const sectors=new Map(published(counts).filter(([k])=>k!==general));
text('edition',catalog.length+' designs · '+sectors.size+' business sectors · '+published(groups).length+' study collections');
text('counts',full.length+' full websites · '+(catalog.length-full.length)+' original concepts');
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
function near(a,b){
  if(a.length<4||Math.abs(a.length-b.length)>1)return false;
  if(a.length>b.length)return near(b,a);
  let i=0;
  while(i<a.length&&a[i]===b[i])i++;
  return a.slice(i+Number(a.length===b.length))===b.slice(i+1)||
    (a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
}
function rank(term,label){
  const name=norm(label);
  if(name.startsWith(term))return 0;
  const parts=name.split(' ');
  return term.split(' ').every(t=>parts.some(w=>w.startsWith(t)))?1:
    name.includes(term)?2:term.split(' ').every(t=>parts.some(w=>w.includes(t)||near(t,w)))?3:4;
}
function setSector(k){
  sectorPicker.value=k;collection='';select('industry').value='';refresh();
}
function pill(parent,label,n,fn){
  const b=element('button',byId(parent),label);element('span',b,n);b.onclick=fn;return b;
}
for(const [k,n] of [['',catalog.length],...published(counts).filter(([s])=>s===general),...[...sectors].slice(0,4)]){
  const b=pill('collections',k||'All designs',n,()=>setSector(k));b.dataset.group=k;
}
for(const [k,n] of published(groups)){
  const b=pill('studies',k,n,()=>{collection=collection===k?'':k;select('industry').value='';refresh()});b.dataset.group=k;
}
function combo(parent,id,label,control,choose){
  const box=element('div',byId(parent));box.className='picker';
  const input=element('input',box),list=element('div',box),hint=element('div',box);
  input.id=id;list.id=id+'List';input.autocomplete='off';
  input.setAttribute('aria-label',label);input.setAttribute('role','combobox');
  input.setAttribute('aria-expanded','false');input.setAttribute('aria-controls',list.id);
  input.setAttribute('aria-autocomplete','list');list.setAttribute('role','listbox');
  list.setAttribute('aria-label',label);list.hidden=true;
  hint.className='sr';hint.setAttribute('role','status');
  let cursor=-1,rows=[];
  const close=()=>{
    list.hidden=true;input.value='';input.placeholder=control.value||label;
    input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');hint.textContent='';
  };
  function mark(i){
    cursor=i;
    for(const [j,el] of [...list.querySelectorAll('[role=option]')].entries())el.setAttribute('aria-selected',String(i===j));
    if(i<0){input.removeAttribute('aria-activedescendant');return}
    const target=list.children[i];input.setAttribute('aria-activedescendant',target.id);
    if(target.offsetTop<list.scrollTop)list.scrollTop=target.offsetTop;
    if(target.offsetTop+target.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=target.offsetTop+target.offsetHeight-list.clientHeight;
  }
  function apply(i){if(rows[i]){close();choose(rows[i][0])}}
  function open(){
    const t=norm(input.value);
    rows=[...control.options].map(([k,n])=>[k,n,rank(t,k)]).filter(r=>r[2]<4)
      .sort((a,b)=>a[2]-b[2]||b[1]-a[1]||a[0].localeCompare(b[0]));
    const count=rows.length;rows=rows.slice(0,12);
    list.replaceChildren();list.hidden=false;list.scrollTop=0;input.setAttribute('aria-expanded','true');
    rows.forEach(([k,n],i)=>{
      const opt=element('div',list,k);element('span',opt,n);opt.id=id+'Opt'+i;
      opt.setAttribute('role','option');opt.onmousedown=e=>e.preventDefault();opt.onclick=()=>apply(i);
    });
    const message=count>12?'Showing 12 of '+count+'. Type to narrow.':count?count+' matches':'No matches. Try another term.';
    if(!count||count>12)element('div',list,message).setAttribute('role','presentation');
    hint.textContent=message;mark(t&&rows.length?0:-1);
  }
  input.oninput=open;input.onclick=open;input.onblur=close;
  input.onkeydown=e=>{
    if(e.key==='Escape'){close();return}
    if(e.key==='Enter'){e.preventDefault();if(list.hidden)open();else apply(Math.max(0,cursor));return}
    if(!['ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();if(list.hidden)open();
    if(rows.length)mark(cursor<0?(e.key==='ArrowUp'?rows.length-1:0):(cursor+(e.key==='ArrowUp'?-1:1)+rows.length)%rows.length);
  };
  control.sync=close;close();
}
sectorPicker.options=sectors;
combo('quick','sector','Find a sector',sectorPicker,setSector);
for(const [k,label] of Object.entries(fields)){
  const c=controls[k]={value:''};
  combo(k==='industry'?'quick':'panel',k+'Filter',label,c,v=>{c.value=v;refresh()});
}
function refresh(){page=1;render()}
function render(){
  const tokens=query.value.trim().toLowerCase().split(/\s+/);
  const active=Object.keys(fields).filter(k=>select(k).value);
  const pool=catalog.filter(x=>(!sectorPicker.value||sectorPicker.value===x.sector)&&(!interior||x.interior)&&(!only||saved.has(x.id))&&(!collection||x.collection===collection)&&tokens.every(t=>index.get(x.id).includes(t)));
  const accepts=(x,except)=>active.every(k=>k===except||select(k).value===x[k]);
  const matches=pool.filter(x=>accepts(x));
  if(tokens.length===1 && /^\d+$/.test(tokens[0])){
    const hit=matches.findIndex(x=>x.id===tokens[0]);
    if(hit>0)matches.unshift(matches.splice(hit,1)[0]);
  }
  for(const k of Object.keys(fields)){
    select(k).options=tally(pool.filter(x=>accepts(x,k)).map(x=>x[k]));select(k).sync();
  }
  sectorPicker.sync();
  for(const btn of all('#collections button'))press(btn,btn.dataset.group===sectorPicker.value);
  byId('studies').hidden=sectorPicker.value!==general;
  for(const btn of all('#studies button'))press(btn,btn.dataset.group===collection);
  const chips=byId('chips');chips.replaceChildren();
  function chip(title,fn){
    const b=element('button',chips,title+' ×');b.setAttribute('aria-label','Remove '+title);
    b.onclick=()=>{fn();byId('reset').focus()};
  }
  if(sectorPicker.value)chip(sectorPicker.value,()=>setSector(''));
  if(collection)chip(collection,()=>{collection='';refresh()});
  for(const k of active)chip(fields[k]+' · '+select(k).value,()=>{select(k).value='';refresh()});
  if(query.value.trim())chip(query.value.trim(),()=>{query.value='';refresh()});
  if(only)chip('Shortlist',()=>favorites.click());
  text('filters',active.length?'Filters ('+active.length+')':'Filters');

  const pages=Math.max(1,Math.ceil(matches.length/limit));
  page=Math.min(page,pages);
  press(favorites,only);
  text('status',matches.length?matches.length+' of '+catalog.length+' designs':'No matches. Remove a filter or select Reset.');
  text('page',page+' / '+pages);byId('prev').disabled=page===1;byId('next').disabled=page===pages;
  const fragment=document.createDocumentFragment();
  for(const x of matches.slice((page-1)*limit,page*limit)){
    const card=byId('card').content.firstElementChild.cloneNode(true);
    const q=sel=>card.querySelector(sel);
    card.dataset.id=x.id;
    q('small').textContent=[x.id,x.industry,x.style,x.scope==='Full website'?x.routes.length+' views':x.scope].join(' / ');
    q('h2').textContent=x.title;q('p').textContent=x.rationale;
    for(const selector of ['.cover','.try']){
      q(selector).ariaLabel='Preview '+x.title;
      q(selector).onclick=()=>preview(x,true,interior?x.interiorRoute:0);
    }
    q('summary').ariaLabel='Design notes for '+x.title;
    fillNotes(q('dl'),x);
    if(x.routes.length>1){
      const links=element('div',q('details'));links.className='options';
      x.routes.forEach((r,i)=>{if(!r.requiresDraft)element('button',links,r.label).onclick=()=>preview(x,true,i)});
    }
    q('.save').onclick=()=>save(x);
    q('.pick').onclick=()=>pair(x);
    fragment.append(card);
  }
  grid.replaceChildren(fragment);
  thumbnails();sync();
}
function fillNotes(dl,x){
  for(const [k,label] of Object.entries(notes)){
    element('dt',dl,label);element('dd',dl,x[k]);
  }
}
function thumbnails(){
  byId('interiors').disabled=!catalog.some(x=>x.interior);
  press(byId('interiors'),interior);
  const mobile=grid.classList.contains('phone');
  press(byId('wide'),!mobile&&!interior);press(byId('narrow'),mobile);
  for(const card of grid.children){
    const x=lookup.get(card.dataset.id);
    card.querySelector('img').src=path(x)+x.thumbs[interior?'interior':mobile?'mobile':'desktop'];
  }
}
function mark(btn,x){
  const active=saved.has(x.id);press(btn,active);
  btn.textContent=active?'Saved':'Save';btn.ariaLabel=btn.textContent+' · '+x.title;
}
function sync(){
  text('favorites','Shortlist ('+saved.size+')');text('compare','Compare ('+pairs.size+')');
  for(const card of grid.children){
    const x=lookup.get(card.dataset.id),btn=card.querySelector('.pick');
    mark(card.querySelector('.save'),x);
    press(btn,pairs.has(x.id));btn.ariaLabel='Compare '+x.title;
    btn.disabled=pairs.size>=3&&!pairs.has(x.id);
  }
  if(current)mark(byId('saveCurrent'),current);
  for(const btn of all('#columns [data-save-id]'))mark(btn,lookup.get(btn.dataset.saveId));
}
// Future incompatible writers can raise this version before saving.
const writerKey='ak-favorites-writer',writerVersion=1;
function save(x){
  try{
    const version=Number(localStorage.getItem(writerKey));
    if(version>writerVersion){
      const message='A newer gallery is open. Refresh this tab before changing your shortlist.';
      if(viewer.open)text('linkStatus',message);
      else{
        const target=box.open?byId('columns'):byId('browse');
        let notice=target.querySelector('.refresh-needed');
        if(!notice){notice=document.createElement('p');notice.className='refresh-needed';notice.setAttribute('role','alert');target.prepend(notice)}
        notice.textContent=message;
      }
      return;
    }
    if(version<writerVersion)localStorage.setItem(writerKey,String(writerVersion));
  }catch{/* Private browsing can still use the temporary shortlist. */}
  const add=!saved.has(x.id);
  pending.set(x.id,add);
  add?saved.add(x.id):saved.delete(x.id);
  try{
    const unseen=loadSaved();
    localStorage.setItem(storeKey,JSON.stringify([...new Set([...saved,...unseen])]));
    pending.clear();
    byId('saveWarning')?.remove();
    if(viewer.open)text('linkStatus','');
  }catch{
    let warning=byId('saveWarning');
    if(!warning){
      warning=document.createElement('p');warning.id='saveWarning';warning.setAttribute('role','status');
      byId('browse').after(warning);
    }
    warning.textContent='Storage unavailable. Shortlist changes are temporary. Download your brief before leaving.';
    if(viewer.open)text('linkStatus','Temporary shortlist. Download before leaving.');
  }
  if(only&&!viewer.open&&!box.open){render();favorites.focus()}else sync();
}
function pair(x){
  if(pairs.has(x.id))pairs.delete(x.id);
  else if(pairs.size<3)pairs.add(x.id);
  sync();
}
function compare(){
  const cols=byId('columns');cols.replaceChildren();
  text('hint',pairs.size<2?'Use Compare on two or three design cards to see their differences.':'Select a preview to try it. Remove a design to free a slot.');
  for(const id of pairs){
    const x=lookup.get(id),col=element('section',cols);
    const image=element('img',col);image.alt='';image.src=path(x)+x.thumbs.desktop;
    element('h3',col,id+' · '+x.title);
    const options=element('div',col);options.className='options';
    element('button',options,'Preview').onclick=()=>{fromCompare=true;preview(x)};
    const btn=element('button',options);btn.dataset.saveId=x.id;mark(btn,x);btn.onclick=()=>{save(x);mark(btn,x)};
    element('button',options,'Remove').onclick=()=>{pair(x);compare();byId('closeCompare').focus()};
    fillNotes(element('dl',col),x);
  }
  if(!box.open)box.showModal();
}
function routeHash(x,i){return '#design-'+x.id+(i?'/'+(i+1):'')}
let prerequisite='',prerequisiteSlot=-1;
function displayRoute(i,link=true,state=""){
  if(i!==prerequisiteSlot)prerequisite='';
  const x=current;
  const item=x.routes[i];
  byId('route').value=String(i);
  byId('full').href=path(x)+item.path+(state?'#'+state:'');
  const hash=routeHash(x,i)+(state?'/'+state:'');
  byId('permalink').href=hash;
  byId('permalink').hidden=Boolean(item.requiresDraft);
  byId('full').hidden=Boolean(item.requiresDraft);
  const exampleOnly=+x.id>=221&&+x.id<=260;
  byId('full').setAttribute('title',exampleOnly?'Open page only. Your work stays in this tab.':'Open website in a new tab');
  text('linkStatus',exampleOnly?'Links open the page only. Work stays in this tab.':item.requiresDraft?'This view needs choices made in this tab.':prerequisite);
  if(link)updateHash(hash);
  if(item.requiresDraft && +x.id>=281 && +x.id<=300){
    try{history.replaceState({resultSlot:hash},'',location.href)}catch{}
  }
}
function keepJournal(){
  if(+current?.id!==20)return false;
  try{
    if(!frame.contentWindow.reviewPendingNotes?.())return false;
    syncRoute();
    text('linkStatus','Written notes are unsaved. Retry storage, save a copy or continue without notes.');
    return true;
  }catch{return false}
}
viewer.addEventListener('cancel',e=>{if(keepJournal())e.preventDefault()});
function jump(i,link=true,state=""){
  if(keepJournal())return;
  displayRoute(i,link,state);
  const target=new URL(byId('full').href);
  // Pages redirects index.html to its directory. Keep hash changes in the same document.
  if(location.protocol!=='file:')target.pathname=target.pathname.replace(/\/index\.html$/, '/');
  // Retain allowlisted demo choices inside this preview only. Never add
  // temporary draft state to the public route or the brief.
  if(+current.id<=20 && !state){
    try{
      const active=new URL(frame.contentWindow.location.href);
      if(active.origin===target.origin && active.pathname.startsWith(new URL(path(current),location.href).pathname)
         && !target.hash){
        if(+current.id>=11 && active.hash.startsWith('#choices='))target.hash=active.hash;
        // Each research study validates these fields before rendering.
        if(+current.id<=10 && /^#![a-z0-9.=&%_+-]{1,512}$/i.test(active.hash))target.hash=active.hash;
      }
    }catch{/* A local file can have an opaque origin. */}
  }
  frame.src=target.href;
  // An interactive document can take input while illustrations are still loading.
  cancelAnimationFrame(previewCheck);
  function whenReady(){
    if(!viewer.open)return;
    try{
      const doc=frame.contentDocument;
      if(!doc)return;
      if(doc.URL!=='about:blank'&&routePath(new URL(doc.URL))===routePath(target))bindEscape(doc);
      if(doc.readyState==='loading'||doc.URL==='about:blank'||routePath(new URL(doc.URL))!==routePath(target)){
        previewCheck=requestAnimationFrame(whenReady);
      }else bindPreview();
    }catch{/* The load listener also covers isolated local files. */}
  }
  previewCheck=requestAnimationFrame(whenReady);
}
byId('route').onchange=e=>jump(Number(e.target.value));
on('permalink',async e=>{
  e.preventDefault();
  try{await navigator.clipboard.writeText(byId('permalink').href);text('linkStatus','Link copied')}
  catch{text('linkStatus','Copy the address bar')}
});
byId('permalink').textContent='Copy link';
function numericState(x,i,raw){
  return Number(x.id)<=10&&i>=3&&/^\d{1,6}(?:\.\d{1,2})?(?:,\d{1,6}(?:\.\d{1,2})?){1,3}$/.test(raw)?raw:'';
}
const routePath=u=>u.pathname.replace(/(?:index)?\.html$/,'').replace(/\/$/,'');
function syncRoute(){
  if(!viewer.open||!current)return;
  try{
    const here=new URL(frame.contentWindow.location.href);
    const i=current.routes.findIndex(r=>{
      const target=new URL(path(current)+r.path,location.href);
      return routePath(here)===routePath(target)&&(!target.hash||here.hash===target.hash||r.anchors?.includes(here.hash)||(!here.hash&&target.hash==='#home'))&&here.search===target.search;
    });
    if(i>=0)displayRoute(i,true,numericState(current,i,here.hash.slice(1)));
  }catch{/* Direct file URLs may isolate documents. The explicit selector still works. */}
}
let previewCheck=0;
const boundPreviews=new WeakSet();
// Images may still be loading when the first control receives focus.
const escapeDocuments=new WeakSet();
function bindEscape(doc){
  if(escapeDocuments.has(doc))return;
  escapeDocuments.add(doc);
  doc.addEventListener('keydown',event=>{
      if(event.key==='Escape'&&!event.defaultPrevented&&!doc.querySelector('dialog[open]')&&viewer.open){
        event.preventDefault();if(!keepJournal())viewer.close();
      }
    })
}
function bindPreview(){
  const doc=frame.contentDocument;
  if(!doc||boundPreviews.has(doc))return;
  boundPreviews.add(doc);
  syncRoute();
  try{frame.contentWindow.addEventListener('hashchange',syncRoute);frame.contentWindow.addEventListener('popstate',syncRoute);
    bindEscape(doc)
  }catch{}
}
frame.onload=()=>{cancelAnimationFrame(previewCheck);bindPreview()};
function preview(x,link=true,i=0,state="",explain=false){
  prerequisiteSlot=explain?i:-1;
  prerequisite=explain?'Complete '+x.routes[i].label+' first. Results stay in this tab.':'';
  current=x;
  text('heading',x.title);frame.title='Interactive preview of '+x.title;
  byId('routeBar').hidden=x.routes.length<2;
  byId('route').replaceChildren(...x.routes.map((r,n)=>{
    const option=new Option(r.label+(r.requiresDraft?' · complete task first':''),String(n));
    option.disabled=Boolean(r.requiresDraft);
    return option;
  }));
  jump(i,link,numericState(x,i,state));
  mark(byId('saveCurrent'),x);
  if(!viewer.open)viewer.showModal();
  size(innerWidth<760||grid.classList.contains('phone'));

}
function updateHash(hash){
  if(location.hash===hash)return;
  try{history.replaceState(null,'',location.href.split('#')[0]+hash)}catch{}
}
function route(){
  if(viewer.open&&keepJournal())return;
  const [id,num,state]=location.hash.replace(/^#design-/,'').split('/');
  const x=lookup.get(id);
  const wanted=x?.routes[Number(num)-1];
  if(wanted?.requiresDraft){
    const start=x.routes.findIndex(r=>r.path.endsWith(x.draftStart||'#plan'));
    // Reload may restore the same media document from this tab's local draft.
    let restore=false;
    try{
      restore=+x.id>=281 && +x.id<=300 && history.state?.resultSlot===location.hash &&
        Boolean(sessionStorage.getItem('media'+x.id));
    }catch{}
    if(restore)preview(x,false,Number(num)-1);
    else preview(x,true,Math.max(0,start),'',true);
  }
  else if(x)preview(x,false,wanted?Number(num)-1:0,state);
  else if(viewer.open)viewer.close();
}
viewer.onclose=()=>{
  if(keepJournal()){viewer.showModal();keepJournal();return}
  frame.removeAttribute('src');updateHash('');
  if(fromCompare){compare();byId('closeCompare').focus();fromCompare=false}
  else if(only){render();favorites.focus()}
  else if(document.activeElement===document.body||viewer.contains(document.activeElement))favorites.focus();
};
box.onclose=()=>{if(only){render();favorites.focus()}};
function size(m){phone=m;press(byId('desktop'),!m);press(byId('mobile'),m);fit()}
function fit(){
  if(!viewer.open)return;
  const w=phone?390:1440,s=Math.min(1,stage.clientWidth/w);
  if(!s)return;
  frame.width=w;frame.height=Math.floor(stage.clientHeight/s);
  frame.style.transform='translateX(-50%) scale('+s+')';
}
new ResizeObserver(fit).observe(stage);
function chosen(){
  return [...saved].map(id=>{
    const x=lookup.get(id);
    return {
      title:x.id+' · '+x.title,
      details:[x.sector,x.style,x.goal,x.layout].filter(Boolean).join(' / '),
      task:'Try this task — '+(x.task||x.interaction||x.goal),
      url:'https://design.albertkho.com/'+routeHash(x,0)
    };
  });
}
function briefList(parent,items){
  for(const item of items){
    const li=element('li',parent);
    const link=element('a',li,item.title+' (open preview)');
    link.href=item.url;
    link.target='_blank';
    link.rel='noopener noreferrer';
    element('div',li,item.details);
    element('p',li,item.task);
  }
  if(!items.length)element('li',parent,'Your shortlist is empty. Use Save on any design to include it.');
}
function refreshBrief(){
  const focused=byId('shortlist').contains(document.activeElement)?document.activeElement.href:null;
  const list=byId('shortlist');list.replaceChildren();
  briefList(list,chosen());
  if(pending.size)element('li',list,'Temporary changes. Download before leaving.');
  if(focused)(Array.from(list.querySelectorAll('a')).find(a=>a.href===focused)||byId('intent')).focus({preventScroll:true});
}
function briefOpen(){
  readSaved();refreshBrief();brief.showModal();
}
function downloadBrief(format='txt'){
  readSaved();
  const items=chosen(), goals=byId('intent').value, notes=byId('notes').value;
  let file;
  if(format==='html'){
    const doc=document.implementation.createHTMLDocument('Design brief');
    doc.documentElement.lang='en';
    element('meta',doc.head).charset='utf-8';
    const viewport=element('meta',doc.head);
    viewport.name='viewport';viewport.content='width=device-width,initial-scale=1';
    element('style',doc.head,'body{font:1rem/1.6 system-ui;max-width:44rem;margin:2rem auto;padding:0 1rem;color:#172a30;overflow-wrap:anywhere}a{color:#075675;font-weight:bold}p{white-space:pre-wrap}li{break-inside:avoid}');
    element('h1',doc.body,'Design brief');
    element('h2',doc.body,'Shortlist');
    briefList(element('ol',doc.body),items);
    for(const [title,value] of [['Visitor goals',goals],['Design preferences',notes]]){
      element('h2',doc.body,title);element('p',doc.body,value);
    }
    file=new Blob(['<!doctype html>',doc.documentElement.outerHTML],{type:'text/html;charset=utf-8'});
  }else{
    const entries=items.map(x=>[x.title,x.details,x.task,x.url].join('\n'));
    const lines=['DESIGN BRIEF','Shortlist',...entries,'Visitor goals',goals,'Design preferences',notes];
    file=new Blob([lines.join('\n\n')],{type:'text/plain;charset=utf-8'});
  }
  const a=document.createElement('a');
  a.href=URL.createObjectURL(file);
  a.download='design-brief.'+format;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
function turn(delta){page+=delta;render();byId('browse').focus();byId('browse').scrollIntoView()}
on('prev',()=>turn(-1));on('next',()=>turn(1));
on('wide',()=>{grid.classList.remove('phone');interior=false;render()});
on('narrow',()=>{grid.classList.add('phone');interior=false;render()});
on('interiors',()=>{grid.classList.remove('phone');interior=true;render()});
let browseState=null;
const filterControls=[sectorPicker,query,...Object.keys(fields).map(select)];

on('reset',()=>{
  browseState=null;
  for(const key of Object.keys(fields))select(key).value='';
  sectorPicker.value='';only=false;collection='';interior=false;grid.classList.remove('phone');query.value='';refresh();
});
on('filters',()=>{
  const panel=byId('panel');panel.hidden=!panel.hidden;
  byId('filters').setAttribute('aria-expanded',String(!panel.hidden));
});
on('favorites',()=>{
  if(!only){
    browseState={values:filterControls.map(control=>control.value),collection,page};
    filterControls.forEach(control=>control.value='');
    collection='';page=1;
  }else if(browseState){
    filterControls.forEach((control,i)=>control.value=browseState.values[i]);
    collection=browseState.collection;page=browseState.page;browseState=null;
  }
  only=!only;render();
});
on('openBrief',briefOpen);on('compare',compare);on('closeCompare',()=>box.close());
on('saveCurrent',()=>save(current));query.oninput=refresh;
window.addEventListener('hashchange',route);
Object.assign(window,{size,downloadBrief,viewer,brief:byId("brief")});
render();
byId('directory')?.remove();
document.documentElement.classList.add('interactive');
route();
}
