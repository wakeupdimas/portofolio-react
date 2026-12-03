/** Canvas px per font unit when scanning the outline. */
const SCAN_SCALE = 0.25;

/**
 * Outline of `word` set in an SVG font (`fontUrl`): glyph paths that scale to any size, unlike
 * SVG text, which browsers stop drawing correctly past about 10 000px.
 *
 * Everything is in font units with y pointing down and the baseline at y = 0:
 *   glyphs  [{ d, x }]: path data (y up, as in the font) and position along the baseline
 *   box     ink bounds of the whole word
 *   stems   straight vertical strokes (i, n, r…), each a rectangle of solid ink given by its
 *           centre and half sizes, found by scanning across the middle of the x-height
 */
export async function loadWordOutline(fontUrl, word) {
  const source = await (await fetch(fontUrl)).text();
  const font = new DOMParser().parseFromString(source, 'image/svg+xml');
  const glyphs = readGlyphs(font);
  const kerning = readKerning(font);

  const placed = [];
  let x = 0;
  [...word].forEach((char, index) => {
    const glyph = glyphs.get(char) ?? { d: '', advance: 0 };
    if (index > 0) x -= kerning.get(word[index - 1] + char) ?? 0;
    placed.push({ d: glyph.d, x });
    x += glyph.advance;
  });

  const face = font.querySelector('font-face');
  const scan = scanInk(placed, {
    width: x,
    ascent: Number(face.getAttribute('ascent')),
    descent: -Number(face.getAttribute('descent')),
    xGlyph: glyphs.get('x'),
  });
  return { glyphs: placed, ...scan };
}

function readGlyphs(font) {
  const fallbackAdvance = Number(font.querySelector('font').getAttribute('horiz-adv-x'));
  return new Map(
    [...font.querySelectorAll('glyph[unicode]')].map((glyph) => [
      glyph.getAttribute('unicode'),
      {
        d: glyph.getAttribute('d') ?? '',
        advance: Number(glyph.getAttribute('horiz-adv-x') ?? fallbackAdvance),
      },
    ]),
  );
}

/** Kerning pairs ("ab" → units to tighten), from <hkern> elements listing characters. */
function readKerning(font) {
  const pairs = new Map();
  for (const kern of font.querySelectorAll('hkern[u1][u2]')) {
    const amount = Number(kern.getAttribute('k'));
    for (const first of kern.getAttribute('u1').split(',')) {
      for (const second of kern.getAttribute('u2').split(',')) pairs.set(first + second, amount);
    }
  }
  return pairs;
}

/** Draws the glyphs on a canvas and reads the ink box and the stems from its pixels. */
function scanInk(glyphs, { width, ascent, descent, xGlyph }) {
  const pad = 4;
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const { canvas } = context;
  canvas.width = Math.ceil(width * SCAN_SCALE + 2 * pad);
  canvas.height = Math.ceil((ascent + descent) * SCAN_SCALE + 2 * pad);
  const origin = { x: pad, y: pad + ascent * SCAN_SCALE };
  const toUnits = (px, py) => ({
    x: (px - origin.x) / SCAN_SCALE,
    y: (py - origin.y) / SCAN_SCALE,
  });

  const draw = (paths) => {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    for (const { d, x } of paths) {
      context.setTransform(SCAN_SCALE, 0, 0, -SCAN_SCALE, origin.x + x * SCAN_SCALE, origin.y);
      context.fill(new Path2D(d));
    }
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
    return (px, py) => data[(py * canvas.width + px) * 4 + 3] > 127;
  };

  // x-height: top of the "x" glyph.
  const xInk = draw([{ d: xGlyph?.d ?? '', x: 0 }]);
  let xTop = Math.floor(origin.y);
  for (let py = 0; py < origin.y; py += 1) {
    if (rowHasInk(xInk, py, canvas.width)) {
      xTop = py;
      break;
    }
  }
  const xHeight = origin.y - xTop;

  const ink = draw(glyphs);
  const box = inkBox(ink, canvas.width, canvas.height);

  const columnExtent = (px, row) => {
    let top = row;
    let bottom = row;
    while (top > 0 && ink(px, top - 1)) top -= 1;
    while (bottom < canvas.height && ink(px, bottom)) bottom += 1;
    return [top, bottom];
  };

  const row = Math.round(origin.y - xHeight / 2);
  const stems = [];
  for (let px = 0; px < canvas.width; px += 1) {
    if (!ink(px, row)) continue;
    const start = px;
    while (px < canvas.width && ink(px, row)) px += 1;
    const runWidth = px - start;
    if (runWidth < xHeight * 0.1) continue;

    // Solid only where the edge columns and the middle one all have ink (rules out curves).
    const extents = [start + 1, start + runWidth / 2, px - 2].map((column) =>
      columnExtent(Math.round(column), row),
    );
    const top = Math.max(...extents.map(([t]) => t));
    const bottom = Math.min(...extents.map(([, b]) => b));
    if (bottom - top < xHeight * 0.7) continue;

    const centre = toUnits(start + runWidth / 2, (top + bottom) / 2);
    stems.push({
      ...centre,
      halfWidth: (runWidth / 2 - 1) / SCAN_SCALE,
      halfHeight: ((bottom - top) / 2 - 1) / SCAN_SCALE,
    });
  }

  const topLeft = toUnits(box.left, box.top);
  const bottomRight = toUnits(box.right, box.bottom);
  return {
    box: { ...topLeft, width: bottomRight.x - topLeft.x, height: bottomRight.y - topLeft.y },
    stems,
  };
}

function rowHasInk(ink, py, width) {
  for (let px = 0; px < width; px += 1) if (ink(px, py)) return true;
  return false;
}

function inkBox(ink, width, height) {
  const box = { left: width, top: height, right: 0, bottom: 0 };
  for (let py = 0; py < height; py += 1) {
    for (let px = 0; px < width; px += 1) {
      if (!ink(px, py)) continue;
      box.left = Math.min(box.left, px);
      box.right = Math.max(box.right, px + 1);
      box.top = Math.min(box.top, py);
      box.bottom = Math.max(box.bottom, py + 1);
    }
  }
  return box;
}
