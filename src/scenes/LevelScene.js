import Phaser from 'phaser';
import { TILE, WIDTH, HEIGHT, COLORS, textStyle } from '../ui/theme.js';
import { LEVELS, pickRule, currentObjective } from '../data/levels.js';
import { goNext, goTo } from '../systems/flow.js';
import { inVisionCone, coneRange, resolveCaught } from '../systems/stealth.js';
import { createControls } from '../input/controls.js';
import { addTouchControls } from '../input/touch.js';
import DialogBox from '../ui/DialogBox.js';
import { makeButton } from '../ui/button.js';
import { playMusic, sfx, isMuted, toggleMute, onMuteChange } from '../audio/sound.js';
import { moodForStep } from '../audio/music.js';
import { hasUi, makePanel, makeTitleBanner } from '../ui/panel.js';

const SOLID = { '#': 'wall', T: 'wall', H: 'rumah', R: 'rak' };
const SPEED = 140;
const PAUSE_BTN = { width: 280, height: 48 };
const SLOW_SPEED = 65;
const INTERACT_RANGE = 46;
const FOV = Math.PI / 2.2;
const CONE_COLOR = 0xffb347; // cahaya lentera
const CONE_LAYERS = [[1, 0.16], [0.7, 0.14], [0.4, 0.14]]; // [jangkauan relatif, alpha]: makin dekat makin terang
const ITEM_NAMES = { pakaian_abdi: 'Pakaian Abdi Dalem', lontar: 'Lontar Bukti' };
const ITEM_ICONS = { pakaian_abdi: 'item_pakaian', lontar: 'item_lontar' };

const tileCenter = (tx, ty) => ({ x: tx * TILE + TILE / 2, y: ty * TILE + TILE / 2 });

export default class LevelScene extends Phaser.Scene {
  constructor() { super('Level'); }

  init(data) {
    this.level = LEVELS[data.id];
    this.state = {
      flags: {},
      inventory: [],
      kecurigaan: 0,
      pickedSinceCheckpoint: [],
      flagsSinceCheckpoint: [],
      pos: null,
    };
    // Scene Phaser dipakai ulang antar-level, jadi semua status harus di-reset di sini.
    this.busy = true;
    this.finished = false;
    this.paused = false;
    this.prompt = null;
    this.exitTile = null;
    this.invulnerableUntil = 0;
    this.onExitTile = false;
  }

  create() {
    this.cameras.main.fadeIn(400);
    playMusic(moodForStep(this.level.id));
    this.physics.world.setBounds(0, 0, 30 * TILE, 17 * TILE);
    this.cameras.main.setBounds(0, 0, 30 * TILE, 17 * TILE);
    this.controls = createControls(this);

    this.buildMap();
    this.buildActors();
    this.buildHud();
    this.dialog = new DialogBox(this, this.controls);
    this.touchUi = addTouchControls(this, this.controls);
    this.buildPauseMenu();

    this.cameras.main.startFollow(this.player, true, 0.15, 0.15);
    this.showBanner(this.level.title).then(async () => {
      if (this.level.startDialog) await this.dialog.play(this.level.startDialog);
      this.busy = false;
    });
  }

