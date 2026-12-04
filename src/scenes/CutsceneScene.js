import Phaser from 'phaser';
import { WIDTH, HEIGHT, TILE, COLORS, textStyle } from '../ui/theme.js';
import { CUTSCENES } from '../data/cutscenes.js';
import { goNext } from '../systems/flow.js';
import { createControls } from '../input/controls.js';
import DialogBox from '../ui/DialogBox.js';
import { playMusic, sfx } from '../audio/sound.js';
import { moodForStep } from '../audio/music.js';
import { makeTitleBanner } from '../ui/panel.js';

const TILE_ACTOR_SCALE = 2;
const ART_ACTOR_SCALE = 1.3;

export default class CutsceneScene extends Phaser.Scene {
  constructor() { super('Cutscene'); }

  init(data) {
    this.cutsceneId = data.id;
    this.skipped = false;
  }

  create() {
    this.controls = createControls(this);
    playMusic(moodForStep(this.cutsceneId));
    this.layer = this.add.container(0, 0);
    this.dialog = new DialogBox(this, this.controls);

    // latar pembuka (mockup ChatGPT) punya tombol Lewati tergambar di pojok yang sama: tombol ini pekat dan menutupinya
    const skip = this.add.text(WIDTH, 0, 'Lewati ▸▸', textStyle(15, COLORS.textDim, { backgroundColor: '#1b1410f2', padding: { x: 18, y: 10 } }))
      .setOrigin(1, 0).setDepth(2000).setInteractive({ useHandCursor: true });
    skip.on('pointerup', () => this.skip());

    this.play();
  }

  async play() {
    const scenes = CUTSCENES[this.cutsceneId] ?? [];
    for (const sc of scenes) {
      if (this.skipped) return;
      this.buildScene(sc);
      this.cameras.main.fadeIn(500);
      await this.showHeader(sc.header);
      for (const step of sc.steps) {
        if (this.skipped) return;
        await this.runStep(step);
      }
      await this.fadeOut();
    }
    if (!this.skipped) this.next();
  }

