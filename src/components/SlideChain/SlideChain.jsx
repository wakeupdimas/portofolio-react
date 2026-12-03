import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { Children, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { SlideTransitionContext } from './slideTransition';
import styles from './SlideChain.module.scss';

const Passthrough = ({ children }) => children;

/** Progress of its transition in from which a slide revealed in place takes the pointer. */
const TAKES_POINTER_AT = 0.5;
/**
 * Progress of its transition in from which a slide pinned in advance shows. Not 0, as a guard:
 * resting on the previous slide could read as a hair into the transition (see `useScreen`) and
 * showed the next slide's first frame over it (dive's big word over the Project page).
 */
const SHOWS_FROM = 0.01;

/**
 * Sets `--screen` (the height every transition is measured in) on `element` to the screen's
 * height as Motion measures progress: `clientHeight`, in whole px. With 100svh instead, the two
 * disagreed: by a fraction of a px on zoomed browsers and scaled screens, and by the height of
 * the address bar on phones (which then rested a few % into the next transition: the Project page
 * dimmed by dive, the AK3U page still in slit's opening with Software around it).
 */
function useScreen(element, active) {
  useLayoutEffect(() => {
    const chain = element.current;
    if (!active || !chain) return undefined;
    let height = 0;
    const update = () => {
      const measured = document.documentElement.clientHeight;
      if (measured === height) return;
      height = measured;
      chain.style.setProperty('--screen', `${measured}px`);
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [element, active]);
}

/**
 * Scroll transitions between consecutive slides. `transitions[i]` plays between slide i and
 * slide i + 1 (see ./transitions), over one screen of scrolling, and every slide still snaps.
 *
 *   <SlideChain transitions={[stack, portal]}>
 *     <Welcome />
 *     <About />
 *     <Experience />
 *   </SlideChain>
 *
 * Inside the slides, `useSlideParallax()` (or `useSlideEnter()` / `useSlideExit()`) gives the
 * progress of the transitions around them, for their own parallax (see slideTransition.js).
 * Visitors who prefer reduced motion get plain scrolling.
 *
 * Slides may be taller than the screen (`portraitFlow` on phones): pinned on the way in, a slide
 * waits with its top at the top of the screen; pinned on the way out, with its bottom at the
 * bottom of the screen.
 */
export default function SlideChain({ transitions, children }) {
  const reduceMotion = useReducedMotion();
  const slides = Children.toArray(children);
  const chain = useRef(null);
  useScreen(chain, !reduceMotion);

  if (reduceMotion) return slides;

  // A transition that reveals the next slide from underneath stacks it below the current one.
  const layers = [0];
  for (const transition of transitions) {
    const previous = layers[layers.length - 1];
    layers.push(transition.revealsFromBelow ? previous - 1 : previous + 2);
  }

  return (
    <div ref={chain} className={styles.chain}>
      {slides.map((slide, index) => (
        <ChainFrame
          key={slide.key}
          enter={transitions[index - 1]}
          exit={transitions[index]}
          layer={layers[index]}
        >
          {slide}
        </ChainFrame>
      ))}
    </div>
  );
}

/**
 * One slide and its stretch of scroll. The slide is pinned for one screen before it would scroll
 * in when its incoming transition pins it, and for one screen after it would scroll out when its
 * outgoing transition does; frames overlap by the screens two neighbours share.
 *
 * Two nested sticky boxes do the pinning: `.pin` keeps the slide's top at the top of the screen
 * while it waits to come in, `.hold` keeps its bottom at the bottom of the screen while it leaves
 * (the same thing for a one-screen slide). The marker covers the scroll range where the slide is
 * fully in place: it is the snap target (a pinned slide matches every scroll position) and the
 * reference for both progresses.
 */
function ChainFrame({ enter, exit, layer, children }) {
  const marker = useRef(null);
  const pin = useRef(null);
  const { scrollYProgress: enterProgress } = useScroll({
    target: marker,
    offset: ['start end', 'start start'],
  });
  const { scrollYProgress: exitProgress } = useScroll({
    target: marker,
    offset: ['end end', 'end start'],
  });

  // Until its transition is under way, a slide pinned in advance is parked below the screen:
  // hidden, and its whileInView entrance animations wait until it actually shows.
  const pre = enter?.pinsIncoming ? 1 : 0;
  const post = exit?.pinsOutgoing ? 1 : 0;
  const parking = useTransform(enterProgress, (p) => (p >= SHOWS_FROM ? 'none' : '0 100vh'));
  // Pinned slides sit in place even where they don't show, so they only take the pointer while
  // they are the one on screen (or else they would catch clicks meant for their neighbour, e.g.
  // when scrolling stops a hair away from a snap point):
  // - a slide revealed in place, from halfway in;
  // - a slide pinned on its way out, until it has left (or from the transition's `releasesAt`).
  // Not `visibility: hidden`: they must stay reachable by keyboard.
  const releasesAt = exit?.releasesAt ?? 1;
  const pointerEvents = useTransform([enterProgress, exitProgress], ([entered, exited]) =>
    (pre && entered < TAKES_POINTER_AT) || exited >= releasesAt ? 'none' : 'auto',
  );

  // `.hold` needs the slide's height to stick at the right place.
  const [slideHeight, setSlideHeight] = useState(null);
  useEffect(() => {
    if (!post) return undefined;
    const observer = new ResizeObserver(([entry]) =>
      setSlideHeight(entry.borderBoxSize[0].blockSize),
    );
    observer.observe(pin.current);
    return () => observer.disconnect();
  }, [post]);

  const progress = useMemo(
    () => ({ enter: enter && enterProgress, exit: exit && exitProgress }),
    [enter, exit, enterProgress, exitProgress],
  );

  // Keyboard focus moving into a slide that is not in place (still to come, or already gone):
  // scroll to it, since the browser cannot bring a pinned slide into view by itself.
  const handleFocus = () => {
    if (enterProgress.get() < 1 || exitProgress.get() >= 1) {
      marker.current.scrollIntoView({ block: 'start' });
    }
  };

  const Enter = enter?.Enter ?? Passthrough;
  const Exit = exit?.Exit ?? Passthrough;

  return (
    <div
      className={styles.frame}
      style={{
        '--pre': pre,
        '--post': post,
        '--overlap': enter ? pre + (enter.pinsOutgoing ? 1 : 0) : 0,
        '--slide-height': slideHeight ? `${slideHeight}px` : undefined,
        zIndex: layer,
      }}
      onFocus={handleFocus}
    >
      <div ref={marker} className={styles.marker} aria-hidden="true" data-page-stop />

      <div className={styles.hold}>
        <motion.div
          ref={pin}
          className={styles.pin}
          style={{
            translate: pre ? parking : undefined,
            pointerEvents,
          }}
        >
          <Enter progress={enterProgress} {...enter?.props}>
            <Exit progress={exitProgress} {...exit?.props}>
              <SlideTransitionContext.Provider value={progress}>
                {children}
              </SlideTransitionContext.Provider>
            </Exit>
          </Enter>
        </motion.div>
        <div className={styles.waiting} />
      </div>

      <div className={styles.leaving} />
    </div>
  );
}
