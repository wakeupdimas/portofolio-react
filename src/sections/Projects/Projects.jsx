import { motion } from 'motion/react';
import { useState } from 'react';
import Lightbox from '@/components/Lightbox/Lightbox';
import PreviewButton from '@/components/Lightbox/PreviewButton';
import { useSlideParallax } from '@/components/SlideChain/slideTransition';
import { Slide, Stage } from '@/components/Slide/Slide';
import { projectImages, projects } from '@/data/projects';
import { reveal } from '@/lib/motion';
import styles from './Projects.module.scss';

export default function Projects() {
  const [previewIndex, setPreviewIndex] = useState(-1);
  // Coming in, the projects rise faster than the title; leaving, the title pulls away first.
  const headingDrift = useSlideParallax({ enter: [0, 60], exit: [0, -110] });
  const listDrift = useSlideParallax({ enter: [0, 170], exit: [0, -40] });

  return (
    <Slide id="projects" label="Project" portraitFlow>
      <Stage>
        <motion.h2 className={styles.heading} style={{ translate: headingDrift }} {...reveal()}>
          Project
        </motion.h2>

        <motion.ul className={styles.list} style={{ translate: listDrift }}>
          {projects.map(({ title, images }, index) => (
            <motion.li
              key={title}
              className={styles.project}
              {...reveal({ y: 24, delay: 0.15 + index * 0.15 })}
            >
              <figure>
                <ul className={styles.images}>
                  {images.map((image) => (
                    <li key={image.src} className={styles.image}>
                      <PreviewButton
                        src={image.src}
                        full={image.full}
                        alt={image.alt}
                        onClick={() => setPreviewIndex(projectImages.indexOf(image))}
                      />
                    </li>
                  ))}
                </ul>
                <figcaption className={styles.caption}>{title}</figcaption>
              </figure>
            </motion.li>
          ))}
        </motion.ul>
      </Stage>

      <Lightbox images={projectImages} index={previewIndex} onClose={() => setPreviewIndex(-1)} />
    </Slide>
  );
}
