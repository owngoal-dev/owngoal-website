// Two little flags cheering from the corners, each with a heart.
// Local units match the letters: 0,0 is the foot of the stick, y points down.
// Drawn flying to the right; `flip` mirrors it.

const PEN = 20;
const PINK = '#ff8fab';
const STICK = 205;
const CLOTH = { w: 172, h: 122 };
const LEAN = -0.2;

const clamp = (v) => Math.min(1, Math.max(0, v));
const range = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
const overshoot = (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;

function line(ctx, pts, p = 1) {
  if (p <= 0) return;
  ctx.beginPath();
  pts
    .slice(0, Math.ceil(p * (pts.length - 1)) + 1)
    .forEach((c, i) => (i ? ctx.lineTo(...c) : ctx.moveTo(...c)));
  ctx.stroke();
}

function heart(ctx) {
  const ink = ctx.fillStyle;
  ctx.fillStyle = PINK;
  ctx.beginPath();
  ctx.moveTo(0, 31);
  ctx.bezierCurveTo(-58, -6, -29, -45, 0, -15);
  ctx.bezierCurveTo(29, -45, 58, -6, 0, 31);
  ctx.fill();
  ctx.fillStyle = ink;
}

/** p: 0..1 pop up, then draw the cloth. energy: how hard it is being waved, 0..1. */
export function drawFlag(ctx, { x, y, flip, p, phase, energy }) {
  if (p <= 0) return;
  const pop = overshoot(clamp(p / 0.35));
  ctx.save();
  ctx.translate(x, y - Math.abs(Math.sin(phase)) * energy * 14);
  ctx.scale(flip ? -pop : pop, pop);
  ctx.rotate(LEAN + Math.sin(phase) * energy * 0.2);

  const at = (u, v) => [
    u * CLOTH.w,
    -STICK + 8 + v * CLOTH.h + Math.sin(u * 4.4 - phase * 1.6 + v * 0.4) * u ** 0.7 * (8 + energy * 6),
  ];
  const quarter = (t) => (t * Math.PI) / 2;
  ctx.lineWidth = PEN;
  line(ctx, [[0, 0], [0, -STICK / 2], [0, -STICK]]);
  line(
    ctx,
    [
      ...range(18, (t) => at(t * 0.86, 0)),
      ...range(6, (t) => at(0.86 + 0.14 * Math.sin(quarter(t)), 0.2 * (1 - Math.cos(quarter(t))))),
      ...range(6, (t) => at(1, 0.2 + t * 0.6)),
      ...range(6, (t) => at(0.86 + 0.14 * Math.cos(quarter(t)), 0.8 + 0.2 * Math.sin(quarter(t)))),
      ...range(18, (t) => at(0.86 * (1 - t), 1)),
    ],
    clamp((p - 0.25) / 0.5),
  );

  const mark = clamp((p - 0.75) / 0.25);
  if (mark > 0) {
    const [fx, fy] = at(0.52, 0.5);
    const [gx, gy] = at(0.64, 0.5);
    ctx.save();
    ctx.globalAlpha = mark;
    ctx.translate(fx, fy);
    ctx.rotate(Math.atan2(gy - fy, gx - fx));
    heart(ctx);
    ctx.restore();
  }
  ctx.restore();
}
