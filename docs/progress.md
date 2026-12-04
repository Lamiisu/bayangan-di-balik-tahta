# SDD ledger — plan: Game RPG/docs/2026-12-03-rencana-implementasi.md
Ruling: no git on machine — ledger + npm test/build are the checkpoints, no commits, no worktree — cost: no rollback history
Task 1: complete (no commits; tests: npx vitest run -> 5/5 flow; build pending until scenes exist)
Task 2: complete (tests: npx vitest run -> 19/19)
Task 3: complete (tests: npx vitest run -> dialogRunner 5, duel 7). Ruling: dialog runner/duel impl written before watching RED for runner (duel RED observed via missing data) — deadline — cost: runner tests could be vacuous (they assert concrete values, low risk)
Ruling: DialogUI is a class (src/ui/DialogBox.js), not a scene — simpler overlay inside each scene — cost: none
Task 4: complete (stealth 8 tests; suite 68/68)
Task 5-7: complete (levels test 29; manual play in built-in browser: L1-L4, battle, duel, cutscenes, end reached). Fixed: LevelScene.init did not reset finished flag (level 2 froze); cutscene actors hidden behind tiles.
Ruling: Lamis asked for better sprites mid-run; SpriteCook tools not loaded in session — redraw procedural sprites with gender-distinct Javanese clothing + walk frames now; swap to SpriteCook later if it connects — cost: art less polished than AI art
Task 8 (sprites): complete (src/art/characters.js, 10 characters x 6 frames + portraits; Lastri's kebaya recoloured green so it doesn't read as skin)
Task 9 (HP): complete (touch.js: joystick only counts touches starting near its base, A button, pause; hidden while dialog open, tapping the box advances it; portrait overlay verified at 375x812; joystick+A verified at 740x360 touch-emulated; suite 68/68, build OK)
Ruling: no auto test for touch.js (needs Phaser input) — verified manually in browser — cost: regression goes unseen without manual play
Ruling: AI art (CoDesign/IMG.LY) waits for the user's login; game ships with code-drawn art if it doesn't happen — cost: less polished art
Ruling: Lamis asked for "connector chatgpt" — no ChatGPT/OpenAI image connector in catalog/registry, no codex CLI/API key on the machine — Lamis generates the images in ChatGPT using docs/prompt-gambar-chatgpt.md; Boot loads public/assets/portraits/<key>.png and bg/<name>.png when present, otherwise falls back to code-drawn art — cost: Lamis does the generating by hand
Loader verified with dummy images (bg_war shows in intro, missing bg_village falls back to tiles); suite 68/68, build OK
Final review: fresh reviewer (opus subagent), 3 Important + 6 Minor
Final: fixed goTo double-start (minor, cheap) — flow.test "goTo dipanggil berkali-kali hanya memulai scene sekali" RED→GREEN, suite 69/69
Final: fixed queued touch A/pause press (Important 1) — LevelScene reads actionPressed every frame, discards taps while busy — verified manually (no Phaser-input unit test)
Final: fixed exit beating detection (Important 2) — checkDetection runs before checkTiles — verified in browser: player on exit inside cone → caught dialog, level not finished
Final: fixed Level 1 checkpoint in patrol lane (Important 3) — C moved to (17,5); reset faces guards toward next point and freezes them for 1.5 s — Level 3 C left as is (guards 13 tiles away after reset)
Final: fixed pause "Ke layar judul" during fade, cutscene A button removed, title hint now says tap the dialog box
Final: minor (deferred): last cutscene frame flickers briefly before the next scene
Final: minor (deferred): level3.dark not rendered (archive room not dim)
Final: minor (deferred): duel bar hardcodes 6 instead of ACCUSATIONS.length
Build: npm run build OK, dist/ ready for Netlify Drop

## Tambahan: suara (2026-12-04)
- src/audio/music.js (data musik gamelan: slendro/pelog, 7 suasana, peta langkah -> suasana) dan src/audio/sound.js (sintesis Web Audio: saron, gong, kendang, 16 efek suara). Tidak ada file audio.
- Ruling: suara disintesis, bukan file rekaman — tidak perlu unduhan/lisensi dan langsung jalan offline di Netlify — biayanya: terdengar lebih "chiptune gamelan" daripada rekaman asli.
- Ruling: Phaser diset audio.noAudio supaya hanya ada satu AudioContext — biayanya: kalau nanti mau pakai file .mp3 lewat this.sound, setelan ini harus dicabut.
- Mute: tombol M, teks "Suara" di layar judul, tombol di menu jeda; tersimpan di localStorage.
- Tes: tests/music.test.js RED (modul belum ada) -> GREEN; suite 74/74; build ok. Dicek di browser: konteks audio running setelah klik, judul->desa->pertarungan->kembali desa, mute klik dan M, menu jeda 4 tombol.

