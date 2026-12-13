import { ActionLevelConfig } from '../types/game';

// REFLEX ZONE: SPEED TAP
export const SPEED_TAP_CONFIGS: ActionLevelConfig[] = [
  {
    id: 'ref-tap-l1-v1', arena: 'reflex-zone', game: 'speed-tap', level: 1, variationIndex: 1,
    difficulty: 'easy', title: 'Warm Target', objective: 'Klik 10 target dalam 15 detik.',
    timeLimitSeconds: 15, targetScore: 10, spawnRateMs: 950, speed: 1, allowedMistakes: 3,
    specialMechanics: ['standard'], bilaIntro: 'Pemanasan dulu, Duta! Klik 10 target sebelum 15 detik habis.',
    bilaWin: 'Sip! Jari Duta belum kaku ternyata.', bilaLose: 'Targetnya masih santai padahal, ayo ulang!',
  },
  {
    id: 'ref-tap-l1-v2', arena: 'reflex-zone', game: 'speed-tap', level: 1, variationIndex: 2,
    difficulty: 'easy', title: 'Warm Target II', objective: 'Klik 10 target bergerak pelan dalam 15 detik.',
    timeLimitSeconds: 15, targetScore: 10, spawnRateMs: 900, speed: 1.15, allowedMistakes: 3,
    specialMechanics: ['drift'], bilaIntro: 'Targetnya agak geser sedikit kali ini. Kejar 10 ya!',
    bilaWin: 'Lancar! Lanjut ke kecepatan berikutnya.', bilaLose: 'Kurang dikit lagi, Duta!',
  },
  {
    id: 'ref-tap-l2-v1', arena: 'reflex-zone', game: 'speed-tap', level: 2, variationIndex: 1,
    difficulty: 'normal', title: 'Rapid Pulse', objective: 'Klik 15 target dalam 15 detik.',
    timeLimitSeconds: 15, targetScore: 15, spawnRateMs: 750, speed: 1.25, allowedMistakes: 3,
    specialMechanics: ['fast-spawn'], bilaIntro: '15 target dalam 15 detik. Satu target per detik, gas!',
    bilaWin: 'Refleks oke punya, Duta!', bilaLose: 'Kecepetan ya? Fokus di tengah layar dulu.',
  },
  {
    id: 'ref-tap-l2-v2', arena: 'reflex-zone', game: 'speed-tap', level: 2, variationIndex: 2,
    difficulty: 'normal', title: 'Rapid Pulse II', objective: 'Klik 15 target berukurang sedang dalam 15 detik.',
    timeLimitSeconds: 15, targetScore: 15, spawnRateMs: 720, speed: 1.3, allowedMistakes: 3,
    specialMechanics: ['smaller-target'], bilaIntro: 'Ukurannya lebih ramping dikit, tetap 15 target ya!',
    bilaWin: 'Presisi banget nge-klik nya!', bilaLose: 'Jangan panik, tetap bidik tengah lingkaran.',
  },
  {
    id: 'ref-tap-l3-v1', arena: 'reflex-zone', game: 'speed-tap', level: 3, variationIndex: 1,
    difficulty: 'medium', title: 'Decoy Field', objective: 'Klik 20 target dan hindari target jebakan (×).',
    timeLimitSeconds: 18, targetScore: 20, spawnRateMs: 680, speed: 1.4, allowedMistakes: 3,
    specialMechanics: ['decoys'], bilaIntro: 'Awas! Ada target palsu bertanda silang merah. Jangan dipencet!',
    bilaWin: 'Mata dan tangan sinkron sempurna!', bilaLose: 'Kepencet target palsu ya? Hati-hati jebakan!',
  },
  {
    id: 'ref-tap-l3-v2', arena: 'reflex-zone', game: 'speed-tap', level: 3, variationIndex: 2,
    difficulty: 'medium', title: 'Decoy Field II', objective: 'Klik 20 target di tengah banyak umpan palsu.',
    timeLimitSeconds: 18, targetScore: 20, spawnRateMs: 650, speed: 1.45, allowedMistakes: 3,
    specialMechanics: ['decoys', 'drift'], bilaIntro: 'Jangan asal tap membabi buta ya Duta, cek simbolnya dulu.',
    bilaWin: 'Mantap! Nggak kejebak umpan sama sekali.', bilaLose: 'Tahan dikit refleksnya pas lihat tanda ×!',
  },
  {
    id: 'ref-tap-l4-v1', arena: 'reflex-zone', game: 'speed-tap', level: 4, variationIndex: 1,
    difficulty: 'hard', title: 'Blitz 12s', objective: 'Klik 25 target dalam waktu 12 detik!',
    timeLimitSeconds: 12, targetScore: 25, spawnRateMs: 440, speed: 1.6, allowedMistakes: 3,
    specialMechanics: ['blitz', 'decoys'], bilaIntro: 'Cuma 12 detik buat 25 target! Ini baru uji adrenalin.',
    bilaWin: 'Gila, jari Duta ngebut banget!', bilaLose: '12 detik emang ketat, coba lagi dengan ritme cepat!',
  },
  {
    id: 'ref-tap-l4-v2', arena: 'reflex-zone', game: 'speed-tap', level: 4, variationIndex: 2,
    difficulty: 'hard', title: 'Blitz 12s II', objective: 'Klik 25 target kecil dalam 12 detik!',
    timeLimitSeconds: 12, targetScore: 25, spawnRateMs: 430, speed: 1.7, allowedMistakes: 3,
    specialMechanics: ['blitz', 'smaller-target'], bilaIntro: 'Siapkan jari, 25 target dalam 12 detik dimulai sekarang!',
    bilaWin: 'Kilat! Target 25 selesai sebelum waktu habis.', bilaLose: 'Nyaris! Kurang beberapa target lagi tuh.',
  },
  {
    id: 'ref-tap-l5-v1', arena: 'reflex-zone', game: 'speed-tap', level: 5, variationIndex: 1,
    difficulty: 'expert', title: 'Chaos Arena', objective: 'Klik 35 target dalam 15 detik dengan banyak distraksi!',
    timeLimitSeconds: 15, targetScore: 35, spawnRateMs: 360, speed: 1.9, allowedMistakes: 3,
    specialMechanics: ['decoys', 'drift', 'distractions'], bilaIntro: 'Final Speed Tap! 35 target dalam 15 detik plus jebakan dan distraksi.',
    bilaWin: 'LEGEND! Refleks jari Duta resmi di atas rata-rata.', bilaLose: 'Hampir! Chaos Arena memang sengaja ramai distraksi.',
  },
  {
    id: 'ref-tap-l5-v2', arena: 'reflex-zone', game: 'speed-tap', level: 5, variationIndex: 2,
    difficulty: 'expert', title: 'Chaos Arena II', objective: 'Klik 35 target cepat dengan target palsu berkedip!',
    timeLimitSeconds: 15, targetScore: 35, spawnRateMs: 350, speed: 2.0, allowedMistakes: 3,
    specialMechanics: ['decoys', 'smaller-target', 'distractions'], bilaIntro: 'Versi dua Chaos Arena—tetap tenang di tengah keramaian!',
    bilaWin: 'Tuntas! Semua level Speed Tap ditaklukkan!', bilaLose: 'Ayo coba lagi, ritmenya udah dapet kok.',
  },
];

