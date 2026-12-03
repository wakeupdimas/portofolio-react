import { previewImage } from '@/lib/images';

export const experiences = [
  {
    role: 'Praktik Kerja Lapang',
    organization: 'Dinas PUPRPKP Kota Malang',
    period: 'Jan - Feb 2025',
    description:
      'Melakukan pengamatan dan analisis terhadap proses pengolahan air limbah domestik, mengevaluasi kinerja unit instalasi pengolahan air limbah (IPAL) dan unit pengolahan lumpur (Sludge Treatment Plant), serta melaksanakan kegiatan pengambilan sampel dan pengujian parameter kualitas air limbah untuk menilai efektivitas proses pengolahan dan kesesuaian kualitas air limbah terhadap baku mutu yang berlaku.',
  },
  {
    role: 'Internship',
    organization: 'Divisi Safety Health Environment PT. INKA',
    period: 'Jun - Jul 2025',
    description:
      'Melakukan identifikasi potensi bahaya dan penilaian risiko di lingkungan kerja industri, mendukung pelaksanaan program Keselamatan dan Kesehatan Kerja (K3), serta melakukan pengelolaan limbah Bahan Berbahaya dan Beracun (B3) sesuai dengan ketentuan peraturan perundang-undangan di bidang lingkungan hidup. Selain itu, berpartisipasi dalam kegiatan inspeksi keselamatan kerja serta melaksanakan dokumentasi sebagai bagian dari upaya pemantauan dan evaluasi penerapan K3 di lingkungan kerja.',
  },
];

/**
 * In design order (left to right, top to bottom).
 * Their frames on desktop are defined in Experience.module.scss, in the same order.
 */
export const experiencePhotos = [
  {
    ...previewImage('experience/inka-team'),
    alt: 'Foto bersama tim magang di PT INKA (Persero)',
  },
  {
    ...previewImage('experience/inka-site-visit'),
    alt: 'Tim magang dengan helm keselamatan di area PT INKA',
  },
  {
    ...previewImage('experience/inka-b3-waste'),
    alt: 'Kegiatan pengelolaan limbah B3 di PT INKA',
  },
  {
    ...previewImage('experience/inka-documentation'),
    alt: 'Dokumentasi kegiatan magang di PT INKA',
  },
  {
    ...previewImage('experience/pupr-upt-pald'),
    alt: 'Bersama pembimbing di UPT PALD DPU PRPKP Kota Malang',
  },
  {
    ...previewImage('experience/pupr-sampling'),
    alt: 'Pengambilan sampel air limbah saat praktik kerja lapang',
  },
];
