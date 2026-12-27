const titles=["Bitcoin forecasts", "Market Lab", "Websites"], details=["<h3>Can past prices predict tomorrow\u2019s return?</h3><p>In our course project, we tested a Bitcoin model using momentum and trailing volatility. On unseen data from 2024\u20132025, it fell short of the historical mean for next-day returns.</p><p>Volatility was a separate question. An exponentially weighted forecast improved on the rolling estimate in the same period.</p>", "<h3>Harbor Quarter</h3><p>Buy the shipyard\u2019s commercial paper in a simulated money market. The shipyard owes you $10,000 in 60 days. What happens if it can\u2019t refinance?</p><p>At a purchase price of $9,918.48, full repayment earns $81.52. With assumed recovery of 70%, you get back $7,000 and lose $2,918.48. These are fictional outcomes.</p>", "<h3>waterstop.id</h3><p>I designed and built a three-language site for a waterproofing supplier in Batam. Interactive 3D scenes show the products, each with a direct WhatsApp enquiry option.</p><h3>INTI Kepri</h3><p>I designed the interface and built the front end, including SEO. Vincent Yongky Pratama built the infrastructure and content management system.</p>"], design="Signal Shell";
const $=s=>document.querySelector(s), modal=$('dialog'), story=$('#story');
$('#close').onclick=()=>modal.close();
function show(name,html){
 $('#heading').textContent=name;
 story.innerHTML=html;
 if(!modal.open) modal.showModal();
 $('#close').focus();
 modal.scrollTop=0;
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b)return;
 if(b.hasAttribute('data-open')){
  const i=b.dataset.open;
  show(titles[i],details[i]+'<button class="primary" data-contact>Get in touch</button>');
 }
 if(b.hasAttribute('data-contact')){
 show('Design preferences','<p>Demo only. Nothing is sent or saved. Choose what you’d like to discuss.</p><h3>'+design+'</h3>'+['Layout','Typography','Interaction'].map(s=>'<label><input type="checkbox" value="'+s+'"> '+s+'</label>').join('')+'<button class="primary" id="draft">Preview note</button><output aria-live="polite"></output>');
 $('#draft').onclick=()=>{
 const picks=Array.from(story.querySelectorAll(':checked'),x=>x.value.toLowerCase());
 $('output').textContent=picks.length?'Hi Albert, I like '+design+'. Can we discuss the '+picks.join(' / ')+' for my site?':'Pick at least one detail above.';
 };
 story.onchange=()=>{if($('output')) $('output').textContent=''};
 }
});

const files=[...document.querySelectorAll('nav button')];
files.forEach((b,i)=>b.onclick=()=>{
 files.forEach(x=>x.setAttribute('aria-pressed',x===b));
 $('#inspect').href='research-md.html#!claim='+i;$('#path').textContent='cat ./'+b.lastChild.textContent.trim();
 $('section').innerHTML='<h2>'+titles[i]+'</h2>'+details[i];
});
document.addEventListener('keydown',e=>{if(files.includes(document.activeElement)&&!modal.open&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&/^[123]$/.test(e.key))files[e.key-1].click()});
