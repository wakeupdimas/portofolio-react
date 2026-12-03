import { BlindsEnter, BlindsExit } from './Blinds';
import { CascadeEnter, CascadeExit } from './Cascade';
import { DiveEnter, DiveExit } from './Dive';
import { FrameEnter, FrameExit } from './Frame';
import { LiftEnter, LiftExit } from './Lift';
import { PanEnter, PanExit } from './Pan';
import { PortalEnter, PortalExit } from './Portal';
import { ReelEnter, ReelExit } from './Reel';
import { SlitEnter, SlitExit } from './Slit';
import { StackEnter, StackExit } from './Stack';
import { SwellEnter, SwellExit } from './Swell';
import { LEFT_BY } from './useCascade';

/*
 * Transitions for SlideChain. Each one wraps the two slides it connects, `Exit` around the
 * outgoing slide and `Enter` around the incoming one (both receive the transition `progress`,
 * 0 → 1, plus `props` if any), and says which of them stay pinned while it plays:
 *
 *   pinsOutgoing      the outgoing slide stays in place
 *   pinsIncoming      the incoming slide is already in place, waiting to be revealed
 *   revealsFromBelow  the incoming slide is stacked under the outgoing one
 *   releasesAt        progress from which the outgoing slide lets the pointer through to the one
 *                     under it (default 1: once the transition is over)
 *
 * A slide taller than the screen is pinned with its bottom at the bottom of the screen on the
 * way out, and with its top at the top on the way in: an `Exit` that places things on screen
 * should measure from the bottom of the slide (`calc(100% - 100svh)` is the top of the screen).
 */

/** The next slide scrolls up over this one like a sheet while this one recedes. */
export const stack = {
  pinsOutgoing: true,
  pinsIncoming: false,
  Exit: StackExit,
  Enter: StackEnter,
};

/** Both stay in place: the next slide opens through a round hole under the pointer. */
export const portal = {
  pinsOutgoing: true,
  pinsIncoming: true,
  Exit: PortalExit,
  Enter: PortalEnter,
};

/** This slide scrolls away, its bottom edge lifting in bars from the pointer outward. */
export const blinds = {
  pinsOutgoing: false,
  pinsIncoming: true,
  revealsFromBelow: true,
  Exit: BlindsExit,
  Enter: BlindsEnter,
};

/** The next slide scrolls up over this one, its top edge swelling under the pointer; this one drifts up. */
export const swell = {
  pinsOutgoing: true,
  pinsIncoming: false,
  Exit: SwellExit,
  Enter: SwellEnter,
};

/** Both stay in place: the next slide shows through the letters of `word`, then the view dives in. */
export const dive = (word) => ({
  pinsOutgoing: true,
  pinsIncoming: true,
  Exit: DiveExit,
  Enter: DiveEnter,
  props: { word },
});

/** Both stay in place: the next slide slides in from the right while this one drifts left. */
export const pan = {
  pinsOutgoing: true,
  pinsIncoming: true,
  Exit: PanExit,
  Enter: PanEnter,
};

/** Both stay in place: the next slide shows through a rounded window that rises and opens up. */
export const frame = {
  pinsOutgoing: true,
  pinsIncoming: true,
  Exit: FrameExit,
  Enter: FrameEnter,
};

/** Both stay in place: a line draws across the middle and opens into the next slide. */
export const slit = {
  pinsOutgoing: true,
  pinsIncoming: true,
  Exit: SlitExit,
  Enter: SlitEnter,
};

/** Both stay in place: this slide dissolves into the next one, waiting underneath. */
export const cascade = {
  pinsOutgoing: true,
  pinsIncoming: true,
  revealsFromBelow: true,
  // The outgoing slide stays on top, see-through: once its cards are gone, the clicks and hovers
  // belong to the new cards underneath, even if scrolling stops a hair short of the end.
  releasesAt: LEFT_BY,
  Exit: CascadeExit,
  Enter: CascadeEnter,
};

/** Both scroll normally, shrinking into cards that pass like frames on a reel. */
export const reel = {
  pinsOutgoing: false,
  pinsIncoming: false,
  Exit: ReelExit,
  Enter: ReelEnter,
};

/** This slide lifts away like a sheet; the next one rises from underneath. */
export const lift = {
  pinsOutgoing: false,
  pinsIncoming: true,
  revealsFromBelow: true,
  Exit: LiftExit,
  Enter: LiftEnter,
};
