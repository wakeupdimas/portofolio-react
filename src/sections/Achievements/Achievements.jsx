import { motion } from 'motion/react';
import { useState } from 'react';
import Lightbox from '@/components/Lightbox/Lightbox';
import PreviewButton from '@/components/Lightbox/PreviewButton';
import { useSlideParallax } from '@/components/SlideChain/slideTransition';
import { Slide, Stage } from '@/components/Slide/Slide';
import { achievementImages, achievements } from '@/data/achievements';
import { reveal } from '@/lib/motion';
import styles from './Achievements.module.scss';

/** Coming in from the right, each later item trails a little further behind (design px). */
const ITEM_LAG = 140;
/** Leaving, the items rise after the title, each later one a little less (design px). */
const ITEM_RISE = 70;
const ITEM_RISE_STEP = 30;

function Achievement({ title, image, index, onPreview }) {
  const drift = useSlideParallax({
    enter: [ITEM_LAG * (index + 1), 0],
    exit: [0, -ITEM_RISE + ITEM_RISE_STEP * index],
  });

  return (
    <motion.li
      className={styles.item}
      style={{ translate: drift }}
      {...reveal({ y: 24, delay: 0.15 + index * 0.12 })}
    >
      <figure className={styles.figure}>
        <PreviewButton
          className={styles.image}
          src={image.src}
          full={image.full}
          alt={image.alt}
          onClick={onPreview}
        />
        <figcaption className={styles.caption}>{title}</figcaption>
      </figure>
    </motion.li>
  );
}

export default function Achievements() {
  const [previewIndex, setPreviewIndex] = useState(-1);
  // Coming in, the title arrives ahead of the items (which trail one after another);
  // leaving, it rises ahead of them.
  const headingDrift = useSlideParallax({ enter: [-60, 0], exit: [0, -130] });

  return (
    <Slide id="achievements" label="Prestasi" portraitFlow>
      <Stage>
        <motion.h2 className={styles.heading} style={{ translate: headingDrift }} {...reveal()}>
          Prestasi
        </motion.h2>

        <ul className={styles.list}>
          {achievements.map(({ title, image }, index) => (
            <Achievement
              key={title}
              title={title}
              image={image}
              index={index}
              onPreview={() => setPreviewIndex(index)}
            />
          ))}
        </ul>
      </Stage>

      <Lightbox
        images={achievementImages}
        index={previewIndex}
        onClose={() => setPreviewIndex(-1)}
      />
    </Slide>
  );
}
