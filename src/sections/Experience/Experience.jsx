import { motion } from 'motion/react';
import { useState } from 'react';
import Lightbox from '@/components/Lightbox/Lightbox';
import PreviewButton from '@/components/Lightbox/PreviewButton';
import { Slide, Stage } from '@/components/Slide/Slide';
import { experiencePhotos, experiences } from '@/data/experience';
import { reveal } from '@/lib/motion';
import styles from './Experience.module.scss';

export default function Experience() {
  const [previewIndex, setPreviewIndex] = useState(-1);

  return (
    <Slide id="experience" label="Pengalaman Kerja" portraitFlow>
      <Stage>
        <div className={styles.content}>
          <motion.h2 className={styles.heading} {...reveal()}>
            Pengalaman Kerja
          </motion.h2>

          <ol className={styles.list}>
            {experiences.map(({ role, organization, period, description }, index) => (
              <motion.li
                key={organization}
                className={styles.item}
                {...reveal({ delay: 0.15 + index * 0.15 })}
              >
                <h3 className={styles.title}>
                  {role} - {organization} ({period})
                </h3>
                <p className={styles.description}>{description}</p>
              </motion.li>
            ))}
          </ol>
        </div>

        <ul className={styles.gallery}>
          {experiencePhotos.map(({ src, full, alt }, index) => (
            <motion.li
              key={src}
              className={styles.photo}
              {...reveal({ y: 24, delay: 0.2 + index * 0.08 })}
            >
              <PreviewButton
                src={src}
                full={full}
                alt={alt}
                onClick={() => setPreviewIndex(index)}
              />
            </motion.li>
          ))}
        </ul>
      </Stage>

      <Lightbox
        images={experiencePhotos}
        index={previewIndex}
        onClose={() => setPreviewIndex(-1)}
      />
    </Slide>
  );
}
