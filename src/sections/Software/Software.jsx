import { motion } from 'motion/react';
import DotGrid from '@/components/decorations/DotGrid';
import { useSlideParallax } from '@/components/SlideChain/slideTransition';
import { Slide, Stage } from '@/components/Slide/Slide';
import { software } from '@/data/software';
import { reveal } from '@/lib/motion';
import styles from './Software.module.scss';

export default function Software() {
  // Three layers (moved as groups: one style update each per frame). Coming in, the bars slide
  // in from the left as the logos rise; leaving, the title and bars rise while the logos sink,
  // so the slide parts.
  const headingDrift = useSlideParallax({ enter: [0, 70], exit: [0, -150] });
  const barsDrift = useSlideParallax({ enter: [-110, 0], exit: [0, -80] });
  const logosDrift = useSlideParallax({ enter: [0, 140], exit: [0, 130] });

  return (
    <Slide id="software" label="Software" portraitFlow>
      <DotGrid cols={4} rows={4} dot={22.08} pitch={44.15} className={styles.cornerDots} />

      <Stage>
        <motion.h2 className={styles.heading} style={{ translate: headingDrift }} {...reveal()}>
          Software
        </motion.h2>

        {/* The list numbers itself for screen readers; the big digits are decoration. */}
        <motion.ol className={styles.bars} style={{ translate: barsDrift }}>
          {software.map(({ name }, index) => (
            <motion.li
              key={name}
              className={styles.bar}
              {...reveal({ x: -40, y: 0, delay: 0.15 + index * 0.08 })}
            >
              <span className={styles.number} aria-hidden="true">
                {index + 1}
              </span>
              <span className={styles.name}>{name}</span>
            </motion.li>
          ))}
        </motion.ol>

        {/* The logos repeat the names above, so screen readers skip them. */}
        <motion.ul className={styles.logos} style={{ translate: logosDrift }} aria-hidden="true">
          {software.map(({ name, logo }, index) => (
            <motion.li
              key={name}
              className={styles.logo}
              {...reveal({ y: 24, delay: 0.5 + index * 0.06 })}
            >
              <img src={logo} alt="" loading="lazy" decoding="async" />
            </motion.li>
          ))}
        </motion.ul>
      </Stage>
    </Slide>
  );
}