// REFLEX ZONE: CATCH & DODGE
export const CATCH_DODGE_CONFIGS: ActionLevelConfig[] = [
  {
    id: 'ref-catch-l1-v1', arena: 'reflex-zone', game: 'catch-dodge', level: 1, variationIndex: 1,
    difficulty: 'easy', title: 'Coffee Drop', objective: 'Tangkap 5 item kopi & energi.',
    timeLimitSeconds: 35, targetScore: 5, spawnRateMs: 1100, speed: 2.2, allowedMistakes: 3,
    specialMechanics: ['no-penalties'], bilaIntro: 'Tangkap 5 item bagus pakai keranjangmu, Duta!',
    bilaWin: 'Dapet semua! Pemanasan Catch & Dodge mulus.', bilaLose: 'Jangan sampai kelewatan ya keranjangnya.',
  },
  {
    id: 'ref-catch-l1-v2', arena: 'reflex-zone', game: 'catch-dodge', level: 1, variationIndex: 2,
    difficulty: 'easy', title: 'Star Drop', objective: 'Tangkap 5 bintang kuning.',
    timeLimitSeconds: 35, targetScore: 5, spawnRateMs: 1050, speed: 2.4, allowedMistakes: 3,
    specialMechanics: ['no-penalties'], bilaIntro: 'Tangkap 5 bintang jatuh sebelum menyentuh tanah!',
    bilaWin: 'Sip! Bintangnya aman di keranjang.', bilaLose: 'Geser sedikit lebih cepat ya, Duta.',
  },
  {
    id: 'ref-catch-l2-v1', arena: 'reflex-zone', game: 'catch-dodge', level: 2, variationIndex: 1,
    difficulty: 'normal', title: 'Avoid Deadlines', objective: 'Tangkap 10 item bagus dan hindari bom penalti!',
    timeLimitSeconds: 40, targetScore: 10, spawnRateMs: 850, speed: 2.9, allowedMistakes: 3,
    specialMechanics: ['penalties'], bilaIntro: 'Sekarang ada objek penalti merah! Jangan sampai masuk keranjang.',
    bilaWin: 'Jago menghindar! 10 item terkumpul bersih.', bilaLose: 'Aduh kena jebakan ya? Hindari yang bertanda bahaya.',
  },
  {
    id: 'ref-catch-l2-v2', arena: 'reflex-zone', game: 'catch-dodge', level: 2, variationIndex: 2,
    difficulty: 'normal', title: 'Inbox Filter', objective: 'Tangkap 10 item positif dan hindari spam merah!',
    timeLimitSeconds: 40, targetScore: 10, spawnRateMs: 820, speed: 3.0, allowedMistakes: 3,
    specialMechanics: ['penalties'], bilaIntro: 'Ambil yang hijau/emas, hindari yang merah!',
    bilaWin: 'Filter inbox Duta rapi tanpa virus!', bilaLose: 'Spam-nya ketangkep tuh, ulang lagi!',
  },
  {
    id: 'ref-catch-l3-v1', arena: 'reflex-zone', game: 'catch-dodge', level: 3, variationIndex: 1,
    difficulty: 'medium', title: 'High Velocity', objective: 'Tangkap 15 item dengan kecepatan jatuh meningkat.',
    timeLimitSeconds: 45, targetScore: 15, spawnRateMs: 700, speed: 3.6, allowedMistakes: 3,
    specialMechanics: ['penalties', 'accelerating'], bilaIntro: 'Kecepatannya naik terus nih! Tangkap 15 item ya.',
    bilaWin: 'Stabil banget gerakannya meski makin ngebut!', bilaLose: 'Makin ke bawah makin kencang, antisipasi posisinya!',
  },
  {
    id: 'ref-catch-l3-v2', arena: 'reflex-zone', game: 'catch-dodge', level: 3, variationIndex: 2,
    difficulty: 'medium', title: 'Windy Drop', objective: 'Tangkap 15 item yang sedikit berayun ditiup angin.',
    timeLimitSeconds: 45, targetScore: 15, spawnRateMs: 680, speed: 3.7, allowedMistakes: 3,
    specialMechanics: ['penalties', 'wind'], bilaIntro: 'Itemnya agak goyang ke kiri-kanan ditiup angin!',
    bilaWin: 'Prediksi jatuhnya akurat banget!', bilaLose: 'Ikuti arah ayunannya biar pas di keranjang.',
  },
  {
    id: 'ref-catch-l4-v1', arena: 'reflex-zone', game: 'catch-dodge', level: 4, variationIndex: 1,
    difficulty: 'hard', title: 'Trap Shower', objective: 'Tangkap 20 item di tengah hujan jebakan.',
    timeLimitSeconds: 50, targetScore: 20, spawnRateMs: 560, speed: 4.1, allowedMistakes: 3,
    specialMechanics: ['heavy-penalties'], bilaIntro: 'Jebakannya lebih banyak dari item bagusnya. Fokus!',
    bilaWin: 'Lincah parah! 20 item selamat.', bilaLose: 'Hujan jebakannya deras banget ya, coba lagi!',
  },
  {
    id: 'ref-catch-l4-v2', arena: 'reflex-zone', game: 'catch-dodge', level: 4, variationIndex: 2,
    difficulty: 'hard', title: 'Double Hazard', objective: 'Tangkap 20 item dan hindari batu serta bom.',
    timeLimitSeconds: 50, targetScore: 20, spawnRateMs: 540, speed: 4.2, allowedMistakes: 3,
    specialMechanics: ['heavy-penalties', 'wind'], bilaIntro: 'Dua jenis rintangan turun bersamaan—gerak gesit!',
    bilaWin: 'Keranjang Duta anti-bom!', bilaLose: 'Hampir 20 padahal, yuk ulang!',
  },
  {
    id: 'ref-catch-l5-v1', arena: 'reflex-zone', game: 'catch-dodge', level: 5, variationIndex: 1,
    difficulty: 'expert', title: 'Bonus Rush', objective: 'Tangkap 30 poin item (termasuk bonus +2) sambil hindari penalti.',
    timeLimitSeconds: 55, targetScore: 30, spawnRateMs: 470, speed: 4.6, allowedMistakes: 3,
    specialMechanics: ['bonus-items', 'heavy-penalties'], bilaIntro: 'Level puncak! Item emas bernilai +2 poin, hindari merah!',
    bilaWin: 'MASTER PENANGKAP! 30 poin selesai mulus.', bilaLose: 'Kejar item emas buat cepat tembus 30!',
  },
  {
    id: 'ref-catch-l5-v2', arena: 'reflex-zone', game: 'catch-dodge', level: 5, variationIndex: 2,
    difficulty: 'expert', title: 'Final Storm', objective: 'Raih 30 poin di badai objek berkecepatan tinggi.',
    timeLimitSeconds: 55, targetScore: 30, spawnRateMs: 450, speed: 4.8, allowedMistakes: 3,
    specialMechanics: ['bonus-items', 'heavy-penalties', 'accelerating'], bilaIntro: 'Tantangan terakhir Catch & Dodge, tunjukkan refleks terbaikmu!',
    bilaWin: 'Sempurna! Seluruh level Catch & Dodge resmi tamat!', bilaLose: 'Dikit lagi tembus 30 tuh, gas ulang!',
  },
];

// ARCADE PARK CONFIGS (used by BubblePop, BrickBreaker, EndlessRunner, FlappyChallenge)
export const BUBBLE_POP_CONFIGS: ActionLevelConfig[] = [
  { id: 'arc-bub-l1-v1', arena: 'arcade-park', game: 'bubble-pop', level: 1, variationIndex: 1, difficulty: 'easy', title: 'Pop 10 Bubbles', objective: 'Pecahkan 10 gelembung dengan tembakan bidikan.', timeLimitSeconds: 60, targetScore: 10, spawnRateMs: 0, speed: 1, allowedMistakes: 3, specialMechanics: ['any-color'], bilaIntro: 'Bidik gelembung dan pecahkan 10 buah!', bilaWin: 'Pop pop! 10 gelembung pecah manis.', bilaLose: 'Tembakannya habis duluan, coba bidik kelompok besar!' },
  { id: 'arc-bub-l1-v2', arena: 'arcade-park', game: 'bubble-pop', level: 1, variationIndex: 2, difficulty: 'easy', title: 'Cluster Pop', objective: 'Pecahkan 10 gelembung di formasi segitiga.', timeLimitSeconds: 60, targetScore: 10, spawnRateMs: 0, speed: 1, allowedMistakes: 3, specialMechanics: ['any-color'], bilaIntro: 'Pecahkan minimal 10 gelembung di formasi baru ini.', bilaWin: 'Keren! Langsung rontok semua.', bilaLose: 'Manfaatkan pantulan dinding ya, Duta!' },
  { id: 'arc-bub-l2-v1', arena: 'arcade-park', game: 'bubble-pop', level: 2, variationIndex: 1, difficulty: 'normal', title: 'Target Color Match', objective: 'Pecahkan 20 gelembung warna target.', timeLimitSeconds: 75, targetScore: 20, spawnRateMs: 0, speed: 1.1, allowedMistakes: 3, specialMechanics: ['match-color'], bilaIntro: 'Cocokkan warna peluru dengan warna gelembung untuk memecahkan 20 buah!', bilaWin: '20 gelembung klop pecah bersih!', bilaLose: 'Jangan asal tembak beda warna, cek warna bola berikutnya!' },
  { id: 'arc-bub-l2-v2', arena: 'arcade-park', game: 'bubble-pop', level: 2, variationIndex: 2, difficulty: 'normal', title: 'Target Color II', objective: 'Pecahkan 20 gelembung dalam grid rapat.', timeLimitSeconds: 75, targetScore: 20, spawnRateMs: 0, speed: 1.1, allowedMistakes: 3, specialMechanics: ['match-color'], bilaIntro: 'Bidik celah di tengah buat jatuhkan banyak gelembung sekaligus!', bilaWin: 'Efisien banget tembakannya!', bilaLose: 'Coba lagi dan incar warna yang sama!' },
  { id: 'arc-bub-l3-v1', arena: 'arcade-park', game: 'bubble-pop', level: 3, variationIndex: 1, difficulty: 'medium', title: 'Limited Shots', objective: 'Pecahkan 30 gelembung sebelum 18 tembakan habis.', timeLimitSeconds: 90, targetScore: 30, spawnRateMs: 0, speed: 1.2, allowedMistakes: 3, specialMechanics: ['match-color', 'limited-shots'], bilaIntro: 'Peluru terbatas cuma 18! Incar gugusan yang besar.', bilaWin: 'Hemat peluru tapi hasil maksimal!', bilaLose: 'Pelurunya habis sebelum 30 pecah. Cari kelompok besar!' },
  { id: 'arc-bub-l3-v2', arena: 'arcade-park', game: 'bubble-pop', level: 3, variationIndex: 2, difficulty: 'medium', title: 'Limited Shots II', objective: 'Pecahkan 30 gelembung dalam 18 tembakan di formasi berlapis.', timeLimitSeconds: 90, targetScore: 30, spawnRateMs: 0, speed: 1.2, allowedMistakes: 3, specialMechanics: ['match-color', 'limited-shots'], bilaIntro: 'Hitung sudut pantulannya baik-baik, peluru terbatas!', bilaWin: 'Sniper gelembung sejati!', bilaLose: 'Coba pantulkan ke dinding kiri/kanan buat akses belakang.' },
  { id: 'arc-bub-l4-v1', arena: 'arcade-park', game: 'bubble-pop', level: 4, variationIndex: 1, difficulty: 'hard', title: 'Blocker Dodge', objective: 'Pecahkan 40 gelembung sambil menghindari blok besi penghalang.', timeLimitSeconds: 100, targetScore: 40, spawnRateMs: 0, speed: 1.3, allowedMistakes: 3, specialMechanics: ['match-color', 'blockers'], bilaIntro: 'Ada blok besi gelap yang memantulkan peluru! Hindari atau pantulkan lewat sisi.', bilaWin: 'Cerdas pakai pantulan dinding melewati penghalang!', bilaLose: 'Ketabrak blok penghalang terus ya? Tembak memantul aja!' },
  { id: 'arc-bub-l4-v2', arena: 'arcade-park', game: 'bubble-pop', level: 4, variationIndex: 2, difficulty: 'hard', title: 'Blocker Maze', objective: 'Pecahkan 40 gelembung di antara dua penghalang.', timeLimitSeconds: 100, targetScore: 40, spawnRateMs: 0, speed: 1.3, allowedMistakes: 3, specialMechanics: ['match-color', 'blockers'], bilaIntro: 'Dua penghalang melintang, tembak lewat celah samping!', bilaWin: 'Akurat parah!', bilaLose: 'Atur sudut lebih miring untuk melewati penghalang.' },
  { id: 'arc-bub-l5-v1', arena: 'arcade-park', game: 'bubble-pop', level: 5, variationIndex: 1, difficulty: 'expert', title: 'Full Board Clear', objective: 'Bersihkan seluruh papan dengan bola pelangi spesial!', timeLimitSeconds: 120, targetScore: 48, spawnRateMs: 0, speed: 1.4, allowedMistakes: 3, specialMechanics: ['match-color', 'blockers', 'rainbow-special'], bilaIntro: 'Stage final Bubble Pop! Gunakan bola bintang untuk meledakkan area!', bilaWin: 'BERSIH TOTAL! Papan Bubble Pop resmi ditaklukkan.', bilaLose: 'Sedikit lagi bersih tuh papannya, coba lagi!' },
  { id: 'arc-bub-l5-v2', arena: 'arcade-park', game: 'bubble-pop', level: 5, variationIndex: 2, difficulty: 'expert', title: 'Grand Bubble Finale', objective: 'Sapukan seluruh papan berlapis dengan kombo warna.', timeLimitSeconds: 120, targetScore: 48, spawnRateMs: 0, speed: 1.4, allowedMistakes: 3, specialMechanics: ['match-color', 'blockers', 'rainbow-special'], bilaIntro: 'Versi final papan penuh—sapu bersih semuanya!', bilaWin: 'Juara Bubble Pop sejati!', bilaLose: 'Manfaatkan bola pelangi tepat di tengah kerumunan.' },
];

