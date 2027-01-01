// Portfolio Hub motion: progressive enhancement; native scrolling stays intact.
function initHubMotion(){
 const page=document.querySelector('main.portfolio:not(.case)');
 if(!page||!('IntersectionObserver' in window))return;
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
 if(reduce.matches)return;
 const selections=[
  ['.intro > div','from-left',0],['.intro-image','from-right',100],
  ['.experience-section > h2','rise',0],['.experience-intro','rise',65],
  ['.story > img','from-left',0],['.story > div','from-right',100],
  ['.exp-grid > .exp','rise',0],
  ['.portfolio-invitation > .brand-plaque','from-left',0],['.portfolio-invitation > div:last-child','from-right',100]
 ];
 const items=[];
 for(const [selector,direction,delay] of selections){
  page.querySelectorAll(selector).forEach((item,index)=>{
   item.classList.add('hub-motion-item');
   item.dataset.hubMotion=direction;
   item.style.setProperty('--hub-delay',String(delay+Math.min(index%3,2)*65)+'ms');
   items.push(item);
  });
 }
 const observer=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('hub-motion-in');observer.unobserve(entry.target);}});
 },{threshold:.1,rootMargin:'0px 0px -3% 0px'});
 page.classList.add('hub-motion-ready');
 items.forEach(item=>observer.observe(item));
 page.addEventListener('focusin',event=>{const item=event.target.closest('.hub-motion-item');if(item){item.classList.add('hub-motion-in');observer.unobserve(item);}});
 reduce.addEventListener?.('change',()=>{if(reduce.matches){observer.disconnect();page.classList.remove('hub-motion-ready');items.forEach(item=>item.classList.add('hub-motion-in'));}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initHubMotion,{once:true});else initHubMotion();
