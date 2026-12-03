/**
 * Optimizes the raw images in /assets for the web. Output goes to src/assets/images.
 * Source files in /assets are never modified.
 *
 * - Cut-outs (transparent PNG portraits): the transparent padding is trimmed, so the
 *   image box matches the visible subject and can be positioned precisely with CSS.
 * - Photos (JPEG / PNG / PDF): cropped to the framing used in the design, then resized.
 *   With `preview: true`, the whole uncropped image is also exported as `<out>-full.webp`
 *   for the click-to-preview lightbox. Transparency is flattened onto white, unless
 *   `transparent: true` (logos that sit directly on the slide background).
 *
 * Everything is converted to WebP. PDF sources need `pdftoppm` (poppler-utils).
 *
 * Usage: npm run assets
 */
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const inputDir = path.join(root, 'assets');
const outputDir = path.join(root, 'src/assets/images');

/** `out` is the output path inside src/assets/images, without extension. */
const CUTOUTS = [
  { src: 'welcome.png', out: 'welcome' },
  { src: 'page 2/wisuda 2.png', out: 'aboutme' },
  { src: 'end_page.png', out: 'end_page' },
];

/**
 * `crop` is [left, top, right, bottom] as fractions of the source size, measured from the
 * design PDF. Fractions keep the same framing if a photo is replaced by a sharper copy.
 * `width` is the maximum output width (images are never enlarged).
 * `previewSize` overrides the longest side of the `-full` preview (default PREVIEW_MAX_SIZE).
 * `transparent: true` keeps the alpha channel instead of flattening it onto white.
 */
