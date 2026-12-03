const EASE_OUT_QUINT = [0.22, 1, 0.36, 1];

/**
 * Props for a one-time entrance animation that plays when the element scrolls into view.
 * Spread onto any `motion.*` element: <motion.h2 {...reveal({ delay: 0.2 })} />
 *
 * Note: Motion owns the element's `transform`, so don't position revealed
 * elements with a CSS transform (use inset / margin instead).
 */
export function reveal({ x = 0, y = 40, delay = 0, duration = 0.9 } = {}) {
  return {
    initial: { opacity: 0, x, y },
    whileInView: { opacity: 1, x: 0, y: 0 },
    viewport: { once: true, amount: 0.3 },
    transition: { duration, delay, ease: EASE_OUT_QUINT },
  };
}
