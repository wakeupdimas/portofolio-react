import { motion, useTransform } from 'motion/react';
import { Slide, Stage } from '@/components/Slide/Slide';
import DotGrid from '@/components/decorations/DotGrid';
import { useDrift, useSlideEnter } from '@/components/SlideChain/slideTransition';
import photo from '@/assets/images/aboutme.webp';
import { profile } from '@/data/profile';
import { reveal } from '@/lib/motion';
import styles from './About.module.scss';

export default function About() {
  // Enter parallax: while this slide moves in over the previous one, the text and the photo
  // start lower and catch up, so they rise faster than the slide itself.
  const pending = useTransform(useSlideEnter(), (entered) => 1 - entered);
  const contentDrift = useDrift(pending, [0, 90]);
  const photoDrift = useDrift(pending, [0, 180]);

  return (
    <Slide id="about" label="Tentang Saya">
      <DotGrid cols={5} rows={4} className={styles.cornerDots} />

      <Stage>
        <motion.div className={styles.content} style={{ translate: contentDrift }}>
          <motion.h2 className={styles.heading} {...reveal()}>
            Tentang Saya
          </motion.h2>

          {profile.about.map((paragraph, index) => (
            <motion.p
              key={paragraph}
              className={styles.paragraph}
              {...reveal({ delay: 0.15 + index * 0.1 })}
            >
              {paragraph}
            </motion.p>
          ))}

          <motion.dl className={styles.education} {...reveal({ delay: 0.25 })}>
            {profile.education.map(({ label, value }) => (
              <div key={label}>
                <dt>{label} :</dt> <dd>{value}</dd>
              </div>
            ))}
          </motion.dl>

          <motion.div {...reveal({ delay: 0.4 })}>
            <DotGrid cols={17} rows={6} className={styles.dots} />
          </motion.div>
        </motion.div>

        <DotGrid cols={6} rows={5} className={styles.dotsCompact} />
      </Stage>

      <motion.img
        className={styles.photo}
        src={photo}
        width={386}
        height={835}
        alt=""
        loading="lazy"
        decoding="async"
        style={{ translate: photoDrift }}
        {...reveal({ x: 60, y: 0, delay: 0.2, duration: 1.1 })}
      />
    </Slide>
  );
}
