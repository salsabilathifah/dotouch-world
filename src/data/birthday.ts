/**
 * EDITABLE BIRTHDAY CONTENT CONFIGURATION
 * Edit the texts below to customize the secret Birthday Room message for Duta.
 * Keep all details celebratory, warm, and free of private personal data unless added intentionally.
 */

export interface BirthdayGiftConfig {
  id: string;
  label: string;
  ribbonColor: string;
  boxColor: string;
  title: string;
  message: string;
  collectibleLabel: string;
}

export interface BirthdayGalleryCard {
  id: string;
  title: string;
  caption: string;
  accentColor: string;
  motif: 'stars' | 'coffee' | 'trophy' | 'compass';
}

export const BIRTHDAY_CONFIG = {
  headline: 'Selamat Ulang Tahun, Duta!',
  subheadline: 'Kamu berhasil menaklukkan seluruh 7 arena dan 140 level di DoTouch World.',
  mainLetterTitle: 'Sebuah Catatan Kecil di Akhir Petualangan',
  mainLetterParagraphs: [
    'Selamat telah menuntaskan seluruh perjalanan dari Brain Lab sampai Red Devils Zone, Duta! Dari teka-teki logika yang bikin dahi berkerut, refleks cepat yang bikin deg-degan, sampai adu penalti terakhir—semuanya berhasil kamu lewati.',
    'Di usia yang terus bertumbuh ini, semoga langkah-langkah Duta ke depan selalu dipenuhi kejutan baik, pikiran yang jernih, tawa yang mudah datang, dan keberanian untuk mencoba hal-hal baru tanpa kehilangan rasa ingin tahu.',
    'Semoga hari-hari Duta selalu seimbang antara kerja keras, istirahat yang cukup, dan momen-momen kecil yang bikin hati hangat.',
  ],
  signature: 'Dengan hangat, DoTouch World & Bila',
  finalBilaMessage:
    'Hehe, akhirnya sampai di sini juga ya, Duta! Jujur aja dari awal aku emang nyimpen ruangan ini buat hadiah terakhir setelah kamu beresin semuanya. Happy Birthday, Duta! Semoga tahun ini penuh hal seru yang nggak kalah tak terduga dari DoTouch World!',
  gifts: [
    {
      id: 'gift-1',
      label: 'Kado Pertama',
      ribbonColor: '#8B78C6',
      boxColor: '#DCD6F7',
      title: 'Kapsul Semangat',
      message:
        'Semoga energi dan fokus Duta selalu cukup untuk mengejar hal-hal penting—dan masih ada sisa buat hal-hal menyenangkan.',
      collectibleLabel: 'Lencana Bintang Emas',
    },
    {
      id: 'gift-2',
      label: 'Kado Kedua',
      ribbonColor: '#4C9C98',
      boxColor: '#C6E8E8',
      title: 'Tiket Petualangan Baru',
      message:
        'Untuk setiap rencana yang sedang disusun diam-diam, semoga jalannya dimudahkan satu per satu.',
      collectibleLabel: 'Kompas Keberuntungan',
    },
    {
      id: 'gift-3',
      label: 'Kado Ketiga',
      ribbonColor: '#EF927E',
      boxColor: '#F4D7DF',
      title: 'Doa Paling Hangat',
      message:
        'Semoga Duta selalu dikelilingi orang-orang tulus, kesehatan yang terjaga, dan kebahagiaan yang sederhana tapi nyata.',
      collectibleLabel: 'Kue Spesial DoTouch',
    },
  ] as BirthdayGiftConfig[],
  galleryCards: [
    {
      id: 'gal-1',
      title: '7 Arena Ditaklukkan',
      caption: 'Dari logika sampai tendangan penalti, tidak ada satu pun yang terlewat.',
      accentColor: '#8B78C6',
      motif: 'stars',
    },
    {
      id: 'gal-2',
      title: 'Waktu Untuk Merayakan',
      caption: 'Berhenti sebentar, tarik napas, dan nikmati pencapaianmu hari ini.',
      accentColor: '#EF927E',
      motif: 'coffee',
    },
    {
      id: 'gal-3',
      title: 'Semangat Juara',
      caption: 'Tetap tenang di bawah tekanan, persis seperti di Theatre of Dreams.',
      accentColor: '#B91C1C',
      motif: 'trophy',
    },
    {
      id: 'gal-4',
      title: 'Babak Baru Menanti',
      caption: 'Dunia di luar sana masih punya banyak kejutan baik untuk Duta.',
      accentColor: '#4C9C98',
      motif: 'compass',
    },
  ] as BirthdayGalleryCard[],
};
