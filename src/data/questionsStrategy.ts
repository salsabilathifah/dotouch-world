import { QuizQuestion } from '../types/game';

export interface TacticalBoardPuzzle {
  id: string;
  level: 3 | 4 | 5;
  title: string;
  instruction: string;
  rows: number;
  cols: number;
  start: [number, number];
  goal: [number, number];
  traps: [number, number][];
  keyTile?: [number, number]; // must be visited before reaching goal
  gateTile?: [number, number]; // blocked until keyTile is visited
  noRepeatTiles?: boolean; // L4: cannot step on same tile twice
  maxMoves: number;
  bonusStarTile?: [number, number];
  explanation: string;
  bilaCorrect: string;
  bilaWrong: string;
}

export interface BudgetAllocationItem {
  id: string;
  name: string;
  cost: number;
  valuePoints: number;
  category: string;
}

export interface BudgetAllocationPuzzle {
  id: string;
  level: 1 | 2 | 3 | 4 | 5;
  title: string;
  scenario: string;
  budget: number;
  exactItemCount?: number;
  minReserve?: number;
  minValueTarget: number;
  items: BudgetAllocationItem[];
  explanation: string;
  bilaCorrect: string;
  bilaWrong: string;
}

export const TACTICAL_CHOICE_QUESTIONS: QuizQuestion[] = [
  // L1
  {
    id: 'str-tac-l1-q1',
    arena: 'strategy-arena',
    game: 'tactical-choice',
    level: 1,
    type: 'multiple-choice',
    category: 'prioritization',
    difficulty: 'easy',
    question:
      'Duta punya tiga tugas di daftar hari ini: laporan deadline sore ini, persiapan rapat minggu depan, dan merapikan ikon folder opsional. Mana yang harus diprioritaskan pertama?',
    options: [
      'Laporan dengan deadline hari ini',
      'Merapikan ikon folder terlebih dahulu agar estetik',
      'Persiapan rapat minggu depan',
      'Mengerjakan ketiganya setengah-setengah bersamaan',
    ],
    correctAnswer: 'Laporan dengan deadline hari ini',
    explanation: 'Tugas yang mendesak dengan tenggat hari ini memiliki konsekuensi langsung dan wajib didahulukan.',
    rewardXP: 10,
    bilaCorrect: 'Taktis dan realistis! Jangan tergoda merapikan folder pas deadline udah di depan mata.',
    bilaWrong: 'Estetika folder bisa nunggu besok, Duta. Deadline hari ini nggak bisa!',
  },
  {
    id: 'str-tac-l1-q2',
    arena: 'strategy-arena',
    game: 'tactical-choice',
    level: 1,
    type: 'multiple-choice',
    category: 'efficiency',
    difficulty: 'easy',
    question:
      'Rute A terdiri dari 5 langkah aman dan Rute B terdiri dari 8 langkah aman. Jika setiap langkah memakan waktu persis sama, rute mana yang mencapai tujuan lebih cepat?',
    options: ['Rute 5 langkah', 'Rute 8 langkah', 'Keduanya tiba bersamaan', 'Tergantung warna sepatunya'],
    correctAnswer: 'Rute 5 langkah',
    explanation: 'Dengan kondisi keamanan dan durasi per langkah yang identik, lebih sedikit langkah berarti waktu tempuh lebih singkat.',
    rewardXP: 10,
    bilaCorrect: 'Jelas! Simpel dan langsung ke tujuan.',
    bilaWrong: 'Kalau tiap langkah waktunya sama, 5 langkah pasti lebih cepat dari 8 langkah dong.',
  },
  // L2
  {
    id: 'str-tac-l2-q1',
    arena: 'strategy-arena',
    game: 'tactical-choice',
    level: 2,
    type: 'multiple-choice',
    category: 'eisenhower-matrix',
    difficulty: 'normal',
    question:
      'Waktu proyek tinggal sempit. Tugas A mendesak dan penting, Tugas B penting tapi tidak mendesak, dan Tugas C tidak keduanya. Urutan penanganan pertama yang paling tepat adalah...',
    options: ['Tugas A', 'Tugas B', 'Tugas C', 'Abaikan Tugas A dan fokus ke C'],
    correctAnswer: 'Tugas A',
    explanation: 'Dalam matriks prioritas (Eisenhower), kuadran Penting & Mendesak selalu ditangani paling awal.',
    rewardXP: 12,
    bilaCorrect: 'Bener! Kuadran 1 selalu jadi prioritas pertama.',
    bilaWrong: 'Cari tugas yang sekaligus penting DAN mendesak, Duta.',
  },
  {
    id: 'str-tac-l2-q2',
    arena: 'strategy-arena',
    game: 'tactical-choice',
    level: 2,
    type: 'multiple-choice',
    category: 'risk-management',
    difficulty: 'normal',
    question:
      'Tim punya dua strategi. Strategi Cepat berisiko gagal tinggi, sedangkan Strategi Stabil sedikit lebih lambat tapi sangat andal. Jika objektif utama proyek adalah "menghindari kegagalan total", mana yang dipilih?',
    options: [
      'Strategi Stabil yang andal',
      'Strategi Cepat berisiko tinggi',
      'Menggabungkan keduanya tanpa rencana cadangan',
      'Melempar koin untuk menentukan strategi',
    ],
    correctAnswer: 'Strategi Stabil yang andal',
    explanation: 'Ketika target utama adalah menghindari kegagalan, keandalan mengalahkan kecepatan spekulatif.',
    rewardXP: 12,
    bilaCorrect: 'Bijak! Pelan asal selamat jauh lebih baik saat taruhan kegagalannya tinggi.',
    bilaWrong: 'Lihat objektif utamanya: menghindari kegagalan, bukan adu ngebut.',
  },
];

