import { motion } from 'motion/react';
import { useState } from 'react';
import TriangleCluster from '@/components/decorations/TriangleCluster';
import Lightbox from '@/components/Lightbox/Lightbox';
import PreviewButton from '@/components/Lightbox/PreviewButton';
import { useSlideParallax } from '@/components/SlideChain/slideTransition';
import { useCascade } from '@/components/SlideChain/transitions/useCascade';
import { Slide, Stage } from '@/components/Slide/Slide';
import { hseCertificates, otherCertificates } from '@/data/certificates';
import { reveal } from '@/lib/motion';
import styles from './Certificates.module.scss';

function Certificate({ certificate, index, onPreview }) {
  // Between the two certificate slides: after the title, one card after another.
  const cascade = useCascade(index + 1);

  return (
    <motion.li className={styles.item} {...reveal({ y: 24, delay: 0.15 + index * 0.08 })}>
      <motion.div className={styles.cascade} style={cascade}>
        <PreviewButton
          src={certificate.src}
          full={certificate.full}
          alt={certificate.alt}
          onClick={onPreview}
        />
      </motion.div>
    </motion.li>
  );
}

/**
 * The title, whose first word ("Sertifikat") the two certificate slides share: between them it
 * stays put while the rest of the title changes.
 */
function Heading({ title }) {
  const [shared, ...rest] = title.split(' ');
  const cascade = useCascade(0);

  return (
    <motion.h2 className={styles.heading} {...reveal()}>
      {shared}{' '}
      <motion.span className={styles.cascade} style={cascade}>
        {rest.join(' ')}
      </motion.span>
    </motion.h2>
  );
}

/**
 * A slide of clickable certificates under a title (pages 9 and 10).
 * `layout` is the class that places the certificates on the design canvas.
 */
function CertificateSlide({ id, title, certificates, layout }) {
  const [previewIndex, setPreviewIndex] = useState(-1);
  // The cards move as one layer (one style update per frame) against the still title.
  const listDrift = useSlideParallax({ enter: [0, 130], exit: [0, -80] });

  return (
    <Slide id={id} label={title} portraitFlow>
      <TriangleCluster corner="top-right" />

      <Stage>
        <Heading title={title} />

        <motion.ul className={layout} style={{ translate: listDrift }}>
          {certificates.map((certificate, index) => (
            <Certificate
              key={certificate.src}
              certificate={certificate}
              index={index}
              onPreview={() => setPreviewIndex(index)}
            />
          ))}
        </motion.ul>
      </Stage>

      <Lightbox images={certificates} index={previewIndex} onClose={() => setPreviewIndex(-1)} />
    </Slide>
  );
}

export function HseCertificates() {
  return (
    <CertificateSlide
      id="hse-certificates"
      title="Sertifikat (AK3U, HSE)"
      certificates={hseCertificates}
      layout={styles.hseList}
    />
  );
}

export function OtherCertificates() {
  return (
    <CertificateSlide
      id="other-certificates"
      title="Sertifikat Lainnya"
      certificates={otherCertificates}
      layout={styles.otherList}
    />
  );
}
