// Hand-plotted, single-line lettering. Units: x-height 100, baseline 0, y up.
// A knot is [x, y, opts]; opts: d = direction in degrees, c = corner,
// i / o = incoming / outgoing direction at a corner.
// Knots are joined with Hobby splines (the METAFONT curve), then sampled.

const RAD = Math.PI / 180;

function hobby(pts, d0, d1) {
  const n = pts.length - 1;
  if (n === 1 && d0 == null && d1 == null) {
    const [[x0, y0], [x1, y1]] = pts;
    d0 = d1 = Math.atan2(y1 - y0, x1 - x0) / RAD;
  }
  const len = [];
  const ang = [];
  for (let i = 0; i < n; i++) {
    const dx = pts[i + 1][0] - pts[i][0];
    const dy = pts[i + 1][1] - pts[i][1];
    len.push(Math.hypot(dx, dy));
    ang.push(Math.atan2(dy, dx));
  }
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const psi = ang.map((a, i) => (i ? wrap(a - ang[i - 1]) : 0));
  psi.push(0);
  const A = new Array(n + 1).fill(0);
  const B = new Array(n + 1).fill(1);
  const C = new Array(n + 1).fill(0);
  const D = new Array(n + 1).fill(0);
  if (d0 != null) D[0] = wrap(d0 * RAD - ang[0]);
  else {
    C[0] = 1;
    D[0] = -psi[1];
  }
  for (let i = 1; i < n; i++) {
    A[i] = 1 / len[i - 1];
    B[i] = 2 / len[i - 1] + 2 / len[i];
    C[i] = 1 / len[i];
    D[i] = -(2 * psi[i]) / len[i - 1] - psi[i + 1] / len[i];
  }
  if (d1 != null) D[n] = wrap(d1 * RAD - ang[n - 1]);
  else A[n] = 1;
  for (let i = 1; i <= n; i++) {
    const m = A[i] / B[i - 1];
    B[i] -= m * C[i - 1];
    D[i] -= m * D[i - 1];
  }
  const th = new Array(n + 1);
  th[n] = D[n] / B[n];
  for (let i = n - 1; i >= 0; i--) th[i] = (D[i] - C[i] * th[i + 1]) / B[i];

  const rho = (a, b) => {
    const s = Math.SQRT2 * (Math.sin(a) - Math.sin(b) / 16) * (Math.sin(b) - Math.sin(a) / 16);
    const k = (Math.sqrt(5) - 1) / 2;
    return Math.max(
      0.1,
      (2 + s * (Math.cos(a) - Math.cos(b))) /
        (3 * (1 + k * Math.cos(a) + (1 - k) * Math.cos(b))),
    );
  };
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = th[i];
    const p = -psi[i + 1] - th[i + 1];
    const phi = i === n - 1 ? -th[n] : p;
    const a = rho(t, phi) * len[i];
    const b = rho(phi, t) * len[i];
    out.push([
      pts[i],
      [pts[i][0] + a * Math.cos(ang[i] + t), pts[i][1] + a * Math.sin(ang[i] + t)],
      [pts[i + 1][0] - b * Math.cos(ang[i] - phi), pts[i + 1][1] - b * Math.sin(ang[i] - phi)],
      pts[i + 1],
    ]);
  }
  return out;
}

/** Bezier segments through a list of knots. */
export function spline(knots) {
  const out = [];
  let from = 0;
  const o = (k) => k[2] || {};
  for (let i = 1; i < knots.length; i++) {
    const k = o(knots[i]);
    if (i < knots.length - 1 && k.d == null && !k.c) continue;
    const s = o(knots[from]);
    out.push(...hobby(knots.slice(from, i + 1), s.o ?? s.d, k.i ?? k.d));
    from = i;
  }
  return out;
}

// The bold pen needs tall counters, so everything is stretched upwards a little.
export const TALL = 1.2;

