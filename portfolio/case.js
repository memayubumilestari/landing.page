(() => {
  const cards=[...document.querySelectorAll('.activities article')];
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
