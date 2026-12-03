import { motion, useTransform } from 'motion/react';
import { ArrivingContext, LeavingContext } from './useCascade';
import styles from './Cascade.module.scss';

/**
 * Outgoing slide: stays pinned over the next one, its background turned see-through while its
 * layers leave one by one (see `useCascade`) and the next slide's layers arrive underneath.
 * Made for neighbours that share their background and ornaments: those never move.
 */
export function CascadeExit({ progress, children }) {
  const seeThrough = (p) => p > 0 && p < 1;
  const background = useTransform(progress, (p) =>
    seeThrough(p) ? 'transparent' : 'var(--color-bg)',
  );
  const grain = useTransform(progress, (p) => (seeThrough(p) ? 'none' : 'var(--paper-grain)'));
  // Done: hidden, so it doesn't show over the next slide as it scrolls away.
  const opacity = useTransform(progress, (p) => (p >= 1 ? 0 : 1));

  return (
    <LeavingContext.Provider value={progress}>
      <motion.div
        className={styles.leaving}
        style={{ '--cascade-bg': background, '--cascade-grain': grain, opacity }}
      >
        {children}
      </motion.div>
    </LeavingContext.Provider>
  );
}

/** Incoming slide: waits in place underneath while its layers arrive (see `useCascade`). */
export function CascadeEnter({ progress, children }) {
  return <ArrivingContext.Provider value={progress}>{children}</ArrivingContext.Provider>;
}
