import { clamp, easeInOut, motion, useMotionValue, useTransform } from 'motion/react';
import { useEffect, useRef } from 'react';
import Shade from './Shade';
import { useMovingLayer } from './useMovingLayer';
import { usePointer } from './usePointer';
import styles from './Blinds.module.scss';

const BARS = 12;
/** Share of the transition by which the bar farthest from the pointer starts later. */
const STAGGER = 0.4;

const px = (value) => Math.round(value * 10) / 10;

/**
 * `clip-path` cutting the bottom of the outgoing slide into vertical bars. The slide itself
 * scrolls up one screen over the transition; each bar also takes up a growing share of what is
 * still visible of it, starting with the bar under the pointer (`focus`, 0–1 across the slide)
 * and following by distance. A bar's end rounds off as it lifts, up to a half circle.
 */
function barsClip(progress, focus, width, height, screen) {
  const barWidth = width / BARS;
  const reach = Math.max(focus, 1 - focus);
  let path = `M0 0 H${px(width)}`;
  for (let bar = BARS - 1; bar >= 0; bar -= 1) {
    const distance = Math.abs((bar + 0.5) / BARS - focus) / reach;
    const lift = easeInOut(clamp(0, 1, (progress - STAGGER * distance) / (1 - STAGGER)));
    const ahead = (1 - progress) * lift * screen;
    const r = px(Math.min(barWidth / 2, ahead));
    const [left, right, bottom] = [bar * barWidth, (bar + 1) * barWidth, height - ahead].map(px);
    path +=
      ` L${right} ${px(bottom - r)} A${r} ${r} 0 0 1 ${px(right - r)} ${bottom}` +
      ` L${px(left + r)} ${bottom} A${r} ${r} 0 0 1 ${left} ${px(bottom - r)}`;
  }
  return `path('${path} Z')`;
}

/** Outgoing slide: scrolls away while its bottom edge breaks into bars that lift in a wave. */
export function BlindsExit({ progress, children }) {
  const ref = useRef(null);
  const pointer = usePointer();
  const width = useMotionValue(0);
  const height = useMotionValue(0);
  const screen = useMotionValue(0);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      width.set(entry.borderBoxSize[0].inlineSize);
      height.set(entry.borderBoxSize[0].blockSize);
      screen.set(document.documentElement.clientHeight);
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [width, height, screen]);

  const clipPath = useTransform([progress, pointer.x, width, height, screen], ([p, x, w, h, s]) =>
    p <= 0 || !w ? 'none' : barsClip(p, clamp(0, 1, x / w), w, h, s),
  );

  return (
    <motion.div ref={ref} className={styles.blinds} style={{ clipPath }}>
      {children}
    </motion.div>
  );
}

/** Incoming slide: pinned underneath, settles back from a slight zoom and brightens. */
export function BlindsEnter({ progress, children }) {
  const pointer = usePointer();
  const scale = useTransform(progress, [0, 1], [1.08, 1]);
  const transformOrigin = useTransform(pointer.x, (x) => `${x}px 50svh`);
  const willChange = useMovingLayer(progress);
  const dim = useTransform(progress, [0, 1], [0.6, 0]);

  return (
    <div className={styles.depth}>
      <motion.div style={{ scale, transformOrigin, willChange }}>{children}</motion.div>
      <Shade opacity={dim} />
    </div>
  );
}
