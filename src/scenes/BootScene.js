import Phaser from 'phaser';
import { TILE, WIDTH, HEIGHT, COLORS, textStyle } from '../ui/theme.js';
import { CHARACTERS, FRAMES, drawCharacter } from '../art/characters.js';
import { UI_KEYS } from '../ui/panel.js';

// Tekstur dibuat lewat kode. Gambar AI (potret, latar) dimuat dari public/assets bila ada.
const TILES = {
  tile_grass: (g) => {
    g.fillStyle(0x4f7a3a).fillRect(0, 0, TILE, TILE);
    g.fillStyle(0x5d8a45).fillRect(4, 6, 3, 3).fillRect(20, 18, 3, 3).fillRect(12, 26, 2, 2);
  },
  tile_dirt: (g) => {
    g.fillStyle(0x8a6a44).fillRect(0, 0, TILE, TILE);
    g.fillStyle(0x7a5c3a).fillRect(6, 8, 4, 2).fillRect(22, 20, 4, 2);
  },
  tile_wood: (g) => {
    g.fillStyle(0x7a5233).fillRect(0, 0, TILE, TILE);
    g.fillStyle(0x6a4529).fillRect(0, 10, TILE, 1).fillRect(0, 21, TILE, 1).fillRect(15, 0, 1, 10).fillRect(8, 22, 1, 10);
  },
  tile_stone: (g) => {
    g.fillStyle(0x8f8778).fillRect(0, 0, TILE, TILE);
    g.lineStyle(1, 0x6f685c).strokeRect(0.5, 0.5, TILE - 1, TILE - 1).lineBetween(0, 16, TILE, 16).lineBetween(16, 0, 16, 16);
  },
  tile_dark: (g) => {
    g.fillStyle(0x3a3128).fillRect(0, 0, TILE, TILE);
    g.lineStyle(1, 0x2c251e).strokeRect(0.5, 0.5, TILE - 1, TILE - 1);
  },
  tile_carpet: (g) => {
    g.fillStyle(0x7a2430).fillRect(0, 0, TILE, TILE);
    g.fillStyle(0xc9a24a).fillRect(0, 2, TILE, 2).fillRect(0, 28, TILE, 2);
  },
  wall_wood: (g) => {
    g.fillStyle(0x4a2f1c).fillRect(0, 0, TILE, TILE);
    g.fillStyle(0x5a3b24).fillRect(2, 0, 6, TILE).fillRect(13, 0, 6, TILE).fillRect(24, 0, 6, TILE);
  },
  wall_stone: (g) => {
    g.fillStyle(0x5e574b).fillRect(0, 0, TILE, TILE);
    g.lineStyle(2, 0x47413a).strokeRect(1, 1, TILE - 2, TILE - 2).lineBetween(0, 16, TILE, 16).lineBetween(10, 0, 10, 16).lineBetween(22, 16, 22, TILE);
  },
  wall_tree: (g) => {
    g.fillStyle(0x4f7a3a).fillRect(0, 0, TILE, TILE);
    g.fillStyle(0x5a3b24).fillRect(13, 18, 6, 14);
    g.fillStyle(0x2f5a2a).fillCircle(16, 13, 13);
    g.fillStyle(0x3d6e33).fillCircle(12, 10, 6);
  },
  rak: (g) => {
    g.fillStyle(0x3a2516).fillRect(0, 0, TILE, TILE);
    g.fillStyle(0x5a3b24).fillRect(2, 2, TILE - 4, TILE - 4);
    g.fillStyle(0xcdb98a).fillRect(4, 5, 24, 4).fillRect(4, 14, 24, 4).fillRect(4, 23, 24, 4);
  },
  lilin: (g) => {
    g.fillStyle(0xe8c36a, 0.25).fillCircle(16, 12, 14);
    g.fillStyle(0xf0ead6).fillRect(13, 14, 6, 14);
    g.fillStyle(0xffb347).fillCircle(16, 10, 4);
  },
  // api saja (untuk lilin yang batangnya sudah ada di gambar latar)
  api: (g) => {
    g.fillStyle(0xffc46b, 0.18).fillCircle(16, 16, 15);
    g.fillStyle(0xffc46b, 0.25).fillCircle(16, 16, 9);
    g.fillStyle(0xffb347).fillEllipse(16, 17, 7, 11);
    g.fillStyle(0xfff1c2).fillEllipse(16, 19, 3, 5);
  },
  lilin_off: (g) => {
    g.fillStyle(0xd8d2be).fillRect(13, 14, 6, 14);
    g.fillStyle(0x555555).fillRect(15, 10, 2, 4);
  },
  exit: (g) => {
    g.fillStyle(0xe8c36a, 0.35).fillRect(0, 0, TILE, TILE);
    g.lineStyle(2, 0xe8c36a).strokeRect(2, 2, TILE - 4, TILE - 4);
  },
  checkpoint: (g) => {
    g.fillStyle(0x5f9b4c, 0.25).fillCircle(16, 16, 10);
  },
  rumah: (g) => {
    g.fillStyle(0x6a4529).fillRect(0, 0, TILE, TILE);
    g.fillStyle(0x8a5a33).fillTriangle(0, 12, 16, 0, 32, 12);
    g.fillStyle(0x3a2516).fillRect(12, 18, 8, 14);
  },
};

