window.SiloGame = window.SiloGame || {};

window.SiloGame.Game = class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.ctx.imageSmoothingEnabled = false;

    const { Player, Phase1Level, GameUI, SoundManager, Storage } = window.SiloGame;

    this.storage = Storage;
    const savedState = this.storage ? this.storage.load() : { muted: false };

    this.level = new Phase1Level();
    this.player = new Player(68, 420);

    this.keys = {
      left: false,
      right: false,
      up: false,
      down: false
    };

    this.paused = false;
    this.pyrometerOpen = false;
    this.completed = false;
    this.lastTimestamp = 0;
    this.rafId = null;
    this.sound = new SoundManager(savedState.muted);

    this.ui = new GameUI({
      onTogglePause: () => this.togglePause(),
      onRestart: () => this.restart(),
      onClosePyrometer: () => this.closePyrometer(),
      onActivateFilament: (color) => this.activateFilament(color),
      onContinueAfterComplete: () => this.handleContinueAfterComplete()
    });

    this.bindKeyboard();
    this.ui.updateHUD(this.player, this.level);
  }

  start() {
    this.lastTimestamp = performance.now();
    const loop = (timestamp) => {
      const rawDt = (timestamp - this.lastTimestamp) / 1000;
      this.lastTimestamp = timestamp;
      const dt = Math.min(rawDt, 0.05);

      this.update(dt);
      this.render();

      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  bindKeyboard() {
    window.addEventListener("keydown", (e) => {
      const key = e.key.toLowerCase();

      if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
        e.preventDefault();
      }

      if (key === "r" && !e.repeat) {
        this.restart();
        return;
      }

      if (key === "escape" && !e.repeat) {
        if (this.pyrometerOpen) {
          this.closePyrometer();
        } else if (!this.completed) {
          this.togglePause();
        }
        return;
      }

      if (key === "e" && !e.repeat) {
        if (this.pyrometerOpen) {
          this.closePyrometer();
        } else if (!this.paused && !this.completed && this.level.nearPanel) {
          this.openPyrometer();
        }
        return;
      }

      if (this.pyrometerOpen && !e.repeat) {
        if (key === "1") this.activateFilament("red");
        if (key === "2") this.activateFilament("yellow");
        if (key === "3") this.activateFilament("blue");
        return;
      }

      if (key === "a" || key === "arrowleft") this.keys.left = true;
      if (key === "d" || key === "arrowright") this.keys.right = true;
      if (key === "w" || key === "arrowup") this.keys.up = true;
      if (key === "s" || key === "arrowdown") this.keys.down = true;
    });

    window.addEventListener("keyup", (e) => {
      const key = e.key.toLowerCase();
      if (key === "a" || key === "arrowleft") this.keys.left = false;
      if (key === "d" || key === "arrowright") this.keys.right = false;
      if (key === "w" || key === "arrowup") this.keys.up = false;
      if (key === "s" || key === "arrowdown") this.keys.down = false;
    });

    window.addEventListener("blur", () => {
      this.clearMovementKeys();
    });
  }

  clearMovementKeys() {
    this.keys.left = false;
    this.keys.right = false;
    this.keys.up = false;
    this.keys.down = false;
  }

  openPyrometer() {
    this.pyrometerOpen = true;
    this.clearMovementKeys();
    this.level.setObjectiveComplete("press_e");
    this.playTone(520, 0.08, "square");
    this.ui.syncPyrometerPanel(this.level);
    this.ui.showPyrometerModal(true);
    this.ui.updateHUD(this.player, this.level);
  }

  closePyrometer() {
    if (!this.pyrometerOpen) return;
    this.pyrometerOpen = false;
    this.ui.showPyrometerModal(false);
    this.playTone(390, 0.06, "triangle");
  }

  activateFilament(color) {
    const newlyLit = this.level.activateFilament(color);
    if (newlyLit) {
      if (this.level.systemActivated) {
        this.sound.playSequence([
          { freq: 523.25, duration: 0.1, delayMs: 0, type: "triangle" },
          { freq: 659.25, duration: 0.1, delayMs: 90, type: "triangle" },
          { freq: 783.99, duration: 0.18, delayMs: 180, type: "triangle" }
        ]);
      } else {
        this.playTone(620, 0.09, "sine");
      }
    }
    this.ui.syncPyrometerPanel(this.level);
    this.ui.updateHUD(this.player, this.level);
  }

  togglePause() {
    if (this.completed || this.pyrometerOpen) return;
    this.paused = !this.paused;
    this.clearMovementKeys();
    this.ui.showPauseModal(this.paused);
    this.playTone(this.paused ? 320 : 480, 0.06, "square");
  }

  restart() {
    this.sound.cancelScheduled();
    this.paused = false;
    this.pyrometerOpen = false;
    this.completed = false;
    this.clearMovementKeys();

    this.player.reset();
    this.level.reset();
    this.ui.hideAllModals();
    this.ui.forceObjectivesRefresh();
    this.ui.updateHUD(this.player, this.level);
    this.playTone(440, 0.07, "triangle");
  }

  handleContinueAfterComplete() {
    this.ui.showCompleteModal(false);
    this.ui.showUnlockedModal(true);
  }

  update(dt) {
    if (this.paused || this.completed) return;

    if (!this.pyrometerOpen) {
      this.player.update(dt, this.keys, this.level.world);
    }

    const { newlyCompletedObjective, triggerPhaseCompleteModal } =
      this.level.update(dt, this.player);

    if (newlyCompletedObjective) {
      this.playTone(587.33, 0.07, "sine");
    }

    if (triggerPhaseCompleteModal) {
      this.completed = true;
      this.clearMovementKeys();
      this.sound.playSequence([
        { freq: 523.25, duration: 0.1, delayMs: 0, type: "triangle" },
        { freq: 659.25, duration: 0.12, delayMs: 110, type: "triangle" },
        { freq: 1046.5, duration: 0.25, delayMs: 220, type: "triangle" }
      ]);
      this.ui.showCompleteModal(true);
    }

    this.ui.updateHUD(this.player, this.level);
  }

  render() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.level.render(this.ctx, this.player);
  }

  playTone(freq, duration, type = "sine") {
    this.sound.playTone(freq, duration, type);
  }
};
