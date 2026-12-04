"""Potong lembar karakter (character sheet) dari ChatGPT menjadi aset game.

Pakai:  python tools/potong_sprite.py <folder-lembar> [folder-pratinjau]

Setiap lembar 1264x848 berisi potret besar di kiri atas dan baris sprite jalan di atas tengah.
Hasil:
  public/assets/portraits/<kunci>.png   potret dialog (240x300)
  public/assets/sprites/<kunci><akhiran>.png   6 frame 32x48: '', _d1 (depan), _s0, _s1 (samping, hadap kanan), _u0, _u1 (belakang)
"""
import os
import sys
from collections import deque

from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# nama file lembar -> kunci karakter di src/art/characters.js
SHEETS = {
    'roro_menyamar.jpeg': 'roro',
    'roro RPG Sprite Sheet': 'roro_asli',
    'bandung bondowoso.jpeg': 'bandung',
    'prajurit.jpeg': 'prajurit',
    'begal.jpeg': 'begal',
    'warga1.jpeg': 'warga1',
    'warga2.jpeg': 'warga2',
    'warga3.jpeg': 'warga3',
    'abdi.jpeg': 'abdi',
    'wakil.jpeg': 'wakil',
}
# Tata letak lembar. pick: akhiran frame -> (baris, kolom, dicerminkan?)
LAYOUTS = {
    # 1264x848: satu baris jalan berisi depan, depan, samping, samping, belakang
    'standar': {
        'portrait': (15, 25, 390, 445),
        'rows': [(415, 22, 875, 192)],
        'count': [5],
        'pick': {'': (0, 0, False), '_d1': (0, 1, False), '_s0': (0, 2, False), '_s1': (0, 3, False),
                 '_u0': (0, 4, False), '_u1': (0, 4, True)},
    },
    # 1536x1024 (Roro berkebaya): baris 1 depan x2, serong x2, belakang x2; baris 2 jalan samping
    'kebaya': {
        'portrait': (40, 10, 355, 418),
        'rows': [(370, 25, 1085, 226), (370, 228, 1085, 412)],
        'count': [6, 6],
        'pick': {'': (0, 0, False), '_d1': (0, 1, False), '_s0': (1, 0, False), '_s1': (1, 1, False),
                 '_u0': (0, 4, False), '_u1': (0, 5, False)},
    },
}
LAYOUT_OF = {'roro RPG Sprite Sheet': 'kebaya'}
FRAME_W, FRAME_H = 32, 48
# Latar lembar sangat rata (selisih maks ~11), sedangkan pakaian gelap (beskap, navy) hanya ~16-20.
# Jadi latar diambil ketat, lalu tepi yang masih kecokelatan dikikis sedikit.
TOLERANCE = 13
EDGE_TOLERANCE = 30
EDGE_PASSES = 2


def dist(a, b):
    return abs(a[0] - b[0]) + abs(a[1] - b[1]) + abs(a[2] - b[2])


