import { motion, useTransform } from 'motion/react';
import Shade from './Shade';
import { useMovingLayer } from './useMovingLayer';
import { usePointer } from './usePointer';
import styles from './Swell.module.scss';

/** How far the outgoing slide drifts up while it is covered, in screens (parallax). */
const DRIFT = 0.22;
/** How far the middle of the incoming sheet's top edge leads its corners, in screens. */
const SWELL = 0.12;
/** Points along the curved edge. */
const SAMPLES = 32;
/** The crest stays this far from the sides (share of the width). */
const CREST_MARGIN = 0.2;

/**
 * Clip for the incoming sheet: its top edge swells up into a soft crest under the pointer, the
 * corners trailing by `lead` px, and flattens as the sheet lands. Percentages along the width,
 * px down from the top: no need to measure the slide.
 */
function swellClip(lead, crest) {
  const points = [];
  for (let i = 0; i <= SAMPLES; i += 1) {
    const x = i / SAMPLES;
    const distance = x < crest ? (crest - x) / crest : (x - crest) / (1 - crest);
    const y = (lead * (1 - Math.cos(Math.PI * distance))) / 2;
    points.push(`${(x * 100).toFixed(2)}% ${y.toFixed(1)}px`);
  }
  return `polygon(${points.join(', ')}, 100% 100%, 0% 100%)`;
}

/** Outgoing slide: stays pinned but drifts slowly upwards and dims as the next one covers it. */
export function SwellExit({ progress, children }) {
  const translate = useTransform(progress, (p) => `0 ${-DRIFT * 100 * p}svh`);
  const willChange = useMovingLayer(progress);
  const dim = useTransform(progress, [0, 1], [0, 0.55]);

  return (
    <div className={styles.backdrop}>
      <motion.div style={{ translate, willChange }}>{children}</motion.div>
      <Shade opacity={dim} />
    </div>
  );
}

/** Incoming slide: scrolls up over it, its top edge swelling under the pointer until it lands. */
export function SwellEnter({ progress, children }) {
  const pointer = usePointer();
  const clipPath = useTransform([progress, pointer.x], ([p, x]) => {
    if (p <= 0 || p >= 1) return 'none';
    const crest = Math.min(1 - CREST_MARGIN, Math.max(CREST_MARGIN, x / window.innerWidth));
    return swellClip((1 - p) * SWELL * window.innerHeight, crest);
  });

  // Its own layer while it moves, so reshaping the clip doesn't repaint the slide.
  const willChange = useMovingLayer(progress);

  return (
    <motion.div style={{ clipPath }}>
      <motion.div style={{ willChange }}>{children}</motion.div>
    </motion.div>
  );
}
