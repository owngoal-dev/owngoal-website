import { drawFlag } from './flag.js';
import { ownGoal, sample } from './lettering.js';

// Timeline, in seconds. The ball is simply there; at KICKOFF it rolls into the
// word while the pen writes around it and the page rises.
export const KICKOFF = 0.3;
const ROLL = 0.75;
const WRITE = 1.25;
const PEN_LIFT = 0.03;
const SETTLE = 0.5;
const FLAG = [0.45, 1.35]; // start and finish, after KICKOFF

// Matches the card column: max-w-3xl inside px-6.
const CONTENT = 768;
const GUTTER = 24;

// Extra room between letters: none on a phone, opening up to this at full width.
const GAP = 60;
const PHONE = 342;

const SLANT = 0.06;
const WEIGHT = 48;
const INK = { light: '#171717', dark: '#fafafa' };

const TAU = Math.PI * 2;
const clamp = (v) => Math.min(1, Math.max(0, v));
const mix = (a, b, t) => a + (b - a) * t;
const span = (t, from, to) => clamp((t - from) / (to - from));
const inOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const softInOut = (t) => t * t * (3 - 2 * t);

// ---------------------------------------------------------------- football

const polar = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
const SPOKES = [0, 1, 2, 3, 4].map((i) => -TAU / 4 + (i * TAU) / 5);

/** Seams bulge towards the rim, which is what makes a flat drawing read as a sphere. */
function seam(p, q, bulge, n = 14) {
  const mx = (p[0] + q[0]) / 2;
  const my = (p[1] + q[1]) / 2;
  const m = Math.hypot(mx, my) || 1;
  const c = [mx + (mx / m) * bulge, my + (my / m) * bulge];
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const u = 1 - t;
    return [0, 1].map((k) => u * u * p[k] + 2 * u * t * c[k] + t * t * q[k]);
  });
}

const trace = (ctx, pts) => pts.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p)));

const pentagon = SPOKES.flatMap((a, i) =>
  seam(polar(0.38, a), polar(0.38, SPOKES[(i + 1) % 5]), 0.07),
);
const patches = SPOKES.map((a) => [
  ...seam(polar(1, a - 0.34), polar(0.74, a), 0.03),
  ...seam(polar(0.74, a), polar(1, a + 0.34), 0.03),
]);

function drawBall(ctx, { x, y, r, angle, weight }) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(r, r);
  ctx.lineWidth = weight / r;
  // The ball is solid: hide any lettering it is passing in front of.
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, TAU);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.beginPath();
  trace(ctx, pentagon);
  ctx.closePath();
  SPOKES.forEach((a, i) => {
    trace(ctx, patches[i]);
    ctx.arc(0, 0, 1, a + 0.34, a - 0.34, true);
    ctx.closePath();
  });
  ctx.fill();
  SPOKES.forEach((a) => trace(ctx, [polar(0.38, a), polar(0.74, a)]));
  ctx.moveTo(1, 0);
  ctx.arc(0, 0, 1, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

// --------------------------------------------------------------- lettering

const extent = (strokes) => {
  const xs = strokes.flat().map((p) => p[0]);
  return [Math.min(...xs), Math.max(...xs)];
};

function buildLetters(gap) {
  const { strokes: knots, ball } = ownGoal(gap);
  const strokes = knots.map((k) => {
    const pts = sample(k, SLANT);
    const length = pts.reduce(
      (sum, p, i) => (i ? sum + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0),
      0,
    );
    return { pts, length };
  });

  // Time is proportional to length, with a beat whenever the pen lifts.
  const total = strokes.reduce((sum, k) => sum + k.length, 0);
  const writing = WRITE - PEN_LIFT * (strokes.length - 1);
  let t = KICKOFF;
  for (const k of strokes) {
    k.from = t;
    k.to = t + (k.length / total) * writing;
    t = k.to + PEN_LIFT;
  }
  const [x0, x1] = extent(strokes.map((k) => k.pts));
  const left = x0 - WEIGHT / 2;
  const right = x1 + WEIGHT / 2;
  return {
    strokes,
    ball,
    left,
    right,
    top: -620, // the flag; the letters themselves stop at -310
    bottom: 28, // the pen's lower edge on the baseline
    // Floating clear of the lettering, centred 35% of the way along it. The
    // cloth flies to the right, so the foot of the stick sits left of centre.
    flag: { x: mix(left, right, 0.35) - 45, y: -405 },
  };
}

// ------------------------------------------------------------------- scene

export function createScene(width, viewport) {
  const compact = width < 640;
  const room = Math.min(width - GUTTER * 2, CONTENT);
  const L = buildLetters(GAP * span(room, PHONE, CONTENT));
  const s = room / (L.right - L.left);
  const tall = (L.bottom - L.top) * s;
  const bigR = Math.min(118, viewport * 0.16, width * 0.24);
  const cx = (L.left + L.right) / 2;
  const cy = (L.top + L.bottom) / 2;
  const height = Math.max(tall, bigR * 2) + 120;

  const seat = { x: L.ball.x + L.ball.y * SLANT, y: -L.ball.y, r: L.ball.r };
  const knock = L.strokes[1].to; // the line from the G reaches the ball

  function draw(ctx, t, dark, phase, energy) {
    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.scale(s, s);
    ctx.translate(-cx, -cy);
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.strokeStyle = ctx.fillStyle = dark ? INK.dark : INK.light;

    ctx.lineWidth = WEIGHT;
    for (const { pts, from, to } of L.strokes) {
      if (t <= from) continue;
      const p = span(t, from, to);
      ctx.beginPath();
      trace(ctx, pts.slice(0, Math.ceil(mix(p, softInOut(p), 0.55) * (pts.length - 1)) + 1));
      ctx.stroke();
    }

    const p = span(t, KICKOFF + FLAG[0], KICKOFF + FLAG[1]);
    drawFlag(ctx, { ...L.flag, p, phase, energy });

    const q = inOut(span(t, KICKOFF, KICKOFF + ROLL));
    const since = Math.max(0, t - knock);
    drawBall(ctx, {
      x: mix(cx, seat.x, q),
      y: mix(cy, seat.y, q) - Math.sin(q * Math.PI) * 60,
      r: mix(bigR / s, seat.r, q),
      angle: Math.sign(seat.x - cx) * q * TAU + Math.exp(-since * 6) * Math.sin(since * 16) * 0.5,
      weight: mix((compact ? 5.5 : 7) / s, 17, q),
    });
    ctx.restore();
  }

  return {
    height,
    settledHeight: Math.round(tall + (compact ? 136 : 200)),
    duration: Math.max(KICKOFF + WRITE, KICKOFF + FLAG[1], knock + SETTLE * 2),
    draw,
  };
}