  // ---------- pembangunan dunia ----------
  buildMap() {
    const { map, theme } = this.level;
    this.solids = this.physics.add.staticGroup();
    this.blockers = [];
    this.candles = [];
    this.racks = [];
    this.checkpoints = [];
    // Level dengan gambar latar (mis. desa dari ChatGPT): gambar jadi lantai, petak padat hanya untuk tabrakan.
    const art = this.level.art && this.textures.exists(`bg_${this.level.art}`) ? `bg_${this.level.art}` : null;
    if (art) this.add.image(0, 0, art).setOrigin(0).setDisplaySize(map[0].length * TILE, map.length * TILE).setDepth(-10);

    map.forEach((row, ty) => {
      [...row].forEach((ch, tx) => {
        const { x, y } = tileCenter(tx, ty);
        const floorKey = ch === ',' || ch === 'K' ? theme.floor2 : theme.floor;
        if (!art) this.add.image(x, y, floorKey).setDepth(-10);

        if (ch === 'P') this.spawn = { x, y };
        if (ch === 'E') {
          this.exitTile = { x, y };
          this.add.image(x, y, 'exit').setDepth(-9);
          this.tweens.add({ targets: this.add.text(x, y - 26, '▶', textStyle(16, COLORS.textGold)).setOrigin(0.5), alpha: 0.2, yoyo: true, repeat: -1, duration: 700 });
        }
        if (ch === 'C') {
          this.checkpoints.push({ x, y, used: false });
          this.add.image(x, y, 'checkpoint').setDepth(-9);
        }
        if (ch === 'L') {
          const img = this.add.image(x, y, 'lilin').setDepth(y);
          this.candles.push({ x, y, img, lit: true, key: `lilin_${tx}_${ty}` });
        }
        const solidType = SOLID[ch];
        if (solidType) {
          const key = solidType === 'wall' ? theme.wall : solidType;
          const block = this.solids.create(x, y, key);
          block.setDepth(solidType === 'wall' ? -5 : y);
          if (art) block.setVisible(false);
          this.blockers.push({ x: x - TILE / 2, y: y - TILE / 2, w: TILE, h: TILE });
          if (ch === 'R') this.racks.push({ x, y });
        }
      });
    });
    // Lilin yang tergambar di latar: api digambar di ujungnya, interaksi di tiangnya.
    (this.level.candles ?? []).forEach(({ tx, ty, fx, fy }) => {
      const { x, y } = tileCenter(tx, ty);
      const img = this.add.image(fx, fy, 'api').setDepth(800).setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({ targets: img, scaleX: 0.85, scaleY: 1.12, alpha: 0.8, yoyo: true, repeat: -1, duration: 180 + tx * 7, ease: 'Sine.inOut' });
      // saat padam: redupkan sisa cahaya yang ikut tergambar di latar
      const shade = this.add.circle(fx, fy + 6, 24, 0x000000, 0.4).setDepth(799).setVisible(false);
      this.candles.push({ x, y, img, shade, lit: true, key: `lilin_${tx}_${ty}` });
    });
    this.state.pos = { ...this.spawn };
    this.checkpoint = { ...this.spawn };
  }

  buildActors() {
    this.playerKey = this.level.player ?? 'roro';
    this.player = this.physics.add.sprite(this.spawn.x, this.spawn.y, this.playerKey);
    this.player.body.setSize(18, 14).setOffset(7, 32);
    this.player.setCollideWorldBounds(true);
    this.physics.add.collider(this.player, this.solids);

    this.npcs = {};
    this.npcBodies = this.physics.add.staticGroup();
    this.level.npcs.forEach((def) => {
      const { x, y } = tileCenter(def.tx, def.ty);
      const sprite = this.npcBodies.create(x, y - 8, def.sprite).setDepth(y).setFlipX(Boolean(def.flipX));
      sprite.body.setSize(22, 14).setOffset(5, 32);
      sprite.refreshBody();
      this.npcs[def.id] = { def, sprite, visible: true };
    });
    this.physics.add.collider(this.player, this.npcBodies);

    this.items = {};
    this.level.items.forEach((def) => {
      const { x, y } = tileCenter(def.tx, def.ty);
      const img = this.add.image(x, y, def.sprite).setDepth(y - 1);
      const glow = this.add.circle(x, y, 18, COLORS.gold, 0.25).setDepth(y - 2);
      this.tweens.add({ targets: glow, scale: 1.4, alpha: 0.05, yoyo: true, repeat: -1, duration: 800 });
      const item = { def, img, glow, visible: !def.hidden, taken: false };
      this.setItemVisible(item, !def.hidden);
      this.items[def.id] = item;
    });

    // Barang yang tergambar di latar (singgasana, gong, ...): titik periksa dengan kilau kecil sampai diperiksa.
    this.props = (this.level.props ?? []).map((def) => {
      const { x, y } = tileCenter(def.tx, def.ty);
      const glint = this.add.text(x, y - 18, '✦', textStyle(16, COLORS.textGold)).setOrigin(0.5).setDepth(950);
      this.tweens.add({ targets: glint, alpha: 0.15, scale: 0.7, yoyo: true, repeat: -1, duration: 900, ease: 'Sine.inOut' });
      return { def, x, y, glint };
    });

    this.coneGfx = this.add.graphics().setDepth(5).setBlendMode(Phaser.BlendModes.ADD);
    this.guards = this.level.guards.map((def) => {
      const start = tileCenter(...def.path[0]);
      const sprite = this.add.sprite(start.x, start.y - 8, def.sprite).setDepth(start.y);
      const alert = this.add.text(start.x, start.y - 44, '!', textStyle(28, '#ff5a3c', { fontStyle: 'bold' })).setOrigin(0.5).setVisible(false).setDepth(2000);
      return { def, sprite, alert, target: 1, facing: 0, waitUntil: 0 };
    });
  }

