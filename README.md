# Bayangan di Balik Tahta

RPG linear bergaya pixel art, adaptasi cerita Roro Jonggrang. Dibuat dengan Phaser 3 untuk mata kuliah Teknik Penceritaan Digital.

**[▶ Mainkan di browser](https://lamiisu.github.io/bayangan-di-balik-tahta/)**

![Latar perang dalam game](public/assets/bg/war.png)

## Tentang game
- Empat level berurutan dengan gaya main berbeda, termasuk pertarungan ringan dan mengendap-endap
- Cutscene dan dialog berbahasa Indonesia
- Musik gamelan dan efek suara disintesis langsung dengan Web Audio
- Bisa dimainkan dengan keyboard atau layar sentuh (posisi landscape)

## Kontrol
| Aksi | Keyboard | Layar sentuh |
|---|---|---|
| Berjalan | WASD / panah | Joystick |
| Bicara, ambil, lanjut | E / Spasi / Enter | Tombol A, ketuk kotak dialog |
| Jeda | Esc | Tombol jeda |
| Suara | M | Menu jeda |

## Menjalankan di komputer
```bash
npm install
npm run dev     # jalankan
npm test        # pengujian
npm run build   # hasil di folder dist/
```

## Struktur
| Folder | Isi |
|---|---|
| `src/scenes` | Layar: judul, level, pertarungan, cutscene, akhir |
| `src/systems` | Logika alur, dialog, duel, dan stealth |
| `src/data` | Level, dialog, dan cutscene |
| `public/assets` | Gambar yang dipakai game |
| `tools` | Skrip pemotong gambar |

Gambar karakter dan latar dibuat dengan bantuan ChatGPT (OpenAI).
