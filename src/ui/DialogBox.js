import { WIDTH, HEIGHT, COLORS, textStyle } from './theme.js';
import { DIALOG, SPEAKERS } from '../data/dialog.js';
import { createRunner } from '../systems/dialogRunner.js';
import { makeButton } from './button.js';
import { hasUi, makePanel } from './panel.js';
import { sfx } from '../audio/sound.js';

const BOX_H = 150;
const CHARS_PER_TICK = 2;
const PORTRAIT_X = 90;
const PORTRAIT_W = 80;
const PORTRAIT_H = 100;

// Kotak dialog di bawah layar: potret, nama, teks huruf demi huruf, pilihan jawaban.
// play(id) mengembalikan Promise yang selesai saat dialog habis.
export default class DialogBox {
  constructor(scene, controls) {
    this.scene = scene;
    this.controls = controls;
    this.active = false;
    const y = HEIGHT - BOX_H / 2 - 10;
    this.y = y;
    this.art = hasUi(scene, 'dialog');

    // Kotak dialog berukir untuk ucapan tokoh, kotak polos untuk narasi (kalau gambar GUI ada).
    this.skinDialog = this.art ? makePanel(scene, WIDTH / 2, y, WIDTH - 36, BOX_H + 18, 'dialog') : null;
    this.skinNarasi = this.art && hasUi(scene, 'narasi') ? makePanel(scene, WIDTH / 2, y, WIDTH - 40, BOX_H, 'narasi') : null;
    this.bg = scene.add.rectangle(WIDTH / 2, y, WIDTH - 40, BOX_H, COLORS.panel, this.art ? 0.001 : 0.96).setStrokeStyle(this.art ? 0 : 3, COLORS.panelEdge);
    // Bingkai harus muat di dalam tepi kotak yang terlihat (~y-54..y+75), jangan menyembul ke atas.
    const py = y + 10;
    this.portraitFrame = scene.add.rectangle(PORTRAIT_X, py, PORTRAIT_W + 8, PORTRAIT_H + 8, COLORS.ink).setStrokeStyle(this.art ? 0 : 2, COLORS.panelEdge);
    this.portrait = scene.add.image(PORTRAIT_X, py, 'p_roro').setDisplaySize(PORTRAIT_W, PORTRAIT_H);
    this.frameArt = hasUi(scene, 'bingkai') ? makePanel(scene, PORTRAIT_X, py, PORTRAIT_W + 20, PORTRAIT_H + 22, 'bingkai') : null;
    this.tag = null;
    this.name = scene.add.text(160, y - BOX_H / 2 + 14, '', textStyle(18, COLORS.textGold, { fontStyle: 'bold' }));
    // nama pindah ke label di bingkai, jadi teks bisa naik sedikit
    this.text = scene.add.text(160, y - BOX_H / 2 + (this.art ? 32 : 44), '', textStyle(19, COLORS.text, { wordWrap: { width: WIDTH - 220 }, lineSpacing: 4 }));
    if (hasUi(scene, 'kursor')) {
      this.hint = scene.add.image(WIDTH - 100, y + BOX_H / 2 - 12, 'ui_kursor').setOrigin(0.5, 1).setScale(0.5);
      scene.tweens.add({ targets: this.hint, y: this.hint.y - 5, yoyo: true, repeat: -1, duration: 450, ease: 'Sine.inOut' });
    } else {
      this.hint = scene.add.text(WIDTH - 40, y + BOX_H / 2 - 12, '▼', textStyle(16, COLORS.textGold)).setOrigin(1, 1);
    }

    this.objects = [this.skinDialog, this.skinNarasi, this.bg, this.portraitFrame, this.portrait, this.frameArt, this.name, this.text, this.hint].filter(Boolean);
    this.objects.forEach((o) => o.setScrollFactor(0, 0, true).setDepth(1000).setVisible(false));
    this.choiceButtons = [];

    this.bg.setInteractive().on('pointerup', () => this.handleAction());
    this.timer = null;
  }

  play(id, { onEffect } = {}) {
    const dialog = DIALOG[id];
    if (!dialog) {
      console.warn(`Dialog tidak ditemukan: ${id}`);
      return Promise.resolve();
    }
    this.runner = createRunner(dialog);
    this.onEffect = onEffect;
    this.active = true;
    this.objects.forEach((o) => o.setVisible(true));
    return new Promise((resolve) => {
      this.resolve = resolve;
      if (this.runner.isDone()) this.close();
      else this.showLine();
    });
  }

