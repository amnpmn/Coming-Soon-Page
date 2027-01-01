// Normal document scrolling drives depth. Only animate layers near the viewport.
document.addEventListener('DOMContentLoaded', () => {
  if (document.documentElement.dataset.view==='finance') return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (!('IntersectionObserver' in window)) return;
  const hero = document.querySelector('.hero');
  const layers = [];
  function float(selector, range, anchor, unit='px') {
    document.querySelectorAll(selector).forEach(node => {
      layers.push({node, range, anchor: node.closest(anchor), unit});
    });
  }
  float('.media-slot>img', -6, '.media-slot', '%');
  float('.media-slot:not(.praxis-video)', 42, 'section');
  float('.selected-pair>a:nth-child(odd),.work-feature:nth-child(odd)>a', 44, 'article,.selected-pair');
  float('.selected-pair>a:nth-child(even),.work-feature:nth-child(even)>a', -38, 'article,.selected-pair');
  float('.cover-title', -14, '.work-cover');
  float('.corona', 22, '.work-cover');
  float('.work-cover .veil', -12, '.work-cover');
  float('.about-training-copy', -24, 'section');

  const clamp = value => Math.min(1,Math.max(-1,value));
  const narrow = matchMedia('(max-width: 800px)');
  // Scroll-driven transforms stay in sync with browser scrolling. Older browsers
  // get a translation-only fallback, using the same distances.
  const native=CSS.supports('animation-timeline: scroll(root)') && CSS.supports('animation-range: 0px 100px');
  let travel = 1;
  const depth = hero ? [...hero.querySelectorAll('.landscape,.mist,.hero-portrait,.near-mist,.hero-copy')] : [];
  if(hero){
    const size=()=>{
      travel = hero.offsetHeight;
      hero.style.setProperty('--travel',travel+'px');
    };
    size();
    new ResizeObserver(size).observe(hero);
    new IntersectionObserver(([entry])=>hero.classList.toggle('idle',!entry.isIntersecting)).observe(hero);
  }
  let frame = 0;
  function update() {
    frame = 0;
    const height = innerHeight;
    const factor = narrow.matches ? .46 : 1;

    const offsets = layers.map(({anchor,range,unit}) => {
      const r = anchor.getBoundingClientRect();
      if (!r.height || r.bottom < -100 || r.top > height+100) return null;
      const distance = clamp((r.top*2 + r.height - height)/(height+r.height));
      return (range * distance * (unit==='%' ? 1 : factor)).toFixed(2) + unit;
    });
    if (hero && !native) {
      const offset=Math.min(travel,Math.max(0,scrollY));
      for (const node of depth) node.style.transform = reduce.matches ? '' :
        'translate3d(0,' + offset*Number(getComputedStyle(node).getPropertyValue('--speed')) + 'px,0)';
    }
    layers.forEach(({node},i) => {
      if (reduce.matches) node.style.translate = '';
      else if (offsets[i] !== null) node.style.translate = '0 ' + offsets[i];
    });
  }
  function request() {
    if (!frame && !reduce.matches) frame = requestAnimationFrame(update);
  }
  addEventListener('scroll',request,{passive:true});
  addEventListener('resize',request,{passive:true});
  new ResizeObserver(request).observe(document.body);
  update();

  // Pull the artwork towards the pointer without tilting the type or the card edge.
  document.querySelectorAll('.work-cover').forEach(cover => {
    const layer = cover.querySelector('svg,.corona,img');
    if (!layer) return;
    layer.style.transition = 'transform .65s cubic-bezier(.2,.68,.22,1), scale 1s var(--ease)';
    cover.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || reduce.matches) return;
      const r = cover.getBoundingClientRect();
      const x = (e.clientX-r.left)/r.width - .5;
      const y = (e.clientY-r.top)/r.height - .5;
      // This relative movement leaves the outside frame and caption fixed.
      layer.style.setProperty('--shift-x', (x*20).toFixed(2)+'px');
      layer.style.setProperty('--shift-y', (y*12).toFixed(2)+'px');
    });
    cover.addEventListener('pointerleave', () => {
      layer.style.removeProperty('--shift-x');
      layer.style.removeProperty('--shift-y');
    });
  });

  // Animate only headlines, metrics and images. Body copy stays readable.
  const ease = 'cubic-bezier(.16,.76,.21,1)';
  function enter(node) {
    if (node.matches('.about-entry')) {
      const order = Array.from(node.parentElement.children).indexOf(node);
      node.animate([
        {transform:'perspective(1050px) translateY(30px) rotateX(-7deg)'},
        {transform:'perspective(1050px) translateY(0) rotateX(0)'}
      ], {delay: innerWidth>=1020 ? 95*order : 0,duration:820,easing:ease,fill:'backwards'});
    } else if (node.matches('.outcomes')) {
      node.querySelectorAll('dt').forEach((term,i) => {
        term.animate([
          {transform:'translateY(12px)',opacity:0},
          {transform:'none',opacity:1}
        ],{delay:85*i,duration:680,easing:ease,fill:'backwards'});
        term.querySelector('.trend')?.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:1050,delay:180,fill:'backwards',easing:ease});
        term.querySelector('.hand')?.animate([{transform:'rotate(-155deg)'},{transform:'rotate(0)'}],{duration:1100,delay:160,fill:'backwards',easing:ease});
      });
    } else if (node.matches('.media-slot,.work-cover')) {
      node.animate([
        {clipPath:'inset(14% 8% 22% 8% round 48% 48% 12% 12%)'},
        {clipPath:'inset(0% 0% 0% 0% round 0%)'}
      ],{duration:1100,easing:ease});
    } else {
      node.animate([
        {clipPath:'inset(0 105% -20% -5%)',transform:'translateY(.28em)'},
        {clipPath:'inset(-15% -9% -20% -5%)',transform:'none'}
      ],{duration:850,easing:ease});
    }
  }
  const seen = new IntersectionObserver(entries => {
    for(const entry of entries) {
      if(!entry.isIntersecting) continue;
      seen.unobserve(entry.target);
      if(!reduce.matches) enter(entry.target);
    }
  },{rootMargin:'0px 0px -4%'});
  document.querySelectorAll('.profile-title,.profile-heading,.about-entry,.work-intro h1,.section-top h2,.contact-home h2,.praxis-text h2,.outcomes,.media-slot,.work-cover').forEach(node => seen.observe(node));
  reduce.addEventListener('change', () => {
    if (reduce.matches) document.getAnimations().filter(a => a.constructor.name==='Animation').forEach(a=>a.cancel());
    update();
  });
});

