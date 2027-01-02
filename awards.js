// Add a record here for each new award. Use cup, medal, laurel or report.
const awards = [
  { id:'rotman', title:'Rotman Capital Markets', result:'1st of 40 teams', icon:'cup',
    detail:'My team earned a 36% simulated return over four months. We traded equities, ETFs, options and futures while keeping portfolio beta within the competition limits.' },
  { id:'cpp', title:'CPP Investments', result:'Top five of 40+ teams', icon:'medal', project:'buyout',
    detail:'In the buyout case, we compared two acquisition targets and tested how much debt each business could sustain in a downturn.' },
  { id:'fidelity', title:'Fidelity Investments Canada', result:'Finalist', icon:'laurel', project:'fidelity',
    detail:'Our proposal combined predictive analytics and chatbot support to help visitors become customers. We projected a 20% increase in conversion over 12 months.' },
  { id:'cpa', title:'CPA Ontario', result:'Intercollegiate case', icon:'report',
    detail:'The competition required a nomination to enter. I recommended against a proposed funding method after testing its net present value, break-even point and sensitivity to the assumptions.' }
];

(() => {
  const finance = document.documentElement.dataset.view==='finance';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const deck = document.querySelector('[data-awards]');
  if(!deck)return;
  window.applyRecordText('awards',awards);
  const star = '<path d="M0 -12 3 -4 12 -3 5 3 7 12 0 7 -7 12 -5 3 -12 -3 -3 -4Z"/>';
  const drawings = {
    cup:'<path d="M31 24H89M34 29H86C85 51 80 68 60 75C40 68 35 51 34 29ZM38 54Q11 53 14 33H34M82 54Q109 53 106 33H86M56 75V83Q56 88 44 91H76Q64 88 64 83V75M40 96H80V101H40Z"/><path opacity=".6" d="M41 35Q42 59 53 65M79 35Q78 59 67 65"/><g transform="translate(60 47) scale(.72)">'+star+'</g>',
    medal:'<path d="M30 16H52L66 40M90 16H68L52 43M30 16L47 46M90 16L73 46M38 16L53 43M82 16L67 43"/><circle cx="60" cy="70" r="29"/><circle cx="60" cy="70" r="23"/><g transform="translate(60 70) scale(1.25)">'+star+'</g>',
    report:'<path d="M29 99V20H73L91 38V99ZM73 20V38H91M40 36H58M40 85H80M44 79V67H51V79M57 79V61H64V79M70 79V54H77V79M40 57L53 48 60 51 78 41M70 41H78V49"/>',
    laurel:'<g transform="translate(60 57) scale(1.55)">'+star+'</g>'
  };
  const branch = '<path d="M65 99C30 88 21 54 39 25"/>' +
    [[33,39,-8],[30,52,-28],[32,65,-46],[38,77,-61],[47,87,-76]].map(([x,y,r]) =>
      '<path transform="translate('+x+' '+y+') rotate('+r+')" d="M0 0Q-12 -4 -9 -18Q0 -10 0 0ZM0 0Q1 -13 10 -14Q9 -5 0 0Z"/>').join('');
  drawings.laurel += branch + '<g transform="translate(120 0) scale(-1 1)">'+branch+'</g>';
  function emblem(key) {
    return '<svg class="emblem" viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+
      '<circle cx="60" cy="60" r="57" opacity=".28" stroke-width=".8" stroke-dasharray="1 4"/>'+(drawings[key] || drawings.laurel)+'</svg>';
  }
  const modal=document.createElement('dialog');
  modal.className='ap-dialog recognition';
  modal.setAttribute('aria-labelledby','award-name');
  modal.innerHTML='<button class="ap-close" aria-label="Close result"></button><div class="seal"></div><p class="placing"></p><h2 id="award-name"></h2><p class="detail"></p><a class="text-link">Read the case</a>';
  // Only the start and finish are known. The dashed connector does not imply a monthly series.
  const chart=document.createElement('figure');
  chart.className='return-chart';
  chart.innerHTML=`<figcaption>Simulated portfolio return</figcaption>
    <svg viewBox="0 0 320 122" role="img" aria-label="Starting return 0%. Final simulated return plus 36% after four months.">
      <defs><linearGradient id="gain" x1="0" y1="1" x2="1" y2="0">
        <stop stop-color="#96ceef"/><stop offset="1" stop-color="#f5cf82"/>
      </linearGradient></defs>
      <path d="M14 26H306 M14 58H306 M14 90H306" stroke="currentColor" opacity=".14"/>
      <path d="M14 90L306 26" stroke="url(#gain)" stroke-width="2.4" stroke-dasharray="6 4"/>
      <circle cx="14" cy="90" r="4" fill="#96ceef"/>
      <circle cx="306" cy="26" r="10" fill="#f5cf82" opacity=".13"/>
      <circle cx="306" cy="26" r="4.5" fill="#f5cf82"/>
      <g font-size="15" font-weight="600"><text x="10" y="75" fill="#b8e4ff">0%</text><text x="310" y="15" fill="#f5cf82" text-anchor="end">+36%</text></g>
      <g font-size="13" fill="#b4bfcd"><text x="10" y="114">Start</text><text x="310" y="114" text-anchor="end">Month 4</text></g>
    </svg>`;
  modal.querySelector('.detail').after(chart);
  document.body.append(modal);
  modal.querySelector('button').onclick=()=>modal.close();
  modal.addEventListener('click',e=>{
    const b=modal.getBoundingClientRect();
    if (e.target===modal && (e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)) modal.close();
  });
  const holder=document.createDocumentFragment();
  awards.forEach((item,i)=>{
    const card=document.createElement('button');
    card.type='button';
    card.className='award';
    card.dataset.icon=item.icon;
    card.setAttribute('aria-haspopup','dialog');
    card.innerHTML='<span class="face"><span class="foil" aria-hidden="true"></span>'+emblem(item.icon)+'<span class="placing"></span><span class="award-title"></span><span class="card-tip" aria-hidden="true">+</span></span>';
    card.querySelector('.placing').textContent=item.result;
    card.querySelector('.award-title').textContent=item.title;
    card.onclick=()=>{
      modal.querySelector('.seal').innerHTML=emblem(item.icon);
      modal.querySelector('.placing').textContent=item.result;
      modal.querySelector('h2').textContent=item.title;
      modal.querySelector('.detail').textContent=item.detail;
      const link=modal.querySelector('a');
      link.hidden=!item.project;
      if (item.project) link.href='projects.html'+(finance?'?view=finance':'')+'#'+item.project;
      chart.hidden=item.id!=='rotman';
      modal.dataset.icon=item.icon;
      modal.showModal();
      modal.scrollTop=0;
    };
    holder.append(card);
  });
  deck.append(holder);
  if(!finance){
    // Group by the actual wrapped rows, then fan each row around its own middle.
    const arrange=()=>{
      const rows=new Map();
      for(const card of deck.children){
        if(!rows.has(card.offsetTop)) rows.set(card.offsetTop,[]);
        rows.get(card.offsetTop).push(card);
      }
      for(const row of rows.values()) row.forEach((card,i)=>{
        const side=i-(row.length-1)/2;
        card.style.setProperty('--tilt', side * (row.length>2?3:2)+'deg');
        card.style.setProperty('--drop',Math.abs(side)*13+'px');
      });
    };
    arrange();
    new ResizeObserver(arrange).observe(deck);
    const enter=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting) return;
      enter.disconnect();
      const middle=deck.getBoundingClientRect().left+deck.clientWidth/2;
      if(!reduced.matches) [...deck.children].forEach((card,i)=>{
        const dx=middle-card.getBoundingClientRect().left-card.offsetWidth/2;
        card.animate([
          {transform:'translate('+dx*.85+'px, 26px) scale(.84) rotate('+(-dx*.012)+'deg)',opacity:0},
          {opacity:1,offset:.25},
          {transform:'translate(0,-5px) scale(1.012)',offset:.8},
          {transform:'none'}
        ],{duration:940,delay:i%4*52,fill:'backwards',easing:'cubic-bezier(.16,.7,.21,1)'});
      });
    },{rootMargin:'0px 0px -5%'});
    enter.observe(deck);
    const contact=document.querySelector('#contact');
    new IntersectionObserver(([entry])=>contact.classList.toggle('nearby',entry.isIntersecting),{threshold:.12}).observe(contact);
  }
})();
