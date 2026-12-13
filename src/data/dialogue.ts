export type DialogueContext =
  | 'welcomeBack'
  | 'correct'
  | 'wrong'
  | 'almostCorrect'
  | 'failed'
  | 'levelComplete'
  | 'gameComplete'
  | 'arenaComplete'
  | 'achievement'
  | 'idle'
  | 'unexpected'
  | 'birthday';

export const BILA_DIALOGUES: Record<DialogueContext, string[]> = {
  welcomeBack: [
    'Welcome back, Duta! Akhirnya datang juga. Aku kira udah pindah server.',
    'Aloooow, Duta! Bila udah menyiapkan sesuatu. Tapi sebelum itu, selesaikan dulu beberapa tantangan.',
    'Halo Duta! Hari ini kita mau nyelesain arena yang mana nih?',
    'Duta muncul juga! Jangan cuma lihat-lihat doang ya, ayo lanjutin quest-nya.',
  ],
  correct: [
    'Prikitiww! Bener! Otak Duta ternyata masih berfungsi hihuu.',
    'Correct! Duta hebat juga ternyata.',
    'Nah gitu dong, Duta! Lancar bener kayak jalan tol jam 3 pagi.',
    'Cakep! Jawaban Duta valid tanpa debat.',
    'Wihh bener lagi! Lagi minum kopi apa nih hari ini, Duta?',
    'Mantap, Duta! Itu baru namanya keputusan orang dewasa yang waras.',
  ],
  wrong: [
    'Yah, salah nih. Gapapaa, aku pura-pura nggak lihat kok.',
    'HAHAHA. Duta serius milih jawaban itu?',
    'Belum tepat, Duta. Coba perhatikan lagi penjelasannya.',
    'Ini bukan ujian CPNS, Duta. Santai, tapi jangan ngawur.',
    'Waduh, meleset dikit... eh lumayan jauh sih. Coba lagi ya!',
    'Nyaris bener—dalam dimensi lain. Yuk fokus lagi, Duta!',
  ],
  almostCorrect: [
    'Dikit lagi bener tuh, Duta! Sayang banget kurang presisi dikit.',
    'Aduh, hampir! Bila udah siap-siap tepuk tangan padahal.',
    'Nyaris banget, Duta. Coba cek satu detail kecil lagi.',
    'Udah di ujung lidah jawabannya tuh, ayo sedikit lagi!',
  ],
  failed: [
    'Yah, Hearts-nya habis deh. Tenang Duta, tombol Retry nggak ada pajaknya kok.',
    'Game over sementara! Tarik napas dulu, abis itu gas ulang.',
    'Oke, ronde ini milik mesin. Ronde berikutnya harus milik Duta!',
    'Nggak apa-apa gagal, yang penting bukan gagal move on. Ayo ulang!',
  ],
  levelComplete: [
    'Level berikutnya udah kebuka. Jangan sombong dulu brokkk.',
    'Satu level kelar! Lumayan lah buat pemanasan otak Duta.',
    'Beresss! XP dan Coins masuk kantong. Lanjut ke level berikutnya?',
    'Nice one, Duta! Makin ke sini makin kelihatan jagonya.',
  ],
  gameComplete: [
    'Satu mini-game tamat semua levelnya! Bila kasih dua jempol virtual buat Duta.',
    'Gokil, semua 5 level beres! Mini-game ini resmi tunduk sama Duta.',
    'Mantap jiwa! Satu game selesai, tinggal cek game lain di arena ini.',
  ],
  arenaComplete: [
    'WHOAA! Satu arena berhasil Duta beresin seluruhnya! Badge baru mendarat di Inventory!',
    'Resmi! Arena ini udah jadi wilayah kekuasaan Duta sekarang.',
    'Keren parah, Duta! Bila bangga sih—dikit, tapi beneran bangga.',
  ],
  achievement: [
    'Ding ding ding! Achievement baru kebuka buat Duta!',
    'Eh ada piala baru nyangkut! Cek Achievements deh, Duta.',
    'Keren, Duta baru aja nge-unlock pencapaian baru!',
  ],
  idle: [
    'Duta... masih di situ kan? Atau lagi bengong mikirin makan malam?',
    'Kalau bingung, santai aja. Bila nggak bakal nge-timer napas kok.',
    'Psst, jangan lupa cek Side Quest buat tambahan XP dan Coins!',
    'Lagi pilih arena ya? Semua arena punya rahasia masing-masing loh.',
  ],
  unexpected: [
    'Eh, Duta nemu hal tak terduga nih! Jangan kaget ya.',
    'Plot twist kecil! Dunia DoTouch memang suka random begini.',
    'Surprise mini! Kadang hal seru muncul pas kita nggak nyari.',
  ],
  birthday: [
    'Duta... tunggu dulu. Kayaknya masih ada satu tempat yang belum kita kunjungi.',
    'Dan kali ini, Duta nggak perlu menyelesaikan teka-teki apa pun.',
    'Selamat datang di ruangan terakhir. Semua ini disiapin khusus buat Duta!',
  ],
};

const lastPickedIndex: Partial<Record<DialogueContext, number>> = {};

export function pickBilaDialogue(context: DialogueContext): string {
  const pool = BILA_DIALOGUES[context];
  if (!pool || pool.length === 0) return 'Semangat, Duta!';
  if (pool.length === 1) return pool[0];

  const prev = lastPickedIndex[context];
  let idx = Math.floor(Math.random() * pool.length);
  if (prev !== undefined && idx === prev) {
    idx = (idx + 1) % pool.length;
  }
  lastPickedIndex[context] = idx;
  return pool[idx];
}
