import { COLORS, textStyle } from './theme.js';

// Elemen GUI dari public/assets/ui (dipotong oleh tools/potong_gui.py dari gui.jpeg).
// Kalau gambarnya tidak ada, pemanggil memakai kotak polos seperti sebelumnya.

export const UI_KEYS = ['dialog', 'narasi', 'tag', 'tombol', 'tombol_pilih', 'tombol_mati', 'panel_pemain', 'panel_musuh', 'banner', 'menang', 'bingkai', 'kursor'];

export const hasUi = (scene, name) => scene.textures.exists(`ui_${name}`) && Boolean(scene.cache.json.get('ui_meta')?.[name]);

const ensureSlices = (scene, name) => {
  const tex = scene.textures.get(`ui_${name}`);
  if (tex.has('s0')) return;
  const { w, h, slice: [l, r, t, b] } = scene.cache.json.get('ui_meta')[name];
  const cols = [[0, l], [l, w - l - r], [w - r, r]];
  const rows = [[0, t], [t, h - t - b], [h - b, b]];
  rows.forEach(([fy, fh], j) => cols.forEach(([fx, fw], i) => tex.add(`s${j * 3 + i}`, 0, fx, fy, fw, fh)));
};

// Panel 9-potong: sudut tetap, sisi dan tengah direntang. Jalan di WebGL maupun Canvas
// (NineSlice bawaan Phaser hanya WebGL). Titik (x, y) = tengah panel.
export const makePanel = (scene, x, y, width, height, name) => {
  ensureSlices(scene, name);
  const { slice: [l, r, t, b] } = scene.cache.json.get('ui_meta')[name];
  const k = Math.min(1, width / (l + r), height / (t + b));
  const [dl, dr, dt, db] = [l, r, t, b].map((v) => Math.round(v * k));
  const cols = [[0, dl], [dl, width - dl - dr], [width - dr, dr]];
  const rows = [[0, dt], [dt, height - dt - db], [height - db, db]];
  const container = scene.add.container(x, y);
  rows.forEach(([py, ph], j) => cols.forEach(([px, pw], i) => {
    if (pw <= 0 || ph <= 0) return;
    container.add(scene.add.image(px - width / 2, py - height / 2, `ui_${name}`, `s${j * 3 + i}`).setOrigin(0).setDisplaySize(pw, ph));
  }));
  container.setSize(width, height);
  return container;
};

// Banner berukir dengan tulisan di tengah papannya (atau tulisan berlatar gelap kalau gambar tidak ada).
export const makeTitleBanner = (scene, x, y, text, { size = 26, scale = 0.62 } = {}) => {
  const label = scene.add.text(0, 0, text, textStyle(size, COLORS.textGold, { fontStyle: 'bold' })).setOrigin(0.5);
  const container = scene.add.container(x, y);
  if (hasUi(scene, 'banner')) {
    // papan banner ada di sekitar 72% tinggi gambar (bagian atasnya hiasan mahkota)
    const art = scene.add.image(0, 0, 'ui_banner').setOrigin(0.5, 0.72);
    const needed = (label.width + 150) / art.width;
    art.setScale(Math.max(scale, needed), scale);
    container.add(art);
  } else {
    label.setBackgroundColor('#1b1410dd').setPadding(16, 8);
  }
  container.add(label);
  return container;
};
