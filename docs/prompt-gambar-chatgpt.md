# Prompt gambar untuk ChatGPT

Semua gambar ini opsional. Simpan hasilnya sebagai PNG dengan nama file yang persis sama, di folder yang disebut. Game akan memakainya otomatis; kalau filenya tidak ada, game tetap jalan dengan gambar buatan kode.

Setelah menyimpan gambar, jalankan `npm run build` lagi supaya gambarnya ikut masuk ke folder `dist/` untuk Netlify.

Tips supaya gayanya seragam: buat semuanya dalam satu percakapan ChatGPT, kirim dulu "Gaya" di bawah, lalu minta satu per satu. Kalau satu hasil sudah pas, bilang "pakai gaya yang sama persis dengan gambar tadi".

**Gaya (kirim pertama kali):**
> Untuk semua gambar berikutnya, pakai gaya ilustrasi digital lukisan semi-realis bernuansa wayang dan batik Jawa abad ke-9, warna hangat (cokelat tanah, merah bata, emas kusam, hijau tua), cahaya lembut, tanpa teks, tanpa tulisan, tanpa watermark.

## Potret dialog → `public/assets/portraits/`

Rasio 4:5 (tegak), tampak dari dada ke atas, menghadap sedikit ke samping, latar polos gelap cokelat.

| File | Prompt |
|---|---|
| `roro.png` | Potret Roro Jonggrang yang sedang menyamar sebagai pemuda abdi istana: wajah perempuan muda yang lembut tapi waspada, rambut disembunyikan di balik blangkon cokelat, memakai beskap biru tua sederhana. Ekspresi tegang, menyimpan rahasia. |
| `roro_asli.png` | Potret Roro Jonggrang, putri Prambanan, perempuan muda anggun: rambut disanggul dengan tusuk emas, kebaya merah tua, kalung emas kecil. Tatapan tegas dan berduka. |
| `bandung.png` | Potret Bandung Bondowoso, raja muda penakluk yang gagah: mahkota emas, jubah biru tua berhias emas, kumis tipis, tatapan tajam dan dingin tapi tidak jahat murni. |
| `prajurit.png` | Potret prajurit istana Jawa: helm logam sederhana, baju zirah kulit hijau kusam, memegang tombak, wajah lelah. |
| `begal.png` | Potret begal (perampok jalanan) Jawa: bertelanjang dada, ikat kepala merah, jenggot kasar, golok di bahu, seringai mengancam. |
| `warga1.png` | Potret Pak Darmo, petani desa paruh baya: caping bambu, baju lurik cokelat, wajah kurus dan cemas. |
| `warga2.png` | Potret Mbok Sumi, perempuan desa tua: rambut beruban disanggul, kebaya hijau pudar, wajah keriput dan sedih. |
| `warga3.png` | Potret Lastri, gadis desa: rambut hitam panjang terurai, kebaya hijau tua sederhana, wajah berani. |
| `abdi.png` | Potret Ki Lurah Abdi, kepala abdi dalem istana: blangkon, beskap gelap, wajah tegas dan curiga. |
| `wakil.png` | Potret penasihat istana tua: peci hitam, rambut dan kumis putih, beskap krem, wajah bijak dan letih. |

## Latar → `public/assets/bg/`

Rasio 16:9 (mendatar), tanpa tokoh manusia (tokoh sudah digambar game di atasnya), bagian bawah sepertiga agak polos karena tertutup kotak dialog.

| File | Dipakai di | Prompt |
|---|---|---|
| `title.png` | Layar judul | Siluet candi-candi Prambanan saat senja, langit oranye-ungu, kabut tipis, suasana muram dan misterius. |
| `war.png` | Intro | Medan perang setelah pertempuran di dekat Prambanan, panji-panji robek, asap, langit merah gelap. |
| `village.png` | Scene 01 desa | Desa Jawa kuno yang sepi di pagi hari, rumah kayu beratap ijuk, jalan tanah, lumbung kosong, pepohonan. |
| `gate.png` | Gerbang istana | Gerbang istana batu Jawa kuno yang megah di siang hari, dilihat dari depan, tangga batu. |
| `archive.png` | Ruang arsip | Ruang arsip istana malam hari, rak kayu penuh lontar, dua lilin menyala, bayangan panjang. |
| `corridor.png` | Lorong | Lorong istana batu di malam hari, obor di dinding, tiang-tiang berukir. |
| `hall.png` | Pendapa | Pendapa istana Jawa kuno yang luas, karpet merah di tengah, tiang kayu berukir emas, singgasana di ujung. |
| `courtyard.png` | Halaman | Halaman istana di malam hari, jalan batu, rumput, bulan purnama, candi di kejauhan. |
| `battle.png` | Pertarungan | Jalan tanah di pinggir hutan Jawa saat senja, cocok untuk latar pertarungan, tengahnya kosong. |
| `duel.png` | Duel kata-kata | Bagian dalam pendapa istana di malam hari, cahaya obor merah keemasan, suasana tegang, tengahnya kosong. |

Mulai dari yang paling sering terlihat: `roro.png`, `roro_asli.png`, `bandung.png`, lalu `title.png`.

Jangan lupa tambahkan di bagian pernyataan AI (bagian 08) bahwa gambar potret dan latar dibuat dengan ChatGPT.
