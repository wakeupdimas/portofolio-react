import { motion, useInView, useReducedMotion, useTransform } from 'motion/react';
import { Fragment, useRef } from 'react';
import { usePageJump } from '@/components/Curtain/pageJump';
import { useSlideEnter } from '@/components/SlideChain/slideTransition';
import { usePointer } from '@/components/SlideChain/transitions/usePointer';
import { Slide, Stage } from '@/components/Slide/Slide';
import DiamondRow from '@/components/decorations/DiamondRow';
import { cx } from '@/lib/cx';
import { reveal } from '@/lib/motion';
import styles from './Closing.module.scss';

const WORDS = ['Thank', 'You'];

/**
 * `translate` for a layer of the closing scene: it follows the pointer by up to `depth` design
 * px either way (layers with different depths move apart, which reads as depth), and starts
 * `enter` design px [x, y] away from its place before the slide has come in.
 */
function useDepth(depth, [enterX, enterY] = [0, 0]) {
  const reduceMotion = useReducedMotion();
  const pointer = usePointer();
  const entered = useSlideEnter();

  return useTransform([pointer.x, pointer.y, entered], ([x, y, e]) => {
    const follow = reduceMotion ? 0 : depth;
    const dx = (x / window.innerWidth - 0.5) * 2 * follow + (1 - e) * enterX;
    const dy = (y / window.innerHeight - 0.5) * 2 * follow + (1 - e) * enterY;
    return `calc(${dx} * var(--u)) calc(${dy} * var(--u))`;
  });
}

/** The title split into letters (for the wave), numbered across both words. */
function TitleLetters() {
  let count = 0;
  return WORDS.map((word, wordIndex) => (
    <Fragment key={word}>
      {wordIndex > 0 && ' '}
      <span className={styles.word}>
        {[...word].map((letter, index) => (
          // Index keys: the letters are fixed.
          <span key={index} className={styles.letter} style={{ '--i': count++ }}>
            {letter}
          </span>
        ))}
      </span>
    </Fragment>
  ));
}

/**
 * Closing slide. It never stands still while on screen: the letters of the title ride a slow
 * wave, the diamonds tumble one after another while their rows float, and every layer drifts
 * with the pointer at its own depth. A button across from the bottom diamonds goes back to the
 * first page.
 */
export default function Closing() {
  const title = useRef(null);
  // The looping animations only run while the slide is on screen.
  const playing = useInView(title);
  const topDepth = useDepth(26, [150, 0]);
  const titleDepth = useDepth(-12, [0, 90]);
  const bottomDepth = useDepth(38, [-150, 0]);
  const jump = usePageJump();

  return (
    <Slide id="thank-you" label="Penutup">
      <Stage className={cx(styles.scene, playing && styles.playing)}>
        <motion.div className={styles.diamondsTop} {...reveal({ x: 60, y: 0 })}>
          <motion.div className={styles.float} style={{ translate: topDepth }}>
            <DiamondRow />
          </motion.div>
        </motion.div>

        <motion.h2
          ref={title}
          className={styles.title}
          {...reveal({ y: 60, delay: 0.15, duration: 1.1 })}
        >
          <span className={styles.srOnly}>{WORDS.join(' ')}</span>
          <motion.span
            className={styles.depth}
            style={{ translate: titleDepth }}
            aria-hidden="true"
          >
            <TitleLetters />
          </motion.span>
        </motion.h2>

        <motion.div className={styles.diamondsBottom} {...reveal({ x: -60, y: 0 })}>
          <motion.div className={styles.float} style={{ translate: bottomDepth }}>
            <DiamondRow />
          </motion.div>
        </motion.div>

        {/* Across from the bottom diamonds: back to the first page, behind the curtain. */}
        <div className={styles.backRow}>
          <motion.button
            type="button"
            className={styles.back}
            onClick={() => jump(0, { focus: true })}
            {...reveal({ x: 40, y: 0, delay: 0.35 })}
          >
            <span className={styles.backIcon} aria-hidden="true">
              <span className={styles.rise} />
            </span>
            <span className={styles.backText}>Kembali ke awal</span>
          </motion.button>
        </div>
      </Stage>
    </Slide>
  );
}
