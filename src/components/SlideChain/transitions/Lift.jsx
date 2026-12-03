import { clamp, motion, useTransform } from 'motion/react';
import Shade from './Shade';
import { useMovingLayer } from './useMovingLayer';
import styles from './Lift.module.scss';

/** Corner radius of the lifting sheet's bottom edge, in design px. */
const RADIUS = 56;
/** How far below its place the slide underneath starts, in screens (parallax). */
const RISE = 0.3;

/** Outgoing slide: lifts away like a sheet, its bottom corners rounding and casting a shadow. */
export function LiftExit({ progress, children }) {
  const radius = useTransform(progress, (p) => `calc(${clamp(0, 1, p * 3) * RADIUS} * var(--u))`);
  const boxShadow = useTransform(progress, (p) => (p > 0 && p < 1 ? 'var(--lift-shadow)' : 'none'));

  return (
    <motion.div
      className={styles.sheet}
      style={{ borderBottomLeftRadius: radius, borderBottomRightRadius: radius, boxShadow }}
    >
      {children}
    </motion.div>
  );
}

/** Incoming slide: waits underneath and rises into place, slower than the sheet lifts. */
export function LiftEnter({ progress, children }) {
  const translate = useTransform(progress, (p) => `0 calc(var(--screen) * ${(1 - p) * RISE})`);
  const willChange = useMovingLayer(progress);
  const dim = useTransform(progress, [0, 1], [0.5, 0]);

  return (
    <div className={styles.underlay}>
      <motion.div style={{ translate, willChange }}>{children}</motion.div>
      <Shade opacity={dim} />
    </div>
  );
}
