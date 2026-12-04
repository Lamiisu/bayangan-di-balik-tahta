"""Potong UI kit (gui.jpeg, 1200x896) menjadi potongan PNG transparan untuk game.

Pakai:  python tools/potong_gui.py gui.jpeg [folder-pratinjau]
Hasil:  public/assets/ui/<nama>.png  (+ ui.json berisi ukuran sudut untuk panel 9-potong)

Tulisan contoh yang sudah tercetak di kit (mis. "Jujur", "Bandung") dihapus dengan mengisi
bagian dalam elemen memakai warna dari bagian yang kosong, supaya teks game bisa ditulis di atasnya.
"""
import json
import os
import sys
from collections import deque

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public', 'assets', 'ui')
TOLERANCE = 40

# nama: kotak kasar di kit, area tulisan yang dihapus, sudut 9-potong [kiri, kanan, atas, bawah]
# erase: (x0, y0, x1, y1) sebagai pecahan ukuran elemen setelah dipangkas
#   'rows'  = tiap baris diisi warna dari tepat di kiri area (aman untuk gradasi)
#   'solid' = diisi satu warna yang diambil di titik 'sample'
#   'clear' = dibuat transparan (bingkai yang nanti diisi potret)
PIECES = {
    'tag': {'box': (80, 167, 201, 205), 'exact': True, 'erase': (0.1, 0.18, 0.92, 0.82), 'fill': 'rows', 'slice': [10, 10, 10, 10]},
    'dialog': {'box': (22, 160, 645, 340), 'mirror_left': True, 'slice': [72, 72, 66, 66]},
    'narasi': {'box': (665, 180, 1175, 338), 'slice': [16, 16, 16, 16]},
    'tombol': {'box': (28, 525, 402, 620), 'erase': (0.1, 0.22, 0.9, 0.78), 'fill': 'rows', 'slice': [14, 14, 14, 14]},
    'tombol_pilih': {'box': (26, 636, 404, 714), 'erase': (0.1, 0.2, 0.9, 0.8), 'fill': 'rows', 'slice': [22, 22, 18, 18]},
    'tombol_mati': {'box': (444, 638, 756, 710), 'erase': (0.08, 0.2, 0.92, 0.8), 'fill': 'rows', 'slice': [12, 12, 12, 12]},
    'panel_pemain': {'box': (24, 362, 450, 486), 'erase': (0.07, 0.2, 0.95, 0.84), 'fill': 'solid', 'sample': (0.7, 0.3), 'slice': [36, 36, 36, 36], 'clear_top': True},
    'panel_musuh': {'box': (466, 362, 924, 486), 'erase': (0.07, 0.2, 0.95, 0.84), 'fill': 'solid', 'sample': (0.7, 0.3), 'slice': [36, 36, 36, 36], 'clear_top': True},
    'banner': {'box': (25, 18, 652, 130), 'erase_px': (180, 52, 470, 108), 'fill': 'rows'},
    'menang': {'box': (918, 40, 1168, 146)},
    'bingkai': {'box': (896, 662, 1182, 880), 'erase': (0.1, 0.13, 0.9, 0.87), 'fill': 'clear', 'slice': [40, 40, 40, 40]},
    'kursor': {'box': (768, 788, 828, 878)},
}


def dist(a, b):
    return abs(a[0] - b[0]) + abs(a[1] - b[1]) + abs(a[2] - b[2])


def matte(rgba, bg):
    px = rgba.load()
    w, h = rgba.size
    seen = bytearray(w * h)
    queue = deque([(x, y) for x in range(w) for y in (0, h - 1)] + [(x, y) for y in range(h) for x in (0, w - 1)])
    while queue:
        x, y = queue.popleft()
        if x < 0 or y < 0 or x >= w or y >= h or seen[y * w + x]:
            continue
        seen[y * w + x] = 1
        p = px[x, y]
        if p[3] and dist(p, bg) > TOLERANCE:
            continue
        px[x, y] = (0, 0, 0, 0)
        queue.extend([(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)])


