import { animate, clamp, mix, useReducedMotion } from 'motion/react';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import YetAnotherLightbox from 'yet-another-react-lightbox';
import Captions from 'yet-another-react-lightbox/plugins/captions';
import Counter from 'yet-another-react-lightbox/plugins/counter';
import Zoom from 'yet-another-react-lightbox/plugins/zoom';
import 'yet-another-react-lightbox/styles.css';
import 'yet-another-react-lightbox/plugins/captions.css';
import 'yet-another-react-lightbox/plugins/counter.css';
import { cx } from '@/lib/cx';
import styles from './Lightbox.module.scss';

const PLUGINS = [Captions, Counter, Zoom];

const LABELS = {
  Lightbox: 'Pratinjau gambar',
  Carousel: 'Galeri',
  Slide: 'Gambar',
  Previous: 'Sebelumnya',
  Next: 'Berikutnya',
  Close: 'Tutup',
  'Zoom in': 'Perbesar',
  'Zoom out': 'Perkecil',
  '{index} of {total}': '{index} dari {total}',
};

/** Flights between thumbnail and preview: seconds and easing, opening and closing. */
const OPEN = { duration: 0.6, ease: [0.22, 1, 0.36, 1] };
const CLOSE = { duration: 0.5, ease: [0.65, 0, 0.35, 1] };
/** Longest wait for the preview image to load before flying anyway (ms). */
const LOAD_WAIT = 700;

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

function boxOf(element) {
  const { left, top, width, height } = element.getBoundingClientRect();
  return { left, top, width, height };
}

const sameBox = (a, b) =>
  ['left', 'top', 'width', 'height'].every((key) => Math.abs(a[key] - b[key]) < 0.5);

/** The thumbnail on screen showing image `src` (see PreviewButton). */
function findThumbnail(src) {
  return [...document.querySelectorAll('[data-preview-src]')].find((element) => {
    if (element.dataset.previewSrc !== src) return false;
    const box = element.getBoundingClientRect();
    return (
      box.width > 0 &&
      box.bottom > 0 &&
      box.top < window.innerHeight &&
      box.right > 0 &&
      box.left < window.innerWidth
    );
  });
}

/** Box of the image the preview shows, once it has loaded and settled. */
function previewBox() {
  const image = document.querySelector('.yarl__slide_current .yarl__slide_image');
  if (!image?.complete || !image.naturalWidth) return null;
  if (image.classList.contains('yarl__slide_image_loading')) return null;
  return boxOf(image);
}

async function settledPreviewBox() {
  const start = performance.now();
  let last = null;
  while (performance.now() - start < LOAD_WAIT) {
    await nextFrame();
    const box = previewBox();
    if (box && last && sameBox(box, last)) return box;
    last = box;
  }
  return last;
}

/**
 * The image travelling between its thumbnail and the preview, over both: a box moving between
 * the two places, the thumbnail (cropped as on the page) fading into the whole image on the way
 * out of it, and back on the way in. Hides the thumbnail meanwhile; calls `onDone` on landing.
 */
function Flight({ flight, onDone }) {
  const box = useRef(null);
  const thumb = useRef(null);
  const full = useRef(null);
  const done = useRef(onDone);

  // A layout effect, so that if the flight is cut short (the preview closed while the image is
  // still flying in), it stops at once, before its elements go: no frame runs in between.
  useLayoutEffect(() => {
    const thumbnail = findThumbnail(flight.image.src);
    const slotImage = thumbnail?.querySelector('img');
    if (!slotImage) {
      done.current();
      return undefined;
    }

    let cancelled = false;
    let animation;
    const restore = () => {
      slotImage.style.visibility = '';
    };
    slotImage.style.visibility = 'hidden';
    thumb.current.src = slotImage.currentSrc || slotImage.src;

    const slot = boxOf(thumbnail);
    // The thumbnail is drawn a little larger while hovered.
    const zoom = slotImage.getBoundingClientRect().width / slot.width;
    const show = (from, to, t) => {
      if (cancelled || !box.current) return;
      const { style } = box.current;
      style.left = `${mix(from.left, to.left, t)}px`;
      style.top = `${mix(from.top, to.top, t)}px`;
      style.width = `${mix(from.width, to.width, t)}px`;
      style.height = `${mix(from.height, to.height, t)}px`;
      style.visibility = 'visible';
      thumb.current.style.scale = flight.opening ? mix(zoom, 1, t) : 1;
      full.current.style.opacity = flight.opening
        ? clamp(0, 1, (t - 0.05) / 0.5)
        : clamp(0, 1, 1 - (t - 0.35) / 0.5);
    };

    (async () => {
      // Opening: lift the thumbnail out of its slot right away, fly once the preview is ready.
      if (flight.opening) show(slot, slot, 0);
      const preview = flight.opening ? await settledPreviewBox() : flight.from;
      if (cancelled) return;
      if (!preview) {
        restore();
        done.current();
        return;
      }

      const [from, to] = flight.opening ? [slot, preview] : [preview, slot];
      show(from, to, 0);
      animation = animate(0, 1, {
        ...(flight.opening ? OPEN : CLOSE),
        onUpdate: (t) => show(from, to, t),
      });
      await animation;
      if (cancelled) return;
      restore();
      done.current();
    })();

    return () => {
      cancelled = true;
      animation?.stop();
      restore();
    };
  }, [flight]);

  return createPortal(
    <div ref={box} className={styles.flight} aria-hidden="true">
      <img ref={thumb} alt="" />
      <img ref={full} src={flight.image.full} alt="" decoding="sync" />
    </div>,
    document.body,
  );
}

/**
 * Full-screen preview for a group of images, with zoom, swipe and keyboard navigation.
 * The preview grows out of the clicked thumbnail, and shrinks back into the thumbnail of the
 * image it shows when closed.
 *
 * @param images  [{ src, full, alt }] — `src` is the thumbnail on the page, `full` the large
 *                image shown in the preview.
 * @param index   Index of the image to show, or -1 when closed.
 * @param onClose Called when the preview is dismissed.
 */
export default function Lightbox({ images, index, onClose }) {
  const reduceMotion = useReducedMotion();
  const open = index >= 0;
  const [flight, setFlight] = useState(null);
  const viewing = useRef(index);

  // Opening: start the flight in the same render, so the preview's own image never shows first.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open && !reduceMotion) setFlight({ opening: true, image: images[index] });
  }

  const slides = useMemo(
    () => images.map(({ full, alt }) => ({ src: full, alt, description: alt })),
    [images],
  );

  const on = {
    view: ({ index: shown }) => {
      viewing.current = shown;
    },
    // Closing: fly from where the preview's image is now.
    exiting: () => {
      const from = previewBox();
      if (!reduceMotion && from) {
        setFlight({ opening: false, from, image: images[viewing.current] });
      }
    },
  };

  return (
    <>
      <YetAnotherLightbox
        className={cx(styles.lightbox, flight && styles.flying)}
        open={open}
        index={Math.max(index, 0)}
        close={onClose}
        slides={slides}
        plugins={PLUGINS}
        labels={LABELS}
        on={on}
        controller={{ closeOnBackdropClick: true }}
        captions={{ descriptionTextAlign: 'center' }}
        zoom={{ maxZoomPixelRatio: 2 }}
      />
      {flight && (
        <Flight
          key={flight.opening ? 'opening' : 'closing'}
          flight={flight}
          onDone={() => setFlight(null)}
        />
      )}
    </>
  );
}