## Tambahan: sprite dari ChatGPT (2026-12-04)
- 9 lembar karakter (JPEG 1264x848) dari pengguna di folder Game RPG/. tools/potong_sprite.py memotong potret besar -> public/assets/portraits/<kunci>.png (240x300) dan baris jalan pertama -> public/assets/sprites/<kunci><akhiran>.png (6 frame 32x48). BootScene memuat frame itu; karakter tanpa file tetap digambar kode.
- Ruling: hanya baris jalan pertama yang dipakai (depan, depan, samping, samping, belakang; belakang ke-2 = cermin) — baris lain tidak konsisten antar-lembar — biayanya: animasi jalan depan/belakang hanya bergoyang halus.
- Ruling: latar dihapus dengan flood fill ketat (selisih <= 13) + 2 kikisan tepi (<= 30), karena latar sangat rata tetapi beskap gelap hanya ~16-20 dari latar — biayanya: sisa halo tipis mungkin terlihat di beberapa frame.
- Ekspresi wajah dan pose aksi di lembar belum dipakai.
- roro_asli belum ada lembarnya: Roro setelah membuka samaran (Level 4, duel) masih gambar kode.
- Kredit akhir menyebut ChatGPT (OpenAI) untuk gambar karakter. Suite 74/74, build ok, dicek di browser: judul, Level 1, potret dialog, animasi samping, pertarungan.
- Update: lembar Roro asli ("roro RPG Sprite Sheet", PNG 1536x1024 tanpa ekstensi) diproses dengan tata letak 'kebaya' (baris 1: depan, belakang; baris 2: jalan samping). Semua 10 karakter kini memakai gambar ChatGPT. Build ok; dicek di browser: duel Roro berkebaya vs Bandung, potret roro_asli.

