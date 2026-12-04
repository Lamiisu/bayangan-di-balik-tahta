// Urutan linear game. Satu-satunya tempat yang menentukan "setelah ini apa".
export const FLOW = [
  { id: 'title', type: 'title' },
  { id: 'intro', type: 'cutscene' },
  { id: 'level1', type: 'level' },
  { id: 'cs01', type: 'cutscene' },
  { id: 'level2', type: 'level' },
  { id: 'level3', type: 'level' },
  { id: 'cs02', type: 'cutscene' },
  { id: 'level4', type: 'level' },
  { id: 'cs03', type: 'cutscene' },
  { id: 'end', type: 'end' },
];

const SCENE_FOR_TYPE = { title: 'Title', cutscene: 'Cutscene', level: 'Level', end: 'End' };

export const nextStep = (currentId) => {
  const index = FLOW.findIndex((step) => step.id === currentId);
  const next = FLOW[index + 1];
  if (index < 0 || !next) return null;
  return { type: next.type, id: next.id };
};

export const stepById = (id) => FLOW.find((step) => step.id === id) ?? null;

export const goTo = (scene, stepId) => {
  const step = stepById(stepId);
  // Klik + tombol bersamaan tidak boleh memulai scene berikutnya dua kali.
  if (!step || scene.sys.leaving) return;
  scene.sys.leaving = true;
  scene.cameras.main.fadeOut(300, 0, 0, 0);
  scene.cameras.main.once('camerafadeoutcomplete', () => {
    scene.sys.leaving = false; // instance scene dipakai ulang, jadi flag direset sebelum pindah
    scene.scene.start(SCENE_FOR_TYPE[step.type], { id: step.id });
  });
};

export const goNext = (scene, currentId) => {
  const next = nextStep(currentId);
  if (next) goTo(scene, next.id);
};
