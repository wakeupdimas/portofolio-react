import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { cx } from '@/lib/cx';
import styles from './CursorRing.module.scss';

const SPRING = { stiffness: 520, damping: 42, mass: 0.6 };
const FINE_POINTER = '(hover: hover) and (pointer: fine)';
const CLICKABLE = 'a, button, [role="button"], label, select, summary';
/** Marks the page while the ring is on, so gallery items can hide the system cursor. */
const ACTIVE_CLASS = 'cursor-ring';

function useMediaQuery(query) {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => list.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
  );
}

/** What the pointer is over: a gallery item (`data-cursor="view"`), something clickable, or not. */
function modeOf(target) {
  if (!(target instanceof Element)) return 'idle';
  const marked = target.closest('[data-cursor]');
  if (marked) return marked.dataset.cursor;
  return target.closest(CLICKABLE) ? 'link' : 'idle';
}

/**
 * A thin ring that trails the mouse (the system cursor stays). It shrinks to a dot over
 * links and buttons, and over photos and certificates becomes an ink disc saying "Lihat".
 * Mouse only, and not for visitors who prefer reduced motion.
 */
export default function CursorRing() {
  const finePointer = useMediaQuery(FINE_POINTER);
  const reduceMotion = useReducedMotion();
  return finePointer && !reduceMotion ? <Ring /> : null;
}

function Ring() {
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const x = useSpring(pointerX, SPRING);
  const y = useSpring(pointerY, SPRING);
  const [mode, setMode] = useState('idle');
  const [shown, setShown] = useState(false);

  useEffect(() => {
    let placed = false;
    const move = (event) => {
      if (event.pointerType !== 'mouse') return;
      pointerX.set(event.clientX);
      pointerY.set(event.clientY);
      // Appear where the mouse is, rather than gliding in from a corner.
      if (!placed) {
        x.jump(event.clientX);
        y.jump(event.clientY);
        placed = true;
      }
      setShown(true);
    };
    const over = (event) => setMode(modeOf(event.target));
    const leave = () => setShown(false);
    // A click on a gallery item opens the preview over it.
    const click = () => setMode((current) => (current === 'view' ? 'idle' : current));

    document.documentElement.classList.add(ACTIVE_CLASS);
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerover', over, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    document.addEventListener('click', click);
    return () => {
      document.documentElement.classList.remove(ACTIVE_CLASS);
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerover', over);
      document.documentElement.removeEventListener('pointerleave', leave);
      document.removeEventListener('click', click);
    };
  }, [pointerX, pointerY, x, y]);

  // The wrappers follow the pointer; the shapes inside change size around it (a CSS `scale` on
  // the moving element itself would scale its movement too).
  return (
    <>
      <motion.div className={styles.follow} style={{ x, y }} aria-hidden="true">
        <div className={cx(styles.ring, styles[mode], !shown && styles.hidden)} />
      </motion.div>
      <motion.div className={styles.follow} style={{ x, y }} aria-hidden="true">
        <div className={cx(styles.disc, mode === 'view' && shown && styles.open)}>Lihat</div>
      </motion.div>
    </>
  );
}
