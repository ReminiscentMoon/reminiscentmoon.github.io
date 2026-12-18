const $ = s => document.querySelector(s);
const canvas = $('#tide');
const ctx = canvas.getContext('2d');
const preference = matchMedia('(prefers-reduced-motion: reduce)');
const motion = $('.motion');
let paused = preference.matches, frame, previous, elapsed = 0;

// A small sloop tacks along the distant channel. Draw sails in stepped rows.
function sailboat(c,t){
  const course = t*.055;
  const x = Math.round(784+254*Math.cos(course+.87));
  boatX=x/2;
  const y = 584+Math.round(1.2*Math.sin(2*t)+.5*Math.sin(3.1*t));
  c.save();
  c.translate(x,y);
  const bearing = Math.sin(course+.87);
  c.scale(Math.sign(bearing)*(.38+.62*Math.min(1,Math.abs(bearing)*6)),1);
  function bar(x,y,w,h,color){
    c.fillStyle=color;
    c.fillRect(x,y,w,h);
  }
  for(let i=0;i<8;i++){
    const k=Math.round(3*Math.sin(i*3+t*2));
    bar(k-10+i,3+i*3,19-i*2,1+i%2,i%2?'#71ebff99':'#fffdeba8');
    bar(23+i*3+Math.floor((t*8+i)%7),i%3-2,6,1,'#adfaffaa');
  }
  bar(1,-51,2,49,'#263978');
  bar(1,-53,1,47,'#fff9d7');
  bar(3,-51,6,2,'#ff6440');
  bar(9,-50,3,2,'#ffc654');
  for(let j=0;j<19;j++){
    let w=Math.floor(j*1.06+Math.sin(j*.16)*2);
    bar(-w,-44+j*2,w,2,'#fcfff2');
    bar(-w,-44+j*2,2,2,'#bcefff');
    bar(4,-46+j*2,1+Math.floor(j*.78),2,'#d2f2ff');
    bar(4+Math.floor(j*.78),-46+j*2,2,2,'#fffce1');
    if(j>13) bar(5,-46+j*2,j-12,2,'#86c9ff');
  }
  bar(-9,-8,17,4,'#ffca72');
  bar(-5,-8,11,2,'#272f75');
  bar(-25,-5,48,2,'#34226e');
  bar(-23,-3,44,3,'#fff7da');
  bar(-18,-1,36,2,'#f5592d');
  bar(-15,1,29,2,'#1a2f88');
  bar(-26,1,10,1,'white');
  c.restore();
}

const mode = $('#time-mode');
try {
  const saved = localStorage.getItem('moon.time');
  if ([...mode.options].some(o => o.value === saved)) mode.value = saved;
} catch {}
let transition;
function lighting(t) {
  if(mode.value !== 'auto') return [Number(mode.value==='dusk'),Number(mode.value==='night')];
  // Six minutes from midday through sunset, night and dawn.
  const phase = Math.min(t%360,360-t%360);
  const ramp = a => Math.min(1,Math.max(0,(phase-a)/30));
  return [ramp(60)-ramp(115),ramp(115)];
}
let light=lighting(0);
mode.onchange = () => {
  try { localStorage.setItem('moon.time',mode.value); } catch {}
  transition=paused ? null : {start:elapsed,from:light};
  paint();
};

let boatX, beacon=-10, bell=-10;
const ripples=[];
function hit(event) {
  if(event.target.closest('article,header,dialog,a,button,.scene-controls') ||
      document.querySelector('dialog[open],:popover-open')) return {};
  const rect=canvas.getBoundingClientRect();
  const x=Math.round((event.clientX-rect.left)*836/rect.width);
  const y=Math.round((event.clientY-rect.top)*470/rect.height);
  if(Math.abs(x-169)<14 && Math.abs(y-238)<21) return {target:'tower'};
  if(Math.abs(x-boatX)<17 && y>261 && y<297) return {target:'boat'};
  if(bottleAt(x,y)) return {target:'bottle'};
  if(isOpenWater(x,y)) return {target:'water',x,y};
  return {};
}
document.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse') document.body.classList.toggle('hotspot',!!hit(e).target);
});
document.addEventListener('click',e=>{
  const {target,x,y}=hit(e);
  if(target==='bottle') $('#letter').showPopover();
  if(target==='boat') { window.ringBoat?.(); bell=elapsed; }
  if(target==='tower') beacon=elapsed;
  if(target==='water'){
    if(ripples.length>=6) ripples.shift();
    ripples.push({x,y,t:elapsed});
  }
  if(paused && target) paint();
});

function drawRipples(c,t){
  while(ripples.length && t-ripples[0].t>1.5) ripples.shift();
  c.save();
  for(const {x,y,t:start} of ripples){
    for(let ring=0;ring<3;ring++){
      const age=(t-start-ring*.18)/1.14;
      if(age<0 || age>=1) continue;
      const r=3+25*(1-(1-age)**2);
      c.globalAlpha=(1-age)**1.3;
      for(let i=0;i<6.28;i+=.04){
        const px=x+Math.round(Math.cos(i)*r),py=y+Math.round(Math.sin(i)*r*.32);
        if(!isOpenWater(px,py) || Math.sin(i*6+age*3)<-.78) continue;
        c.fillStyle='#125397';c.fillRect(px,py+1,1,1);
        c.fillStyle='#fffbd5';c.fillRect(px,py,1,1);
      }
    }
  }
  c.restore();
}