export const BRICK_BREAKER_CONFIGS: ActionLevelConfig[] = [
  { id: 'arc-brk-l1-v1', arena: 'arcade-park', game: 'brick-breaker', level: 1, variationIndex: 1, difficulty: 'easy', title: 'First Wall', objective: 'Hancurkan 10 balok.', timeLimitSeconds: 90, targetScore: 10, spawnRateMs: 0, speed: 4.2, allowedMistakes: 3, specialMechanics: ['standard'], bilaIntro: 'Gerakkan paddle dan hancurkan 10 balok pertama!', bilaWin: '10 balok hancur mulus!', bilaLose: 'Bola jatuh ke bawah! Jaga posisi paddle-nya.' },
  { id: 'arc-brk-l1-v2', arena: 'arcade-park', game: 'brick-breaker', level: 1, variationIndex: 2, difficulty: 'easy', title: 'Brick Arch', objective: 'Hancurkan 10 balok di formasi lengkung.', timeLimitSeconds: 90, targetScore: 10, spawnRateMs: 0, speed: 4.3, allowedMistakes: 3, specialMechanics: ['standard'], bilaIntro: 'Formasi baru! Hancurkan 10 balok.', bilaWin: 'Cakep pantulannya!', bilaLose: 'Ikuti arah jatuh bola lebih awal ya.' },
  { id: 'arc-brk-l2-v1', arena: 'arcade-park', game: 'brick-breaker', level: 2, variationIndex: 1, difficulty: 'normal', title: 'Double Layer', objective: 'Hancurkan 20 balok.', timeLimitSeconds: 100, targetScore: 20, spawnRateMs: 0, speed: 4.7, allowedMistakes: 3, specialMechanics: ['standard'], bilaIntro: 'Dua lapis balok menunggu! Target: 20 balok.', bilaWin: 'Mantap, 20 balok rata!', bilaLose: 'Jangan sampai lengah saat bola memantul balik cepat.' },
  { id: 'arc-brk-l2-v2', arena: 'arcade-park', game: 'brick-breaker', level: 2, variationIndex: 2, difficulty: 'normal', title: 'Checkerboard', objective: 'Hancurkan 20 balok pola papan catur.', timeLimitSeconds: 100, targetScore: 20, spawnRateMs: 0, speed: 4.8, allowedMistakes: 3, specialMechanics: ['standard'], bilaIntro: 'Pola papan catur bikin pantulan bola lebih liar, siap?', bilaWin: 'Gokil! Pantulan atasnya pas banget.', bilaLose: 'Sabar tunggu bolanya turun, Duta.' },
  { id: 'arc-brk-l3-v1', arena: 'arcade-park', game: 'brick-breaker', level: 3, variationIndex: 1, difficulty: 'medium', title: 'Armored Bricks', objective: 'Hancurkan 30 balok termasuk balok keras 2-hit.', timeLimitSeconds: 120, targetScore: 30, spawnRateMs: 0, speed: 5.2, allowedMistakes: 3, specialMechanics: ['armored'], bilaIntro: 'Balok emas butuh 2 kali hantaman! Target: 30 balok.', bilaWin: 'Semua balok keras pun takluk!', bilaLose: 'Incar sudut atas biar bola memantul berkali-kali di atas!' },
  { id: 'arc-brk-l3-v2', arena: 'arcade-park', game: 'brick-breaker', level: 3, variationIndex: 2, difficulty: 'medium', title: 'Shield Wall', objective: 'Hancurkan 30 balok dengan perisai tengah.', timeLimitSeconds: 120, targetScore: 30, spawnRateMs: 0, speed: 5.3, allowedMistakes: 3, specialMechanics: ['armored'], bilaIntro: 'Jebol barisan perisai di tengah untuk masuk ke baris atas!', bilaWin: 'Jebol juga akhirnya!', bilaLose: 'Pantulkan lewat sisi kiri-kanan untuk tembus ke atas.' },
  { id: 'arc-brk-l4-v1', arena: 'arcade-park', game: 'brick-breaker', level: 4, variationIndex: 1, difficulty: 'hard', title: 'Turbo Ball', objective: 'Hancurkan 40 balok dengan bola berkecepatan tinggi.', timeLimitSeconds: 120, targetScore: 40, spawnRateMs: 0, speed: 6.0, allowedMistakes: 3, specialMechanics: ['armored', 'fast-ball'], bilaIntro: 'Bolanya ngebut! Fokus ke garis paddle-mu.', bilaWin: 'Refleks paddle Duta luar biasa!', bilaLose: 'Bola terlalu cepat ya? Posisikan paddle di tengah saat bola naik.' },
  { id: 'arc-brk-l4-v2', arena: 'arcade-park', game: 'brick-breaker', level: 4, variationIndex: 2, difficulty: 'hard', title: 'Turbo Grid', objective: 'Hancurkan 40 balok di grid padat dengan bola cepat.', timeLimitSeconds: 120, targetScore: 40, spawnRateMs: 0, speed: 6.1, allowedMistakes: 3, specialMechanics: ['armored', 'fast-ball'], bilaIntro: '40 balok, kecepatan tinggi—tunjukkan kontrolmu!', bilaWin: '40 balok hancur lebur!', bilaLose: 'Ulang lagi, ritme bolanya udah kebaca kok.' },
  { id: 'arc-brk-l5-v1', arena: 'arcade-park', game: 'brick-breaker', level: 5, variationIndex: 1, difficulty: 'expert', title: 'Fortress Clear', objective: 'Bersihkan seluruh papan (45 balok) dengan nyawa terbatas!', timeLimitSeconds: 140, targetScore: 45, spawnRateMs: 0, speed: 6.4, allowedMistakes: 3, specialMechanics: ['armored', 'fast-ball', 'narrow-paddle'], bilaIntro: 'Benteng terakhir! Bersihkan seluruh 45 balok di papan.', bilaWin: 'BENTENG RUNTUH! Brick Breaker tamat!', bilaLose: 'Sayang banget tinggal sedikit lagi, ayo ulang!' },
  { id: 'arc-brk-l5-v2', arena: 'arcade-park', game: 'brick-breaker', level: 5, variationIndex: 2, difficulty: 'expert', title: 'Citadel Clear', objective: 'Sapukan seluruh 45 balok formasi benteng akhir.', timeLimitSeconds: 140, targetScore: 45, spawnRateMs: 0, speed: 6.5, allowedMistakes: 3, specialMechanics: ['armored', 'fast-ball', 'narrow-paddle'], bilaIntro: 'Level final Brick Breaker—jangan biarkan bola lolos!', bilaWin: 'Sempurna! Papan bersih tanpa sisa!', bilaLose: 'Coba lagi, pantulan pinggir paddle ngasih sudut tajam!' },
];

