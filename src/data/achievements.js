import { previewImage } from '@/lib/images';

/** In design order (left to right): the image, with the achievement as its caption. */
export const achievements = [
  {
    title: 'Awardee Beasiswa Karya Salemba Empat (2024 - 2026)',
    image: {
      ...previewImage('achievements/karya-salemba-empat'),
      alt: 'Foto bersama penerima Beasiswa Karya Salemba Empat',
    },
  },
  {
    title: 'Semifinalis Kompetisi INJECTION HMTF ITS 2023',
    image: {
      ...previewImage('achievements/injection-hmtf-its'),
      alt: 'Sertifikat Semifinalis Science Project and Innovation (INJECTION) HMTF ITS',
    },
  },
];

export const achievementImages = achievements.map((achievement) => achievement.image);