const PHOTOS = [
  // Page 3 — Pengalaman Kerja
  {
    src: 'page 3/inka 1.jpeg',
    out: 'experience/inka-team',
    crop: [0, 0.1667, 0.9841, 0.8304],
    width: 480,
    preview: true,
  },
  {
    src: 'page 3/inka2.jpeg',
    out: 'experience/inka-site-visit',
    crop: [0.5268, 0, 1, 0.3297],
    width: 480,
  },
  {
    src: 'page 3/inka2.jpeg',
    out: 'experience/inka-b3-waste',
    crop: [0, 0.341, 0.502, 0.6596],
    width: 480,
  },
  {
    src: 'page 3/inka2.jpeg',
    out: 'experience/inka-documentation',
    crop: [0.5269, 0.6972, 0.9989, 0.9994],
    width: 480,
  },
  {
    src: 'portofolio/pupr pkl.jpeg',
    out: 'experience/pupr-upt-pald',
    crop: [0, 0, 0.98, 0.916],
    width: 720,
    preview: true,
  },
  {
    src: 'portofolio/pupr pkl 2.jpeg',
    out: 'experience/pupr-sampling',
    width: 660,
    preview: true,
  },

  // Page 4 — Pengalaman Akademik
  {
    src: 'page 4/Afanka Deluna Aulia (7).pdf',
    out: 'academic/kimia-lingkungan-2024',
    crop: [0.018, 0.098, 0.977, 0.972],
    width: 560,
    preview: true,
  },
  {
    src: 'page 4/Afanka Deluna (2).png',
    out: 'academic/kimia-lingkungan-2025',
    width: 560,
    preview: true,
  },
  {
    src: 'page 4/Afanka Deluna Aulia (8).pdf',
    out: 'academic/pencemaran-udara-2025',
    width: 560,
    preview: true,
  },
  {
    src: 'page 4/WhatsApp Image 2026-12-02 at 17.49.27.jpeg',
    out: 'academic/mikrobiologi-lingkungan-2024',
    crop: [0.012, 0.055, 0.988, 0.953],
    width: 560,
    preview: true,
  },
  {
    src: 'portofolio/Afanka Deluna sertif satop.png',
    out: 'academic/satuan-operasi-2025',
    width: 560,
    preview: true,
  },
  {
    src: 'page 4/luna (1).png',
    out: 'academic/teknik-penyediaan-air-bersih-2025',
    width: 560,
    preview: true,
  },

  // Page 5 — Project
  {
    src: 'page 5/A0 INFOGRAFIS (1).png',
    out: 'projects/ipal-morotai-selatan',
    width: 1200,
    preview: true,
    // A0 poster: a bigger preview keeps its small print readable when zoomed in.
    previewSize: 2800,
  },
  {
    src: 'page 5/Pasted image.png',
    out: 'projects/aermod-pm25',
    crop: [0.0201, 0.005, 0.9914, 0.9801],
    width: 720,
    preview: true,
  },
  {
    src: 'page 5/Pasted image (2).png',
    out: 'projects/aermod-no2',
    crop: [0.0062, 0.0066, 0.9938, 0.9847],
    width: 720,
    preview: true,
  },

  // Page 6 — Organisasi
  {
    src: 'page 6/ieee 1.jpeg',
    out: 'organizations/ieee-ub-sb',
    crop: [0.1403, 0, 0.7787, 0.9552],
    width: 640,
    preview: true,
  },
  {
    src: 'page 6/kse 1.jpeg',
    out: 'organizations/karya-salemba-empat',
    crop: [0, 0.1251, 1, 0.8759],
    width: 640,
    preview: true,
  },
  {
    src: 'page 6/kapl 1.jpeg',
    out: 'organizations/lab-kualitas-air',
    crop: [0, 0.1246, 1, 0.8754],
    width: 640,
    preview: true,
  },

  // Page 7 — Prestasi
  {
    src: 'page 7/kse 2.jpeg',
    out: 'achievements/karya-salemba-empat',
    crop: [0, 0.5234, 0.8797, 0.8383],
    width: 1100,
    preview: true,
  },
  {
    src: 'page 7/sertif injection.jpg.jpeg',
    out: 'achievements/injection-hmtf-its',
    crop: [0, 0.0512, 1, 0.9494],
    width: 1100,
    preview: true,
  },

  // Page 9 — Sertifikat (AK3U, HSE)
  {
    src: 'page 9/Sertifikat Afanka Deluna Aulia.pdf',
    out: 'certificates/surat-keterangan-ak3u',
    crop: [0.0108, 0.0059, 0.9832, 0.9868],
    width: 560,
    preview: true,
  },
  {
    src: 'page 9/AFANKA DELUNA AULIA_Basic Fire Fighting.pdf',
    out: 'certificates/basic-fire-fighting',
    crop: [0.0213, 0.0312, 0.9743, 0.9241],
    width: 660,
    preview: true,
  },
  {
    src: 'page 9/AFANKA DELUNA AULIA_Basic First Aid.pdf',
    out: 'certificates/basic-first-aid',
    crop: [0.0279, 0.0351, 0.9696, 0.9219],
    width: 660,
    preview: true,
  },
  {
    src: 'page 9/Sertifikat_Afanka_Deluna_Aulia_HSE8-20261021-PAXJM.pdf',
    out: 'certificates/dokumen-lingkungan-hse',
    crop: [0.0158, 0.0159, 0.9725, 0.9799],
    width: 560,
    preview: true,
  },

  // Page 10 — Sertifikat Lainnya
  {
    src: 'page 10/Portofolio Afanka Deluna Aulia (2).png',
    out: 'certificates/ieee-public-relation',
    width: 780,
    preview: true,
  },
  {
    src: 'page 10/AFANKA DELUNA A_SERTIFIKAT TI.pdf',
    out: 'certificates/microsoft-office-trust',
    crop: [0.0083, 0.013, 0.9863, 0.9892],
    width: 740,
    preview: true,
  },
  {
    src: 'page 10/AFANKA DELUNA AULIA Sertif KAPL.pdf',
    out: 'certificates/asisten-lab-kapl',
    crop: [0.0112, 0.0215, 0.9862, 0.9805],
    width: 760,
    preview: true,
  },
  {
    // Same certificate as on page 7; this copy is sharper than the page 10 export.
    src: 'page 7/sertif injection.jpg.jpeg',
    out: 'certificates/injection-hmtf-its',
    width: 720,
    preview: true,
  },
  {
    src: 'page 10/Sertifikat Afanka Deluna PUPR Malang.pdf',
    out: 'certificates/pupr-kota-malang',
    crop: [0.0842, 0.0389, 0.9142, 0.8831],
    width: 740,
    preview: true,
  },
  {
    src: 'page 10/Afanka Deluna Aulia KSE Sertif Kadiv.pdf',
    out: 'certificates/kse-kepala-divisi',
    crop: [0.0075, 0.0053, 0.9952, 0.9912],
    width: 740,
    preview: true,
  },

  // Page 8 — Software (logo tiles)
  {
    src: 'page 8/Portofolio Afanka Deluna Aulia.png',
    out: 'software/microsoft-office',
    crop: [0, 0.313, 1, 0.9797],
    width: 400,
  },
  {
    // Only available inside the design PDF (extracted with pdfimages), hence the small size.
    src: 'page 8/aermod-view (dari PDF).png',
    out: 'software/aermod',
    crop: [0.0405, 0, 0.7761, 1],
    width: 400,
  },
  {
    src: 'page 8/Portofolio Afanka Deluna Aulia (1).png',
    out: 'software/aermet',
    width: 400,
  },
  {
    src: 'page 8/Portofolio Afanka Deluna Aulia (2).png',
    out: 'software/arcgis',
    crop: [0, 0.0169, 1, 0.9829],
    width: 400,
  },
  // EPANET and Canva show the slide background around the logo, so they use the transparent
  // copies embedded in the design PDF (the separate exports have a white background).
  {
    src: 'page 8/epanet transparan (dari PDF).png',
    out: 'software/epanet',
    crop: [0.0597, 0, 0.9275, 0.8678],
    width: 400,
    transparent: true,
  },
  {
    src: 'page 8/canva transparan (dari PDF).png',
    out: 'software/canva',
    width: 400,
    transparent: true,
  },
];