export const ENDLESS_RUNNER_CONFIGS: ActionLevelConfig[] = [
  { id: 'arc-run-l1-v1', arena: 'arcade-park', game: 'endless-runner', level: 1, variationIndex: 1, difficulty: 'easy', title: '100m Sprint', objective: 'Lari dan bertahan sejauh 100 meter.', timeLimitSeconds: 45, targetScore: 100, spawnRateMs: 1450, speed: 4.5, allowedMistakes: 3, specialMechanics: ['ground-obstacles'], bilaIntro: 'Lompati kotak rintangan sampai mencapai 100 meter!', bilaWin: '100 meter lancar tanpa napas ngos-ngosan!', bilaLose: 'Kesandung kotak nih? Pencet Spasi/Tap lebih awal sedikit.' },
  { id: 'arc-run-l1-v2', arena: 'arcade-park', game: 'endless-runner', level: 1, variationIndex: 2, difficulty: 'easy', title: 'Park Dash 100m', objective: 'Tempuh 100 meter melewati rintangan taman.', timeLimitSeconds: 45, targetScore: 100, spawnRateMs: 1400, speed: 4.6, allowedMistakes: 3, specialMechanics: ['ground-obstacles'], bilaIntro: 'Lari pagi 100 meter dulu yuk, Duta!', bilaWin: 'Finish 100m mulus!', bilaLose: 'Awas batu di depan, lompat!' },
  { id: 'arc-run-l2-v1', arena: 'arcade-park', game: 'endless-runner', level: 2, variationIndex: 1, difficulty: 'normal', title: '250m Dash', objective: 'Bertahan hingga 250 meter melewati rintangan rendah & tinggi.', timeLimitSeconds: 60, targetScore: 250, spawnRateMs: 1200, speed: 5.2, allowedMistakes: 3, specialMechanics: ['aerial-obstacles'], bilaIntro: 'Sekarang ada drone terbang! Tekan Bawah untuk menunduk atau lompati yang rendah.', bilaWin: '250 meter terlewati penuh gaya!', bilaLose: 'Jangan cuma lompat—coba menunduk pas ada rintangan melayang!' },
  { id: 'arc-run-l2-v2', arena: 'arcade-park', game: 'endless-runner', level: 2, variationIndex: 2, difficulty: 'normal', title: 'City Track 250m', objective: 'Lari 250 meter melewati penghalang kota.', timeLimitSeconds: 60, targetScore: 250, spawnRateMs: 1180, speed: 5.3, allowedMistakes: 3, specialMechanics: ['aerial-obstacles'], bilaIntro: '250 meter lagi! Waspada rintangan atas dan bawah.', bilaWin: 'Keren! Kontrol lompat & tunduknya pas.', bilaLose: 'Timing lompatannya perbaiki sedikit lagi, Duta.' },
  { id: 'arc-run-l3-v1', arena: 'arcade-park', game: 'endless-runner', level: 3, variationIndex: 1, difficulty: 'medium', title: '400m Hustle', objective: 'Bertahan sejauh 400 meter.', timeLimitSeconds: 75, targetScore: 400, spawnRateMs: 1020, speed: 6.0, allowedMistakes: 3, specialMechanics: ['aerial-obstacles', 'double-obstacles'], bilaIntro: '400 meter! Kadang dua rintangan datang berdekatan.', bilaWin: 'Atletis banget pelari virtualnya Duta!', bilaLose: 'Jangan telat turun setelah lompat, siapin langkah berikutnya.' },
  { id: 'arc-run-l3-v2', arena: 'arcade-park', game: 'endless-runner', level: 3, variationIndex: 2, difficulty: 'medium', title: 'Sunset Run 400m', objective: 'Capai garis 400 meter tanpa kehabisan Hearts.', timeLimitSeconds: 75, targetScore: 400, spawnRateMs: 1000, speed: 6.1, allowedMistakes: 3, specialMechanics: ['aerial-obstacles', 'double-obstacles'], bilaIntro: 'Lari sore 400 meter—fokus ke depan lintasan!', bilaWin: '400 meter beres tanpa drama!', bilaLose: 'Tumben kesandung, ayo ulang!' },
  { id: 'arc-run-l4-v1', arena: 'arcade-park', game: 'endless-runner', level: 4, variationIndex: 1, difficulty: 'hard', title: '600m Overdrive', objective: 'Bertahan 600 meter dengan kecepatan yang terus naik!', timeLimitSeconds: 85, targetScore: 600, spawnRateMs: 880, speed: 6.6, allowedMistakes: 3, specialMechanics: ['accelerating', 'aerial-obstacles'], bilaIntro: 'Kecepatan naik bertahap hingga 600 meter! Siap-siap ngebut.', bilaWin: '600 meter overdrive ditaklukkan!', bilaLose: 'Makin cepat makin seru kan? Ulang lagi!' },
  { id: 'arc-run-l4-v2', arena: 'arcade-park', game: 'endless-runner', level: 4, variationIndex: 2, difficulty: 'hard', title: 'Night Metro 600m', objective: 'Tempuh 600 meter mengejar kereta terakhir.', timeLimitSeconds: 85, targetScore: 600, spawnRateMs: 860, speed: 6.7, allowedMistakes: 3, specialMechanics: ['accelerating', 'aerial-obstacles'], bilaIntro: 'Kereta terakhir hampir berangkat—lari 600 meter sekarang!', bilaWin: 'Kejar keretanya berhasil!', bilaLose: 'Ketinggalan dikit! Ayo sprint ulang!' },
  { id: 'arc-run-l5-v1', arena: 'arcade-park', game: 'endless-runner', level: 5, variationIndex: 1, difficulty: 'expert', title: '1,000m Gold Run', objective: 'Bertahan 1.000 meter dan kumpulkan minimal 8 koin bonus!', timeLimitSeconds: 110, targetScore: 1000, spawnRateMs: 780, speed: 7.2, allowedMistakes: 3, specialMechanics: ['accelerating', 'coins-required'], bilaIntro: 'Maraton 1.000 meter + ambil 8 koin emas di lintasan!', bilaWin: 'JUARA MARATON 1.000 METER! Koin dan jarak tercapai!', bilaLose: 'Pastikan jarak 1.000m DAN koinnya cukup ya, Duta!' },
  { id: 'arc-run-l5-v2', arena: 'arcade-park', game: 'endless-runner', level: 5, variationIndex: 2, difficulty: 'expert', title: 'Champion 1,000m', objective: 'Selesaikan 1.000 meter sambil meraih 8 koin emas.', timeLimitSeconds: 110, targetScore: 1000, spawnRateMs: 760, speed: 7.4, allowedMistakes: 3, specialMechanics: ['accelerating', 'coins-required'], bilaIntro: 'Lintasan final 1.000 meter! Ambil koin dan hindari jebakan.', bilaWin: 'Luar biasa! Endless Runner resmi tamat!', bilaLose: 'Hampir finis 1.000m! Coba sekali lagi!' },
];