  buildHud() {
    const depth = 900;
    this.hudBg = this.add.rectangle(10, 10, 470, 38, COLORS.ink, 0.75).setOrigin(0).setScrollFactor(0).setDepth(depth).setStrokeStyle(1, COLORS.panelEdge);
    this.objectiveText = this.add.text(22, 19, '', textStyle(16, COLORS.text)).setScrollFactor(0).setDepth(depth);
    this.inventoryIcons = this.add.container(WIDTH - 20, 28).setScrollFactor(0).setDepth(depth);
    if (this.level.kecurigaan) {
      this.add.text(22, 58, 'Kecurigaan', textStyle(14, COLORS.textDim)).setScrollFactor(0).setDepth(depth);
      this.add.rectangle(112, 66, 160, 12, COLORS.ink).setOrigin(0, 0.5).setStrokeStyle(1, COLORS.panelEdge).setScrollFactor(0).setDepth(depth);
      this.suspicionBar = this.add.rectangle(113, 66, 0, 10, COLORS.danger).setOrigin(0, 0.5).setScrollFactor(0).setDepth(depth);
    }
    this.toastText = this.add.text(WIDTH / 2, 92, '', textStyle(18, COLORS.textGold, { backgroundColor: '#1b1410cc', padding: { x: 12, y: 6 } }))
      .setOrigin(0.5).setScrollFactor(0).setDepth(depth).setVisible(false);
    this.refreshHud();
  }

