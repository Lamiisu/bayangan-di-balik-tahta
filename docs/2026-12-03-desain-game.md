# Desain game: Bayangan di Balik Tahta (RPG linear)

Tanggal: 2026-12-03. Status: draf, menunggu persetujuan Lamis.

## Tujuan dan alasan

Lamis ingin game RPG yang benar-benar bisa dimainkan: karakter bisa digerakkan, ada dialog, ada cutscene yang relevan. Ceritanya adaptasi Roro Jonggrang dari Assessment 1 dan sudah dipecah menjadi 4 level dan 3 cutscene di tugas 10, 11, dan Assessment 2. Game ini akan dimainkan lewat tautan Netlify, kemungkinan besar dipakai untuk bagian 07 Assessment 2 ("Tautan Canva / file").

Lamis meminta game yang tidak monoton: ada pertarungan ringan, ada bagian mengendap-endap (stealth), tapi alurnya tetap linear dengan satu ending.

## Sasaran

- Game browser yang jalan di desktop (Chrome/Edge) dari tautan Netlify, tanpa instal apa pun.
- Kontrol: WASD atau panah untuk berjalan, E atau Spasi untuk bicara/ambil/lanjut dialog, Esc untuk jeda.
- 4 level linear sesuai Assessment 2, masing-masing dengan gaya permainan dominan yang berbeda.
- 3 cutscene utama (CS01, CS02, CS03) memakai naskah dari file `[11] Cut Scene Game`, ditambah pembuka singkat.
- Dimainkan dari awal sampai tamat dalam kira-kira 15 sampai 25 menit.

## Bukan sasaran

- Save ke akun atau server. Cukup checkpoint di memori, plus simpan level terakhir di localStorage browser.
- Percabangan cerita atau banyak ending.
- Sistem level-up, EXP, toko, atau equipment.
- Musik orisinal. Kalau ada suara, pakai efek sederhana.

## Anti-sasaran (gagal walaupun jalan)

- Cerita melenceng dari A1: Bandung jadi jahat, Roro membunuh orang, atau ending berubah.
- Pertarungan yang terasa seperti grinding atau terlalu sulit sampai pemain berhenti di Level 1. Dosen harus bisa menamatkannya.
- Dialog yang tidak bisa dibaca karena terlalu cepat atau terlalu kecil.

## Batasan

- Hosting statis di Netlify. Tidak ada backend.
- Node.js sudah terpasang di laptop Lamis, jadi build pakai npm.
- Sprite dan tileset dibuat dengan SpriteCook (AI). Semua aset AI dicatat di bagian 08 AI disclosure.
- Lamis harus bisa mengubah teks dialog sendiri tanpa menyentuh kode game.

## Pendekatan yang dipertimbangkan

1. **Game browser dengan Phaser 3 (dipilih).** Hasilnya file statis yang cocok dengan Netlify. Bisa dites langsung di browser bawaan sampai tamat. Ukurannya kecil.
2. **Unity 6 2D.** Sudah terpasang (6000.0.84f1). Bisa build WebGL ke Netlify, tapi ukuran build besar, loading lama, dan siklus cek-perbaiki jauh lebih lambat. Lebih tepat kalau dosen mewajibkan Unity.
3. **RPG Maker.** Paling cepat menghasilkan "rasa RPG", tapi berbayar dan sebagian besar peta harus disusun manual oleh Lamis di editornya.

Lamis memilih pendekatan 1.

## Isi game

### Alur

Judul → Pembuka singkat (teks + gambar: Roro lolos lewat ilusi batu) → Level 1 → CS01 → Level 2 → Level 3 → CS02 → Level 4 → CS03 → Tamat (kredit + tombol main lagi).

### Level