export const FLAPPY_CONFIGS: ActionLevelConfig[] = [
  { id: 'arc-flp-l1-v1', arena: 'arcade-park', game: 'flappy-challenge', level: 1, variationIndex: 1, difficulty: 'easy', title: 'Easy Glide', objective: 'Lewati 5 rintangan tiang.', timeLimitSeconds: 60, targetScore: 5, spawnRateMs: 1700, speed: 3.0, allowedMistakes: 3, specialMechanics: ['wide-gap'], bilaIntro: 'Tap atau tekan Spasi untuk menjaga ketinggian melewati 5 celah!', bilaWin: 'Terbang mulus lewat 5 tiang!', bilaLose: 'Jangan nabrak tiang atau jatuh ke tanah ya, Duta!' },
  { id: 'arc-flp-l1-v2', arena: 'arcade-park', game: 'flappy-challenge', level: 1, variationIndex: 2, difficulty: 'easy', title: 'Morning Flight', objective: 'Lewati 5 celah gerbang udara.', timeLimitSeconds: 60, targetScore: 5, spawnRateMs: 1650, speed: 3.1, allowedMistakes: 3, specialMechanics: ['wide-gap'], bilaIntro: 'Terbang santai pagi hari, target cuma 5 rintangan.', bilaWin: 'Pendaratan sempurna!', bilaLose: 'Ketuk perlahan agar ritme terbangnya stabil.' },
  { id: 'arc-flp-l2-v1', arena: 'arcade-park', game: 'flappy-challenge', level: 2, variationIndex: 1, difficulty: 'normal', title: 'Ten Gates', objective: 'Lewati 10 rintangan.', timeLimitSeconds: 70, targetScore: 10, spawnRateMs: 1500, speed: 3.3, allowedMistakes: 3, specialMechanics: ['standard-gap'], bilaIntro: 'Target naik jadi 10 rintangan. Jaga ritme kepakan!', bilaWin: '10 gerbang terlewati tanpa nyangkut!', bilaLose: 'Ups kesenggol pipa! Coba lagi yuk.' },
  { id: 'arc-flp-l2-v2', arena: 'arcade-park', game: 'flappy-challenge', level: 2, variationIndex: 2, difficulty: 'normal', title: 'Sky Slalom', objective: 'Lewati 10 rintangan bergelombang.', timeLimitSeconds: 70, targetScore: 10, spawnRateMs: 1480, speed: 3.4, allowedMistakes: 3, specialMechanics: ['standard-gap'], bilaIntro: 'Ketinggian celahnya agak naik-turun, siap?', bilaWin: 'Navigasi udaranya cakep!', bilaLose: 'Jangan tap terlalu berturut-turut biar nggak kejedot atas.' },
  { id: 'arc-flp-l3-v1', arena: 'arcade-park', game: 'flappy-challenge', level: 3, variationIndex: 1, difficulty: 'medium', title: 'Tight Gaps', objective: 'Lewati 15 rintangan dengan celah lebih sempit.', timeLimitSeconds: 85, targetScore: 15, spawnRateMs: 1400, speed: 3.6, allowedMistakes: 3, specialMechanics: ['narrow-gap'], bilaIntro: 'Celahnya makin sempit! Lewati 15 rintangan.', bilaWin: 'Presisi terbangnya bikin kagum!', bilaLose: 'Celahnya memang ketat, tahan posisi di tengah celah!' },
  { id: 'arc-flp-l3-v2', arena: 'arcade-park', game: 'flappy-challenge', level: 3, variationIndex: 2, difficulty: 'medium', title: 'Needle Eye', objective: 'Lewati 15 celah presisi.', timeLimitSeconds: 85, targetScore: 15, spawnRateMs: 1380, speed: 3.7, allowedMistakes: 3, specialMechanics: ['narrow-gap'], bilaIntro: 'Tahan napas dan arahkan tepat ke tengah lubang!', bilaWin: '15 rintangan tembus mulus!', bilaLose: 'Nyaris banget, coba ketukan pendek-pendek!' },
  { id: 'arc-flp-l4-v1', arena: 'arcade-park', game: 'flappy-challenge', level: 4, variationIndex: 1, difficulty: 'hard', title: 'Moving Barriers', objective: 'Lewati 20 rintangan dengan celah yang bergerak naik-turun!', timeLimitSeconds: 95, targetScore: 20, spawnRateMs: 1350, speed: 3.8, allowedMistakes: 3, specialMechanics: ['narrow-gap', 'moving-pipes'], bilaIntro: 'Pipa-pipanya sekarang bisa bergerak naik-turun! Target: 20.', bilaWin: 'Gokil! Pipa bergerak pun bukan masalah.', bilaLose: 'Prediksi arah gerak pipanya sebelum meluncur masuk!' },
  { id: 'arc-flp-l4-v2', arena: 'arcade-park', game: 'flappy-challenge', level: 4, variationIndex: 2, difficulty: 'hard', title: 'Shifting Towers', objective: 'Lewati 20 menara bergerak.', timeLimitSeconds: 95, targetScore: 20, spawnRateMs: 1320, speed: 3.9, allowedMistakes: 3, specialMechanics: ['narrow-gap', 'moving-pipes'], bilaIntro: '20 menara bergerak menghadang, terbang cerdas!', bilaWin: '20 menara beres!', bilaLose: 'Fokus satu celah di depan mata saja, Duta.' },
  { id: 'arc-flp-l5-v1', arena: 'arcade-park', game: 'flappy-challenge', level: 5, variationIndex: 1, difficulty: 'expert', title: 'Coin Flight', objective: 'Lewati 30 rintangan sambil mengumpulkan minimal 10 koin emas!', timeLimitSeconds: 120, targetScore: 30, spawnRateMs: 1250, speed: 4.0, allowedMistakes: 3, specialMechanics: ['moving-pipes', 'collect-10-coins'], bilaIntro: 'Tantangan terakhir Flappy! Lewati 30 rintangan DAN ambil 10 koin.', bilaWin: 'ACE PILOT! 30 rintangan dan 10 koin tuntas!', bilaLose: 'Pastikan koinnya minimal 10 dan rintangan 30 tercapai ya!' },
  { id: 'arc-flp-l5-v2', arena: 'arcade-park', game: 'flappy-challenge', level: 5, variationIndex: 2, difficulty: 'expert', title: 'Golden Sky Finale', objective: 'Tembus 30 celah dan kumpulkan 10 koin emas.', timeLimitSeconds: 120, targetScore: 30, spawnRateMs: 1230, speed: 4.1, allowedMistakes: 3, specialMechanics: ['moving-pipes', 'collect-10-coins'], bilaIntro: 'Penerbangan terakhir di Arcade Park—kumpulkan 10 koin & lewati 30 rintangan!', bilaWin: 'Resmi tamat semua level Flappy Challenge!', bilaLose: 'Sedikit lagi nyampe 30 & 10 koin, gas lagi!' },
];

// CREATIVE CORNER: COLOR MATCH MIXING LAB BRIEFS (2 variations per level L1-L5)
export interface ColorMatchPaletteBrief {
  id: string;
  level: 1 | 2 | 3 | 4 | 5;
  title: string;
  brief: string;
  timeLimitSeconds: number;
  minAccuracyPct: number;
  memoryFlashSeconds?: number;
  hideLiveMeter?: boolean;
  targets: { name: string; hex: string; clue: string }[];
}

