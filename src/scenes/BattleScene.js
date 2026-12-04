import Phaser from 'phaser';
import { WIDTH, HEIGHT, COLORS, textStyle } from '../ui/theme.js';
import { makeButton } from '../ui/button.js';
import { createControls } from '../input/controls.js';
import { createBattle, playerAction, enemyTurn, canUse } from '../systems/battle.js';
import { createDuel, duelAction } from '../systems/duel.js';
import { DUEL_LINES, DUEL_REACTIONS, DIALOG } from '../data/dialog.js';
import { playMusic, sfx } from '../audio/sound.js';
import { hasUi, makePanel, makeTitleBanner } from '../ui/panel.js';

const ACTION_SFX = { ilusi: 'ilusi', jimat: 'pulih' };
const BAR_W = 220;

const ENEMY_SPRITE = { begal: 'begal', prajurit_latih: 'prajurit' };
const BATTLE_ACTIONS = [
  { id: 'serang', label: 'Serang (keris)' },
  { id: 'ilusi', label: 'Ilusi' },
  { id: 'jimat', label: 'Jimat' },
];
const DUEL_BUTTONS = [
  { id: 'jujur', label: 'Jujur' },
  { id: 'lontar', label: 'Tunjukkan Lontar' },
  { id: 'mohon', label: 'Mohon untuk Rakyat' },
];

export default class BattleScene extends Phaser.Scene {
  constructor() { super('Battle'); }

  init(data) {
    this.mode = data.mode;
    this.enemyId = data.enemyId;
    this.roroKey = data.roroKey;
    this.onDone = data.onDone;
    this.returnTo = data.returnTo;
    this.locked = false;
    this.focus = 0;
  }

