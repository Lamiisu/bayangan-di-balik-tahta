"""Siapkan gambar latar cutscene (ChatGPT) menjadi public/assets/bg/<nama>.png 960x540.

Jalankan dari folder Game RPG:
  python -I tools/siapkan_latar.py "bg desa.jpeg" village
  python -I tools/siapkan_latar.py awal.jpeg war --atas 545 --hapus 1222,8,1358,48

--atas Y     pakai hanya bagian gambar di atas baris Y (mis. mockup yang sudah berisi kotak dialog);
             bagian itu ditaruh di atas layar dan sisanya diisi gelap, tempat kotak dialog game.
--dari Y     buang bagian gambar di atas baris Y (mis. atap), supaya tokoh di gambar naik ke atas kotak dialog.
--hapus BOX  kotak x0,y0,x1,y1 (koordinat gambar asli) yang diisi warna di kirinya, baris per baris
             (mis. tombol "Lewati" bawaan mockup). Boleh lebih dari satu.
--tambal B   x0,y0,x1,y1,dx,dy: isi kotak dengan potongan dari (x+dx, y+dy). Untuk menghapus tokoh di
             lantai bermotif, geser satu/dua periode ubin (lantai istana: ~45 px).
--cermin B   x0,y0,x1,y1,cx: isi kotak dengan cerminan mendatar terhadap garis x=cx (mis. karpet simetris).
--gelap B    x0,y0,x1,y1: isi kotak dengan warna gelap (mis. HUD mockup yang nanti tertutup HUD game).
"""
import argparse
from pathlib import Path

from PIL import Image

LAYAR = (960, 540)
GELAP = (20, 14, 11)


def hapus_baris(im, kotak):
    x0, y0, x1, y1 = kotak
    px = im.load()
    rata = lambda xs, y: [sum(px[x, y][c] for x in xs) / len(xs) for c in range(3)]
    for y in range(y0, y1):
        kiri = rata(range(x0 - 8, x0), y)
        # kalau ada piksel di kanan kotak, warnai bergradasi kiri -> kanan supaya tidak terlihat sebagai blok
        kanan = rata(range(x1, min(x1 + 8, im.width)), y) if x1 < im.width else kiri
        for x in range(x0, x1):
            t = (x - x0) / max(1, x1 - x0 - 1)
            px[x, y] = tuple(round(a * (1 - t) + b * t) for a, b in zip(kiri, kanan))


def tambal(im, asli, x0, y0, x1, y1, dx, dy):
    # sumber diambil dari salinan asli supaya tambalan tidak saling menimpa
    im.paste(asli.crop((x0 + dx, y0 + dy, x1 + dx, y1 + dy)), (x0, y0))


def cermin(im, asli, x0, y0, x1, y1, cx):
    sx0, sx1 = 2 * cx - x1, 2 * cx - x0
    im.paste(asli.crop((sx0, y0, sx1, y1)).transpose(Image.FLIP_LEFT_RIGHT), (x0, y0))


def angka(teks):
    return [int(v) for v in teks.split(',')]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('sumber')
    ap.add_argument('nama')
    ap.add_argument('--atas', type=int)
    ap.add_argument('--dari', type=int, default=0)
    ap.add_argument('--hapus', action='append', default=[])
    ap.add_argument('--tambal', action='append', default=[])
    ap.add_argument('--cermin', action='append', default=[])
    ap.add_argument('--gelap', action='append', default=[])
    a = ap.parse_args()

    im = Image.open(a.sumber).convert('RGB')
    asli = im.copy()
    for kotak in a.tambal:
        tambal(im, asli, *angka(kotak))
    for kotak in a.cermin:
        cermin(im, asli, *angka(kotak))
    for kotak in a.gelap:
        im.paste(GELAP, tuple(angka(kotak)))
    for kotak in a.hapus:
        hapus_baris(im, tuple(angka(kotak)))

    if a.atas or a.dari:
        bawah = a.atas or im.height
        bagian = im.crop((0, a.dari, im.width, bawah))
        tinggi = round((bawah - a.dari) * LAYAR[0] / im.width)
        hasil = Image.new('RGB', LAYAR, GELAP)
        hasil.paste(bagian.resize((LAYAR[0], tinggi), Image.LANCZOS), (0, 0))
        # sambungan halus dari gambar ke area gelap
        for i in range(24):
            y = tinggi - 24 + i
            t = i / 24
            for x in range(LAYAR[0]):
                r, g, b = hasil.getpixel((x, y))
                hasil.putpixel((x, y), tuple(round(c * (1 - t) + d * t) for c, d in zip((r, g, b), GELAP)))
    else:
        hasil = im.resize(LAYAR, Image.LANCZOS)

    keluar = Path('public/assets/bg') / f'{a.nama}.png'
    hasil.save(keluar, optimize=True)
    print('ok', keluar)


if __name__ == '__main__':
    main()
