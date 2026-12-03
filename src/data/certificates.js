import { previewImage } from '@/lib/images';

/** Page 9, left to right. The alt text doubles as the caption in the preview. */
export const hseCertificates = [
  {
    ...previewImage('certificates/surat-keterangan-ak3u'),
    alt: 'Surat Keterangan pembinaan Calon Ahli K3 Umum (AK3U) dari PT Mutiara Mutu Sertifikasi',
  },
  {
    ...previewImage('certificates/basic-fire-fighting'),
    alt: 'Sertifikat pelatihan Basic Fire Fighting dari PT Mutiara Mutu Sertifikasi',
  },
  {
    ...previewImage('certificates/basic-first-aid'),
    alt: 'Sertifikat pelatihan Basic First Aid dari PT Mutiara Mutu Sertifikasi',
  },
  {
    ...previewImage('certificates/dokumen-lingkungan-hse'),
    alt: 'Sertifikat pelatihan Penyusunan & Pengelolaan Dokumen Lingkungan untuk Tim HSE dari Ioda Academy',
  },
];

/** Page 10, row by row, left to right. */
export const otherCertificates = [
  {
    ...previewImage('certificates/ieee-public-relation'),
    alt: 'Sertifikat apresiasi Staff of Public Relation IEEE Universitas Brawijaya Student Branch 2023/2024',
  },
  {
    ...previewImage('certificates/microsoft-office-trust'),
    alt: 'Certificate of Achievement Microsoft Office Desktop Application dari Trust Training Partners',
  },
  {
    ...previewImage('certificates/asisten-lab-kapl'),
    alt: 'Sertifikat Asisten Laboratorium Kualitas Air dan Pengolahan Limbah FTP UB 2025',
  },
  {
    ...previewImage('certificates/injection-hmtf-its'),
    alt: 'Sertifikat Semifinalis Science Project and Innovation (INJECTION) HMTF ITS',
  },
  {
    ...previewImage('certificates/pupr-kota-malang'),
    alt: 'Sertifikat Dinas PUPRKP Kota Malang untuk penelitian pengolahan air limbah domestik (SPALD)',
  },
  {
    ...previewImage('certificates/kse-kepala-divisi'),
    alt: 'Sertifikat apresiasi Kepala Divisi Scholar Development Paguyuban Karya Salemba Empat UB',
  },
];
