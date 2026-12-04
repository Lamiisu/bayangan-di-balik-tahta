// Susunan cutscene. Setiap adegan: judul scene, latar, tokoh, lalu langkah-langkah.
// Langkah: { dialog: 'id' } | { move: 'aktor', to: [x, y], ms } | { face: 'aktor', left: true } | { wait: ms } | { flash: true }

const village = { name: 'village', floor: 'tile_grass', floor2: 'tile_dirt', wall: 'wall_tree', props: [['rumah', 120, 150], ['rumah', 152, 150], ['rumah', 740, 150], ['rumah', 772, 150], ['rumah', 260, 380], ['rumah', 292, 380]], path: true };
// gambar gate.png (depan gerbang.jpeg) sudah memuat Roro menyamar dan prajurit yang menyilangkan tombak
const gate = { name: 'gate', floor: 'tile_stone', wall: 'wall_stone', wallRows: 4, props: [['exit', 480, 128]], artHasActors: true };
const archive = { name: 'archive', floor: 'tile_dark', wall: 'wall_stone', props: [['rak', 120, 200], ['rak', 152, 200], ['rak', 184, 200], ['rak', 700, 200], ['rak', 732, 200], ['rak', 764, 200], ['lilin', 420, 150], ['lilin', 560, 150]] };
const corridor ={ name: 'corridor', floor: 'tile_stone', wall: 'wall_stone', wallRows: 3, props: [['wall_stone', 300, 260], ['wall_stone', 660, 260]], artHasActors: true }; // koridor istana.jpeg sudah berisi Roro dan abdi
const hall = { name: 'hall', floor: 'tile_stone', floor2: 'tile_carpet', wall: 'wall_stone', carpet: true, props: [['item_lontar', 480, 330]], artHasActors: true, liveActors: ['bandung'], actorScale: 1.8 }; // bg aula utama.jpeg berisi Roro & pengawal (Bandung dihapus, digambar sebagai sprite); pita judul dipotong (--dari 100)
const courtyard = { name: 'courtyard', floor: 'tile_grass', floor2: 'tile_stone', wall: 'wall_stone', wallRows: 3, path: true, artHasActors: true }; // menikah.jpeg: pengantin, gamelan & warga sudah tergambar; kotak dialog mockup dipotong (--atas 525)
// gambar war.png (awal.jpeg) sudah memuat Roro, Prabu Baka, Bandung dan prajurit
// gambar pinang.png (meminang.jpeg) sudah memuat Roro, Bandung, prajurit dan dayang
const pinang = { name: 'pinang', floor: 'tile_stone', floor2: 'tile_carpet', wall: 'wall_stone', wallRows: 3, carpet: true, artHasActors: true };
// gambar arca.png (roro sembunyi.jpeg) sudah memuat arca ilusi, Roro bersembunyi, Bandung dan prajurit
const arca = { name: 'arca', floor: 'tile_stone', wall: 'wall_stone', wallRows: 3, dark: true, artHasActors: true };
const war = { name: 'war', floor: 'tile_dirt', wall: 'wall_stone', dark: true, artHasActors: true };

export const CUTSCENES = {
  intro: [
    {
      header: 'Prambanan, setelah perang',
      bg: war,
      actors: [['bandung', 'bandung', 600, 260, true], ['roro', 'roro_asli', 340, 260]],
      steps: [{ dialog: 'intro_1' }],
    },
    {
      header: 'Gerbang Prambanan, beberapa hari kemudian',
      bg: pinang,
      actors: [['roro', 'roro_asli', 420, 300], ['bandung', 'bandung', 560, 300, true]],
      steps: [{ dialog: 'intro_2' }],
    },
    {
      header: 'Malam seribu candi',
      bg: arca,
      actors: [['roro', 'roro_asli', 220, 330], ['bandung', 'bandung', 700, 320, true]],
      // kecurangan Roro dulu, lalu kilat kutukan, lalu terungkap bahwa arca itu ilusi
      steps: [{ dialog: 'intro_3' }, { flash: true }, { wait: 500 }, { dialog: 'intro_3b' }],
    },
  ],
  cs01: [
    {
      header: 'SCENE 01. EXT. DESA TERPENCIL - PAGI',
      bg: village,
      // posisi disesuaikan dengan jalan di gambar latar desa (jalan mendatar y ~210-280)
      actors: [['roro', 'roro_asli', 400, 215], ['p1', 'prajurit', 800, 200, true], ['p2', 'prajurit', 850, 235, true], ['w', 'warga2', 200, 225]],
      steps: [{ dialog: 'cs01_s1' }, { move: 'roro', to: [560, 210], ms: 1400 }],
    },
    {
      header: 'SCENE 02. EXT. GERBANG ISTANA - SIANG',
      bg: gate,
      actors: [['roro', 'roro', 480, 470], ['prajurit', 'prajurit', 540, 220, true]],
      // langkah move hanya berjalan bila gambar latar tidak ada (sprite dipakai sebagai cadangan)
      steps: [
        { move: 'roro', to: [480, 290], ms: 1600 },
        { dialog: 'cs01_s2' },
        { move: 'prajurit', to: [620, 220], ms: 500 },
        { move: 'roro', to: [480, 140], ms: 1400 },
      ],
    },
  ],
  cs02: [
    {
      header: 'SCENE 01. INT. RUANG ARSIP RAHASIA - MALAM',
      bg: archive,
      actors: [['roro', 'roro', 420, 300], ['bandung', 'bandung', 760, 330, true]],
      steps: [{ dialog: 'cs02_s1' }, { move: 'bandung', to: [960, 330], ms: 1600 }],
    },
    {
      header: 'SCENE 02. INT. KORIDOR ISTANA - MALAM',
      bg: corridor,
      actors: [['roro', 'roro', 330, 300], ['abdi', 'abdi', 900, 300, true]],
      steps: [{ move: 'abdi', to: [560, 300], ms: 1500 }, { dialog: 'cs02_s2' }, { move: 'roro', to: [900, 300], ms: 1600 }],
    },
  ],
  cs03: [
    {
      header: 'SCENE 01. INT. AULA UTAMA KERAJAAN - PAGI',
      bg: hall,
      // Roro tergambar di latar; Bandung dihapus dari gambar dan digambar sebagai sprite supaya bisa berjalan
      actors: [['roro', 'roro_asli', 480, 380], ['bandung', 'bandung', 480, 142]],
      steps: [{ dialog: 'cs03_s1' }, { move: 'bandung', to: [480, 222], ms: 1800 }, { dialog: 'cs03_s1b' }],
    },
    {
      header: 'SCENE 02. EXT. HALAMAN ISTANA - SIANG, HARI PERNIKAHAN',
      bg: courtyard,
      actors: [
        ['roro', 'roro_asli', 450, 200], ['bandung', 'bandung', 510, 200, true],
        ['a', 'warga1', 200, 380], ['b', 'warga2', 260, 410], ['c', 'warga3', 320, 380], ['d', 'wakil', 640, 380], ['e', 'abdi', 700, 410], ['f', 'prajurit', 760, 380], ['g', 'warga1', 820, 410],
      ],
      petals: true, // kelopak bunga berjatuhan
      steps: [{ dialog: 'cs03_s2' }, { flash: true }, { wait: 2500 }],
    },
  ],
};
