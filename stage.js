(() => {
  'use strict';

  const stage = document.querySelector('#stage');
  const standby = stage.querySelector('.stage-standby');
  const presentation = stage.querySelector('.stage-presentation');
  const source = stage.dataset.presentation.trim();

  if (source) {
    const url = new URL(source, window.location.href);
    const isVideo = /\.(mp4|webm|ogv)$/i.test(url.pathname);
    const player = document.createElement(isVideo ? 'video' : 'iframe');
    const title = stage.dataset.presentationTitle.trim() || 'Presentation';

    if (isVideo) {
      player.controls = true;
      player.playsInline = true;
      player.setAttribute('aria-label', title);
    } else {
      player.title = title;
      player.allowFullscreen = true;
    }

    player.src = url.href;
    presentation.append(player);
    presentation.hidden = false;
    standby.hidden = true;
    return;
  }

  // The standby scene uses one clock for the halo, tide and orbital motion.
  const canvas=stage.querySelector('canvas'), ctx=canvas.getContext('2d');
  if(!ctx)return;
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  const {sin,cos,PI,min,max}=Math, turn=2*PI;
  let w,h,r,dpr,stars,frame,last=0,time=0,visible=true;
  let x=0,y=0,mx=0,my=0;
  let seed=98;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const field=Array.from({length:1500},()=>[rand(),rand(),rand(),rand()]);
  const gold='#ffd792', sky='#9cdfff';
  function glow(px,py,rad,color,amount){
    const light=ctx.createRadialGradient(px,py,0,px,py,rad);
    light.addColorStop(0,color);light.addColorStop(.35,color+'50');light.addColorStop(1,color+'00');
    ctx.fillStyle=light;ctx.globalAlpha=amount;
    ctx.fillRect(px-rad,py-rad,rad*2,rad*2);
  }
  function stroke(color,alpha,weight=1){
    ctx.strokeStyle=color;ctx.globalAlpha=alpha;ctx.lineWidth=weight;ctx.stroke();
  }
  function arc(radius,from,to,color,amount,weight){
    ctx.beginPath();ctx.arc(0,0,radius,from,to);stroke(color,amount,weight);
  }
  function beacon(px,py,size,color){
    glow(px,py,size*8,color,.54);
    ctx.globalAlpha=1;ctx.fillStyle='#fff9e7';ctx.beginPath();
    ctx.arc(px,py,size,0,turn);ctx.fill();
    ctx.beginPath();ctx.moveTo(px-4*size,py);ctx.lineTo(px+4*size,py);
    ctx.moveTo(px,py-size*3);ctx.lineTo(px,py+size*3);stroke(color,.7,.8);
  }
  // The sampling angles never change. Store their harmonics once, then
  // rotate them by the phase of each strand with the angle-addition formulas.
  let directions,steps;
  function prepareAngles(n){
    if(n===steps)return;
    steps=n;
    directions=new Float64Array((n+1)*10);
    for(let i=0;i<=n;i++){
      const a=turn*i/n;
      let j=i*10;
      for(const harmonic of [1,2,3,5,8]){
        directions[j++]=cos(harmonic*a);
        directions[j++]=sin(harmonic*a);
      }
    }
  }
  function resize(){
    const width=standby.clientWidth,height=standby.clientHeight,ratio=min(2,devicePixelRatio||1);
    if(width===w&&height===h&&ratio===dpr)return;
    w=width;h=height;dpr=ratio;
    if(w<1||h<1)return;
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    r=min(w*.30,h*.304);
    prepareAngles(w<600?200:340);
    // Cache the star field so only the highlights need to move.
    stars??=document.createElement('canvas');stars.width=canvas.width;stars.height=canvas.height;
    const bg=stars.getContext('2d');bg.scale(dpr,dpr);
    for(const [u,v,s,b] of field.slice(0,min(1500,Math.ceil(w*h/780)))){
      bg.fillStyle=b>.86?gold:sky;bg.globalAlpha=.08+.47*b*b;
      const radius=.3+.75*s*s;
      bg.beginPath();bg.arc(w*u,h*v,radius,0,turn);bg.fill();
    }
    draw();
  }
  function draw(){
    if(!stars)return;
    const swell=(1-cos(turn*time/7.8))/2;
    const phase=time*.22+.54*swell;
    const ring=r*(.955+.086*swell);
    const cx=w/2+x*r*.026,cy=h/2+y*r*.026;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,w,h);
    ctx.globalAlpha=.86;ctx.drawImage(stars,-5-x*4,-5-y*4,w+10,h+10);
    ctx.translate(cx,cy);
    // The outer filaments turn at different speeds around a dark central disc.
    ctx.globalCompositeOperation='lighter';
    glow(-r*.72,-r*.45,r*1.55,'#2478c1',.42+.12*swell);
    glow(r*.78,r*.6,r*1.45,'#136ba9',.44);
    glow(r*.62,-r*.7,r*1.3,'#ed9947',.18);
    const tint=ctx.createLinearGradient(-r,-r,r,r);
    ['#6ab8fb','#d6f4ff','#6197c9','#7fcdff','#d0eeff'].forEach((c,i)=>tint.addColorStop(i/4,c));
    // Keep the outer strands inside the viewport at peak expansion.
    const spread=min(1,w/(3.86*r));
    const count=w<600?24:39, dir=directions;
    for(let k=0;k<count;k++){
      const f=k/(count-1);
      const a2=phase+f*4,a3=phase+f*3.4,a5=-phase*1.6+f*6.6,a8=phase*1.6+f*2;
      const c2=cos(a2),s2=sin(a2),c3=cos(a3),s3=sin(a3);
      const c5=cos(a5),s5=sin(a5),c8=cos(a8),s8=sin(a8);
      const xScale=1.035+.09*f,compress=1-(1-spread)*f,yScale=1-.066*f;
      ctx.beginPath();
      for(let i=0;i<dir.length;i+=10){
        const wave=.092*(dir[i+5]*c3+dir[i+4]*s3)
                  +.042*(dir[i+6]*c5-dir[i+7]*s5)
                  +.022*(dir[i+9]*c8+dir[i+8]*s8);
        const radius=ring*(1.047+f*.30+wave*(.84+.24*swell));
        const depth=.2*(dir[i+3]*c2+dir[i+2]*s2)+f*.4;
        const px=dir[i]*radius*xScale*compress+r*x*depth*.12;
        const py=dir[i+1]*radius*yScale+r*y*depth*.12;
        if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
      }
      stroke(tint,(.12+.25*(1-f))*(k%7===0?1.5:1),.72);
    }
    // A tilted ellipse gives each satellite an apparent foreground and background pass.
    function orbit(tilt,extent,ratio,t,color,back){
      ctx.save();
      ctx.rotate(tilt+x*.075);
      const a=extent*r, b=max(r*(w<360?.895:.795),a*(ratio+.04*y));
      const start=back?PI:0;
      ctx.beginPath();ctx.ellipse(0,0,a,b,0,start,start+PI);
      stroke(color,back?.26:.53,.82);
      const depth=sin(t);
      if((depth<0)===back)beacon(a*cos(t),b*depth,(w<600?2.1:3.2)*(1+depth*.34),color);
      ctx.restore();
    }
    const orbits=back=>{
      orbit(-.32,w<660?1.56:min(2.14,w*.47/r),w<660?.59:.39,time*.137+.56,gold,back);
      orbit(.31,w<660?1.48:min(1.89,w*.46/r),w<660?.56:.415,2.57-time*.098,sky,back);
    };
    orbits(true);
    ctx.globalCompositeOperation='source-over';
    const core=ring*.92;
    const shade=ctx.createRadialGradient(0,0,0,0,0,core);
    ['#101b29','#0a111d','#0c1827','#152d43','#386287'].forEach((c,i)=>shade.addColorStop([0,.64,.88,.983,1][i],c));
    ctx.fillStyle=shade;ctx.globalAlpha=1;ctx.beginPath();ctx.arc(0,0,core,0,turn);ctx.fill();
    ctx.globalCompositeOperation='lighter';
    arc(core,0,turn,sky,.84,1.15);
    arc(core*.94,0,turn,sky,.22,.76);
    arc(core*1.066,0,turn,gold,.4,.86);
    for(let i=0;i<120;i++){
      const a=i*turn/120+time*.023;
      const inner=i%10===0?.967:i%5===0?.99:1.017;
      ctx.beginPath();ctx.moveTo(cos(a)*core*inner,sin(a)*core*inner);
      ctx.lineTo(cos(a)*core*1.044,sin(a)*core*1.044);stroke(i%5===0?gold:sky,i%5===0?.83:.42,i%10===0?1.55:.86);
    }
    for(let i=0;i<4;i++){
      const a=turn*i/4+.26-time*.05;
      arc(core*1.103,a,a+1.12,gold,.67,1.18);
      arc(core*1.103,a+1.18,a+1.23,gold,.95,1.7);
    }
    const sun=-1.17+.36*sin(phase);
    glow(core*cos(sun),core*sin(sun),r*.48,gold,.5+.24*swell);
    beacon(core*cos(sun),core*sin(sun),w<600?2.6:4,gold);
    orbits(false);
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  }
  function tick(now){
    const dt=min(.1,(now-last)/1000);
    if(dt>=(w<600?.030:.015)){
      last=now;time+=dt;
      const follow=1-Math.exp(-5*dt);
      x+=(mx-x)*follow;y+=(my-y)*follow;
      draw();
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);
    if(still.matches){x=y=0;draw();return}
    if(visible&&!document.hidden){last=performance.now();frame=requestAnimationFrame(tick)}
  }
  standby.addEventListener('pointermove',e=>{
    const box=standby.getBoundingClientRect();
    mx=2*(e.clientX-box.left)/w-1;my=2*(e.clientY-box.top)/h-1;
  });
  standby.addEventListener('pointerleave',()=>{mx=my=0});
  document.addEventListener('visibilitychange',sync);
  still.addEventListener('change',sync);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(standby);
  new ResizeObserver(resize).observe(standby);
  resize();sync();


})();
