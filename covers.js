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

