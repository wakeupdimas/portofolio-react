import { useTransform } from 'motion/react';

/**
 * `will-change` for a layer that a transition scales: its own compositing layer while the
 * transition plays (no repaint on every frame), none at rest (no memory held, crisp text).
 */
export function useMovingLayer(progress) {
  return useTransform(progress, (p) => (p > 0 && p < 1 ? 'transform' : 'auto'));
}
