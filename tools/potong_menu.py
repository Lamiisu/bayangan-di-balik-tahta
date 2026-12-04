"""Siapkan gambar main menu (ChatGPT) untuk layar judul.

Jalankan dari folder Game RPG:  python -I tools/potong_menu.py "main menu.jpeg"
Hasil:
  public/assets/ui/menu_utama.png  - latar 960x540, tulisan "Suara: nyala (M)" dihapus
                                     (diganti tombol suara asli di game)
  public/assets/ui/menu_mulai.png  - potongan tombol "Mulai" untuk efek kilau
Koordinat di bawah dalam ukuran gambar asli 1376x768.
"""
import json
import sys
from pathlib import Path

from PIL import Image

LAYAR = (960, 540)
TEKS_SUARA = (1185, 8, 1353, 36)      # kotak tulisan suara bawaan gambar
TOMBOL_MULAI = (455, 383, 918, 510)   # tombol emas + ornamen kiri-kanan


def hapus_baris(im, kotak):
    """Isi kotak dengan warna piksel tepat di kirinya, baris per baris (langit gelap rata)."""
    x0, y0, x1, y1 = kotak
    px = im.load()
    for y in range(y0, y1):
        r = g = b = 0
        for dx in range(1, 9):
            pr, pg, pb = px[x0 - dx, y][:3]
            r, g, b = r + pr, g + pg, b + pb
        warna = (r // 8, g // 8, b // 8)
        for x in range(x0, x1):
            px[x, y] = warna


def main():
    sumber = Path(sys.argv[1])
    keluar = Path('public/assets/ui')
    asli = Image.open(sumber).convert('RGB')
    skala = LAYAR[0] / asli.width

    bersih = asli.copy()
    hapus_baris(bersih, TEKS_SUARA)
    bersih.resize(LAYAR, Image.LANCZOS).save(keluar / 'menu_utama.png', optimize=True)

    x0, y0, x1, y1 = TOMBOL_MULAI
    tombol = asli.crop(TOMBOL_MULAI)
    ukuran = (round((x1 - x0) * skala), round((y1 - y0) * skala))
    tombol.resize(ukuran, Image.LANCZOS).save(keluar / 'menu_mulai.png', optimize=True)

    # posisi tengah tombol di layar 960x540, dibaca TitleScene
    meta_path = keluar / 'ui.json'
    meta = json.loads(meta_path.read_text(encoding='utf-8'))
    meta['menu_mulai'] = {
        'w': ukuran[0], 'h': ukuran[1],
        'x': round((x0 + x1) / 2 * skala), 'y': round((y0 + y1) / 2 * skala),
    }
    meta_path.write_text(json.dumps(meta, indent=1), encoding='utf-8')
    print('ok', ukuran, meta['menu_mulai'])


if __name__ == '__main__':
    main()
