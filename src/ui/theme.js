export const WIDTH = 960;
export const HEIGHT = 540;
export const TILE = 32;

export const COLORS = {
  ink: 0x1b1410,
  panel: 0x2a1f17,
  panelEdge: 0xc9a24a,
  gold: 0xe8c36a,
  text: '#f4e9d4',
  textDim: '#bfae8f',
  textGold: '#e8c36a',
  danger: 0xb8402e,
  ok: 0x5f9b4c,
};

export const FONT = '"Trebuchet MS", "Segoe UI", sans-serif';

export const textStyle = (size = 18, color = COLORS.text, extra = {}) => ({
  fontFamily: FONT,
  fontSize: `${size}px`,
  color,
  ...extra,
});
