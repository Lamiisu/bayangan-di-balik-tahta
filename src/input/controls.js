import Phaser from 'phaser';

// Satu antarmuka input untuk keyboard dan layar sentuh.
// Scene cukup bertanya: ke mana bergerak, apakah tombol aksi baru ditekan.
export const createControls = (scene) => {
  const kb = scene.input.keyboard;
  const keys = kb.addKeys({
    up: Phaser.Input.Keyboard.KeyCodes.W,
    down: Phaser.Input.Keyboard.KeyCodes.S,
    left: Phaser.Input.Keyboard.KeyCodes.A,
    right: Phaser.Input.Keyboard.KeyCodes.D,
    up2: Phaser.Input.Keyboard.KeyCodes.UP,
    down2: Phaser.Input.Keyboard.KeyCodes.DOWN,
    left2: Phaser.Input.Keyboard.KeyCodes.LEFT,
    right2: Phaser.Input.Keyboard.KeyCodes.RIGHT,
    action: Phaser.Input.Keyboard.KeyCodes.E,
    action2: Phaser.Input.Keyboard.KeyCodes.SPACE,
    action3: Phaser.Input.Keyboard.KeyCodes.ENTER,
    pause: Phaser.Input.Keyboard.KeyCodes.ESC,
    slow: Phaser.Input.Keyboard.KeyCodes.SHIFT,
  });

  const touch = { x: 0, y: 0, action: false, pause: false };
  const just = Phaser.Input.Keyboard.JustDown;

  return {
    touch,
    vector() {
      let x = 0;
      let y = 0;
      if (keys.left.isDown || keys.left2.isDown) x -= 1;
      if (keys.right.isDown || keys.right2.isDown) x += 1;
      if (keys.up.isDown || keys.up2.isDown) y -= 1;
      if (keys.down.isDown || keys.down2.isDown) y += 1;
      if (x === 0 && y === 0) { x = touch.x; y = touch.y; }
      const len = Math.hypot(x, y);
      return len > 1 ? { x: x / len, y: y / len } : { x, y };
    },
    actionPressed() {
      const pressed = just(keys.action) || just(keys.action2) || just(keys.action3) || touch.action;
      touch.action = false;
      return pressed;
    },
    pausePressed() {
      const pressed = just(keys.pause) || touch.pause;
      touch.pause = false;
      return pressed;
    },
    slow: () => keys.slow.isDown,
    upPressed: () => just(keys.up) || just(keys.up2),
    downPressed: () => just(keys.down) || just(keys.down2),
    leftPressed: () => just(keys.left) || just(keys.left2),
    rightPressed: () => just(keys.right) || just(keys.right2),
  };
};
