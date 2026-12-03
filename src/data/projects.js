import { previewImage } from '@/lib/images';

/** In design order. Each project's images sit side by side above its title. */
export const projects = [
  {
    title: 'Capstone Project Design : Merancang IPAL Domestik Kecamatan Morotai Selatan',
    images: [
      {
        ...previewImage('projects/ipal-morotai-selatan'),
        alt: 'Poster Capstone Project: perancangan IPAL domestik Kecamatan Morotai Selatan',
      },
    ],
  },
  {
    title: 'Modelling Pencemaran Udara menggunakan Software AERMOD dan dilayout menggunakan ArcGIS',
    images: [
      {
        ...previewImage('projects/aermod-pm25'),
        alt: 'Peta pemodelan sebaran emisi PM2,5 di Jalan Kertanegara, Kota Malang, selama 24 jam',
      },
      {
        ...previewImage('projects/aermod-no2'),
        alt: 'Peta pemodelan sebaran emisi NO2 di Jalan Kertanegara, Kota Malang, selama 1 jam',
      },
    ],
  },
];

/** Every project image in one list, for the page's preview lightbox. */
export const projectImages = projects.flatMap((project) => project.images);
