import { motion, useTransform } from 'motion/react';
import Shade from './Shade';
import { useMovingLayer } from './useMovingLayer';
import styles from './Pan.module.scss';

/** How far the outgoing slide drifts left while it is covered, as a share of its width. */
const DRIFT = 0.3;

/** Outgoing slide: stays pinned, drifts left at a slower pace than the next one and dims. */
export function PanExit({ progress, children }) {
  const translate = useTransform(progress, (p) => `${-DRIFT * 100 * p}% 0`);
  const willChange = useMovingLayer(progress);
  const dim = useTransform(progress, [0, 1], [0, 0.6]);

  return (
    <div className={styles.backdrop}>
      <motion.div style={{ translate, willChange }}>{children}</motion.div>
      <Shade opacity={dim} />
    </div>
  );
}

/**
 * Incoming slide: pinned, and slides in from the right like a panel as the page scrolls down,
 * casting a soft shadow on the slide it covers.
 */
export function PanEnter({ progress, children }) {
  const translate = useTransform(progress, (p) => `${(1 - p) * 100}% 0`);
  const willChange = useMovingLayer(progress);
  const boxShadow = useTransform(progress, (p) =>
    p > 0 && p < 1 ? 'var(--panel-shadow)' : 'none',
  );

  return (
    <div className={styles.track}>
      <motion.div className={styles.panel} style={{ translate, willChange, boxShadow }}>
        {children}
      </motion.div>
    </div>
  );
}
