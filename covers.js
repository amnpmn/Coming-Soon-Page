// Cover art uses native vector paths, so curves stay smooth at any zoom.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const svgNS = 'http://www.w3.org/2000/svg';
  function waves(cover) {
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 800 500');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('fill','none');
    const lines = Array.from({length: 34}, (_,i) => {
      const path = document.createElementNS(svgNS,'path');
      path.setAttribute('stroke', i % 9 === 0 ? '#e2f7ff' : '#93dbff');
      path.setAttribute('stroke-width', i % 9 === 0 ? 1.65 : 1.1);
      path.setAttribute('opacity', .18 + .51 * Math.sin(Math.PI*i/34));
      svg.append(path);
      return path;
    });
    cover.append(svg);
    let frame = 0, last = 0, phase = 0, visible = false, hover = 0, energy = 0;
    function draw(t) {
      lines.forEach((line,i) => {
        const k = i / (lines.length - 1);
        const a = 48 * Math.sin(t + k*3.2);
        const b = 66 * Math.cos(t*.79 - k*2.6);
        const height = 365 + 108*k + a;
        const crest = 260 + 190*k + b;
        const mid = 495 + 55*Math.sin(t*.64 + k*2);
        line.setAttribute('d', 'M-50 ' + height +
          ' C160 ' + (height-170+260*k) + ' 290 ' + (615-148*k+a) + ' ' + mid + ' ' + crest +
          ' S710 ' + (15+285*k-a-50*energy) + ' 860 ' + (180+285*k+b));
      });
    }
    function loop(now) {
      frame = requestAnimationFrame(loop);
      if (now-last < 15) return;
      const delta = Math.min(.05,(now-last)/1000);
      last = now;
      energy += (hover-energy)*(1-Math.exp(-delta*4));
      phase += delta * (.6 + energy*.9);
      draw(phase);
    }
    function sync() {
      cancelAnimationFrame(frame);
      if (visible && !document.hidden && !still.matches && !document.querySelector('dialog[open]')) frame = requestAnimationFrame(loop);
    }
    cover.addEventListener('pointerenter', () => hover = 1);
    cover.addEventListener('pointerleave', () => hover = 0);
    still.addEventListener('change', sync);
    document.addEventListener('visibilitychange',sync);
    document.addEventListener('toggle', e => { if (e.target.matches('dialog')) sync(); }, true);
    draw(0);
    new IntersectionObserver(([entry]) => {visible=entry.isIntersecting;sync()}).observe(cover);
  }

  document.querySelectorAll('.film-wave').forEach(waves);

  // Illustrations for the case studies in both the archive and the biography.
  function caseArt(kind){
    const svg=document.createElementNS(svgNS,'svg');
    svg.setAttribute('viewBox','0 0 440 260');
    svg.setAttribute('fill','none');
    if(kind==='capital'){
      // Rising contours share the projects' line weight.
      svg.setAttribute('preserveAspectRatio','none');
      svg.innerHTML='<defs><linearGradient id="crest" x2="1" y2=".3"><stop stop-color="#79b7ff"/><stop offset=".64" stop-color="#dcf8ff"/><stop offset="1" stop-color="#7dbfff"/></linearGradient></defs>';
      for(let i=0;i<32;i++){
        const line=document.createElementNS(svgNS,'path');
        const y=i*5;
        line.setAttribute('d','M-24 '+(104+y)+' C90 '+(40+y)+' 120 '+(215+y*.55)+' 218 '+(118+y*.65)+' S330 '+(-54+y*1.5)+' 470 '+(66+y*.68));
        line.setAttribute('stroke','url(#crest)');
        line.setAttribute('stroke-width',i%8===0?'1.5':'.8');
        line.setAttribute('opacity',.82-i*.019);
        line.style.animationDelay=(-i*.17)+'s';
        svg.append(line);
      }
    } else {
      svg.innerHTML=`<defs>
        <linearGradient id="stream"><stop stop-color="#829fcf" stop-opacity=".17"/><stop offset=".49" stop-color="#bccdff"/><stop offset="1" stop-color="#7985d7" stop-opacity=".4"/></linearGradient>
        <radialGradient id="pulse"><stop stop-color="#fff"/><stop offset=".1" stop-color="#baceff"/><stop offset="1" stop-color="#6889fa" stop-opacity="0"/></radialGradient>
      </defs>`;
      for(let i=-12;i<=12;i++){
        const d='M-16 '+(130+i*10)+'C110 '+(130+i*10)+' 145 '+(130-i*2)+' 220 130S320 '+(130-i*10)+' 456 '+(130-i*10);
        const path=document.createElementNS(svgNS,'path');
        path.setAttribute('d',d);
        path.setAttribute('stroke','url(#stream)');
        path.setAttribute('opacity','.68');
        svg.append(path);
        if(i%4===0){
          const tracer=path.cloneNode();
          tracer.setAttribute('class','signal');
          tracer.setAttribute('pathLength',100);
          tracer.setAttribute('stroke','#e9f4ff');
          tracer.setAttribute('stroke-width',2);
          tracer.style.animationDelay=i*.34+'s';
          svg.append(tracer);
        }
      }
      svg.insertAdjacentHTML('beforeend','<g stroke="#adbdff" stroke-width="1"><circle cx="220" cy="130" r="85" opacity=".24"/><circle cx="220" cy="130" r="70" stroke-dasharray="1 5"/><circle cx="220" cy="130" r="36" opacity=".65"/></g><circle class="node-core" cx="220" cy="130" r="49" fill="url(#pulse)"/><circle cx="220" cy="130" r="5" fill="white"/>');
    }
    return svg;
  }


  window.projectCover = item => {
    const cover = document.createElement('div');
    cover.className = 'work-cover';
    cover.setAttribute('aria-hidden','true');
    const text = document.createElement('div');
    text.className = 'cover-title';
    text.textContent = item.title;
    if (item.cover) {
      const img = new Image();
      img.alt = '';
      img.onload = () => cover.replaceChildren(img);
      img.src = item.cover;
    } else if (item.art === 'capital' || item.art === 'signal') {
      cover.classList.add('case-cover',item.art+'-art');
      cover.append(caseArt(item.art));
      return cover;
    } else if (item.art === 'systems') {
      cover.classList.add('systems');
    } else if (item.art === 'market') {
      cover.classList.add('market');
      waves(cover);
      if(item.title==='MarketPulse') text.innerHTML = 'Market<i>Pulse</i>';
    } else if (item.art === 'film') {
      cover.classList.add('film');
      cover.innerHTML = '<div class="corona"><div class="eclipse"></div></div><div class="veil"></div><span class="praxis-brand">PRAXIS Labs</span>';
      if(item.title==='Reinvent Yourself') text.innerHTML = 'Reinvent <i>Yourself</i>';
    }
    cover.append(text);
    return cover;
  };
})();

