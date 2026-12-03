import { motion } from 'motion/react';
import { Slide, Stage } from '@/components/Slide/Slide';
import TriangleCluster from '@/components/decorations/TriangleCluster';
import photo from '@/assets/images/welcome.webp';
import { profile, toTelHref } from '@/data/profile';
import { reveal } from '@/lib/motion';
import styles from './Welcome.module.scss';
import { useExitParallax } from './useExitParallax';
import { useLetterWave } from './useLetterWave';

const TITLE = 'Portofolio';
const LETTERS = [...TITLE];

/** The title split into letters, so each one can rise on hover. */
function TitleLetters({ lifts }) {
  return LETTERS.map((letter, index) => (
    // Index keys: the letters are fixed, and some repeat.
    <motion.span key={index} className={styles.letter} style={{ y: lifts[index] }}>
      {letter}
    </motion.span>
  ));
}

export default function Welcome() {
  // Both title layers must move together to stay perfectly aligned:
  // they share the entrance animation and the per-letter hover lift.
  const titleMotion = reveal({ y: 60, duration: 1.1 });
  const { lifts, handlers } = useLetterWave(LETTERS.length);
  const parallax = useExitParallax();

  return (
    <Slide id="home" label="Welcome">
      <TriangleCluster corner="top-left" style={parallax.cornerLeft} />
      <TriangleCluster corner="top-right" style={parallax.cornerRight} />

      {/*
        Layering (bottom -> top): solid title, photo, outlined title.
        The outline only shows where the photo covers the solid letters.
      */}
      <Stage>
        <motion.h1 className={styles.title} style={parallax.title} {...titleMotion}>
          <span className={styles.srOnly}>{TITLE}</span>
          <span aria-hidden="true">
            <TitleLetters lifts={lifts} />
          </span>
        </motion.h1>
        <motion.span
          className={styles.titleOutline}
          style={parallax.title}
          aria-hidden="true"
          {...titleMotion}
        >
          <span className={styles.hoverArea} {...handlers}>
            <TitleLetters lifts={lifts} />
          </span>
        </motion.span>

        <motion.div className={styles.identity} style={parallax.info} {...reveal({ delay: 0.5 })}>
          <p className={styles.name}>{profile.name}</p>
          <p className={styles.degree}>
            {profile.major}
            <br />
            {profile.university}
          </p>
        </motion.div>

        <motion.address
          className={styles.contact}
          style={parallax.info}
          {...reveal({ delay: 0.6 })}
        >
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <a href={toTelHref(profile.phone)}>{profile.phone}</a>
        </motion.address>
      </Stage>

      <motion.img
        className={styles.photo}
        src={photo}
        width={444}
        height={1062}
        alt={profile.name}
        fetchPriority="high"
        style={parallax.photo}
        {...reveal({ y: 80, delay: 0.2, duration: 1.2 })}
      />
    </Slide>
  );
}