export const COLOR_MATCH_BRIEFS: ColorMatchPaletteBrief[] = [
  {
    id: 'cre-col-l1-v1',
    level: 1,
    title: 'Studio Pagi Lab',
    brief: 'Racik 2 warna khas studio pagi dari slider Merah, Hijau, dan Biru minimal akurasi 82%!',
    timeLimitSeconds: 65,
    minAccuracyPct: 82,
    targets: [
      { name: 'Warm Coral', hex: '#EF927E', clue: 'Merah dominan hangat, hijau sedang, biru agak lembut.' },
      { name: 'Ocean Teal', hex: '#4C9C98', clue: 'Merah rendah, hijau & biru seimbang di tengah-tinggi.' },
    ],
  },
  {
    id: 'cre-col-l1-v2',
    level: 1,
    title: 'Matcha & Berry Lab',
    brief: 'Campurkan pigmen hingga menyerupai 2 warna minuman kafe minimal akurasi 82%!',
    timeLimitSeconds: 65,
    minAccuracyPct: 82,
    targets: [
      { name: 'Matcha Cream', hex: '#65A887', clue: 'Hijau paling tinggi, merah & biru lebih rendah.' },
      { name: 'Berry Milk', hex: '#C96A9A', clue: 'Merah tinggi, biru cukup tinggi, hijau paling rendah.' },
    ],
  },
  {
    id: 'cre-col-l2-v1',
    level: 2,
    title: 'Editorial Trio (85%)',
    brief: 'Racik 3 warna editorial dengan target kecocokan minimal 85% sebelum waktu habis!',
    timeLimitSeconds: 80,
    minAccuracyPct: 85,
    targets: [
      { name: 'Muted Purple', hex: '#8B78C6', clue: 'Biru tinggi, merah sedang-tinggi, hijau paling rendah.' },
      { name: 'Warm Butter', hex: '#F2CF7A', clue: 'Merah & hijau sangat tinggi, biru lebih rendah.' },
      { name: 'Deep Navy', hex: '#202A44', clue: 'Gelap! Merah & hijau rendah, biru sedikit lebih tinggi.' },
    ],
  },
  {
    id: 'cre-col-l2-v2',
    level: 2,
    title: 'Senja Kota Trio (85%)',
    brief: 'Tiru 3 nuansa langit senja lewat pencampuran pigmen dengan akurasi minimal 85%!',
    timeLimitSeconds: 80,
    minAccuracyPct: 85,
    targets: [
      { name: 'Sunset Tangerine', hex: '#E87A54', clue: 'Merah sangat kuat, hijau setengahnya, biru rendah.' },
      { name: 'Twilight Violet', hex: '#6D597A', clue: 'Agak gelap; merah & biru seimbang di tengah, hijau rendah.' },
      { name: 'Sky Mist', hex: '#A8DADC', clue: 'Terang! Biru & hijau tinggi, merah sedang-tinggi.' },
    ],
  },
  {
    id: 'cre-col-l3-v1',
    level: 3,
    title: 'Memory Flash Trio (88%)',
    brief: 'Warna target cuma tampil 4,5 detik lalu tertutup! Ingat warnanya dan racik akurasi ≥ 88%!',
    timeLimitSeconds: 85,
    minAccuracyPct: 88,
    memoryFlashSeconds: 4.5,
    targets: [
      { name: 'Mint Gelato', hex: '#7FD1AE', clue: 'Hijau & biru tinggi cerah, merah sedang.' },
      { name: 'Crimson Velvet', hex: '#B93848', clue: 'Merah pekat dominan, hijau & biru rendah.' },
      { name: 'Lavender Fog', hex: '#C7B8EA', clue: 'Pastel terang: biru paling tinggi, merah ikut tinggi.' },
    ],
  },
  {
    id: 'cre-col-l3-v2',
    level: 3,
    title: 'Flash Poster Trio (88%)',
    brief: 'Hafalkan warna target sebelum tertutup setelah 4,5 detik, lalu racik hingga minimal 88%!',
    timeLimitSeconds: 85,
    minAccuracyPct: 88,
    memoryFlashSeconds: 4.5,
    targets: [
      { name: 'Cobalt Ink', hex: '#355C9A', clue: 'Biru tinggi, hijau sedang, merah rendah.' },
      { name: 'Terracotta Clay', hex: '#D46A52', clue: 'Merah tinggi, hijau sedang-rendah, biru rendah.' },
      { name: 'Pistachio', hex: '#A3C962', clue: 'Hijau tinggi, merah cukup tinggi, biru rendah.' },
    ],
  },
  {
    id: 'cre-col-l4-v1',
    level: 4,
    title: 'Blind Eye Studio (90%)',
    brief: 'Tanpa meteran akurasi langsung! Percaya mata desainermu untuk meracik 4 warna (≥ 90%).',
    timeLimitSeconds: 95,
    minAccuracyPct: 90,
    hideLiveMeter: true,
    targets: [
      { name: 'Plum Espresso', hex: '#59374F', clue: 'Gelap hangat: merah & biru sedikit lebih tinggi dari hijau.' },
      { name: 'Honey Ochre', hex: '#DDA244', clue: 'Merah tinggi, hijau sedang-tinggi, biru rendah.' },
      { name: 'Aegean Blue', hex: '#3B7EA1', clue: 'Biru tinggi, hijau sedang, merah rendah.' },
      { name: 'Blush Rose', hex: '#E8A5B4', clue: 'Merah sangat tinggi, hijau & biru sedang-tinggi.' },
    ],
  },
  {
    id: 'cre-col-l4-v2',
    level: 4,
    title: 'Botanical Blind Test (90%)',
    brief: 'Uji kepekaan mata tanpa bar akurasi langsung: racik 4 warna botani minimal 90% cocok!',
    timeLimitSeconds: 95,
    minAccuracyPct: 90,
    hideLiveMeter: true,
    targets: [
      { name: 'Forest Pine', hex: '#2D6A4F', clue: 'Hijau sedang-rendah, biru sedikit, merah paling rendah.' },
      { name: 'Apricot Glow', hex: '#F09D6C', clue: 'Merah sangat tinggi, hijau sedang-tinggi, biru sedang-rendah.' },
      { name: 'Slate Indigo', hex: '#4B5578', clue: 'Gelap netral ke biru-unguan.' },
      { name: 'Sage Leaf', hex: '#88AB8E', clue: 'Hijau tinggi sedang, merah & biru mendekati tengah.' },
    ],
  },
  {
    id: 'cre-col-l5-v1',
    level: 5,
    title: 'Grand Colorist Finale (92%)',
    brief: 'Tantangan puncak! Target berkedip 3,5 detik + tanpa live meter! Buktikan akurasi ≥ 92% untuk 4 warna.',
    timeLimitSeconds: 95,
    minAccuracyPct: 92,
    memoryFlashSeconds: 3.5,
    hideLiveMeter: true,
    targets: [
      { name: 'Midnight Teal', hex: '#1F5C66', clue: 'Gelap: biru & hijau seimbang, merah rendah.' },
      { name: 'Coral Punch', hex: '#EA6B5C', clue: 'Merah sangat tinggi, hijau & biru sedang-rendah.' },
      { name: 'Royal Lilac', hex: '#9D84D4', clue: 'Biru tinggi, merah sedang-tinggi, hijau sedang-rendah.' },
      { name: 'Mustard Gold', hex: '#D9A73E', clue: 'Merah tinggi, hijau sedang-tinggi, biru rendah.' },
    ],
  },
  {
    id: 'cre-col-l5-v2',
    level: 5,
    title: 'Master Archive Blind (92%)',
    brief: 'Mode Master Colorist: ingat warna sekilas (3,5 detik), racik buta hingga minimal 92% cocok!',
    timeLimitSeconds: 95,
    minAccuracyPct: 92,
    memoryFlashSeconds: 3.5,
    hideLiveMeter: true,
    targets: [
      { name: 'Burnt Sienna', hex: '#B85038', clue: 'Merah tinggi, hijau rendah-sedang, biru sangat rendah.' },
      { name: 'Ice Glacier', hex: '#8CC8D6', clue: 'Terang sejuk: biru & hijau tinggi, merah sedang.' },
      { name: 'Grape Soda', hex: '#7A4999', clue: 'Biru tinggi, merah sedang, hijau rendah.' },
      { name: 'Emerald Jade', hex: '#2F8F6B', clue: 'Hijau kuat, biru sedang, merah sangat rendah.' },
    ],
  },
];

// CREATIVE CORNER: DRAWING CHALLENGE PROMPTS (Absurd, Funny, Timed & With Bila Roasts)
export interface DrawingRoastPool {
  minimal: string[];
  messy: string[];
  colorful: string[];
  solid: string[];
}

export interface DrawingPromptConfig {
  id: string;
  level: 1 | 2 | 3 | 4 | 5;
  title: string;
  prompt: string;
  objectiveNote: string;
  minStrokes: number;
  timeLimitSeconds: number;
  singleStrokeOnly?: boolean;
  roasts: DrawingRoastPool;
}

