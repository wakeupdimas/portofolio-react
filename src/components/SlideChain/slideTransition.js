import { useMotionValue, useTransform } from 'motion/react';
import { createContext, useContext } from 'react';

/**
 * Progress of its transition in from which a slide pinned in advance shows (SlideChain parks it
 * below the screen until then). Not 0, as a guard: resting on the previous slide could read as a
 * hair into the transition (see `useScreen` in SlideChain) and showed the next slide's first frame
 * over it (dive's big word over the Project page).
 */
export const SHOWS_FROM = 0.01;

/** Provided by SlideChain around each of its slides: `{ enter, exit }` (either may be missing). */
export const SlideTransitionContext = createContext({});

/** How far this slide has left for the next one, 0 → 1. Stays 0 outside a SlideChain. */
export function useSlideExit() {
  const idle = useMotionValue(0);
  return useContext(SlideTransitionContext).exit ?? idle;
}

/** How far this slide has come in from the previous one, 0 → 1. Stays 1 outside a SlideChain. */
export function useSlideEnter() {
  const settled = useMotionValue(1);
  return useContext(SlideTransitionContext).enter ?? settled;
}

/**
 * A CSS `translate` value that drifts from 0 to [x, y] design px as `amount` goes 0 → 1.
 * Use it as `style={{ translate }}`: it stacks with Motion's own transform (entrance
 * animations), and only the element it is set on is restyled on scroll.
 */
export function useDrift(amount, [x, y]) {
  return useTransform(amount, (a) => `calc(${a * x} * var(--u)) calc(${a * y} * var(--u))`);
}

/**
 * `translate` for a layer that drifts with both transitions around its slide: it is offset by
 * `enter` design px [x, y] before the slide has come in, and moves by `exit` as it leaves.
 * Layers given different offsets move at different speeds, which reads as depth (parallax).
 *
 *   const titleDrift = useSlideParallax({ enter: [0, 60], exit: [0, -90] });
 *   <motion.h2 style={{ translate: titleDrift }}>…</motion.h2>
 */
export function useSlideParallax({
  enter: [enterX, enterY] = [0, 0],
  exit: [exitX, exitY] = [0, 0],
}) {
  const entered = useSlideEnter();
  const left = useSlideExit();
  return useTransform([entered, left], ([e, l]) => {
    const x = (1 - e) * enterX + l * exitX;
    const y = (1 - e) * enterY + l * exitY;
    return `calc(${x} * var(--u)) calc(${y} * var(--u))`;
  });
}
