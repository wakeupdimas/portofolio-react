import { easeInOut, motion, useTransform } from 'motion/react';
import Shade from './Shade';
import { useMovingLayer } from './useMovingLayer';
import { usePointer } from './usePointer';
import styles from './Frame.module.scss';

/** Margin on each side of the window as it appears, as a share of the width. */
const SIDE = 0.16;
/** Gap under the window as it appears, in screens. */
const FOOT = 0.07;
/** How far the window shifts towards the pointer (share of the width, at most half of it). */
const LEAN = 0.12;
/** Corner radius of the window as it appears, in design px. */
const RADIUS = 48;
/** How far below its place the slide starts inside the window, in screens (parallax). */
const LAG = 0.18;

/**
 * Clip of the window: its top edge rises with the scroll while it widens to the edges of the
 * screen and its corners straighten. Measured on the screen (`--screen`, from SlideChain), so
 * a slide taller than the screen is cut at the bottom of the screen.
 */
function windowClip(progress, pointerX) {
  const open = easeInOut(progress);
  const side = SIDE * (1 - open);
  const lean = (pointerX / window.innerWidth - 0.5) * LEAN * (1 - open);
  const top = 1 - progress;
  const bottom = 1 - FOOT * (1 - open);
  const radius = RADIUS * (1 - open);
  return (
    `inset(calc(var(--screen) * ${top}) ${(side - lean) * 100}% ` +
    `calc(100% - var(--screen) * ${bottom}) ${(side + lean) * 100}% ` +
    `round calc(${radius} * var(--u)))`
  );
}

/** Outgoing slide: stays pinned and dims around the window. */
export function FrameExit({ progress, children }) {
  const dim = useTransform(progress, [0, 1], [0, 0.7]);

  return (
    <div className={styles.backdrop}>
      {children}
      <Shade opacity={dim} />
    </div>
  );
}

/**
 * Incoming slide: pinned, and seen through a rounded window that rises from the bottom of the
 * screen, leaning towards the pointer, and opens up to the full screen. Inside it the slide
 * rises more slowly than the window does.
 */
export function FrameEnter({ progress, children }) {
  const pointer = usePointer();
  const clipPath = useTransform([progress, pointer.x], ([p, x]) =>
    p >= 1 ? 'none' : windowClip(Math.max(0, p), x),
  );
  const translate = useTransform(progress, (p) => `0 calc(var(--screen) * ${(1 - p) * LAG})`);
  const willChange = useMovingLayer(progress);

  return (
    <motion.div style={{ clipPath }}>
      <motion.div style={{ translate, willChange }}>{children}</motion.div>
    </motion.div>
  );
}
