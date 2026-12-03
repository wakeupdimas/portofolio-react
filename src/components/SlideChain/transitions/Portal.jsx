import { easeInOut, motion, useTransform } from 'motion/react';
import Shade from './Shade';
import { useMovingLayer } from './useMovingLayer';
import { usePointer } from './usePointer';
import styles from './Portal.module.scss';

/** Gap between the hole's edge and the dashed outer ring, as a share of the screen diagonal. */
const RING_GAP = 0.022;

/**
 * `transform-origin` at the pointer. `top` is where the top of the screen is on the slide: 0 for
 * the incoming one, its last screen (`100% - 100svh`) for the outgoing one, which may be taller.
 */
function usePointerOrigin({ x, y }, top = '0px') {
  return useTransform([x, y], ([px, py]) => `${px}px calc(${top} + ${py}px)`);
}

/** Outgoing slide: stays pinned, zooms in towards the pointer and darkens, as if diving in. */
export function PortalExit({ progress, children }) {
  const pointer = usePointer();
  const scale = useTransform(progress, [0, 1], [1, 1.2]);
  const transformOrigin = usePointerOrigin(pointer, '100% - 100svh');
  const willChange = useMovingLayer(progress);
  const dim = useTransform(progress, [0, 1], [0, 0.6]);

  return (
    <div className={styles.lens}>
      <motion.div style={{ scale, transformOrigin, willChange }}>{children}</motion.div>
      <Shade opacity={dim} />
    </div>
  );
}

/**
 * Incoming slide: pinned, and seen through a round hole that opens under the pointer and
 * follows it, rimmed by an ink ring and a turning dashed ring. Inside, the slide settles
 * back from a slight zoom. The hole reaches the farthest corner of the screen as the
 * transition ends.
 */
export function PortalEnter({ progress, children }) {
  const pointer = usePointer();
  const radius = useTransform([progress, pointer.x, pointer.y], ([p, x, y]) => {
    const { innerWidth: width, innerHeight: height } = window;
    const farthestCorner = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
    // Extra room so the outer ring leaves the screen too.
    const rings = RING_GAP * 1.5 * Math.hypot(width, height);
    return easeInOut(p) * (farthestCorner + rings);
  });
  const outerRadius = useTransform(
    radius,
    (r) => r + RING_GAP * Math.hypot(window.innerWidth, window.innerHeight),
  );
  const clipPath = useTransform([progress, radius, pointer.x, pointer.y], ([p, r, x, y]) => {
    if (p <= 0) return 'circle(0)';
    return p >= 1 ? 'none' : `circle(${r}px at ${x}px ${y}px)`;
  });
  const scale = useTransform(progress, [0, 1], [1.15, 1]);
  const transformOrigin = usePointerOrigin(pointer);
  const willChange = useMovingLayer(progress);
  const ringOpacity = useTransform(progress, [0, 0.04, 0.85, 1], [0, 1, 1, 0]);
  const dashOffset = useTransform(progress, (p) => p * -900);

  return (
    <div className={styles.portal}>
      <motion.div className={styles.hole} style={{ clipPath }}>
        <motion.div style={{ scale, transformOrigin, willChange }}>{children}</motion.div>
      </motion.div>

      <motion.svg className={styles.rings} style={{ opacity: ringOpacity }} aria-hidden="true">
        <motion.circle className={styles.rim} cx={pointer.x} cy={pointer.y} r={radius} />
        <motion.circle
          className={styles.dashes}
          cx={pointer.x}
          cy={pointer.y}
          r={outerRadius}
          style={{ strokeDashoffset: dashOffset }}
        />
      </motion.svg>
    </div>
  );
}