| Level | Peta | Gaya dominan | Isi |
|---|---|---|---|
| 1. Desa Terpencil (pagi) | Desa kecil, 1 layar lebih sedikit | Eksplorasi + pertarungan tutorial + stealth ringan | Bicara dengan 3 warga. Begal mengganggu warga → **pertarungan tutorial**. Menyelinap melewati 2 prajurit patroli ke rumah tempat pakaian abdi dalem. |
| 2. Istana (siang) | Koridor, lumbung, aula | Quest + dialog + pertarungan latihan | Antar gulungan dan bagi beras ke 3 wakil desa (pilih takaran yang adil). Bar **Kecurigaan** naik kalau jawaban dialog tidak cocok dengan peran abdi dalem. Bandung menguji abdi dalem baru → **duel latihan** dengan prajurit. Selesai: Roro diangkat jadi tangan kanan. |
| 3. Ruang Arsip Rahasia (malam) | Ruang rak dan lorong remang | Stealth penuh | Penjaga berpatroli dengan area pandang. Roro bisa bersembunyi di balik rak dan memadamkan lilin agar area pandang mengecil. Cari 1 lontar asli di antara beberapa rak. Ketahuan → kembali ke checkpoint terakhir. Akhir level: Bandung masuk, Roro menjawab pertanyaannya (dialog). |
| 4. Ruang Kerja Raja → Aula (malam → pagi) | 1 ruangan | Dialog klimaks berbentuk battle | Bandung menyodorkan lencana. Roro menolak, melepas ilusi. Lalu **"duel kata-kata"** memakai layar battle: bar Amarah Bandung harus diturunkan sampai nol dengan aksi *Jujur*, *Tunjukkan Lontar*, *Mohon untuk Rakyat*. Ada batas giliran. Gagal → ulang duel. |

### Sistem pertarungan (Level 1 dan 2)

- Bergiliran, satu lawan satu. Layar battle terpisah dari peta.
- Roro: HP 30. Aksi:
  - **Serang** (keris): 6 sampai 8 damage.
  - **Ilusi**: serangan musuh berikutnya meleset. Tidak bisa dipakai dua giliran berturut-turut.
  - **Jimat**: pulihkan 10 HP, maksimal 2 kali per pertarungan.
- Begal (Level 1): HP 20, serangan 3 sampai 5. Prajurit latih (Level 2): HP 28, serangan 4 sampai 6, kadang bertahan.
- Kalah → ulang pertarungan dari awal dengan HP penuh. Tidak ada game over.
- Angka di atas titik awal. Builder boleh menyesuaikan supaya pertarungan tutorial bisa dimenangkan dalam 3 sampai 5 giliran.

### Duel kata-kata (Level 4)

Pakai tampilan battle yang sama. Amarah Bandung 100. Tiap giliran Bandung "menyerang" dengan tuduhan (teks dari CS03 dan naskah A1). Aksi Roro punya efek berbeda tergantung tuduhan, misalnya *Tunjukkan Lontar* paling kuat saat Bandung menyebut Prabu Baka. Ada 6 giliran. Amarah habis → menang → CS03.

### Stealth

- Penjaga berjalan di rute tetap dengan kerucut pandang yang terlihat di layar.
- Roro masuk kerucut → tanda "!" → kembali ke checkpoint.
- Tombol Shift untuk berjalan pelan. Berlari dekat penjaga membuat penjaga menoleh.
- Memadamkan lilin (E di dekat lilin) di Level 3 mengecilkan kerucut di area itu.

### Dialog

- Kotak dialog di bawah layar, potret tokoh di kiri, nama tokoh, teks muncul huruf demi huruf (bisa dipercepat dengan E).
- Pilihan jawaban di Level 2 dan 4.
- Semua teks disimpan di satu file data (`dialog.json` atau sejenisnya) supaya Lamis bisa mengedit tanpa menyentuh kode.

### Cutscene

- Dijalankan di mesin game: kamera bergerak, tokoh berjalan sendiri, kotak dialog muncul, layar memudar antar-scene. Pemain hanya menekan E untuk lanjut. Tombol untuk melewati cutscene tersedia.
- CS01: desa → gerbang istana (prajurit). CS02: ruang arsip → koridor (abdi dalem memanggil). CS03: aula → pernikahan di halaman.
- Teks persis dari file `[11] Cut Scene Game`. Dialog V.O. ditampilkan miring tanpa potret mulut bergerak.

### Versi HP (diminta Lamis)

- Game yang sama, satu tautan Netlify. Layar menyesuaikan ukuran (Phaser Scale FIT), dimainkan dalam posisi landscape. Kalau HP dipegang tegak, muncul ajakan untuk memutar HP.
- Kontrol sentuh muncul otomatis di perangkat sentuh: joystick/d-pad di kiri bawah, tombol **A** (bicara/ambil/lanjut) di kanan bawah, tombol jeda di pojok.
- Menu battle dan pilihan dialog bisa langsung diketuk.
- Teks dialog minimal setara 16px di layar HP.
- Dites di emulasi HP pada browser bawaan. Lamis tetap perlu mencoba di HP asli setelah deploy.

