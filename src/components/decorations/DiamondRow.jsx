import { cx } from '@/lib/cx';
import styles from './Decoration.module.scss';

const SIZE = 126;
const HALF = SIZE / 2;

/** A row of navy diamonds touching tip to tip. Size it from CSS by setting its width. */
export default function DiamondRow({ count = 3, className }) {
  const diamonds = Array.from({ length: count }, (_, index) => {
    const x = index * SIZE;
    return `${x + HALF},0 ${x + SIZE},${HALF} ${x + HALF},${SIZE} ${x},${HALF}`;
  });

  return (
    <svg
      className={cx(styles.decoration, className)}
      viewBox={`0 0 ${count * SIZE} ${SIZE}`}
      aria-hidden="true"
      focusable="false"
    >
      {diamonds.map((points) => (
        <polygon key={points} points={points} />
      ))}
    </svg>
  );
}
