(() => {
  const library=document.querySelector('[data-films]');
  const carousel=document.querySelector('[data-spotlight]');
  if(!library&&!carousel)return;
  window.applyRecordText('videos',window.praxisVideos);
  const films=(window.praxisVideos||[]).filter(v=>v.title && !v.hidden && (v.file || /^[\w-]{11}$/.test(v.youtube)));
  function film(item) {
    const card=document.createElement(item.file?'article':'a');
    card.className='film-link';
    const frame=document.createElement('div');
    frame.className='still';
    if(item.file){
      const video=document.createElement('video');
      video.controls=true;
      video.playsInline=true;
      video.preload='metadata';
      video.src=item.file;
      if(item.poster)video.poster=item.poster;
      video.setAttribute('aria-label',item.title);
      frame.append(video);
    }else{
      card.href='https://www.youtube.com/watch?v='+item.youtube;
      card.target='_blank';
      card.rel='noopener';
      const img=new Image();
      img.alt='';
      if(library){img.loading='lazy';img.decoding='async'}
      img.src=item.poster || 'https://i.ytimg.com/vi/'+item.youtube+'/hqdefault.jpg';
      if(!item.poster)img.className='auto-poster';
      img.onerror=()=>img.remove();
      frame.append(img);
      const play=document.createElement('span');
      play.className='play';
      play.setAttribute('aria-hidden','true');
      frame.append(play);
      if(item.duration){
        const time=document.createElement('span');
        time.className='runtime';
        time.textContent=item.duration;
        frame.append(time);
      }
    }
    const title=document.createElement('h3');
    title.textContent=item.title;
    card.append(frame,title);
    return card;
  }
  const empty=container=>{
    const link=document.createElement('a');
    link.className='text-link';
    link.href='https://www.youtube.com/@prax_hq/videos';
    link.textContent='Browse PRAXIS Labs on YouTube';
    container.append(link);
  };
  if(library){
    for(const item of films)library.append(film(item));
    if(!films.length)empty(library);
  }
  if(carousel){
    const picks=films.filter(item=>item.featured!==false);
    const screen=carousel.querySelector('[data-screen]');
    const intro=carousel.querySelector('.preview-intro');
    const player=carousel.querySelector('#preview-player');
    const close=player.querySelector('.stop-preview');
    if(!picks.length){intro.hidden=true;player.hidden=false;close.hidden=true;empty(screen);return}
    function preview(open){
      intro.hidden=open;
      player.hidden=!open;
      intro.setAttribute('aria-expanded',String(open));
      if(open) {
        show(0);
        screen.querySelector('a,video')?.focus({preventScroll:true});
      } else {
        screen.querySelector('video')?.pause();
        intro.focus({preventScroll:true});
      }
      if(!matchMedia('(prefers-reduced-motion:reduce)').matches) {
        (open?player:intro).animate([{clipPath:'inset(0 48% 0 48%)'},{clipPath:'inset(0)'}],{duration:520,easing:'cubic-bezier(.18,.7,.22,1)'});
      }
    }
    intro.onclick=()=>preview(true);
    close.onclick=()=>preview(false);
    const controls=carousel.querySelector('.film-controls');
    const [prev,next]=controls.querySelectorAll('button');
    controls.hidden=picks.length<2;
    let index=0;
    function show(direction){
      index=(index+direction+picks.length)%picks.length;
      screen.querySelector('video')?.pause();
      const card=film(picks[index]);
      screen.replaceChildren(card);
      controls.querySelector('[data-count]').textContent=(index+1)+' / '+picks.length;
      if(direction && !matchMedia('(prefers-reduced-motion:reduce)').matches){
        card.animate([{transform:'translate3d('+direction*28+'px,0,0)',opacity:.4},{transform:'none',opacity:1}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'});
      }
    }
    prev.onclick=()=>show(-1);
    next.onclick=()=>show(1);
    carousel.addEventListener('keydown',e=>{
      if(player.hidden || e.target.matches('video'))return;
      if(e.key==='Escape')preview(false);
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();
        const focused=screen.contains(document.activeElement);
        show(e.key==='ArrowRight'?1:-1);
        if(focused)screen.querySelector('a,video')?.focus();
      }
    });
  }
})();
