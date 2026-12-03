import { clamp, easeInOut, easeOut, motion, useTransform } from 'motion/react';
import Shade from './Shade';
import { useMovingLayer } from './useMovingLayer';
import styles from './Slit.module.scss';

/** Share of the transition spent drawing the line across the screen. */
const DRAW = 0.25;
/** Point where the line starts opening into the slit (it overlaps the drawing a little). */
const OPEN_FROM = 0.15;
/** Zoom the incoming slide settles from inside the slit. */
const ZOOM = 1.08;

/** How far the slit has opened, 0 (a line) → 1 (the whole screen). */
const openness = (p) => easeInOut(clamp(0, 1, (p - OPEN_FROM) / (1 - OPEN_FROM)));

/** Outgoing slide: stays pinned and dims behind the opening slit. */
export function SlitExit({ progress, children }) {
  const dim = useTransform(progress, [0, 1], [0, 0.45]);

  return (
    <div className={styles.backdrop}>
      {children}
      <Shade opacity={dim} />
    </div>
  );
}

/**
 * Incoming slide: pinned, and revealed like a widescreen picture. A fine ink line draws across
 * the middle of the screen, then splits into two that move apart, the slide opening between
 * them and settling from a slight zoom.
 */
export function SlitEnter({ progress, children }) {
  const clipPath = useTransform(progress, (p) => {
    if (p >= 1) return 'none';
    const half = openness(p) / 2;
    return `inset(calc(var(--screen) * ${0.5 - half}) 0 calc(100% - var(--screen) * ${0.5 + half}) 0)`;
  });
  const scale = useTransform(progress, [0, 1], [ZOOM, 1]);
  const willChange = useMovingLayer(progress);

  const lineScale = useTransform(progress, (p) => easeOut(clamp(0, 1, p / DRAW)));
  const lineOpacity = useTransform(progress, [0, 0.02, 0.85, 1], [0, 1, 1, 0]);
  const upper = useTransform(progress, (p) => `0 calc(var(--screen) * ${-openness(p) / 2})`);
  const lower = useTransform(progress, (p) => `0 calc(var(--screen) * ${openness(p) / 2})`);

  return (
    <div className={styles.stage}>
      <motion.div style={{ clipPath }}>
        <motion.div className={styles.settle} style={{ scale, willChange }}>
          {children}
        </motion.div>
      </motion.div>

      <motion.div className={styles.lines} style={{ opacity: lineOpacity }} aria-hidden="true">
        <motion.div className={styles.line} style={{ translate: upper, scaleX: lineScale }} />
        <motion.div className={styles.line} style={{ translate: lower, scaleX: lineScale }} />
      </motion.div>
    </div>
  );
}
