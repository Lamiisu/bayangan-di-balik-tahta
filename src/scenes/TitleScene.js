import Phaser from 'phaser';
import { WIDTH, HEIGHT, COLORS, textStyle } from '../ui/theme.js';
import { makeButton } from '../ui/button.js';
import { goTo } from '../systems/flow.js';
import { playMusic, sfx } from '../audio/sound.js';
import { addMuteToggle } from '../ui/muteToggle.js';

const TOUCH_HINT = 'Joystick untuk berjalan, tombol A untuk bicara, ketuk kotak dialog untuk lanjut';
const KEY_HINT = 'WASD / panah: jalan    E / Spasi: bicara, ambil, lanjut    Esc: jeda';

export default class TitleScene extends Phaser.Scene {
  constructor() { super('Title'); }

  create() {
    this.cameras.main.fadeIn(400);
    playMusic('judul');
    this.started = false;
    const touch = this.sys.game.device.input.touch;

    const art = this.textures.exists('ui_menu_utama') && this.cache.json.get('ui_meta')?.menu_mulai;
    if (art) this.buildArtMenu(touch);
    else this.buildCodeMenu(touch);

    addMuteToggle(this, WIDTH - 16, 14);
    ['keydown-E', 'keydown-SPACE', 'keydown-ENTER'].forEach((ev) => this.input.keyboard.on(ev, () => this.start()));
  }

  start() {
    if (this.started) return;
    this.started = true;
    sfx('mulai');
    goTo(this, 'intro');
  }

  // Main menu dari gambar ChatGPT: judul, tokoh, tombol dan kredit sudah ada di gambar.
  // Tombol "Mulai" di gambar dibuat bisa diklik dan berkilau pelan.
  buildArtMenu(touch) {
    this.add.image(WIDTH / 2, HEIGHT / 2, 'ui_menu_utama').setDisplaySize(WIDTH, HEIGHT);
    const { x, y } = this.cache.json.get('ui_meta').menu_mulai;
    const glow = this.add.image(x, y, 'ui_menu_mulai').setBlendMode(Phaser.BlendModes.ADD).setAlpha(0);
    const pulse = this.tweens.add({ targets: glow, alpha: 0.28, yoyo: true, repeat: -1, duration: 900, ease: 'Sine.inOut' });

    // area klik hanya pelat emasnya (tanpa ornamen di kiri-kanan)
    const hit = this.add.zone(x, y, 230, 70).setInteractive({ useHandCursor: true });
    hit.on('pointerover', () => { pulse.pause(); glow.setAlpha(0.4); });
    hit.on('pointerout', () => { glow.setAlpha(0); pulse.resume(); });
    hit.on('pointerup', () => this.start());

    // petunjuk di gambar untuk keyboard; di layar sentuh ditimpa petunjuk sentuh
    if (touch) {
      this.add.text(WIDTH / 2, 390, TOUCH_HINT, textStyle(16, COLORS.text, { backgroundColor: '#140e0bee', padding: { x: 14, y: 6 } })).setOrigin(0.5);
    }
  }

  // Cadangan kalau gambar main menu tidak ada.
  buildCodeMenu(touch) {
    this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, COLORS.ink);
    if (this.textures.exists('bg_title')) {
      this.add.image(WIDTH / 2, HEIGHT / 2, 'bg_title').setDisplaySize(WIDTH, HEIGHT);
      this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 0x000000, 0.4);
    }
    for (let i = 0; i < 14; i += 1) {
      this.add.rectangle(80 + i * 62, HEIGHT - 60 - (i % 3) * 18, 40, 120 + (i % 4) * 30, 0x2a1f17).setOrigin(0.5, 1);
    }
    this.add.image(WIDTH / 2 - 160, 300, 'roro').setScale(3);
    this.add.image(WIDTH / 2 + 160, 300, 'bandung').setScale(3).setFlipX(true);

    this.add.text(WIDTH / 2, 92, 'Roro Jonggrang', textStyle(22, COLORS.textDim)).setOrigin(0.5);
    this.add.text(WIDTH / 2, 140, 'BAYANGAN DI BALIK TAHTA', textStyle(44, COLORS.textGold, { fontStyle: 'bold' })).setOrigin(0.5);
    makeButton(this, WIDTH / 2, 330, 'Mulai', () => this.start()).setFocused(true);
    this.add.text(WIDTH / 2, 410, touch ? TOUCH_HINT : KEY_HINT, textStyle(16, COLORS.textDim)).setOrigin(0.5);
    this.add.text(WIDTH / 2, HEIGHT - 24, 'Lamis Fairi  ·  707022680002  ·  Teknik Penceritaan Digital', textStyle(13, COLORS.textDim)).setOrigin(0.5);
  }
}
