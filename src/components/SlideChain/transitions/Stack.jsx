import { motion, useTransform } from 'motion/react';
import Shade from './Shade';
import { useMovingLayer } from './useMovingLayer';
import styles from './Stack.module.scss';

/** Corner radius of the slides while they move, in design px. */
const RADIUS = 40;
const toRadius = (amount) => `calc(${amount * RADIUS} * var(--u))`;

/** Outgoing slide: stays pinned and recedes (shrinks, rounds its corners, darkens). */
export function StackExit({ progress, children }) {
  const scale = useTransform(progress, [0, 1], [1, 0.92]);
  const borderRadius = useTransform(progress, toRadius);
  const willChange = useMovingLayer(progress);
  const dim = useTransform(progress, [0, 1], [0, 0.6]);

  return (
    <div className={styles.backdrop}>
      <motion.div className={styles.card} style={{ scale, borderRadius, willChange }}>
        {children}
        <Shade opacity={dim} />
      </motion.div>
    </div>
  );
}

/** Incoming slide: scrolls up over it like a sheet whose rounded top corners flatten as it lands. */
export function StackEnter({ progress, children }) {
  const radius = useTransform(progress, (p) => toRadius(1 - p));
  // Only once it moves: waiting below the screen, its shadow would darken the bottom of the slide above.
  const boxShadow = useTransform(progress, (p) => (p > 0 ? 'var(--sheet-shadow)' : 'none'));

  return (
    <motion.div
      className={styles.sheet}
      style={{ borderTopLeftRadius: radius, borderTopRightRadius: radius, boxShadow }}
    >
      {children}
    </motion.div>
  );
}
