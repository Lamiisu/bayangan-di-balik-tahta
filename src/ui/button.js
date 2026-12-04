import { COLORS, textStyle } from './theme.js';
import { sfx } from '../audio/sound.js';
import { hasUi, makePanel } from './panel.js';

const TEXT_ON_GOLD = '#3a220f';
const TEXT_DISABLED = '#8a7a62';

// Tombol yang bisa diklik, diketuk, atau dipilih lewat keyboard (set focused).
// Pakai gambar tombol dari GUI kalau ada; kalau tidak, kotak polos.
export const makeButton = (scene, x, y, label, onClick, { width = 220, height = 46, size = 20 } = {}) => {
  const art = hasUi(scene, 'tombol');
  const bg = scene.add.rectangle(0, 0, width, height, COLORS.panel, art ? 0 : 1).setStrokeStyle(art ? 0 : 2, COLORS.panelEdge);
  const skins = art
    ? {
      normal: makePanel(scene, 0, 0, width, height, 'tombol'),
      fokus: makePanel(scene, 0, 0, width, height, 'tombol_pilih'),
      mati: makePanel(scene, 0, 0, width, height, 'tombol_mati'),
    }
    : null;
  const text = scene.add.text(0, 0, label, textStyle(size)).setOrigin(0.5);
  const container = scene.add.container(x, y, [bg, ...(skins ? Object.values(skins) : []), text]);
  container.setSize(width, height).setInteractive({ useHandCursor: true });

  let enabled = true;
  let focused = false;
  const paint = () => {
    const lit = focused && enabled;
    if (skins) {
      skins.normal.setVisible(enabled && !lit);
      skins.fokus.setVisible(lit);
      skins.mati.setVisible(!enabled);
      text.setColor(!enabled ? TEXT_DISABLED : lit ? TEXT_ON_GOLD : COLORS.text);
      text.setFontStyle(lit ? 'bold' : 'normal');
      return;
    }
    bg.setFillStyle(lit ? 0x4a3523 : COLORS.panel);
    bg.setStrokeStyle(lit ? 3 : 2, enabled ? COLORS.panelEdge : 0x5a4a3a);
    text.setColor(enabled ? COLORS.text : '#6a5a4a');
  };

  const api = {
    container,
    setFocused(value) {
      focused = value;
      paint();
    },
    setEnabled(value) {
      enabled = value;
      focused = false;
      paint();
    },
    isEnabled: () => enabled,
    press() {
      if (!enabled) return;
      sfx('konfirmasi');
      onClick();
    },
    setLabel(value) { text.setText(value); },
  };
  paint();
  container.on('pointerover', () => api.setFocused(true));
  container.on('pointerout', () => api.setFocused(false));
  container.on('pointerup', () => api.press());
  return api;
};
