import { COLORS, textStyle } from './theme.js';
import { isMuted, onMuteChange, toggleMute } from '../audio/sound.js';

const label = (muted) => (muted ? 'Suara: mati (M)' : 'Suara: nyala (M)');

// Teks yang bisa diketuk untuk menyalakan/mematikan suara. Ikut berubah kalau tombol M ditekan.
export const addMuteToggle = (scene, x, y, { originX = 1 } = {}) => {
  const text = scene.add.text(x, y, label(isMuted()), textStyle(15, COLORS.textDim, { backgroundColor: '#1b1410aa', padding: { x: 8, y: 4 } }))
    .setOrigin(originX, 0).setInteractive({ useHandCursor: true });
  text.on('pointerup', () => toggleMute());
  const off = onMuteChange((muted) => text.setText(label(muted)));
  scene.events.once('shutdown', off);
  return text;
};
