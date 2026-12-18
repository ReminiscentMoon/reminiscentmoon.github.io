(() => {
  const {sin, round, min, max} = Math;
  // Slow lulls under the shorter gusts that already animate the fronds.
  window.seaWind = t => .9 + .23*sin(t*.24) + .12*sin(t*.67+.5);

  // Flatten a bank of overlapping lobes onto the sea. Cache the stepped
  // penumbra so only whole-pixel translations are needed during playback.
  function shadow(lobes) {
    const tile = document.createElement('canvas');
    tile.width = 416;
    tile.height = 92;
    const pen = tile.getContext('2d');
    const image = pen.createImageData(tile.width, tile.height);
    for (let y=0; y<tile.height; y++) {
      const offset = 4*sin(.45*y)+2*sin(1.4*y)+sin(5*y);
      for (let x=0; x<tile.width; x++) {
        let density = 0;
        for (const [cx,cy,r] of lobes) {
          const dx = x-cx+offset, dy = (y-cy)*3.3;
          density = max(density, 1-(dx*dx+dy*dy)/(r*r));
        }
        if (!density) continue;
        const i = (y*tile.width+x)*4;
        image.data[i] = 19;
        image.data[i+1] = 39;
        image.data[i+2] = 121;
        image.data[i+3] = round(7*min(1,density*1.5))*5;
      }
    }
    pen.putImageData(image,0,0);
    return tile;
  }
  const near = shadow([[70,37,54],[140,43,81],[218,46,122],[310,56,70],[360,47,42]]);
  const far = shadow([[73,46,54],[143,46,72],[207,38,87],[275,43,53],[326,46,48]]);
  window.drawWeather = (c,t) => {
    c.save();
    function pass(sprite,phase,y,height,strength) {
      const x = round(phase-416);
      if (x>=836) return;
      c.globalAlpha = strength;
      c.drawImage(sprite,x,y,416,height);
    }
    pass(far,(t*16+460)%1664,293,48,.78);
    pass(near,(t*24+1860)%2184,348,92,1);
    c.restore();
  };
})();
