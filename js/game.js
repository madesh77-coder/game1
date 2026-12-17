window.SiloGame = window.SiloGame || {};

window.SiloGame.Game = class Game {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.ctx.imageSmoothingEnabled = false;

    const { Player, Phase1Level, GameUI, SoundManager, Storage, ProgressionManager, AchievementManager } = window.SiloGame;

    this.storage = Storage;
    const savedState = this.storage ? this.storage.load() : { muted: false, volume: 0.6, graphicsQuality: "high", bestTimeSeconds: null };
    this.progression = new ProgressionManager(this.storage);
    this.achievements = new AchievementManager(this.storage);
    this.bestTimeSeconds = this.progression.bestTimeSeconds;
    this.graphicsQuality = savedState.graphicsQuality || "high";

    this.level = new Phase1Level();
    this.level.setGraphicsQuality(this.graphicsQuality);
    this.player = new Player(68, 420);

    this.keys = {
      left: false,
      right: false,
      up: false,
      down: false
    };
    this.touchKeys = {
      left: false,
      right: false,
      up: false,
      down: false
    };

    this.paused = true;
    this.menuOpen = true;
    this.instructionsOpen = false;
    this.creditsOpen = false;
    this.settingsOpen = false;
    this.achievementsOpen = false;
    this.levelsOpen = false;
    this.pyrometerOpen = false;
    this.completed = false;
    this.lastTimestamp = 0;
    this.rafId = null;
    this.stepSoundTimer = 0;
    this.climbSoundTimer = 0;
    this.needsPausedRender = true;
    this.returnToMenuAfterModal = true;
    this.sound = new SoundManager(savedState.muted, savedState.volume);

    this.ui = new GameUI({
      onPlayFromMenu: () => this.startFromMenu(),
      onOpenInstructions: () => this.openInstructions(),
      onOpenCredits: () => this.openCredits(),
      onBackToMenu: () => this.openMainMenu(),
      onReturnToMenu: () => this.returnToMenu(),
      onTogglePause: () => this.togglePause(),
      onOpenSettings: () => this.openSettings(),
      onCloseSettings: () => this.closeSettings(),
      onOpenAchievements: () => this.openAchievements(),
      onCloseAchievements: () => this.closeAchievements(),
      onOpenLevels: () => this.openLevels(),
      onCloseLevels: () => this.closeLevels(),
      onSelectPhase: (phaseId) => this.selectPhase(phaseId),
      onVolumeChange: (vol) => this.setVolume(vol),
      onQualityChange: (quality) => this.setGraphicsQuality(quality),
      onRestart: () => this.restart(),
      onToggleMute: () => this.toggleMute(),
      onClosePyrometer: () => this.closePyrometer(),
      onActivateFilament: (color) => this.activateFilament(color),
      onContinueAfterComplete: () => this.handleContinueAfterComplete(),
      onInteract: () => this.handleInteract(),
      onTouchKey: (key, pressed) => this.setTouchKey(key, pressed)
    });

    this.bindKeyboard();
    this.ui.syncSettings({
      muted: this.sound.muted,
      volume: this.sound.volume,
      graphicsQuality: this.graphicsQuality
    });
    this.ui.syncProgression(this.progression);
    this.ui.syncAchievements(this.achievements);
    this.ui.updateHUD(this.player, this.level);
  }

  start() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.lastTimestamp = performance.now();
    const loop = (timestamp) => {
      const rawDt = (timestamp - this.lastTimestamp) / 1000;
      this.lastTimestamp = timestamp;
      const dt = Math.min(rawDt, 0.05);

      this.update(dt);
      if (!this.paused || this.needsPausedRender) {
        this.render();
        this.needsPausedRender = false;
      }

      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  bindKeyboard() {
    window.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const key = e.key.toLowerCase();

      if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
        e.preventDefault();
      }

      if (key === "r" && !e.repeat) {
        this.restart();
        return;
      }

      if (key === "m" && !e.repeat) {
        this.toggleMute();
        return;
      }

      if (key === "escape" && !e.repeat) {
        if (this.instructionsOpen || this.creditsOpen) {
          this.openMainMenu();
        } else if (this.achievementsOpen) {
          this.closeAchievements();
        } else if (this.levelsOpen) {
          this.closeLevels();
        } else if (this.settingsOpen) {
          this.closeSettings();
        } else if (this.pyrometerOpen) {
          this.closePyrometer();
        } else if (!this.completed && !this.menuOpen) {
          this.togglePause();
        }
        return;
      }

      if (key === "e" && !e.repeat) {
        this.handleInteract();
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

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") {
        this.clearMovementKeys();
        if (!this.paused && !this.completed && !this.pyrometerOpen) {
          this.togglePause();
        }
      }
    });
  }

  /**
   * Updates movement key state from on-screen touch buttons.
   * @param {string} key
   * @param {boolean} pressed
   */
  setTouchKey(key, pressed) {
    if (key in this.touchKeys) {
      this.touchKeys[key] = Boolean(pressed);
    }
  }

  /**
   * Handles context-sensitive interaction ([E] key or touch Interact button).
   */
  handleInteract() {
    if (this.pyrometerOpen) {
      this.closePyrometer();
    } else if (!this.paused && !this.completed && this.level.nearPanel) {
      this.openPyrometer();
    } else if (!this.paused && !this.completed && this.level.nearExit && !this.level.systemActivated) {
      this.sound.playLocked();
    }
  }

  /**
   * Toggles sound mute state and persists preference.
   */
  toggleMute() {
    const muted = this.sound.toggleMute();
    this.ui.syncMuteState(muted);
    this.storage?.save({ muted });
    if (!muted) {
      this.playTone(520, 0.06, "sine");
    }
  }

  clearMovementKeys() {
    this.keys.left = false;
    this.keys.right = false;
    this.keys.up = false;
    this.keys.down = false;
    this.touchKeys.left = false;
    this.touchKeys.right = false;
    this.touchKeys.up = false;
    this.touchKeys.down = false;
  }

  /**
   * Merges keyboard and touch inputs without conflicting releases.
   * @returns {{ left: boolean, right: boolean, up: boolean, down: boolean }}
   */
  getEffectiveInput() {
    return {
      left: this.keys.left || this.touchKeys.left,
      right: this.keys.right || this.touchKeys.right,
      up: this.keys.up || this.touchKeys.up,
      down: this.keys.down || this.touchKeys.down
    };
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
        this.sound.playSystemOnline();
      } else {
        this.sound.playFilament(color);
      }
    }
    this.ui.syncPyrometerPanel(this.level);
    this.ui.updateHUD(this.player, this.level);
  }

  openMainMenu() {
    this.menuOpen = true;
    this.instructionsOpen = false;
    this.creditsOpen = false;
    this.settingsOpen = false;
    this.achievementsOpen = false;
    this.levelsOpen = false;
    this.paused = true;
    this.returnToMenuAfterModal = true;
    this.clearMovementKeys();
    this.ui.hideAllModals();
    this.ui.showMainMenuModal(true);
    this.sound.playClick();
  }

  /**
   * Resets current phase state cleanly and returns to the Main Menu.
   */
  returnToMenu() {
    this.sound.cancelScheduled();
    this.completed = false;
    this.pyrometerOpen = false;
    this.player.reset();
    this.level.reset();
    this.level.setGraphicsQuality(this.graphicsQuality);
    this.needsPausedRender = true;
    this.ui.forceObjectivesRefresh();
    this.ui.updateHUD(this.player, this.level);
    this.openMainMenu();
  }

  startFromMenu() {
    this.menuOpen = false;
    this.instructionsOpen = false;
    this.creditsOpen = false;
    this.returnToMenuAfterModal = false;
    this.paused = false;
    this.lastTimestamp = performance.now();
    this.ui.hideAllModals();
    this.playTone(540, 0.08, "triangle");
  }

  openInstructions() {
    this.menuOpen = false;
    this.instructionsOpen = true;
    this.paused = true;
    this.ui.hideAllModals();
    this.ui.showInstructionsModal(true);
    this.playTone(460, 0.06, "sine");
  }

  openCredits() {
    this.menuOpen = false;
    this.creditsOpen = true;
    this.paused = true;
    this.ui.hideAllModals();
    this.ui.showCreditsModal(true);
    this.playTone(460, 0.06, "sine");
  }

  openAchievements() {
    if (this.pyrometerOpen) return;
    this.returnToMenuAfterModal = this.menuOpen;
    this.menuOpen = false;
    this.achievementsOpen = true;
    this.paused = true;
    this.clearMovementKeys();
    this.ui.hideAllModals();
    this.ui.syncAchievements(this.achievements);
    this.ui.showAchievementsModal(true);
    this.sound.playClick();
  }

  closeAchievements() {
    if (!this.achievementsOpen) return;
    this.achievementsOpen = false;
    this.ui.showAchievementsModal(false);
    if (this.returnToMenuAfterModal) {
      this.openMainMenu();
      return;
    }
    this.paused = false;
    this.lastTimestamp = performance.now();
    this.sound.playClick();
  }

  openLevels() {
    if (this.pyrometerOpen) return;
    this.returnToMenuAfterModal = this.menuOpen;
    this.menuOpen = false;
    this.levelsOpen = true;
    this.paused = true;
    this.clearMovementKeys();
    this.ui.hideAllModals();
    this.ui.syncProgression(this.progression);
    this.ui.showLevelsModal(true);
    this.sound.playClick();
  }

  closeLevels() {
    if (!this.levelsOpen) return;
    this.levelsOpen = false;
    this.ui.showLevelsModal(false);
    if (this.returnToMenuAfterModal) {
      this.openMainMenu();
      return;
    }
    this.paused = false;
    this.lastTimestamp = performance.now();
    this.sound.playClick();
  }

  selectPhase(phaseId) {
    if (phaseId === 1) {
      this.closeLevels();
      this.restart();
    }
  }

  openSettings() {
    if (this.pyrometerOpen) return;
    this.returnToMenuAfterModal = this.menuOpen;
    this.menuOpen = false;
    this.settingsOpen = true;
    this.paused = true;
    this.clearMovementKeys();
    this.ui.hideAllModals();
    this.ui.syncSettings({
      muted: this.sound.muted,
      volume: this.sound.volume,
      graphicsQuality: this.graphicsQuality
    });
    this.ui.showSettingsModal(true);
    this.playTone(460, 0.06, "sine");
  }

  closeSettings() {
    if (!this.settingsOpen) return;
    this.settingsOpen = false;
    this.ui.showSettingsModal(false);
    if (this.returnToMenuAfterModal) {
      this.openMainMenu();
      return;
    }
    this.paused = false;
    this.lastTimestamp = performance.now();
    this.playTone(390, 0.06, "triangle");
  }

  setVolume(volume) {
    this.sound.setVolume(volume);
    this.storage?.save({ volume: this.sound.volume });
  }

  setGraphicsQuality(quality) {
    if (["high", "medium", "low"].includes(quality)) {
      this.graphicsQuality = quality;
      this.level.setGraphicsQuality(quality);
      this.storage?.save({ graphicsQuality: quality });
    }
  }

  togglePause() {
    if (this.completed || this.settingsOpen || this.levelsOpen || this.achievementsOpen || this.menuOpen || this.instructionsOpen || this.creditsOpen) return;
    if (this.pyrometerOpen) {
      this.closePyrometer();
      return;
    }
    this.paused = !this.paused;
    this.clearMovementKeys();
    if (this.paused) {
      this.needsPausedRender = true;
    } else {
      this.lastTimestamp = performance.now();
    }
    this.ui.showPauseModal(this.paused);
    this.playTone(this.paused ? 320 : 480, 0.06, "square");
  }

  restart() {
    this.sound.cancelScheduled();
    this.paused = false;
    this.menuOpen = false;
    this.instructionsOpen = false;
    this.creditsOpen = false;
    this.returnToMenuAfterModal = false;
    this.settingsOpen = false;
    this.achievementsOpen = false;
    this.levelsOpen = false;
    this.pyrometerOpen = false;
    this.completed = false;
    this.needsPausedRender = true;
    this.clearMovementKeys();

    this.player.reset();
    this.level.reset();
    this.level.setGraphicsQuality(this.graphicsQuality);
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
      this.player.update(dt, this.getEffectiveInput(), this.level.world);
      if (this.player.isMoving && this.player.onGround) {
        this.stepSoundTimer += dt;
        if (this.stepSoundTimer >= 0.28) {
          this.stepSoundTimer = 0;
          this.sound.playStep();
        }
      } else {
        this.stepSoundTimer = 0.22;
      }

      if (this.player.isClimbing) {
        this.climbSoundTimer += dt;
        if (this.climbSoundTimer >= 0.24) {
          this.climbSoundTimer = 0;
          this.sound.playClimb();
        }
      } else {
        this.climbSoundTimer = 0.18;
      }
    }

    const { newlyCompletedObjective, triggerPhaseCompleteModal } =
      this.level.update(dt, this.player);

    if (newlyCompletedObjective) {
      this.sound.playObjective();
    }

    if (triggerPhaseCompleteModal) {
      this.completed = true;
      this.clearMovementKeys();

      const clearTimeSeconds = Math.round(this.level.elapsedTime);
      const result = this.progression.recordCompletion(1, clearTimeSeconds);
      this.bestTimeSeconds = result.bestTimeSeconds;
      this.ui.syncProgression(this.progression);

      this.sound.playComplete();
      this.ui.showCompleteModal(true, {
        clearTimeSeconds,
        bestTimeSeconds: this.bestTimeSeconds
      });
    }

    const unlockedNow = this.achievements.evaluate(this.level);
    if (unlockedNow.length > 0) {
      this.ui.syncAchievements(this.achievements);
      this.ui.showAchievementToast(unlockedNow[0].title);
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
