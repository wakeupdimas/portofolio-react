import { motion } from 'motion/react';
import styles from './Shade.module.scss';

/** Ink layer over a slide that darkens it with `opacity` (a motion value). */
export default function Shade({ opacity }) {
  return <motion.div className={styles.shade} style={{ opacity }} aria-hidden="true" />;
}
