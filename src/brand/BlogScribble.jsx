import { sample, spline } from './lettering.js';

// A note scrawled under the Blog link: "Write Ups" and an arrow up to it.
// Same pen and units as the wordmark (x-height 100, baseline 0, y up).

const at = (dx, knots, dy = 0) => knots.map(([x, y, o]) => [x + dx, y + dy, o]);

const W = [[0, 204, { o: 282 }], [44, 2, { d: 10 }], [84, 132, { c: 1, i: 82, o: 276 }], [124, 0, { d: 8 }], [178, 214, { i: 78 }]];
const r = [[0, 96, { o: 275 }], [10, 0, { c: 1, i: 272, o: 88 }], [34, 80], [70, 90]];
const i = [[2, 96, { o: 275 }], [32, 2, { d: 15 }]];
const dot = [[4, 142], [8, 146]];
const t = [[26, 188, { o: 264 }], [46, 2, { d: 10 }], [70, 18]];
const bar = [[-12, 112], [66, 124]];
const e = [[4, 46, { o: 8 }], [74, 66, { d: 82 }], [42, 100, { d: 180 }], [2, 46, { d: 268 }], [46, 0, { d: 4 }], [90, 30]];
const U = [[0, 206, { o: 276 }], [58, 0, { d: 4 }], [116, 200, { c: 1, i: 86, o: 272 }], [132, 2]];
const p = [[0, 98, { o: 272 }], [-4, -98, { c: 1, i: 268, o: 86 }], [46, 102, { d: 2 }], [84, 50, { d: 268 }], [40, 0, { d: 182 }], [6, 24]];
const s = [[66, 86, { o: 130 }], [36, 102, { d: 184 }], [8, 74, { d: 280 }], [38, 50], [66, 24, { d: 262 }], [30, -2, { d: 180 }], [-4, 16]];

// Sets off above "ps", loops once and swings up to the link.
const shaft = [[936, 176, { o: 112 }], [838, 292, { d: 178 }], [728, 356, { d: 90 }], [778, 414, { d: 0 }], [820, 356, { d: 270 }], [728, 290, { d: 180 }], [544, 410, { d: 116 }], [508, 566, { i: 98 }]];
const head = [[446, 508], [508, 570, { c: 1, i: 42, o: 300 }], [562, 496]];

// In writing order.
const strokes = [
  W, at(242, r), at(354, i), at(354, dot), at(422, t), at(422, bar), at(524, e),
  at(722, U), at(932, p), at(1062, s),
  at(70, shaft, 150), at(70, head, 150),
];

const SPEED = 3600; // units per second
const LIFT = 0.03;
let clock = 1.1; // seconds after the intro settles, once the header has faded in

const paths = strokes.map((knots) => {
  const pts = sample(knots);
  const length = pts.reduce(
    (sum, q, k) => (k ? sum + Math.hypot(q[0] - pts[k - 1][0], q[1] - pts[k - 1][1]) : 0),
    0,
  );
  const [[x, y]] = knots;
  const curves = spline(knots).map(([, ...c]) => `C${c.map((q) => `${q[0].toFixed(1)} ${(-q[1]).toFixed(1)}`).join(' ')}`);
  const duration = length / SPEED;
  const delay = clock;
  clock += duration + LIFT;
  return { d: `M${x} ${-y}${curves.join('')}`, duration, delay };
});

export default function BlogScribble() {
  return (
    <svg
      className="scribble absolute top-full left-1/2 mt-1.5 h-10 w-auto -translate-x-1/2 -rotate-6"
      viewBox="-20 -750 1180 870"
      fill="none"
      stroke="currentColor"
      strokeWidth="27"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths.map(({ d, duration, delay }) => (
        <path
          key={d}
          d={d}
          pathLength="1"
          style={{ transitionDuration: `${duration.toFixed(2)}s`, transitionDelay: `${delay.toFixed(2)}s` }}
        />
      ))}
    </svg>
  );
}
