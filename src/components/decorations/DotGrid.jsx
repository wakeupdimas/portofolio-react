import { cx } from '@/lib/cx';
import styles from './Decoration.module.scss';

// The most common grid in the design, in design px.
const DOT = 19;
const PITCH = [34.8, 32.8];

/**
 * Grid of navy dots. Size it from CSS by setting its width;
 * the height follows from the column/row count.
 *
 * `dot` (diameter) and `pitch` (center-to-center distance, a number or [x, y]) only set the
 * proportions of the grid, in design px.
 */
export default function DotGrid({ cols, rows, dot = DOT, pitch = PITCH, className }) {
  const [pitchX, pitchY] = Array.isArray(pitch) ? pitch : [pitch, pitch];
  const radius = dot / 2;
  const width = (cols - 1) * pitchX + dot;
  const height = (rows - 1) * pitchY + dot;

  const dots = Array.from({ length: rows * cols }, (_, index) => ({
    cx: radius + (index % cols) * pitchX,
    cy: radius + Math.floor(index / cols) * pitchY,
  }));

  return (
    <svg
      className={cx(styles.decoration, className)}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      focusable="false"
    >
      {dots.map(({ cx: x, cy: y }) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={radius} />
      ))}
    </svg>
  );
}
