import { WIDTH, HEIGHT, COLORS, textStyle } from '../ui/theme.js';

// Kontrol sentuh untuk HP: joystick kiri bawah, tombol A kanan bawah, tombol jeda kanan atas.
// Hanya muncul di perangkat sentuh. Mengisi controls.touch yang dibaca createControls().
const RADIUS = 60;

export const isTouchDevice = (scene) => scene.sys.game.device.input.touch;

export const addTouchControls = (scene, controls, { joystick = true, pauseButton = true } = {}) => {
  if (!isTouchDevice(scene)) return null;
  const depth = 4000;
  const touch = controls.touch;
  const parts = [];
  let shown = true;

  if (joystick) {
    const baseX = 110;
    const baseY = HEIGHT - 110;
    const base = scene.add.circle(baseX, baseY, RADIUS, COLORS.ink, 0.45).setStrokeStyle(3, COLORS.panelEdge, 0.7);
    const knob = scene.add.circle(baseX, baseY, 26, COLORS.gold, 0.7);
    let pointerId = null;

    const moveKnob = (pointer) => {
      const dx = pointer.x - baseX;
      const dy = pointer.y - baseY;
      const len = Math.hypot(dx, dy);
      const clamped = Math.min(len, RADIUS);
      const nx = len ? dx / len : 0;
      const ny = len ? dy / len : 0;
      knob.setPosition(baseX + nx * clamped, baseY + ny * clamped);
      const strength = clamped < 12 ? 0 : clamped / RADIUS;
      touch.x = nx * strength;
      touch.y = ny * strength;
    };
    const release = () => {
      pointerId = null;
      knob.setPosition(baseX, baseY);
      touch.x = 0;
      touch.y = 0;
    };

    // Hanya sentuhan yang dimulai di dekat joystick yang dihitung, supaya tombol pilihan dialog tetap bisa diketuk.
    scene.input.on('pointerdown', (p) => {
      if (shown && pointerId === null && Math.hypot(p.x - baseX, p.y - baseY) < RADIUS * 1.6) { pointerId = p.id; moveKnob(p); }
    });
    scene.input.on('pointermove', (p) => { if (p.id === pointerId) moveKnob(p); });
    scene.input.on('pointerup', (p) => { if (p.id === pointerId) release(); });
    parts.push(base, knob);
  }

  const a = scene.add.circle(WIDTH - 100, HEIGHT - 100, 44, COLORS.gold, 0.75).setStrokeStyle(3, COLORS.ink).setInteractive();
  const aText = scene.add.text(WIDTH - 100, HEIGHT - 100, 'A', textStyle(30, '#1b1410', { fontStyle: 'bold' })).setOrigin(0.5);
  a.on('pointerdown', () => { touch.action = true; a.setScale(0.9); });
  a.on('pointerup', () => a.setScale(1));
  a.on('pointerout', () => a.setScale(1));

  parts.push(a, aText);
  if (pauseButton) {
    const pause = scene.add.text(WIDTH - 20, 60, '❚❚', textStyle(20, COLORS.text, { backgroundColor: '#1b1410aa', padding: { x: 10, y: 6 } }))
      .setOrigin(1, 0).setInteractive();
    pause.on('pointerdown', () => { touch.pause = true; });
    parts.push(pause);
  }
  parts.forEach((o) => o.setScrollFactor(0).setDepth(depth));
  // Disembunyikan saat kotak dialog terbuka; dialog maju dengan mengetuk kotaknya.
  const setVisible = (visible) => {
    if (visible === shown) return;
    shown = visible;
    parts.forEach((o) => o.setVisible(visible));
    touch.x = 0;
    touch.y = 0;
  };
  return { parts, setVisible };
};
