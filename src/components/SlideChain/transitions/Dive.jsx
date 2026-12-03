import {
  clamp,
  easeInOut,
  easeOut,
  mix,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
} from 'motion/react';
import { useEffect, useId, useRef, useState } from 'react';
// Outlines of the slide titles' typeface (Glacial Indifference Bold).
import titleFont from 'typeface-glacial-indifference/files/glacial-indifference-700.svg?url';
import Shade from './Shade';
import { useMovingLayer } from './useMovingLayer';
import { usePointer } from './usePointer';
import { loadWordOutline } from './wordOutline';
import styles from './Dive.module.scss';

/** Share of the transition spent bringing the word in, before diving into it. */
const APPROACH = 0.3;
/** Largest share of the screen the word spans once it is in. */
const FIT = { width: 0.8, height: 0.42 };
/** How much the word leans towards the pointer (share of the pointer's offset from the centre). */
const LEAN = 0.08;
/** Point of the dive where the stem has grown over the whole screen. */
const COVERED = 0.9;
/** Zoom over the dive, as a share of the full zoom on a log scale (gently accelerating). */
const zoomCurve = (t) => t ** 1.4;

/** Scale of the word (from font units to screen px) once it spans the screen as set by FIT. */
function fitScale({ box }) {
  return Math.min(
    (window.innerWidth * FIT.width) / box.width,
    (window.innerHeight * FIT.height) / box.height,
  );
}

const middleOf = ({ box }) => ({ x: box.x + box.width / 2, y: box.y + box.height / 2 });

/** The stem whose screen position is closest to `x` while the word is centred. */
function nearestStem(word, x) {
  const fit = fitScale(word);
  const middle = middleOf(word);
  const distances = word.stems.map((stem) =>
    Math.abs(window.innerWidth / 2 + (stem.x - middle.x) * fit - x),
  );
  return distances.indexOf(Math.min(...distances));
}

/**
 * SVG transform of the word. Approach: it grows in at the centre of the screen, leaning towards
 * the pointer. Dive: it zooms into one of its stems, which glides to the centre of the screen
 * and grows until its ink covers all of it.
 */
function diveTransform(progress, pointer, word, stemIndex) {
  const { innerWidth: width, innerHeight: height } = window;
  const centre = { x: width / 2, y: height / 2 };
  const middle = middleOf(word);
  const stem = word.stems[stemIndex] ?? { ...middle, halfWidth: 1, halfHeight: 1 };
  const fit = fitScale(word);
  const approach = easeOut(clamp(0, 1, progress / APPROACH));
  const dive = clamp(0, 1, (progress - APPROACH) / (1 - APPROACH));

  const grown = fit * mix(0.8, 1, approach);
  const cover =
    1.15 * Math.max(width / (2 * stem.halfWidth * fit), height / (2 * stem.halfHeight * fit));
  const scale = grown * cover ** (zoomCurve(dive) / zoomCurve(COVERED));

  // Where the stem shows: where the centred, leaning word puts it, gliding to the centre.
  const glide = easeInOut(clamp(0, 1, dive / COVERED));
  const x = mix(
    centre.x + (pointer.x - centre.x) * LEAN + (stem.x - middle.x) * grown,
    centre.x,
    glide,
  );
  const y = mix(
    centre.y + (pointer.y - centre.y) * LEAN + (stem.y - middle.y) * grown,
    centre.y,
    glide,
  );

  return `translate(${x} ${y}) scale(${scale}) translate(${-stem.x} ${-stem.y})`;
}

/** Outgoing slide: stays pinned, recedes and darkens behind the word. */
export function DiveExit({ progress, children }) {
  const scale = useTransform(progress, [0, 1], [1, 0.88]);
  const willChange = useMovingLayer(progress);
  const dim = useTransform(progress, [0, APPROACH], [0, 0.82]);

  return (
    <div className={styles.backdrop}>
      <motion.div className={styles.recede} style={{ scale, willChange }}>
        {children}
      </motion.div>
      <Shade opacity={dim} />
    </div>
  );
}

/**
 * Incoming slide: pinned, and seen through the letters of `word` (its title) — the word grows
 * in over the darkened outgoing slide, then the view dives into the stem of the letter nearest
 * the pointer until it fills the screen. Inside the letters the slide settles from a zoom.
 */
export function DiveEnter({ progress, word, children }) {
  const clipId = `dive-${useId().replace(/[^\w-]/g, '')}`;
  const clip = useRef(null);
  const pointer = usePointer();
  const [outline, setOutline] = useState(null);
  const geometry = useMotionValue(null);
  const stemIndex = useMotionValue(0);

  useEffect(() => {
    let cancelled = false;
    loadWordOutline(titleFont, word).then((loaded) => {
      if (cancelled) return;
      setOutline(loaded);
      geometry.set(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, [word, geometry]);

  // The stem follows the pointer while the word comes in, and stays put for the dive.
  useMotionValueEvent(progress, 'change', (p) => {
    const measured = geometry.get();
    if (p < APPROACH && measured?.stems.length) {
      stemIndex.set(nearestStem(measured, pointer.x.get()));
    }
  });

  const transform = useTransform(
    [progress, pointer.x, pointer.y, geometry, stemIndex],
    ([p, x, y, measured, index]) => measured && diveTransform(p, { x, y }, measured, index),
  );
  useMotionValueEvent(transform, 'change', (value) => {
    if (value) clip.current.setAttribute('transform', value);
  });

  const clipPath = useTransform(progress, (p) => (p >= 1 ? 'none' : `url(#${clipId})`));
  const scale = useTransform(progress, [0, 1], [1.25, 1]);
  const willChange = useMovingLayer(progress);

  return (
    <div className={styles.window}>
      <svg className={styles.defs} aria-hidden="true" focusable="false">
        <clipPath ref={clip} id={clipId} clipPathUnits="userSpaceOnUse">
          {outline?.glyphs.map(({ d, x }, index) => (
            // Font outlines point y up.
            <path key={index} d={d} transform={`translate(${x} 0) scale(1 -1)`} />
          ))}
        </clipPath>
      </svg>

      <motion.div style={{ clipPath }}>
        <motion.div className={styles.settle} style={{ scale, willChange }}>
          {children}
        </motion.div>
      </motion.div>
    </div>
  );
}
