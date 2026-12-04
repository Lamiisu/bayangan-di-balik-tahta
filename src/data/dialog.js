// SEMUA TEKS GAME ADA DI FILE INI.
// Lamis: kamu bisa mengubah teks di antara tanda kutip tanpa menyentuh kode lain.
//
// Sumber teks:
//   source: 'A1'   -> diambil dari skenario Assessment 1
//   source: 'CS'   -> diambil persis dari [11] Cut Scene Game
//   draft: true    -> DRAF BARU buatan Claude, belum ada di A1. Baca dan ubah sesuai keinginanmu.

export const SPEAKERS = {
  RORO: { name: 'Roro Jonggrang', portrait: 'p_roro' },
  RORO_ASLI: { name: 'Roro Jonggrang', portrait: 'p_roro_asli' },
  BANDUNG: { name: 'Bandung Bondowoso', portrait: 'p_bandung' },
  PRAJURIT: { name: 'Prajurit', portrait: 'p_prajurit' },
  BEGAL: { name: 'Begal', portrait: 'p_begal' },
  WARGA1: { name: 'Pak Darmo', portrait: 'p_warga1' },
  WARGA2: { name: 'Mbok Sumi', portrait: 'p_warga2' },
  WARGA3: { name: 'Lastri', portrait: 'p_warga3' },
  ABDI: { name: 'Abdi Dalem', portrait: 'p_abdi' },
  KEPALA: { name: 'Ki Lurah Abdi', portrait: 'p_abdi' },
  WAKIL: { name: 'Wakil Desa', portrait: 'p_wakil' },
  NARASI: { name: '', portrait: null },
};

const L = (speaker, text, extra = {}) => ({ speaker, text, ...extra });
const N = (text) => L('NARASI', text, { narration: true });
const VO = (speaker, text) => L(speaker, text, { vo: true });

