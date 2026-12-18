// Paint the evening light at the same resolution as the world, before upscaling.
window.drawDaylight = (() => {
  const {round, sin, cos, sqrt, abs, min, max} = Math;
  let seed = 671;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const stars = Array.from({length: 420}, () => {
    const x = rand()*705, y = rand()*232;
    // Leave the tops of the cloud banks and the palm in silhouette.
    if (y > min(75 + max(0,x-158)*.8, 220, 127+(626-x)*.72) ||
        (x-568)**2+(y-73)**2 < 29**2) return;
    return [round(x),round(y),rand()*7,rand()**4];
  }).filter(Boolean);
  const bugs = Array.from({length: 39}, (_,i) =>
    [i<28 ? 8+rand()*195 : 670+rand()*155, i<28 ? 345+rand()*118 : 393+rand()*62,rand()*20]);
  const flecks = Array.from({length: 340}, () => [rand()**1.6,rand()-rand(),rand()*7,rand()]);
  const lights = [[169,234,10],[786,255,16],[809,255,14],[742,222,22],[718,272,34]];
  function gradient(stops) {
    const g=document.createElement('canvas').getContext('2d').createLinearGradient(0,0,0,470);
    for(const [y,color] of stops) g.addColorStop(y/470,color);
    return g;
  }
  const rose=gradient([[0,'#df80ce'],[167,'#ff9aab'],[288,'#ffd38f'],[320,'#ec80a2'],[470,'#ff9e93']]);
  const blue=gradient([[0,'#151548'],[185,'#554193'],[288,'#766bc4'],[310,'#4852a3'],[470,'#484897']]);
  const twilight=gradient([[0,'#38085b'],[150,'#801d58'],[230,'#9a3246'],[290,'#6d1340'],[470,'#4b0531']]);
  const midnight=gradient([[0,'#07062a'],[180,'#161455'],[254,'#211454'],[316,'#100940'],[470,'#0f073b']]);

  function glow(c,x,y,r,color) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);
    g.addColorStop(1,color+'00');
    c.fillStyle=g;
    c.fillRect(x-r,y-r,r*2,r*2);
  }
  function twilightSky(c,t,d,n){
    if(d){
      c.globalAlpha=d;
      glow(c,438,280,236,'#ff7631');
      glow(c,438,281,91,'#ffb74b');
      for(let y=-16;y<=6;y++){
        if(y===1 || y===5) continue;
        const w=round(sqrt(256-y*y));
        c.fillStyle=y<0?'#fffbe1':'#ffea98';
        c.fillRect(438-w,282+y,2*w+1,1);
      }
    }
    for(const [x,y,p,size] of stars){
      const blink=.5+.5*sin(t*(.72+size)+p);
      c.globalAlpha=(n+d*.33)*(.22+.73*blink);
      c.fillStyle=p<2?'#ffe8a8':'#bdefff';
      c.fillRect(x,y,1,1);
      if(size>.76 && blink>.48){
        const r=round(2*blink);
        c.fillRect(x-r,y,1+r*2,1);
        c.fillRect(x,y-r,1,1+r*2);
      }
    }
    c.globalAlpha=(d*.56+n)*(.86+.12*sin(t*1.15));
    glow(c,569,73,68,'#449dff');
    // Match the crescent's two disc outlines in cape.js.
    c.fillStyle='#fff6c6';
    for(let y=-23;y<=23;y++)for(let x=-23;x<=23;x++){
      if(x*x+y*y<=552 && (x+9)**2+(y+7)**2>=550)c.fillRect(569+x,73+y,1,1);
    }
    const pass=(t+9)%17;
    if(n && pass<1.15){
      const start=290+round(220*sin(17*Math.floor((t+9)/17)));
      for(let i=0;i<64;i++){
        const k=pass*152-i;
        if(k<0) break;
        c.globalAlpha=n*min(1,pass*6,(1.15-pass)*3)*(1-i/64)**2;
        c.fillStyle=i<5?'#fff9c6':'#75dcff';
        c.fillRect(start+round(k),38+round(k*.38),2,i<5?2:1);
      }
    }
  }

  function glitter(c,t,a,x0,warm){
    for(const [depth,offset,p,size] of flecks){
      const pulse=sin(t*(1.65+size)+p);
      if(pulse<-.26)continue;
      const y=round(291+depth*(warm?90:81)+pulse*depth);
      const x=round(x0+offset*(19+depth*61)+sin(t+p)*3-depth*(warm?4:32));
      if(x>567 || y>360 && x>544)continue;
      c.globalAlpha=a*(pulse+.26)*.68*(1-depth**2);
      c.fillStyle=warm?(p<4?'#ff8b25':'#ffffb6'):(p<4?'#3dcfff':'#fffcd6');
      c.fillRect(x,y,round(1+size*(3+depth*8)),1);
    }
  }

  return function drawDaylight(c,t,dusk,night){
    const weight=dusk+night;
    if(!weight) return;
    c.save();
    c.globalCompositeOperation='multiply';
    c.globalAlpha=dusk;c.fillStyle=rose;c.fillRect(0,0,836,470);
    c.globalAlpha=night;c.fillStyle=blue;c.fillRect(0,0,836,470);
    c.globalCompositeOperation='screen';
    c.globalAlpha=dusk;c.fillStyle=twilight;c.fillRect(0,0,836,470);
    c.globalAlpha=night;c.fillStyle=midnight;c.fillRect(0,0,836,470);
    if(night) glow(c,420,283,192,'#213c8d');
    twilightSky(c,t,dusk,night);
    if(dusk)glitter(c,t,dusk,438,true);
    if(night)glitter(c,t,night,561,false);
    const lit=night+dusk*.66;
    c.globalAlpha=lit;
    c.fillStyle='#ffae49';
    for(let y=216;y<=228;y+=2){
      c.fillRect(735,y,6,1);c.fillRect(744,y,6,1);
    }
    for(let y=255;y<284;y+=8)c.fillRect(825,y,4,5);
    c.fillRect(713,258,24,1);
    c.fillRect(713,260,1,17);
    for(const [x,y,r] of lights){
      c.globalAlpha=lit*(.85+.07*sin(t*2+x));
      glow(c,x,y,r,'#ff771c');
      if(r<20){
        c.fillStyle='#fff6a6';
        c.fillRect(x-1,y-2,3,4);
      }
    }
    for(const [x,y,p] of bugs){
      const intensity=max(0,sin(t*(.75+p*.026)+p*4))**3;
      if(intensity<.04)continue;
      const u=round(x+11*sin(t*.6+p)+4*sin(t*1.11+p));
      const v=round(y+8*cos(t*.9+p)+4*cos(t*1.21+p));
      c.globalAlpha=lit*intensity;
      glow(c,u,v,5,'#bc9d18');
      c.fillStyle='#fffda1';c.fillRect(u,v,2,2);
    }
    c.restore();
  };
})();
