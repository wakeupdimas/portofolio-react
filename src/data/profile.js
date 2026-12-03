/**
 * All portfolio content lives here, so text can be updated without touching components.
 */
export const profile = {
  name: 'Afanka Deluna Aulia S.T',
  major: 'Teknik Lingkungan',
  university: 'Universitas Brawijaya',

  email: 'luna.afanka@gmail.com',
  phone: '+62 857-1515-8754',
  linkedin: {
    label: 'www.linkedin.com/in/afanka-deluna',
    url: 'https://www.linkedin.com/in/afanka-deluna',
  },

  about: [
    'Lulusan Teknik Lingkungan Universitas Brawijaya dengan pengalaman di bidang konsultansi lingkungan, HSE, dan analisis laboratorium. Berpengalaman dalam penyusunan dokumen teknis lingkungan, kajian dan perhitungan teknis, serta pemenuhan kepatuhan regulasi lingkungan. Telah mengikuti sertifikasi Ahli K3 Umum (AK3U) Kemnaker RI. Memiliki minat dalam pengelolaan lingkungan, keselamatan dan kesehatan kerja, pengendalian pencemaran, serta keberlanjutan.',
  ],

  // Shown under the about text as "Label : value".
  education: [
    {
      label: 'Skripsi',
      value:
        'Simulasi Dispersi Polutan Lalu Lintas Menggunakan Software AERMOD Serta Analisis Risiko Kesehatan Lingkungan (Studi Kasus : Jalan Kertanegara Kota Malang)',
    },
    { label: 'GPA', value: '3.65' },
  ],
};

/** '+62 857-1515-8754' -> 'tel:+6285715158754' */
export const toTelHref = (phone) => `tel:${phone.replace(/[^\d+]/g, '')}`;
