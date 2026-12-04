// Pixel art tokoh, digambar lewat kode (32x48 per frame).
// Perempuan: sanggul/rambut panjang, kebaya, selendang, jarik batik sampai mata kaki.
// Laki-laki: blangkon/udeng/mahkota, beskap atau dada terbuka, celana, keris/tombak.

const SKIN = { light: [0xe2b08a, 0xc48a66], mid: [0xd39a72, 0xb27a56], dark: [0xb98058, 0x96603e] };

export const CHARACTERS = {
  roro: {
    // Roro menyamar sebagai abdi dalem pria: blangkon, beskap, tapi wajah tetap halus.
    gender: 'f', disguise: true, skin: 'light', hair: 0x1a120c,
    top: 0x3e4a63, topDark: 0x2c3548, trim: 0xc9a24a, bottom: 0x5b4330, bottomDark: 0x46331f, pattern: 0x8a6a44,
    head: 'blangkon', headColor: 0x6b3a22, headPattern: 0xc9a24a,
  },
  roro_asli: {
    gender: 'f', skin: 'light', hair: 0x1a120c,
    top: 0xa8323e, topDark: 0x82242f, trim: 0xe8c36a, bottom: 0x6b3a22, bottomDark: 0x4f2a18, pattern: 0xe8c36a,
    head: 'sanggul', sash: 0xe8c36a, jewel: 0xe8c36a,
  },
  bandung: {
    gender: 'm', skin: 'mid', hair: 0x140e0a, build: 'broad',
    top: 0x2f4a7a, topDark: 0x22375c, trim: 0xe8c36a, bottom: 0x3a2a1c, bottomDark: 0x2a1e14, pattern: 0xe8c36a,
    head: 'mahkota', headColor: 0xe8c36a, cape: 0x7a1f2a, keris: true, mustache: true,
  },
  prajurit: {
    gender: 'm', skin: 'mid', hair: 0x1f1510,
    top: 0x6b6b3e, topDark: 0x52522e, trim: 0xa0a0a0, bottom: 0x4a3a28, bottomDark: 0x382b1d, pattern: 0x6b5a3e,
    head: 'helm', headColor: 0x8c8c8c, spear: true, mustache: true,
  },
  begal: {
    gender: 'm', skin: 'dark', hair: 0x1a120c, build: 'broad',
    top: null, trim: 0x8a2a1f, bottom: 0x2e2e2e, bottomDark: 0x1f1f1f, pattern: 0x8a2a1f,
    head: 'udeng', headColor: 0x9a2a20, beard: true, golok: true,
  },
  warga1: {
    gender: 'm', skin: 'mid', hair: 0x2a1d14,
    top: 0x7a6a4a, topDark: 0x5e5038, trim: 0x5c4d33, bottom: 0x4e4230, bottomDark: 0x3b3224, pattern: 0x6a5a40,
    head: 'caping', headColor: 0xc8a868,
  },
  warga2: {
    gender: 'f', skin: 'mid', hair: 0x8a8a8a, old: true,
    top: 0x4f6b4a, topDark: 0x3c5238, trim: 0x2f402c, bottom: 0x5a3a26, bottomDark: 0x43291a, pattern: 0xc9a24a,
    head: 'sanggul', sash: 0x8a6a44,
  },
  warga3: {
    gender: 'f', skin: 'light', hair: 0x24180f,
    top: 0x3f7a5a, topDark: 0x2e5c43, trim: 0xd9c08a, bottom: 0x3e4a63, bottomDark: 0x2c3548, pattern: 0xd9c08a,
    head: 'panjang', sash: 0x7a4a2a,
  },
  abdi: {
    gender: 'm', skin: 'light', hair: 0x1a120c,
    top: 0x2a2a3a, topDark: 0x1d1d28, trim: 0xc9a24a, bottom: 0x6b4a2a, bottomDark: 0x50371f, pattern: 0xc9a24a,
    head: 'blangkon', headColor: 0x4a2a18, headPattern: 0xc9a24a,
  },
  wakil: {
    gender: 'm', skin: 'mid', hair: 0x9a9a9a, old: true,
    top: 0x8a7a4a, topDark: 0x6c5f38, trim: 0x4a3a1a, bottom: 0x4a3a28, bottomDark: 0x382b1d, pattern: 0x8a7a4a,
    head: 'peci', headColor: 0x1f1f1f, mustache: true,
  },
};