export const DIALOG = {
  // ---------------- PEMBUKA ----------------
  intro_1: {
    source: 'A1', draft: true,
    lines: [
      N('Perang antara Kerajaan Prambanan dan Kerajaan Pengging telah berakhir.'),
      N('Prabu Baka gugur di tangan Bandung Bondowoso. Putrinya, Roro Jonggrang, menyaksikan semuanya sambil menggenggam jimat emas peninggalan ibunya.'),
      VO('RORO_ASLI', 'Ayahanda... Tidak, ini tidak mungkin... Aku harus tetap bersembunyi agar mereka tidak menemukanku...'),
    ],
  },
  intro_2: {
    source: 'A1', draft: true,
    lines: [
      N('Roro bersembunyi berhari-hari, tetapi prajurit Pengging menyisir setiap sudut istana. Akhirnya ia ditemukan dan dibawa ke gerbang Prambanan.'),
      N('Roro mengira dirinya akan dihukum. Ternyata Bandung Bondowoso justru jatuh cinta padanya dan memaksa untuk menikahinya.'),
      L('BANDUNG', 'Roro Jonggrang, jadilah permaisuriku. Aku akan berikan apa pun yang kau pinta.'),
      VO('RORO_ASLI', 'Menolak berarti mati... Aku harus memberinya syarat yang mustahil.'),
      L('RORO_ASLI', 'Aku bersedia, dengan satu syarat: bangunlah seribu candi untukku, dalam waktu hanya satu malam...'),
    ],
  },
  intro_3: {
    source: 'A1', draft: true,
    lines: [
      N('Malam itu, dibantu pasukan jin, Bandung membangun candi demi candi. Menjelang dini hari, sudah berdiri 999 candi.'),
      VO('RORO_ASLI', 'Tinggal satu lagi... Kalau candi itu selesai, aku harus menikah dengan pembunuh ayahku.'),
      N('Roro membangunkan warga. Mereka menyalakan api di ufuk timur dan memukul lesung sampai ayam jantan berkokok, seolah fajar telah tiba.'),
      N('Para jin mengira pagi sudah datang dan lari meninggalkan pekerjaannya. Candi ke-1000 tidak pernah selesai.'),
    ],
  },
  intro_3b: {
    source: 'A1', draft: true,
    lines: [
      L('BANDUNG', 'Kau berbuat curang, Roro Jonggrang! Kalau begitu, jadilah kau arca yang ke-1000!'),
      N('Kutukan itu tampak mengubah Roro menjadi batu. Namun Roro memakai ilmu rahasia warisan ibunya: arca itu hanyalah ilusi.'),
      N('Roro yang asli menyelinap pergi dalam kegelapan, menuju desa terpencil di pinggiran kerajaan.'),
    ],
  },

  // ---------------- LEVEL 1: DESA ----------------
  l1_start: {
    draft: true,
    lines: [
      VO('RORO_ASLI', 'Desa ini... dulu ramai. Sekarang semua orang berbisik ketakutan.'),
      VO('RORO_ASLI', 'Aku harus mendengar sendiri apa yang terjadi pada rakyatku.'),
    ],
  },
  warga1: {
    draft: true,
    lines: [
      L('WARGA1', 'Sejak istana runtuh, lumbung desa kosong. Anak-anak makan sekali sehari.'),
      L('RORO_ASLI', 'Apakah tidak ada yang membantu?'),
      L('WARGA1', 'Katanya raja baru membagikan beras. Tapi jalan ke istana dijaga prajurit, kami takut mendekat.'),
    ],
  },
  warga2: {
    draft: true,
    lines: [
      L('WARGA2', 'Kau orang asing? Hati-hati, Nak. Dua prajurit berjaga di ujung jalan.'),
      L('WARGA2', 'Kalau mau lewat, tunggu mereka berbalik. Jangan sampai terlihat.'),
    ],
  },
  warga3_help: {
    draft: true,
    lines: [
      L('WARGA3', 'Tolong! Dia merampas beras terakhir kami!'),
      L('BEGAL', 'Diam! Kerajaan sudah runtuh, tidak ada lagi yang melindungi kalian.'),
      VO('RORO_ASLI', 'Tidak. Rakyatku tidak akan kubiarkan begini.'),
      L('RORO_ASLI', 'Kembalikan beras itu.'),
      L('BEGAL', 'Hah! Bocah kurus mau melawanku?'),
    ],
  },
  warga3_thanks: {
    draft: true,
    lines: [
      L('BEGAL', 'Ampun... ampun! Ini berasnya, aku pergi!'),
      L('WARGA3', 'Terima kasih... Siapa sebenarnya kau?'),
      L('RORO_ASLI', 'Hanya pengembara. Apakah ada jalan masuk ke istana?'),
      L('WARGA3', 'Istana sedang mencari abdi dalem baru. Ada pakaian abdi dalem di rumah ujung desa, peninggalan suamiku. Ambillah.'),
      L('WARGA3', 'Tapi rumah itu di dekat pos prajurit. Hati-hati.'),
    ],
  },
  warga3_after: {
    draft: true,
    lines: [L('WARGA3', 'Rumah ujung desa, di dekat pos prajurit. Semoga selamat.')],
  },
  l1_got_pakaian: {
    draft: true,
    lines: [
      N('Roro mendapatkan Pakaian Abdi Dalem.'),
      VO('RORO_ASLI', 'Dengan ini aku bisa menyamar. Sekarang ke gerbang desa.'),
    ],
  },
  l1_need_talk: {
    draft: true,
    lines: [VO('RORO_ASLI', 'Aku belum tahu cukup tentang keadaan desa ini. Aku harus bicara dengan warga dulu.')],
  },
  l1_need_pakaian: {
    draft: true,
    lines: [VO('RORO_ASLI', 'Tanpa penyamaran, prajurit istana akan mengenaliku. Aku butuh pakaian abdi dalem.')],
  },

  // ---------------- LEVEL 2: ISTANA ----------------
  l2_start: {
    draft: true,
    lines: [
      VO('RORO', 'Aku berhasil masuk. Sekarang aku harus bekerja seperti abdi dalem sungguhan.'),
      VO('RORO', 'Satu kesalahan saja, dan semua orang akan curiga.'),
    ],
  },
  kepala_abdi: {
    draft: true,
    lines: [
      L('KEPALA', 'Kau abdi baru yang ditugaskan mencatat lumbung? Siapa namamu?'),
      L('RORO', '...', {
        choices: [
          { text: '(suara direndahkan) Hamba Jaka, dari desa pinggiran timur.', effect: { kecurigaan: 0 } },
          {
            text: 'Aku Ro... maksud hamba, hamba Jaka.',
            effect: { kecurigaan: 35 },
            reply: [L('KEPALA', 'Ro? Hm. Bicaramu aneh sekali untuk seorang abdi.')],
          },
        ],
      }),
      L('KEPALA', 'Baiklah, Jaka. Bagikan beras dari lumbung kepada tiga wakil desa di aula. Bagi dengan adil, Gusti Bandung mengawasi.'),
    ],
  },
  kepala_abdi_after: {
    draft: true,
    lines: [L('KEPALA', 'Tiga wakil desa menunggu di aula. Jangan biarkan mereka menunggu lama.')],
  },
  wakil1: {
    draft: true,
    lines: [
      L('WAKIL', 'Desa kami di tepi sungai, dua puluh keluarga. Berapa bagian kami?'),
      L('RORO', '...', {
        choices: [
          { text: 'Dua karung, sesuai jumlah keluarga.', effect: { kecurigaan: 0 } },
          {
            text: 'Ambil saja lima karung. Rakyat Prambanan harus didahulukan.',
            effect: { kecurigaan: 40 },
            reply: [L('WAKIL', 'Rakyat... Prambanan? Bukankah kerajaan itu sudah tidak ada?')],
          },
        ],
      }),
      L('WAKIL', 'Terima kasih, Ki Sanak.'),
    ],
  },
  wakil2: {
    draft: true,
    lines: [
      L('WAKIL', 'Desa kami dibakar saat perang. Tidak ada yang tersisa.'),
      L('RORO', '...', {
        choices: [
          { text: 'Desamu mendapat bagian tambahan untuk benih. Itu perintah Gusti Bandung.', effect: { kecurigaan: 0 } },
          {
            text: 'Yang membakar desamu adalah... (Roro terdiam)',
            effect: { kecurigaan: 30 },
            reply: [L('WAKIL', 'Kenapa wajahmu pucat begitu?')],
          },
        ],
      }),
      L('WAKIL', 'Semoga Gusti Bandung panjang umur.'),
    ],
  },
  wakil3: {
    draft: true,
    lines: [
      L('WAKIL', 'Desa kami paling jauh. Bisakah beras diantar sekalian?'),
      L('RORO', '...', {
        choices: [
          { text: 'Hamba akan mencatatnya. Gerobak istana berangkat besok pagi.', effect: { kecurigaan: 0 } },
          {
            text: 'Aku sendiri yang akan mengantarnya. Aku tahu jalan ke sana sejak kecil.',
            effect: { kecurigaan: 30 },
            reply: [L('WAKIL', 'Sejak kecil? Abdi istana dari desa kami? Aku tidak pernah melihatmu.')],
          },
        ],
      }),
      L('WAKIL', 'Baik, kami tunggu gerobaknya.'),
    ],
  },
  wakil_done: {
    draft: true,
    lines: [L('WAKIL', 'Kami sudah menerima bagian. Laporkan pada Gusti Bandung.')],
  },
  l2_need_beras: {
    draft: true,
    lines: [VO('RORO', 'Aku belum selesai membagikan beras ke tiga wakil desa.')],
  },
  bandung_test: {
    draft: true,
    lines: [
      L('BANDUNG', 'Jadi kau abdi baru yang mengurus lumbung.'),
      L('BANDUNG', 'Istanaku masih penuh mata-mata sisa perang. Siapa pun yang dekat denganku harus bisa menjaga diri.'),
      L('BANDUNG', 'Prajurit! Uji dia.'),
      VO('RORO', 'Aku tidak boleh kalah, tapi aku juga tidak boleh memperlihatkan ilmu ibuku terlalu jelas.'),
    ],
  },
  bandung_praise: {
    source: 'A1',
    lines: [
      L('RORO', 'Gusti, ini laporan alokasi lumbung beras untuk desa-desa di pinggiran. Semua warga telah menerima bagian secara adil.'),
      N('Bandung menerima gulungan itu, membacanya sejenak, lalu menatap Roro dengan senyum tipis terkesan.'),
      L('BANDUNG', 'Kerjamu cepat dan teliti. Sejak kau membantuku, tak ada lagi rakyat yang kelaparan. Aku beruntung memilikimu sebagai tangan kananku.'),
      N('Roro menunduk. Ada kilatan rasa bersalah di matanya saat mendengar pujian itu.'),
    ],
  },
  l2_need_test: {
    draft: true,
    lines: [VO('RORO', 'Gusti Bandung menungguku di aula. Aku harus menghadapnya dulu.')],
  },
  l2_caught: {
    draft: true,
    lines: [L('KEPALA', 'Abdi aneh! Penjaga, bawa dia keluar!'), N('Kecurigaan terlalu tinggi. Roro kembali ke awal tugas.')],
  },
  // Barang di aula istana yang bisa diperiksa
  l2_singgasana: {
    draft: true,
    lines: [
      VO('RORO', 'Singgasana Romo. Dulu aku sering duduk di pangkuannya di sini.'),
      VO('RORO', 'Sekarang yang duduk di atasnya adalah orang yang membunuhnya.'),
      L('RORO', '...', {
        choices: [
          { text: 'Menunduk, lalu kembali bekerja.', effect: { kecurigaan: 0 } },
          {
            text: 'Menyentuh sandaran singgasana.',
            effect: { kecurigaan: 25 },
            reply: [L('PRAJURIT', 'Hei, abdi! Tanganmu tidak pantas menyentuh singgasana Gusti!')],
          },
        ],
      }),
    ],
  },
  l2_vas: {
    draft: true,
    lines: [VO('RORO', 'Melati dan kenanga, bunga kesukaan Ibu. Rupanya para dayang masih merangkainya seperti dulu.')],
  },
  l2_meja: {
    draft: true,
    lines: [
      N('Di atas meja ada catatan lumbung istana.'),
      VO('RORO', 'Desa-desa pinggiran hanya mendapat sedikit. Aku harus membagi beras ini dengan adil.'),
    ],
  },
  l2_panji: {
    draft: true,
    lines: [VO('RORO', 'Panji Pengging. Dulu di dinding ini tergantung lambang Prambanan.')],
  },
  l2_gong: {
    draft: true,
    lines: [
      VO('RORO', 'Gong pusaka Prambanan. Romo memukulnya setiap kali pulang dari perang.'),
      L('RORO', '...', {
        choices: [
          { text: 'Membiarkannya.', effect: { kecurigaan: 0 } },
          {
            text: 'Memukulnya pelan.',
            effect: { kecurigaan: 30 },
            reply: [N('Dung... Suaranya menggema ke seluruh aula. Semua kepala menoleh ke arah Roro.')],
          },
        ],
      }),
    ],
  },
  l2_arca: {
    draft: true,
    lines: [VO('RORO', 'Arca penjaga lorong. Wajahnya mirip arca ke-1000 yang disangka orang sebagai diriku.')],
  },

  // ---------------- LEVEL 3: RUANG ARSIP ----------------
  l3_start: {
    draft: true,
    lines: [
      VO('RORO', 'Ruang arsip rahasia. Jika Bandung punya kelemahan, catatannya pasti ada di sini.'),
      VO('RORO', 'Penjaga berkeliling. Jangan sampai masuk ke pandangan mereka. Lilin bisa kupadamkan supaya ruangan lebih gelap.'),
    ],
  },
  rak_kosong: {
    draft: true,
    lines: [VO('RORO', 'Hanya catatan pajak dan silsilah. Bukan ini.')],
  },
  l3_lontar: {
    source: 'A1',
    lines: [
      N('Roro membuka sebuah gulungan lontar berdebu berkulit hitam. Matanya membelalak lebar saat membaca tulisan di dalamnya.'),
      L('RORO', 'Romo... jadi selama ini Romo yang memulai perang? Membakar desa demi memperluas kekuasaan?', { vo: true }),
      N('Roro mendapatkan Lontar Bukti.'),
    ],
  },
  l3_need_lontar: {
    draft: true,
    lines: [VO('RORO', 'Aku belum menemukan apa pun. Aku tidak boleh pergi dengan tangan kosong.')],
  },
  l3_bandung_enter: {
    source: 'A1',
    lines: [
      N('Suara derap langkah kaki berat terdengar dari arah pintu. Bandung Bondowoso masuk.'),
      L('BANDUNG', 'Apa yang kau lakukan di ruang arsip pribadiku malam-malam begini?'),
      L('RORO', '...', {
        choices: [
          { text: 'A-ampun, Gusti. Hamba... hamba hanya sedang merapikan dokumen yang terjatuh.' },
          {
            text: 'Hamba mencari laporan lumbung, Gusti. Hamba salah ruangan.',
            reply: [L('BANDUNG', 'Laporan lumbung tidak disimpan di sini. Kau sudah tahu itu.')],
          },
        ],
      }),
    ],
  },
  caught: {
    draft: true,
    lines: [L('PRAJURIT', 'Hei! Siapa di sana?!'), N('Roro tertangkap. Kembali ke titik aman terakhir.')],
  },

  // ---------------- LEVEL 4: RUANG KERJA RAJA ----------------
  l4_start: {
    draft: true,
    lines: [VO('RORO', 'Gusti Bandung memanggilku. Lontar ini masih di balik bajuku.')],
  },
  l4_lencana: {
    source: 'A1',
    lines: [
      N('Suara jangkrik di luar ruangan. Cahaya lampu minyak yang hangat menerangi meja kayu besar.'),
      N('Bandung Bondowoso menyodorkan sebuah lencana emas bergambar lambang kerajaan kepada Roro.'),
      L('BANDUNG', 'Ambillah. Dari semua orang di istana ini, hanya kaulah yang tak pernah mengkhianatiku. Kesetiaanmu padaku dan pada rakyat tidak ada duanya.'),
      N('Roro menatap lencana emas itu. Tangannya bergetar hebat. Air mata akhirnya menetes di pipinya.'),
      L('RORO', '...', {
        choices: [
          { text: 'Hamba... hamba tidak pantas menerima ini, Gusti. Kesetiaan hamba adalah pengkhianatan terbesar.' },
        ],
      }),
      N('Roro memejamkan mata dan merapal mantra pemutus. Kabut tipis bersinar mengelilingi tubuhnya. Penyamarannya luntur.'),
    ],
  },
  l4_reveal: {
    source: 'A1',
    lines: [
      L('RORO_ASLI', 'Kutukan 1000 candi itu tidak pernah nyata. Aku adalah Roro Jonggrang... dan aku siap menerima hukumanku.'),
      N('Bandung terhenyak kaku. Tangannya secara refleks memegang gagang kerisnya, matanya membelalak antara terkejut, marah, dan luka yang mendalam.'),
    ],
  },
  l4_after_duel: {
    draft: true,
    lines: [
      N('Bandung melepaskan gagang kerisnya. Napasnya masih berat.'),
      L('BANDUNG', 'Cukup. Aku tidak bisa memutuskan apa pun malam ini.'),
      L('BANDUNG', 'Besok pagi, di Aula Utama. Di sana aku akan memutuskan nasibmu.'),
    ],
  },
  l4_duel_lost: {
    draft: true,
    lines: [N('Kata-kata Roro belum sampai ke hati Bandung. Tarik napas, lalu coba lagi.')],
  },

  // ---------------- CUTSCENE (persis dari [11] Cut Scene Game) ----------------
  cs01_s1: {
    source: 'CS',
    lines: [
      N('Angin berembus di pemukiman kumuh. Seorang bayi menangis. Roro Jonggrang, berpakaian lusuh, berdiri di balik pilar kayu sambil meremas jimat emas peninggalan ibunya. Dua prajurit berjaga di ujung jalan. Warga berbisik tentang kerajaan yang baru runtuh.'),
      VO('RORO_ASLI', '(terengah pelan) Aku selamat. Ilusi batu itu menipu mereka semua. Tapi rakyatku hidup dalam ketakutan karena aku melarikan diri.'),
      N('Roro memejamkan mata, lalu menatap kompleks istana di kejauhan. Ia mendekap pakaian abdi dalem yang baru didapatnya.'),
      VO('RORO_ASLI', 'Aku tidak bisa diam saja. Aku harus kembali.'),
    ],
  },
  cs01_s2: {
    source: 'CS',
    lines: [
      N('Roro, kini dalam samaran abdi dalem pria, berjalan menunduk ke arah gerbang. Seorang prajurit menyilangkan tombak di depannya.'),
      L('PRAJURIT', 'Berhenti. Mau ke mana?'),
      L('RORO', '(suara direndahkan) Hamba abdi dalem. Hamba diminta membantu mencatat isi lumbung.'),
      N('Prajurit mengamati wajahnya cukup lama, lalu menarik tombaknya. Roro melangkah masuk tanpa menoleh. Jimat di balik bajunya ia tekan dengan telapak tangan.'),
    ],
  },
  cs02_s1: {
    source: 'CS',
    lines: [
      N('Cahaya lilin bergetar di antara rak lontar. Bandung Bondowoso berdiri di dekat pintu. Roro menunduk dan menyembunyikan lontar berkulit hitam di balik lengan bajunya.'),
      L('BANDUNG', '(menghela napas, suaranya melembut) Tinggalkan ruangan ini. Lontar-lontar itu hanya berisi sejarah kelam tentang penguasa rakus yang terpaksa harus kubinasakan.'),
      N('Bandung berbalik pergi. Roro terpaku menatap punggungnya sampai langkah kaki itu tidak terdengar lagi.'),
      L('RORO', '(menahan tangis, berbisik) Romo... jadi selama ini Romo yang memulai perang?'),
    ],
  },
  cs02_s2: {
    source: 'CS',
    lines: [
      N('Suara jangkrik. Roro bersandar pada tiang dengan lontar di dadanya. Seorang abdi dalem mendekat membawa pelita.'),
      L('ABDI', 'Gusti Bandung menunggumu di ruang kerja. Sekarang.'),
      N('Roro mengusap air mata, merapikan samarannya, dan menyelipkan lontar ke dalam baju.'),
    ],
  },
  cs03_s1: {
    source: 'CS',
    lines: [
      N('Sinar matahari masuk lewat jendela tinggi. Bandung berdiri membelakangi singgasana. Roro, dalam wujud aslinya, berlutut di tengah aula. Lontar bukti tergeletak terbuka di antara mereka.'),
      L('BANDUNG', '(suara berat dan tertahan) Kau menipuku. Kau berpura-pura menjadi arca, lalu masuk ke istanaku sebagai abdi dalem. Kenapa kau tidak membunuhku saat kau punya kesempatan?'),
      L('RORO_ASLI', 'Awalnya aku memang ingin membalas dendam. Tapi aku melihat sendiri betapa engkau mencintai rakyat ini. Ayahku raja yang jahat, dan aku sadar engkau membunuhnya demi menyelamatkan negeri ini. Hukum aku, Gusti, tapi biarkan rakyat hidup damai.'),
    ],
  },
  // lanjutan cs03_s1, setelah Bandung berjalan mendekati Roro
  cs03_s1b: {
    source: 'CS',
    lines: [
      N('Bandung melangkah mendekat dan menatap mata Roro. Rahangnya yang kaku perlahan mengendur. Ia mengulurkan tangan.'),
      L('BANDUNG', 'Aku tidak bisa menghukum seseorang yang memperjuangkan rakyatnya melebihi nyawanya sendiri. Kita sama-sama kehilangan masa lalu, Roro. Mari kita bangun masa depan bersama.'),
      N('Roro menyambut uluran tangan itu dan berdiri.'),
    ],
  },
  cs03_s2: {
    source: 'CS',
    lines: [
      N('Gamelan mengalun. Warga dari kedua kerajaan memenuhi halaman. Roro dan Bandung, berbusana pengantin, berdiri berdampingan di tangga istana.'),
      L('BANDUNG', 'Mulai hari ini, dua kerajaan ini satu.'),
      L('RORO_ASLI', 'Dan tidak ada lagi rakyat yang harus hidup dalam ketakutan.'),
      N('Warga bersorak. Roro menggenggam jimat ibunya sekali lagi, lalu melepasnya dan meraih tangan Bandung.'),
    ],
  },
};