/** Pixels with alpha at or below this value count as transparent padding. */
const ALPHA_THRESHOLD = 8;
/** Longest side of `-full` preview images. */
const PREVIEW_MAX_SIZE = 1600;
/** Resolution used to rasterize PDF sources. */
const PDF_DPI = 200;

const execFileAsync = promisify(execFile);

async function findOpaqueBounds(file) {
  const { data, info } = await sharp(file)
    .ensureAlpha()
    .extractChannel('alpha')
    .raw()
    .toBuffer({ resolveWithObject: true });

  let top = info.height;
  let left = info.width;
  let bottom = -1;
  let right = -1;

  for (let y = 0; y < info.height; y += 1) {
    for (let x = 0; x < info.width; x += 1) {
      if (data[y * info.width + x] > ALPHA_THRESHOLD) {
        if (y < top) top = y;
        if (y > bottom) bottom = y;
        if (x < left) left = x;
        if (x > right) right = x;
      }
    }
  }

  if (bottom < 0) return null;
  return { left, top, width: right - left + 1, height: bottom - top + 1 };
}

function toPixelRegion([left, top, right, bottom], width, height) {
  const x = Math.round(left * width);
  const y = Math.round(top * height);
  return {
    left: x,
    top: y,
    width: Math.min(width, Math.round(right * width)) - x,
    height: Math.min(height, Math.round(bottom * height)) - y,
  };
}

/** Renders the first page of a PDF to a PNG buffer. */
async function rasterizePdf(file) {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'porto-pdf-'));
  const base = path.join(dir, 'page');

  try {
    await execFileAsync('pdftoppm', ['-png', '-r', String(PDF_DPI), '-singlefile', file, base]);
    return await readFile(`${base}.png`);
  } catch (error) {
    // ENOENT from spawning the binary itself (not from a missing output file).
    if (error.code === 'ENOENT' && error.path === 'pdftoppm') {
      throw new Error('pdftoppm not found: install poppler-utils to convert PDF sources.', {
        cause: error,
      });
    }
    throw error;
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

/** Decodes a photo source into an upright buffer, opaque unless `transparent`. */
async function loadPhoto(src, transparent) {
  const file = path.join(inputDir, src);
  const input = /\.pdf$/i.test(src) ? await rasterizePdf(file) : file;

  // Apply EXIF orientation first, so crop fractions match what you see.
  const image = sharp(input).rotate();
  if (!transparent) image.flatten({ background: '#ffffff' });
  return image.toBuffer({ resolveWithObject: true });
}

async function writeWebp(pipeline, out, options) {
  const file = path.join(outputDir, `${out}.webp`);
  await mkdir(path.dirname(file), { recursive: true });
  const info = await pipeline.webp({ effort: 6, ...options }).toFile(file);
  console.log(`-> ${path.relative(root, file)} (${info.width}x${info.height})`);
}

async function optimizeCutout({ src, out }) {
  const input = path.join(inputDir, src);
  const bounds = await findOpaqueBounds(input);
  const pipeline = sharp(input);
  if (bounds) pipeline.extract(bounds);
  await writeWebp(pipeline, out, { quality: 90, alphaQuality: 100 });
}

async function optimizePhoto({
  src,
  out,
  crop,
  width,
  preview = false,
  previewSize = PREVIEW_MAX_SIZE,
  transparent = false,
}) {
  const { data, info } = await loadPhoto(src, transparent);

  const thumbnail = sharp(data);
  if (crop) thumbnail.extract(toPixelRegion(crop, info.width, info.height));
  thumbnail.resize({ width, withoutEnlargement: true });
  await writeWebp(thumbnail, out, { quality: 82 });

  if (preview) {
    const full = sharp(data).resize({
      width: previewSize,
      height: previewSize,
      fit: 'inside',
      withoutEnlargement: true,
    });
    await writeWebp(full, `${out}-full`, { quality: 82 });
  }
}

await Promise.all([...CUTOUTS.map(optimizeCutout), ...PHOTOS.map(optimizePhoto)]);
