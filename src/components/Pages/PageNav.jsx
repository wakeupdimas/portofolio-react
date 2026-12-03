import { useMotionValueEvent, useScroll } from 'motion/react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { usePageJump } from '@/components/Curtain/pageJump';
import { cx } from '@/lib/cx';
import { measurePages, pagePosition } from './pages';
import styles from './PageNav.module.scss';

/** Divisions of the scale between two pages (the ticks in between are the minor ones). */
const DIVISIONS = 5;
/** Tick lengths in px, away from the reading and the most they stretch near it. */
const MINOR = { rest: 4, swell: 5 };
const MAJOR = { rest: 8, swell: 6 };
/** Length ticks are drawn at in CSS (`$reach`), scaled down to their length. */
const REACH = 22;
/** How far from the reading ticks start to stretch, in pages. */
const LENS = 0.9;

const pad = (number) => String(number).padStart(2, '0');

/** The scale's ticks: `t` is where each stands in pages; `page` is set on a page's own tick. */
function ticksFor(count) {
  return Array.from({ length: Math.max(0, (count - 1) * DIVISIONS + 1) }, (_, index) => ({
    t: index / DIVISIONS,
    page: index % DIVISIONS === 0 ? index / DIVISIONS : -1,
  }));
}

/**
 * Moves the reading to `position` (in pages) and shapes the ticks around it: near the reading
 * they stretch out and darken; further away, those already passed are darker than those to come.
 * Written straight onto the elements, and only where something changed: worked out in CSS from
 * one custom property, this restyled every tick every frame (~11 ms a frame).
 */
function drawScale(scale, position) {
  const { reading, ticks, step, factor, drawn } = scale;
  if (reading) reading.style.translate = `0 ${Math.round(position * step)}px`;

  ticks.forEach((tick, index) => {
    const t = index / DIVISIONS;
    const near = Math.max(0, 1 - Math.abs(position - t) / LENS);
    const swell = near * near * (3 - 2 * near);
    const { rest, swell: stretch } = index % DIVISIONS === 0 ? MAJOR : MINOR;
    const passed = t <= position + 0.001 ? 1 : 0;
    const length = `${(((rest + stretch * swell) * factor) / REACH).toFixed(3)} 1`;
    const opacity = Math.max(0.32 + 0.3 * passed, 0.4 + 0.6 * swell).toFixed(2);

    const last = drawn[index] ?? {};
    if (last.length !== length) tick.style.scale = length;
    if (last.opacity !== opacity) tick.style.opacity = opacity;
    drawn[index] = { length, opacity };
  });
}

/** "Gulir" over a line that keeps dripping down, until the visitor first scrolls. */
function ScrollHint() {
  const { scrollY } = useScroll();
  const [gone, setGone] = useState(() => window.scrollY > 0);
  useMotionValueEvent(scrollY, 'change', (y) => {
    if (y > 0) setGone(true);
  });

  return (
    <div className={cx(styles.hint, gone && styles.gone)}>
      <span className={styles.hintText}>Gulir</span>
      <span className={styles.hintLine} />
    </div>
  );
}

/**
 * The run of pages along the right edge of the screen, drawn as the scale of a technical drawing:
 * a long tick per page, finer ones in between, and a reading line that slides down the scale as
 * the visitor scrolls, the page number written on it like a dimension. Ticks near the reading
 * stretch out towards it; the ones already passed are darker. Hovering a page's tick calls out
 * its name; clicking goes there. Portrait screens get the scale alone, smaller.
 *
 * Two layers in the same place: the marks, haloed so they read over dark moments too (the halo
 * would blur the names), and the buttons with their names.
 */
export default function PageNav() {
  const jump = usePageJump();
  const ruler = useRef(null);
  const reading = useRef(null);
  const pages = useRef([]);
  const scale = useRef({ reading: null, ticks: [], step: 0, factor: 1, drawn: [] });
  const [labels, setLabels] = useState([]);
  const [current, setCurrent] = useState(0);
  const [hovered, setHovered] = useState(-1);
  const { scrollY } = useScroll();

  const sync = () => {
    const position = pagePosition(window.scrollY, pages.current);
    drawScale(scale.current, position);
    setCurrent(Math.round(position));
  };
  useMotionValueEvent(scrollY, 'change', sync);

  useEffect(() => {
    // Slides change height as images and fonts load, and with the screen (and so does the scale:
    // its steps follow the screen's height).
    const measure = () => {
      pages.current = measurePages();
      setLabels(pages.current.map(({ label }) => label));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(document.querySelector('main'));
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  // Once measured, the scale as laid out: its ticks, the step between pages, and how much
  // shorter ticks are drawn on this screen (`--tick-scale`).
  useLayoutEffect(() => {
    if (!ruler.current) return;
    const { height } = ruler.current.getBoundingClientRect();
    const style = getComputedStyle(ruler.current);
    scale.current = {
      reading: reading.current,
      ticks: [...ruler.current.querySelectorAll('[data-tick]')],
      step: height / Math.max(1, labels.length - 1),
      factor: parseFloat(style.getPropertyValue('--tick-scale')) || 1,
      drawn: [],
    };
    sync();
  }, [labels]);

  const count = { '--count': labels.length };

  return (
    <>
      <div className={styles.marks} style={count} aria-hidden="true">
        {labels.length > 0 && (
          <div ref={ruler} className={styles.ruler}>
            {ticksFor(labels.length).map(({ t, page }) => (
              <span
                key={t}
                data-tick=""
                className={cx(
                  styles.tick,
                  page >= 0 && styles.major,
                  page >= 0 && page === hovered && styles.hovered,
                )}
                style={{ '--t': t }}
              />
            ))}

            <div ref={reading} className={cx(styles.reading, hovered === current && styles.quiet)}>
              <span className={styles.roll}>
                <span className={styles.numbers} style={{ '--current': current }}>
                  {labels.map((label, index) => (
                    <span key={label}>{pad(index + 1)}</span>
                  ))}
                </span>
              </span>
            </div>
          </div>
        )}

        <ScrollHint />
      </div>

      <nav className={styles.buttons} style={count} aria-label="Halaman">
        <ol>
          {labels.map((label, index) => (
            <li key={label}>
              <button
                type="button"
                className={styles.button}
                aria-current={current === index ? 'page' : undefined}
                onClick={() => jump(index)}
                onPointerEnter={() => setHovered(index)}
                onPointerLeave={() => setHovered(-1)}
                // Keyboard focus only: a clicked button keeps focus after the pointer has left.
                onFocus={(event) => event.target.matches(':focus-visible') && setHovered(index)}
                onBlur={() => setHovered(-1)}
              >
                <span className={styles.name}>
                  <span className={styles.nameNumber}>{pad(index + 1)}</span>
                  {label}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
