# Bayangan di Balik Tahta: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Game RPG linear berbasis browser (laptop dan HP) tentang Roro Jonggrang, bisa ditamatkan dan di-deploy ke Netlify.

**Architecture:** Phaser 3 + Vite, JavaScript biasa. Logika murni (battle, duel, stealth, dialog runner, alur game) di `src/systems/` dan diuji dengan Vitest. Scene Phaser hanya menggambar dan meneruskan input. Satu `LevelScene` generik membaca data level, sehingga 4 level adalah data, bukan 4 scene.

**Tech Stack:** Node.js (sudah terpasang), Vite 5, Phaser 3.80+, Vitest.

**Spec:** `Game RPG/docs/2026-12-03-desain-game.md`

## Global Constraints

- Root proyek: `D:\Telkom University\D4 TRM\SEM 1\Teknik Penceritaan Digital\Game RPG\`. Semua path di bawah relatif ke folder ini.
- Git tidak terpasang. Tidak ada langkah commit; checkpoint = `npm test` hijau + `npm run build` sukses.
- Hasil deploy = folder `dist/` (Vite `base: './'`), cukup diseret ke Netlify Drop.
- Resolusi dasar 960x540, `Phaser.Scale.FIT`, `pixelArt: true`. Tile 32x32, karakter 32x48.
- Kontrol laptop: WASD/panah jalan, E atau Spasi aksi/lanjut, Esc jeda, Shift jalan pelan.
- Kontrol HP: joystick kiri bawah, tombol A kanan bawah, tombol jeda pojok. Hanya tampil jika `this.sys.game.device.input.touch`.
- Semua teks pemain dalam bahasa Indonesia dan berada di `src/data/dialog.js`. Draf buatan Claude ditandai `draft: true`.
- Teks CS01 sampai CS03 disalin persis dari `../[11] Cut Scene Game_Lamis Fairi_707022680002.docx`.
- Kalah tidak pernah game over: battle diulang dengan HP penuh, ketahuan penjaga kembali ke checkpoint.
- Gambar sementara: persegi berwarna dan huruf awal tokoh, dibuat di `BootScene` dengan `graphics.generateTexture`. Kunci tekstur sama dengan nama sprite final supaya bisa ditukar tanpa ubah kode.

## Review Focus

1. Pemain menekan E berulang cepat di dialog/battle: aksi tidak boleh dijalankan dua kali atau melewati giliran musuh. Tes di Task 2 dan Task 3.
2. Pemain ketahuan tepat saat menyentuh item atau pintu keluar: kembali ke checkpoint, item tidak tersimpan. Tes di Task 4.
3. Jimat dipakai saat HP sudah penuh atau lebih dari 2 kali: HP tidak melebihi maksimum, jatah tidak berkurang di bawah 0, tombol nonaktif. Tes di Task 2.
4. Ilusi dipakai dua giliran berturut-turut: ditolak, giliran tidak habis. Tes di Task 2.
5. Layar HP tegak atau ukuran jendela berubah saat dialog: game tetap terbaca, muncul ajakan memutar HP. Dicek manual di Task 9.

---

### Task 1: Kerangka proyek dan alur game

**Files:**
- Create: `package.json`, `vite.config.js`, `index.html`, `src/main.js`, `src/systems/flow.js`, `src/scenes/BootScene.js`, `src/scenes/TitleScene.js`, `src/scenes/EndScene.js`
- Test: `tests/flow.test.js`

**Interfaces:**
- Produces: `FLOW` (array urutan langkah) dan `nextStep(currentId: string) -> {type: 'title'|'intro'|'level'|'cutscene'|'end', id: string} | null` di `src/systems/flow.js`. Urutan: `title, intro, level1, cs01, level2, level3, cs02, level4, cs03, end`.
- Produces: `goTo(scene: Phaser.Scene, stepId: string)` di `src/systems/flow.js`, memetakan langkah ke scene `Title`, `Cutscene`, `Level`, `End` dengan data `{id}`.
- Produces: tekstur sementara di `BootScene`: `roro`, `roro_asli`, `bandung`, `prajurit`, `begal`, `warga1`..`warga3`, `abdi`, `tile_floor`, `tile_wall`, `item`, `rak`, `lilin`.

- [ ] **Step 1:** `npm init -y`, pasang `phaser`, dev `vite vitest`. Script: `dev`, `build`, `test` (`vitest run`). `vite.config.js` dengan `base: './'`.
- [ ] **Step 2: Tes gagal** `tests/flow.test.js`: `nextStep('level1')` → `{type:'cutscene', id:'cs01'}`; `nextStep('level2')` → `{type:'level', id:'level3'}`; `nextStep('cs03')` → `{type:'end', id:'end'}`; `nextStep('end')` → `null`.
- [ ] **Step 3:** Jalankan `npm test`, harus FAIL.
- [ ] **Step 4:** Implementasi `flow.js`, scene Boot/Title/End, `main.js` (960x540, FIT, pixelArt). Title: judul "Bayangan di Balik Tahta", tombol "Mulai" (klik atau E). End: kredit (Lamis Fairi, NIM, sumber cerita, catatan "dibuat dengan bantuan AI: Claude, SpriteCook") dan tombol "Main Lagi".
- [ ] **Step 5:** `npm test` PASS, `npm run build` sukses, buka `npm run dev` di browser bawaan: judul tampil.

### Task 2: Logika battle

**Files:**
- Create: `src/systems/battle.js`
- Test: `tests/battle.test.js`

**Interfaces:**
- Produces: `createBattle(enemyId: 'begal'|'prajurit_latih', rng?: () => number) -> BattleState`, `BattleState = {player:{hp, maxHp:30, jimatLeft:2, lastAction}, enemy:{id, name, hp, maxHp, atkMin, atkMax}, turn:'player'|'enemy'|'won'|'lost', log:string[]}`.
- Produces: `playerAction(state, action: 'serang'|'ilusi'|'jimat') -> {state, ok: boolean, reason?: string}` (tidak memutasi input) dan `enemyTurn(state) -> state`.
- Produces: `canUse(state, action) -> boolean` untuk menonaktifkan tombol.
- Nilai spec: Roro HP 30, serang 6-8, ilusi = serangan musuh berikutnya meleset, tidak boleh dua kali berturut-turut, jimat +10 HP maksimal 2 kali. Begal HP 20, serang 3-5. Prajurit latih HP 28, serang 4-6, 25% peluang bertahan (damage Roro berikutnya setengah).

- [ ] **Step 1: Tes gagal:** serang mengurangi HP begal 6-8 (rng 0 → 6, rng 0.999 → 8); ilusi lalu `enemyTurn` → HP Roro tetap; ilusi dua kali berturut-turut → `ok:false`, `turn` masih `'player'`; jimat di HP 25 → 30 (tidak lewat max); jimat ketiga → `ok:false`; `playerAction` saat `turn !== 'player'` → `ok:false`; HP begal ≤ 0 → `turn:'won'`; HP Roro ≤ 0 → `turn:'lost'`; dengan rng tetap, begal kalah dalam 3-5 giliran serang.
- [ ] **Step 2:** `npm test` FAIL. **Step 3:** Implementasi. **Step 4:** `npm test` PASS.

### Task 3: Dialog runner dan duel kata-kata

**Files:**
- Create: `src/systems/dialogRunner.js`, `src/systems/duel.js`, `src/data/dialog.js`
- Test: `tests/dialogRunner.test.js`, `tests/duel.test.js`

**Interfaces:**
- Produces: format data dialog: `{id, lines: [{speaker, text, portrait?, vo?: boolean, choices?: [{text, effect?: {kecurigaan?: number}, next?: string}]}], draft?: boolean}`.
- Produces: `createRunner(dialog) -> runner` dengan `runner.current()`, `runner.advance() -> 'line'|'choice'|'done'`, `runner.choose(i) -> {effect}`; `advance()` saat sedang menunggu pilihan tidak memajukan baris.
- Produces: `createDuel(rng?) -> DuelState = {amarah:100, turnsLeft:6, accusation:{id,text,weakTo}, status:'ongoing'|'won'|'lost'}` dan `duelAction(state, action: 'jujur'|'lontar'|'mohon') -> state`. Aksi yang cocok `weakTo` mengurangi 30, lainnya 10. Amarah ≤ 0 → `won`; giliran habis → `lost`.
- Produces: `dialog.js` mengekspor `DIALOG` (map id → dialog) dan `ACCUSATIONS` (6 tuduhan). Isi CS01-CS03 persis dari file `[11]`. Draf baru (pembuka, warga, begal, wakil desa, Bandung di Level 3, lencana, 6 tuduhan) diturunkan dari `[6] Assessment 1` (teks ada di scratchpad `txt\[6] Assessment 1_Lamis Fairi_707022680002.txt`, atau ekstrak dari docx) dengan `draft: true`.

- [ ] **Step 1: Tes gagal:** runner melewati 3 baris lalu `'done'`; pada baris pilihan `advance()` mengembalikan `'choice'` dan indeks tidak berubah; `choose(1)` mengembalikan effect pilihan kedua. Duel: aksi cocok → amarah 70; aksi tidak cocok → 90; 6 giliran tanpa menang → `lost`; urutan aksi cocok 4 kali → `won`. Data: setiap entri `ACCUSATIONS` punya `weakTo` yang valid; `DIALOG.cs01.lines` memuat teks "Aku tidak bisa diam saja. Aku harus kembali."
- [ ] **Step 2:** FAIL. **Step 3:** Implementasi + tulis isi dialog. **Step 4:** PASS.

### Task 4: Logika stealth

**Files:**
- Create: `src/systems/stealth.js`
- Test: `tests/stealth.test.js`

**Interfaces:**
- Produces: `inVisionCone(guard: {x, y, facing: radians, range, fov: radians}, point: {x, y}, walls?: Rect[]) -> boolean` (terhalang tembok/rak = tidak terlihat).
- Produces: `coneRange(baseRange: number, nearUnlitCandle: boolean) -> number` (lilin padam → 60% jangkauan).
- Produces: `resolveCaught(levelState, checkpoint) -> levelState`: posisi kembali ke checkpoint, item yang diambil setelah checkpoint dikembalikan ke peta.

- [ ] **Step 1: Tes gagal:** titik di depan dalam jangkauan → true; di belakang → false; di luar jangkauan → false; terhalang rak → false; `coneRange(160,true)` → 96; `resolveCaught` menghapus `lontar` dari inventory bila diambil setelah checkpoint dan mengembalikan posisi checkpoint.
- [ ] **Step 2:** FAIL. **Step 3:** Implementasi. **Step 4:** PASS.

### Task 5: LevelScene, peta, dan HUD

**Files:**
- Create: `src/data/levels.js`, `src/scenes/LevelScene.js`, `src/scenes/DialogUI.js`, `src/scenes/HUD.js`, `src/input/controls.js`
- Test: `tests/levels.test.js`

**Interfaces:**
- Consumes: `goTo`, `nextStep` (Task 1), `createRunner` (Task 3), `inVisionCone`, `coneRange`, `resolveCaught` (Task 4).
- Produces: data level `{id, title, objective, map: string[] (karakter: '#' tembok, '.' lantai, 'P' spawn, 'E' keluar, 'R' rak, 'L' lilin, 'C' checkpoint), npcs: [{id, sprite, x, y, dialog, battle?, requires?}], guards: [{sprite, path:[{x,y}], speed}], items: [{id, x, y}], exitRequires: string[], kecurigaan?: boolean}`.
- Produces: `controls.js` → `createControls(scene) -> {vector(): {x,y}, actionPressed(): boolean, pausePressed(): boolean, slow(): boolean}` yang menggabungkan keyboard dan sentuh (sentuh diisi Task 9; sekarang stub).
- Produces: event scene `'dialog-start'`, `'dialog-end'`, `'battle-start'` dengan `{enemyId, onWin}`.

- [ ] **Step 1: Tes gagal** `tests/levels.test.js`: setiap level punya tepat satu `P` dan satu `E`; semua baris map sama panjang; setiap `npc.dialog` ada di `DIALOG`; level1 `exitRequires` = `['pakaian_abdi']`; level3 `exitRequires` = `['lontar']`.
- [ ] **Step 2:** FAIL. **Step 3:** Implementasi data 4 level sesuai tabel di spec dan `LevelScene` (gerak, tabrakan tile, interaksi E dalam jarak 40px, penjaga patroli dengan kerucut terlihat, tanda "!" lalu `resolveCaught`, pintu keluar terkunci sampai syarat terpenuhi dengan pesan tujuan). Esc/tombol jeda membuka menu jeda ("Lanjut", "Ulang dari checkpoint"). HUD: tujuan, ikon item, bar Kecurigaan (Level 2; penuh 100 → kembali ke checkpoint).
- [ ] **Step 4:** `npm test` PASS. Mainkan Level 1 sampai Level 4 di browser bawaan dengan battle dilewati sementara: setiap level bisa diselesaikan.

### Task 6: BattleScene

**Files:**
- Create: `src/scenes/BattleScene.js`

**Interfaces:**
- Consumes: `createBattle`, `playerAction`, `enemyTurn`, `canUse` (Task 2); `createDuel`, `duelAction`, `ACCUSATIONS` (Task 3).
- Produces: scene `Battle` diluncurkan dengan `{mode: 'battle'|'duel', enemyId?, onWin: () => void}`; kembali ke LevelScene saat menang; ulang dari awal saat kalah dengan pesan "Coba lagi".

- [ ] **Step 1:** Implementasi layar: musuh di kanan, Roro di kiri, bar HP/Amarah, 3 tombol aksi (bisa diklik/diketuk dan dipilih dengan panah + E), log satu baris. Input dikunci selama animasi giliran musuh (Review Focus 1).
- [ ] **Step 2:** Mainkan begal di Level 1, prajurit latih di Level 2, duel di Level 4 di browser bawaan: menang, kalah lalu ulang, tombol nonaktif bekerja.

### Task 7: CutsceneScene

**Files:**
- Create: `src/scenes/CutsceneScene.js`, `src/data/cutscenes.js`

**Interfaces:**
- Consumes: `DIALOG` (Task 3), `goTo`/`nextStep` (Task 1).
- Produces: `cutscenes.js`: `{intro|cs01|cs02|cs03: [{type:'scene', title, bg, actors:[{sprite,x,y}]} | {type:'move', actor, to:{x,y}, ms} | {type:'dialog', id} | {type:'fade'}]}`.

- [ ] **Step 1:** Implementasi pemutar langkah berurutan: judul scene ("SCENE 01. EXT. DESA TERPENCIL - PAGI") muncul 1,5 detik, tokoh bergerak, dialog lewat DialogUI, fade antar-scene. Tombol "Lewati" (Esc/ketuk) menuju `nextStep`. Baris `vo` ditampilkan miring.
- [ ] **Step 2:** Tonton intro, CS01, CS02, CS03 di browser bawaan: teks cocok dengan file `[11]`, berakhir di langkah berikutnya yang benar.

### Task 8: Tamat-ke-tamat dan deploy pertama

**Files:**
- Modify: sesuai temuan.

- [ ] **Step 1:** Mainkan dari judul sampai "Main Lagi" di browser bawaan, catat bug, perbaiki.
- [ ] **Step 2:** `npm test` PASS, `npm run build` sukses, buka `dist/index.html` lewat `npx vite preview` dan mainkan sampai CS01.
- [ ] **Step 3:** Serahkan folder `dist/` ke Lamis untuk diseret ke Netlify Drop. **Ini titik aman: versi inti selesai.**

### Task 9: Versi HP

**Files:**
- Create: `src/input/touch.js`
- Modify: `src/input/controls.js`, `src/main.js`

**Interfaces:**
- Produces: `createTouchControls(scene) -> {vector(), actionPressed(), pausePressed()}` digabung di `createControls`.

- [ ] **Step 1:** Joystick (lingkaran dasar + kenop, radius 60, kiri bawah), tombol A (kanan bawah), tombol jeda (kanan atas), `setScrollFactor(0)`, hanya di perangkat sentuh. Overlay "Putar HP-mu" saat tinggi > lebar.
- [ ] **Step 2:** Uji di browser bawaan dengan preset mobile (375x812, lalu 812x375): overlay muncul saat tegak, joystick menggerakkan Roro, A memicu dialog, tombol battle bisa diketuk, teks terbaca. Kembalikan viewport ke desktop.

### Task 10: Pelengkap (jika waktu cukup, urut prioritas)

- [ ] Stealth ringan Level 1 (2 prajurit patroli) dan Shift jalan pelan.
- [ ] Mekanik lilin di Level 3 memakai `coneRange`.
- [ ] Tugas bagi beras Level 2 (3 wakil desa, pilihan takaran memengaruhi Kecurigaan). Bila dipotong: satu dialog pilihan.
- [ ] Sprite SpriteCook menggantikan tekstur sementara dengan kunci yang sama (hanya jika plugin sudah aktif).
- [ ] Efek suara dan simpan level terakhir di localStorage.
- [ ] Setelah tiap item: `npm test`, `npm run build`, mainkan bagian terkait.