### HUD

HP Roro (saat battle), bar Kecurigaan (Level 2), tujuan saat ini di pojok kiri atas, ikon item yang dimiliki (pakaian abdi dalem, lontar).

## Tampilan

- Pixel art top-down, nuansa Jawa kuno: kayu, batu candi, kain batik, lampu minyak.
- Karakter yang perlu sprite berjalan 4 arah: Roro (samaran abdi dalem pria), Roro (wujud asli, untuk cutscene), Bandung, prajurit, begal, warga (2 sampai 3 variasi), abdi dalem.
- Potret dialog: Roro (dua versi), Bandung, prajurit, warga, abdi dalem.
- Tileset: desa, istana dalam, ruang arsip.
- Dibuat dengan SpriteCook dalam satu gaya yang konsisten.

## Yang sudah diputuskan Lamis

- Game RPG yang bisa dimainkan dengan kontrol, ada dialog dan cutscene.
- Linear, satu ending.
- Pertarungan ringan dan bagian stealth, supaya tidak monoton.
- Game browser (Phaser), di-deploy ke Netlify.
- Sprite dibuat dengan SpriteCook.

## Keputusan Claude (bisa dikoreksi)

- Pembagian gaya per level dan posisi pertarungan (begal di Level 1, duel latihan di Level 2). Keduanya adegan baru yang tidak ada di A1.
- Duel kata-kata di Level 4 memakai layar battle.
- Angka HP dan damage.
- Tidak ada game over, kalah selalu mengulang dari checkpoint.
- Target durasi 15 sampai 25 menit.
- Struktur folder: proyek game di `Game RPG/`, terpisah dari dokumen tugas.

## Keputusan tambahan setelah review (keputusan Claude)

- **Gambar:** game dibangun dulu dengan gambar sementara (kotak dan sprite polos) sampai bisa dimainkan dari awal sampai tamat. Sprite SpriteCook dipasang setelahnya. Ukuran tile 32x32 piksel, sprite karakter 32x48 piksel, animasi jalan 4 arah x 4 frame. Daftar aset ditambah: gerbang istana, halaman istana, Roro dan Bandung berbusana pengantin, kerumunan warga.
- **Dialog di luar cutscene** (pembuka, warga, begal, wakil desa, pilihan jawaban Kecurigaan, pertanyaan Bandung di Level 3, adegan lencana, tuduhan di duel Level 4) ditulis Claude sebagai draf. Sumbernya skenario A1 (`[6] Assessment 1`) dan isi Assessment 2. Semua draf disimpan di file data dialog dan ditandai supaya Lamis bisa membaca dan mengubahnya sebelum dikumpulkan.
- **Level 4 dan CS03 tidak tumpang tindih.** Duel kata-kata terjadi malam itu di Ruang Kerja Raja, tepat setelah Roro melepas ilusi. Isinya kemarahan dan tuduhan Bandung saat pertama tahu, diambil dari adegan pengakuan di A1. Menang duel berarti Bandung berhenti menyerang, tapi belum memaafkan. Lalu CS03 berjalan utuh sesuai naskah: pagi di Aula Utama, Bandung memaafkan, lalu pernikahan.

## Tenggat dan urutan prioritas

Tenggat: besok, 2026-12-04. Urutan kerja supaya selalu ada versi yang bisa ditamatkan:

1. **Inti (wajib):** judul, berjalan di peta, kotak dialog, 4 level, battle Level 1, stealth Level 3, duel kata-kata Level 4, CS01 sampai CS03, tamat. Gambar sementara boleh. Deploy ke Netlify.
2. **Lengkap:** versi HP, duel latihan Level 2, bar Kecurigaan, stealth ringan Level 1.
3. **Polesan:** sprite SpriteCook, efek suara, transisi.
4. **Dipotong kalau waktu habis:** tugas bagi beras (diganti satu dialog pilihan), mekanik lilin, Shift untuk berjalan pelan, simpan progres di localStorage.

Target durasi turun menjadi 10 sampai 15 menit.

## Diserahkan ke builder

- Versi Phaser dan tooling build (misalnya Vite).
- Cara menyusun peta (Tiled atau array di kode).
- Detail AI penjaga, rute patroli, dan tata letak peta.
- Efek suara, transisi, dan polesan visual.
