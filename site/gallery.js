'use strict';
if(typeof catalog!=='undefined' && Array.isArray(catalog) && catalog.length &&
   catalog.every(x=>x && Array.isArray(x.routes) && x.routes.length && x.thumbs?.desktop)){

const byId=id=>document.getElementById(id);
const all=selector=>[...document.querySelectorAll(selector)];
const lookup=new Map(catalog.map(x=>[x.id,x]));
const fields={purpose:'Purpose',industry:'Industry',style:'Visual language',layout:'Layout',interaction:'Interaction',density:'Content density',motion:'Motion',audience:'Audience',goal:'Goal'};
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
try{saved=new Set(JSON.parse(localStorage.getItem(storeKey)||'[]').filter(id=>lookup.has(id)))}catch{}
const searchText=x=>[x.id,x.task,x.routes.map(r=>r.label).join(" "),x.title,x.sector,x.keywords,x.collection,x.rationale,x.description,...Object.keys(notes).map(key=>x[key])].join(' ').toLowerCase();
const index=new Map(catalog.map(x=>[x.id,searchText(x)]));
const select=key=>byId(key+'Filter');
text('edition',catalog.length+' distinct concepts · '+new Set(catalog.map(x=>x.collection)).size+' collections');
const upgraded=catalog.filter(x=>x.scope==='Full website'&&Number(x.id)<=20).length;
const added=catalog.filter(x=>x.scope==='Full website'&&Number(x.id)>20).length;
text('counts',upgraded+' upgraded sites · '+added+' new sites · '+(catalog.length-upgraded-added)+' original concepts');
const sectorPicker=byId('sector');
sectorPicker.add(new Option('All sectors ('+catalog.length+')',''));
for(const sector of [...new Set(catalog.map(x=>x.sector))].sort()){
  const count=catalog.filter(x=>x.sector===sector).length;
  sectorPicker.add(new Option(sector+' ('+count+')',sector));
}
sectorPicker.onchange=refresh;
for(const group of ['',...new Set(catalog.map(x=>x.collection))]){
  const btn=element('button',byId('collections'),group||'All designs');
  btn.dataset.group=group;
  btn.onclick=()=>{collection=group;refresh()};
}
for(const [k,label] of Object.entries(fields)){
  const s=element('select',element('label',byId('panel'),label));
  s.id=k+'Filter';s.add(new Option('Any',''));
  for(const value of [...new Set(catalog.map(x=>x[k]))].sort())s.add(new Option(value,value));
  s.onchange=refresh;
}
function filterCount(){return Object.keys(fields).filter(k=>select(k).value).length}
function refresh(){page=1;render()}
function render(){
  const tokens=query.value.trim().toLowerCase().split(/\s+/);
  const matches=catalog.filter(x=>(!sectorPicker.value||sectorPicker.value===x.sector)&&(!interior||x.interior)&&(!only||saved.has(x.id))&&(!collection||x.collection===collection)
    &&tokens.every(t=>index.get(x.id).includes(t))
    &&Object.keys(fields).every(k=>!select(k).value||select(k).value===x[k]));
  for(const k of Object.keys(fields)){
    const eligible=new Set(catalog.filter(x=>(!sectorPicker.value||x.sector===sectorPicker.value)&&
      (!collection||x.collection===collection)&&(!only||saved.has(x.id))&&
      (!interior||x.interior)&&tokens.every(t=>index.get(x.id).includes(t))&&
      Object.keys(fields).every(key=>key===k||!select(key).value||select(key).value===x[key])).map(x=>x[k]));
    for(const option of select(k).options){
      option.disabled=Boolean(option.value)&&!option.selected&&!eligible.has(option.value);
      option.hidden=option.disabled;
    }
  }
  const pages=Math.max(1,Math.ceil(matches.length/limit));
  page=Math.min(page,pages);
  for(const btn of all('#collections button'))press(btn,btn.dataset.group===collection);
  text('filters',filterCount()?'Filters ('+filterCount()+')':'Filters');
  press(favorites,only);
  text('status',matches.length?matches.length+' of '+catalog.length+' designs':'No matches. Reset to see all designs.');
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
}
function save(x){
  saved.has(x.id)?saved.delete(x.id):saved.add(x.id);
  try{localStorage.setItem(storeKey,JSON.stringify([...saved]))}catch{}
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
    const btn=element('button',options);mark(btn,x);btn.onclick=()=>{save(x);mark(btn,x)};
    element('button',options,'Remove').onclick=()=>{pair(x);compare();byId('closeCompare').focus()};
    fillNotes(element('dl',col),x);
  }
  if(!box.open)box.showModal();
}
function routeHash(x,i){return '#design-'+x.id+(i?'/'+(i+1):'')}
function displayRoute(i,link=true,state=""){
  const x=current;
  const item=x.routes[i];
  byId('route').value=String(i);
  byId('full').href=path(x)+item.path+(state?'#'+state:'');
  const hash=routeHash(x,i)+(state?'/'+state:'');
  byId('permalink').href=hash;
  byId('permalink').hidden=Boolean(item.requiresDraft);
  byId('full').hidden=Boolean(item.requiresDraft);
  text('linkStatus',item.requiresDraft?'Session view':'');
  if(link)updateHash(hash);
}
function jump(i,link=true,state=""){
  displayRoute(i,link,state);
  frame.src=byId('full').href;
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
      return routePath(here)===routePath(target)&&(!target.hash||here.hash===target.hash||(!here.hash&&target.hash==='#home'))&&here.search===target.search;
    });
    if(i>=0)displayRoute(i,true,numericState(current,i,here.hash.slice(1)));
  }catch{/* Direct file URLs may isolate documents. The explicit selector still works. */}
}
frame.onload=()=>{
  syncRoute();
  try{frame.contentWindow.addEventListener('hashchange',syncRoute);frame.contentWindow.addEventListener('popstate',syncRoute)}catch{}
};
function preview(x,link=true,i=0,state=""){
  current=x;
  text('heading',x.title);frame.title='Interactive preview of '+x.title;
  byId('routeBar').hidden=x.routes.length<2;
  byId('route').replaceChildren(...x.routes.map((r,n)=>{
    const option=new Option(r.label+(r.requiresDraft?' · finish plan first':''),String(n));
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
  const [id,num,state]=location.hash.replace(/^#design-/,'').split('/');
  const x=lookup.get(id);
  const wanted=x?.routes[Number(num)-1];
  if(wanted?.requiresDraft)preview(x,true,x.routes.findIndex(r=>r.path.endsWith('#plan')));
  else if(x)preview(x,false,wanted?Number(num)-1:0,state);
  else if(viewer.open)viewer.close();
}
viewer.onclose=()=>{
  frame.removeAttribute('src');updateHash('');
  if(fromCompare){compare();byId('closeCompare').focus();fromCompare=false}
  else if(only&&!saved.has(current.id)){render();favorites.focus()}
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
function chosen(){return [...saved].map(id=>{const x=lookup.get(id);return x.id+' · '+x.title+' — '+[x.sector,x.style,x.goal,x.layout,x.interaction].join(' / ')})}
function briefOpen(){
  const list=byId('shortlist');list.replaceChildren();
  for(const title of chosen())element('li',list,title);
  if(!saved.size)list.textContent='Your shortlist is empty. Use Save on any design to include it.';
  brief.showModal();
}
function downloadBrief(){
  const a=document.createElement('a');
  const lines=['DESIGN BRIEF','Shortlist',...chosen(),'Visitor goals',byId('intent').value,'Design preferences',byId('notes').value];
  a.href=URL.createObjectURL(new Blob([lines.join('\n\n')],{type:'text/plain;charset=utf-8'}));
  a.download='design-brief.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
function turn(delta){page+=delta;render();byId('browse').focus();byId('browse').scrollIntoView()}
on('prev',()=>turn(-1));on('next',()=>turn(1));
on('wide',()=>{grid.classList.remove('phone');interior=false;refresh()});
on('narrow',()=>{grid.classList.add('phone');interior=false;refresh()});
on('interiors',()=>{grid.classList.remove('phone');interior=true;refresh()});
on('reset',()=>{
  for(const key of Object.keys(fields))select(key).value='';
  sectorPicker.value='';only=false;collection='';interior=false;grid.classList.remove('phone');query.value='';refresh();
});
on('filters',()=>{
  const panel=byId('panel');panel.hidden=!panel.hidden;
  byId('filters').setAttribute('aria-expanded',String(!panel.hidden));
});
on('favorites',()=>{only=!only;refresh()});
on('openBrief',briefOpen);on('compare',compare);on('closeCompare',()=>box.close());
on('saveCurrent',()=>save(current));query.oninput=refresh;
window.addEventListener('hashchange',route);
Object.assign(window,{size,downloadBrief,viewer,brief:byId("brief")});
render();
byId('directory')?.remove();
document.documentElement.classList.add('interactive');
route();
}
