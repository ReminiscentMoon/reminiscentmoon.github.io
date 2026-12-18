// Tidepool visitors share the scene clock so pausing also freezes every splash.
(() => {
  const {sin,cos,PI,round,max,min} = Math;
  const ease = u => u*u*(3-2*u);
  const clamp = u => max(0,min(1,u));
  const pixel = (c,x,y,w,h,color) => {
    c.fillStyle=color;
    c.fillRect(round(x),round(y),w,h);
  };
  function sprite(rows,palette) {
    const sheet=document.createElement('canvas');
    sheet.width=max(...rows.map(row=>row.length));
    sheet.height=rows.length;
    const pen=sheet.getContext('2d');
    rows.forEach((row,y)=>[...row].forEach((key,x)=>{
      if (palette[key]) pixel(pen,x,y,1,1,palette[key]);
    }));
    return sheet;
  }
  const dolphin=sprite([
    '            dd',
    '            dad',
    '            dbbd',
    '           dbbbbdddddd',
    '        dddbaaaaaaaaahhdd',
    '      ddbbaaaaaaaaaaaaaabd',
    '    ddbbaaaabbbbbbbbbdbbbdddd',
    '   dbbbbbbbbbbbbbaahhhhhhhaad',
    '  dbbbaahhhhhhhbbbhhhddddddd',
    ' dbbaddd   ddddbbbddd',
    'dadd           dbbd',
    'dd              ddd',
  ],{d:'#102c6a',b:'#215898',a:'#559adc',h:'#c4f6ff'});
  const fish=sprite([
    '     dd',
    'd  ddaad',
    'addooyyd',
    ' dyywhd',
    'd  dhd'
  ],{d:'#1c326b',a:'#fa6340',o:'#ff9334',y:'#ffda56',w:'#fffede',h:'#ffedac'});
  function splash(c,x,y,u,size) {
    if(u<0 || u>=1) return;
    c.save();
    c.globalAlpha=1-u*u;
    const spread=round((.14+u)*size);
    for(const side of [-1,1]){
      pixel(c,x+side*spread-3,y,7,1,'#c2ffff');
      pixel(c,x+side*spread*.62-2,y+2,5,1,'#86faff');
      for(let k=1;k<=4;k++){
        const rise=size*u*(2.3-k*.22-2.5*u);
        if(rise>0)pixel(c,x+side*(k*u*.32*size+1),y-rise,k%2+1,1+round(1-u),'#fffef4');
      }
    }
    c.restore();
  }
  function leap(c,age,x,y,dx,h,duration,big=false){
    if(age<0 || age>duration+.88) return;
    const u=age/duration;
    const size=big?21:9;
    splash(c,x,y,age/.75,size);
    if(u<=1){
      const px=round(x+dx*u), py=round(y+size*.7-4*h*u*(1-u));
      pixel(c,px-size*.58,y+1,round(size*1.2),2,'#1529755e');
      c.save();
      c.beginPath(); c.rect(0,0,836,y); c.clip();
      c.translate(px,py);
      c.scale(Math.sign(dx),1);
      c.rotate(Math.atan(4*h*(2*u-1)/Math.abs(dx)));
      if(big){
        c.drawImage(dolphin,-14,-7);
        c.translate(-13,3);
        c.rotate(.36*sin(u*PI*3)-.28);
        pixel(c,-6,-2,6,2,'#143572');
        pixel(c,-5,-3,3,5,'#215898');
        pixel(c,-5,2,2,2,'#143572');
        pixel(c,-6,-4,2,2,'#143572');
      }else c.drawImage(fish,-4,-2);
      c.restore();
    }
    splash(c,x+dx,y,(age-duration+.08)/.95,size);
  }

  function crab(c,t,start,finish,shore){
    if(t<0 || t>=19) return;
    const stride=t+.24*sin(4*t);
    const progress=clamp(stride/7)-clamp((stride-11)/8);
    const x=round(start+(finish-start)*progress);
    const y=round(shore+(x-start)*.43+2*sin(t*1.6));
    const step=progress===1?0:round(sin(17*t));
    c.save();
    c.translate(x,y);
    pixel(c,-7,2,15,2,'#94334763');
    for(const side of [-1,1]){
      for(let j=0;j<3;j++) pixel(c,side*(4+j*2)-1,1+(j%2?step:-step),2,2,'#b73631');
      const claw=-4+round(sin(4*t+side)*1.4);
      pixel(c,side*5-1,claw+2,2,1-claw,'#bd2831');
      pixel(c,side*7-2,claw,5,3,'#fc472a');
      pixel(c,side*7-2,claw-1,2,2,'#ff9c33');
      pixel(c,side*7+1,claw-1,1,1,'#f93a2b');
      pixel(c,side*2-1,-5,2,3,'#81253c');
      pixel(c,side*2-1,-5,1,1,'#fff7c5');
    }
    pixel(c,-4,-3,9,5,'#cf3226');
    pixel(c,-3,-3,7,3,'#ff6430');
    pixel(c,-2,-3,4,1,'#ffb63c');
    c.restore();
  }

  const flask=sprite([
    '    oo','    oo','   dwwd','    da','    da','   dwwd',
    '  dawggd','  dwyygd','  dwppgd','  dwppgd','  dagygd',
    '  dagggd','  dgaaad','   dddd'
  ],{o:'#ae542b',d:'#123769',w:'#ffffff',g:'#08c6af',a:'#88ffe3',p:'#fff8c7',y:'#ffbd54'});
  let bottle;
  window.bottleAt=(x,y)=>!!bottle && Math.hypot(x-bottle.x,y-bottle.y)<17;
  function drift(c,t){
    bottle=null;
    if(t<0 || t>=28) return;
    const water=1-ease(clamp(t/7))+ease(clamp((t-23)/5));
    const x=round(277+water*(30+4*sin(t*2)));
    const y=round(442-water*(66+2*cos(t*3)));
    c.save();
    c.globalAlpha=clamp(min(t,28-t));
    if(c.globalAlpha>.4) bottle={x,y};
    pixel(c,x-6,y+5,14,2,'#2e274966');
    c.save();
    c.translate(x,y); c.rotate(1.06+water*(.42*sin(3*t)-.8));
    c.drawImage(flask,-5,-8);
    c.restore();
    if(water>.48) pixel(c,x-6,y+4,13,1,'#dfffff');
    const shine=round(4*max(0,cos(t*2.9))**7);
    if(shine){
      pixel(c,x-shine,y-5,2*shine+1,1,'#fffbd0');
      pixel(c,x,y-5-shine,1,2*shine+1,'#ffffff');
    }
    c.restore();
  }

  window.drawWildlife=(c,t)=>{
    const shoal=t%23;
    leap(c,shoal-4,251,335,34,19,.83);
    leap(c,shoal-4.33,230,339,32,16,.72);
    leap(c,shoal-16,504,357,-45,21,.91);
    leap(c,t%49-15,540,320,-92,59,1.72,true);
    crab(c,t%43-6,96,218,383);
    crab(c,t%61-24,335,220,473);
    drift(c,t%112-31);
  };
})();
