import { clamp, easeInOut, useMotionValue, useTransform } from 'motion/react';
import { createContext, useContext } from 'react';

/** Delay between one layer and the next, as a share of the transition. */
const STEP = 0.05;
/** Share of the transition each layer takes to leave or arrive. */
const SPAN = 0.25;
/** When the first layer of the incoming slide starts arriving. */
const ARRIVE_FROM = 0.35;
/** How far a layer rises as it leaves or arrives, in design px. */
const RISE = 60;
/**
 * Point of the transition by which every leaving layer is gone (layers numbered up to 5, each
 * leaving over SPAN after its delay).
 */
export const LEFT_BY = 5 * STEP + SPAN;

// Progress of the cascade the slide is leaving through, and of the one it is arriving through.
export const LeavingContext = createContext(null);
export const ArrivingContext = createContext(null);

/** 0 → 1 through the window `order` steps into the transition, eased. */
const windowed = (p, start) => easeInOut(clamp(0, 1, (p - start) / SPAN));

/**
 * Opacity and `translate` for a layer of a slide (a card, part of a title) that takes part in a
 * cascade: leaving, the layers rise and fade one after another in `order` (0 first); arriving,
 * they rise into place and fade in, in the same order. Outside a cascade the layer stays put.
 * Put them on an element of their own (not one with an entrance animation).
 */
export function useCascade(order) {
  const idle = useMotionValue(0);
  const leaving = useContext(LeavingContext) ?? idle;
  const arriving = useContext(ArrivingContext);
  const settled = useMotionValue(1);
  const arrived = arriving ?? settled;
  const lastStart = 1 - SPAN;

  const out = useTransform(leaving, (p) => windowed(p, order * STEP));
  const into = useTransform(arrived, (p) =>
    arriving ? windowed(p, Math.min(lastStart, ARRIVE_FROM + order * STEP)) : 1,
  );
  const opacity = useTransform([out, into], ([o, i]) => (1 - o) * i);
  const translate = useTransform(
    [out, into],
    ([o, i]) => `0 calc(${(-o + (1 - i)) * RISE} * var(--u))`,
  );
  return { opacity, translate };
}
