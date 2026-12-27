import {readFileSync,writeFileSync,readdirSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const sectors=JSON.parse(readFileSync('sectors.json','utf8'));
for(const [i,s] of sectors.entries()){
  assert(s.start>=101&&s.start<=s.end&&s.name&&s.terms);
  if(i>0)assert(sectors[i-1].end<s.start,'Overlapping sector ranges');
}
const dir='site/variants/';
const ids=readdirSync(dir).sort((a,b)=>Number(a)-Number(b));
const titles=new Set(), hashes=new Set();
const items=ids.map(id=>{
  const read=name=>readFileSync(dir+id+'/'+name);
  const x=JSON.parse(read('manifest.json'));
  assert(/^([0-9]{2}|[1-9][0-9]{2,})$/.test(id)&&Number(id)>0&&x.id===id,id);
  assert.equal(x.schemaVersion,2);
  for(const key of 'title style audience goal strengths tradeoffs rationale purpose industry layout interaction density motion visualLanguage accessibility mobileNotes desktopNotes collection'.split(' ')){
    assert(typeof x[key]==='string'&&x[key].trim(),id+' '+key);
  }
  assert.deepEqual(x.devices,['Desktop','Mobile']);
  assert(Array.isArray(x.references)&&(+id<=20||x.references.length>0),id+' references');
  for(const ref of x.references)assert(/^https?:\/\//.test(ref),id+' reference');
  assert(!titles.has(x.title.toLowerCase()),id+' duplicate title');
  titles.add(x.title.toLowerCase());
  for(const name of [x.desktop,x.mobile]){
    assert(/^[\w.-]+\.(png|webp|jpe?g)$/i.test(name));
    assert(read(name).length>1000,id+' screenshot');
  }
  const sector=sectors.find(s=>+id>=s.start&&+id<=s.end);
  if(+id>=101)assert(sector,id+' sector missing');
  x.sector=sector?.name||'General studies';
  x.keywords=[x.keywords||'',sector?.terms||''].join(' ').trim();
  for(const k of ['desktop','mobile',...(x.interior?['interior']:[])]){
    const thumb=x.thumbs[k];
    assert(thumb==='thumb-'+k+'.webp'&&read(thumb).toString('ascii',8,12)==='WEBP',id+' thumb '+k);
  }
  const full=x.scope==='Full website';
  assert(full||(+id<=20&&x.scope==='Original concept'),id+' invalid scope');
  assert(Array.isArray(x.routes)&&x.routes.length>=(full?4:1),id+' routes');
  const paths=new Set();
  for(const {path,label} of x.routes){
    assert(label?.trim()&&/^[a-z0-9_./-]+\.html(?:[?#][a-z0-9_./?=&%-]*)?$/i.test(path)&&!path.startsWith('/')&&!path.includes('..'),id+' unsafe route '+path);
    assert(existsSync(dir+id+'/'+path.split(/[?#]/)[0]),id+' missing route '+path);
    assert(!paths.has(path),id+' repeated route');
    paths.add(path);
  }
  if(x.routes.some(r=>r.requiresDraft)){
    assert(x.routes.some(r=>!r.requiresDraft&&r.path.endsWith(x.draftStart||'#plan')),id+' missing draft entry');
  }
  if(full){
    assert(/^[\w.-]+\.(png|webp|jpe?g)$/i.test(x.interior)&&read(x.interior).length>1000,id+' interior image');
    assert(!read(x.interior).equals(read(x.desktop)),id+' repeated image');
    assert(Number.isInteger(x.interiorRoute)&&x.interiorRoute>0&&x.routes[x.interiorRoute],id+' interior route');
    const ledger=JSON.parse(read('verification.json'));
    assert(ledger.id===id&&ledger.flow?.length>15&&ledger.features?.length>=2,id+' task and features');
    for(const width of [390,1440]){
      for(const path of paths)assert(ledger.views.some(v=>v.path===path&&v.width===width&&v.pass===true),id+' '+path+' '+width);
      assert(ledger.tasks.some(t=>t.width===width&&t.pass===true),id+' task '+width);
    }
    for(const key of ['keyboard','reducedMotion','offline','consoleClean','localOnly'])assert(ledger[key]===true,id+' '+key);
  }
  const html=read('index.html').toString();
  if(+id>=141&&+id<=160){
    for(let i=0;i<4;i++)assert(existsSync(dir+id+'/'+i+'.svg'),id+' missing product illustration');
  }
  const hash=createHash('sha256').update(html).digest('hex');
  assert(!hashes.has(hash),id+' identical page');
  hashes.add(hash);
  for(const [,path] of html.matchAll(/\b(?:src|href)=["']([^"']+)["']/gi)){
    if(path.startsWith('#')||path.startsWith('data:'))continue;
    if(path==='../../index.html'&&existsSync('site/index.html'))continue; // Back to the gallery when scripts are disabled.
    if(id==='154'&&path==='${work[j]}.svg#paper')continue;
    if(path==='./${i}.svg'){
      for(const i of [0,1,2])assert(existsSync(dir+id+'/'+i+'.svg'),id+' missing illustration');
      continue;
    }
    assert(!path.includes('..')&&existsSync(dir+id+'/'+path),id+' '+path);
  }
  return x;
});
for(let n=1;n<=20;n++)assert(ids.includes(String(n).padStart(2,'0')));
const source='const catalog = '+JSON.stringify(items,null,2)+';\n';
if(process.argv.includes('--write'))writeFileSync('site/catalog.js',source);
else assert(readFileSync('site/catalog.js','utf8')===source,'Run node catalog.mjs --write');
console.log('Checked '+items.length+' unique entries and local assets.');

// Pre-render the first page and direct links to every entry. The interactive
// controls only replace them after the application successfully renders.
const template=readFileSync('gallery.template.html','utf8');
const version=createHash('sha256').update(template).update(source)
  .update(readFileSync('site/gallery.js')).update(readFileSync('site/gallery.css'))
  .digest('hex').slice(0,16);
const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const cards=items.slice(0,12).map(x=>`<article><a class="cover" href="variants/${x.id}/index.html"><img loading="lazy" width="780" height="500" src="variants/${x.id}/${x.thumbs.desktop}" alt="${escapeText(x.title)}"></a><div class="info"><small>${x.id} / ${escapeText(x.industry)}</small><h2><a href="variants/${x.id}/index.html">${escapeText(x.title)}</a></h2><p>${escapeText(x.rationale)}</p></div></article>`).join('\n');
const links=items.map(x=>`<li><a href="variants/${x.id}/index.html">${x.id} · ${escapeText(x.title)}</a></li>`).join('\n');
const home=template.replaceAll('@VERSION@',version).replaceAll('@COUNT@',String(items.length))
  .replace('@CARDS@',()=>cards).replace('@LINKS@',()=>links);
if(process.argv.includes('--write'))writeFileSync('site/index.html',home);
else assert(readFileSync('site/index.html','utf8')===home,'Rebuild the homepage with node catalog.mjs --write');