  showLine() {
    this.clearChoices();
    const line = this.runner.current();
    const speaker = SPEAKERS[line.speaker] ?? { name: line.speaker, portrait: null };
    const hasPortrait = Boolean(speaker.portrait) && this.scene.textures.exists(speaker.portrait);
    this.portrait.setVisible(hasPortrait);
    this.portraitFrame.setVisible(hasPortrait);
    this.frameArt?.setVisible(hasPortrait);
    if (hasPortrait) this.portrait.setTexture(speaker.portrait).setDisplaySize(PORTRAIT_W, PORTRAIT_H);
    const left = hasPortrait ? 160 : 50;
    const narration = Boolean(line.narration);
    if (this.skinNarasi) {
      this.skinDialog.setVisible(!narration);
      this.skinNarasi.setVisible(narration);
    }
    this.name.setX(left).setText(narration ? '' : `${speaker.name}${line.vo ? '  (dalam hati)' : ''}`);
    this.placeNameTag(left);
    this.text.setX(left).setWordWrapWidth(WIDTH - left - 60);
    this.text.setFontStyle(line.narration || line.vo ? 'italic' : 'normal');
    this.text.setColor(line.narration ? COLORS.textDim : COLORS.text);

    this.full = line.text;
    this.shown = 0;
    this.text.setText('');
    this.hint.setVisible(false);
    this.typing = true;
    this.timer?.remove();
    let ticks = 0;
    this.timer = this.scene.time.addEvent({
      delay: 16,
      loop: true,
      callback: () => {
        this.shown = Math.min(this.full.length, this.shown + CHARS_PER_TICK);
        ticks += 1;
        if (ticks % 4 === 0 && this.full[this.shown - 1] !== ' ') sfx('ketik');
        this.text.setText(this.full.slice(0, this.shown));
        if (this.shown >= this.full.length) this.finishTyping();
      },
    });
  }

  // Nama tokoh di label kecil yang menempel di bingkai atas, seperti di GUI.
  placeNameTag(left) {
    this.tag?.destroy();
    this.tag = null;
    if (!this.art || !hasUi(this.scene, 'tag')) return;
    const top = this.y - BOX_H / 2;
    if (!this.name.text) {
      this.name.setOrigin(0, 0).setPosition(left, top + 14);
      return;
    }
    const w = this.name.width + 40;
    this.tag = makePanel(this.scene, left - 6 + w / 2, top - 2, w, 34, 'tag').setScrollFactor(0, 0, true).setDepth(1000);
    this.name.setOrigin(0.5).setPosition(left - 6 + w / 2, top - 2).setDepth(1001);
  }

  finishTyping() {
    this.timer?.remove();
    this.typing = false;
    this.text.setText(this.full);
    if (this.runner.waitingChoice()) this.showChoices();
    else this.hint.setVisible(true);
  }

  showChoices() {
    const { choices } = this.runner.current();
    const top = HEIGHT - BOX_H - 30 - choices.length * 54;
    this.focus = 0;
    this.choiceButtons = choices.map((choice, i) => {
      const btn = makeButton(this.scene, WIDTH / 2, top + i * 54 + 27, choice.text, () => this.pick(i), { width: WIDTH - 160, height: 46, size: 17 });
      btn.container.setScrollFactor(0).setDepth(1001);
      return btn;
    });
    this.choiceButtons[0].setFocused(true);
  }

  clearChoices() {
    this.choiceButtons.forEach((b) => b.container.destroy());
    this.choiceButtons = [];
  }

  pick(i) {
    if (!this.choiceButtons.length) return;
    const { effect } = this.runner.choose(i);
    if (effect && this.onEffect) this.onEffect(effect);
    this.clearChoices();
    if (this.runner.isDone()) this.close();
    else this.showLine();
  }

  handleAction() {
    if (!this.active || this.choiceButtons.length) return;
    if (this.typing) { this.finishTyping(); return; }
    sfx('pilih');
    const result = this.runner.advance();
    if (result === 'done') this.close();
    else this.showLine();
  }

  // Dipanggil dari update() scene pemilik.
  update() {
    if (!this.active) return;
    if (this.choiceButtons.length) {
      const n = this.choiceButtons.length;
      if (this.controls.upPressed()) this.moveFocus(-1, n);
      if (this.controls.downPressed()) this.moveFocus(1, n);
      if (this.controls.actionPressed()) this.choiceButtons[this.focus].press();
      return;
    }
    if (this.controls.actionPressed()) this.handleAction();
  }

  moveFocus(delta, n) {
    sfx('pilih');
    this.choiceButtons[this.focus].setFocused(false);
    this.focus = (this.focus + delta + n) % n;
    this.choiceButtons[this.focus].setFocused(true);
  }

  close() {
    this.timer?.remove();
    this.clearChoices();
    this.active = false;
    this.objects.forEach((o) => o.setVisible(false));
    this.tag?.destroy();
    this.tag = null;
    const done = this.resolve;
    this.resolve = null;
    done?.();
  }
}