def background_color(im):
    w, h = im.size
    samples = sorted(im.getpixel((x, y)) for x, y in [(3, 3), (w - 4, 3), (3, h - 4), (w - 4, h - 4), (w // 2, h - 4), (620, 460)])
    return samples[len(samples) // 2]


def foreground_columns(im, box, bg):
    x0, y0, x1, y1 = box
    cols = []
    for x in range(x0, x1):
        cols.append(any(dist(im.getpixel((x, y)), bg) > 24 for y in range(y0, y1, 2)))
    segments, start = [], None
    for i, on in enumerate(cols + [False]):
        if on and start is None:
            start = i
        elif not on and start is not None:
            if i - start > 12:
                segments.append((x0 + start, x0 + i))
            start = None
    return segments


def matte(crop, bg):
    """Latar yang terhubung ke tepi potongan dijadikan transparan (isi sprite yang mirip latar tetap aman)."""
    rgba = crop.convert('RGBA')
    px = rgba.load()
    w, h = rgba.size
    seen = [[False] * h for _ in range(w)]
    queue = deque([(x, y) for x in range(w) for y in (0, h - 1)] + [(x, y) for y in range(h) for x in (0, w - 1)])
    while queue:
        x, y = queue.popleft()
        if x < 0 or y < 0 or x >= w or y >= h or seen[x][y]:
            continue
        seen[x][y] = True
        if dist(px[x, y], bg) > TOLERANCE:
            continue
        px[x, y] = (0, 0, 0, 0)
        queue.extend([(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)])
    # kikis halo JPEG: piksel tepi yang masih mirip latar
    for _ in range(EDGE_PASSES):
        edge = []
        for x in range(w):
            for y in range(h):
                if px[x, y][3] == 0:
                    continue
                near_clear = any(0 <= nx < w and 0 <= ny < h and px[nx, ny][3] == 0
                                 for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
                if near_clear and dist(px[x, y], bg) <= EDGE_TOLERANCE:
                    edge.append((x, y))
        for x, y in edge:
            px[x, y] = (0, 0, 0, 0)
    return rgba


def to_frame(sprite):
    """Kecilkan ke 32x48 dengan kaki di dasar, lalu tegaskan alfa supaya tetap tajam seperti piksel."""
    bbox = sprite.getbbox()
    sprite = sprite.crop(bbox)
    scale = min((FRAME_W - 2) / sprite.width, (FRAME_H - 1) / sprite.height)
    size = (max(1, round(sprite.width * scale)), max(1, round(sprite.height * scale)))
    # premultiply supaya tepi tidak bercampur warna latar
    r, g, b, a = sprite.split()
    pm = Image.merge('RGB', [Image.composite(c, Image.new('L', sprite.size, 0), a) for c in (r, g, b)])
    pm = pm.resize(size, Image.BOX)
    alpha = a.resize(size, Image.BOX)
    out = Image.new('RGBA', size)
    opx, ppx, apx = out.load(), pm.load(), alpha.load()
    for y in range(size[1]):
        for x in range(size[0]):
            al = apx[x, y]
            if al >= 110:
                c = ppx[x, y]
                k = 255 / al
                opx[x, y] = (min(255, round(c[0] * k)), min(255, round(c[1] * k)), min(255, round(c[2] * k)), 255)
    frame = Image.new('RGBA', (FRAME_W, FRAME_H))
    frame.paste(out, ((FRAME_W - size[0]) // 2, FRAME_H - size[1]), out)
    return frame


def drop_strays(sprite):
    """Buang potongan kecil yang terpisah (mis. ujung mahkota dari baris di bawahnya)."""
    px = sprite.load()
    w, h = sprite.size
    seen = set()
    for sx in range(w):
        for sy in range(h):
            if (sx, sy) in seen or px[sx, sy][3] == 0:
                continue
            comp, queue = [], deque([(sx, sy)])
            seen.add((sx, sy))
            while queue:
                x, y = queue.popleft()
                comp.append((x, y))
                for nx in range(x - 1, x + 2):
                    for ny in range(y - 1, y + 2):
                        if 0 <= nx < w and 0 <= ny < h and (nx, ny) not in seen and px[nx, ny][3]:
                            seen.add((nx, ny))
                            queue.append((nx, ny))
            top = min(y for _, y in comp)
            if len(comp) < 60 or top > h * 0.8:
                for x, y in comp:
                    px[x, y] = (0, 0, 0, 0)
    return sprite


def portrait(im, bg, box):
    crop = im.crop(box)
    bbox = matte(crop, bg).getbbox()
    x0, y0, x1, y1 = bbox
    # perbesar ke rasio 4:5 dengan latar asli, lalu ke 240x300
    w, h = x1 - x0, y1 - y0
    target_w = max(w, round(h * 0.8))
    target_h = round(target_w * 1.25)
    cx = (x0 + x1) // 2
    box = (cx - target_w // 2, y1 - target_h, cx - target_w // 2 + target_w, y1)
    canvas = Image.new('RGB', (target_w, target_h), bg)
    canvas.paste(crop.crop((max(0, box[0]), max(0, box[1]), min(crop.width, box[2]), box[3])), (max(0, -box[0]), max(0, -box[1])))
    return canvas.resize((240, 300), Image.LANCZOS)


def main():
    src = sys.argv[1]
    preview_dir = sys.argv[2] if len(sys.argv) > 2 else None
    out_p = os.path.join(ROOT, 'public', 'assets', 'portraits')
    out_s = os.path.join(ROOT, 'public', 'assets', 'sprites')
    os.makedirs(out_p, exist_ok=True)
    os.makedirs(out_s, exist_ok=True)
    previews = []
    for name, key in SHEETS.items():
        path = os.path.join(src, name)
        if not os.path.exists(path):
            print(f'lewati {key}: {name} tidak ada')
            continue
        layout = LAYOUTS[LAYOUT_OF.get(name, 'standar')]
        im = Image.open(path).convert('RGB')
        bg = background_color(im)
        portrait(im, bg, layout['portrait']).save(os.path.join(out_p, f'{key}.png'))

        rows = []
        for box, expected in zip(layout['rows'], layout['count']):
            segs = foreground_columns(im, box, bg)
            if len(segs) != expected:
                print(f'PERINGATAN {key}: ketemu {len(segs)} frame di baris {box}, bukan {expected}: {segs}')
                break
            rows.append([drop_strays(matte(im.crop((sx0 - 3, box[1], sx1 + 3, box[3])), bg)) for sx0, sx1 in segs])
        if len(rows) != len(layout['rows']):
            continue
        # Di lembar ChatGPT sprite samping sudah menghadap kanan, sesuai yang dipakai game (kiri = dibalik).
        frames = {}
        for suffix, (row, col, mirror) in layout['pick'].items():
            frame = to_frame(rows[row][col])
            frames[suffix] = ImageOps.mirror(frame) if mirror else frame
        for suffix, frame in frames.items():
            frame.save(os.path.join(out_s, f'{key}{suffix}.png'))
        print(f'{key}: bg={bg}')
        previews.append((key, frames))

    if preview_dir and previews:
        sheet = Image.new('RGBA', (6 * 40 * 3, len(previews) * 52 * 3), (90, 140, 70, 255))
        for row, (_, frames) in enumerate(previews):
            for col, frame in enumerate(frames.values()):
                big = frame.resize((FRAME_W * 3, FRAME_H * 3), Image.NEAREST)
                sheet.paste(big, (col * 40 * 3, row * 52 * 3), big)
        sheet.save(os.path.join(preview_dir, 'sprites_preview.png'))


if __name__ == '__main__':
    main()
