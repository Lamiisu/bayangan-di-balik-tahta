// Data keempat level. Peta: 30 kolom x 17 baris, 1 karakter = 1 tile 32x32.
//   #  tembok (tekstur dari theme.wall)     .  lantai (theme.floor)
//   ,  lantai kedua (theme.floor2)          T  pohon (padat)
//   H  rumah (padat)                        R  rak lontar (padat, menghalangi pandangan)
//   L  lilin (bisa dipadamkan dengan E)     K  karpet (lantai)
//   P  posisi awal Roro                     E  pintu keluar
//   C  titik aman (checkpoint)
//
// Aturan interaksi (rules) dicek dari atas; yang pertama cocok dijalankan.
//   when: { all: [flag...], none: [flag...] }
//   steps: { dialog } { battle } { duel } { set } { give } { hide } { show } { swap } { finish }

export const LEVELS = {
  level1: {
    id: 'level1',
    title: 'Level 1 · Desa Terpencil',
    player: 'roro_asli', // belum menyamar: pakaian abdi dalem baru dipakai di gerbang istana
    theme: { floor: 'tile_grass', floor2: 'tile_dirt', wall: 'wall_tree' },
    art: 'village', // latar gambar; petak padat tidak digambar
    startDialog: 'l1_start',
    // Mengikuti gambar public/assets/bg/village.png (grid 32px): H = rumah/jerami, T = pohon/pagar.
    map: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'TTTTTTTTTTTTTT,,,TTTTTTTTTTTTT',
      'TTHHHH..HHHH..,,,THHHHHH..HHTT',
      'T.HHHH..HHHH..,,,THHHHHH..HHTT',
      'T.HHHH..HHHH..,,,T..HHHH....TT',
      'T.HHHH..HHHH..,,,T..HHHH....TT',
      'T...........C.,,,TTTT....TTTTT',
      'T.P,,,,,,,,,,,,,,,,,,,,,,,,,,E',
      'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
      'TT............,,,TTTT........T',
      'TTHHHH.HHHHH..,,,T...HHHHHHHHT',
      'T.HHHH.HHHHH..,,,THH.HHHH....T',
      'T.HHHH.HHHHH..,,,T...HHHH....T',
      'T......HHHH...,,,T...HHHH....T',
      'TTTT..........,,,............T',
      'TTTTT....HH...,,,T...........T',
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    ],
    objectives: [
      { when: { none: ['talk_w1', 'talk_w2'] }, text: 'Dengarkan cerita warga desa' },
      { when: { none: ['helped'] }, text: 'Tolong warga yang diganggu begal' },
      { when: { none: ['pakaian_abdi'] }, text: 'Ambil pakaian abdi dalem tanpa terlihat prajurit' },
      { when: {}, text: 'Pergi ke gerbang desa (timur)' },
    ],
    npcs: [
      { id: 'w1', sprite: 'warga1', tx: 6, ty: 6, rules: [{ when: {}, steps: [{ dialog: 'warga1' }, { set: 'talk_w1' }] }] },
      { id: 'w2', sprite: 'warga2', tx: 6, ty: 9, rules: [{ when: {}, steps: [{ dialog: 'warga2' }, { set: 'talk_w2' }] }] },
      {
        // di luar lingkaran joystick HP (kolom 1-5, baris 11-15)
        id: 'w3', sprite: 'warga3', tx: 6, ty: 14,
        rules: [
          { when: { all: ['helped'] }, steps: [{ dialog: 'warga3_after' }] },
          { when: {}, steps: [{ dialog: 'warga3_help' }, { battle: 'begal' }, { dialog: 'warga3_thanks' }, { hide: 'begal' }, { set: 'helped' }, { show: 'pakaian_abdi' }] },
        ],
      },
      {
        id: 'begal', sprite: 'begal', tx: 7, ty: 14, flipX: true,
        rules: [{ when: {}, steps: [{ dialog: 'warga3_help' }, { battle: 'begal' }, { dialog: 'warga3_thanks' }, { hide: 'begal' }, { set: 'helped' }, { show: 'pakaian_abdi' }] }],
      },
    ],
    items: [
      { id: 'pakaian_abdi', sprite: 'item_pakaian', tx: 25, ty: 11, hidden: true, steps: [{ dialog: 'l1_got_pakaian' }] },
    ],
    guards: [
      // jalan utama: tengah desa <-> ujung timur (menyeberang ke gerbang harus pakai timing)
      { sprite: 'prajurit', path: [[13, 8], [27, 8]], speed: 55, range: 130 },
      // jalan tegak utara -> selatan, lalu menyusuri depan kebun timur (tempat pakaian abdi) dan kembali
      { sprite: 'prajurit', path: [[15, 1], [15, 14], [24, 14], [15, 14]], speed: 50, range: 120 },
    ],
    exit: [
      { when: { all: ['pakaian_abdi'] }, steps: [{ finish: true }] },
      { when: { all: ['helped'] }, steps: [{ dialog: 'l1_need_pakaian' }] },
      { when: {}, steps: [{ dialog: 'l1_need_talk' }] },
    ],
  },

  level2: {
    id: 'level2',
    title: 'Level 2 · Istana',
    theme: { floor: 'tile_stone', floor2: 'tile_carpet', wall: 'wall_stone' },
    art: 'istana', // public/assets/bg/istana.png (dari "bg istana.jpeg", tokoh bawaan sudah dihapus)
    startDialog: 'l2_start',
    kecurigaan: true,
    // Mengikuti gambar: aula singgasana (baris 4-6), aula tengah (11-12), tiga lorong turun
    // (kolom 6-7, karpet 12-17, kolom 22-23). # juga untuk singgasana, vas, gong, meja, kursi, tiang lampu.
    map: [
      '##############################',
      '##############################',
      '##############################',
      '##############################',
      '##.........#.######....##.####',
      '##P........#.######...########',
      '##..........................##',
      '######..####......####..######',
      '######..####......####..######',
      '######..####......####..######',
      '######..####......####..######',
      '##.#........................##',
      '##..........................##',
      '######..####......####..######',
      '######..####......####..######',
      '######..####......####..######',
      '######..####......####.E######',
    ],
    objectives: [
      { when: { none: ['tugas'] }, text: 'Lapor kepada Ki Lurah Abdi' },
      { when: { none: ['wk1', 'wk2', 'wk3'] }, text: 'Bagikan beras ke tiga wakil desa di aula' },
      { when: { none: ['praised'] }, text: 'Menghadap Gusti Bandung' },
      { when: {}, text: 'Keluar aula (tenggara)' },
    ],
    npcs: [
      {
        id: 'kepala', sprite: 'abdi', tx: 6, ty: 4,
        rules: [
          { when: { all: ['tugas'] }, steps: [{ dialog: 'kepala_abdi_after' }] },
          { when: {}, steps: [{ dialog: 'kepala_abdi' }, { set: 'tugas' }] },
        ],
      },
      { id: 'wk1', sprite: 'wakil', tx: 6, ty: 11, rules: wakilRules('wk1', 'wakil1') },
      { id: 'wk2', sprite: 'warga1', tx: 9, ty: 12, rules: wakilRules('wk2', 'wakil2') },
      { id: 'wk3', sprite: 'warga3', tx: 25, ty: 11, rules: wakilRules('wk3', 'wakil3') },
      {
        id: 'bandung', sprite: 'bandung', tx: 15, ty: 9,
        rules: [
          { when: { all: ['praised'] }, steps: [{ dialog: 'l2_need_test' }] },
          { when: { all: ['wk1', 'wk2', 'wk3'] }, steps: [{ dialog: 'bandung_test' }, { battle: 'prajurit_latih' }, { dialog: 'bandung_praise' }, { set: 'praised' }] },
          { when: {}, steps: [{ dialog: 'l2_need_beras' }] },
        ],
      },
      { id: 'pengawal', sprite: 'prajurit', tx: 17, ty: 9, rules: [{ when: {}, steps: [{ dialog: 'l2_need_test' }] }] },
    ],
    // Barang di gambar yang bisa diperiksa (petaknya padat; didekati dari petak sebelahnya).
    props: [
      { id: 'singgasana', tx: 15, ty: 5, steps: [{ dialog: 'l2_singgasana' }] },
      { id: 'vas', tx: 11, ty: 5, steps: [{ dialog: 'l2_vas' }] },
      { id: 'meja', tx: 23, ty: 4, steps: [{ dialog: 'l2_meja' }] },
      { id: 'panji', tx: 26, ty: 5, steps: [{ dialog: 'l2_panji' }] },
      { id: 'gong', tx: 3, ty: 11, steps: [{ dialog: 'l2_gong' }] },
      { id: 'arca', tx: 20, ty: 10, steps: [{ dialog: 'l2_arca' }] },
    ],
    items: [],
    guards: [],
    exit: [
      { when: { all: ['praised'] }, steps: [{ finish: true }] },
      { when: { all: ['wk1', 'wk2', 'wk3'] }, steps: [{ dialog: 'l2_need_test' }] },
      { when: {}, steps: [{ dialog: 'l2_need_beras' }] },
    ],
  },

  level3: {
    id: 'level3',
    title: 'Level 3 · Ruang Arsip Rahasia',
    theme: { floor: 'tile_dark', floor2: 'tile_dark', wall: 'wall_stone' },
    startDialog: 'l3_start',
    dark: true,
    art: 'arsip', // public/assets/bg/arsip.png (arsip istana.jpeg, api lilin dihapus)
    // Mengikuti gambar: 4 kolom x 4 baris meja (R), lorong mendatar di baris 5, 8, 11, 14.
    map: [
      '##############################',
      '##############################',
      '##############################',
      '#P.RRRR..RRRR#...RRRR..RRRR..#',
      '#..RRRR..RRRR#...RRRR..RRRR#.#',
      '#.#..........................#',
      '#.#RRRR..RRRR....RRRR..RRRR..#',
      '#..RRRR..RRRR....RRRR..RRRR..#',
      '#..............C.........#...#',
      '#..RRRR..RRRR....RRRR..RRRR..#',
      '#..RRRR#.RRRR....RRRR#.RRRR..#',
      '#..........#.................#',
      '#..RRRR..RRRR....RRRR..RRRR..#',
      '#..RRRR..RRRR....RRRR..RRRR#.#',
      '#...........................E#',
      '##############################',
      '##############################',
    ],
    // Lilin di gambar: tiangnya petak padat (tx, ty), api digambar game di (fx, fy) supaya bisa dipadamkan.
    candles: [
      { tx: 2, ty: 6, fx: 92, fy: 172 },
      { tx: 13, ty: 4, fx: 438, fy: 110 },
      { tx: 11, ty: 11, fx: 375, fy: 334 },
      { tx: 25, ty: 8, fx: 815, fy: 238 },
    ],
    objectives: [
      { when: { none: ['lontar'] }, text: 'Cari lontar rahasia tanpa terlihat penjaga' },
      { when: {}, text: 'Keluar dari ruang arsip (tenggara)' },
    ],
    npcs: [],
    items: [
      { id: 'lontar', sprite: 'item_lontar', tx: 27, ty: 8, steps: [{ dialog: 'l3_lontar' }] },
    ],
    // Penjaga berjalan lurus antartitik tanpa menghindari meja, jadi rutenya hanya lewat lorong.
    guards: [
      { sprite: 'prajurit', path: [[3, 5], [27, 5]], speed: 50, range: 150 },
      { sprite: 'prajurit', path: [[27, 11], [13, 11], [13, 8], [3, 8], [13, 8], [13, 11]], speed: 45, range: 150 },
      { sprite: 'prajurit', path: [[22, 3], [22, 14]], speed: 40, range: 140 },
    ],
    exit: [
      { when: { all: ['lontar'] }, steps: [{ dialog: 'l3_bandung_enter' }, { finish: true }] },
      { when: {}, steps: [{ dialog: 'l3_need_lontar' }] },
    ],
  },

  level4: {
    id: 'level4',
    title: 'Level 4 · Ruang Kerja Raja',
    theme: { floor: 'tile_wood', floor2: 'tile_carpet', wall: 'wall_wood' },
    startDialog: 'l4_start',
    art: 'ruangkerja', // public/assets/bg/ruangkerja.png (ruang kerja raja.jpeg, HUD/tokoh/kotak dialog mockup dihapus)
    // petak padat mengikuti perabot di gambar: rak, guci, gong, meja, rak tombak, tiang lilin
    map: [
      '##############################',
      '##############################',
      '##############################',
      '##############################',
      '########....######...#########',
      '########...########...########',
      '########...########...########',
      '##...........................#',
      '##...........................#',
      '####......................####',
      '####....#......P....#.....####',
      '##############################',
      '##############################',
      '##############################',
      '##############################',
      '##############################',
      '##############################',
    ],
    objectives: [
      { when: {}, text: 'Menghadap Gusti Bandung' },
    ],
    npcs: [
      {
        id: 'bandung', sprite: 'bandung', tx: 15, ty: 7, // di depan meja, tempat Bandung di gambar
        rules: [{
          when: {},
          steps: [
            { dialog: 'l4_lencana' },
            { swap: 'roro_asli' },
            { dialog: 'l4_reveal' },
            { duel: true },
            { dialog: 'l4_after_duel' },
            { finish: true },
          ],
        }],
      },
    ],
    items: [],
    guards: [],
    exit: [],
  },
};

function wakilRules(flag, dialog) {
  return [
    { when: { all: [flag] }, steps: [{ dialog: 'wakil_done' }] },
    { when: { all: ['tugas'] }, steps: [{ dialog }, { set: flag }] },
    { when: {}, steps: [{ dialog: 'kepala_abdi_after' }] },
  ];
}

export const matches = (when = {}, flags = {}) =>
  (when.all ?? []).every((f) => flags[f]) && (when.none ?? []).every((f) => !flags[f]);

export const pickRule = (rules = [], flags = {}) => rules.find((r) => matches(r.when, flags)) ?? null;

// Tujuan yang tampil di HUD: entri pertama yang "none"-nya belum semuanya terpenuhi.
export const currentObjective = (level, flags) => {
  const entry = level.objectives.find((o) => {
    const none = o.when?.none ?? [];
    return none.length === 0 || none.some((f) => !flags[f]);
  });
  return entry?.text ?? '';
};
