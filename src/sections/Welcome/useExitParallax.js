import { useTransform } from 'motion/react';
import { useDrift, useSlideExit } from '@/components/SlideChain/slideTransition';

/**
 * Exit parallax of the welcome slide: while the next slide covers it, the layers drift up at
 * different speeds (the photo, nearest, moves furthest) and the corner ornaments tilt away.
 * Returns a `style` for each layer; everything stays still outside a SlideChain.
 */
export function useExitParallax() {
  const exit = useSlideExit();

  return {
    title: { translate: useDrift(exit, [0, -110]) },
    photo: { translate: useDrift(exit, [0, -210]) },
    info: { translate: useDrift(exit, [0, -150]) },
    cornerLeft: {
      translate: useDrift(exit, [-120, -120]),
      rotate: useTransform(exit, [0, 1], [0, -20]),
    },
    cornerRight: {
      translate: useDrift(exit, [120, -120]),
      rotate: useTransform(exit, [0, 1], [0, 20]),
    },
  };
}
