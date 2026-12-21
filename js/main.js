// Only enter approved business details. Treatment keys correspond to Services anchors.
const spa = {
  bookingUrl:'', giftUrl:'', address:'', hours:'', phone:'', email:'',
  mapEmbed:'', directions:'', instagram:'', facebook:'',
  treatments:{} // Each entry accepts a bookingUrl and rates as [duration, price] pairs.
};
const $ = selector => document.querySelector(selector);
const nav = $('#navigation'), toggle = $('#toggle');
function menu(open) {
  toggle.setAttribute('aria-expanded',String(open));
  nav.classList.toggle('open',open);
  if(open) nav.querySelector('a').focus({preventScroll:true});
}
toggle.onclick=()=>menu(!nav.classList.contains('open'));
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && nav.classList.contains('open')) {
    menu(false);
    toggle.focus();
  }
});
document.addEventListener('click',event=>{if(!toggle.contains(event.target))menu(false)});
document.addEventListener('focusin',event=>{
  if(!event.target.closest('header')) menu(false);
});
matchMedia('(min-width:1000px)').addEventListener('change',()=>menu(false));
function markPage(){
  const home=nav.querySelector('[href="index.html"]');
  if(!$('#contact'))return;
  const contact=nav.querySelector('[href="index.html#contact"]');
  const atContact=location.hash==='#contact';
  (atContact?home:contact).removeAttribute('aria-current');
  (atContact?contact:home).setAttribute('aria-current',atContact?'location':'page');
}
markPage();
addEventListener('hashchange',markPage);
for(const a of document.querySelectorAll('[data-book]')){
  const key=a.dataset.book;
  const target=spa.treatments[key]?.bookingUrl || spa.bookingUrl;
  if(target)a.href=target;
  if(key)a.setAttribute('aria-label','Book Treatment — '+a.closest('article').querySelector('h2').textContent);
}
for(const dl of document.querySelectorAll('[data-rate]')){
  const rates=spa.treatments[dl.dataset.rate]?.rates;
  if(!rates?.length)continue;
  dl.replaceChildren();
  for(const [duration,price] of rates){
    const dt=document.createElement('dt'),dd=document.createElement('dd');
    dt.textContent=duration;dd.textContent=price;dl.append(dt,dd);
  }
}
if(spa.giftUrl && $('#purchase')){
  $('#availability').hidden=true;
  $('#purchase').href=spa.giftUrl;
  $('#purchase').textContent='Purchase a Gift Card';
}
function addLink(parent,label,url){
  const a=document.createElement('a');a.href=url;a.textContent=label;a.className='cta secondary-button';parent.append(a);
}
for(const info of document.querySelectorAll('[data-info]')){
  if(spa.address||spa.hours)info.replaceChildren();
  for(const value of [spa.address,spa.hours])if(value){
    const p=document.createElement('p');p.textContent=value;info.append(p);
  }
  if(spa.phone)addLink(info,'Call Us · '+spa.phone,'tel:'+spa.phone.replace(/[^+0-9]/g,''));
  if(spa.email)addLink(info,spa.email,'mailto:'+spa.email);
  if(spa.address && spa.directions)addLink(info,'Get Directions',spa.directions);
  if(spa.instagram)addLink(info,'Instagram',spa.instagram);
  if(spa.facebook)addLink(info,'Facebook',spa.facebook);
}
if($('#booking')){
  if(spa.bookingUrl){
    $('#booking-note').textContent='Choose your preferred time in our booking calendar.';
    addLink($('#booking'),'Book Now',spa.bookingUrl);
  }
  if(spa.address && spa.mapEmbed){
    const map=document.createElement('iframe');
    map.title='Time and Stone Thai Spa location';map.loading='lazy';map.src=spa.mapEmbed;
    $('#contact').firstElementChild.append($('#booking'));
    $('#contact').append(map);
  }
}