  create() {
    this.cameras.main.fadeIn(300);
    this.controls = createControls(this);
    const duel = this.mode === 'duel';
    playMusic(duel ? 'duel' : 'pertarungan');

    this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, duel ? 0x24170f : 0x1d1a14);
    const art = duel ? 'bg_duel' : 'bg_battle';
    if (this.textures.exists(art)) {
      this.add.image(WIDTH / 2, HEIGHT / 2, art).setDisplaySize(WIDTH, HEIGHT);
      this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 0x000000, 0.35); // supaya teks dan bar tetap terbaca
    }
    // bayangan tepat di bawah kaki tokoh (kaki di y ~317)
    this.add.ellipse(250, 316, 130, 22, 0x000000, 0.35);
    this.add.ellipse(710, 316, 130, 22, 0x000000, 0.35);
    makeTitleBanner(this, WIDTH / 2, 48, duel ? 'Duel Kata-kata' : 'Pertarungan');

    const roroKey = this.roroKey ?? (duel ? 'roro_asli' : 'roro');
    this.roro = this.add.image(250, 240, roroKey).setScale(3.2);
    this.enemy = this.add.image(710, 240, duel ? 'bandung' : ENEMY_SPRITE[this.enemyId]).setScale(3.2).setFlipX(true);

    this.leftBar = this.makeBar(110, 380, 'Roro', 'panel_pemain');
    this.rightBar = this.makeBar(570, 380, duel ? 'Amarah Bandung' : '', 'panel_musuh');
    // kaki tokoh sedikit menumpang di atas panel status
    this.roro.setDepth(5);
    this.enemy.setDepth(5);

    this.log = this.add.text(WIDTH / 2, 92, '', textStyle(18, COLORS.text, { align: 'center', wordWrap: { width: WIDTH - 120 } })).setOrigin(0.5, 0);

    const defs = duel ? DUEL_BUTTONS : BATTLE_ACTIONS;
    this.buttons = defs.map((d, i) => makeButton(this, 180 + i * 300, HEIGHT - 60, d.label, () => this.choose(d.id), { width: 270, height: 54, size: 19 }));
    this.actionIds = defs.map((d) => d.id);
    this.hint = this.add.text(WIDTH / 2, HEIGHT - 110, '', textStyle(14, COLORS.textDim)).setOrigin(0.5);


    if (duel) this.startDuel();
    else this.startBattle();
  }

  // Panel status: nama di atas, bar + angka di bawah, semuanya di dalam bingkai
  // (sudut ukiran panel 36px, jadi isi dijaga di antara ornamen kiri dan kanan).
  makeBar(x, y, label, skin) {
    const art = hasUi(this, skin);
    if (art) makePanel(this, x + 150, y - 10, 360, 92, skin);
    const left = art ? x + 12 : x;
    const title = this.add.text(left, y - 40, label, textStyle(15, COLORS.textGold, { fontStyle: 'bold' }));
    this.add.rectangle(left, y + 2, BAR_W + 2, 16, COLORS.ink).setOrigin(0, 0.5).setStrokeStyle(1, COLORS.panelEdge);
    const fill = this.add.rectangle(left + 1, y + 2, BAR_W, 14, COLORS.ok).setOrigin(0, 0.5);
    const value = this.add.text(art ? x + 290 : left + BAR_W + 10, y + 2, '', textStyle(15)).setOrigin(art ? 1 : 0, 0.5);
    return {
      title,
      set: (cur, max, color = COLORS.ok) => {
        fill.width = Math.max(0, (BAR_W * cur) / max);
        fill.setFillStyle(color);
        value.setText(`${cur}/${max}`);
      },
    };
  }

  // ---------- battle biasa ----------
  startBattle() {
    this.state = createBattle(this.enemyId);
    this.rightBar.title.setText(this.state.enemy.name);
    this.log.setText(this.state.log.at(-1));
    this.hint.setText('Ilusi: serangan lawan berikutnya meleset (tidak bisa 2x berturut-turut). Jimat: pulihkan 10 HP (2x).');
    this.renderBattle();
    this.setLocked(false);
  }

  renderBattle() {
    const { player, enemy } = this.state;
    this.leftBar.set(player.hp, player.maxHp, player.hp <= 10 ? COLORS.danger : COLORS.ok);
    this.rightBar.set(enemy.hp, enemy.maxHp, COLORS.danger);
    this.buttons[2].setLabel(`Jimat (${player.jimatLeft})`);
    this.buttons.forEach((b, i) => b.setEnabled(canUse(this.state, this.actionIds[i])));
    this.roro.setAlpha(player.illusion ? 0.55 : 1);
  }

  async playBattleTurn(action) {
    const result = playerAction(this.state, action);
    if (!result.ok) {
      this.log.setText(result.reason);
      this.setLocked(false);
      return;
    }
    this.state = result.state;
    this.log.setText(this.state.log.at(-1));
    if (ACTION_SFX[action]) sfx(ACTION_SFX[action]);
    if (action === 'serang') await this.lunge(this.roro, this.enemy, 1);
    this.renderBattle();
    if (this.state.turn === 'won') { sfx('menang'); await this.finish('Menang!'); return; }

    await this.wait(800);
    const beforeHp = this.state.player.hp;
    this.state = enemyTurn(this.state);
    this.log.setText(this.state.log.at(-1));
    if (this.state.player.hp < beforeHp) await this.lunge(this.enemy, this.roro, -1);
    this.renderBattle();
    if (this.state.turn === 'lost') {
      sfx('kalah');
      await this.wait(900);
      this.log.setText('Roro kalah. Tarik napas, lalu coba lagi.');
      await this.wait(1400);
      this.startBattle();
      return;
    }
    this.setLocked(false);
  }

  // ---------- duel kata-kata ----------
  startDuel() {
    this.state = createDuel();
    this.leftBar.title.setText('Giliran tersisa');
    this.hint.setText('Pilih jawaban yang paling tepat untuk setiap tuduhan Bandung.');
    this.renderDuel();
    this.log.setText(`Bandung: "${this.state.accusation.text}"`);
    this.setLocked(false);
  }

  renderDuel() {
    this.leftBar.set(this.state.turnsLeft, 6, COLORS.gold);
    this.rightBar.set(this.state.amarah, 100, COLORS.danger);
  }

  async playDuelTurn(action) {
    this.log.setText(`Roro: "${DUEL_LINES[action]}"`);
    await this.wait(1500);
    this.state = duelAction(this.state, action);
    const pool = this.state.lastMatch ? DUEL_REACTIONS.hit : DUEL_REACTIONS.miss;
    this.log.setText(Phaser.Utils.Array.GetRandom(pool));
    if (this.state.lastMatch) {
      sfx('konfirmasi');
      this.tweens.add({ targets: this.enemy, x: this.enemy.x + 14, yoyo: true, duration: 120, repeat: 1 });
    } else {
      sfx('curiga');
      this.cameras.main.shake(180, 0.004);
    }
    this.renderDuel();
    await this.wait(1300);

    if (this.state.status === 'won') { sfx('menang'); await this.finish('Amarah Bandung mereda.'); return; }
    if (this.state.status === 'lost') {
      sfx('kalah');
      this.log.setText(DIALOG.l4_duel_lost.lines[0].text);
      await this.wait(1800);
      this.startDuel();
      return;
    }
    this.log.setText(`Bandung: "${this.state.accusation.text}"`);
    this.setLocked(false);
  }

  // ---------- umum ----------
  choose(id) {
    if (this.locked) return;
    this.setLocked(true);
    if (this.mode === 'duel') this.playDuelTurn(id);
    else this.playBattleTurn(id);
  }

  setLocked(locked) {
    this.locked = locked;
    if (locked) {
      this.buttons.forEach((b) => b.setFocused(false));
    } else {
      if (this.mode === 'duel') this.buttons.forEach((b) => b.setEnabled(true));
      if (!this.buttons[this.focus].isEnabled()) this.focus = this.buttons.findIndex((b) => b.isEnabled());
      this.buttons[this.focus]?.setFocused(true);
    }
  }

  lunge(attacker, target, dir) {
    return new Promise((resolve) => {
      this.tweens.add({
        targets: attacker, x: attacker.x + 60 * dir, yoyo: true, duration: 140,
        onYoyo: () => {
          sfx('pukul');
          this.tweens.add({ targets: target, alpha: 0.3, yoyo: true, duration: 80, repeat: 1 });
          this.cameras.main.shake(120, 0.005);
        },
        onComplete: resolve,
      });
    });
  }

  wait(ms) {
    return new Promise((resolve) => this.time.delayedCall(ms, resolve));
  }

  async finish(message) {
    this.log.setText(message);
    if (hasUi(this, 'menang')) {
      const banner = this.add.image(WIDTH / 2, 190, 'ui_menang').setScale(0).setDepth(50);
      this.tweens.add({ targets: banner, scale: 1.5, duration: 350, ease: 'Back.out' });
    }
    await this.wait(1200);
    this.scene.stop();
    this.scene.resume(this.returnTo);
    this.onDone?.();
  }

  update() {
    if (this.locked) return;
    const n = this.buttons.length;
    const move = (d) => {
      sfx('pilih');
      this.buttons[this.focus].setFocused(false);
      for (let i = 0; i < n; i += 1) {
        this.focus = (this.focus + d + n) % n;
        if (this.buttons[this.focus].isEnabled()) break;
      }
      this.buttons[this.focus].setFocused(true);
    };
    if (this.controls.leftPressed() || this.controls.upPressed()) move(-1);
    if (this.controls.rightPressed() || this.controls.downPressed()) move(1);
    if (this.controls.actionPressed()) this.buttons[this.focus].press();
  }
}