def fill_inner(img, rect, mode, sample=None):
    px = img.load()
    x0, y0, x1, y1 = rect
    if mode == 'clear':
        for y in range(y0, y1):
            for x in range(x0, x1):
                px[x, y] = (0, 0, 0, 0)
        return
    if mode == 'solid':
        sx, sy = sample
        block = sorted((px[x, y] for x in range(sx - 3, sx + 4) for y in range(sy - 3, sy + 4)), key=lambda c: c[0] + c[1] + c[2])
        color = block[len(block) // 2]
        for y in range(y0, y1):
            for x in range(x0, x1):
                px[x, y] = color
        return
    # 'rows': tiap baris diisi rata-rata 5 piksel tepat di kiri area tulisan
    for y in range(y0, y1):
        samples = [px[x, y] for x in range(x0 - 6, x0 - 1)]
        color = tuple(sum(c[i] for c in samples) // len(samples) for i in range(4))
        for x in range(x0, x1):
            px[x, y] = color


def main():
    sheet = Image.open(sys.argv[1]).convert('RGBA')
    preview = sys.argv[2] if len(sys.argv) > 2 else None
    bg = sheet.getpixel((600, 340))
    os.makedirs(OUT, exist_ok=True)

    # pertahankan kunci dari alat lain (mis. menu_mulai dari potong_menu.py)
    meta_path = os.path.join(OUT, 'ui.json')
    meta = json.load(open(meta_path, encoding='utf-8')) if os.path.exists(meta_path) else {}
    for name, spec in PIECES.items():
        crop = sheet.crop(spec['box'])
        if spec.get('exact'):
            bbox = (0, 0, crop.width, crop.height)
        else:
            matte(crop, bg)
            bbox = crop.getbbox()
            crop = crop.crop(bbox)
        if spec.get('clear_top'):
            # sisa tulisan mockup di atas bingkai: buang semua di atas baris kosong pertama
            alpha = crop.split()[3]
            gap = next((y for y in range(min(16, crop.height)) if alpha.crop((0, y, crop.width, y + 1)).getbbox() is None), 0)
            if gap:
                crop.paste((0, 0, 0, 0), (0, 0, crop.width, gap))
                top = crop.getbbox()
                bbox = (bbox[0] + top[0], bbox[1] + top[1], bbox[0] + top[2], bbox[1] + top[3])
                crop = crop.crop(top)
        w, h = crop.size
        if spec.get('mirror_left'):
            # label "Bandung" menutupi bingkai kiri atas; kotaknya simetris, jadi pakai cermin separuh kanan
            right = crop.crop((w - w // 2, 0, w, h)).transpose(Image.FLIP_LEFT_RIGHT)
            crop.paste(right, (0, 0))
        if 'erase' in spec:
            fx0, fy0, fx1, fy1 = spec['erase']
            sample = spec.get('sample', (0, 0))
            fill_inner(crop, (round(w * fx0), round(h * fy0), round(w * fx1), round(h * fy1)), spec['fill'],
                       (round(w * sample[0]), round(h * sample[1])))
        if 'erase_px' in spec:
            bx, by = spec['box'][0] + bbox[0], spec['box'][1] + bbox[1]
            tx0, ty0, tx1, ty1 = spec['erase_px']
            fill_inner(crop, (tx0 - bx, ty0 - by, tx1 - bx, ty1 - by), spec['fill'])
        crop.save(os.path.join(OUT, f'{name}.png'))
        meta[name] = {'w': w, 'h': h}
        if 'slice' in spec:
            meta[name]['slice'] = spec['slice']
        print(f'{name}: {w}x{h}')

    with open(os.path.join(OUT, 'ui.json'), 'w', encoding='utf-8') as f:
        json.dump(meta, f, indent=1)

    if preview:
        pieces = [Image.open(os.path.join(OUT, f'{n}.png')) for n in PIECES]
        width = 1300
        rows, row, x, rh = [], [], 0, 0
        for p in pieces:
            if x + p.width + 10 > width:
                rows.append((row, rh))
                row, x, rh = [], 0, 0
            row.append((x, p))
            x += p.width + 10
            rh = max(rh, p.height)
        rows.append((row, rh))
        out = Image.new('RGBA', (width, sum(r[1] + 10 for r in rows)), (60, 110, 80, 255))
        y = 0
        for row, rh in rows:
            for x, p in row:
                out.paste(p, (x, y), p)
            y += rh + 10
        out.save(os.path.join(preview, 'gui_preview.png'))


if __name__ == '__main__':
    main()
