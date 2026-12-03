import { clamp, motion, useTransform } from 'motion/react';
import Shade from './Shade';
import { useMovingLayer } from './useMovingLayer';
import { usePointer } from './usePointer';
import styles from './Reel.module.scss';

/** How much both slides shrink halfway through. */
const DEPTH = 0.12;
/** Their corner radius halfway through, in design px. */
const RADIUS = 40;
/** How far they lean towards the pointer halfway through (share of its offset from the centre). */
const LEAN = 0.05;

/**
 * Both slides scroll normally, but shrink into rounded cards on the way, as if the page
 * pulled back to show them passing like frames on a reel, then grow back. Each shrinks about
 * the middle of its own screenful, which opens a gap between them. `depth` scales the lean
 * towards the pointer, so the two cards drift sideways at different paces.
 */
function useReelCard(progress, depth) {
  const pointer = usePointer();
  const swing = useTransform(progress, (p) => Math.sin(Math.PI * clamp(0, 1, p)));
  const scale = useTransform(swing, (s) => 1 - DEPTH * s);
  const borderRadius = useTransform(swing, (s) => `calc(${s * RADIUS} * var(--u))`);
  const x = useTransform(
    [swing, pointer.x],
    ([s, px]) => (px - window.innerWidth / 2) * LEAN * depth * s,
  );
  const willChange = useMovingLayer(progress);
  return { scale, borderRadius, x, willChange };
}

/** Outgoing slide: scrolls away while shrinking into a card and dimming. */
export function ReelExit({ progress, children }) {
  const card = useReelCard(progress, 1);
  const dim = useTransform(progress, [0, 1], [0, 0.35]);

  return (
    <div className={styles.backdrop}>
      <motion.div className={styles.leaving} style={card}>
        {children}
        <Shade opacity={dim} />
      </motion.div>
    </div>
  );
}

/** Incoming slide: scrolls in as a card, which grows back to the full screen as it lands. */
export function ReelEnter({ progress, children }) {
  const card = useReelCard(progress, 1.6);
  const dim = useTransform(progress, [0, 1], [0.35, 0]);

  return (
    <div className={styles.backdrop}>
      <motion.div className={styles.arriving} style={card}>
        {children}
        <Shade opacity={dim} />
      </motion.div>
    </div>
  );
}
