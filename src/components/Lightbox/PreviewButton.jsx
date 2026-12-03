import { cx } from '@/lib/cx';
import styles from './PreviewButton.module.scss';

/** Direction of the glare across the image (CSS gradient angle). */
const GLARE_ANGLE = (115 * Math.PI) / 180;

/** Starts loading the large image before the click, so the preview opens on it. */
function preload(src) {
  if (src) new Image().src = src;
}

/**
 * A thumbnail that opens the image preview when clicked. Fills its parent box.
 * `full`: the large image the preview shows (fetched ahead as the pointer comes near).
 *
 * Under the mouse, a soft glare crosses the image with the pointer, like light on a laminated
 * print. The Lightbox finds the thumbnail by its `src` to grow the preview out of it.
 */
export default function PreviewButton({ src, full, alt, onClick, className }) {
  // Where the pointer falls along the glare's gradient line, from 0% to 100%.
  const handlePointerMove = (event) => {
    if (event.pointerType === 'touch') return;
    const box = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - box.left - box.width / 2;
    const dy = event.clientY - box.top - box.height / 2;
    const sin = Math.sin(GLARE_ANGLE);
    const cos = Math.cos(GLARE_ANGLE);
    const length = Math.abs(box.width * sin) + Math.abs(box.height * cos);
    const along = (dx * sin - dy * cos) / length + 0.5;
    event.currentTarget.style.setProperty('--glare', `${(along * 100).toFixed(1)}%`);
  };

  return (
    <button
      type="button"
      className={cx(styles.button, className)}
      onClick={onClick}
      onPointerEnter={() => preload(full)}
      onPointerDown={() => preload(full)}
      onFocus={() => preload(full)}
      onPointerMove={handlePointerMove}
      aria-haspopup="dialog"
      aria-label={`Lihat lebih besar: ${alt}`}
      data-cursor="view"
      data-preview-src={src}
    >
      <img src={src} alt="" loading="lazy" decoding="async" />
      <span className={styles.glare} aria-hidden="true" />
    </button>
  );
}
