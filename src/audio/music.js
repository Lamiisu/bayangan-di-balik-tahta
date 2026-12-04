// Data musik bernuansa gamelan. Tidak ada file audio: sound.js memainkan data ini lewat Web Audio.

// Jarak nada dalam semiton dari nada dasar. Slendro kira-kira membagi oktaf jadi 5 langkah sama,
// pelog di sini dipakai versi 5 nada (mirip pelog selisir) yang terdengar lebih muram.
export const SCALES = {
  slendro: [0, 2.4, 4.8, 7.2, 9.6],
  pelog: [0, 1, 3, 7, 8],
};

// melody: indeks nada (0..9 = dua oktaf), null = diam. Satu angka = satu ketukan.
// drum: pola kendang per ketukan (0 diam, 1 pukulan pelan, 2 pukulan keras), diulang.
// Gong dipukul di awal setiap putaran melodi.
export const MOODS = {
  judul: {
    scale: 'slendro', root: 196, beat: 0.5, volume: 0.9,
    melody: [2, null, 3, null, 4, 3, 2, null, 1, null, 2, null, 0, null, null, null,
      2, null, 4, null, 5, 4, 3, null, 2, null, 1, null, 2, null, null, null],
  },
  desa: {
    scale: 'slendro', root: 220, beat: 0.36, volume: 0.8,
    melody: [0, 2, 1, 2, 3, 2, 4, null, 3, 2, 1, 2, 0, null, 1, null,
      5, 4, 3, 4, 2, 3, 1, null, 2, 1, 0, 1, 2, null, null, null],
    drum: [1, 0, 0, 1, 0, 0, 1, 0],
  },
  istana: {
    scale: 'pelog', root: 185, beat: 0.45, volume: 0.75,
    melody: [0, null, 1, null, 2, null, 1, 0, 3, null, 2, null, 1, null, null, null,
      4, null, 3, null, 2, null, 3, 4, 2, null, 1, null, 0, null, null, null],
  },
  mengendap: {
    scale: 'pelog', root: 147, beat: 0.6, volume: 0.65,
    melody: [0, null, null, 1, null, null, 0, null, null, null, 3, null, 2, null, null, null],
    drum: [1, 0, 0, 0, 0, 0, 1, 0],
  },
  pertarungan: {
    scale: 'slendro', root: 233, beat: 0.2, volume: 0.8,
    melody: [0, 2, 3, 2, 4, 3, 2, 3, 5, 4, 3, 4, 2, 3, 1, 2,
      0, 2, 3, 2, 4, 3, 2, 3, 6, 5, 4, 3, 2, 1, 0, null],
    drum: [2, 0, 1, 0, 2, 1, 0, 1],
  },
  duel: {
    scale: 'pelog', root: 175, beat: 0.32, volume: 0.75,
    melody: [0, null, 1, 0, 3, null, 2, null, 1, null, 0, 1, 4, null, 3, null],
    drum: [2, 0, 0, 1, 0, 1, 0, 0],
  },
  tamat: {
    scale: 'slendro', root: 196, beat: 0.55, volume: 0.85,
    melody: [4, null, 3, null, 2, null, 3, null, 5, null, 4, null, 2, null, null, null,
      3, null, 2, null, 1, null, 2, null, 0, null, null, null, null, null, null, null],
  },
};

const MOOD_FOR_STEP = {
  title: 'judul',
  intro: 'judul',
  level1: 'desa',
  cs01: 'istana',
  level2: 'istana',
  level3: 'mengendap',
  cs02: 'istana',
  level4: 'istana',
  cs03: 'tamat',
  end: 'tamat',
};

export const moodForStep = (stepId) => MOOD_FOR_STEP[stepId] ?? 'judul';

// Frekuensi untuk indeks nada pada suasana tertentu.
export const noteFreq = (mood, index) => {
  const scale = SCALES[mood.scale];
  const octave = Math.floor(index / scale.length);
  const semis = scale[index % scale.length] + 12 * octave;
  return mood.root * 2 ** (semis / 12);
};