export const DRAWING_PROMPTS: DrawingPromptConfig[] = [
  {
    id: 'cre-drw-l1-v1',
    level: 1,
    title: 'Monyet Minum Coca-Cola',
    prompt: 'Gambar seekor monyet lagi santai minum Coca-Cola dingin!',
    objectiveNote: 'Minimal 3 goresan sebelum waktu habis!',
    minStrokes: 3,
    timeLimitSeconds: 55,
    roasts: {
      minimal: [
        'Bentar Duta... ini monyetnya lagi main petak umpet atau Coca-Cola-nya keburu dihabisin sebelum digambar?! Tipis amat goresannya!',
        'Karya minimalis sih oke, tapi ini lebih mirip sedotan nyasar doang daripada monyet minum soda 😂',
      ],
      messy: [
        'WKWKWK monyetnya kebanyakan minum Coca-Cola ya sampe geter begitu garisnya? Tapi sebagai temen, Bila ngakak jujur sih!',
        'Ini monyet abis keselek soda atau baru kesetrum? Abstrak banget, Picasso aja minder lihatnya!',
      ],
      colorful: [
        'Monyetnya minum Coca-Cola rasa pelangi ya Duta?! Warna-warni banget kayak habis jajan di pasar malam!',
        'Coca-Cola merek mana warnanya meriah begini? Tapi oke lah, vibe-nya dapet walaupun bentuk monyetnya perlu imajinasi ekstra 😂',
      ],
      solid: [
        'Jujur ya Duta... itu monyetnya agak mirip kentang berambut yang lagi peluk tabung gas, TAPI botolnya kelihatan kok! Keren dikit lah!',
        'Bila bisa nebak itu monyet walau kupingnya agak mencurigakan. Lumayan lah buat ukuran nggak pakai contekan!',
      ],
    },
  },
  {
    id: 'cre-drw-l1-v2',
    level: 1,
    title: 'Nasi Padang di Bulan',
    prompt: 'Gambar sepiring nasi padang lengkap pakai helm astronot melayang di bulan!',
    objectiveNote: 'Minimal 3 goresan sebelum waktu habis!',
    minStrokes: 3,
    timeLimitSeconds: 55,
    roasts: {
      minimal: [
        'Ini nasi padangnya lagi diet karbo ya Duta? Kok lauknya cuma kayak titik doang?! Rendangnya ke mana?!',
        'Porsi anak kos tanggal tua banget ini mah—piringnya doang, nasinya nyusul bulan depan 😂',
      ],
      messy: [
        'Kuah gulainya tumpah ke seluruh galaksi ya Duta?! Berantakan parah tapi kelihatan bikin laper sih!',
        'Helm astronotnya penyok ketabrak meteor atau emang tangannya gemeteran nahan laper?',
      ],
      colorful: [
        'Sambel ijo, rendang, sama daun singkongnya nyatu jadi seni modern nih! Warna-warni kayak bazar luar angkasa!',
        'NASA pasti bingung lihat piring warna-warni melayang begini, tapi selera humor Duta lulus sensor!',
      ],
      solid: [
        'Oke jujur ini lebih mirip bakpao di dalam akuarium daripada nasi padang di bulan, tapi usaha helm astronotnya patut diapresiasi 😂',
        'Bila kasih nilai 10 untuk niat, nilai 4 untuk bentuk ayam pop-nya yang kayak batu bulan. Mantap temenku!',
      ],
    },
  },
  {
    id: 'cre-drw-l2-v1',
    level: 2,
    title: 'Kucing Bos Startup',
    prompt: 'Gambar seekor kucing pakai dasi lagi presentasi grafik saham yang anjlok!',
    objectiveNote: 'Minimal 4 goresan sebelum timer habis.',
    minStrokes: 4,
    timeLimitSeconds: 60,
    roasts: {
      minimal: [
        'Grafiknya aja belum jadi, udah bangkrut duluan ya startup-nya? Kucingnya cuma kelihatan kumis sehelai doang!',
        'Bos kucingnya kabur bawa investor ya? Gambarnya irit banget kayak budget operasional!',
      ],
      messy: [
        'Panik gara-gara grafik merah terus ya Duta? Gambarnya ikutan terjun bebas tapi kocak banget ekspresinya!',
        'Ini kucing apa benang kusut yang abis diacak-acak anak kucing? Tapi garis grafiknya yang anjlok kerasa banget deritanya!',
      ],
      colorful: [
        'Presentasi saham anjlok tapi warnanya ceria banget—ini namanya toxic positivity level CEO kucing!',
        'Investor langsung bingung: "Ini rugi kok warna slide-nya kayak ulang tahun?" Klasik Duta banget!',
      ],
      solid: [
        'Dasinya udah kelihatan wibawa sih, walau muka kucingnya lebih mirip roti tawar berkumis. Tetap semangat Pak Bos!',
        'Grafik anjloknya realistis banget bikin trauma! Kucingnya kayak nanya "Gaji bulan ini aman kan?" 😂',
      ],
    },
  },
  {
    id: 'cre-drw-l2-v2',
    level: 2,
    title: 'Alien Syok Lihat Sambal',
    prompt: 'Gambar alien mendarat di warung bakso dan kaget lihat botol saos sambal!',
    objectiveNote: 'Minimal 4 goresan ekspresif.',
    minStrokes: 4,
    timeLimitSeconds: 60,
    roasts: {
      minimal: [
        'Alien-nya langsung pulang ke planet asal saking pedesnya ya? Kok nyaris nggak ada orangnya di kanvas?!',
        'Warung baksonya tutup atau Duta lupa gambar mangkoknya? 😂',
      ],
      messy: [
        'Waduh saosnya meledak ke mana-mana ya Duta?! Alien-nya langsung trauma nggak jadi invasi bumi!',
        'Ini adegan warung bakso apa lokasi tabrakan UFO? Chaos banget tapi jujur bikin ngakak!',
      ],
      colorful: [
        'Botol saosnya neon banget—pantes alien-nya kaget, dikira bahan bakar pesawat luar angkasa!',
        'Warna baksonya aja curiga itu terbuat dari apa, tapi komposisinya seru parah!',
      ],
      solid: [
        'Alien-nya kelihatan beneran bingung sih—antara bingung sama sambel atau bingung kenapa kepalanya agak miring gitu 😂',
        'Botol saosnya mirip roket nyasar tapi pesannya nyampe! Abang baksonya pasti bangga.',
      ],
    },
  },
  {
    id: 'cre-drw-l3-v1',
    level: 3,
    title: 'Ayam Jago Naik Skateboard',
    prompt: 'Gambar ayam jago pakai kacamata hitam ngebut naik skateboard dikejar deadline!',
    objectiveNote: 'Minimal 5 goresan sebelum waktu habis.',
    minStrokes: 5,
    timeLimitSeconds: 65,
    roasts: {
      minimal: [
        'Ayamnya udah lari kecepetan sampe tinggal bayangannya doang di layar?! Kok sepi amat Duta?',
        'Ini skateboard-nya doang yang ketinggalan, ayamnya udah duluan nyampe kantor ya?',
      ],
      messy: [
        'Ngebut banget sampe garis-garisnya keseret angin semua! Ayamnya kayak habis nabrak papan deadline!',
        'Jujur Duta, ini ayam jago apa kemoceng naik papan setrika? Tapi energi paniknya kerasa banget!',
      ],
      colorful: [
        'Ayam paling nyentrik se-kompleks! Kacamata hitamnya udah oke, tapi bulunya kayak habis kecebur cat warna!',
        'Tony Hawk aja nggak siap lihat ayam se-meriah ini meluncur di jalanan!',
      ],
      solid: [
        'Keren! Gayanya udah kayak ayam preman tapi kakinya agak mencurigakan nempel di skateboard-nya 😂',
        'Kacamata hitamnya nambah aura +100, walau jenggernya agak mirip garpu bengkok. Good job temenku!',
      ],
    },
  },
  {
    id: 'cre-drw-l3-v2',
    level: 3,
    title: 'Gurita Multitasking Ngopi',
    prompt: 'Gambar gurita dengan banyak tentakel: nyeduh kopi, megang HP, dan ngetik laptop barengan!',
    objectiveNote: 'Minimal 5 goresan.',
    minStrokes: 5,
    timeLimitSeconds: 65,
    roasts: {
      minimal: [
        'Ini guritanya cuma punya 2 tangan ya? Sisa tentakelnya lagi cuti atau kepotong anggaran?!',
        'Multitasking gimana kalau laptop sama kopinya aja belum kelihatan, Duta 😅',
      ],
      messy: [
        'Tentakelnya belibet semua kayak kabel charger di tas! Relatable banget sih buat yang sering lembur!',
        'Bila nggak bisa bedain mana tentakel, mana kabel WiFi, mana kopi yang tumpah—tapi persis menggambarkan hari Senin!',
      ],
      colorful: [
        'Guritanya warna-warni kayak stres tapi tetap estetik! Pasti minum kopinya kebanyakan gula nih!',
        'Kayak poster konser indie tapi judulnya "Deadline Jam 5 Sore"! Lucu banget!',
      ],
      solid: [
        'Tentakelnya udah rame sih, walau kepalanya agak mirip bawang merah yang kurang tidur 😂',
        'Kopi sama laptopnya masuk akal, cuma kasihan guritanya kayak butuh liburan tahunan!',
      ],
    },
  },
  {
    id: 'cre-drw-l4-v1',
    level: 4,
    title: 'One-Line: Paus Pakai Payung',
    prompt: 'Gambar ikan paus bawa payung biar nggak kehujanan — DALAM 1 GARIS KONTINU SAJA!',
    objectiveNote: 'Tepat 1 tarikan garis panjang tanpa putus sebelum waktu habis!',
    minStrokes: 1,
    timeLimitSeconds: 60,
    singleStrokeOnly: true,
    roasts: {
      minimal: [
        'Loh baru nyentuh kanvas udah diangkat?! Itu paus apa butiran debu nyasar di lautan?! 😂',
        'Garisnya pendek amat, pausnya baru muncul sirip ujung doang udah tenggelam lagi!',
      ],
      messy: [
        'Satu garisnya muter-muter kayak benang kusut! Pausnya kayak masuk mesin cuci, tapi salut udah nggak putus!',
        'Wah payungnya nyatu sama buntut pausnya jadi kayak ubur-ubur kejepit! Kocak parah!',
      ],
      colorful: [
        'Hebat sih 1 garis kontinu, walau pausnya kelihatan kayak terong lagi bawa jamur raksasa!',
        'Logika paus takut kehujanan di laut aja udah aneh, ditambah bentuk garis satu ini makin absurd!',
      ],
      solid: [
        'Tantangan 1 garis emang kejam sih! Pausnya agak gepeng kayak sandal jepit, tapi payungnya kebaca kok 😂',
        'Sebagai temen Bila apresiasi banget usahanya nggak ngangkat jari, walau hasilnya mirip kecebong megang antena!',
      ],
    },
  },
  {
    id: 'cre-drw-l4-v2',
    level: 4,
    title: 'Cumi-Cumi Jadi DJ Dangdut',
    prompt: 'Gambar cumi-cumi pakai headphone jadi DJ di panggung konser bawah laut!',
    objectiveNote: 'Minimal 5 goresan kreatif.',
    minStrokes: 5,
    timeLimitSeconds: 70,
    roasts: {
      minimal: [
        'Konsernya batal ya Duta? DJ cumi-cuminya nggak datang, cuma ada meja kosong doang!',
        'Penonton ikan teri udah nungguin tapi DJ-nya baru kebentuk setengah kepala doang 😂',
      ],
      messy: [
        'Tarik mang! Tentakelnya joget semua sampe garis panggungnya ikut goyang gempa bumi!',
        'Ini cumi-cumi apa mie instan jatuh di meja mixer? Energi pantura bawah lautnya kerasa banget!',
      ],
      colorful: [
        'Lampu disko bawah lautnya silau banget! Cumi-cuminya beneran siap bikin ikan paus goyang koplo!',
        'Palette-nya meriah kayak panggung hajatan di dasar Samudra Pasifik!',
      ],
      solid: [
        'Headphone-nya pas banget nempel di kepala cumi yang agak lonjong kayak peluru itu 😂 gokil Duta!',
        'Meja DJ-nya dapet, cuminya dapet, tinggal undang udang buat jadi MC-nya!',
      ],
    },
  },
  {
    id: 'cre-drw-l5-v1',
    level: 5,
    title: 'Superhero 3-Kata Gila',
    prompt: 'Gabungkan 3 benda ini jadi SATU karakter superhero nyeleneh: KACAMATA • KOMPOR • PISANG!',
    objectiveNote: 'Minimal 6 goresan detail sebelum timer habis.',
    minStrokes: 6,
    timeLimitSeconds: 75,
    roasts: {
      minimal: [
        'Superhero-nya lagi mode menghilang ya Duta? Mana kompor sama pisangnya?! Cuma ada coretan misterius!',
        'Penjahatnya ketawa duluan kalau superhero-nya masih berupa sketsa setengah jadi gini 😂',
      ],
      messy: [
        'Kompornya meledak bareng pisangnya ya?! Ini superhero atau korban eksperimen dapur gagal?!',
        'Kacau abis! Kacamata nempel di kompor atau pisang yang lagi masak? Marvel aja nyerah bacanya!',
      ],
      colorful: [
        'Desain kostum paling berani abad ini! Warna pisangnya menyala bersama api kompor biru!',
        'Kapten Pisang Bakar Berkacamata! Kekuatan supernya: bikin lapar musuh tengah malam!',
      ],
      solid: [
        'Kombinasinya masuk akal dengan cara yang paling nggak masuk akal! Jujur ini layak jadi maskot warkop 😂',
        'Pisang pakai kacamata berdiri di atas kompor—agak ngakak lihat proporsinya tapi kreatif pol!',
      ],
    },
  },
  {
    id: 'cre-drw-l5-v2',
    level: 5,
    title: 'Bila Ngakak Guling-Guling',
    prompt: 'Gambar ekspresi Bila lagi ketawa ngakak guling-guling lihat semua gambar Duta sebelumnya!',
    objectiveNote: 'Minimal 6 goresan ekspresif.',
    minStrokes: 6,
    timeLimitSeconds: 75,
    roasts: {
      minimal: [
        'Loh kok Bila-nya datar banget, kayak lagi nahan ngantuk bukan ngakak! Kurang niat ah gambarin temen sendiri 😤😂',
        'Ini Bila atau emotikon setengah mateng? Tambahin garis ketawanya dong!',
      ],
      messy: [
        'HAHAHA ini Bila ketawa atau kesambet angin puyuh?! Rambut sama mukanya nyatu semua kayak gulungan benang!',
        'Guling-gulingnya terlalu kenceng sampe mukanya ketuker sama kakinya ya Duta?! Ngakak beneran jadinya!',
      ],
      colorful: [
        'Bila kelihatan heboh dan ceria banget—walau jujur agak mirip badut ulang tahun versi warna-warni 😂',
        'Aura ketawanya nyebar ke seluruh layar! Warnanya rame kayak isi pikiran Bila pas lagi usilin Duta!',
      ],
      solid: [
        'Oke jujur... pipi Bila dibikin agak tembem di sini ya?! Awas ya Duta! Tapi ekspresi ngakaknya dapet banget sih 😂',
        'Nah gini dong, kelihatan banget bahagianya Bila abis nge-roast karya-karya Duta! Temen sejati emang!',
      ],
    },
  },
];