// Duel kata-kata Level 4 (DRAF). weakTo = jawaban Roro yang paling meredakan amarah.
// Pilihan: 'jujur' (mengaku terus terang), 'lontar' (tunjukkan bukti), 'mohon' (memohon demi rakyat).
export const ACCUSATIONS = [
  { id: 'tipu', text: 'Kau menipuku! Selama ini aku memercayai seorang pembohong!', weakTo: 'jujur' },
  { id: 'ayah', text: 'Ayahmu membakar desa-desaku. Kini putrinya menyusup ke istanaku!', weakTo: 'lontar' },
  { id: 'dendam', text: 'Kau datang untuk membalas dendam, bukan? Mengaku saja!', weakTo: 'jujur' },
  { id: 'rakyat', text: 'Kenapa aku harus percaya kau peduli pada rakyat?', weakTo: 'mohon' },
  { id: 'perang', text: 'Prambanan yang terluka karena perang. Aku hanya membela diri!', weakTo: 'lontar' },
  { id: 'hukum', text: 'Pengkhianatan dihukum mati. Beri aku satu alasan untuk mengampunimu.', weakTo: 'mohon' },
];

export const DUEL_LINES = {
  jujur: 'Aku memang berbohong, Gusti. Semua kebohongan itu milikku, dan aku tidak akan lari lagi.',
  lontar: 'Lihat lontar ini. Ayahku yang memulai perang. Aku baru mengetahuinya di ruang arsipmu.',
  mohon: 'Hukum aku jika itu adil. Tapi jangan biarkan rakyat menanggung dosa keluargaku.',
};

export const DUEL_REACTIONS = {
  hit: ['Bandung terdiam. Genggamannya pada keris melonggar.', 'Rahang Bandung mengeras, tapi matanya goyah.', 'Bandung memalingkan wajah. Amarahnya mereda.'],
  miss: ['Bandung menggeleng. "Itu bukan jawaban!"', 'Kata-kata itu memantul dari amarah Bandung.', 'Bandung mendengus. "Kau masih mengelak?"'],
};