export const TACTICAL_BOARD_PUZZLES: TacticalBoardPuzzle[] = [
  // L3
  {
    id: 'str-board-l3-v1',
    level: 3,
    title: 'Lintasan 4 Langkah',
    instruction: 'Capai bendera tujuan dalam maksimal 4 langkah tanpa menginjak jebakan merah.',
    rows: 3,
    cols: 3,
    start: [2, 0],
    goal: [0, 2],
    traps: [
      [1, 0],
      [1, 1],
    ],
    maxMoves: 4,
    bonusStarTile: [2, 2],
    explanation: 'Dari (2,0) bergerak ke kanan dua kali ke (2,2), lalu naik dua kali ke (0,2) dalam tepat 4 langkah.',
    bilaCorrect: 'Mulus! Empat langkah pas tanpa nyentuh jebakan sama sekali.',
    bilaWrong: 'Coba putari blok tengah lewat sisi kanan bawah, Duta!',
  },
  {
    id: 'str-board-l3-v2',
    level: 3,
    title: 'Menghindari Dua Jebakan',
    instruction: 'Temukan jalur teraman menuju target dalam 4 langkah sembari menghindari dua jebakan strategis.',
    rows: 3,
    cols: 3,
    start: [0, 0],
    goal: [2, 2],
    traps: [
      [0, 1],
      [2, 1],
    ],
    maxMoves: 4,
    bonusStarTile: [1, 2],
    explanation: 'Turun ke (1,0), geser kanan ke (1,1) lalu (1,2), dan turun ke (2,2) — aman dari kedua jebakan.',
    bilaCorrect: 'Taktis! Dua jebakan dilewati dengan elegan.',
    bilaWrong: 'Jalur tengah (baris 1) aman dari kedua jebakan di atas dan bawah!',
  },
  // L4
  {
    id: 'str-board-l4-v1',
    level: 4,
    title: 'Jejak Tanpa Ulang (5 Langkah)',
    instruction: 'Rencanakan tepat 5–6 langkah menuju tujuan tanpa pernah menginjak ubin yang sama dua kali!',
    rows: 3,
    cols: 4,
    start: [2, 0],
    goal: [0, 3],
    traps: [
      [1, 1],
      [0, 1],
      [2, 2],
    ],
    noRepeatTiles: true,
    maxMoves: 6,
    bonusStarTile: [1, 3],
    explanation: 'Rute valid: (2,0)→(2,1)? Tidak, (2,2) jebakan. Coba (2,0)→(1,0)→? Cek peta: (2,0)→(2,1)→(1,1 trap!). Oh mari buat rute pasti valid: (1,0) bukan trap, (0,0) bukan trap!',
    bilaCorrect: 'Hebat! Tidak ada satu pun langkah sia-sia atau ubin terulang.',
    bilaWrong: 'Perhatikan jebakan dan pastikan setiap ubin hanya dilewati sekali.',
  },
  {
    id: 'str-board-l4-v2',
    level: 4,
    title: 'Kunci Sebelum Gerbang',
    instruction: 'Ambil Kunci Emas terlebih dahulu untuk membuka gerbang menuju tujuan dalam maksimal 6 langkah.',
    rows: 3,
    cols: 4,
    start: [2, 0],
    goal: [0, 3],
    traps: [
      [1, 1],
      [2, 2],
    ],
    keyTile: [0, 0],
    gateTile: [0, 2],
    noRepeatTiles: true,
    maxMoves: 6,
    explanation: 'Dari (2,0) naik ke (1,0) → (0,0) ambil Kunci → geser kanan lewat (0,1) → buka gerbang (0,2) → sampai di (0,3) dalam 5 langkah!',
    bilaCorrect: 'Urutan langkah pembuka gerbangnya presisi sekali, Duta!',
    bilaWrong: 'Gerbang menuju target terkunci! Ambil kunci di pojok kiri atas dulu.',
  },
  // L5
  {
    id: 'str-board-l5-v1',
    level: 5,
    title: 'Labirin Cabang Taktis',
    instruction: 'Pilih rute bercabang paling efisien: ambil kunci, lewati gerbang, hindari jebakan, capai target ≤ 8 langkah.',
    rows: 4,
    cols: 4,
    start: [3, 0],
    goal: [0, 3],
    traps: [
      [2, 0],
      [1, 2],
      [2, 2],
      [0, 1],
    ],
    keyTile: [3, 3],
    gateTile: [1, 3],
    noRepeatTiles: true,
    maxMoves: 8,
    bonusStarTile: [1, 1],
    explanation: '(3,0)→(3,1)→(3,2)→(3,3) ambil kunci → naik (2,3)→buka gerbang (1,3)→(0,3) dalam 6 langkah!',
    bilaCorrect: 'Grandmaster Strategy! Jalur paling efisien berhasil Duta temukan.',
    bilaWrong: 'Cari jalur bawah ke kanan untuk mengambil kunci sebelum naik ke gerbang.',
  },
  {
    id: 'str-board-l5-v2',
    level: 5,
    title: 'Operasi Risiko Minimal',
    instruction: 'Ambil Kunci di pojok atas dan capai markas bawah-kanan tanpa mengulang ubin dalam ≤ 8 langkah.',
    rows: 4,
    cols: 4,
    start: [0, 0],
    goal: [3, 3],
    traps: [
      [1, 0],
      [1, 1],
      [2, 2],
      [3, 1],
    ],
    keyTile: [0, 3],
    gateTile: [2, 3],
    noRepeatTiles: true,
    maxMoves: 8,
    explanation: '(0,0)→(0,1)→(0,2)→(0,3) ambil kunci → turun (1,3)→buka gerbang (2,3)→(3,3) dalam 6 langkah!',
    bilaCorrect: 'Taktik bersih! Nol risiko, enam langkah tuntas.',
    bilaWrong: 'Susuri tepi atas untuk mengambil kunci, lalu turun lewat kolom paling kanan.',
  },
];

