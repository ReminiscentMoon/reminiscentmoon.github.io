// Transparent overlay in the painting's 1672 x 941 coordinate system.
(() => {
  const { sin, cos, round, PI } = Math;
  const tau = 2 * PI;
  const white = '#fffef8', sky = '#c4d7ff', shade = '#8aafe8', ink = '#102859';

  function gull(ctx, t, x, y, size, heading, bank, offset) {
    // Several strokes, then ride the updraft. The wrists trail the shoulders,
    // with the primaries folding in on the return stroke.
    const beat = t * tau * (1.23 - .26 * size) + offset;
    const burst = Math.min(1, Math.max(0, 1.9 * sin(beat / 6) + .38));
    const lift = burst * sin(beat);
    const wrist = burst * sin(beat - .52);
    const tips = burst * sin(beat - 1.05);
    const tuck = burst * Math.max(0, cos(beat - .5));
    const span = 1 - .14 * heading ** 2 - .13 * tuck - .12 * tips ** 2;
    x = round(x);
    y = round(y + 2.4 * size * lift);
    const column = (u, v, h, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(x + u, y + round(v), 1, Math.max(1, round(h)));
    };

    function wing(side) {
      const reach = round(52 * size * span);
      const elbow = -6 - 6 * lift;
      const knuckle = -12 - 10 * lift - 5 * wrist;
      const tip = -5 - 13 * wrist - 15 * tips;
      for (let i = 1; i <= reach; i++) {
        const f = i / reach;
        // The arch bends at the elbow and wrist. Keep a thin sunlit edge
        // through the turn, with stepped dark flight feathers at the tips.
        const arch = f < .23 ? elbow * f / .23 :
          f < .48 ? elbow + (knuckle - elbow) * (f - .23) / .25 :
          knuckle + (tip - knuckle) * (f - .48) / .52;
        const u = side * i;
        const v = size * (arch - 3 * sin(f * PI) - 3.6) + u * bank;
        const depth = size * (1 - f) ** .65 * (9 - 2 * tuck);
        const primary = f > .68;
        column(u, v, depth + (primary ? 1 : 0), primary ? ink : shade);
        if (f < .84) {
          column(u, v, depth * .75, f > .71 ? '#415d9e' : sky);
          column(u, v, depth * .32, f > .76 ? '#92b5f1' : white);
        }
        if (f > .5 && f < .94 && round(f * 52) % 5 === 0) {
          column(u, v + depth, 1, primary ? ink : shade);
        }
      }
    }

    wing(-1);
    wing(1);
    // The head and fanned tail foreshorten continuously as the bird banks.
    const head = round(12 * heading * size);
    const tail = round(-15 * heading * size);
    const radius = round(size * (5.5 + 6.5 * Math.abs(heading)));
    for (let u = -round(4 * size); u <= round(4 * size); u++) {
      const v = -5 * size + u * heading * .4 + u * bank;
      const depth = Math.max(1, 6 * size + Math.min(0, u * heading));
      column(tail + u, v, depth, shade);
      column(tail + u, v, depth * .53, white);
    }
    for (let u = -radius; u <= radius; u++) {
      const d = size * Math.sqrt(1 - (u / radius) ** 2);
      const v = (u / radius) * heading * 2 * size + u * bank * .4;
      column(u, v - 4 * d, d * 10, shade);
      column(u, v - 4 * d, d * 8.5, sky);
      column(u, v - 4 * d, d * 5.5, white);
    }
    const neck = size * (1 + 2 * (1 - heading ** 2)) + head * bank * .4;
    for (let u = -round(size * 3); u <= round(size * 3); u++) {
      const d = Math.sqrt(Math.max(0, (size * 3.5) ** 2 - u ** 2));
      column(head + u, neck - d, d * 2, white);
    }
    const beak = round(head + 3 * heading * size);
    for (let i = 0; i <= round(4 * size); i++) {
      column(beak + round(i * heading), neck + i * .28, 2 * size - i * .25, i < 2 ? '#ffad37' : '#e56023');
    }
    if (size > .52) column(head, neck - size, 1, ink);
  }

  // Each pair circles in open sky, clear of the moon and title.
  const birds = [
    [594, 130, 258, .24, -.68, 1, .5],
    [698, 163, 256, .24, -.565, .74, 4.3],
    [1235, 373, 127, .29, 2.30, .61, 3.1],
    [1160, 401, 128, .29, 2.315, .45, 7.2]
  ];
  const stars = [[1005, 169, 7], [1049, 137, 13], [1212, 111, 10], [1239, 149, 7], [1225, 201, 13]];

  function gleam(ctx, x, y, r, light) {
    if (light < .02) return;
    const arm = round(r * (.8 + light));
    const glow = ctx.createRadialGradient(x, y, 0, x, y, arm * 1.4);
    glow.addColorStop(0, '#fffadf');
    glow.addColorStop(.3, '#ffe88866');
    glow.addColorStop(1, '#fffcd700');
    ctx.fillStyle = glow;
    ctx.globalAlpha = light;
    ctx.fillRect(x - arm * 2, y - arm * 2, arm * 4, arm * 4);
    ctx.fillStyle = '#fffde9';
    ctx.fillRect(x - arm, y, arm * 2 + 1, 1);
    ctx.fillRect(x, y - arm, 1, arm * 2 + 1);
    ctx.fillRect(x - 2, y - 2, 5, 5);
  }

  window.drawSky = function drawSky(ctx, t) {
    ctx.save();
    for (const [cx, cy, width, speed, start, scale, phase] of birds) {
      const a = start - t * speed;
      const x = cx + width * sin(a);
      const y = cy + (width > 200 ? 18 : 10) * cos(a) + 6 * sin(1.15 * t + phase);
      const bank = .2 * sin(a * 2 + phase + 1.5) + .09 * cos(t + phase);
      gull(ctx, t, x, y, scale * (.91 + .09 * cos(a)), -cos(a), bank, phase);
    }
    stars.forEach(([x, y, r], i) => {
      gleam(ctx, x, y, r, (.5 + .5 * sin(t * (2.2 + .23 * i) + 2.6 * i)) ** 5);
    });
    gleam(ctx, 1151, 105, 9, (.5 + .5 * sin(t * 1.3)) ** 12);
    gleam(ctx, 1101, 177, 7, (.5 + .5 * sin(t * 1.3 + 1.2)) ** 12);
    gleam(ctx, 338, 469, 14, (.5 + .5 * cos(t * tau / 6.7 - 1.9)) ** 72);
    ctx.restore();
  };
})();
