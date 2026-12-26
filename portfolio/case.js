(() => {
  const album = document.querySelector('.album');
  const picks = [...album.querySelectorAll('.picks button')];
  const main = album.querySelector('img');
  let current = 0;
  function select(index) {
    current = (index + picks.length) % picks.length;
    const pick = picks[current];
    main.src = pick.firstElementChild.src;
    main.alt = pick.firstElementChild.alt;
    album.querySelector('span').textContent = (current+1)+' / '+picks.length+' · '+pick.dataset.label;
    picks.forEach(b=>b.setAttribute('aria-pressed',String(b===pick)));
  }
  picks.forEach((b,i)=>b.onclick=()=>select(i));
  album.querySelectorAll('.controls button').forEach((b,i)=>b.onclick=()=>select(current+(i?1:-1)));
  album.onkeydown=e=>{
    if (['ArrowLeft','ArrowRight'].includes(e.key)) {
      e.preventDefault();
      select(current+(e.key==='ArrowLeft'?-1:1));
    }
  };
  let start;
  album.ontouchstart=e=>start=e.touches[0];
  album.ontouchend=e=>{
    if(!start)return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-start.clientY))select(current+(dx<0?1:-1));
    start=null;
  };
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
