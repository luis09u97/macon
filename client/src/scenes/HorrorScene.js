import Phaser from "phaser";

const PLAYER_SPEED = 170;
const WORLD_WIDTH = 1600;
const WORLD_HEIGHT = 1000;

export class HorrorScene extends Phaser.Scene {
  constructor() {
    super("HorrorScene");
    this.remotePlayers = new Map();
    this.syncedPlayers = [];
    this.currentPlayer = null;
    this.onMove = null;
    this.lastMoveSentAt = 0;
  }

  create() {
    this.createTextures();
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    this.add.tileSprite(0, 0, WORLD_WIDTH, WORLD_HEIGHT, "floor").setOrigin(0);
    this.add.tileSprite(0, 0, WORLD_WIDTH, WORLD_HEIGHT, "noise").setOrigin(0).setAlpha(0.08);

    this.createObstacles();
    this.fog = this.add.tileSprite(0, 0, WORLD_WIDTH, WORLD_HEIGHT, "fog").setOrigin(0).setAlpha(0.28);
    this.fog.setBlendMode(Phaser.BlendModes.ADD);

    this.player = this.physics.add.sprite(320, 280, "survivor");
    this.player.setCollideWorldBounds(true);
    this.player.body.setSize(18, 24);
    this.playerLight = this.add.circle(this.player.x, this.player.y, 130, 0xe8f7ff, 0.16);
    this.playerLight.setBlendMode(Phaser.BlendModes.ADD);

    this.keys = this.input.keyboard.addKeys("W,A,S,D,UP,DOWN,LEFT,RIGHT");
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
  }

  syncState({ players, currentPlayer, onMove }) {
    this.syncedPlayers = players || [];
    this.currentPlayer = currentPlayer;
    this.onMove = onMove;

    if (this.player && currentPlayer) {
      this.player.setTexture(currentPlayer.role === "monster" ? "monster" : "survivor");
      if (Number.isFinite(currentPlayer.x) && Number.isFinite(currentPlayer.y)) {
        const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, currentPlayer.x, currentPlayer.y);
        if (distance > 220) {
          this.player.setPosition(currentPlayer.x, currentPlayer.y);
        }
      }
    }
  }

  update(time) {
    if (!this.player) return;

    const direction = new Phaser.Math.Vector2(0, 0);
    if (this.keys.A.isDown || this.keys.LEFT.isDown) direction.x -= 1;
    if (this.keys.D.isDown || this.keys.RIGHT.isDown) direction.x += 1;
    if (this.keys.W.isDown || this.keys.UP.isDown) direction.y -= 1;
    if (this.keys.S.isDown || this.keys.DOWN.isDown) direction.y += 1;

    direction.normalize();
    const speed = this.currentPlayer?.role === "monster" ? PLAYER_SPEED * 1.14 : PLAYER_SPEED;
    this.player.setVelocity(direction.x * speed, direction.y * speed);
    this.playerLight.setPosition(this.player.x, this.player.y);
    this.fog.tilePositionX += 0.08;
    this.fog.tilePositionY += 0.04;

    if (time - this.lastMoveSentAt > 45 && this.onMove) {
      this.onMove({
        x: Math.round(this.player.x),
        y: Math.round(this.player.y)
      });
      this.lastMoveSentAt = time;
    }

    this.renderRemotePlayers();
  }

  renderRemotePlayers() {
    const activeIds = new Set();

    for (const player of this.syncedPlayers) {
      if (!player.id || player.id === this.currentPlayer?.id) continue;
      activeIds.add(player.id);

      let sprite = this.remotePlayers.get(player.id);
      if (!sprite) {
        sprite = this.add.container(player.x || 320, player.y || 280);
        const body = this.add.sprite(0, 0, player.role === "monster" ? "monster" : "survivor");
        const name = this.add.text(0, -28, player.nickname, {
          fontFamily: "monospace",
          fontSize: "11px",
          color: "#d9f8ff"
        }).setOrigin(0.5);
        sprite.add([body, name]);
        this.remotePlayers.set(player.id, sprite);
      }

      sprite.setPosition(player.x || sprite.x, player.y || sprite.y);
      sprite.getAt(0).setTexture(player.role === "monster" ? "monster" : "survivor");
    }

    for (const [id, sprite] of this.remotePlayers) {
      if (!activeIds.has(id)) {
        sprite.destroy(true);
        this.remotePlayers.delete(id);
      }
    }
  }

  createObstacles() {
    const graphics = this.add.graphics();
    graphics.fillStyle(0x10151a, 1);
    const rooms = [
      [120, 110, 320, 40],
      [560, 180, 420, 36],
      [1050, 120, 38, 420],
      [210, 520, 510, 44],
      [860, 680, 520, 42],
      [1320, 280, 44, 460]
    ];

    rooms.forEach(([x, y, width, height]) => {
      graphics.fillRect(x, y, width, height);
      graphics.lineStyle(2, 0x28333b, 1).strokeRect(x, y, width, height);
    });
  }

  createTextures() {
    if (this.textures.exists("survivor")) return;

    this.makePixelTexture("survivor", [
      "....cc....",
      "...cddc...",
      "...dffd...",
      "..44dd44..",
      ".4dddddd4.",
      "..d7777d..",
      "..7.77.7..",
      ".77....77."
    ], {
      c: "#8ef6ff",
      d: "#d8f7ff",
      f: "#172027",
      4: "#315a66",
      7: "#1c2f38"
    });

    this.makePixelTexture("monster", [
      "..rrrr..",
      ".r0000r.",
      "r0f00f0r",
      "r000000r",
      ".r9999r.",
      "..9rr9..",
      ".99..99.",
      "99....99"
    ], {
      r: "#7a0f1a",
      0: "#16090d",
      f: "#f5e7d2",
      9: "#3d0710"
    });

    this.makePatternTexture("floor", 64, 64, "#090d11", "#111920");
    this.makePatternTexture("noise", 96, 96, "#ffffff", "#000000");
    this.makeFogTexture();
  }

  makePixelTexture(key, rows, palette) {
    const pixelSize = 4;
    const width = rows[0].length * pixelSize;
    const height = rows.length * pixelSize;
    const canvas = this.textures.createCanvas(key, width, height);
    const ctx = canvas.getContext();
    rows.forEach((row, y) => {
      [...row].forEach((token, x) => {
        if (token === ".") return;
        ctx.fillStyle = palette[token];
        ctx.fillRect(x * pixelSize, y * pixelSize, pixelSize, pixelSize);
      });
    });
    canvas.refresh();
  }

  makePatternTexture(key, width, height, base, accent) {
    const canvas = this.textures.createCanvas(key, width, height);
    const ctx = canvas.getContext();
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = accent;
    for (let i = 0; i < 70; i += 1) {
      ctx.globalAlpha = key === "noise" ? Math.random() * 0.4 : 0.18;
      ctx.fillRect(Math.random() * width, Math.random() * height, 1 + Math.random() * 3, 1 + Math.random() * 3);
    }
    ctx.globalAlpha = 1;
    canvas.refresh();
  }

  makeFogTexture() {
    const canvas = this.textures.createCanvas("fog", 256, 256);
    const ctx = canvas.getContext();
    const gradient = ctx.createRadialGradient(128, 128, 20, 128, 128, 150);
    gradient.addColorStop(0, "rgba(142, 246, 255, 0.02)");
    gradient.addColorStop(0.5, "rgba(142, 246, 255, 0.18)");
    gradient.addColorStop(1, "rgba(20, 30, 36, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);
    canvas.refresh();
  }
}
