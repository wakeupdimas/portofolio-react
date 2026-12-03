import { motion } from 'motion/react';
import { useState } from 'react';
import Lightbox from '@/components/Lightbox/Lightbox';
import PreviewButton from '@/components/Lightbox/PreviewButton';
import { useSlideParallax } from '@/components/SlideChain/slideTransition';
import { Slide, Stage } from '@/components/Slide/Slide';
import { organizationPhotos, organizations } from '@/data/organizations';
import { reveal } from '@/lib/motion';
import styles from './Organizations.module.scss';

export default function Organizations() {
  const [previewIndex, setPreviewIndex] = useState(-1);
  // Coming in, the title settles from above and the photos from below, at different speeds;
  // leaving to the left, the title pulls ahead of the photos.
  const headingDrift = useSlideParallax({ enter: [0, -70], exit: [-180, 0] });
  const listDrift = useSlideParallax({ enter: [0, 150], exit: [-60, 0] });

  return (
    <Slide id="organizations" label="Organisasi" portraitFlow>
      <Stage>
        <motion.h2 className={styles.heading} style={{ translate: headingDrift }} {...reveal()}>
          Organisasi
        </motion.h2>

        <motion.ul className={styles.list} style={{ translate: listDrift }}>
          {organizations.map(({ lines, photo }, index) => (
            <motion.li
              key={photo.src}
              className={styles.item}
              {...reveal({ y: 24, delay: 0.15 + index * 0.12 })}
            >
              <figure className={styles.figure}>
                <PreviewButton
                  className={styles.photo}
                  src={photo.src}
                  full={photo.full}
                  alt={photo.alt}
                  onClick={() => setPreviewIndex(index)}
                />
                <figcaption className={styles.caption}>
                  {lines.map((line) => (
                    <span key={line} className={styles.line}>
                      {line}
                    </span>
                  ))}
                </figcaption>
              </figure>
            </motion.li>
          ))}
        </motion.ul>
      </Stage>

      <Lightbox
        images={organizationPhotos}
        index={previewIndex}
        onClose={() => setPreviewIndex(-1)}
      />
    </Slide>
  );
}
