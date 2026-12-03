import {
  animate,
  clamp,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { measurePages, pagePosition } from '@/components/Pages/pages';
import { profile } from '@/data/profile';
import { PageJumpContext } from './pageJump';
import styles from './Curtain.module.scss';

const EASE = [0.65, 0, 0.35, 1];
const EASE_OUT = [0.22, 1, 0.36, 1];
/** Seconds for the curtain to rise over the screen, and to lift off it. */
const COVER = 0.6;
const LIFT = 0.85;
/** Leading edge radius while it moves (design px). */
const RADIUS = 72;
/** How far the curtain's content lags behind it (share of the screen), for depth. */
const LAG = 0.35;

/** The intro: shortest and longest time it covers the page (s). */
const INTRO_MIN = 1.2;
const INTRO_MAX = 3.5;
/** Set by the script in index.html when the intro is to play (once per visit). */
const INTRO_CLASS = 'intro';
const INTRO_SEEN = 'intro-seen';

// The ornament of the slides' corners: a 2 × 2 grid of half cells.
const CELL = 106;
const TRIANGLES = [
  [0, 0],
  [CELL, 0],
  [0, CELL],
  [CELL, CELL],
].map(([x, y]) => `${x},${y} ${x + CELL},${y} ${x},${y + CELL}`);

const wait = (seconds) => new Promise((resolve) => setTimeout(resolve, seconds * 1000));
const nextFrames = (count) =>
  new Promise((resolve) => {
    const step = (left) => (left ? requestAnimationFrame(() => step(left - 1)) : resolve());
    step(count);
  });

function loadImage(src) {
  const image = new Image();
  image.src = src;
  return image.decode().catch(() => {});
}

const FONTS = ['1em Anton', '400 1em "Glacial Indifference"', '700 1em "Glacial Indifference"'];

const pad = (number) => String(number).padStart(2, '0');

/**
 * The ink curtain that covers the screen between two far-apart places, and the intro.
 *
 * Jumps: the curtain rises over the screen with the name of the page it is heading to, the page
 * changes behind it, and it lifts off, the page's entrance animations playing as it uncovers
 * them. The intro (first visit only): the curtain starts down while the fonts and the first photo
 * load, the corner ornament assembling, then the page mounts underneath and the curtain lifts.
 *
 * Provides `usePageJump()` to its children; renders them once the intro lets the page show.
 * `preload`: images the first page needs before the intro lifts.
 */
export default function Curtain({ preload = [], children }) {
  const reduceMotion = useReducedMotion();
  const [intro, setIntro] = useState(() =>
    document.documentElement.classList.contains(INTRO_CLASS),
  );
  const [mounted, setMounted] = useState(!intro);
  const [loaded, setLoaded] = useState(0);
  const [destination, setDestination] = useState(null);
  const busy = useRef(false);

  // 0: below the screen, 1: covering it, 2: lifted off above it.
  const phase = useMotionValue(intro ? 1 : 0);
  const y = useTransform(phase, (p) => `${(1 - p) * 100}%`);
  const radius = useTransform(phase, (p) => {
    const leading = (edge) => `calc(${RADIUS * clamp(0, 1, edge)} * var(--u))`;
    const top = leading(1 - p);
    const bottom = leading(p - 1);
    return `${top} ${top} ${bottom} ${bottom}`;
  });
  const shown = useTransform(phase, (p) => (p > 0 && p < 2 ? 'visible' : 'hidden'));
  const contentY = useTransform(phase, (p) => `${(p - 1) * LAG * 100}vh`);
  const contentOpacity = useTransform(phase, (p) =>
    p < 1 ? clamp(0, 1, (p - 0.4) / 0.6) : clamp(0, 1, 1 - (p - 1) / 0.7),
  );

  // Intro: cover the page until what it needs first has loaded (or the visitor moves on).
  useEffect(() => {
    if (!intro || mounted) return undefined;
    try {
      sessionStorage.setItem(INTRO_SEEN, '1');
    } catch {
      // Private mode: the intro may play again.
    }

    let cancelled = false;
    let skip;
    const skipped = new Promise((resolve) => (skip = resolve));
    const SKIP_EVENTS = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
    SKIP_EVENTS.forEach((type) => window.addEventListener(type, skip, { passive: true }));

    const assets = [
      ...preload.map(loadImage),
      ...FONTS.map((font) => document.fonts.load(font).catch(() => {})),
    ];
    assets.forEach((asset) =>
      asset.then(() => !cancelled && setLoaded((count) => count + 1 / assets.length)),
    );
    const ready = Promise.all([...assets, wait(INTRO_MIN)]);

    Promise.race([ready, skipped, wait(INTRO_MAX)]).then(() => {
      if (!cancelled) setMounted(true);
    });
    return () => {
      cancelled = true;
      SKIP_EVENTS.forEach((type) => window.removeEventListener(type, skip));
    };
  }, [intro, mounted, preload]);

  // Once the page is mounted underneath (and has laid out), lift the curtain off it.
  useEffect(() => {
    if (!intro || !mounted) return undefined;
    let cancelled = false;
    let lifting;
    nextFrames(2).then(() => {
      if (cancelled) return;
      document.documentElement.classList.remove(INTRO_CLASS);
      lifting = animate(phase, 2, { duration: LIFT, ease: EASE });
      lifting.then(() => {
        phase.jump(0);
        setIntro(false);
      });
    });
    return () => {
      cancelled = true;
      lifting?.stop();
    };
  }, [intro, mounted, phase]);

  const jump = useCallback(
    async (index, { focus = false } = {}) => {
      const pages = measurePages();
      const page = pages[index];
      if (!page || busy.current) return;

      const arrive = (behavior) => {
        window.scrollTo({ top: page.top, behavior });
        if (focus) {
          page.section.setAttribute('tabindex', '-1');
          page.section.focus({ preventScroll: true });
        }
      };
      const from = Math.round(pagePosition(window.scrollY, pages));
      if (reduceMotion) return arrive('instant');
      if (Math.abs(index - from) <= 1) return arrive('smooth');

      busy.current = true;
      setDestination({ number: pad(index + 1), label: page.label });
      await animate(phase, 1, { duration: COVER, ease: EASE });
      arrive('instant');
      // Let the page lay out and start its entrance animations before uncovering it.
      await nextFrames(2);
      await animate(phase, 2, { duration: LIFT, ease: EASE });
      phase.jump(0);
      busy.current = false;
    },
    [phase, reduceMotion],
  );

  return (
    <PageJumpContext.Provider value={jump}>
      {mounted && children}

      <motion.div
        className={styles.curtain}
        style={{ y, borderRadius: radius, visibility: shown }}
        aria-hidden="true"
      >
        <motion.div className={styles.content} style={{ y: contentY, opacity: contentOpacity }}>
          {intro ? (
            <div className={styles.intro}>
              <svg className={styles.mark} viewBox={`0 0 ${2 * CELL} ${2 * CELL}`}>
                {TRIANGLES.map((points, index) => (
                  <motion.polygon
                    key={points}
                    points={points}
                    style={{ originX: 0, originY: 0 }}
                    initial={{ opacity: 0, scale: 0.4 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 + index * 0.12, duration: 0.6, ease: EASE_OUT }}
                  />
                ))}
              </svg>
              <motion.p
                className={styles.name}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45, duration: 0.8, ease: EASE_OUT }}
              >
                {profile.name}
              </motion.p>
              <span className={styles.progress}>
                <span style={{ scale: `${mounted ? 1 : loaded} 1` }} />
              </span>
            </div>
          ) : (
            destination && (
              <p className={styles.destination}>
                <span className={styles.number}>{destination.number}</span>
                {destination.label}
              </p>
            )
          )}
        </motion.div>
      </motion.div>
    </PageJumpContext.Provider>
  );
}
