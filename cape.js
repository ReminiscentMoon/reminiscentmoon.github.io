// Draw the sky and headland at one logical pixel per two display pixels.
window.makeCape = function(){
  const W=836,H=470;
  const {sin,cos,sqrt,floor,round,min,max,abs,PI}=Math;
  let seed=4129;
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647;
  function surface(w=W,h=H){
    const layer=document.createElement('canvas');
    layer.width=w;layer.height=h;
    return layer.getContext('2d');
  }
  function dot(c,x,y,color,w=1,h=1){
    c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h));
  }
  function oval(c,x,y,r,h,col){
    for(let i=-floor(h);i<=h;i++){
      const a=round(r*sqrt(1-i*i/(h*h)));
      dot(c,x-a,y+i,col,a*2+1);
    }
  }
  function line(c,x,y,a,b,color,w=1){
    const n=max(1,abs(a-x),abs(b-y));
    for(let i=0;i<=n;i++)dot(c,x+(a-x)*i/n,y+(b-y)*i/n,color,w,w);
  }
  function skyline(x,points){
    for(let i=2;i<points.length;i+=2){
      if(x<=points[i])return points[i-1]+(points[i+1]-points[i-1])*(x-points[i-2])/(points[i]-points[i-2]);
    }
    return points.at(-1);
  }
  const sky=surface(W,290);
  const grad=sky.createLinearGradient(0,0,0,290);
  for(const [at,col] of [[0,'#0339de'],[.32,'#0169fb'],[.62,'#009eff'],[.88,'#4ecaff'],[1,'#b5f2ff']])grad.addColorStop(at,col);
  dot(sky,0,0,grad,W,290);
  for(let i=0;i<21000;i++)dot(sky,rnd()*W,rnd()*285,'#dcfcff0b');
  // The moon is a difference of two discs, with a stepped one-pixel rim.
  const moon=surface(94,94);
  const glow=moon.createRadialGradient(47,47,8,47,47,45);
  glow.addColorStop(0,'#9eeaff8a');glow.addColorStop(1,'#79ccff00');
  dot(moon,0,0,glow,94,94);
  for(let y=-24;y<=24;y++)for(let x=-24;x<=24;x++){
    const r=x*x+y*y,cut=(x+9)**2+(y+7)**2;
    if(r<=552&&cut>=550)dot(moon,47+x,47+y,r>509||cut<590?'#fffde6':'#ffefab');
  }
  const stars=[[502,84,3],[524,68,6],[606,55,5],[619,74,3],[612,100,6]];
  function star(c,x,y,r){
    for(let i=-r;i<=r;i++){
      let w=round((r-abs(i))**3/(r*r)*.55);
      dot(c,x-w,y+i,'#ffce31',2*w+1);
    }
    dot(c,x-r,y,'#fffacb',r*2+1);dot(c,x,y-r,'white',1,2*r+1);
    dot(c,x-1,y-1,'white',3,3);
  }

  // Build billows out of overlapping lobes with a sun-facing lip and shaded underside.
  function cloud(w,h,lobes){
    const c=surface(w,h);
    const colors=['#82b3fc','#9dc3ff','#bbd9ff','#d6e9ff','#effbff','#fff'];
    function puff(x,y,r,k,lit){
      for(let j=-round(r*k);j<=round(r*k);j++){
        const v=j/(r*k);
        const edge=round(r*sqrt(max(0,1-v*v)));
        for(let i=-edge;i<=edge;i++){
          const u=i/r;
          let l=lit-.45*u-.67*v+.23*sqrt(max(0,1-u*u-v*v))+.16*(rnd()-.5);
          if(v<-.67&&u<.65)l+=.35;
          dot(c,x+i,y+j,colors[max(0,min(5,floor(l*4)))]);
        }
      }
    }
    for(const [x,y,r] of lobes){
      puff(x,y,r,.86,.39);
      for(let i=0;i<r*1.8;i++){
        const a=rnd()*PI*2,d=r*sqrt(rnd());
        const dx=cos(a)*d,dy=sin(a)*d*.81;
        puff(x+dx,y+dy,1+rnd()*r*.26,.85,.47-(dx*.4+dy*.6)/r);
      }
      for(let i=0;i<r*1.2;i++){
        const a=rnd()*PI*2,dx=cos(a)*r,dy=sin(a)*r*.83;
        dot(c,x+dx+rnd()*8-4,y+dy+rnd()*6-3,dy<0?'#fff':'#c7eaff',1+floor(rnd()*3));
      }
    }
    return c.canvas;
  }
  const banks=[
    [cloud(360,214,[[74,123,70],[49,88,42],[97,71,37],[131,47,36],[155,33,21],[132,105,32],[105,139,48],[178,150,39],[199,136,19],[238,174,26],[263,187,14],[307,198,12]]),-12,65,6],
    [cloud(370,196,[[287,82,69],[237,64,37],[207,92,44],[198,128,35],[142,129,24],[109,152,30],[81,162,19],[47,181,13]]),495,91,7],
    [cloud(122,47,[[19,34,8],[44,27,16],[68,26,11],[80,31,7],[94,33,4]]),-26,73,13],
    [cloud(95,29,[[20,20,6],[33,15,10],[48,19,6],[59,21,3]]),184,194,9]
  ];
  const ridges=surface(W,290);
  // Sample unevenly spaced folds along each distant hillside.
  function folds(x,seed){
    const i=floor(x),f=x-i;
    const sample=n=>{
      const v=sin(n*127.1+seed*311.7)*43758.5453;
      return v-floor(v)-.5;
    };
    return sample(i)*(1-f)+sample(i+1)*f;
  }
  // Broken ridgelines and short ravines, receding to blue at the horizon.
  function ridge(c,pts,pal,base,rough){
    let previous=0;
    for(let x=pts[0];x<pts.at(-2);x++){
      const y=round(skyline(x,pts)+rough*(sin(x*.18)+.5*sin(x*.51)+rnd()));
      for(let j=y;j<=base;j++){
        const k=x-.75*j;
        const depth=(j-y)/max(1,base-y);
        const value=c===ridges
          ? .67-.46*depth+.62*folds(k/15,pts[0])+.24*folds((x-.45*j)/5,pts[2])+.08*rnd()
          : .5+.24*sin(k*.27)+.16*sin(k*.8)+.13*sin(.87*x+j*.6)+.15*rnd()-.28*depth;
        dot(c,x,j,pal[min(pal.length-1,max(0,floor(value*pal.length)))]);
      }
      if(y<previous)dot(c,x,y,pal.at(-1));
      previous=y;
    }
  }
  ridge(ridges,[115,289,200,278,221,281,256,268,275,273,303,270,346,279,395,279,440,289],['#4695e6','#52adef','#6dbef6','#8bdcff'],289,1.4);
  ridge(ridges,[190,289,279,278,299,271,310,274,342,267,357,270,397,282,431,289],['#1352be','#126cda','#1f8fe5','#36aff9'],289,1.1);
  ridge(ridges,[493,289,544,277,567,280,591,271,613,276,654,261,705,289],['#1460d2','#2888e0','#4baefa','#67c8fc'],289,1.3);
  for(let i=0;i<80;i++)dot(ridges,200+rnd()*451,288,'#e6ffff',rnd()*4);
  const mist=Array.from({length:125},()=>[rnd()*900,257+rnd()*28,1+rnd()*12,rnd()*.9+.4]);
  const shelf=cloud(330,94,[[55,36,38],[104,46,40],[139,58,26],[169,64,21],[193,67,14],[218,70,15],[238,74,10],[271,76,7]]);
  function atmosphere(c,t,sunlight=1){
    c.drawImage(sky.canvas,0,0);
    for(const [x,y,w,v] of mist)dot(c,(x+t*v)%900-38,y,'#eafeff78',w);
    c.globalAlpha=.84;
    c.drawImage(shelf,round(96+sin(.061*t)*8),193);
    c.globalAlpha=1;
    for(const [sprite,x,y,d] of banks)c.drawImage(sprite,round(x+d*sin(t*.044+x)),y);
    c.drawImage(ridges.canvas,0,0);
    c.drawImage(moon.canvas,522,26);
    for(const [x,y,r] of stars)star(c,x,y,r);
    // Sunbeams fan out from the northwest and brighten in passing gaps.
    c.save();
    for(let i=0;i<7;i++){
      const opening=.5+.5*sin(t*1.05-i*1.4+.55*sin(t*.64+i));
      const reach=[122,85,170,120,232,118,208][i]*(.82+.29*opening);
      const slope=.38+i*.29+.095*sin(t*.67-i*.36)+.038*sin(t*1.17+i);
      const width=[.054,.1,.025,.038,.119,.05,.022][i]*(.6+.68*opening);
      c.globalAlpha=sunlight*(.25+.68*opening);
      const beam=c.createLinearGradient(0,0,slope*reach,reach);
      beam.addColorStop(0,'#fffdda7a');beam.addColorStop(1,'#fffceb00');
      c.fillStyle=beam;c.beginPath();c.moveTo(-4,-8);c.lineTo((slope-width)*reach,reach);c.lineTo((slope+width)*reach,reach);c.fill();
    }
    c.restore();
  }

  const land=surface(248,306);
  const hill=[0,200,18,205,38,202,71,218,88,229,122,232,139,245,174,250,196,263,212,279,229,294,240,299];
  ridge(land,hill,['#152975','#233e87','#475da5','#b2868d','#fdc080','#ffe29f'],297,2.4);
  function stone(x,y,w){
    for(let j=-w;j<=0;j++){
      const r=round(w*sqrt(1-j*j/(w*w))*(.9+rnd()*.12));
      const q=round(-.45*j-.63*r);
      dot(land,x-r,y+j,'#17276a',r*2+1);
      dot(land,x-r,y+j,'#565492',r+q+2);
      dot(land,x-r,y+j,'#d68774',max(1,r+q-1));
      dot(land,x-r,y+j,'#ffdb99',max(1,(r+q)*.4));
    }
  }
  for(let i=0;i<105;i++){
    const x=round(rnd()*234);
    stone(x,295+floor(5*rnd()),min(floor(2+rnd()*10),floor((236-x)*.4)));
  }
  function tower(c){
    for(let i=0;i<25;i++){
      const r=3+floor(i/9);
      for(let x=-r;x<=r;x++){
        const band=(i+floor(.62*x)+8)%10<4;
        const shade=x>=r*.5?2:x>=0?1:0;
        dot(c,169+x,238+i,(band?['#ff7b49','#dd3646','#93234a']:['#fffdda','#d3eaff','#7488c9'])[shade]);
      }
    }
    dot(c,163,237,'#162876',13,2);dot(c,163,236,'#ffefd1',13);
    dot(c,165,232,'#432061',9,4);dot(c,166,233,'#ff9135',6,3);
    dot(c,168,233,'#fff69b',3,3);dot(c,169,225,'#2f376a',1,6);
    for(let i=0;i<5;i++)dot(c,169-i,228+i,'#e92d34',i*2+1);
    dot(c,165,232,'#61215b',9);dot(c,167,230,'#ffd574',2);
    dot(c,170,241,'#132965',1,3);dot(c,167,250,'#233174',2,3);
  }
  tower(land);
  const treetops=[];
  const palettes=[
    ['#042c69','#08487b','#066473','#068867','#43bb45','#9cda23','#e0fa54'],
    ['#072078','#0744a1','#0569a2','#00979a','#22bc77','#79db42','#cbef45'],
    ['#0d2f59','#07466c','#066e61','#149541','#73c720','#baf221','#ffff78']
  ];
  function tree(x,y,r,pal){
    const lobes=[];
    for(let k=0;k<14;k++){
      const a=rnd()*PI*2,dist=r*sqrt(rnd())*.82;
      lobes.push([cos(a)*dist,sin(a)*dist*.75,(.17+rnd()*.35)*r]);
    }
    lobes.sort((a,b)=>b[1]-a[1]);
    oval(land,x,y,r,.73*r,pal[1]);
    for(const [dx,dy,size] of lobes){
      const l=round(2.25-(dx+2*dy)/r+rnd()*.68);
      const color=n=>pal[min(6,max(0,n+l))];
      oval(land,x+dx,y+dy,size,size*.83,color(-1));
      for(let n=0;n<2*size*size;n++){
        const u=rnd()*2-1,v=rnd()*2-1;
        if(u*u+v*v>1)continue;
        const px=x+dx+u*size,py=y+dy+v*size*.87;
        const leaf=color(round(-.8*u-1.6*v+rnd()*1.7-1));
        dot(land,px,py,leaf,1+floor(rnd()*2));
        if(v<-.35&&rnd()<.14)treetops.push([px,py,leaf,color(2),rnd()*6]);
      }
    }
  }
  for(let j=0;j<6;j++){
    for(let x=0;x<214-j*28;x+=9+floor(rnd()*7)){
      const y=skyline(x,hill)+4+j*13+rnd()*6;
      if(y>285)continue;
      tree(x,y,6+floor(rnd()*10),palettes[floor(rnd()*3)]);
    }
  }
  for(let i=0;i<56;i++)dot(land,49+rnd()*193,298+rnd()*4,'#fffbd0',1+rnd()*6);
  function headland(c,t,wind){
    c.drawImage(land.canvas,0,0);
    for(const [x,y,leaf,hi,p] of treetops){
      const v=sin(t*1.6+x*.072+p)+wind;
      dot(c,x+v,y,leaf,2);
      if(v>.4)dot(c,x+v,y-1,hi);
    }
    for(let i=0;i<42;i++){
      const x=60+i*4.4;
      if(sin(i*41+t*2.3)>.04)dot(c,x+sin(t+i),299+sin(i*3+t),'#e8feff',3);
    }
    // Small triangular pennant on the lantern roof.
    for(let i=0;i<9;i++)dot(c,168-i,225+sin(t*4-i*.7)*i*.11,'#fb4059',1,4-floor(i/3));
  }
  return { atmosphere,headland };
};
