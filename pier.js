// The old sea pavilion. Integer strokes keep the artwork on the scene's pixel grid.
(() => {
  const canvas = () => Object.assign(document.createElement('canvas'), {width:836,height:470});
  const art = canvas(), mask = canvas();
  let g = art.getContext('2d'), built = false, seed = 93;
  const random = n => (seed = (Math.imul(seed,1664525)+1013904223)>>>0) / 4294967296 * n;
  const round = Math.round, sin = Math.sin, cos = Math.cos;
  const white='#fffef3', pearl='#efeaff', sun='#fff3b2', sand='#ffca80',
    orange='#cb7346', wood='#824557', ink='#252049', blue='#374484',
    iris='#6362a7', lilac='#aaa8e1', ice='#c3edff', navy='#0a2452';
  function box(c,x,y,w=1,h=1) {
    g.fillStyle=c;
    g.fillRect(round(x),round(y),round(w),round(h));
  }
  function line(c,x,y,X,Y,w=1,h=w) {
    const n=Math.max(1,Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y))));
    for(let i=0;i<=n;i++) box(c,x+(X-x)*i/n,y+(Y-y)*i/n,w,h);
  }
  function oval(c,x,y,w,h) {
    for(let i=-h;i<=h;i++){
      const r=round(w*Math.sqrt(1-i*i/(h+.35)**2));
      box(c,x-r,y+i,r*2+1);
    }
  }
  function frame(x,y,w,h) {
    box(blue,x+1,y+1,w,h);
    box(lilac,x,y,w,h);
    box(pearl,x,y,w-1,h-1);
    box(white,x,y,1,h);
    box(white,x,y,w);
  }

  function landing() {
    // Far piles in shade, and sunlight reflected up beneath the floor joists.
    for(let x of [596,619,645,679,710,727]){
      let y=334+round((x-578)*.06);
      box(navy,x,313,8,y-313);
      box('#094980',x,321,4,y-321);
      box('#0a9bbe',x,326,1,y-326);
      line(ink,x,324,x+9,315,2);
      box(blue,x,y,6);
    }
    for(const [x,y] of [[574,338],[587,337],[608,340],[634,342],[665,345],[699,347],[730,347]]){
      const d=y-338;
      box(ink,x-3,311,7,y-310);
      box(blue,x+2,318,1,y-319);
      box('#18a9cf',x-3,318,4,12+d);
      box('#57efff',x-3,322,2,7+d);
      box(ice,x-3,321,1,8+d);
      box(orange,x-2,329+d,1,6);
      box(sand,x-3,328+d,1,7);
      box('#0c5780',x,328+d,1,8);
      box(ice,x-4,y,4);
      box('#059db5',x,y+1,4);
    }
    for(let x=567;x<766;x++){
      const k=round((x-567)*.023);
      box(ink,x,310+k,1,6);
      box(orange,x,311+k,1,3);
      box(random(3)<1?sand:'#ffad63',x,310+k,1,3);
      box(white,x,309+k);
      box('#ffdfa6',x,307,1,2+k);
    }
    for(let x=571;x<755;x+=26){
      const k=round((x-567)*.023);
      box(blue,x,310+k,5,6);
      box(lilac,x+1,311+k,3,4);
      box(navy,x+2,312+k,1,2);
      box(white,x+1,311+k,3);
    }
  }

  function deck() {
    const edge=y=>763-(y-310)*1.6;
    const mg=mask.getContext('2d');
    mg.fillRect(567,307,200,4);
    // Each plank has its own camera-facing bevel, split ends and inset nail heads.
    for(let y=310;y<470;){
      const z=(y-310)/160, h=round(3+z*14), slope=.018+.047*z;
      let X=round(edge(y)), end=round(edge(y+h)), w=836-end;
      const tone=['#ffb773','#ffc277','#ffcd88','#ffbf7f','#ffcc91'][Math.floor(random(5))];
      for(let x=end;x<836;x++){
        let top=y+round((x-X)*slope),bottom=y+h+round((x-end)*(slope+.004*h/14));
        if(x<X) top=Math.max(top,y+round((X-x)/1.6));
        const depth=bottom-top;
        mg.fillRect(x,top,1,depth);
        box(blue,x,top,1,depth);
        if(depth>1) box(tone,x,top,1,depth-1);
        if(x<X+2) box(sun,x,top,1,Math.min(2,depth));
        else if(random(4)>1) box(random(2)<1?white:sun,x,top);
        if(depth>3){
          if(random(3)>1) box('#ed9762',x,bottom-2);
          if(random(6)<1) box(wood,x,bottom-1);
        }
      }
      for(let i=0;i<w*h*.037;i++){
        let x=X+random(w), t=y+round((x-X)*slope)+1+random(h-3);
        const color=['#ffe39a','#e88a57','#fda563','#ffdaa5',sun,white][Math.floor(random(6))];
        line(color,x,t,x+random(3+z*16),t+random(z));
      }
      if(h>4){
        for(let x of [X+3,X+9+z*8,812]){
          if(random(7)<1)continue;
          const t=y+round((x-X)*slope)+h*.45;
          box(sun,x-1,t+1,3+z);
          box(wood,x,t,1+z);
          box(blue,x,t);
          box(white,x-1,t);
        }
        if(random(2)<1)line(wood,X+random(4),y+h-2,X+random(14),y+h-3);
      }
      y+=h;
    }
    // Project the fence shadow across the steps in the boards.
    for(let y=312;y<470;y++){
      const z=(y-310)/160;
      let x=edge(y)+6+51*z+random(2);
      box('#394183da',x,y,2+11*z);
      if(random(3)<1)box(iris,x-1,y,2);
    }
    for(const [x,y,w] of [[603,422,31],[677,370,18],[709,347,14],[731,334,10],[744,326,7],[754,320,6]]){
      for(let j=0;j<w*.27;j++) box('#313575e6',x-4+j*1.4,y+j-w*.13,w*(1.8+random(.11)));
    }
  }

  function boards(x,y,w,h,side=false) {
    for(let i=0;i<w;i+=6){
      const color=side?['#175aaa','#125399','#126ba4']:['#0cc5cb','#089dbb','#0db7d0','#28d3d7'];
      box(side?navy:'#074f82',x+i,y,6,h);
      box(color[Math.floor(random(color.length))],x+i+1,y,5,h);
      box(side?'#2973c3':'#5ee9e6',x+i+1,y,1,h);
      for(let j=0;j<9;j++) box(random(2)<1?'#03478755':'#acfaff55',x+i+1+random(4),y+random(h-6),1,1+random(5));
    }
  }

  function shutter(x,y,w,h) {
    frame(x,y,w,h);
    for(let i=0;i<2;i++){
      const a=x+2+i*(w/2-1), b=w/2-3;
      box(blue,a,y+2,b,h-4);
      for(let j=y+4;j<y+h-2;j+=2){
        box(lilac,a,j-1,b);
        box(white,a,j,b);
        box(iris,a,j-1);
      }
    }
  }
  function kiosk() {
    box(navy,698,252,45,38);
    box('#17183b',702,256,39,30);
    box('#493152',703,257,36,1);
    box('#145391',704,260,5,12);
    box(ice,704,260,1,10);
    box('#2084c5',706,262,1,7);
    box(wood,712,257,1,28);
    // Shelves, cups, bottles, basket of fruit.
    for(let i=0;i<4;i++){
      let x=722+4*i, y=268+round(random(3));
      box(i%2?'#23759e':'#39739d',x,y,3,275-y);
      box(blue,x+1,y-2,1,3);
      box(ice,x,y+1,1,2);
      box(sand,x+1,y-2);
    }
    for(let y of [270,277]){
      box(wood,721,y,19,2);
      box(sand,721,y,18);
    }
    box(orange,725,281,12,6);
    box(sand,726,281,8,4);
    for(let i=0;i<5;i++){
      oval(i%2?'#fe7831':'#ffb42f',726+i*2,280-i%2,1,1);
      box(sun,726+i*2,279-i%2);
    }
    for(let x of [705,711,717]){
      box(orange,x,281,4,6);
      box(sand,x,281,2,5);
      box(white,x,281,4);
    }
    frame(696,287,49,3);
    box(orange,698,287,45);
    shutter(684,255,16,32);
    shutter(741,253,22,34);
    box(iris,822,251,14,36);
    for(let i=0;i<2;i++) for(let j=0;j<4;j++){
      box(navy,824+i*6,254+j*8,5,7);
      box('#145699',825+i*6,255+j*8,4,6);
      box(lilac,824+i*6,255+j*8,1,4);
    }
    frame(821,286,16,2);
  }

  function ring(x,y) {
    line(ink,x,y-15,x-6,y-9);
    line(ink,x,y-15,x+6,y-9);
    box(sand,x,y-16,2,2);
    for(let d of [2,0]){
      for(let i=-12;i<=12;i++) for(let j=-12;j<=12;j++){
        let r=Math.hypot(i,j);
        if(r<5.7 || r>11.8) continue;
        let band=Math.abs(Math.abs(i)-Math.abs(j))<2.8;
        let shade=(i+j)*(r-8.5);
        let c=band?(shade<-9?white:shade<8?pearl:lilac):
          shade<-17?'#ffba60':shade<-7?'#ff7835':shade<6?'#ff4521':shade<15?'#c93123':'#91223c';
        box(d?navy:r>11?wood:c,x+i+d,y+j+d);
      }
    }
    for(let [i,j] of [[0,-10],[-10,-1],[8,-5],[-6,5]]) box(white,x+i,y+j,2);
  }
  function lamp(x,y) {
    line(navy,x+3,y-6,x-4,y,2);
    box(ink,x-4,y,10,2);
    box(ink,x-3,y+1,7,8);
    box('#ed8b36',x-2,y+2,5,6);
    box(sun,x-2,y+2,3,5);
    box(white,x-2,y+2,1,4);
    box(wood,x+1,y+2,1,6);
    box(sand,x-4,y,6);
    box(ink,x,y+9,2,2);
    box(sand,x+2,y-6);
  }

  function flowers(x,y,w) {
    const r=w/2, h=round(w*.59);
    oval(ink,x+3,y,w*.64,2);
    box(wood,x-r+1,y-h,w-2,h);
    for(let i=0;i<w-2;i++){
      box(i%4===2?wood:i<r*.45?sand:i<r*1.35?'#da8345':wood,x-r+1+i,y-h,1,h);
      if(i%4===0) box(i<r?sun:orange,x-r+1+i,y-h,1,h-3);
    }
    for(let j of [y-h,y-5]){
      box(ink,x-r,j,w,3);
      box(iris,x-r,j,w-3);
      box(ice,x-r+1,j,r*.45);
    }
    const top=y-h-3;
    oval('#103531',x,top-2,r+2,6);
    for(let i=0;i<w*2;i++){
      let a=random(6.283), dx=sin(a)*random(r+3),dy=cos(a)*random(7)-2;
      line(['#448028','#88ae1a','#ecd92d','#0b5029'][i%4],x+dx,top+dy,x+dx*1.16,top+dy-2,2);
    }
    for(let i=0;i<9;i++){
      let a=round(x-r+i*w/9+2),b=top-round(random(9))-2;
      oval('#952150',a,b,2,2);
      box('#f73660',a-2,b-2,4,4);
      box('#ff86a0',a-2,b-1,2,2);
      box(white,a-1,b-2,2);
      box(sun,a,b);
    }
  }

  // Sloping courses of terracotta pantiles, each with a sunlit rolled lip.
  function tiles(ax,ay,bx,by,slope,rows,columns) {
    for(let row=0;row<rows;row++){
      for(let col=0;col<columns;col++){
        let t=col/columns,x=ax+t*(bx-ax)+slope*row,y=ay+t*(by-ay)+4*row;
        let w=(bx-ax)/columns+1, d=(by-ay)/columns;
        for(let j=0;j<5;j++) {
          const c=j===0?'#8f2737':j===1?'#c5392e':j===4?'#ffb067':random(4)<1?'#ff7746':'#f74b2b';
          line(c,x+slope*j/4,y+j,x+w+slope*j/4,y+j+d,1,2);
        }
        line('#ad2b2f',x,y+1,x+slope,y+5,2);
        line('#ffc175',x+1,y,x+1+slope,y+4,2);
        line(random(5)<1?'#ff9d58':white,x+1,y+1,x+1+slope*.47,y+3);
        box(white,x+1+slope,y+4,2);
      }
    }
  }

  function pavilion() {
    boards(677,238,126,73);
    boards(803,237,36,75,true);
    for(let x=675;x<=804;x++){
      let y=round(198+(x<740?(740-x)*.68:(x-740)*.58));
      box('#075182',x,y,1,Math.max(1,242-y));
      box(['#0db7c6','#53e5da','#10a4b4','#06bdc7','#0caac3',navy][x%6],x,y+3,1,Math.max(1,239-y));
      box('#153074bc',x,y,1,8+random(3));
    }
    line(blue,702,240,798,236,2,5);
    line(white,702,239,798,235,2,3);
    frame(797,235,5,76);
    shutter(733,213,19,18);
    kiosk();
    ring(780,279);
    lamp(786,250);
    lamp(809,250);
    box(blue,803,236,33,5);
    tiles(739,191,839,208,6,10,16);
    // Bargeboards and ridge caps.
    for(const [X,Y,dx] of [[677,241,-1],[802,233,1]]){
      line(navy,739,195,X,Y,4,7);
      line(iris,739,194,X,Y,4,6);
      line(white,739,194,X,Y,4,4);
      line(wood,739,192,X,Y-2,4,3);
      line('#ff6133',739,191,X,Y-3,4,3);
      line(sand,739,191,X,Y-3,3,1);
      for(let i=0;i<8;i++){
        let x=740+dx*i*8,y=192+(Y-194)*i/8;
        line(wood,x,y-1,x+2*dx,y+2);
        line(white,x-dx,y-1,x+dx,y+2);
      }
    }
    // Porch structure and awning.
    for(let x of [633,661,676]){
      line(blue,x,268,x+13,253,2);
      line(lilac,x,267,x+13,252);
      frame(x,253,4,55);
      box(iris,x,254,4,5);
    }
    box('#112457a6',680,249,66,7);
    line(navy,619,253,743,249,2,4);
    line(lilac,619,252,743,248,2,3);
    line(white,619,252,743,248,2,1);
    tiles(651,239,759,235,-6,3,14);
    line('#ff7936',616,251,654,239,2);
    line(sun,617,250,654,238);
    // Weathercock with a brass compass and pennant halyard.
    box(navy,744,188,15,5);
    box(sand,744,188,10);
    box(ink,751,138,2,51);
    box(sand,750,139,1,49);
    line(ink,734,177,768,177,1,2);
    line(sand,735,177,768,177);
    for(let k=0;k<3;k++){
      box(wood,734+k,175+k,2,6-k*2);
      box(ink,765+k,177-k,1,k*2+1);
    }
    oval(ink,751,169,4,3);
    box(ink,746,161,3,8);
    box(sand,746,162,1,5);
    box(orange,748,166,4,3);
    oval(ink,747,161,2,2);
    box(sun,744,161,2);
    box('#fa3828',746,158,3,2);
    box(white,746,160);
    for(let i=0;i<3;i++){
      line(ink,753,168,758,160+i*2,2);
      line(ink,758,160+i*2,762,163+i*2,2);
      box(sand,758,160+i*2,2);
    }
    oval(sand,751,137,2,2);
    box(white,750,136,2);
    flowers(662,305,21);
  }

  function fence(X,Y,spans) {
    const top=x=>Y+round((x-X)*.01);
    let x=X;
    for(const width of spans) {
      let y=top(x),z=top(x+width);
      for(const [a,b] of [[y+3,z+19],[y+19,z+3],[y+1,z+1],[y+20,z+20]]){
        let h=Math.abs(a-b)>10?1:2;
        line(iris,x+1,a+2,x+width+1,b+2,2,h);
        line(ice,x,a+1,x+width,b+1,2,h);
        line(white,x,a,x+width,b,2,h);
      }
      x+=width;
    }
    x=X;
    for(let w of [...spans,0]){
      const y=top(x);
      frame(x-2,y,4,24);
      box(white,x-3,y-2,6,2);
      box(lilac,x+1,y-2,2,2);
      box(blue,x+1,y+22);
      x+=w;
    }
  }

  // A hawser hangs between timber bollards. Shade each twisted strand separately.
  function cable(x,y,X,Y,w,h,sag) {
    let count=Math.ceil(Math.hypot(X-x,Y-y));
    for(let j=0;j<=count;j++){
      let f=j/count,a=x+(X-x)*f,b=y+(Y-y)*f+sag*4*f*(1-f);
      const r=Math.max(1,round(w+(h-w)*f)),twist=(j%Math.max(3,r*1.7))/r;
      for(let k=r;k>=-r;k--){
        const s=k/r;
        let c=s===1?wood:s>.45?orange:s<-.55?white:s<0?sun:sand;
        if(Math.floor((twist-s*.57+2)*1.3)%2===1 && s>-.7) c=s>.1?wood:orange;
        box(c,a,b+k,2,1);
      }
    }
  }
  function post(x,y,bottom,r) {
    let h=bottom-y,cap=Math.max(1,round(r*.24));
    oval(ink,x,bottom,r,cap*.6|0);
    for(let i=-r;i<=r;i++){
      let u=i/r,dy=round(Math.sqrt(1-u*u)*cap);
      const color=u<-.85?sun:u<-.5?sand:u<-.2?'#e08a50':u<.2?'#aa6250':u<.6?'#655074':'#3f3458';
      box(i===r?ink:color,x+i,y+dy,1,h);
      if(i%4===0)box(i<0?orange:ink,x+i,y+dy,1,h);
      if(i%4===1)box(i<0?white:'#f4a361',x+i,y+dy,1,h*.75);
      for(let j=0;j<h/10;j++){
        const t=random(h-3);
        box(random(2)<1?(u<0?white:sand):(u<0?orange:ink),x+i,y+dy+t,1,1+random(3));
      }
    }
    oval(white,x,y,r,cap);
    if(r>4){
      oval('#ffe4ce',x,y-1,r-2,cap-1);
      for(let j=0;j<r;j++){
        let a=random(6.28);
        line(j%3===0?wood:'#f2ab84',x+cos(a)*r*.57,y+sin(a)*cap*.55,x+cos(a)*r*.96,y+sin(a)*cap);
      }
    }
    let band=y+round(h*.34);
    for(let i of [1,0]){
      const w=Math.max(1,round(r*.12)),k=band+i*w*2;
      cable(x-r-1,k,x+r+1,k,w,w,cap);
    }
  }

  function build() {
    landing();
    deck();
    const base=g;
    const details=canvas();
    g=details.getContext('2d');
    pavilion();
    flowers(814,345,31);
    fence(573,289,[19,17,15,12,28,25,47]);
    fence(814,288,[23]);
    const bollards=[
      [455,400,481,27],[604,353,421,15],[677,330,369,8],[709,319,347,6],
      [731,312,334,4],[744,306,326,4],[754,302,320,4],[766,297,314,4]
    ];
    for(let i=bollards.length-1;i>=0;i--){
      let [x,y,b,r]=bollards[i],k=y+(b-y)*.34;
      if(i){
        const [X,Y,B,R]=bollards[i-1];
        cable(X,Y+(B-Y)*.34,x,k,Math.max(1,R*.15),Math.max(1,r*.15),.125*(x-X));
      }
      post(x,y,b,r);
    }
    cable(386,481,430,437,4,4,2);
    post(825,327,371,8);
    const mg=mask.getContext('2d');
    mg.globalCompositeOperation='destination-out';
    mg.drawImage(details,0,0);
    base.drawImage(details,0,0);
    window.pierMask=mask;
    built=true;
  }

  window.drawPier=function (ctx,t=0,wind=0) {
    if(!built)build();
    ctx.drawImage(art,0,0);
    g=ctx;
    const phase=Math.floor(t*12)*.34,len=round(29+wind*3);
    for(let i=0;i<len;i++) {
      let u=i/len, p=phase-i*.35, y=138+round((2+1.4*wind)*sin(p)*u+u*2), h=round(11-10*u);
      box('#a12243',750-i,y,1,h+1);
      box(sin(p+1)>.2?'#ff632e':'#ec3139',750-i,y,1,h);
      if(h>4)box(white,750-i,y+round(h*.4),1,round(h*.22));
      box(sin(p+1)>0?sun:'#ff9a64',750-i,y);
    }
  };
})();

