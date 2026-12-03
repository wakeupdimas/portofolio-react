/**
 * The pages of the site (one per `<Slide>`), measured from the page as it is laid out:
 *
 *   section  the slide's <section>
 *   label    its name (the slide's `label`)
 *   top      scroll position where it is in place (its snap point)
 *   settled  last scroll position where it is still in place (later than `top` only for slides
 *            taller than the screen, which scroll on their own before the next transition)
 *
 * With scroll transitions, a slide is in place over its SlideChain marker; without them (reduced
 * motion), over its own box.
 */
export function measurePages() {
  const sections = [...document.querySelectorAll('[data-page]')];
  const markers = [...document.querySelectorAll('[data-page-stop]')];
  const screen = document.documentElement.clientHeight;

  return sections.map((section, index) => {
    const box = (markers[index] ?? section).getBoundingClientRect();
    const top = box.top + window.scrollY;
    return {
      section,
      label: section.getAttribute('aria-label') ?? '',
      top,
      settled: top + Math.max(0, box.height - screen),
    };
  });
}

/**
 * Where scroll position `y` is in the run of pages: i while page i is in place, and between i
 * and i + 1 during the transition from one to the other (2.5 is halfway from page 3 to page 4).
 */
export function pagePosition(y, pages) {
  if (!pages.length || y <= pages[0].top) return 0;
  for (let index = 0; index < pages.length - 1; index += 1) {
    const { settled } = pages[index];
    const next = pages[index + 1].top;
    if (y <= settled) return index;
    if (y < next) return index + (y - settled) / (next - settled);
  }
  return pages.length - 1;
}
