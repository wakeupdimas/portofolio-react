import { cx } from '@/lib/cx';
import styles from './Slide.module.scss';

/**
 * One full-screen page. Children positioned against the slide's edges
 * (corner decorations, photos that touch the bottom) go directly inside it.
 *
 * `portraitFlow`: for content-heavy slides. On portrait screens the content flows
 * normally and the slide may grow taller than the screen, instead of shrinking the text.
 */
export function Slide({ id, label, portraitFlow = false, className, children }) {
  return (
    <section
      id={id}
      aria-label={label}
      data-page
      className={cx(styles.slide, portraitFlow && styles.portraitFlow, className)}
    >
      {children}
    </section>
  );
}

/**
 * The design canvas (1440 × 810 on desktop), scaled to fit and centered in the slide.
 * Children are positioned in design pixels with the `u()` Sass function.
 */
export function Stage({ className, children }) {
  return <div className={cx(styles.stage, className)}>{children}</div>;
}