function signals(c,t) {
  const age=t-beacon;
  c.save();
  if(age<4){
    c.translate(169,234);
    const beam=c.createLinearGradient(0,0,220,0);
    beam.addColorStop(0,'#fff8ac');beam.addColorStop(1,'#fff6ba00');
    c.save();
    c.rotate(-.22-.29*Math.sin(age*2.3));
    c.globalAlpha=.55*Math.min(1,4-age);
    c.fillStyle=beam;
    for(let x=0;x<220;x++){
      const h=1+Math.floor(x*.085);
      c.fillRect(x,-h,1,2*h);
    }
    c.restore();
    c.globalAlpha=Math.min(1,4-age);
    c.fillStyle='#fff8aa';
    c.fillRect(-9,0,19,1);c.fillRect(0,-8,1,17);c.fillRect(-2,-2,5,5);
  }
  c.restore();
  if(t-bell<1.1){
    c.save();
    c.fillStyle='#ffdf54';c.strokeStyle='#071255';c.lineWidth=2;
    c.globalAlpha=Math.min(1,(1.1-t+bell)*3);
    c.font='bold 16px monospace';
    const y=264-Math.round((t-bell)*12);
    c.strokeText('♪',boatX+6,y);c.fillText('♪',boatX+6,y);
    c.restore();
  }
}

const cape=makeCape();
const world=document.createElement('canvas');
world.width=836;world.height=470;
const beach=world.getContext('2d',{alpha:false});
beach.imageSmoothingEnabled=false;
function paint(){
  const wind=seaWind(elapsed)*(.56*Math.sin(elapsed*1.38)+.27*Math.sin(elapsed*2.78+.2)+.17*Math.sin(elapsed*.72));
  light=lighting(elapsed);
  if(transition){
    const u=Math.min(1,(elapsed-transition.start)/1.2);
    light=light.map((v,i)=>transition.from[i]+(v-transition.from[i])*u*u*(3-2*u));
    if(u===1) transition=null;
  }
  cape.atmosphere(beach,elapsed,Math.max(0,1-light[0]*.85-light[1]));
  drawSurf(beach,elapsed,wind);
  drawRipples(beach,elapsed);
  drawWildlife(beach,elapsed);
  cape.headland(beach,elapsed,wind);
  drawPier(beach,elapsed,wind);
  drawFoliage(beach,elapsed,wind);
  drawWeather(beach,elapsed);
  drawDaylight(beach,elapsed,...light);
  signals(beach,elapsed);
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(world,0,0,canvas.width,canvas.height);
  ctx.save();
  ctx.globalAlpha=1-.26*light[1];
  sailboat(ctx,elapsed);
  ctx.restore();
  drawSky(ctx,elapsed);
}
function tick(now){
  const dt=now-previous;
  if(dt>=1000/24-0.5){
    elapsed+=Math.min(dt,100)/1000;
    previous=now;
    paint();
  }
  frame=requestAnimationFrame(tick);
}
function update(){
  cancelAnimationFrame(frame);
  document.body.classList.toggle('paused',paused);
  motion.title=paused?'Play motion':'Pause motion';
  motion.setAttribute('aria-label',motion.title);
  motion.textContent=paused?'▶':'Ⅱ';
  if(document.hidden || !ctx) return;
  paint();
  previous=performance.now();
  if(!paused) frame=requestAnimationFrame(tick);
}
motion.onclick=()=>{paused=!paused;update()};
preference.onchange=()=>{paused=preference.matches;update()};
document.addEventListener('visibilitychange',update);
update();

async function drawWordmark(){
  const target=$('main h1 canvas');
  const font='italic 700 78px Wordmark';
  await document.fonts.load(font);
  const c=target.getContext('2d');
  c.font=font;
  c.letterSpacing='1px';
  const name='Reminiscent Moon';
  c.save();
  c.translate(312,0);
  c.transform(1,0,-.09,1,3,0);
  c.scale(535/c.measureText(name).width,1);
  c.textAlign='center';
  c.lineJoin='round';
  const fill=c.createLinearGradient(0,20,0,66);
  fill.addColorStop(0,'#fffef3');fill.addColorStop(.55,'#fff9df');
  fill.addColorStop(.58,'#ffea94');fill.addColorStop(.91,'#ffce40');fill.addColorStop(1,'#fff495');
  for(const [dy,outline,color] of [[7,7,'#052588'],[4,8,'#050b55'],[0,5,'#080b45'],[0,1,'#fff1a1']]){
    c.lineWidth=outline;c.strokeStyle=color;c.strokeText(name,0,61+dy);
  }
  c.fillStyle=fill;c.fillText(name,0,61);
  c.restore();
  for(const x of [19,605]){
    for(const [r,col] of [[17,'#070c57'],[13,'#ffc12e'],[9,'#fff4a0'],[5,'#fff']]){
      c.fillStyle=col;
      for(let j=-r;j<=r;j++){
        const half=Math.round(r*(1-Math.abs(j)/r)**3);
        c.fillRect(x-half,40+j,half*2+1,1);
      }
    }
  }
}

