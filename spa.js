// Supply verified details before launch. Prices include currency and duration.
const spa = { email:'', phone:'', address:'', hours:'', instagram:'', facebook:'', bookingUrl:'', giftUrl:'', prices:[], reviews:[] };
const $ = q => document.querySelector(q);
const nav = $('nav'), menu = $('#toggle'), modal = $('dialog'), form = $('form'), select = $('select'), date = $('input');
function toggle(open) {
  menu.setAttribute('aria-expanded', open);
  nav.classList.toggle('open',open);
}
menu.onclick = () => toggle(!nav.classList.contains('open'));
document.addEventListener('click', e => { if (!menu.contains(e.target)) toggle(false); });
document.addEventListener('keydown', e => { if(e.key==='Escape' && nav.classList.contains('open')) {toggle(false);menu.focus();} });
function highlight(){
  let active = 'home';
  for(const id of ['about','services','contact']) if($('#'+id).getBoundingClientRect().top < 130) active=id;
  if(innerHeight+scrollY>=document.documentElement.scrollHeight-2)active='contact';
  nav.querySelectorAll('a').forEach(a=>a.hash==='#'+active?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
}
addEventListener('scroll',highlight,{passive:true});highlight();
const choices = [...document.querySelectorAll('article,details')];
choices.forEach((card,i)=>select.add(new Option(card.querySelector('h3,summary').textContent,i)));
function refresh(){
  $('#description').textContent=choices[select.value].querySelector('p').textContent;
  $('#price').textContent=spa.prices[select.value] || 'Pricing coming soon';
  $('output').textContent='';
}
select.onchange=refresh;
date.onchange=()=>{ $('output').textContent=''; };
document.querySelectorAll('[data-book],[data-gift]').forEach(button=>button.onclick=()=>{
  const gift=button.hasAttribute('data-gift');
  if(gift && spa.giftUrl){ location.assign(spa.giftUrl);return; }
  $('#title').textContent=gift?'Gift Cards':'Plan your visit';
  form.hidden=gift; $('#gift').hidden=!gift;
  select.value=button.dataset.book||'0';
  const now=new Date();
  date.min=new Date(+now-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
  $('#notice').textContent=spa.bookingUrl?'Continue to our booking calendar to confirm availability.':spa.email?'Send your request by email. Please wait for confirmation.':'Online booking is not open yet. Save a draft to your device. This will not reserve an appointment.';
  $('form button').textContent=spa.bookingUrl?'Continue to booking':spa.email?'Open email':'Save request';
  refresh();modal.showModal();
});
$('.close').onclick=()=>modal.close();
$('#gift button').onclick=()=>{modal.close();location.hash='services';};
modal.onclick=e=>{
  const r=modal.getBoundingClientRect();if(e.target===modal && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))modal.close();};
form.onsubmit=e=>{
  e.preventDefault();
  const text=['Time and Stone Thai Spa',select.selectedOptions[0].text,'Preferred date: '+date.value,'Request only — not confirmed.'].join('\n');
  if(spa.bookingUrl){location.assign(spa.bookingUrl);return;}
  if(spa.email){location.href='mailto:'+spa.email+'?subject=Appointment%20request&body='+encodeURIComponent(text);return;}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));a.download='time-and-stone-request.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  $('output').textContent='Draft prepared. No appointment has been booked.';
};
if(spa.hours)$('#hours').textContent=spa.hours;
if(spa.address)$('#address').textContent=spa.address;
if(spa.phone||spa.email)$('#reach').textContent='';
for(const [name,url] of [[spa.email,'mailto:'+spa.email],[spa.phone,'tel:'+spa.phone],['Instagram',spa.instagram],['Facebook',spa.facebook]]){
  if(name && url){const a=document.createElement('a');a.href=url;a.textContent=name;$('#reach').append(a);}
}
for(const {quote,name} of spa.reviews){
  const block=document.createElement('blockquote');block.textContent='“'+quote+'” — '+name;
  $('#reviews div:last-child').append(block);$('#reviews').hidden=false;
}