/** Evenly spaced points [x, y] along a stroke, slanted and flipped to y-down. */
export function sample(knots, slant = 0, step = 3) {
  const raw = [];
  for (const [a, b, c, d] of spline(knots)) {
    for (let j = raw.length ? 1 : 0; j <= 40; j++) {
      const t = j / 40;
      const u = 1 - t;
      const q = [0, 1].map(
        (k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k],
      );
      raw.push([q[0] + q[1] * slant, -q[1] * TALL]);
    }
  }
  const out = [raw[0]];
  let acc = 0;
  for (let i = 1; i < raw.length; i++) {
    acc += Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]);
    if (acc >= step || i === raw.length - 1) {
      out.push(raw[i]);
      acc = 0;
    }
  }
  return out;
}

const at = (dx, knots) => knots.map(([x, y, o]) => [x + dx, y, o]);
const rev = { c: 1, i: 12, o: 180 }; // arrive over the top, swing back counter-clockwise
const climb = [1, 50, { d: 86 }]; // entry from the baseline that retraces the bowl's left side

const bowl = [
  [48, 100, rev],
  [0, 48, { d: 270 }],
  [42, 0, { d: 0 }],
];
// Closes at the top, then doubles back along itself to leave at shoulder height.
const oh = [...bowl, [92, 52, { d: 90 }], [48, 100, { c: 1, i: 180, o: 0 }]];

const O = [[104, 222, { o: 200 }], [0, 104, { d: 270 }], [112, -3, { d: 0 }], [232, 118, { d: 90 }], [142, 229, { d: 180 }], [90, 176, { d: 270 }], [146, 128, { d: 0 }]];
const w = [[20, 46, { d: 270 }], [60, 0, { d: 0 }], [106, 98, { c: 1, i: 87, o: 268 }], [148, 0, { d: 0 }], [194, 98, { c: 1, i: 88, o: 300 }], [232, 74, { d: 10 }]];
const n = [[0, 98, { d: 10 }], [22, 62, { d: 270 }], [22, 0, { c: 1, i: 270, o: 89 }], [76, 100, { d: 0 }], [114, 54, { d: 270 }], [150, 0, { d: 0 }], [196, 42]];
const G = [[186, 180, { o: 108 }], [122, 229, { d: 180 }], [0, 104, { d: 270 }], [98, -3, { d: 0 }], [190, 104, { c: 1, i: 87, o: 269 }], [184, -40], [126, -116, { d: 180 }], [74, -74, { d: 80 }]];
const a = [...bowl, [92, 98, { c: 1, i: 86, o: 268 }], [130, 0, { d: 0 }]];
const l = [[104, 160], [70, 240, { d: 180 }], [20, 130, { d: 269 }], [66, 0, { d: 0 }]];
const S = [[160, 184, { d: 94 }], [108, 229, { d: 180 }], [44, 172, { d: 270 }], [102, 112], [158, 54, { d: 270 }], [78, -3, { d: 180 }], [0, 42]];
const t = [[24, 222, { o: 268 }], [66, 0, { d: 0 }]];
const u = [[0, 98, { c: 1, i: 84, o: 268 }], [42, 0, { d: 0 }], [92, 98, { c: 1, i: 86, o: 268 }], [130, 0, { d: 0 }]];
const d = [...bowl, [92, 60, { d: 88 }], [96, 232, { c: 1, i: 88, o: 268 }], [92, 60, { d: 269 }], [132, 0, { d: 0 }]];
const i = [[0, 98, { c: 1, i: 84, o: 268 }], [40, 0, { d: 0 }]];

/** "OwnGoal" with a gap for the ball: the line runs into it and out the other side. */
export const ownGoal = [
  [...O, ...at(284, w), ...at(536, n)],
  [...at(790, G), [1036, 44]],
  [[1180, 70], ...at(1230, a), ...at(1392, l), [1528, 74]],
];

export const studio = [
  S,
  [...at(238, t), ...at(360, u), ...at(538, [climb, ...d]), ...at(722, i), ...at(810, [climb, ...oh]), [946, 112]],
  [[228, 160], [272, 166], [330, 168]],
  [[726, 164], [728, 167]],
];

/** Where the ball sits, standing in for the "o" in Goal. */
export const goalBall = { x: 1106, y: 62, r: 74 };