  buildPauseMenu() {
    const shade = this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 0x000000, 0.6);
    const title = makeTitleBanner(this, WIDTH / 2, 160, 'Jeda', { size: 32 });
    const resume = makeButton(this, WIDTH / 2, 240, 'Lanjut', () => this.togglePause(false), PAUSE_BTN);
    const retry = makeButton(this, WIDTH / 2, 300, 'Ulang dari titik aman', () => { this.togglePause(false); this.resetToCheckpoint(); }, PAUSE_BTN);
    const soundLabel = (muted) => (muted ? 'Suara: mati' : 'Suara: nyala');
    const sound = makeButton(this, WIDTH / 2, 360, soundLabel(isMuted()), () => toggleMute(), PAUSE_BTN);
    const offMute = onMuteChange((muted) => sound.setLabel(soundLabel(muted)));
    this.events.once('shutdown', offMute);
    const home = makeButton(this, WIDTH / 2, 420, 'Ke layar judul', () => { this.finished = true; goTo(this, 'title'); }, PAUSE_BTN);
    this.pauseButtons = [resume, retry, sound, home];
    this.pauseMenu = this.add.container(0, 0, [shade, title, ...this.pauseButtons.map((b) => b.container)])
      .setScrollFactor(0).setDepth(3000).setVisible(false);
    this.pauseFocus = 0;
  }

  togglePause(show) {
    sfx('pilih');
    this.paused = show;
    this.pauseMenu.setVisible(show);
    if (show) {
      this.player.setVelocity(0);
      this.pauseFocus = 0;
      this.pauseButtons.forEach((b, i) => b.setFocused(i === 0));
    }
  }

  // ---------- HUD ----------
  refreshHud() {
    this.objectiveText.setText(`Tujuan: ${currentObjective(this.level, this.state.flags)}`);
    const hudW = Math.min(WIDTH - 140, this.objectiveText.width + 26);
    this.hudBg.setSize(hudW, 38);
    if (hasUi(this, 'narasi')) {
      this.hudBg.setAlpha(0);
      this.hudPanel?.destroy();
      this.hudPanel = makePanel(this, 10 + hudW / 2, 29, hudW, 40, 'narasi').setScrollFactor(0, 0, true).setDepth(899);
    }
    this.inventoryIcons.removeAll(true);
    this.state.inventory.forEach((id, i) => {
      const x = -i * 40;
      this.inventoryIcons.add(this.add.rectangle(x - 16, 0, 36, 36, COLORS.ink, 0.8).setStrokeStyle(1, COLORS.panelEdge));
      this.inventoryIcons.add(this.add.image(x - 16, 0, ITEM_ICONS[id] ?? 'item_lencana'));
    });
    if (this.suspicionBar) {
      this.suspicionBar.width = (158 * Math.min(100, this.state.kecurigaan)) / 100;
    }
  }

  toast(message) {
    this.toastText.setText(message).setVisible(true).setAlpha(1);
    this.tweens.killTweensOf(this.toastText);
    this.tweens.add({ targets: this.toastText, alpha: 0, delay: 1600, duration: 400, onComplete: () => this.toastText.setVisible(false) });
  }

  showBanner(text) {
    const banner = makeTitleBanner(this, WIDTH / 2, HEIGHT / 2 - 30, text, { size: 30, scale: 0.75 })
      .setScrollFactor(0, 0, true).setDepth(2500).setAlpha(0);
    return new Promise((resolve) => {
      this.tweens.add({
        targets: banner, alpha: 1, duration: 400, hold: 1100, yoyo: true,
        onComplete: () => { banner.destroy(); resolve(); },
      });
    });
  }

  // ---------- aturan & langkah ----------
  setFlag(name, sinceCheckpoint = false) {
    this.state.flags[name] = true;
    if (sinceCheckpoint) this.state.flagsSinceCheckpoint.push(name);
    this.refreshHud();
  }

  async runSteps(steps) {
    this.busy = true;
    this.setPrompt(null);
    this.player.setVelocity(0);
    for (const step of steps) {
      if (step.dialog) {
        await this.dialog.play(step.dialog, { onEffect: (effect) => this.applyEffect(effect) });
        if (this.state.kecurigaan >= 100) { await this.suspicionCaught(); return; }
      }
      if (step.battle) await this.runBattle({ mode: 'battle', enemyId: step.battle });
      if (step.duel) await this.runBattle({ mode: 'duel' });
      if (step.set) this.setFlag(step.set);
      if (step.hide) this.hideNpc(step.hide);
      if (step.show) this.setItemVisible(this.items[step.show], true);
      if (step.swap) {
        sfx('sihir');
        this.cameras.main.flash(600, 255, 240, 200);
        this.playerKey = step.swap;
        this.player.anims.stop();
        this.player.setTexture(step.swap);
      }
      if (step.finish) {
        this.finished = true;
        goNext(this, this.level.id);
        return;
      }
    }
    this.busy = false;
  }

  applyEffect(effect) {
    if (!effect?.kecurigaan) return;
    this.state.kecurigaan = Math.min(100, this.state.kecurigaan + effect.kecurigaan);
    sfx('curiga');
    this.toast(`Kecurigaan +${effect.kecurigaan}`);
    this.cameras.main.shake(200, 0.004);
    this.refreshHud();
  }

  async suspicionCaught() {
    await this.dialog.play('l2_caught');
    this.scene.restart({ id: this.level.id });
  }

  runBattle(data) {
    return new Promise((resolve) => {
      const onDone = () => { playMusic(moodForStep(this.level.id)); resolve(); };
      this.scene.launch('Battle', { ...data, roroKey: this.playerKey, onDone, returnTo: 'Level' });
      this.scene.pause();
    });
  }

  hideNpc(id) {
    const npc = this.npcs[id];
    if (!npc) return;
    npc.visible = false;
    this.tweens.add({ targets: npc.sprite, alpha: 0, x: npc.sprite.x + 60, duration: 500, onComplete: () => npc.sprite.setVisible(false) });
    npc.sprite.body.enable = false;
  }

  setItemVisible(item, visible) {
    if (!item) return;
    item.visible = visible;
    item.img.setVisible(visible);
    item.glow.setVisible(visible);
  }

  async pickItem(item) {
    item.taken = true;
    this.setItemVisible(item, false);
    this.state.inventory.push(item.def.id);
    this.state.pickedSinceCheckpoint.push(item.def.id);
    this.setFlag(item.def.id, true);
    sfx('ambil');
    this.toast(`Mendapat ${ITEM_NAMES[item.def.id] ?? item.def.id}`);
    await this.runSteps(item.def.steps ?? []);
  }

  // ---------- interaksi ----------
  nearestInteractable() {
    const p = this.player;
    const candidates = [];
    Object.values(this.npcs).forEach((npc) => {
      if (npc.visible) candidates.push({ x: npc.sprite.x, y: npc.sprite.y + 8, run: () => this.talkTo(npc) });
    });
    Object.values(this.items).forEach((item) => {
      if (item.visible && !item.taken) candidates.push({ x: item.img.x, y: item.img.y, run: () => this.pickItem(item) });
    });
    this.candles.forEach((c) => {
      if (c.lit) candidates.push({ x: c.x, y: c.y, run: () => this.snuffCandle(c) });
    });
    this.racks.forEach((r) => candidates.push({ x: r.x, y: r.y, run: () => this.runSteps([{ dialog: 'rak_kosong' }]), weak: true }));
    this.props.forEach((prop) => candidates.push({ x: prop.x, y: prop.y, run: () => this.inspectProp(prop) }));

    let best = null;
    let bestDist = INTERACT_RANGE;
    candidates.forEach((c) => {
      const d = Phaser.Math.Distance.Between(p.x, p.y + 10, c.x, c.y) + (c.weak ? 8 : 0);
      if (d < bestDist) { best = c; bestDist = d; }
    });
    return best;
  }

  talkTo(npc) {
    npc.sprite.setFlipX(this.player.x < npc.sprite.x);
    const rule = pickRule(npc.def.rules, this.state.flags);
    if (rule) this.runSteps(rule.steps);
  }

  inspectProp(prop) {
    if (prop.glint.visible) {
      this.tweens.killTweensOf(prop.glint);
      this.tweens.add({ targets: prop.glint, alpha: 0, duration: 300, onComplete: () => prop.glint.setVisible(false) });
    }
    this.runSteps(prop.def.steps);
  }

  snuffCandle(candle) {
    candle.lit = false;
    if (candle.shade) {
      this.tweens.killTweensOf(candle.img);
      candle.img.setVisible(false);
      candle.shade.setVisible(true);
    } else {
      candle.img.setTexture('lilin_off');
    }
    sfx('padam');
    this.toast('Lilin dipadamkan. Pandangan penjaga di sekitarnya menyempit.');
  }

  // ---------- checkpoint & tertangkap ----------
  resetToCheckpoint() {
    const result = resolveCaught(this.state, this.checkpoint);
    this.state = { ...result, restoreItems: undefined };
    result.restoreItems.forEach((id) => {
      const item = this.items[id];
      if (item) { item.taken = false; this.setItemVisible(item, true); }
    });
    this.player.setPosition(result.pos.x, result.pos.y).setVelocity(0);
    this.guards.forEach((g) => {
      const start = tileCenter(...g.def.path[0]);
      g.sprite.setPosition(start.x, start.y - 8);
      g.target = 1;
      g.alert.setVisible(false);
      // Hadapkan ke titik patroli berikutnya dan diamkan selama masa aman, supaya tidak langsung menatap titik respawn.
      const next = tileCenter(...g.def.path[1 % g.def.path.length]);
      g.facing = Math.atan2(next.y - start.y, next.x - start.x);
      g.waitUntil = this.time.now + 1500;
    });
    this.invulnerableUntil = this.time.now + 1500;
    this.refreshHud();
  }

  async caught(guard) {
    this.busy = true;
    this.player.setVelocity(0);
    guard.alert.setVisible(true).setPosition(guard.sprite.x, guard.sprite.y - 36);
    sfx('ketahuan');
    this.cameras.main.shake(250, 0.006);
    await this.dialog.play('caught');
    this.resetToCheckpoint();
    this.busy = false;
  }

  // ---------- loop ----------
  updateGuards(time, delta) {
    this.coneGfx.clear();
    this.guards.forEach((g) => {
      const path = g.def.path;
      const target = tileCenter(...path[g.target]);
      const pos = { x: g.sprite.x, y: g.sprite.y + 8 };
      if (time >= g.waitUntil && !this.busy) {
        const dx = target.x - pos.x;
        const dy = target.y - pos.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 2) {
          g.target = (g.target + 1) % path.length;
          g.waitUntil = time + 700;
          this.animateWalker(g.sprite, g.def.sprite, 0, 0);
        } else {
          const step = Math.min(dist, (g.def.speed * delta) / 1000);
          g.sprite.x += (dx / dist) * step;
          g.sprite.y += (dy / dist) * step;
          g.facing = Math.atan2(dy, dx);
          this.animateWalker(g.sprite, g.def.sprite, dx / dist, dy / dist);
        }
      } else if (time < g.waitUntil) {
        // menoleh perlahan ke arah tujuan berikutnya saat berhenti
        const next = tileCenter(...path[g.target]);
        const want = Math.atan2(next.y - pos.y, next.x - pos.x);
        g.facing = Phaser.Math.Angle.RotateTo(g.facing, want, 0.04);
      }
      g.sprite.setDepth(g.sprite.y + 8);

      const nearDark = this.candles.some((c) => !c.lit && Phaser.Math.Distance.Between(c.x, c.y, pos.x, pos.y) < 110);
      const range = coneRange(g.def.range, nearDark);
      g.view = { x: pos.x, y: pos.y, facing: g.facing, range, fov: FOV };

      this.drawCone(pos, range, g.facing);
    });
  }

  checkDetection(time) {
    if (this.busy || time < this.invulnerableUntil) return;
    const point = { x: this.player.x, y: this.player.y + 10 };
    for (const g of this.guards) {
      const nearby = this.blockers.filter((b) => Math.abs(b.x - g.view.x) < g.view.range + TILE && Math.abs(b.y - g.view.y) < g.view.range + TILE);
      if (inVisionCone(g.view, point, nearby)) { this.caught(g); return; }
    }
  }

  checkTiles() {
    const p = { x: this.player.x, y: this.player.y + 10 };
    this.checkpoints.forEach((c) => {
      if (!c.used && Phaser.Math.Distance.Between(p.x, p.y, c.x, c.y) < 20) {
        c.used = true;
        this.checkpoint = { x: c.x, y: c.y - 10 };
        this.state.pickedSinceCheckpoint = [];
        this.state.flagsSinceCheckpoint = [];
        sfx('titikAman');
        this.toast('Titik aman tersimpan');
      }
    });
    if (!this.exitTile) return;
    const onExit = Phaser.Math.Distance.Between(p.x, p.y, this.exitTile.x, this.exitTile.y) < 22;
    if (onExit && !this.onExitTile && !this.busy) {
      const rule = pickRule(this.level.exit, this.state.flags);
      if (rule) this.runSteps(rule.steps);
    }
    this.onExitTile = onExit;
  }

  update(time, delta) {
    if (this.finished) return;
    if (this.paused) {
      const n = this.pauseButtons.length;
      const move = (d) => { sfx('pilih'); this.pauseButtons[this.pauseFocus].setFocused(false); this.pauseFocus = (this.pauseFocus + d + n) % n; this.pauseButtons[this.pauseFocus].setFocused(true); };
      if (this.controls.upPressed()) move(-1);
      if (this.controls.downPressed()) move(1);
      if (this.controls.actionPressed()) this.pauseButtons[this.pauseFocus].press();
      if (this.controls.pausePressed()) this.togglePause(false);
      return;
    }
    this.dialog.update();
    this.touchUi?.setVisible(!this.dialog.active);
    this.updateGuards(time, delta);

    if (this.busy) {
      // Ketukan saat sibuk dibuang, supaya tidak tertunda lalu memicu sesuatu belakangan.
      this.controls.touch.action = false;
      this.controls.touch.pause = false;
      this.player.setVelocity(0);
      this.animateWalker(this.player, this.playerKey, 0, 0);
      return;
    }
    if (this.controls.pausePressed()) { this.togglePause(true); return; }

    const v = this.controls.vector();
    const speed = this.controls.slow() ? SLOW_SPEED : SPEED;
    this.player.setVelocity(v.x * speed, v.y * speed);
    this.animateWalker(this.player, this.playerKey, v.x, v.y);
    this.player.setDepth(this.player.y + 8);

    const target = this.nearestInteractable();
    this.setPrompt(target);
    const pressed = this.controls.actionPressed(); // dibaca tiap frame: tekan A di tempat kosong tidak disimpan
    if (target && pressed) { this.setPrompt(null); target.run(); return; }

    // Deteksi dulu: menginjak pintu keluar di dalam pandangan penjaga tetap dihitung tertangkap.
    this.checkDetection(time);
    if (!this.busy) this.checkTiles();
  }

  // Pilih animasi jalan sesuai arah; berhenti = frame diam menghadap arah terakhir.
  animateWalker(sprite, key, vx, vy) {
    const moving = Math.abs(vx) > 0.01 || Math.abs(vy) > 0.01;
    let dir = sprite.getData('dir') ?? 'down';
    if (moving) {
      dir = Math.abs(vx) > Math.abs(vy) ? 'side' : vy < 0 ? 'up' : 'down';
      if (dir === 'side') sprite.setFlipX(vx < 0);
      else sprite.setFlipX(false);
      sprite.setData('dir', dir);
      sprite.anims.play(`${key}-${dir}`, true);
    } else {
      sprite.anims.stop();
      sprite.setTexture({ down: key, side: `${key}_s0`, up: `${key}_u0` }[dir]);
    }
  }

  // Cahaya lentera prajurit: berlapis (terang di dekat prajurit, memudar ke ujung) + garis tepi,
  // digambar dengan blend ADD supaya benar-benar "menerangi" latar gambar.
  drawCone({ x, y }, range, facing) {
    const from = facing - FOV / 2;
    const to = facing + FOV / 2;
    CONE_LAYERS.forEach(([scale, alpha]) => {
      this.coneGfx.fillStyle(CONE_COLOR, alpha);
      this.coneGfx.slice(x, y, range * scale, from, to, false);
      this.coneGfx.fillPath();
    });
    this.coneGfx.lineStyle(2, CONE_COLOR, 0.75);
    this.coneGfx.slice(x, y, range, from, to, false);
    this.coneGfx.strokePath();
  }

  setPrompt(target) {
    if (!this.prompt) {
      this.prompt = this.add.text(0, 0, 'E', textStyle(14, '#1b1410', { backgroundColor: '#e8c36a', padding: { x: 6, y: 2 }, fontStyle: 'bold' })).setOrigin(0.5).setDepth(2000);
      if (this.sys.game.device.input.touch) this.prompt.setText('A');
    }
    this.prompt.setVisible(Boolean(target));
    // naik-turun pelan supaya terlihat bisa ditekan
    if (target) this.prompt.setPosition(target.x, target.y - 48 + Math.sin(this.time.now / 160) * 3);
  }
}
