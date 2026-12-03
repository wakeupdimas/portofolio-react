import { createContext, useContext } from 'react';

export const PageJumpContext = createContext(() => {});

/**
 * `jump(index, { focus })`: takes the visitor to page `index` (see Curtain). Neighbouring pages
 * scroll there; farther ones are reached behind the curtain, without scrolling through every
 * transition on the way. `focus` moves keyboard focus to the page once there.
 */
export function usePageJump() {
  return useContext(PageJumpContext);
}
