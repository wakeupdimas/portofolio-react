import { previewImage } from '@/lib/images';

/**
 * In design order (left to right). `lines` is the caption under the photo, broken into
 * lines exactly as in the design: the organization, then the role(s) and period.
 */
export const organizations = [
  {
    lines: ['Public Relation - IEEE UB SB (2024 - 2025)'],
    photo: {
      ...previewImage('organizations/ieee-ub-sb'),
      alt: 'Foto bersama pengurus IEEE UB SB',
    },
  },
  {
    lines: [
      'Paguyuban Karya Salemba Empat Univ Brawijaya',
      'Staff Departemen Rubik (2024 - 2025)',
      'Kepala Divisi Scholar Development (2025 - 2026)',
    ],
    photo: {
      ...previewImage('organizations/karya-salemba-empat'),
      alt: 'Foto bersama anggota Paguyuban Karya Salemba Empat Universitas Brawijaya',
    },
  },
  {
    lines: [
      'Lab. Kualitas Air dan Pengolahan Limbah FTP UB',
      'Asisten Laboratorium Divisi Internal (2025)',
    ],
    photo: {
      ...previewImage('organizations/lab-kualitas-air'),
      alt: 'Foto bersama asisten Laboratorium Kualitas Air dan Pengolahan Limbah FTP UB',
    },
  },
];

export const organizationPhotos = organizations.map((organization) => organization.photo);