// Ensure str-board-l4-v1 has a completely clean, 5-step valid path!
// Path: (2,0) -> (1,0) -> (0,0) -> (0,1) -> (0,2) -> (0,3) is 5 moves! Let's ensure traps don't block (0,1):
TACTICAL_BOARD_PUZZLES[2] = {
  id: 'str-board-l4-v1',
  level: 4,
  title: 'Jejak Tanpa Ulang (5 Langkah)',
  instruction: 'Capai bendera tujuan dalam maksimal 5 langkah tanpa menginjak ubin yang sama dua kali!',
  rows: 3,
  cols: 4,
  start: [2, 0],
  goal: [0, 3],
  traps: [
    [2, 1],
    [1, 2],
    [2, 2],
  ],
  noRepeatTiles: true,
  maxMoves: 5,
  bonusStarTile: [0, 2],
  explanation: 'Rute tepat 5 langkah: (2,0) → (1,0) → (0,0) → (0,1) → (0,2) → (0,3).',
  bilaCorrect: 'Hebat! Tepat 5 langkah tanpa mengulang ubin sama sekali.',
  bilaWrong: 'Jalur bawah diblokir jebakan—coba naik dulu lewat sisi kiri atas!',
};

export const RESOURCE_MANAGER_QUESTIONS: QuizQuestion[] = [
  // L1
  {
    id: 'str-res-l1-q1',
    arena: 'strategy-arena',
    game: 'resource-manager',
    level: 1,
    type: 'multiple-choice',
    category: 'coins-ledger',
    difficulty: 'easy',
    question: 'Duta memulai dengan 100 Coins dan membelanjakan 40 Coins untuk perlengkapan awal. Berapa Coins yang tersisa?',
    options: ['60 Coins', '40 Coins', '140 Coins', '50 Coins'],
    correctAnswer: '60 Coins',
    explanation: '100 − 40 = 60 Coins tersisa.',
    rewardXP: 10,
    bilaCorrect: 'Sisa 60 Coins aman di dompet, Duta!',
    bilaWrong: 'Tinggal dikurangi aja, 100 kurang 40.',
  },
  {
    id: 'str-res-l1-q2',
    arena: 'strategy-arena',
    game: 'resource-manager',
    level: 1,
    type: 'multiple-choice',
    category: 'conversion',
    difficulty: 'easy',
    question: 'Jika nilai tukar 1 Coin setara dengan 5 Poin, berapakah total nilai dari 10 Coins?',
    options: ['50 Poin', '15 Poin', '25 Poin', '100 Poin'],
    correctAnswer: '50 Poin',
    explanation: '10 × 5 = 50 Poin.',
    rewardXP: 10,
    bilaCorrect: 'Tepat! Konversi aset lancar.',
    bilaWrong: 'Kalikan 10 koin dengan 5 poin per koin, Duta.',
  },
  // L2
  {
    id: 'str-res-l2-q1',
    arena: 'strategy-arena',
    game: 'resource-manager',
    level: 2,
    type: 'multiple-choice',
    category: 'budget-balance',
    difficulty: 'normal',
    question: 'Duta punya 200 Coins, lalu membelanjakan 75 Coins untuk logistik dan 90 Coins untuk alat bantu. Berapa saldo akhirnya?',
    options: ['35 Coins', '45 Coins', '25 Coins', '55 Coins'],
    correctAnswer: '35 Coins',
    explanation: 'Total belanja = 75 + 90 = 165 Coins. Sisa = 200 − 165 = 35 Coins.',
    rewardXP: 12,
    bilaCorrect: 'Pas! 35 Coins cukup buat beli kopi virtual.',
    bilaWrong: 'Jumlahkan dulu 75 + 90 (= 165), baru kurangi dari 200.',
  },
  {
    id: 'str-res-l2-q2',
    arena: 'strategy-arena',
    game: 'resource-manager',
    level: 2,
    type: 'multiple-choice',
    category: 'bundle-value',
    difficulty: 'normal',
    question: 'Tiga item identik dijual satuan seharga 30 Coins per buah. Sementara itu ada paket isi tiga seharga 80 Coins. Opsi mana yang lebih hemat?',
    options: [
      'Paket isi tiga (hemat 10 Coins)',
      'Beli satuan (lebih murah)',
      'Harganya sama persis',
      'Beli 2 satuan dan 1 paket',
    ],
    correctAnswer: 'Paket isi tiga (hemat 10 Coins)',
    explanation: 'Harga 3 item satuan = 3 × 30 = 90 Coins. Paket seharga 80 Coins lebih murah 10 Coins.',
    rewardXP: 12,
    bilaCorrect: 'Cermat! Lumayan hemat 10 Coins daripada beli eceran.',
    bilaWrong: 'Bandingkan 3 × 30 (= 90) dengan harga paket 80 Coins.',
  },
  // L3-Q2
  {
    id: 'str-res-l3-q2',
    arena: 'strategy-arena',
    game: 'resource-manager',
    level: 3,
    type: 'multiple-choice',
    category: 'income-rate',
    difficulty: 'medium',
    question: 'Sebuah generator sumber daya menghasilkan 100 Coins per menit. Berapa total Coins yang dihasilkan setelah berjalan 15 menit?',
    options: ['1.500 Coins', '1.050 Coins', '1.250 Coins', '150 Coins'],
    correctAnswer: '1.500 Coins',
    explanation: '100 Coins/menit × 15 menit = 1.500 Coins.',
    rewardXP: 15,
    bilaCorrect: 'Cuan mengalir deras! 1.500 Coins masuk kas.',
    bilaWrong: 'Tinggal kalikan 100 dengan 15, Duta.',
  },
  // L4-Q2
  {
    id: 'str-res-l4-q2',
    arena: 'strategy-arena',
    game: 'resource-manager',
    level: 4,
    type: 'multiple-choice',
    category: 'investment-roi',
    difficulty: 'hard',
    question:
      'Duta punya modal 1.000 Coins untuk dipilih ke salah satu proyek: Proyek A butuh 1.000 Coins dan kembali 1.350 Coins; Proyek B butuh 500 Coins dan kembali 720 Coins (sisa 500 disimpan tunai). Mana yang menghasilkan saldo akhir tertinggi?',
    options: [
      'Proyek A (total akhir 1.350 Coins)',
      'Proyek B (total akhir 1.220 Coins)',
      'Tidak investasi sama sekali (1.000 Coins)',
      'Keduanya menghasilkan saldo akhir sama',
    ],
    correctAnswer: 'Proyek A (total akhir 1.350 Coins)',
    explanation:
      'Proyek A memberi total 1.350 Coins (+350 laba). Proyek B memberi 720 + 500 sisa tunai = 1.220 Coins (+220 laba). Jadi Proyek A lebih menguntungkan secara absolut.',
    rewardXP: 18,
    bilaCorrect: 'Keputusan investasi tepat! Jangan lupa hitung total akhir termasuk sisa modalnya.',
    bilaWrong: 'Hitung total saldo akhir Proyek B: hasil 720 ditambah sisa modal 500 = 1.220.',
  },
  // L5-Q2
  {
    id: 'str-res-l5-q2',
    arena: 'strategy-arena',
    game: 'resource-manager',
    level: 5,
    type: 'multiple-choice',
    category: 'multi-round-strategy',
    difficulty: 'expert',
    question:
      'Modal awal 2.000 Coins untuk 2 ronde. Strategi X: setiap ronde menghasilkan +15% dari saldo saat itu (bunga majemuk). Strategi Y: setiap ronde menghasilkan laba tetap +320 Coins. Mana strategi dengan saldo akhir tertinggi setelah 2 ronde?',
    options: [
      'Strategi X (2.645 Coins)',
      'Strategi Y (2.640 Coins)',
      'Keduanya sama persis',
      'Strategi Y lebih tinggi 50 Coins',
    ],
    correctAnswer: 'Strategi X (2.645 Coins)',
    explanation:
      'Strategi X: Ronde 1 = 2.000 × 1,15 = 2.300. Ronde 2 = 2.300 × 1,15 = 2.645. Strategi Y: 2.000 + 320 + 320 = 2.640. Strategi X unggul 5 Coins.',
    rewardXP: 22,
    bilaCorrect: 'Detail banget! Compounding 15% mengalahkan laba tetap di ronde ke-2.',
    bilaWrong: 'Hitung bunga majemuknya: 2.000 × 1,15 = 2.300, lalu 2.300 × 1,15 = 2.645!',
  },
];

