import { motion } from 'motion/react';
import { useSlideParallax } from '@/components/SlideChain/slideTransition';
import { Slide, Stage } from '@/components/Slide/Slide';
import TriangleCluster from '@/components/decorations/TriangleCluster';
import photo from '@/assets/images/end_page.webp';
import { profile, toTelHref } from '@/data/profile';
import { cx } from '@/lib/cx';
import { reveal } from '@/lib/motion';
import styles from './Contact.module.scss';

const CONTACTS = [
  { label: 'Email', value: profile.email, href: `mailto:${profile.email}` },
  {
    label: 'Linkedin',
    value: profile.linkedin.label,
    href: profile.linkedin.url,
    external: true,
    // The design sets this row smaller, so the long URL fits the card.
    compact: true,
  },
  { label: 'Phone', value: profile.phone, href: toTelHref(profile.phone) },
];

function ContactValue({ value, href, external }) {
  if (!value) return null;
  if (!href) return value;

  return (
    <a href={href} {...(external && { target: '_blank', rel: 'noopener noreferrer' })}>
      {value}
    </a>
  );
}

export default function Contact() {
  // Coming in, the photo slides in from the left as the text rises; leaving, the title lifts
  // away first and the photo sinks.
  const photoDrift = useSlideParallax({ enter: [-90, 0], exit: [0, 50] });
  const headingDrift = useSlideParallax({ enter: [0, 60], exit: [0, -110] });
  const cardDrift = useSlideParallax({ enter: [0, 150], exit: [0, -50] });

  return (
    <Slide id="contact" label="Kontak">
      <TriangleCluster corner="top-right" />

      <motion.img
        className={styles.photo}
        src={photo}
        width={367}
        height={1066}
        alt=""
        loading="lazy"
        decoding="async"
        style={{ translate: photoDrift }}
        {...reveal({ x: -60, y: 0, duration: 1.1 })}
      />

      <Stage>
        <motion.h2
          className={styles.heading}
          style={{ translate: headingDrift }}
          {...reveal({ delay: 0.1 })}
        >
          Let’s work
          <br />
          together
        </motion.h2>

        <motion.dl
          className={styles.card}
          style={{ translate: cardDrift }}
          {...reveal({ delay: 0.3 })}
        >
          {CONTACTS.map(({ label, compact, ...contact }) => (
            <div key={label} className={cx(styles.row, compact && styles.compact)}>
              <dt className={styles.label}>{label}:</dt>
              <dd>
                <ContactValue {...contact} />
              </dd>
            </div>
          ))}
        </motion.dl>
      </Stage>
    </Slide>
  );
}