const ITEMS = {
  item_pakaian: (g) => {
    g.fillStyle(0x4a3a5a).fillRect(6, 8, 20, 18);
    g.fillStyle(0xc9a24a).fillRect(6, 16, 20, 3);
  },
  item_lontar: (g) => {
    g.fillStyle(0x1b1410).fillRect(4, 12, 24, 9);
    g.fillStyle(0xcdb98a).fillRect(6, 14, 20, 5);
  },
  item_lencana: (g) => {
    g.fillStyle(0xe8c36a).fillCircle(16, 16, 9);
    g.fillStyle(0xa8832f).fillCircle(16, 16, 5);
  },
  item_beras: (g) => {
    g.fillStyle(0xc9b48a).fillRect(8, 10, 16, 18);
    g.fillStyle(0xf4efe2).fillEllipse(16, 10, 16, 6);
  },
};

// Gambar AI opsional di public/assets/. File yang tidak ada dilewati; game memakai gambar buatan kode.
export const PORTRAIT_KEYS = Object.keys(CHARACTERS);
export const MENU_KEYS = ['menu_utama', 'menu_mulai'];
export const BACKGROUND_KEYS = ['title', 'war', 'pinang', 'arca', 'village', 'istana', 'arsip', 'ruangkerja','gate', 'archive', 'corridor', 'hall', 'courtyard', 'battle', 'duel'];

export default class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    this.showLoadingBar();
    this.load.on('loaderror', (file) => console.info(`Gambar opsional tidak ada, pakai gambar kode: ${file.src}`));
    PORTRAIT_KEYS.forEach((k) => this.load.image(`p_${k}`, `assets/portraits/${k}.png`));
    // Frame jalan 32x48 hasil tools/potong_sprite.py; karakter tanpa file tetap digambar lewat kode.
    PORTRAIT_KEYS.forEach((k) => FRAMES.forEach((f) => this.load.image(`${k}${f.suffix}`, `assets/sprites/${k}${f.suffix}.png`)));
    // GUI hasil tools/potong_gui.py
    this.load.json('ui_meta', 'assets/ui/ui.json');
    UI_KEYS.forEach((k) => this.load.image(`ui_${k}`, `assets/ui/${k}.png`));
    // main menu hasil tools/potong_menu.py
    MENU_KEYS.forEach((k) => this.load.image(`ui_${k}`, `assets/ui/${k}.png`));
    BACKGROUND_KEYS.forEach((k) => this.load.image(`bg_${k}`, `assets/bg/${k}.png`));
  }

  // Aset sekitar 4,5 MB: di jaringan HP pemuatan bisa beberapa detik, jadi tampilkan kemajuannya.
  showLoadingBar() {
    const w = 360;
    const x = (WIDTH - w) / 2;
    const y = HEIGHT / 2;
    this.add.text(WIDTH / 2, y - 34, 'Memuat...', textStyle(18, COLORS.textDim)).setOrigin(0.5);
    this.add.rectangle(WIDTH / 2, y, w + 6, 16).setStrokeStyle(2, COLORS.panelEdge);
    const bar = this.add.rectangle(x, y, 0, 10, COLORS.gold).setOrigin(0, 0.5);
    this.load.on('progress', (p) => { bar.width = w * p; });
  }

  create() {
    // Gambar AI dihaluskan; sprite piksel tetap tajam.
    [...PORTRAIT_KEYS.map((k) => `p_${k}`), ...BACKGROUND_KEYS.map((k) => `bg_${k}`), ...MENU_KEYS.map((k) => `ui_${k}`)]
      .filter((key) => this.textures.exists(key))
      .forEach((key) => this.textures.get(key).setFilter(Phaser.Textures.FilterMode.LINEAR));

    const g = this.make.graphics({ x: 0, y: 0, add: false });
    const bake = (key, w, h, draw) => {
      if (this.textures.exists(key)) return;
      g.clear();
      draw(g);
      g.generateTexture(key, w, h);
    };

    Object.entries(CHARACTERS).forEach(([key, c]) => {
      FRAMES.forEach((f) => bake(`${key}${f.suffix}`, 32, 48, (gg) => drawCharacter(gg, c, { dir: f.dir, step: f.step })));
      bake(`p_${key}`, 96, 120, (gg) => {
        gg.fillStyle(0x2a1f17).fillRect(0, 0, 96, 120);
        drawCharacter(gg, c, { scale: 3, ox: 0, oy: 6 });
      });
      [['down', '', '_d1'], ['side', '_s0', '_s1'], ['up', '_u0', '_u1']].forEach(([dir, a, b]) => {
        this.anims.create({ key: `${key}-${dir}`, frames: [{ key: `${key}${a}` }, { key: `${key}${b}` }], frameRate: 6, repeat: -1 });
      });
    });
    Object.entries(TILES).forEach(([key, draw]) => bake(key, TILE, TILE, draw));
    Object.entries(ITEMS).forEach(([key, draw]) => bake(key, TILE, TILE, draw));
    bake('px', 2, 2, (gg) => gg.fillStyle(0xffffff).fillRect(0, 0, 2, 2));
    // kelopak bunga untuk adegan pernikahan; putih supaya bisa diwarnai (tint) merah muda/melati
    bake('kelopak', 12, 8, (gg) => {
      gg.fillStyle(0xffffff).fillEllipse(6, 4, 12, 7);
      gg.fillStyle(0xdddddd).fillEllipse(8, 5, 5, 3);
    });
    g.destroy();

    this.scene.start('Title');
  }
}
