import { previewImage } from '@/lib/images';

export const academic = {
  role: 'Asisten Praktikum Teknik Lingkungan FTP UB',
  courses: [
    'Kimia Lingkungan (2024)',
    'Mikrobiologi Lingkungan (2024)',
    'Kimia Lingkungan (2025)',
    'Satuan Operasi Teknik Lingkungan (2025)',
    'Pencemaran Udara (2025)',
    'Teknik Penyediaan Air Bersih (2025)',
  ],
};

/**
 * In design order (left to right, top to bottom).
 * Their frames on desktop are defined in Academic.module.scss, in the same order.
 */
export const academicCertificates = [
  {
    ...previewImage('academic/kimia-lingkungan-2024'),
    alt: 'Sertifikat Asisten Praktikum Kimia Lingkungan 2024',
  },
  {
    ...previewImage('academic/kimia-lingkungan-2025'),
    alt: 'Sertifikat Asisten Praktikum Kimia Lingkungan 2025',
  },
  {
    ...previewImage('academic/pencemaran-udara-2025'),
    alt: 'Sertifikat Asisten Praktikum Pencemaran Udara 2025',
  },
  {
    ...previewImage('academic/mikrobiologi-lingkungan-2024'),
    alt: 'Sertifikat Asisten Praktikum Mikrobiologi Lingkungan 2024',
  },
  {
    ...previewImage('academic/satuan-operasi-2025'),
    alt: 'Sertifikat Asisten Praktikum Satuan Operasi 2025',
  },
  {
    ...previewImage('academic/teknik-penyediaan-air-bersih-2025'),
    alt: 'Sertifikat Asisten Responsi Teknik Penyediaan Air Bersih 2025',
  },
];
