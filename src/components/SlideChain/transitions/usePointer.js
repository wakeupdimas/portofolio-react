import { motionValue, useSpring } from 'motion/react';
import { useEffect } from 'react';

const SPRING = { stiffness: 140, damping: 22, mass: 0.6 };

// One shared listener for the whole page. Until the first pointer event (or on a device
// without one), the pointer is at the centre of the screen.
const pointer = {
  x: motionValue(window.innerWidth / 2),
  y: motionValue(window.innerHeight / 2),
};
let users = 0;

function track(event) {
  pointer.x.set(event.clientX);
  pointer.y.set(event.clientY);
}

/**
 * The last pointer position in screen px — the mouse, or where a finger last touched —
 * smoothed by a spring so effects that follow it glide instead of jumping.
 */
export function usePointer() {
  useEffect(() => {
    if (users++ === 0) {
      window.addEventListener('pointermove', track, { passive: true });
      window.addEventListener('pointerdown', track, { passive: true });
    }
    return () => {
      if (--users === 0) {
        window.removeEventListener('pointermove', track);
        window.removeEventListener('pointerdown', track);
      }
    };
  }, []);

  return { x: useSpring(pointer.x, SPRING), y: useSpring(pointer.y, SPRING) };
}
