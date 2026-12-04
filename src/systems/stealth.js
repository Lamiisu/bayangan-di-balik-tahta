// Logika stealth: kerucut pandang penjaga dan apa yang terjadi saat ketahuan.

const normalizeAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));

const pointInRect = (px, py, r) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;

const blocked = (from, to, walls) => {
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const steps = Math.ceil(dist / 4);
  for (let i = 1; i < steps; i += 1) {
    const t = i / steps;
    const px = from.x + (to.x - from.x) * t;
    const py = from.y + (to.y - from.y) * t;
    if (walls.some((r) => pointInRect(px, py, r))) return true;
  }
  return false;
};

export const inVisionCone = (guard, point, walls = []) => {
  const dx = point.x - guard.x;
  const dy = point.y - guard.y;
  if (Math.hypot(dx, dy) > guard.range) return false;
  const diff = Math.abs(normalizeAngle(Math.atan2(dy, dx) - guard.facing));
  if (diff > guard.fov / 2) return false;
  return !blocked(guard, point, walls);
};

export const coneRange = (baseRange, nearUnlitCandle) => (nearUnlitCandle ? baseRange * 0.6 : baseRange);

export const resolveCaught = (state, checkpoint) => {
  const lost = state.pickedSinceCheckpoint ?? [];
  const flags = { ...(state.flags ?? {}) };
  (state.flagsSinceCheckpoint ?? []).forEach((key) => { delete flags[key]; });
  return {
    ...state,
    pos: { x: checkpoint.x, y: checkpoint.y },
    inventory: state.inventory.filter((item) => !lost.includes(item)),
    restoreItems: [...lost],
    pickedSinceCheckpoint: [],
    flags,
    flagsSinceCheckpoint: [],
  };
};
