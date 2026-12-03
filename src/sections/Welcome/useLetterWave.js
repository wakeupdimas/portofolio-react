import { animate, motionValue, useReducedMotion } from 'motion/react';
import { useMemo, useRef } from 'react';

/** How high the letter under the cursor rises, as a fraction of the font size. */
const MAX_LIFT = 0.13;
/** How far the wave reaches into the neighbouring letters, in average letter widths. */
const SPREAD = 1.1;
const SPRING = { type: 'spring', stiffness: 320, damping: 18, mass: 0.8 };

/**
 * Hover wave for a word split into letters: the letters near the mouse rise with a springy
 * motion and follow it, then settle back when it leaves.
 *
 * Returns one motion value per letter, to use as `style={{ y }}` on every copy of that letter
 * (so stacked copies stay aligned), and the pointer handlers for the hover area, whose
 * children must be the letters. Mouse and pen only; inactive for reduced-motion visitors.
 */
export function useLetterWave(count) {
  const reduceMotion = useReducedMotion();
  const lifts = useMemo(() => Array.from({ length: count }, () => motionValue(0)), [count]);
  const layout = useRef(null);

  if (reduceMotion) return { lifts, handlers: {} };

  // Letter centers only change on resize, so they are measured once per hover.
  const measure = (word) => {
    const letters = [...word.children];
    layout.current = {
      centers: letters.map((letter) => {
        const rect = letter.getBoundingClientRect();
        return rect.left + rect.width / 2;
      }),
      spread: (SPREAD * word.getBoundingClientRect().width) / letters.length,
      maxLift: MAX_LIFT * parseFloat(getComputedStyle(word).fontSize),
    };
  };

  const follow = (event) => {
    if (event.pointerType === 'touch') return;
    if (!layout.current) measure(event.currentTarget);

    const { centers, spread, maxLift } = layout.current;
    lifts.forEach((lift, index) => {
      const distance = (event.clientX - centers[index]) / spread;
      animate(lift, -maxLift * Math.exp(-distance * distance), SPRING);
    });
  };

  const settle = () => {
    layout.current = null;
    lifts.forEach((lift) => animate(lift, 0, SPRING));
  };

  return {
    lifts,
    handlers: {
      onPointerEnter: (event) => measure(event.currentTarget),
      onPointerMove: follow,
      onPointerLeave: settle,
    },
  };
}
