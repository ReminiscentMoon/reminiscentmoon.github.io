// The bay is painted on the same pixel grid as the rest of the scene.
// Only the bottom strip is rasterized. All distances below are in scene pixels.
window.drawSurf = (() => {
  const W = 836, Y = 289, H = 470 - Y;
  const sheet = document.createElement('canvas');
  sheet.width = W;
  sheet.height = H;
  const pen = sheet.getContext('2d'), frame = pen.createImageData(W,H);
  const rgba = new Uint32Array(frame.data.buffer);
  const pixels = new Uint32Array(W*H), bed = new Uint32Array(W*H);
  const {sin, cos, PI, floor, round, min, max, abs, sqrt} = Math;
  const tau = 2 * PI, sat = a => min(1,max(0,a));
  let seed = 372131;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  function mix(a,b,f) {
    if (f >= 1) return b;
    if (f <= 0) return a;
    const n = f*256|0;
    return ((((a&0xff00ff)*(256-n) + (b&0xff00ff)*n) >>> 8) & 0xff00ff) |
           ((((a&0xff00)*(256-n) + (b&0xff00)*n) >>> 8) & 0xff00);
  }
  function dot(x,y,c) {
    if (x>=0 && x<W && y>=Y && y<470) pixels[(y-Y)*W+x] = c;
  }
  function bar(x,y,w,c) {
    if (y<Y || y>=470) return;
    const i = (y-Y)*W;
    pixels.fill(c,i+max(0,x),i+min(W,x+w));
  }
  const grain = Float32Array.from({length:65536},() => rnd()-.5);
  function noise(u,v) {
    const x = floor(u), y = floor(v), s = u-x, t = v-y;
    const i = x+256*y;
    return (grain[i&65535]*(1-s)+grain[(i+1)&65535]*s)*(1-t) +
           (grain[(i+256)&65535]*(1-s)+grain[(i+257)&65535]*s)*t;
  }
  // High-water mark around the cove, including the distant return beach.
  const shore = new Float32Array(W);
  const edge = [318,329,342,352,364,374,384,392,397,402,407,415,422,427,
                433,440,445,451,457,463,469,475,481,486,491,495,500];
  for (let x=0;x<W;x++) {
    const u = min((x-50)/20,25.99), i = floor(u);
    shore[x] = u<0 ? 318 : edge[i]+(edge[i+1]-edge[i])*(u-i)+max(0,x-570)*.24;
  }
  const reef = new Uint32Array(W*H);
  // Slabs of submerged coral, built from broken ledges with a light-facing top.
  for (const [cx,cy,w,h] of [[502,330,25,2],[454,340,28,4],[487,343,24,4],
       [520,347,33,6],[349,346,31,5],[364,348,20,4],[392,376,24,7],[404,379,25,6],
       [443,369,23,5],[474,370,36,9],[502,365,29,6],[288,374,25,6],[301,376,14,4]]) {
    for(let y=cy-h-3;y<=cy+h+4;y++) for(let x=cx-w-6;x<=cx+w+6;x++){
      const u=(x-cx)/w, v=(y-cy)/h;
      const n=noise(x*.12,y*.25), m=noise(x*.32+y*.17,y*.44);
      const d=u*u+v*v+n*.9+m*.8;
      if(d>1.22) continue;
      let col=0x0862a6;
      if(d<1.01) {
        const face=-v*.48-u*.13+n*.44+m*1.23+rnd()*.21;
        col=face<-.36?0x063885:face<-.11?0x074a87:face<.12?0x055988:
            face<.24?0x078687:face<.4?0x129b88:face<.55?0x66c882:
            face<.72?0xc1d574:0xffdd98;
        if(rnd()<.04) col=0x1ea5af;
      }
      reef[(y-Y)*W+x]=col;
    }
  }
  // Sand, wet sand and seafloor stay fixed when the water runs out.
  for(let y=Y;y<470;y++) for(let x=0;x<W;x++){
    const i=(y-Y)*W+x, z=y-Y, depth=shore[x]-y;
    const dither=((x+y)&1)-.5, g=rnd();
    const ripple=noise(x*.062,y*.24)*5+noise(x*.26,y*.43)*2+dither*.75;
    const wet=depth+ripple-1.9*sin(x*.087)-1.2*sin(x*.15);
    let sand = wet< -29 ? 0xfff1d2 : wet< -22 ? 0xffe8bd : wet< -17 ? 0xffdaa8 :
               wet< -14 ? 0xf4c3a1 : wet< -9 ? 0xe7b6a5 : wet< -6 ? 0xd3b0b6 :
               wet< -3 ? 0xbdb2d4 : 0xb1badf;
    if(g<.034 || (g<.23 && dither>0 && noise(x*.036,y*.08)>.14))
      sand=mix(sand,g<.014?0xe9946f:0xfffafa,g<.005?.63:.48);
    if(g>.983) sand=mix(sand,0xf2af79,.44);
    bed[i]=sand;
    if(x<46 || depth < -16) continue;
    const a=z*.84+ripple;
    let col=a<12?mix(0x0039b6,0x004ecc,a/12):
            a<38?mix(0x004ecc,0x00bbee,(a-12)/26):
            a<75?mix(0x00bbee,0x00dadb,(a-38)/37):
                 mix(0x00dadb,0x0ef5de,(a-75)/65);
    col=mix(col,0x18deda,.7*sat((46-depth+ripple)/39)*sat((z-13)/31));
    const coast=sat((34-depth+ripple)/35);
    col=mix(col,0x7adedd,coast);
    col=mix(col,0xc4bcd1,.77*sat((18-depth+ripple)/23));
    if(reef[i]) col=mix(col,reef[i],.94-.23*sat((370-y)/32));
    pixels[i]=col;
  }
  const sea = pixels.slice();
  // Sun stars and individual wind streaks. Reflected light is concentrated
  // vertically below a gap in the clouds.
  const flecks = Array.from({length:1250},(_,i)=>{
    const sun=i<270, z=2+rnd()**1.65*(sun?63:132);
    const x=sun?301+(rnd()-rnd())*(40+z*1.85):46+rnd()*618;
    return {x,z,sun,phase:rnd()*tau,rate:1.9+rnd()*2.8,w:1+rnd()*(2+z*.074)};
  });
  function glint(x,y,r,light) {
    // A short horizontal flash opens into a four-point pixel star.
    const reach=r*light, height=reach*light;
    const extent=Math.ceil(reach*1.7);
    for(let dy=-extent;dy<=extent;dy++) for(let dx=-extent;dx<=extent;dx++){
      const i=(y+dy-Y)*W+x+dx;
      const halo=sat(1-(dx*dx+dy*dy*1.4)/(extent*extent));
      const ray=dy===0 ? reach+1-abs(dx) : dx===0 ? height+1-abs(dy)
                : reach*.56+1-abs(dx)-abs(dy);
      const glow=mix(pixels[i],0x8fffff,.48*light*halo*halo);
      pixels[i]=mix(glow,ray>1.4?0xffffff:0xfff9c8,sat(ray)*sat(light*2));
    }
  }

  function crestLights(t) {
    // Follow the same moving ridges as the breakers. Offset each flash
    // along the crest so neighbouring facets catch the sun in succession.
    for(let x=110;x<564;x+=9){
      const anchor=x+round(6*grain[x+10]);
      const phase=t*(2.1+grain[x]*1.3)-anchor*.085+grain[x+34]*3;
      const pulse=cos(phase);
      if(pulse<.57) continue;
      const px=anchor+round(3*sin(phase));
      const k=1+floor((grain[x+77]+.5)*3);
      const j=k*W+px, y=round(swells[j])-1;
      if(y<299 || y>lip[px]-10 || y>405) continue;
      const light=(pulse-.57)/.43*(.75+.25*caps[j]);
      glint(px,y,3.2+sat((y-300)/60)*2+grain[x+40]*2,light);
    }
  }
  const piles = [[574,338,7],[587,337,8],[595,336,6],[608,340,10],[620,339,8],
                 [627,339,6],[634,342,8],[645,341,10],[654,342,7],[665,345,9],[699,347,9]];
  function reflections(t) {
    for(let y=332;y<470;y++){
      const z=y-336, shift=round(8*noise(y*.51,t*1.6)+3*sin(.38*y+2*t));
      const edge=round(763-(y-310)*1.59);
      const x0=z<57?min(570+shift,edge-54):edge-54;
      for(let x=x0;x<min(W,edge+20);x++){
        const i=(y-Y)*W+x;
        const a=sat((56-z+shift)/44)*sat((x-565-shift)/18)*sat((z+4)/8);
        const b=sat((54+x-edge+shift)/45);
        pixels[i]=mix(pixels[i],0x034393,max(a*.88,b*.52));
      }
      if(z>68) continue;
      for(const [cx,cy,w] of piles){
        const d=y-cy, f=sat(1-d/63);
        if(d<0 || !f) continue;
        const q=noise(y*.53+cx,t*1.25);
        const x0=cx-(w>>1)+round(shift*.6+(4+d*.22)*q);
        for(let k=0;k<w;k++){
          const i=(y-Y)*W+x0+k;
          const shade=k<1 && q<.18?0xffda96:k<2?0x57cbe3:k<4?0x094990:0x042867;
          pixels[i]=mix(pixels[i],shade,f*(q>.23?.25:.92));
        }
        if(q<-.29) bar(x0-2,y,round(f*7),0x93f9ef);
      }
    }
  }
  // Animated light cells in perspective. The two closest lens centers give
  // the local fold. A cross swell bends its projected path on the sand.
  const lenses=Array.from({length:64*48},(_,i)=>({
    x:i%64+.14+rnd()*.72,y:floor(i/64)+.14+rnd()*.72,
    phase:rnd()*tau,rate:.38+rnd()*.5
  }));
  const lx=new Float32Array(lenses.length),ly=new Float32Array(lenses.length);
  function focus(u,v){
    let a=9,b=9;
    const base=floor(v)*64+floor(u);
    for(let j=base-64;j<=base+64;j+=64) for(let k=j-1;k<=j+1;k++){
      const x=u-lx[k], y=v-ly[k], d=x*x+y*y;
      if(d<a){b=a;a=d;} else if(d<b) b=d;
    }
    return sqrt(b)-sqrt(a);
  }
  const lip=new Float32Array(W), run=new Float32Array(W);
  const swells=new Float32Array(W*4), caps=new Float32Array(W*4);
  window.isOpenWater = (x,y) => x>64 && x<570 && y>=Y && y<lip[x]-2 &&
    (x>240 || y>302) && x<763-(y-310)*1.59;
  function waves(t,wind) {
    for(let x=46;x<W;x++) {
      const n=noise(x*.043,t*.48), m=noise(x*.23,t*.88);
      const level=shore[x], deep=level-Y, scale=sat(deep/100);
      const phase=t/5.6-x*.00087-.045*sin(x*.051)-.062*n+.38;
      const u=phase-floor(phase);
      run[x]=sin(PI*u)*(1+.25*sin(tau*u));
      lip[x]=level-4+scale*(17*run[x]+6*n+3*m+sin(x*.18+t))+2*m;
      // The long crests refract toward the sand and steepen as they arrive.
      const zone=deep*.32+22*(1-Math.exp(-deep/75));
      for(let k=0;k<4;k++){
        const p=(u+k)/4, h=p*p*(deep-zone)+p*zone;
        const j=k*W+x;
        swells[j]=Y+h+(2*n+1.8*m+wind*.6+2*sin(x*.027+t*.7+p*5.6))*p;
        caps[j]=sat((p-.17)*2.2)*sat(.39+1.65*noise(.042*x+4*p,t*.58)+m*.68+
                    .38*cos(x*.052-t*.85+p*10))*sat((1-p)*14);
      }
    }
  }
  function ocean(t,wind) {
    waves(t,wind);
    for(let k=0;k<lenses.length;k++){
      const l=lenses[k], phi=t*l.rate+l.phase;
      lx[k]=l.x+.21*cos(phi);
      ly[k]=l.y+.24*sin(phi*1.15);
    }
    pixels.set(bed);
    for(let y=Y;y<470;y++) {
      const z=y-Y, s=sat(z/130), size=1/(4.2+s*9);
      const f=1/(17+z*.127), v=3+11*Math.log(1+z/19);
      const x0=round(52+36*sat((314-y)/15)**2+noise(y*.64,t*.58)*4);
      const x1=min(W,round(784-(y-310)*1.59));
      const a=y*.66-t*.66, b=y*.32+t*.48;
      for(let x=x0;x<x1;x++){
        const d=lip[x]-y;
        if(d<0) continue;
        const i=z*W+x, g=grain[i&65535], depth=shore[x]-y;
        const n=noise(x*size+t*.47,a), m=noise(x*size*.54-t*.53,b);
        const l=noise(x*.42+t*.35,y*.89-t*.5);
        const r=n*.94+m*.88+l*.47+g*.09;
        let col=sea[i];
        if(x<x0+2 && y>298) col=0xeeffff;
        if(r<-.11) col=mix(col,0x003599,r<-.36?.29:.14);
        if(r>.09) col=mix(col,0x47fffb,r>.38?.46:.19);
        if(r>.55 && z>13) col=mix(col,0xd9ffff,.52);
        // Displace the footprint with long waves and fine capillary ripples.
        const light=sat((z-41+18*m)/37)*sat((112-depth)/38)*sat((x-96)/68);
        if(light>0){
          const u=21+(x-356)*f;
          const uu=u+.28*noise(u*1.67+t*.28,v*2.5)+m*.085+.035*l;
          const vv=v+.32*noise(u*1.94,v*2.25-t*.57)+.032*n;
          const d=focus(uu,vv);
          const power=sat(.85+g*.58+m*.52);
          const k=light*power*(reef[i]?.48:1);
          if(d<.047) col=mix(col,0xffffff,k*(d<.026?1:.55));
          else if(d<.15) col=mix(col,0xcffff0,k*(.15-d)*2.6);
          else if(d>.38) col=mix(col,0x0088a6,k*.09);
        }
        pixels[i]=col;
      }
    }

  }
  function breakers(t){
    for(let x=52;x<700;x++){
      const scale=sat((shore[x]-300)/90);
      const buzz=noise(x*.31,t*1.47), chop=grain[x];
      for(let k=0;k<4;k++){
        const j=k*W+x, y=round(swells[j]), cap=caps[j];
        if(y<296 || (x<90 && y<315) || y>=lip[x]-3) continue;
        const h=(y-Y)/(shore[x]-Y);
        const size=scale*h;
        const power=cap*sat((x-55)/44);
        const crest=power+.19*buzz+chop*.25;
        for(let dy=-3;dy<=2+4*size;dy++){
          const i=(y-Y+dy)*W+x;
          if(i>=pixels.length) continue;
          if(dy<0) pixels[i]=mix(pixels[i],0x64ffff,h*.25*(1+dy/4));
          else pixels[i]=mix(pixels[i],0x004d99,size*(1-dy/(3+4*size))*.49);
          if(power>.045 && dy>=-1 && dy<=1+crest*size*3 &&
             crest+grain[i&65535]*.42>.35+dy*.12)
            pixels[i]=mix(pixels[i],0xf9ffff,(.4+power)*sat((h-.18)*4));
        }
        if(crest>.48 && power>.22 && size>.21) {
          dot(x,y-round(1+size*(4+6*chop)),0xd8ffff);
          if(buzz>.07) dot(x-1,y+2+round(4*buzz),0x93fffb);
        }
      }
      const y=round(lip[x]), runup=run[x];
      const width=2+scale*(4+3*runup+5*buzz+2*chop);
      const trail=round(shore[x]+scale*(15+3*cos(x*.091)+sin(.37*x)));
      for(let dy=-3;dy<width+12;dy++){
        const i=(y-Y-dy)*W+x;
        if(i<0 || i>=pixels.length) continue;
        const n=noise(x*.155+t*.37,dy*.34+t*.43), r=grain[i&65535];
        if(dy<0){
          pixels[i]=mix(pixels[i],0x766fbc,sat(1+dy*.29)*(.8+r*.4));
          continue;
        }
        const a=dy/width+.8*n+.39*r;
        let col=pixels[i];
        if(dy===0 || a<.54) col=0xfffeff;
        else if(a<.77) col=r>.18?0xffffff:0xdce4ff;
        else if(a<1) col=r>.14?0xd3f5ff:0xaeb7f6;
        else if(a<1.57) col=mix(col,0xf0fbff,n>.11?.88:.32);
        else if(a<2.3 && n>.24) col=0xffffff;
        if(dy<width+1 && chop>.16 && r>.19) col=0xffffff;
        pixels[i]=col;
      }
      if(trail>y+1 && chop<.29){
        dot(x,trail,0xfff8ec);
        if(buzz>.12) dot(x,trail-1,0xfff5fa);
      }
    }
  }
  function seaStar(){
    for(let j=0;j<5;j++){
      const phi=-1.90+j*tau/5;
      for(let k=0;k<18;k++){
        const x=181+round(cos(phi)*k+sin(k*.18+j)*1.3);
        const y=437+round(sin(phi)*k*.65);
        const w=round(4.8-k*.227);
        bar(x-w+2,y+3,2*w+1,0xc49689);
      }
    }
    for(let j=0;j<5;j++){
      const phi=-1.90+j*tau/5;
      for(let k=17;k>=0;k--){
        const x=181+round(cos(phi)*k+sin(k*.18+j)*1.3);
        const y=437+round(sin(phi)*k*.65);
        const w=round(4.7-k*.217);
        bar(x-w,y+2,2*w+1,0xe24624);
        bar(x-w,y+1,2*w+1,0xf75426);
        bar(x-w,y,2*w+1,0xff5b23);
        bar(x-w,y-1,w+1,0xff9543);
        dot(x-w,y-1,0xffceb3);
      }
    }
    for(let j=0;j<5;j++){
      const phi=-1.90+j*tau/5;
      for(let k=2;k<18;k+=2){
        const x=181+round(cos(phi)*k+sin(k*.18+j)*1.3);
        const y=437+round(sin(phi)*k*.65);
        dot(x,y,0xfff1ac);
        if(k<12) dot(x+round(2*sin(phi)),y-round(2*cos(phi)),0xffb178);
      }
    }
  }
  return function drawSurf(ctx,t,wind=0){
    ocean(t,wind);
    breakers(t);
    reflections(t);
    for(const r of flecks){
      const phase=t*r.rate+r.phase, q=cos(phase);
      if(q<.27) continue;
      const x=round(r.x+sin(phase*.5)*(1+r.z*.025)+wind*1.5);
      const y=Y+round(r.z+sin(phase)*(.6+.012*r.z));
      if(x<67 || y>lip[x]-4 || (x<93 && y<312)) continue;
      const c=r.sun ? (q>.65?0xffffff:0x92efff) : (q>.86?0xc7ffff:0x58e7ff);
      bar(x,y,round(r.w*q),c);
      if(r.sun && q>.83 && r.w<2.9 && y>294)
        glint(x,y,1.5+r.z*.028,(q-.83)/.17);
    }
    crestLights(t);
    seaStar();
    for(let i=0;i<pixels.length;i++){
      const a=pixels[i];
      rgba[i]=0xff000000 | ((a&255)<<16) | (a&0xff00) | a>>>16;
    }
    pen.putImageData(frame,0,0);
    ctx.drawImage(sheet,0,Y);
  };
})();

