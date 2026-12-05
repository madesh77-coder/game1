window.SiloGame = window.SiloGame || {};

window.SiloGame.Game = class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.ctx.imageSmoothingEnabled = false;
    this.level = new window.SiloGame.Phase1Level();
    this.player = { ...this.level.playerStart, width: 32, height: 52, moving: false };
    this.keys = { left: false, right: false, up: false, down: false };
    this.tutorialMessages = [
      "Welcome to the Silo-Chute Pyrometer Training Room!",
      "Your mission is to match the target filament color.",
      "Select the correct color using the control panel.",
      "Now activate the kiln and maintain a safe temperature.",
      "Protect the fragile core and complete your first mission!"
    ];
    this.tutorialIndex = 0;
    this.tutorialComplete = false;
    this.started = false;
    this.paused = false;
    this.controlOpen = false;
    this.completed = false;
    this.failed = false;
    this.phase2Unlocked = false;
    this.lastTimestamp = 0;
    this.ui = new window.SiloGame.GameUI({
      onRestart: () => this.restart(),
      onStartFromMenu: () => this.startFromMenu(),
      onTogglePause: () => this.togglePause(),
      onTutorialNext: () => this.advanceTutorial(),
      onCloseControl: () => this.closeControl(),
      onToggleKiln: () => this.toggleKiln(),
      onAdjustTemperature: (amount) => this.adjustTemperature(amount),
      onChooseColor: (color, confirm) => this.chooseColor(color, confirm),
      onUnlockNextPhase: () => { this.phase2Unlocked = true; },
      onMainMenu: () => this.mainMenu()
    });
    this.ui.updateTutorial(this.tutorialIndex, this.tutorialMessages[this.tutorialIndex]);
    this.ui.updateHUD(this.level, this.player, false);
    this.bindInput();
  }

  start() {
    this.lastTimestamp = performance.now();
    const frame = (timestamp) => {
      const dt = Math.min((timestamp - this.lastTimestamp) / 1000, 0.05);
      this.lastTimestamp = timestamp;
      this.update(dt);
      this.render();
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  bindInput() {
    window.addEventListener("keydown", (event) => {
      const key = event.key.toLowerCase();
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) event.preventDefault();
      if (event.repeat) return;

      if (key === "r") {
        this.restart();
        return;
      }
      if (key === "escape") {
        if (this.controlOpen) this.closeControl();
        else if (!this.completed && !this.failed && this.tutorialComplete) this.togglePause();
        return;
      }
      if (!this.tutorialComplete) {
        if (key === "enter" || key === " ") this.advanceTutorial();
        return;
      }
      if (this.paused || this.completed || this.failed) return;
      if (this.controlOpen) {
        if (key === "e") {
          this.closeControl();
          return;
        }
        if (key === "1" || key === "2" || key === "3") {
          this.level.selectColor(this.level.colors[Number(key) - 1]);
          this.refreshUI();
          return;
        }
        if (key === "arrowleft" || key === "a") this.moveColorSelection(-1);
        else if (key === "arrowright" || key === "d") this.moveColorSelection(1);
        else if (key === " ") this.chooseColor(this.level.selectedColor, true);
        else if (key === "arrowup" || key === "w") this.adjustTemperature(5);
        else if (key === "arrowdown" || key === "s") this.adjustTemperature(-5);
        return;
      }
      if (key === "e") {
        const canInteract = this.level.matches < 3
          ? this.level.nearPanel
          : this.level.nearPanel || this.level.nearKiln;
        if (canInteract) this.openControl();
        return;
      }

      if (key === "a" || key === "arrowleft") this.keys.left = true;
      if (key === "d" || key === "arrowright") this.keys.right = true;
      if (key === "w" || key === "arrowup") this.keys.up = true;
      if (key === "s" || key === "arrowdown") this.keys.down = true;
    });

    window.addEventListener("keyup", (event) => {
      const key = event.key.toLowerCase();
      if (key === "a" || key === "arrowleft") this.keys.left = false;
      if (key === "d" || key === "arrowright") this.keys.right = false;
      if (key === "w" || key === "arrowup") this.keys.up = false;
      if (key === "s" || key === "arrowdown") this.keys.down = false;
    });
    window.addEventListener("blur", () => this.clearKeys());
    this.canvas.addEventListener("click", (event) => {
      if (!this.tutorialComplete || this.paused || this.completed || this.failed) return;
      const bounds = this.canvas.getBoundingClientRect();
      const x = ((event.clientX - bounds.left) / bounds.width) * this.canvas.width;
      const y = ((event.clientY - bounds.top) / bounds.height) * this.canvas.height;
      if (Math.hypot(x - 680, y - 350) < 70) this.openControl();
      else if (Math.hypot(x - 506, y - 415) < 90 && this.level.matches === 3) this.openControl();
    });
  }

  advanceTutorial() {
    if (this.tutorialComplete) return;
    this.tutorialIndex += 1;
    if (this.tutorialIndex >= this.tutorialMessages.length) {
      this.tutorialComplete = true;
      this.started = true;
      this.ui.showTutorial(false);
    } else {
      this.ui.updateTutorial(this.tutorialIndex, this.tutorialMessages[this.tutorialIndex]);
    }
  }

  moveColorSelection(direction) {
    const current = this.level.colors.indexOf(this.level.selectedColor);
    const next = (current + direction + this.level.colors.length) % this.level.colors.length;
    this.level.selectColor(this.level.colors[next]);
    this.refreshUI();
  }

  chooseColor(color, confirm) {
    if (!this.controlOpen || this.paused || this.completed || this.failed) return;
    this.level.selectColor(color);
    if (confirm) {
      const result = this.level.confirmColor();
      if (result === "correct") this.playTone(680, 0.12, "sine");
      else if (result === "wrong") this.playTone(180, 0.18, "square");
      if (this.level.matches === 3) this.playTone(840, 0.2, "triangle");
    }
    this.refreshUI();
  }

  adjustTemperature(amount) {
    if (!this.controlOpen || this.paused || this.completed || this.failed) return;
    this.level.adjustTarget(amount);
    this.refreshUI();
  }

  toggleKiln() {
    if (!this.controlOpen || this.paused || this.completed || this.failed) return;
    this.level.toggleKiln();
    this.refreshUI();
  }

  openControl() {
    if (this.controlOpen || this.paused || !this.started || this.completed || this.failed) return;
    this.controlOpen = true;
    this.clearKeys();
    this.ui.showControl(true);
    this.refreshUI();
  }

  closeControl() {
    if (!this.controlOpen) return;
    this.controlOpen = false;
    this.ui.showControl(false);
    this.clearKeys();
  }

  togglePause() {
    if (!this.tutorialComplete || this.completed || this.failed) return;
    if (this.controlOpen) this.closeControl();
    this.paused = !this.paused;
    this.clearKeys();
    this.ui.showPause(this.paused);
    this.refreshUI();
  }

  restart() {
    this.level.reset();
    this.player = { ...this.level.playerStart, width: 32, height: 52, moving: false };
    this.tutorialIndex = 0;
    this.tutorialComplete = false;
    this.started = false;
    this.paused = false;
    this.controlOpen = false;
    this.completed = false;
    this.failed = false;
    this.clearKeys();
    this.ui.hideAll();
    this.ui.refreshObjectives();
    this.ui.updateTutorial(this.tutorialIndex, this.tutorialMessages[this.tutorialIndex]);
    this.ui.showTutorial(true);
    this.refreshUI();
  }

  mainMenu() {
    this.level.reset();
    this.player = { ...this.level.playerStart, width: 32, height: 52, moving: false };
    this.tutorialIndex = 0;
    this.tutorialComplete = false;
    this.started = false;
    this.paused = false;
    this.controlOpen = false;
    this.completed = false;
    this.failed = false;
    this.clearKeys();
    this.ui.hideAll();
    this.ui.refreshObjectives();
    this.refreshUI();
    this.ui.showMenu(true);
  }

  startFromMenu() {
    this.ui.showMenu(false);
    this.ui.updateTutorial(this.tutorialIndex, this.tutorialMessages[this.tutorialIndex]);
    this.ui.showTutorial(true);
  }

  clearKeys() {
    this.keys = { left: false, right: false, up: false, down: false };
    this.player.moving = false;
  }

  movePlayer(dt) {
    const horizontal = Number(this.keys.right) - Number(this.keys.left);
    const vertical = Number(this.keys.down) - Number(this.keys.up);
    const magnitude = Math.hypot(horizontal, vertical) || 1;
    const speed = 190;
    const next = {
      x: this.player.x + (horizontal / magnitude) * speed * dt,
      y: this.player.y + (vertical / magnitude) * speed * dt,
      width: this.player.width,
      height: this.player.height
    };
    next.x = Math.max(24, Math.min(904, next.x));
    next.y = Math.max(250, Math.min(402, next.y));
    const solidRects = [this.level.panelRect, this.level.kilnRect];
    if (solidRects.some((rect) => this.rectsOverlap(next, rect))) {
      if (horizontal) next.x = this.player.x;
      if (vertical) next.y = this.player.y;
    }
    this.player.moving = horizontal !== 0 || vertical !== 0;
    this.player.x = next.x;
    this.player.y = next.y;
  }

  rectsOverlap(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  }

  update(dt) {
    if (!this.started || this.paused || this.completed || this.failed) return;
    if (!this.controlOpen) this.movePlayer(dt);
    const result = this.level.update(dt, this.player, true);
    if (result.failed) {
      this.failed = true;
      this.controlOpen = false;
      this.ui.showControl(false);
      document.getElementById("failure-reason").textContent = this.level.timeRemaining <= 0
        ? "The training timer reached zero."
        : "Core stability reached zero after an unsafe temperature.";
      this.ui.showFailed(true);
    } else if (result.completed) {
      this.completed = true;
      this.controlOpen = false;
      this.ui.showControl(false);
      this.ui.showResults(this.level);
      this.ui.showComplete(true);
      this.playTone(523, 0.12, "triangle");
      setTimeout(() => this.playTone(784, 0.2, "triangle"), 120);
    }
    this.refreshUI();
  }

  refreshUI() {
    this.ui.updateHUD(this.level, this.player, this.started);
  }

  render() {
    this.level.render(this.ctx, this.player);
  }

  playTone(frequency, duration, type) {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      if (!this.audioContext) this.audioContext = new AudioContext();
      const oscillator = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();
      oscillator.type = type;
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.045, this.audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);
      oscillator.connect(gain);
      gain.connect(this.audioContext.destination);
      oscillator.start();
      oscillator.stop(this.audioContext.currentTime + duration);
    } catch (error) {
      console.warn("Audio feedback unavailable.", error);
    }
  }
};