// CREATIVE CORNER: STORY BUILDER PROMPTS
export interface StoryPromptConfig {
  id: string;
  level: 1 | 2 | 3 | 4 | 5;
  title: string;
  mode: 'combo-select' | 'keywords-write';
  promptText: string;
  characters?: string[];
  objects?: string[];
  locations?: string[];
  requiredWords?: string[];
  starterText?: string;
  minWordCount: number;
}

export const STORY_BUILDER_PROMPTS: StoryPromptConfig[] = [
  {
    id: 'cre-sto-l1-v1', level: 1, title: 'Rektor Berkumis', mode: 'combo-select',
    promptText: 'Pilih karakter dan lokasi, lalu lengkapi kalimat pembuka cerita singkatnya!',
    characters: ['Seekor kucing berkacamata', 'Mesin kopi yang sok bijak', 'Mahasiswa tingkat akhir'],
    locations: ['di ruang rapat rektorat', 'di dalam lift yang berhenti', 'di kedai kopi jam 2 pagi'],
    minWordCount: 5,
  },
  {
    id: 'cre-sto-l1-v2', level: 1, title: 'Kandidat Dingin', mode: 'combo-select',
    promptText: 'Pilih tokoh tak terduga & lokasi kampanyenya, lalu tulis penutup kalimat!',
    characters: ['Sebuah kulkas dua pintu', 'Hantu yang takut gelap', 'Ayam berdasi'],
    locations: ['di panggung debat publik', 'di kantor HRD startup', 'di stasiun kereta malam'],
    minWordCount: 5,
  },
  {
    id: 'cre-sto-l2-v1', level: 2, title: 'Tiga Unsur Aneh', mode: 'combo-select',
    promptText: 'Gabungkan karakter, objek, dan latar menjadi satu premis cerita dewasa yang kocak.',
    characters: ['Duta yang bangun sebagai kentang berbicara', 'Bila yang nyasar ke semesta paralel', 'Alien manajer HR baru'],
    objects: ['membawa surat resign', 'memegang charger rusak', 'mengirim email misterius'],
    locations: ['saat meeting Senin pagi', 'di antrean kasir minimarket', 'di balkon apartemen'],
    minWordCount: 7,
  },
  {
    id: 'cre-sto-l2-v2', level: 2, title: 'Nasihat Mesin Kopi', mode: 'combo-select',
    promptText: 'Rangkai kombinasi karakter, objek, dan latar jadi pembuka cerita singkat!',
    characters: ['Karyawan kurang tidur', 'Kucing konsultan IT', 'Bila versi detektif'],
    objects: ['secangkir espresso ganda', 'laporan PDF 90 halaman', 'kunci kantor cadangan'],
    locations: ['di pantry kantor', 'di perpustakaan tengah malam', 'di bandara yang delay'],
    minWordCount: 7,
  },
  {
    id: 'cre-sto-l3-v1', level: 3, title: 'Tiga Kata Acak I', mode: 'keywords-write',
    promptText: 'Tulis cerita singkat (min. 10 kata) yang WAJIB memuat ketiga kata ini:',
    requiredWords: ['deadline', 'kentang', 'wifi'],
    minWordCount: 10,
  },
  {
    id: 'cre-sto-l3-v2', level: 3, title: 'Tiga Kata Acak II', mode: 'keywords-write',
    promptText: 'Tulis cerita singkat (min. 10 kata) yang WAJIB memuat ketiga kata ini:',
    requiredWords: ['kopi', 'alien', 'gaji'],
    minWordCount: 10,
  },
  {
    id: 'cre-sto-l4-v1', level: 4, title: 'Plot Twist Email Besok', mode: 'keywords-write',
    promptText: 'Lanjutkan premis berikut dengan plot twist tak terduga (min. 12 kata & wajib pakai kata "ternyata"):',
    starterText: 'Pukul 23.59, Duta menerima email dari masa depan yang memprediksi kejadian besok pagi. Namun saat dibaca sampai bawah...',
    requiredWords: ['ternyata'],
    minWordCount: 12,
  },
  {
    id: 'cre-sto-l4-v2', level: 4, title: 'Plot Twist Hantu Penakut', mode: 'keywords-write',
    promptText: 'Lanjutkan kisah berikut dengan twist lucu (min. 12 kata & wajib pakai kata "akhirnya"):',
    starterText: 'Seekor hantu yang takut gelap akhirnya menyalakan lampu ruang tamu dan meminta Duta menemaninya lembur...',
    requiredWords: ['akhirnya'],
    minWordCount: 12,
  },
  {
    id: 'cre-sto-l5-v1', level: 5, title: 'Saga Lima Elemen I', mode: 'keywords-write',
    promptText: 'Bangun cerita pendek utuh (min. 16 kata) yang menggabungkan KELIMA elemen acak ini:',
    requiredWords: ['duta', 'bila', 'kulkas', 'penalti', 'rahasia'],
    minWordCount: 16,
  },
  {
    id: 'cre-sto-l5-v2', level: 5, title: 'Saga Lima Elemen II', mode: 'keywords-write',
    promptText: 'Bangun cerita pendek utuh (min. 16 kata) yang menggabungkan KELIMA elemen acak ini:',
    requiredWords: ['rektor', 'kucing', 'kopi', 'sandi', 'senja'],
    minWordCount: 16,
  },
];
