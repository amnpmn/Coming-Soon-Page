(() => {
  // About shows grey placeholders until the two JPEGs are present.
  const media = {
    outdoor: {label:'Outdoor portrait', alt:'Ariaman Pooramini in a white dress shirt outdoors', src:'assets/outdoor.jpg'},
    training: {label:'Training photograph', alt:'Ariaman in training gear outdoors at night', src:'assets/training.jpg'},
  };
  // Optional local brand files. Supply a licensed WOFF2 and/or channel photo.
  const brand = { font: '', avatar: '' };
  if (brand.font) {
    const face = new FontFace('Praxis Montreal', 'url("' + brand.font + '")');
    document.fonts.add(face);
    face.load().catch(() => console.warn('Check the Praxis font path.'));
  }
  if (brand.avatar) document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.praxis-brand').forEach(mark => {
      const photo = new Image();
      photo.alt = '';
      photo.onload = () => mark.prepend(photo);
      photo.src = brand.avatar;
    });
  });
  const email = 'AriamanPooramini@outlook.com';
  const linkedin = 'https://www.linkedin.com/in/ariaman-pooramini/';
  const youtube = 'https://www.youtube.com/@prax_hq';
  const expandIcon = '<svg class="ui-arrow" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M10 4v12"/></svg>';
  const logo = '<a class="ap-logo" href="index.html" aria-label="Ariaman Pooramini home"><svg viewBox="0 0 63 52" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M1 45h2c3 0 4-1 6-6L23 5h1.6l15.9 38q1 2 4 2h1v1.5H28V45h2q4 0 3-3l-4-10H14l-3.2 8.5Q9 45 15 45h1v1.5H1ZM15 29.6h13L21.4 13Z"/><path fill-rule="evenodd" d="M30 5h14Q61 5 61 16.5 61 29 44 29h-2v-2h2q10 0 10-10.5Q54 7 44 7h-4v29l-6-14V9q0-2-4-2Z"/></svg></a>';
  const page = document.body.dataset.page;
  const finance=page==='finance';
  if (!finance && new URLSearchParams(location.search).get('view')==='finance') {
    location.replace('finance.html');
    return;
  }
  const copy=window.siteCopy;
  for (const el of document.querySelectorAll('[data-text]')) {
    const [group,key]=el.dataset.text.split('|');
    const value=copy?.pages?.[group]?.[key];
    if (typeof value==='string') el.textContent=value;
  }
  // Text overrides never change identifiers, links, tags or media paths.
  window.applyRecordText = (group,items) => {
    for (const item of items || []) {
      const changes=copy?.records?.[group]?.[item.id || item.youtube || item.file || item.title];
      if(!changes) continue;
      for(const key of ['title','meta','intro','summary','heading','result','detail','paragraphs','duration']){
        if(typeof item[key]==='string' && typeof changes[key]==='string') item[key]=changes[key];
        if(Array.isArray(item[key])) item[key]=item[key].map((v,i)=>typeof changes[key]?.[i]==='string'? changes[key][i]:v);
      }
    }
  };
  window.applyRecordText('projects',window.portfolio);
  const header=document.querySelector('#site-header');
  // Reserve a classic scrollbar's width only in the header, even on short pages.
  // A page-wide stable gutter would also change vw-based type and graphics.
  const rail=document.createElement('div');
  rail.style.cssText='position:fixed;visibility:hidden;overflow:scroll;contain:strict;width:60px;height:60px';
  document.body.append(rail);
  header.style.setProperty('--rail',(rail.offsetWidth-rail.clientWidth)+'px');
  rail.remove();
  const openProject = '<svg class="ui-arrow project-jump" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 16 16 4M4 4h12v12"/></svg>';
  const glyphs={
      copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H4V16H5"/>',
      linkedin:'<rect x="2" y="2" width="20" height="20" rx="3" fill="currentColor" stroke="none"/><g stroke="var(--icon-cut,#10151c)" stroke-width="2.2" stroke-linecap="butt"><path d="M7 10v8M11 10v8M11 13.5c0-3.8 6-4.4 6 0V18"/><circle cx="7" cy="7" r=".3"/></g>',
      resume:'<path d="M5 2H14L19 7V22H5ZM14 2V7H19M9 12H15M9 16H15"/>',
      instagram:'<rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.6"/><circle cx="17.7" cy="6.5" r="1.15" stroke="none" fill="currentColor"/>',
      email:'<rect x="2" y="4.5" width="20" height="15" rx="2.5"/><path d="m3 6 9 7 9-7"/>',
      youtube:'<rect x="1" y="4.5" width="22" height="15" rx="4.2"/><path d="M10 8.3 16 12 10 15.7Z" fill="currentColor" stroke="none"/>'
    };
  if(!finance){
    const icon=paths=>'<svg aria-hidden="true" class="line-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6">'+paths+'</svg>';
    const switcher='<div class="view-picker"><a href="finance.html" class="mode-switch" role="switch" aria-checked="false" title="Show finance experience summary"><span aria-hidden="true"></span>Concise view</a></div>';
    const nav = [['index','Home'],['about','About'],['projects','Projects'],['praxis','PRAXIS Labs'],['stage','Stage']].map(([slug,label]) =>
      '<a href="'+slug+'.html"'+(slug==='praxis'?' class="lab-nav"':'')+(page===slug?' aria-current="page"':'')+'>'+label+'</a>').join('');
    const main=document.querySelector('main');
    if(!main.id)main.id='main-content';
    header.innerHTML = '<a class="skip" href="#main-content">Skip to content</a><div class="ap-nav wrap">'+logo+
      '<nav id="navigation" aria-label="Main">'+nav+'</nav>'+switcher+'<button class="button resume-cta" data-resume><span>Request résumé</span></button>'+
      '<button class="ap-menu" aria-label="Open menu" aria-expanded="false" aria-controls="navigation"></button></div>';
    document.querySelector('#site-footer').innerHTML='<div class="wrap ap-foot">'+logo+'<small>© '+new Date().getFullYear()+' Ariaman Pooramini</small><div class="ap-foot-links"><a href="'+linkedin+'" target="_blank" rel="noopener">LinkedIn</a><a href="'+youtube+'" target="_blank" rel="noopener">YouTube '+icon(glyphs.youtube)+'</a><a href="mailto:'+email+'">Email '+icon(glyphs.email)+'</a><button class="foot-resume" data-resume>'+ 'Request résumé</button></div></div>';
    if (page==='praxis') {
      const mail=document.querySelector('.ap-foot-links a[href^="mailto:"]');
      mail.href=document.querySelector('.studio-email').href;
      mail.firstChild.nodeValue='Email PRAXIS Labs ';
      const instagram=document.querySelector('.studio-socials a[data-icon="instagram"]').cloneNode(false);
      instagram.removeAttribute('data-icon');
      instagram.removeAttribute('aria-label');
      instagram.innerHTML='Instagram '+icon(glyphs.instagram);
      mail.before(instagram);
    }
    document.querySelectorAll('.channels [data-icon],.studio-socials [data-icon],.bio-resume[data-icon]').forEach(node=>{
      node.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round">'+glyphs[node.dataset.icon]+'</svg>');
    });
    const menu=header.querySelector('.ap-menu');
    header.querySelector('.skip').hash=main.id;
    const setMenu=open=>{
      menu.setAttribute('aria-expanded',String(open));
      menu.setAttribute('aria-label',open?'Close menu':'Open menu');
      header.querySelector('nav').classList.toggle('open',open);
    };
    menu.onclick=()=>setMenu(menu.getAttribute('aria-expanded')!=='true');
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true') {setMenu(false);menu.focus()}
    });
    document.addEventListener('click',e=>{if(!menu.contains(e.target))setMenu(false)});
    header.addEventListener('focusout',e=>{if(!header.contains(e.relatedTarget))setMenu(false)});
  }
  document.querySelectorAll('[data-resume],a[href*="linkedin.com/in/"]').forEach(node=>{
    if(node.querySelector('svg'))return;
    const kind=node.hasAttribute('data-resume')?'resume':'linkedin';
    node.insertAdjacentHTML('beforeend',' <svg class="action-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+glyphs[kind]+'</svg>');
  });
  // The URL keeps the return destination local and works without storage.
  const mode = header.querySelector('.mode-switch');
  const origin = new URLSearchParams(location.search).get('from');
  const sections = ['about','projects','praxis','stage'];
  if (finance && sections.includes(origin)) mode.href=origin+'.html';
  if (!finance && sections.includes(page)) mode.href='finance.html?from='+page;
  // Only the disappearing controls dissolve. Keep the switch and résumé stationary.
  const stillMode=matchMedia('(prefers-reduced-motion: reduce)');
  let changing=false;
  const returnKey='ap:mode-return';
  if (!finance) {
    try {
      if (sessionStorage.getItem(returnKey)===page && !stillMode.matches) {
        header.classList.add('mode-enter');
        header.addEventListener('animationend',()=>header.classList.remove('mode-enter'),{once:true});
      }
      sessionStorage.removeItem(returnKey);
    } catch {} // Storage may be unavailable for local files.
  }
  mode.addEventListener('keydown',e=>{
    if(e.key===' '){e.preventDefault();if(!e.repeat)mode.click()}
  });
  mode.addEventListener('click',e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
    e.preventDefault();
    if(changing)return;
    changing=true;
    mode.setAttribute('aria-checked',String(!finance));
    if(finance){
      try {sessionStorage.setItem(returnKey,sections.includes(origin)?origin:'index')} catch {}
    }else{
      header.classList.remove('mode-enter');
      header.classList.add('mode-leave');
    }
    if(stillMode.matches)location.assign(mode.href);
    else setTimeout(()=>location.assign(mode.href),240);
  });
  addEventListener('pageshow',()=>{changing=false;header.classList.remove('mode-leave');mode.setAttribute('aria-checked',String(finance))});

  const request = document.createElement('dialog');
  request.className='ap-dialog resume-sheet';
  request.setAttribute('aria-labelledby','resume-title');
  const draft = 'mailto:'+email+'?subject='+encodeURIComponent('Résumé request — Ariaman.ca')+'&body='+encodeURIComponent('Hi Ariaman,\n\nCould you send me your latest résumé?\n\nThanks,\n');
  request.innerHTML='<button class="ap-close" aria-label="Close résumé request"></button><div class="letter" aria-hidden="true"><svg viewBox="0 0 112 96" width="112" height="96" stroke="currentColor" fill="none" stroke-width="1.35" stroke-linejoin="round" stroke-linecap="round"><path fill="#2c4054" d="M14 40 56 8l42 32v48H14Z"/><g class="letter-page"><path fill="#101820" d="M25 14h62v61H25z"/><path d="M36 29h23M36 36h39M36 43h39M36 50h24" opacity=".75"/></g><path fill="#233240" d="M14 88V40l42 29 42-29v48z"/><path fill="#192736" d="M14 88l42-30 42 30Z"/><path stroke="#c4e7ff" d="M96 6v14m-7-7h14M8 23v8m-4-4h8"/></svg></div><h2 id="resume-title">Request my résumé</h2><p>Send me a short email and I’ll share my latest résumé with you directly.</p><a class="button resume-cta" href="'+draft+'">Open email draft</a><div class="ap-address"><span>'+email+'</span><button aria-live="polite">Copy email</button></div>';
  document.body.append(request);
  request.querySelector('.ap-close').onclick=()=>request.close();
  request.addEventListener('click',e=>{
    if(e.target!==request)return;
    const r=request.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)request.close();
  });
  document.querySelectorAll('[data-resume]').forEach(el=>el.setAttribute('aria-haspopup','dialog'));
  document.querySelectorAll('[data-resume]').forEach(el=>el.addEventListener('click',e=>{e.preventDefault();request.showModal()}));
  // Scope each button to its own address. Local files may lack clipboard access.
  function enableCopy(button,source) {
    const label=button.lastChild;
    let reset;
    button.setAttribute('aria-live','polite');
    button.onclick=async()=>{
      try {
        await navigator.clipboard.writeText(source.textContent.trim());
        label.nodeValue='Copied';
      } catch {
        const range=document.createRange();
        range.selectNodeContents(source);
        const selection=getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        label.nodeValue='Email selected';
      }
      clearTimeout(reset);
      reset=setTimeout(()=>label.nodeValue='Copy email',2200);
    };
  }
  enableCopy(request.querySelector('.ap-address button'),request.querySelector('.ap-address span'));
  document.querySelectorAll('[data-copy]').forEach(button=>{
    enableCopy(button,button.closest('.inbox').querySelector('.address').firstChild);
  });
  const cases=document.querySelector('[data-cases]');
  if(cases){
    for(const item of window.portfolio.filter(p=>p.about)){
      const link=document.createElement('a');
      link.href='projects.html#'+item.id;
      const title=document.createElement('h3');
      title.textContent=item.title;
      const description=document.createElement('p');
      description.textContent=item.summary;
      const copy=document.createElement('div');
      copy.append(title,description);
      link.append(window.projectCover(item),copy);
      link.insertAdjacentHTML('beforeend', expandIcon);
      cases.append(link);
    }
    cases.parentElement.hidden=!cases.children.length;
  }
  const selected = document.querySelector('[data-featured]');
  if (selected) {
    for (const item of window.portfolio.filter(p => p.featured)) {
      const link = document.createElement('a');
      link.href = 'projects.html#' + item.id;
      link.className = 'reveal';
      const title = document.createElement('h3');
      title.textContent = item.title;
      title.insertAdjacentHTML('beforeend', openProject);
      const subtitle = document.createElement('p');
      subtitle.textContent = item.meta;
      link.append(window.projectCover(item));
      link.append(title, subtitle);
      selected.append(link);
    }
  }
  document.querySelectorAll('[data-media]').forEach(slot=>{
    const m=media[slot.dataset.media];
    if(!m)return;
    const placeholder=()=>{
      const glyph=m.video?'<rect x="2" y="5" width="24" height="18" rx="3"/><path d="m12 10 6 4-6 4Z"/>':'<rect x="3" y="4" width="22" height="20" rx="3"/><circle cx="10" cy="11" r="2"/><path d="m3 21 6-5 4 3 6-7 6 7"/>';
      slot.innerHTML='<span class="slot-note"><svg viewBox="0 0 28 28" aria-hidden="true">'+glyph+'</svg>'+m.label+'</span>';
    };
    if(!m.src)return placeholder();
    const asset=document.createElement(m.video?'video':'img');
    if(m.video){asset.controls=true;asset.preload='metadata';asset.playsInline=true;asset.setAttribute('aria-label',m.label);slot.closest('dialog')?.addEventListener('close',()=>asset.pause())}
    else {asset.loading='lazy';asset.decoding='async';asset.alt=m.alt}
    asset.onerror=placeholder;asset.src=m.src;slot.replaceChildren(asset);
  });
})();