## Tambahan: GUI kustom (2026-12-04)
- gui.jpeg (kit GUI dari pengguna) dipotong oleh tools/potong_gui.py menjadi public/assets/ui/*.png (12 potong) + ui.json berisi ukuran dan batas 9-slice tiap potong. Teks contoh di gambar dihapus dengan isi warna baris di sekitarnya.
- src/ui/panel.js: makePanel (9-slice buatan sendiri dari 9 gambar) dan makeTitleBanner. Dipakai di tombol (normal / dipilih emas / mati), kotak dialog (ukir untuk ucapan, polos untuk narasi, label nama di bingkai atas, bingkai potret, kristal penanda lanjut), banner judul di pertarungan/jeda/cutscene/banner level, panel HP pemain & musuh, banner Kemenangan, panel tujuan di HUD.
- Ruling: 9-slice dibuat sendiri, bukan Phaser NineSlice — NineSlice hanya jalan di WebGL dan game harus jalan juga di Canvas — biayanya: 9 objek per panel, sedikit lebih berat.
- Ruling: separuh kiri kotak dialog diganti cermin separuh kanan untuk menghapus label "Bandung" yang menempel di gambar — biayanya: ukiran kiri-kanan simetris persis.
- Kalau file GUI tidak ada, semua komponen kembali ke kotak polos lama (hasUi).
- Bagian kit yang belum dipakai: banner Victory besar, pembatas, ikon, panah.
- Suite 74/74, build ok. Dicek di browser: judul, banner level, HUD, dialog + label nama, menu jeda, pertarungan + banner Kemenangan.

## Tambahan: latar desa (2026-12-04)
- 'bg desa.jpeg' (1376x768, ChatGPT) diperkecil ke public/assets/bg/village.png (960x540); cutscene cs01 adegan desa memakainya. Posisi tokoh cs01 digeser ke jalan mendatar di gambar (y ~200-235). Versi PNG pertama kosong (transparan semua), yang dipakai versi JPEG.
- Update: tokoh di cutscene dengan latar bergambar dikecilkan ke skala 1.3 (latar petak tetap 2), karena di skala 2 tokoh hampir setinggi rumah di gambar desa.
- Update: di desa Roro belum menyamar. Level 1 memakai sprite pemain roro_asli (data level 'player'), pertarungan begal ikut memakai sprite pemain, dan 11 baris Roro di Level 1 + cs01_s1 memakai potret RORO_ASLI. Samaran abdi dalem mulai tampil di cs01_s2 (gerbang).

## Tambahan: main menu + perbaikan panel HP (2026-12-04)
- 'main menu.jpeg' (ChatGPT) diproses tools/potong_menu.py: latar menu_utama.png 960x540 (tulisan suara bawaan dihapus, diganti tombol suara asli) + potongan tombol menu_mulai.png untuk kilau. TitleScene memakai gambar ini; tombol Mulai di gambar bisa diklik (zona 230x70), berkilau pelan, lebih terang saat disorot; E/Spasi/Enter tetap jalan. Di layar sentuh petunjuk keyboard ditimpa petunjuk sentuh. Tanpa gambar, layar judul lama dipakai.
- Panel HP pertarungan: panel 360x92, nama + bar + angka di dalam bingkai (angka tidak menabrak ornamen), bayangan dipindah ke bawah kaki. Sisa tulisan mockup di atas bingkai panel dihapus (potong_gui.py opsi clear_top). potong_gui.py kini mempertahankan kunci ui.json dari alat lain.

## Tambahan: scene awal (2026-12-04)
- awal.jpeg (mockup ChatGPT, sudah berisi kotak dialog) diproses tools/siapkan_latar.py --atas 545: hanya pemandangan di atas kotak dialog yang dipakai, ditaruh di atas layar, bawahnya gelap untuk kotak dialog game -> public/assets/bg/war.png (latar intro).
- Gambar sudah memuat Roro, Prabu Baka, Bandung, prajurit: latar 'war' ditandai artHasActors sehingga sprite tokoh intro tidak dobel.
- Ruling: tombol Lewati tergambar di mockup tidak dihapus (menimpa puncak candi, tambalan terlihat); tombol Lewati game dibuat pekat dan diposisikan menutupinya — biayanya: kalau gambar diganti, tombol tetap sedikit lebih besar dari sebelumnya.
- Kalimat Roro dari mockup ditambahkan ke intro_1 sebagai suara hati RORO_ASLI setelah narasi gugurnya Prabu Baka.
- Update: meminang.jpeg -> public/assets/bg/pinang.png (siapkan_latar.py --atas 545). Intro kini 2 adegan: medan perang (intro_1) lalu 'Gerbang Prambanan, beberapa hari kemudian' (intro_2: pinangan Bandung, syarat seribu candi dari Roro sesuai mockup, lalu arca ilusi). Narasi 'Roro menolak' diganti karena di mockup Roro berkata 'Aku bersedia, dengan satu syarat'. Tombol Lewati cutscene digeser ke pojok (WIDTH,0) supaya menutup tombol tergambar di kedua mockup.
- Update: Level 1 kini memakai gambar desa sebagai latar (level.art = 'village'; LevelScene menggambar bg_<art> sebagai lantai dan membuat petak padat tak terlihat). Peta level1 ditulis ulang mengikuti gambar (grid 32px: 6 rumah + jerami = H, pohon/pagar = T, jalan baris 7-8 dan kolom 14-16). Posisi dipindah ke tanah yang bisa dilewati: spawn (2,7), titik aman (15,6), w1 (6,6), w2 (12,9), w3 (5,13), begal (6,13), prajurit (21-26,9) dan (27,14)-(27,12)-(25,14); pakaian (25,11) dan pintu keluar (29,7) tetap.
- Update: tanda E/A di atas NPC naik-turun pelan. Pandangan prajurit digambar sebagai cahaya lentera (kuning-oranye, 3 lapis memudar + garis tepi, blend ADD) supaya terlihat jelas di latar gambar.
- Update: patroli Level 1 diperluas: prajurit 1 bolak-balik di jalan utama (13,8)-(27,8); prajurit 2 menyusuri jalan tegak (15,1)-(15,14) lalu depan kebun timur (24,14) dan kembali. Titik aman dipindah ke (12,6) karena posisi lama di jalur prajurit 2; Mbok Sumi dipindah ke (6,9) agar tidak tertangkap saat bicara.
- Update: baris 14 peta Level 1 dibuka (tumpukan kayu di gambar menempel di rumah baris 13, bukan baris 14) sehingga kantong rumput di bawah rumah kiri bawah tidak tertutup. Lastri/begal digeser ke (4,13)/(5,13) agar tidak menyumbat celah antar rumah. Dicek dengan BFS: semua NPC, pakaian, titik aman, pintu keluar bisa dicapai; sisa petak terkurung hanya halaman berpagar (18-19,4-5) dan sudut kiri (1-3,11-13) yang memang tertutup di gambar.

- 2026-12-04: Intro adegan 3 'Malam seribu candi' pakai roro sembunyi.jpeg (bg arca, --atas 545, artHasActors). Dialog intro_3 dari narasi mockup; narasi arca dipindah dari intro_2. Tes 74/74, build OK, dicek di browser.
- 2026-12-04: Cek HP (375x812 tegak, 740x360 miring + sentuh). Tegak: ajakan putar HP OK. Miring: menu, Mulai, cutscene, ketuk dialog, joystick, tombol A, jeda OK. Perbaikan: w3/begal L1 pindah ke (6,14)/(7,14) karena tertutup joystick (BFS: semua tetap terjangkau); BootScene diberi bilah 'Memuat...' (aset 4,5 MB).
- 2026-12-04: cs01 adegan 2 (gerbang) pakai depan gerbang.jpeg -> bg gate (--atas 528, artHasActors). Langkah move jadi no-op saat gambar ada. Dicek di browser.
- 2026-12-04: Level 2 pakai 'bg istana.jpeg' -> bg istana (13 tokoh bawaan ditambal: --tambal geser periode ubin 45.5px, --cermin karpet cx=691). Peta L2 baru mengikuti gambar; NPC dipindah ke posisi tokoh di gambar. Fitur baru level.props: titik periksa berkilau (singgasana, vas, meja, panji, gong, arca); singgasana/gong punya pilihan +kecurigaan. BFS: semua NPC/props/exit terjangkau. DialogBox: bingkai potret diperkecil (80x100) agar tidak menyembul di atas kotak. siapkan_latar.py: opsi --tambal/--cermin/--gelap. 'dalam istana.jpeg' (mockup) tidak dipakai.

## 2026-12-04 Level 3 ruang arsip
- Latar arsip.png (api lilin dihapus, diganti api animasi yang bisa dipadamkan) dan archive.png (cutscene cs02).
- Peta level3 mengikuti meja di gambar: 4 lilin, lontar di (27,8), 3 penjaga di lorong. Cek BFS lolos.
- Tes 74/74, build OK, dicek di browser (api pas di batang lilin, padam bekerja, cs02 tampil).

## 2026-12-04 Koridor istana (cs02 scene 2)
- corridor.png dari koridor istana.jpeg dengan --dari 100 --atas 700 (atap dipotong supaya Roro & abdi di gambar tidak tertutup kotak dialog). Opsi --dari ditambah di tools/siapkan_latar.py.
- Latar corridor diberi artHasActors: true. Dicek di browser.

## 2026-12-04 Level 4 ruang kerja raja
- ruangkerja.png dari ruang kerja raja.jpeg: --atas 516 (label nama & kotak dialog mockup dibuang), --gelap HUD, --cermin Bandung, --hapus Roro.
- level4: art 'ruangkerja', peta baru mengikuti perabot, P (15,10), Bandung (15,7) di depan meja. Lilin 'L' lama dibuang (tidak ada penjaga di level ini).
- Tes 74/74, build OK, dicek di browser (interaksi Bandung jalan).

## 2026-12-04 Aula utama (cs03 scene 1)
- hall.png dari bg aula utama.jpeg dengan --dari 100 (pita judul & tombol Lewati mockup dipotong). Latar hall diberi artHasActors: true. Dicek di browser.

## 2026-12-04 cs03: Bandung berjalan ke Roro
- Bandung dihapus dari hall.png (--hapus 658,238,720,372) dan digambar sebagai sprite (skala 1.8) yang berjalan dari (480,142) ke (480,222).
- CutsceneScene: bg.liveActors = tokoh yang tetap digambar walau artHasActors; bg.actorScale = skala sprite di latar itu.
- cs03_s1 dipecah: cs03_s1b mulai dari narasi 'Bandung melangkah mendekat'. Tes 74/74, build OK, dicek di browser.

## 2026-12-04 Pernikahan (cs03 scene 2)
- courtyard.png dari menikah.jpeg dengan --atas 525 (kotak dialog mockup dipotong). Latar courtyard diberi artHasActors: true. Dicek di browser.

- Kelopak bunga berjatuhan di cs03 scene 2 (pernikahan): CutsceneScene.addPetals() dengan tekstur 'kelopak' (BootScene), flag petals:true di cutscenes.js, wait akhir 800 -> 2500 ms. Tes 74/74, build OK.
- intro_2: ditambah narasi penyambung (Roro ditemukan prajurit, Bandung terpikat lalu meminang) dan batin Roro soal syarat mustahil.
- intro_3 ditulis ulang sesuai A1: Roro curang (api di timur, lesung, ayam berkokok) di candi 999, lalu intro_3b: kutukan Bandung, arca ilusi, Roro kabur ke desa. Kilat dipindah di antara keduanya. intro_2: Bandung jatuh cinta dan memaksa menikah.
