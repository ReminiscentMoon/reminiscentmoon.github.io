// Each blade is a curved ribbon painted one pixel-wide cross-section at a time.
(() => {
  const W = 836, H = 470;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext('2d');
  const sheet = c.createImageData(W, H);
  const pixels = new Uint32Array(sheet.data.buffer);
  const {abs, cos, sin, floor, round, max, min, sqrt, hypot, atan2, PI} = Math;
  const palette = s => s.split(' ').map(h => {
    const n = parseInt(h, 16);
    return (0xff000000 | (n & 255) << 16 | n & 65280 | n >> 16) >>> 0;
  });
  const greens = palette('101952 042956 004453 00553e 087132 388e14 6fb407 a8d606 d2f517 f6fe57 fffeda');
  const bark = palette('17143b 29204c 473359 773f45 ab4a30 dc6a29 f99845 ffca79 ffedaf fffdea');
  const gold = palette('9b231b dd4913 ff8012 ffb620 ffde25 fff578 fffff2');
  const reds = palette('4e093d 81043f b60340 d7083c ee0c42 ff254e ff3c59 ff5766 ff727a ffada1 ffe9cb');
  const white = palette('3b468b 657ac8 9baef3 cad8ff f9ffff fffdec');
  const leaf = i => greens[max(0, min(10, floor(i)))];
  const dot = (x,y,color) => {
    x = round(x); y = round(y);
    if (x >= 0 && x < W && y >= 0 && y < H) pixels[x + W*y] = color;
  };
  function stroke(x,y,u,v,color,size=1) {
    const n = max(1,abs(u-x),abs(v-y));
    for(let j=0;j<=n;j++){
      const a=round(x+(u-x)*j/n), b=round(y+(v-y)*j/n);
      for(let k=0;k<size;k++) for(let l=0;l<size;l++) dot(a+k,b+l,color);
    }
  }
  function fruit(x,y,w,h,p,angle=0) {
    for(let j=-h;j<=h;j++) for(let i=-w;i<=w;i++){
      const a=i/w,b=j/h,r=a*a+b*b;
      if(r>1) continue;
      const light = .5 - .33*a - .47*b - r*.23 + .08*sin(i*2+j+angle);
      let l = r>.84 ? (a+b<-.6?.47:0) : light;
      const gleam=(a+.37)**2+(b+.39)**2;
      if(gleam<.065) l=1;
      dot(x+i,y+j,p[max(0,min(p.length-1,round(l*(p.length-1))))]);
    }
  }

  // The palm leaflets turn from backlit chartreuse into deep blue shade.
  function blade(x,y,u,v,bend,width,tone,seed,wide=false) {
    const dx=u-x, dy=v-y, arc=4*bend;
    const vertical = abs(dx)<abs(dy), length=max(1,hypot(dx,dy));
    const bowX=arc*abs(dy)/length, bowY=arc*abs(dx)/length;
    const n = Math.ceil(max(abs(dx), abs(dy)+abs(arc))*1.35);
    for(let i=0;i<=n;i++){
      const s=i/n, k=s*(1-s), a=x+s*dx-k*bowX, b=y+s*dy-k*bowY;
      const edge = .46*width*(wide?sqrt(4*k):(.42+2.9*k)*(1-s*s));
      const ridge = wide && (floor(s*22+seed)%4===0) ? .8 : 0;
      const r=round(edge+ridge), l=round(edge*.87);
      const zone = tone + (s<.18?1:s>.78?-1:0);
      for(let j=-l;j<=r;j++) {
        const px=round(a)+(vertical?j:0), py=round(b)+(vertical?0:j);
        let z=zone;
        if(j>0) z-=2;
        if(j===r) z-=1;
        if(j===-l && l>0 && s<.73) z+=1.6;
        if(j===0 && s<.88) z+=wide?2:1;
        if(wide && j!==0 && (floor(s*54+abs(j)*2.4+seed)%12<2)) z++;
        if(s>.12 && s<.58 && ((px+py*3+seed)&15)===0) z+=1;
        dot(px,py,leaf(z));
      }
    }
  }

  function palm(t,wind) {
    function frond(x,y,cx,cy,u,v,len,count,phase,light=0) {
      const wave=sin(t*1.75+phase), push=wind*4+wave*1.3;
      const sign=u<x?-1:1;
      function along(s) {
        const k=2*s*(1-s);
        return [
          (1-s)**2*x+k*cx+s*s*(u+push),
          (1-s)**2*y+k*cy+s*s*(v+push*.68+sin(t*1.4+phase)*2)
        ];
      }
      for(let i=count;i>=1;i--) {
        const s=(i-.36+.22*cos(i*5+phase))/count;
        const [a,b]=along(s);
        const d=len*(.35+.67*sin(PI*s))*(.92+.12*sin(i*31.8+phase));
        const flick=sin(t*2.26+phase-s*4+i*.15);
        const dx=sign*d*(.65-s*.64)+push*(.44+s)+1.8*flick;
        const dy=d*(.71+s*.34)+1.4*wave+flick;
        const tone=light+2.6+6*s*s+.88*sin(i*2.3+phase);
        const w=max(2,len*.196*(1.32-.48*s)+sin(i*6.8));
        if (abs(y-v)>abs(x-u)) {
          // Steep leaves expose the blue reverse face on the inland side.
          blade(a,b,a+d*(.52-s*.52)+push,b+dy*.88,-d*.08,w,tone-2,i);
        }
        blade(a,b,a+dx,b+dy, -sign*d*.076,w,tone,i);
        blade(a,b,a+dx+sign*d*.48,b+dy*.48, d*.072,w*.86,tone+2.1,i);
        if(i%3) {
          const [ex,ey]=along(s+.042);
          stroke(a,b-1,ex,ey-1,leaf(tone+2.3));
        }
      }
      let [a,b]=along(0);
      for(let j=1;j<=46;j++) {
        const s=j/46, [m,n]=along(s);
        stroke(a,b,m,n,leaf(2+light+4*s),s<.33?3:2);
        stroke(a,b,m,n,leaf(7+light+3.4*s+(j%4===1?1:0)));
        if(s>.55 && j%5<4) stroke(a,b-1,m,n-1,leaf(8+light+s*2));
        a=m;b=n;
      }
      blade(a,b,a+sign*5+push*.25,b+len*.44,2,3,7+light,phase);
    }
    // A second palm peeks from behind the cottage roof.
    frond(853,132,834,109,813,131,13,10,1);
    frond(854,147,824,124,799,153,19,13,2);
    frond(844,152,806,154,791,187,23,13,3);
    frond(847,164,821,173,818,210,22,9,4);
    frond(819,68,842,-7,864,22,34,12,3);
    frond(820,66,818,-6,773,38,22,11,2);
    frond(818,68,762,-18,646,66,36,19,.4);
    frond(817,67,769,61,730,92,43,13,3.6,-1);
    frond(819,68,719,30,680,137,49,21,1.2);
    frond(824,72,778,94,779,151,42,15,4.3);
    for(let y=64;y<147;y++) {
      const f=y-64, x=819+f*.38+f*f*.0017, w=8+f*.041;
      for(let j=-round(w);j<=w;j++){
        const a=j/w, q=(f+4*a+sin(j*2)*.7+12)%12;
        let z=round(3.4-2.5*a+(q>8?1:0)+sin(j*2+cos(y*.3))*.62);
        if(y<90) z-=2;
        if(q<2) z-=3;
        if(q>10 && a<.2) z+=2;
        if(a<-.84) z+=2;
        dot(x+j,y,bark[max(0,min(9,z))]);
      }
    }
    fruit(828,72,7,7,bark);
    fruit(815,75,6,6,bark,2);
    fruit(819,67,8,7,bark,1);
    fruit(824,83,6,6,bark);
  }
  function shadow(ctx) {
    if(!window.pierMask) return;
    shade.clearRect(0,0,W,H);
    shade.imageSmoothingEnabled=false;
    shade.save();
    shade.transform(.9,-.084,.14,.74,86,377);
    shade.drawImage(canvas,623,0,213,219,623,0,213,219);
    shade.restore();
    shade.save();
    shade.transform(.81,-.071,.04,.66,170,470);
    shade.drawImage(canvas,623,0,213,170,623,0,213,170);
    shade.restore();
    shade.globalCompositeOperation='source-in';
    shade.fillStyle='rgba(14,32,115,.71)';
    shade.fillRect(0,302,W,168);
    shade.globalCompositeOperation='destination-in';
    shade.drawImage(window.pierMask,0,0);
    shade.globalCompositeOperation='source-over';
    ctx.drawImage(shade.canvas,0,0);
  }
  const shade=document.createElement('canvas').getContext('2d');
  shade.canvas.width=W;
  shade.canvas.height=H;

  // Five ruffled, overlapping petals. The darker throat, pleats and pale
  // petal rims all follow the local angle of each petal as the bloom nods.
  function flower(x,y,r,rot) {
    const R=round(r*1.2);
    for(let j=-R;j<=R;j++) for(let i=-R;i<=R;i++) {
      const a=i+.17*j,b=j*1.13,d=hypot(a,b)/r;
      if(d>1.16) continue;
      const theta=atan2(b,a)-rot;
      const phi=theta*5-.95*d+.2;
      const fold=sin(phi*6-2*d)+.6*sin(phi*9+d);
      const rim=.96+.098*cos(phi)+.04*cos(3*phi)+.022*fold+.012*sin(24*phi);
      if(d>rim) continue;
      const seam=cos(phi-d*.33);
      const light=-.033*(i+j);
      let z=5.7+light+.45*fold+sin(phi*3)*.48;
      if(d<.61) z-=(.61-d)*10;
      if(seam<-.83) z-=1.6;
      if(seam<-.97) z-=1.2;
      if(d>rim-.055) z+=1;
      if((sin(phi*6+d)>.93 || sin(phi*11-d*2)>.95) && d<.81) z-=1;
      if((cos(phi*6-2*d)>.94 || cos(phi*11+d)>.96) && d>.53 && d<.94) z+=1.8;
      if(d>.56 && ((i*3+j*7)&15)===0) z+=.88;
      dot(x+i,y+j,reds[max(0,min(10,floor(z)))]);
    }
    const ex=x+r*cos(rot-.48)*.91,ey=y+r*sin(rot-.48)*.91;
    stroke(x,y+1,ex,ey+1,reds[1],2);
    stroke(x,y,ex,ey,gold[2],2);
    stroke(x+1,y,ex,ey,gold[5]);
    for(let j=0;j<21;j++) {
      const s=.61+.42*((j*11)%21)/21;
      const a=x+(ex-x)*s, b=y+(ey-y)*s, k=sin(j*2.6)*3.9;
      stroke(a,b,a+k,b+k*.85,gold[2]);
      dot(a+k,b+k*.85,gold[4]);
      dot(a+k,b+k*.85-1,j%3===0?gold[6]:gold[5]);
    }
    for(let j=0;j<5;j++) fruit(ex+cos(j*1.26)*3,ey+sin(j*1.26)*3,1,1,reds);
  }
  function daisy(x,y,r,rot) {
    stroke(x-4,y+21,x,y,greens[3],2);
    stroke(x-4,y+21,x,y,greens[6]);
    for(let i=0;i<8;i++) {
      const a=rot+i*PI/4;
      for(let k=0;k<=2*r;k++) {
        const s=.5*k/r;
        const width=round(2.3*sin(s*2.6));
        for(let h=-width;h<=width;h++) {
          const u=s*r*cos(a)-h*sin(a),v=(s*r*sin(a)+h*cos(a))*.78;
          dot(x+u,y+v,white[s<.46?1: h===width ? 2 : (h===-width?3:5)]);
        }
      }
    }
    fruit(x,y,4,3,gold);
    dot(x+1,y-2,gold[5]);
  }

  function garden(t,wind) {
    // An irregular hedge anchors the sunlit spear leaves against the sand.
    for(let y=352;y<H;y++) {
      const s=(y-352)/118;
      const n=round(8+147*s*s+13*sin(s*8)+4*sin(s*51));
      for(let x=0;x<n;x++){
        dot(x,y,greens[1+round(sin(x*.3-y*.23)*sin(x*.13+y*.16))]);
      }
    }
    function sprig(x,y,u,v,bend,width,tone,seed) {
      const ratio=hypot(u-x,v-y)/55;
      const wave=sin(t*2.25+x*.07+y*.14+seed*.27);
      const push=(3.6*wind+1.7*wave)*ratio;
      blade(x,y,u+push,v+push*.38+wave,bend+wave*.65,width,tone,seed,true);
    }
    // Glossy hibiscus leaves in the shade and their smaller sunny neighbors.
    for(let j=0;j<51;j++){
      const x=14+(j*31)%79, y=394+(j*19)%83;
      const a=j*2.4;
      const l=21+9*sin(j*8);
      sprig(x,y,x+cos(a)*l,y+sin(a)*l,-4*cos(j),9+j%8,2+j%4,j);
    }
    function fan(x,y,size,seed) {
      for(let j=0;j<10;j++) {
        const a=-2.92+j*.342+sin(j+seed)*.11, d=size*(.64+.34*cos(j*2+seed));
        sprig(x,y,x+cos(a)*d,y+sin(a)*d,d*.22,5+j%4,4+j%4,seed+j);
      }
    }
    fan(-7,358,67,4);
    fan(-17,313,46,5);
    for(let i=0;i<7;i++) {
      const y=267+i*4;
      sprig(-15,y-6,17-i*2,y,7,7,6-i%3,i);
      sprig(-15,y-4,12-i*2,y+9,8,6,3+i%3,i);
    }
    fan(104,440,50,1);
    fan(109,455,46,3);
    fan(152,475,34,1);
    fan(179,481,33,3);
    fan(221,482,37,7);
    fan(247,489,40,5);
    for(const p of [
      [-9,359,56,344,16,12,6],[-9,354,40,305,8,10,6],[-6,330,18,293,4,9,6],
      [59,412,108,394,12,14,7],[61,414,108,415,11,16,4],
      [41,400,9,425,6,15,4],[36,446,8,486,4,18,5],[29,446,57,469,5,18,4],
      [98,444,152,430,21,8,6],[104,444,132,399,9,8,7],
      [114,461,147,449,11,8,5],[100,462,67,484,10,15,3],
    ]) sprig(...p,p[2]);
    const sway=(phase)=>1.75*wind+1.22*sin(t*1.85+phase);
    flower(42+sway(.1),377+.85*sin(t*1.7),33,-.36+.028*wind);
    flower(22+sway(1.2),436+.82*sin(t*2+1),32,-.23+.041*wind);
    for(const [x,y,r] of [[87,439,13],[136,446,12],[106,457,13],[73,455,14]]) {
      daisy(x+sway(x),y+sin(t*2+x)*.78,r,x+.13*wind);
    }
  }
  window.drawFoliage = function(ctx,t,wind=0) {
    pixels.fill(0);
    palm(t,wind);
    garden(t,wind);
    c.putImageData(sheet,0,0);
    shadow(ctx);
    ctx.drawImage(canvas,0,0);
  };
})();
