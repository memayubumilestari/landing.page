(() => {
  const cards=[...document.querySelectorAll('.activities:not(.always-open) article')];
  cards.forEach((card,i)=>{
    const h=card.querySelector('h3'), p=card.querySelector('p');
    const b=document.createElement('button');
    b.textContent=h.textContent;
    h.replaceChildren(b);
    p.id='activity-'+i;
    b.setAttribute('aria-controls',p.id);
    function toggle(open){
      p.hidden=!open;
      b.setAttribute('aria-expanded',String(open));
      card.classList.toggle('active',open);
    }
    toggle(i===0);
    b.onclick=()=>toggle(p.hidden);
    card.querySelector('img').onclick=()=>b.click();
  });
})();

// Progressive enhancement: reveal each story as it enters the viewport.
// Keep native scroll, keyboard interactions and reduced-motion preferences intact.
function initCaseMotion() {
  const page=document.querySelector('.case');
  if(!page||!('IntersectionObserver' in window)) return;
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
  if(reduce.matches) return;
  const sequence=[
    ['.opening > div','from-left',0],
    ['.opening .overview','from-right',95],
    ['.context > p','from-left',0],
    ['.context > div','from-right',110],
    ['#stories > h2','rise',0],
    ['.activities article','rise',0],
    ['.closing .brand-plaque','from-left',0],
    ['.closing > div:last-child','from-right',110]
  ];
  const items=[];
  for(const [selector,direction,delay] of sequence){
    page.querySelectorAll(selector).forEach((el,index)=>{
      el.classList.add('motion-item');
      el.dataset.motion=direction;
      el.style.setProperty('--motion-delay',String(delay+Math.min(index,2)*55)+'ms');
      items.push(el);
    });
  }
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.isIntersecting){
        entry.target.classList.add('motion-in');
        observer.unobserve(entry.target);
      }
    }
  },{threshold:.12,rootMargin:'0px 0px -3% 0px'});
  page.classList.add('motion-ready');
  items.forEach(item=>observer.observe(item));
  // Give focused and hash-linked content a visible entrance even on rapid keyboard/anchor navigation.
  page.addEventListener('focusin',event=>{
    const el=event.target.closest('.motion-item');if(el){el.classList.add('motion-in');observer.unobserve(el);}
  });
  const hero=page.querySelector('.opening');
  const image=hero?.querySelector('.overview');
  let queued=false;
  function glide(){
    queued=false;
    if(!image||reduce.matches||window.innerWidth<=660) return;
    const bounds=hero.getBoundingClientRect();
    // Less than 18px of drift, no scroll speed manipulation.
    const progress=Math.max(0,Math.min(1,(window.innerHeight-bounds.top)/(window.innerHeight+bounds.height)));
    image.style.setProperty('--hero-glide',(-18*progress).toFixed(2)+'px');
  }
  function schedule(){if(!queued){queued=true;requestAnimationFrame(glide);}}
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule,{passive:true});
  reduce.addEventListener?.('change',()=>{
    if(reduce.matches){observer.disconnect();items.forEach(el=>el.classList.add('motion-in'));page.classList.remove('motion-ready');}
  });
  schedule();
}
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",initCaseMotion,{once:true});
else initCaseMotion();