  buildScene(sc) {
    this.layer.removeAll(true);
    this.actors = {};
    const { bg } = sc;
    const art = `bg_${bg.name}`;
    // gambar latar ChatGPT digambar dari jauh (rumah ~100px), jadi tokoh dikecilkan supaya sebanding
    this.actorScale = this.textures.exists(art) ? ART_ACTOR_SCALE : TILE_ACTOR_SCALE;
    if (this.textures.exists(art)) {
      this.layer.add(this.add.image(WIDTH / 2, HEIGHT / 2, art).setDisplaySize(WIDTH, HEIGHT));
      this.addActors(sc);
      if (sc.petals) this.addPetals();
      return;
    }
    const cols = Math.ceil(WIDTH / TILE);
    const rows = Math.ceil(HEIGHT / TILE);
    const wallRows = bg.wallRows ?? 2;
    for (let ty = 0; ty < rows; ty += 1) {
      for (let tx = 0; tx < cols; tx += 1) {
        const x = tx * TILE + TILE / 2;
        const y = ty * TILE + TILE / 2;
        let key = bg.floor;
        if (bg.path && tx >= 13 && tx <= 16) key = bg.floor2;
        if (bg.carpet && tx >= 13 && tx <= 16 && ty >= wallRows) key = bg.floor2;
        if (ty < wallRows) key = bg.wall;
        this.layer.add(this.add.image(x, y, key));
      }
    }
    (bg.props ?? []).forEach(([key, x, y]) => this.layer.add(this.add.image(x, y, key)));
    if (bg.dark) this.layer.add(this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 0x2a0a05, 0.45));
    this.addActors(sc);
  }

  addActors(sc) {
    // Gambar latar yang sudah berisi tokohnya sendiri (artHasActors) tidak diberi sprite lagi,
    // kecuali tokoh di liveActors: tokoh itu dihapus dari gambar supaya bisa bergerak.
    const baked = sc.bg.artHasActors && this.textures.exists(`bg_${sc.bg.name}`);
    const live = baked ? (sc.bg.liveActors ?? []) : null;
    if (live && live.length === 0) return;
    if (baked && sc.bg.actorScale) this.actorScale = sc.bg.actorScale;
    const cast = this.add.container(0, 0);
    sc.actors.filter(([id]) => !live || live.includes(id)).forEach(([id, sprite, x, y, flip]) => {
      const img = this.add.image(x, y, sprite).setScale(this.actorScale).setFlipX(Boolean(flip));
      cast.add(img);
      this.actors[id] = img;
    });
    cast.sort('y');
    this.layer.add(cast);
  }

  // Kelopak bunga berjatuhan sambil berputar dan melayang ke samping (adegan pernikahan).
  addPetals() {
    const petals = this.add.particles(0, -12, 'kelopak', {
      x: { min: -40, max: WIDTH + 40 },
      lifespan: 9000,
      frequency: 90,
      quantity: 1,
      speedY: { min: 35, max: 75 },
      speedX: { min: -25, max: 35 },
      accelerationX: { min: -6, max: 6 },
      // tiap kelopak punya sudut awal dan arah putar sendiri (t = umur 0..1)
      rotate: {
        onEmit: (p) => {
          p.spin = Phaser.Math.Between(-540, 540);
          p.angle0 = Phaser.Math.Between(0, 359);
          return p.angle0;
        },
        onUpdate: (p, key, t) => p.angle0 + p.spin * t,
      },
      scale: { min: 0.7, max: 1.4 },
      alpha: { start: 1, end: 0.7 },
      tint: [0xf7a8c4, 0xffc8dc, 0xfff4f8, 0xe8738f, 0xfff1c2],
    });
    // langsung penuh sejak awal, tidak menunggu kelopak pertama turun dari atas
    petals.fastForward(6000);
    this.layer.add(petals);
  }

  showHeader(text) {
    const header = makeTitleBanner(this, WIDTH / 2, 50, text, { size: 20, scale: 0.6 }).setDepth(1500).setAlpha(0);
    sfx('gong');
    return new Promise((resolve) => {
      this.tweens.add({
        targets: header, alpha: 1, duration: 300, hold: 1300, yoyo: true,
        onComplete: () => { header.destroy(); resolve(); },
      });
    });
  }

  runStep(step) {
    if (step.dialog) return this.dialog.play(step.dialog);
    if (step.move) {
      const actor = this.actors[step.move];
      if (!actor) return Promise.resolve();
      const [x, y] = step.to;
      if (x !== actor.x) actor.setFlipX(x < actor.x);
      return new Promise((resolve) => {
        this.tweens.add({ targets: actor, x, y, duration: step.ms ?? 1000, onComplete: resolve });
        this.tweens.add({ targets: actor, scaleY: this.actorScale * 0.95, yoyo: true, repeat: Math.floor((step.ms ?? 1000) / 300), duration: 150 });
      });
    }
    if (step.flash) {
      this.cameras.main.flash(800, 255, 236, 180);
      sfx('sihir');
      return Promise.resolve();
    }
    if (step.wait) return new Promise((r) => this.time.delayedCall(step.wait, r));
    return Promise.resolve();
  }

  fadeOut() {
    return new Promise((resolve) => {
      this.cameras.main.fadeOut(500, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', resolve);
    });
  }

  skip() {
    if (this.skipped) return;
    this.skipped = true;
    this.dialog.close();
    this.next();
  }

  next() {
    // Lewati di tengah fade alami: batalkan fade lama dan listener-nya, lalu pindah sekali saja.
    this.cameras.main.resetFX();
    this.cameras.main.off('camerafadeoutcomplete');
    this.sys.leaving = false;
    goNext(this, this.cutsceneId);
  }

  update() {
    this.dialog.update();
    if (this.controls.pausePressed()) this.skip();
  }
}
