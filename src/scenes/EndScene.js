import Phaser from 'phaser';
import { WIDTH, HEIGHT, COLORS, textStyle } from '../ui/theme.js';
import { makeButton } from '../ui/button.js';
import { goTo } from '../systems/flow.js';
import { playMusic } from '../audio/sound.js';

const CREDITS = [
  'Cerita: Roro Jonggrang: Bayangan di Balik Tahta',
  'Adaptasi dari cerita rakyat Roro Jonggrang (Jawa Tengah)',
  'Penulis dan desainer: Lamis Fairi (707022680002)',
  'Teknik Penceritaan Digital, Telkom University',
  'Dibuat dengan bantuan AI: Claude (Anthropic), gambar karakter: ChatGPT (OpenAI)',
];

export default class EndScene extends Phaser.Scene {
  constructor() { super('End'); }

  create() {
    this.cameras.main.fadeIn(600);
    playMusic('tamat');
    this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, COLORS.ink);
    this.add.text(WIDTH / 2, 90, 'TAMAT', textStyle(48, COLORS.textGold, { fontStyle: 'bold' })).setOrigin(0.5);
    this.add.text(WIDTH / 2, 150, 'Dua kerajaan bersatu. Tidak ada lagi rakyat yang hidup dalam ketakutan.', textStyle(18)).setOrigin(0.5);
    CREDITS.forEach((line, i) => {
      this.add.text(WIDTH / 2, 220 + i * 30, line, textStyle(16, COLORS.textDim)).setOrigin(0.5);
    });
    const again = () => goTo(this, 'title');
    makeButton(this, WIDTH / 2, HEIGHT - 70, 'Main Lagi', again).setFocused(true);
    this.input.keyboard.once('keydown-E', again);
    this.input.keyboard.once('keydown-ENTER', again);
  }
}