const OUTLINE = 0x1b1410;

// dir: 'down' | 'side' | 'up'; step: 0 berdiri, 1 melangkah
export const drawCharacter = (g, c, { dir = 'down', step = 0, scale = 1, ox = 0, oy = 0 } = {}) => {
  const p = (x, y, w, h, color) => {
    if (color === null || color === undefined) return;
    g.fillStyle(color).fillRect(ox + x * scale, oy + y * scale, w * scale, h * scale);
  };
  const [skin, skinDark] = SKIN[c.skin];
  const female = c.gender === 'f';
  const broad = c.build === 'broad';
  const side = dir === 'side';
  const up = dir === 'up';
  const bob = step ? 1 : 0;

  // bayangan
  g.fillStyle(0x000000, 0.25).fillEllipse(ox + 16 * scale, oy + 46 * scale, 20 * scale, 4 * scale);

  // jubah/cape di belakang badan
  if (c.cape && !side) p(broad ? 6 : 8, 21 + bob, broad ? 20 : 16, 18, up ? c.cape : 0x5a1620);
  if (c.cape && side) p(7, 21 + bob, 6, 18, c.cape);

  // ---- bagian bawah ----
  const legTop = 34;
  if (female && !c.disguise) {
    // jarik: kain panjang batik, sempit sampai mata kaki
    const left = side ? 12 : 10;
    const width = side ? 9 : 12;
    p(left, legTop, width, 11, c.bottom);
    for (let yy = legTop + 1; yy < legTop + 11; yy += 3) {
      for (let xx = left + ((yy / 3) % 2 ? 1 : 2); xx < left + width - 1; xx += 3) p(xx, yy, 1, 1, c.pattern);
    }
    p(left, legTop, width, 1, c.bottomDark);
    if (!side) p(left + width - 3, legTop + 1, 1, 10, c.bottomDark); // wiru (lipatan)
    // kaki kecil
    if (side) { p(14 + (step ? 2 : 0), 45, 4, 2, skinDark); }
    else { p(12 - bob, 45, 3, 2, skinDark); p(17 + bob, 45, 3, 2, skinDark); }
  } else {
    // celana / kain pria
    if (side) {
      const a = step ? 2 : 0;
      p(13 - a, legTop, 4, 11, c.bottom);
      p(15 + a, legTop, 4, 11, c.bottomDark);
      p(12 - a, 45, 5, 2, OUTLINE);
      p(15 + a, 45, 5, 2, OUTLINE);
    } else {
      const l = broad ? 9 : 10;
      p(l, legTop, broad ? 14 : 12, 4, c.bottom); // kain penutup pinggul
      for (let xx = l + 1; xx < l + (broad ? 13 : 11); xx += 3) p(xx, legTop + 1, 1, 2, c.pattern);
      p(l + 1, legTop + 4, 5, 7 - bob, c.bottomDark);
      p(l + (broad ? 8 : 6), legTop + 4, 5, 7 + bob - 1, c.bottomDark);
      p(l + 1, 44 - bob, 5, 3, OUTLINE);
      p(l + (broad ? 8 : 6), 44, 5, 3, OUTLINE);
    }
  }

  // ---- badan ----
  const tw = side ? 10 : female ? 14 : broad ? 18 : 16;
  const tl = side ? 11 : 16 - tw / 2;
  const topColor = c.top ?? skin;
  const topDark = c.topDark ?? skinDark;
  p(tl, 21 + bob, tw, 13, topColor);
  p(tl, 21 + bob, tw, 1, topDark);
  if (female && !c.disguise && !side) {
    // kebaya: pinggang ramping, kerah V, kutubaru
    p(tl, 29 + bob, 2, 5, c.bottom); p(tl + tw - 2, 29 + bob, 2, 5, c.bottom);
    p(15, 22 + bob, 2, 6, skin);
    p(14, 22 + bob, 1, 4, c.trim); p(17, 22 + bob, 1, 4, c.trim);
    p(15, 28 + bob, 2, 1, c.trim); p(15, 30 + bob, 2, 1, c.trim);
    if (c.sash) { p(tl + 1, 23 + bob, 2, 11, c.sash); }
    p(tl, 33 + bob, tw, 1, c.trim);
  } else if (!c.top) {
    // dada terbuka (begal)
    p(tl + 3, 25 + bob, 4, 1, skinDark); p(tl + tw - 7, 25 + bob, 4, 1, skinDark);
    p(tl, 31 + bob, tw, 3, c.trim);
  } else {
    // beskap / baju pria
    if (!side && !up) {
      p(15, 21 + bob, 2, 12, topDark);
      p(14, 21 + bob, 1, 3, c.trim); p(17, 21 + bob, 1, 3, c.trim);
      for (let yy = 24; yy < 33; yy += 3) p(13, yy + bob, 1, 1, c.trim);
    }
    p(tl, 31 + bob, tw, 2, c.trim); // sabuk
    if (c.keris && !up) p(side ? 18 : tl + tw - 4, 27 + bob, 2, 7, 0x6b3a22);
  }
  if (c.disguise && !side && !up) { p(15, 21 + bob, 2, 12, topDark); p(tl, 31 + bob, tw, 2, c.trim); }

  // ---- lengan ----
  const armColor = c.top ? topColor : skin;
  const swing = step ? 1 : 0;
  if (side) {
    p(14 + swing, 22 + bob, 4, 9, armColor);
    p(14 + swing, 31 + bob, 4, 2, skin);
  } else {
    p(tl - 3, 22 + bob + swing, 3, 10, armColor);
    p(tl + tw, 22 + bob - swing, 3, 10, armColor);
    p(tl - 3, 32 + bob + swing, 3, 2, skin);
    p(tl + tw, 32 + bob - swing, 3, 2, skin);
  }
  if (c.spear && !up) { p(side ? 20 : tl + tw + 1, 2, 1, 38, 0x6b4a2a); p(side ? 19 : tl + tw, 0, 3, 4, 0xbfbfbf); }
  if (c.golok && !up) { p(side ? 18 : tl + tw + 1, 30 + bob, 2, 7, 0xbfbfbf); p(side ? 18 : tl + tw + 1, 29 + bob, 2, 2, 0x6b3a22); }

  // ---- leher & kepala ----
  p(14, 19 + bob, 4, 2, skinDark);
  const hx = side ? 11 : 10;
  const hw = side ? 11 : 12;
  p(hx, 7 + bob, hw, 13, skin);
  p(hx, 18 + bob, hw, 1, skinDark);

  // rambut
  if (female && !c.disguise) {
    if (c.head === 'panjang') {
      p(hx - 1, 5 + bob, hw + 2, 5, c.hair);
      if (!up) { p(hx - 1, 8 + bob, 2, 16, c.hair); p(hx + hw - 1, 8 + bob, 2, 16, c.hair); }
      else p(hx - 1, 5 + bob, hw + 2, 20, c.hair);
    } else {
      p(hx - 1, 5 + bob, hw + 2, 5, c.hair);
      p(hx - 1, 8 + bob, 2, 6, c.hair); p(hx + hw - 1, 8 + bob, 2, 6, c.hair);
      // sanggul di belakang kepala
      if (up) p(12, 9 + bob, 8, 8, c.hair);
      else if (side) p(hx - 3, 9 + bob, 5, 6, c.hair);
      else { p(11, 2 + bob, 10, 4, c.hair); p(13, 1 + bob, 6, 1, c.hair); }
      if (c.jewel) { p(side ? hx - 2 : 20, 3 + bob, 2, 2, c.jewel); p(side ? hx - 2 : 11, 3 + bob, 1, 1, c.jewel); }
    }
    if (up) p(hx, 7 + bob, hw, 12, c.hair);
  } else {
    p(hx, 6 + bob, hw, 4, c.hair);
    if (up) p(hx, 6 + bob, hw, 12, c.hair);
  }

  // penutup kepala
  const hc = c.headColor;
  if (c.head === 'blangkon') {
    p(hx - 1, 4 + bob, hw + 2, 6, hc);
    p(hx - 1, 4 + bob, hw + 2, 1, OUTLINE);
    for (let xx = hx; xx < hx + hw; xx += 3) p(xx, 6 + bob, 1, 1, c.headPattern);
    if (up || side) p(side ? hx - 2 : 13, 9 + bob, side ? 3 : 6, 3, hc); // mondolan
  } else if (c.head === 'mahkota') {
    p(hx - 1, 4 + bob, hw + 2, 4, hc);
    p(hx + 1, 1 + bob, 2, 3, hc); p(hx + hw / 2 - 1, 0 + bob, 2, 4, hc); p(hx + hw - 3, 1 + bob, 2, 3, hc);
    p(hx + hw / 2 - 1, 5 + bob, 2, 2, 0xb8402e);
  } else if (c.head === 'helm') {
    p(hx - 1, 3 + bob, hw + 2, 6, hc);
    p(hx - 1, 8 + bob, hw + 2, 1, 0x5a5a5a);
    p(hx + hw / 2 - 1, 1 + bob, 2, 2, 0xb8402e);
  } else if (c.head === 'udeng') {
    p(hx - 1, 5 + bob, hw + 2, 3, hc);
    if (!up) p(side ? hx - 3 : hx + hw, 5 + bob, 3, 2, hc);
  } else if (c.head === 'caping') {
    p(hx - 4, 5 + bob, hw + 8, 2, hc);
    p(hx, 2 + bob, hw, 3, hc);
    p(hx + 3, 0 + bob, hw - 6, 2, hc);
  } else if (c.head === 'peci') {
    p(hx, 3 + bob, hw, 4, hc);
  }

  // wajah
  if (!up) {
    const ey = 12 + bob;
    if (side) {
      p(hx + hw - 4, ey, 2, 2, OUTLINE);
      p(hx + hw, ey + 2, 1, 2, skinDark); // hidung
      if (female) { p(hx + hw - 4, ey - 1, 3, 1, OUTLINE); p(hx + hw - 2, ey + 5, 2, 1, 0xb8404a); }
      else if (c.mustache || c.beard) p(hx + hw - 3, ey + 4, 3, 1, c.hair);
    } else {
      // alis
      p(12, ey - 2, 3, 1, female ? c.hair : OUTLINE);
      p(17, ey - 2, 3, 1, female ? c.hair : OUTLINE);
      // mata
      p(12, ey, 2, 2, OUTLINE); p(18, ey, 2, 2, OUTLINE);
      p(12, ey, 1, 1, 0xffffff); p(18, ey, 1, 1, 0xffffff);
      if (female) {
        p(11, ey - 1, 1, 1, OUTLINE); p(20, ey - 1, 1, 1, OUTLINE); // bulu mata
        p(11, ey + 2, 2, 1, 0xe29a8a); p(19, ey + 2, 2, 1, 0xe29a8a); // pipi merona
        p(15, ey + 5, 2, 1, 0xb8404a); // bibir
        if (c.jewel) { p(9, ey + 3, 1, 2, c.jewel); p(22, ey + 3, 1, 2, c.jewel); }
      } else {
        p(15, ey + 3, 2, 1, skinDark);
        if (c.mustache) p(13, ey + 4, 6, 1, c.hair);
        else p(15, ey + 5, 2, 1, skinDark);
        if (c.beard) p(12, ey + 5, 8, 2, c.hair);
      }
      if (c.old) { p(11, ey + 3, 1, 1, skinDark); p(20, ey + 3, 1, 1, skinDark); }
    }
  }
};

export const FRAMES = [
  { suffix: '', dir: 'down', step: 0 },
  { suffix: '_d1', dir: 'down', step: 1 },
  { suffix: '_s0', dir: 'side', step: 0 },
  { suffix: '_s1', dir: 'side', step: 1 },
  { suffix: '_u0', dir: 'up', step: 0 },
  { suffix: '_u1', dir: 'up', step: 1 },
];
