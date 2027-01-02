// Normal document scrolling drives depth. Only animate layers near the viewport.
document.addEventListener('DOMContentLoaded', () => {
  if (document.documentElement.dataset.view==='finance') return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (!('IntersectionObserver' in window)) return;
  const rest=new IntersectionObserver(entries=>{
    for(const entry of entries)entry.target.classList.toggle('motion-rest',!entry.isIntersecting);
  },{rootMargin:'120px 0px'});
  document.querySelectorAll('.roles,.about-photos,.about-entry,.home-praxis,.work-cover,.studio,.route-art,.library').forEach(el=>rest.observe(el));
  const hero = document.querySelector('.hero');
  // Measure each nearby anchor once per frame, regardless of its layer count.
  const groups = new Map();
  const active = new Set();
  const nearby = new IntersectionObserver(entries=>{
    for(const entry of entries){
      const group=groups.get(entry.target);
      if(entry.isIntersecting)active.add(group);
      else active.delete(group);
    }
    request();
  },{rootMargin:'300px 0px'});
  function float(selector, range, anchor, unit='px') {
    document.querySelectorAll(selector).forEach(node => {
      const target=node.closest(anchor);
      if(!target)return;
      if(!groups.has(target)){
        const group={target,layers:[],distance:null};
        groups.set(target,group);
        active.add(group);
        nearby.observe(target);
      }
      groups.get(target).layers.push({node,range,unit,last:''});
    });
  }
  float('.media-slot>img', -6, '.media-slot', '%');
  float('.media-slot:not(.praxis-video)', 42, 'section');
  float('.selected-pair>a:nth-child(odd),.work-feature:nth-child(odd)>a', 44, 'article,.selected-pair');
  float('.selected-pair>a:nth-child(even),.work-feature:nth-child(even)>a', -38, 'article,.selected-pair');
  float('.film-wave', -9, '.preview-intro');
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
  let previousOffset=-1,frame=0;
  if(hero){
    const size=()=>{
      travel = hero.offsetHeight;
      previousOffset=-1;
      if(!native)request();
      hero.style.setProperty('--travel',travel+'px');
    };
    size();
    new ResizeObserver(size).observe(hero);
    new IntersectionObserver(([entry])=>hero.classList.toggle('idle',!entry.isIntersecting)).observe(hero);
  }
  function update() {
    frame = 0;
    const height = innerHeight;
    const factor = narrow.matches ? .46 : 1;

    if(reduce.matches){
      for(const {layers} of groups.values())for(const layer of layers){
        layer.last='';
        layer.node.style.removeProperty('translate');
      }
      if(!native)for(const node of depth)node.style.removeProperty('transform');
      previousOffset=-1;
      return;
    }
    // Complete all layout reads before writing styles.
    for(const group of active){
      const r=group.target.getBoundingClientRect();
      group.distance=(!r.height||r.bottom < -100||r.top > height+100) ? null :
        clamp((r.top*2+r.height-height)/(height+r.height));
    }
    if(hero&&!native){
      const offset=Math.min(travel,Math.max(0,scrollY));
      if(offset!==previousOffset){
        previousOffset=offset;
        const speeds=depth.map(node=>Number(getComputedStyle(node).getPropertyValue('--speed')));
        depth.forEach((node,i)=>node.style.transform='translate3d(0,'+offset*speeds[i]+'px,0)');
      }
    }
    for(const group of active){
      if(group.distance===null)continue;
      for(const layer of group.layers){
        const value=(layer.range*group.distance*(layer.unit==='%'?1:factor)).toFixed(2)+layer.unit;
        if(layer.last!==value){
          layer.last=value;
          layer.node.style.translate='0 '+value;
        }
      }
    }
  }
  function request() {
    if(!frame&&!reduce.matches&&(active.size||(hero&&!native)))frame=requestAnimationFrame(update);
  }
  if(groups.size||(hero&&!native)){
    addEventListener('scroll',request,{passive:true});
    addEventListener('resize',request,{passive:true});
    new ResizeObserver(request).observe(document.body);
    update();
  }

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
        {clipPath:'inset(12% 4% 20% 4% round 10px)'},
        {clipPath:'inset(0% 0% 0% 0% round 10px)'}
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