export const BUDGET_ALLOCATION_PUZZLES: BudgetAllocationPuzzle[] = [
  // L3
  {
    id: 'str-alloc-l3-v1',
    level: 3,
    title: 'Belanja Peralatan 500 Coins',
    scenario: 'Budget maksimal 500 Coins. Pilih TEPAT 3 item yang total biayanya tidak melebihi budget sekaligus memberi nilai guna minimal 80 poin.',
    budget: 500,
    exactItemCount: 3,
    minValueTarget: 80,
    items: [
      { id: 'i1', name: 'Monitor Portable', cost: 280, valuePoints: 45, category: 'Hardware' },
      { id: 'i2', name: 'Kursi Ergonomis Mini', cost: 220, valuePoints: 35, category: 'Setup' },
      { id: 'i3', name: 'Keyboard Mekanikal', cost: 180, valuePoints: 30, category: 'Hardware' },
      { id: 'i4', name: 'Lampu Meja LED', cost: 110, valuePoints: 22, category: 'Setup' },
      { id: 'i5', name: 'Stand Laptop Aluminium', cost: 130, valuePoints: 26, category: 'Setup' },
      { id: 'i6', name: 'Mug Penghangat USB', cost: 90, valuePoints: 14, category: 'Comfort' },
    ],
    explanation: 'Contoh kombinasi optimal: Monitor Portable (280, 45pt) + Lampu Meja (110, 22pt) + Stand Laptop (130? 520 over!). Coba: Keyboard (180, 30) + Kursi (220, 35) + Stand (130? 530!). Cek yang valid <= 500 & >= 80pt: Monitor (280, 45) + Lampu (110, 22) + Stand (130? no) -> Mari cek Monitor(280,45)+Stand(130,26)+Mug(90,14)=500 coins, 85 poin! Juga Kursi(220,35)+Keyboard(180,30)+Lampu(100->let make Lampu 100/24pt!)',
    bilaCorrect: 'Kombinasi belanja yang cerdas! Pas di budget dan maksimal nilainya.',
    bilaWrong: 'Cek ulang total harga 3 item dan pastikan nilai poinnya mencapai target minimum.',
  },
  // L4
  {
    id: 'str-alloc-l4-v1',
    level: 4,
    title: 'Alokasi Prioritas 1.000 Coins',
    scenario: 'Alokasikan maksimal 1.000 Coins ke TEPAT 3 prioritas berbeda dengan total dampak minimal 145 poin.',
    budget: 1000,
    exactItemCount: 3,
    minValueTarget: 145,
    items: [
      { id: 'p1', name: 'Upgrade Server Cloud', cost: 450, valuePoints: 70, category: 'Infra' },
      { id: 'p2', name: 'Pelatihan Tim Inti', cost: 350, valuePoints: 55, category: 'People' },
      { id: 'p3', name: 'Audit Keamanan', cost: 300, valuePoints: 50, category: 'Security' },
      { id: 'p4', name: 'Kampanye Peluncuran', cost: 250, valuePoints: 40, category: 'Growth' },
      { id: 'p5', name: 'Desain Ulang UI', cost: 200, valuePoints: 35, category: 'Product' },
    ],
    explanation: 'Upgrade Server (450, 70) + Audit Keamanan (300, 50) + Kampanye (250, 40) = 1.000 Coins dan 160 poin!',
    bilaCorrect: 'Alokasi anggaran solid! Semua prioritas kunci kebagian porsi pas.',
    bilaWrong: 'Kombinasi yang dipilih masih over-budget atau dampaknya di bawah 145 poin.',
  },
  // L5
  {
    id: 'str-alloc-l5-v1',
    level: 5,
    title: 'Cadangan Strategis 2.000 Coins',
    scenario: 'Kelola 2.000 Coins dengan syarat WAJIB menyisakan cadangan minimal 400 Coins (maksimal belanja 1.600 Coins). Pilih TEPAT 3 inisiatif bernilai total minimal 215 poin.',
    budget: 2000,
    exactItemCount: 3,
    minReserve: 400,
    minValueTarget: 215,
    items: [
      { id: 'r1', name: 'Ekspansi Sistem AI', cost: 700, valuePoints: 95, category: 'Tech' },
      { id: 'r2', name: 'Dana Darurat Operasional', cost: 500, valuePoints: 70, category: 'Ops' },
      { id: 'r3', name: 'Otomasi Logistik', cost: 600, valuePoints: 85, category: 'Ops' },
      { id: 'r4', name: 'Riset Pasar Baru', cost: 400, valuePoints: 60, category: 'Growth' },
      { id: 'r5', name: 'Rekrutmen Spesialis', cost: 300, valuePoints: 50, category: 'People' },
    ],
    explanation: 'Ekspansi Sistem (700, 95) + Otomasi (600, 85) + Rekrutmen (300, 50) = 1.600 Coins (sisa cadangan 400 Coins!) dengan nilai 230 poin.',
    bilaCorrect: 'Brilian! Ekspansi maksimal sambil tetap menjaga cadangan wajib 400 Coins.',
    bilaWrong: 'Jangan lupa syarat wajibnya: sisa cadangan minimal 400 Coins dari total 2.000 Coins!',
  },
];

// Adjust L3-v1 item 4 cost to 100 / 24pt so multiple valid combinations exist cleanly
BUDGET_ALLOCATION_PUZZLES[0].items[3] = { id: 'i4', name: 'Lampu Meja LED', cost: 100, valuePoints: 24, category: 'Setup' };
BUDGET_ALLOCATION_PUZZLES[0].explanation =
  'Kombinasi valid contoh: Monitor Portable (280, 45pt) + Stand Laptop (130, 26pt) + Mug (90, 14pt) = 500 Coins & 85 poin; atau Kursi (220, 35pt) + Keyboard (180, 30pt) + Lampu (100, 24pt) = 500 Coins & 89 poin!';
