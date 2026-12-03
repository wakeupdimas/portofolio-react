import { motion } from 'motion/react';
import { useState } from 'react';
import Lightbox from '@/components/Lightbox/Lightbox';
import PreviewButton from '@/components/Lightbox/PreviewButton';
import { useSlideParallax } from '@/components/SlideChain/slideTransition';
import { Slide, Stage } from '@/components/Slide/Slide';
import { academic, academicCertificates } from '@/data/academic';
import { reveal } from '@/lib/motion';
import styles from './Academic.module.scss';

export default function Academic() {
  const [previewIndex, setPreviewIndex] = useState(-1);
  // Leaving, the title pulls away first and the certificates linger.
  const headingDrift = useSlideParallax({ exit: [0, -120] });
  const detailsDrift = useSlideParallax({ exit: [0, -60] });

  return (
    <Slide id="academic" label="Pengalaman Akademik" portraitFlow>
      <Stage>
        <motion.h2 className={styles.heading} style={{ translate: headingDrift }} {...reveal()}>
          Pengalaman Akademik
        </motion.h2>

        <motion.div
          className={styles.details}
          style={{ translate: detailsDrift }}
          {...reveal({ delay: 0.15 })}
        >
          <h3 className={styles.role}>{academic.role}</h3>
          <p id="academic-courses" className={styles.coursesLabel}>
            Mata Kuliah :
          </p>
          <ol className={styles.courses} aria-labelledby="academic-courses">
            {academic.courses.map((course) => (
              <li key={course}>{course}</li>
            ))}
          </ol>
        </motion.div>

        <ul className={styles.gallery}>
          {academicCertificates.map(({ src, full, alt }, index) => (
            <motion.li
              key={src}
              className={styles.certificate}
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
        images={academicCertificates}
        index={previewIndex}
        onClose={() => setPreviewIndex(-1)}
      />
    </Slide>
  );
}
