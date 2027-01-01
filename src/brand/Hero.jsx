import { useEffect, useRef } from 'react';
import { createScene, KICKOFF } from './scene.js';

const HEADER = 64;
const CHEER = 3.5; // seconds of cheering before it dies down
const CALM = 1.5;

export default function Hero({ onSettled, children }) {
  const section = useRef(null);
  const canvas = useRef(null);

  useEffect(() => {
    const el = section.current;
    const cv = canvas.current;
    const ctx = cv.getContext('2d');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dark = window.matchMedia('(prefers-color-scheme: dark)');
    let scene;
    let frame = 0;
    let last = 0;
    let phase = 0;
    let cheerUntil = CHEER;
    let time = still ? Infinity : 0;
    let settled = false;

    const energy = () => Math.min(1, Math.max(0, (cheerUntil + CALM - time) / CALM));
    const layout = () => {
      const width = el.clientWidth;
      scene = createScene(width, window.innerHeight);
      const ratio = Math.min(window.devicePixelRatio || 1, 3);
      cv.width = Math.round(width * ratio);
      cv.height = Math.round(scene.height * ratio);
      cv.style.height = `${scene.height}px`;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (settled) el.style.height = `${scene.settledHeight}px`;
    };
    const paint = () => {
      ctx.clearRect(0, 0, cv.width, cv.height);
      scene.draw(ctx, Math.min(time, scene.duration), dark.matches, phase, energy());
    };
    const tick = (now) => {
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      time += dt;
      phase += dt * 6.5 * energy();
      paint();
      // The page starts rising the moment the ball starts rolling.
      if (!settled && time >= KICKOFF) {
        settled = true;
        el.style.height = `${scene.settledHeight}px`;
        onSettled(true);
      }
      const busy = time < scene.duration || energy() > 0;
      frame = busy ? requestAnimationFrame(tick) : 0;
    };
    // Hovering or tapping the hero gets the flags going again.
    const cheer = () => {
      if (still) return;
      cheerUntil = Math.max(cheerUntil, time + CHEER - 1);
      if (!frame) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
    };
    const resize = () => {
      layout();
      paint();
    };

    layout();
    paint();
    frame = requestAnimationFrame(tick);
    window.addEventListener('resize', resize);
    el.addEventListener('pointerenter', cheer);
    el.addEventListener('pointerdown', cheer);
    dark.addEventListener('change', paint);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      el.removeEventListener('pointerenter', cheer);
      el.removeEventListener('pointerdown', cheer);
      dark.removeEventListener('change', paint);
    };
  }, [onSettled]);

  return (
    <section ref={section} className="hero" style={{ height: `calc(100svh - ${HEADER}px)` }}>
      <h1 className="sr-only">OwnGoal Studio: apps, tweaks and tools for iCFW</h1>
      <canvas ref={canvas} aria-hidden="true" />
      {children}
    </section>
  );
}
