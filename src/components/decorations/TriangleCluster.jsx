import { motion } from 'motion/react';
import { cx } from '@/lib/cx';
import styles from './TriangleCluster.module.scss';

const SIZE = 212;
const CELL = SIZE / 2;

// A 2 × 2 grid of cells, each holding the upper-left half of the cell.
const TRIANGLES = [
  [0, 0],
  [CELL, 0],
  [0, CELL],
  [CELL, CELL],
].map(([x, y]) => `${x},${y} ${x + CELL},${y} ${x},${y + CELL}`);

const CORNER_CLASS = {
  'top-left': styles.topLeft,
  'top-right': styles.topRight,
};

/**
 * Navy triangle ornament that bleeds off a top corner of the slide.
 * `style` accepts Motion values, e.g. for a scroll parallax.
 */
export default function TriangleCluster({ corner = 'top-left', className, style }) {
  const mirrored = corner === 'top-right';

  return (
    <motion.svg
      className={cx(styles.cluster, CORNER_CLASS[corner], className)}
      style={style}
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      aria-hidden="true"
      focusable="false"
    >
      <g transform={mirrored ? `translate(${SIZE} 0) scale(-1 1)` : undefined}>
        {TRIANGLES.map((points) => (
          <polygon key={points} points={points} />
        ))}
      </g>
    </motion.svg>
  );
}
