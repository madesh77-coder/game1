window.SiloGame = window.SiloGame || {};

window.SiloGame.Game = class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.ctx.imageSmoothingEnabled = false;
    this.level = new window.SiloGame.Phase1Level();
    this.currentPhase = 1;
    this.currentLevel = 1;
    this.phaseScore = 0;
    this.totalScore = 0;
    this.totalMatches = 0;
    this.phaseRecords = {};
    this.unlockedPhase = 1;
    this.completedPhases = [];
    this.finalCompleted = false;
    this.finalCompletionTime = 0;
    this.campaign = null;
    this.loadProgress();
    this.levelUnlocked = this.unlockedPhase;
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
    this.phaseCompleted = false;
    this.gameOver = false;
    this.gamePaused = false;
    this.phase2Unlocked = false;
    this.lastTimestamp = 0;
    this.ui = new window.SiloGame.GameUI({
      onRestart: () => this.restart(),
      onSelectPhase: (phase) => this.selectPhase(phase),
      onShowLevels: () => {
        this.ui.showComplete(false);
        this.ui.finalModal.classList.add("hidden");
        this.ui.showLevels(true, this.unlockedPhase, this.currentPhase);
      },
      onAdjustChute: (value) => this.adjustChute(value),
      onSetChuteSupply: (value) => this.setChuteSupply(value),
      onConfirmSupplyBalance: () => this.confirmSupplyBalance(),
      onAdjustPressure: (amount) => this.adjustPressure(amount),
      onSelectEmergencyChannel: (index) => this.selectEmergencyChannel(index),
      onConfirmEmergencyResponse: () => this.confirmEmergencyResponse(),
      onAdjustConveyor: (value) => this.adjustConveyor(value),
      onToggleConveyor: () => this.toggleConveyor(),
      onSyncConveyor: () => this.synchronizeConveyor(),
      onSetHopperDestination: (value) => this.setHopperDestination(value),
      onSelectRecoveryChannel: (index) => this.selectRecoveryChannel(index),
      onApplyRecovery: (action) => this.applyRecovery(action),
      onToggleSilo: (index) => this.toggleSilo(index),
      onClearBlockage: (index) => this.clearBlockage(index),
      onSelectZone: (index) => this.selectZone(index),
      onToggleZone: (index) => this.toggleZone(index),
      onPlayAgain: () => this.playAgain(),
      onStartFromMenu: () => this.startFromMenu(),
      onTogglePause: () => this.togglePause(),
      onTutorialNext: () => this.advanceTutorial(),
      onCloseControl: () => this.closeControl(),
      onToggleKiln: () => this.toggleKiln(),
      onAdjustTemperature: (amount) => this.adjustTemperature(amount),
      onChooseColor: (color, confirm) => this.chooseColor(color, confirm),
      onUnlockNextPhase: () => this.unlockNextPhase(),
      onMainMenu: () => this.mainMenu()
    });
    this.ui.updateTutorial(this.tutorialIndex, this.tutorialMessages[this.tutorialIndex]);
    this.ui.updateHUD(this.level, this.player, false);
    this.bindInput();
  }

  loadProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem("silo-pyrometer-campaign") || "{}");
      this.unlockedPhase = Math.max(1, Math.min(20, Number(saved.unlockedPhase) || 1));
      this.levelUnlocked = this.unlockedPhase;
      this.phaseRecords = saved.phaseRecords && typeof saved.phaseRecords === "object" ? saved.phaseRecords : {};
      this.totalScore = Object.values(this.phaseRecords).reduce((sum, record) => sum + (Number(record.score) || 0), 0);
      this.totalMatches = Object.values(this.phaseRecords).reduce((sum, record) => sum + (Number(record.matches) || 0), 0);
      this.totalStars = Object.values(this.phaseRecords).reduce((sum, record) => sum + (Number(record.stars) || 0), 0);
      this.completedPhases = Array.isArray(saved.completedPhases) ? saved.completedPhases.filter((phase) => Number.isInteger(phase) && phase >= 1 && phase <= 20) : [];
      this.finalCompleted = saved.finalCompleted === true;
      this.finalCompletionTime = Number(saved.finalCompletionTime) || 0;
    } catch (error) {
      console.warn("Campaign progress could not be loaded; starting with a fresh campaign.", error);
    }
  }

  saveProgress() {
    try {
      localStorage.setItem("silo-pyrometer-campaign", JSON.stringify({
        unlockedPhase: this.unlockedPhase,
        phaseRecords: this.phaseRecords,
        completedPhases: this.completedPhases,
        finalCompleted: this.finalCompleted,
        finalCompletionTime: this.finalCompletionTime
      }));
    } catch (error) {
      console.warn("Campaign progress could not be saved.", error);
    }
  }

  selectPhase(phaseNumber) {
    if (!Number.isInteger(phaseNumber) || phaseNumber < 1 || phaseNumber > this.unlockedPhase) return;
    this.currentPhase = phaseNumber;
    this.currentLevel = window.SiloGame.PHASE_CONFIGS[phaseNumber].level;
    this.campaign = phaseNumber === 1 ? null : new window.SiloGame.CampaignPhase(phaseNumber);
    this.level = this.campaign || new window.SiloGame.Phase1Level();
    this.player = { ...this.level.playerStart, width: 32, height: 52, moving: false };
    const phaseBriefs = {
      12: ["PHASE 12: Adjust the kiln zones, start the belt, and synchronize at each marked speed."],
      13: ["PHASE 13: Watch both moving hoppers, choose the indicated bay, and match each filament."],
      14: ["PHASE 14: Identify each virtual channel alert, then apply its matching recovery."],
      15: ["PHASE 15: Balance Chutes A and B to each changing target. Watch for supply fluctuations."],
      16: [
        "PHASE 16 // TASK 1: Match three target filament colors.",
        "TASK 2: Bring all three kiln zones into their safe bands and hold them there.",
        "TASK 3: Route two moving hoppers to their indicated bays.",
        "TASK 4: Balance both output chutes and protect the core."
      ],
      17: [
        "PHASE 17 // STAGE 1: Complete six filament matches in increasingly long sequences.",
        "STAGE 2: Control all three kiln zones and hold them safe together for 10 seconds.",
        "STAGE 3: Balance both output chutes and keep core stability above 50%."
      ],
      18: [
        "PHASE 18 // STAGE 1: Bring all three kiln zones into their safe bands and hold them for 10 seconds.",
        "STAGE 2: Match five filament colors while monitoring the fictional pressure stability indicator.",
        "STAGE 3: Keep core stability above 50% and pressure in the green zone."
      ],
      19: [
        "PHASE 19 // Identify each highlighted virtual chute warning before its response timer expires.",
        "Adjust supply to the displayed target and confirm the fictional recovery. Wrong selections count toward the mistake limit.",
        "Keep all three kiln zones safe and core stability above 50% while resolving five events."
      ],
      20: [
        "PHASE 20 // STAGE 1: Complete the six-color master sequence.",
        "STAGE 2: Hold all three kiln zones in their safe bands for 10 seconds and protect core stability.",
        "STAGE 3: Complete three hopper routes, two conveyor syncs, three output balances, and clear both virtual blockages.",
        "FINAL STAGE: Keep pressure and all indicators stable together for the final hold."
      ]
    };
    this.tutorialMessages = phaseNumber === 1
      ? [
          "Welcome to the Silo-Chute Pyrometer Training Room!",
          "Your mission is to match the target filament color.",
          "Select the correct color using the control panel.",
          "Now activate the kiln and maintain a safe temperature.",
          "Protect the fragile core and complete your first mission!"
        ]
      : phaseBriefs[phaseNumber] || [`LEVEL ${this.currentLevel} // PHASE ${phaseNumber}: ${window.SiloGame.PHASE_CONFIGS[phaseNumber].title}. ${window.SiloGame.PHASE_CONFIGS[phaseNumber].difficulty} training. Use the control panel to complete every listed objective.`];
    this.tutorialIndex = 0;
    this.tutorialComplete = false;
    this.started = false;
    this.paused = false;
    this.controlOpen = false;
    this.completed = false;
    this.failed = false;
    this.phaseCompleted = false;
    this.gameOver = false;
    this.gamePaused = false;
    this.phaseScore = 0;
    this.clearKeys();
    this.ui.hideAll();
    this.ui.refreshObjectives();
    this.ui.updateTutorial(0, this.tutorialMessages[0], this.tutorialMessages.length);
    this.ui.showTutorial(true);
    this.refreshUI();
  }

  unlockNextPhase() {
    if (!this.completed) return;
    if (this.currentPhase === 20) {
      this.ui.showComplete(false);
      this.ui.showFinal(this.totalScore, this.totalMatches, this.campaign.coreStability,
        this.finalCompletionTime, this.totalStars);
      return;
    }
    if (this.currentPhase >= 11 && this.currentPhase <= 19) {
      this.ui.showComplete(false);
      this.selectPhase(this.currentPhase + 1);
      return;
    }
    this.ui.showComplete(false);
    this.ui.showLevels(true, this.unlockedPhase, this.currentPhase + 1);
  }

  playAgain() {
    this.totalScore = 0;
    this.totalMatches = 0;
    this.totalStars = 0;
    this.phaseRecords = {};
    this.completedPhases = [];
    this.finalCompleted = false;
    this.finalCompletionTime = 0;
    this.unlockedPhase = 1;
    this.levelUnlocked = 1;
    this.saveProgress();
    this.selectPhase(1);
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
      const chuteSlider = event.target instanceof HTMLInputElement && event.target.dataset.action === "chute-slider";
      const conveyorEnter = this.controlOpen && key === "enter" && [12, 20].includes(this.currentPhase);
      if (!chuteSlider && (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key) || conveyorEnter)) {
        event.preventDefault();
      }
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
        if (chuteSlider) return;
        if (this.currentPhase === 11) {
          if (key === "q") this.adjustTemperature(-5);
          else if (key === "e") this.adjustTemperature(5);
          else if (key === "arrowup" || key === "w") this.moveZoneSelection(-1);
          else if (key === "arrowdown" || key === "s") this.moveZoneSelection(1);
          else if (key === "arrowleft" || key === "a") this.moveColorSelection(-1);
          else if (key === "arrowright" || key === "d") this.moveColorSelection(1);
          else if (key === " ") this.chooseColor(this.level.selectedColor, true);
          else if (["1", "2", "3", "4", "5"].includes(key)) {
            this.level.selectColor(this.level.colors[Number(key) - 1]);
            this.refreshUI();
          }
          return;
        }
        if (this.currentPhase === 12) {
          if (key === "arrowup" || key === "w") this.moveZoneSelection(-1);
          else if (key === "arrowdown" || key === "s") this.moveZoneSelection(1);
          else if (key === "q") this.adjustTemperature(-5);
          else if (key === "arrowleft" || key === "a") this.adjustConveyor("0:-5");
          else if (key === "arrowright" || key === "d") this.adjustConveyor("0:5");
          else if (key === " ") this.synchronizeConveyor();
          else if (key === "enter") this.toggleConveyor();
          return;
        }
        if (this.currentPhase === 14) {
          if (key === "1" || key === "2") this.selectRecoveryChannel(Number(key) - 1);
          else if (key === "3" || key === "4" || key === "5") {
            this.applyRecovery(["reset", "balance", "clear"][Number(key) - 3]);
          }
          return;
        }
        if (this.currentPhase === 18) {
          if (key === "q") this.adjustTemperature(-5);
          else if (key === "e") this.adjustTemperature(5);
          else if (key === "[") this.adjustPressure(-5);
          else if (key === "]") this.adjustPressure(5);
          else if (key === "arrowup" || key === "w") this.moveZoneSelection(-1);
          else if (key === "arrowdown" || key === "s") this.moveZoneSelection(1);
          else if (key === "arrowleft" || key === "a") this.moveColorSelection(-1);
          else if (key === "arrowright" || key === "d") this.moveColorSelection(1);
          else if (key === " ") this.chooseColor(this.level.selectedColor, true);
          else if (["1", "2", "3", "4", "5"].includes(key)) {
            this.level.selectColor(this.level.colors[Number(key) - 1]);
            this.refreshUI();
          }
          return;
        }
        if (this.currentPhase === 19) {
          if (key === "q") this.adjustTemperature(-5);
          else if (key === "e") this.adjustTemperature(5);
          else if (key === "arrowup" || key === "w") this.moveZoneSelection(-1);
          else if (key === "arrowdown" || key === "s") this.moveZoneSelection(1);
          else if (key === "arrowleft" || key === "a") this.adjustChute("left:-5");
          else if (key === "arrowright" || key === "d") this.adjustChute("left:5");
          else if (key === " ") this.confirmEmergencyResponse();
          else if (key === "1" || key === "2") this.selectEmergencyChannel(Number(key) - 1);
          return;
        }
        if (this.currentPhase === 20) {
          const routeAvailable = this.campaign.temperatureTaskComplete &&
            this.campaign.hopperTaskIndex < this.campaign.config.hopperTaskCount;
          const outputUnlocked = this.campaign.hopperTaskIndex >= this.campaign.config.hopperTaskCount &&
            this.campaign.syncTaskIndex >= this.campaign.config.conveyorTaskCount;
          if (key === "q") this.adjustTemperature(-5);
          else if (key === "e") this.adjustTemperature(5);
          else if (key === "[") this.adjustPressure(-5);
          else if (key === "]") this.adjustPressure(5);
          else if (key === "arrowup" || key === "w") this.moveZoneSelection(-1);
          else if (key === "arrowdown" || key === "s") this.moveZoneSelection(1);
          else if (outputUnlocked && (key === "arrowleft" || key === "a")) this.adjustChute("left:-5");
          else if (outputUnlocked && (key === "arrowright" || key === "d")) this.adjustChute("left:5");
          else if (key === "arrowleft" || key === "a") this.moveColorSelection(-1);
          else if (key === "arrowright" || key === "d") this.moveColorSelection(1);
          else if (key === "enter") this.toggleConveyor();
          else if (key === " ") {
            if (this.campaign.matches < this.campaign.config.matches) this.chooseColor(this.level.selectedColor, true);
            else if (this.campaign.syncTaskIndex < this.campaign.config.conveyorTaskCount && !routeAvailable) this.synchronizeConveyor();
            else if (outputUnlocked) this.confirmSupplyBalance();
          } else if (["1", "2"].includes(key) && routeAvailable) {
            const route = this.campaign.hopperRoutePlan[this.campaign.hopperTaskIndex];
            if (route) this.setHopperDestination(`${Number(key) - 1}:${route.destination}`);
          } else if (["1", "2", "3", "4", "5"].includes(key)) {
            this.level.selectColor(this.level.colors[Number(key) - 1]);
            this.refreshUI();
          }
          return;
        }
        if (this.currentPhase === 16 && this.campaign.temperatureTaskComplete && (key === "1" || key === "2")) {
          const route = this.campaign.hopperRoutePlan[this.campaign.hopperTaskIndex];
          if (route) this.setHopperDestination(`${Number(key) - 1}:${route.destination}`);
          return;
        }
        if (this.currentPhase === 15) {
          if (key === "e") this.closeControl();
          else if (key === "arrowleft" || key === "a") this.adjustChute("left:-5");
          else if (key === "arrowright" || key === "d") this.adjustChute("left:5");
          else if (key === " ") this.confirmSupplyBalance();
          return;
        }
        if ([16, 17].includes(this.currentPhase)) {
          const outputUnlocked = this.currentPhase === 16
            ? this.campaign.hopperTaskIndex >= this.campaign.config.hopperTaskCount
            : this.campaign.temperatureTaskComplete;
          if (outputUnlocked && ["arrowleft", "a", "arrowright", "d"].includes(key)) {
            this.adjustChute(["arrowleft", "a"].includes(key) ? "left:-5" : "left:5");
          } else if (key === "q") this.adjustTemperature(-5);
          else if (key === "e") this.adjustTemperature(5);
          else if (key === "arrowup" || key === "w") this.moveZoneSelection(-1);
          else if (key === "arrowdown" || key === "s") this.moveZoneSelection(1);
          else if (key === "arrowleft" || key === "a") this.moveColorSelection(-1);
          else if (key === "arrowright" || key === "d") this.moveColorSelection(1);
          else if (key === " ") this.chooseColor(this.level.selectedColor, true);
          else if (["1", "2", "3", "4", "5"].includes(key)) {
            this.level.selectColor(this.level.colors[Number(key) - 1]);
            this.refreshUI();
          }
          return;
        }
        if (key === "e") {
          this.closeControl();
          return;
        }
        if (this.campaign && this.campaign.config.engine === "distribution" &&
          ["arrowleft", "a", "arrowright", "d"].includes(key)) {
          this.adjustChute(["arrowleft", "a"].includes(key) ? "left:-5" : "left:5");
          return;
        }
        if (key === "1" || key === "2" || key === "3" || key === "4" || key === "5") {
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
      else if (Math.hypot(x - 506, y - 415) < 90 &&
        (this.campaign || this.level.matches === 3)) this.openControl();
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
      this.ui.updateTutorial(this.tutorialIndex, this.tutorialMessages[this.tutorialIndex], this.tutorialMessages.length);
    }
  }

  moveColorSelection(direction) {
    const current = this.level.colors.indexOf(this.level.selectedColor);
    const next = (current + direction + this.level.colors.length) % this.level.colors.length;
    this.level.selectColor(this.level.colors[next]);
    this.refreshUI();
  }

  moveZoneSelection(direction) {
    if (!this.campaign || ![11, 12, 16, 17, 18, 19, 20].includes(this.currentPhase)) return;
    const count = this.campaign.kilnZones.length;
    this.selectZone((this.campaign.activeZone + direction + count) % count);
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
    if (this.currentPhase === 16 && this.campaign.matches < this.campaign.config.matches) return;
    if (this.currentPhase === 17 && this.campaign.masterMatchCount < this.campaign.config.matches) return;
    if (this.currentPhase === 20 && this.campaign.sequenceCount < this.campaign.config.sequenceCount) return;
    this.level.adjustTarget(amount);
    this.refreshUI();
  }

  toggleKiln() {
    if (!this.controlOpen || this.paused || this.completed || this.failed) return;
    if (this.currentPhase === 16 && this.campaign.matches < this.campaign.config.matches) return;
    if (this.currentPhase === 17 && this.campaign.masterMatchCount < this.campaign.config.matches) return;
    if (this.currentPhase === 20 && this.campaign.sequenceCount < this.campaign.config.sequenceCount) return;
    this.level.toggleKiln();
    this.refreshUI();
  }

  openControl() {
    if (this.controlOpen || this.paused || !this.started || this.completed || this.failed) return;
    this.controlOpen = true;
    if (this.currentPhase === 11 && this.campaign.feedback === "Open the control panel to begin this phase.") {
      this.campaign.feedback = "Match five colors, set all three safe bands, then activate the kiln.";
    }
    if ([12, 13, 14].includes(this.currentPhase) && this.campaign.feedback === "Open the control panel to begin this phase.") {
      this.campaign.feedback = this.currentPhase === 12
        ? "Stabilize all kiln zones, start the conveyor, then match each speed marker."
        : this.currentPhase === 13
          ? "Route the indicated hopper and match each target filament. Keep flow green."
          : this.campaign.recoveryFeedback;
    }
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
    this.gamePaused = this.paused;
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
    this.phaseCompleted = false;
    this.gameOver = false;
    this.gamePaused = false;
    this.clearKeys();
    this.ui.hideAll();
    this.ui.refreshObjectives();
    this.ui.updateTutorial(this.tutorialIndex, this.tutorialMessages[this.tutorialIndex], this.tutorialMessages.length);
    this.ui.showTutorial(true);
    this.refreshUI();
  }

  mainMenu() {
    this.selectPhase(1);
    this.ui.showTutorial(false);
    this.ui.showMenu(true);
  }

  startFromMenu() {
    this.ui.showMenu(false);
    this.selectPhase(1);
    this.ui.showTutorial(true);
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
    const solidRects = [this.level.panelRect, this.level.kilnRect, ...(this.campaign ? this.campaign.hopperPositions : [])];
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
    const result = this.campaign
      ? this.campaign.update(dt, this.player)
      : this.level.update(dt, this.player, true);
    if (result.failed) {
      this.failed = true;
      this.gameOver = true;
      this.controlOpen = false;
      this.ui.showControl(false);
      document.getElementById("failure-reason").textContent = this.level.timeRemaining <= 0
        ? "The training timer reached zero."
        : this.campaign && this.campaign.config.engine === "rapid" && this.campaign.attempts <= 0
          ? "All rapid pyrometer attempts were used."
        : this.campaign && this.campaign.collisionCount > (this.campaign.config.collisionLimit || Infinity)
          ? "Too many auger collisions. Return to the safe operating zone."
          : this.campaign && ["hoppers", "blockage"].includes(this.campaign.config.engine) &&
            this.campaign.blockageMeter >= this.campaign.config.blockageLimit
            ? "The virtual blockage meter reached 100%. Restart and restore flow more carefully."
          : this.campaign && this.campaign.config.engine === "supplyTasks" &&
            this.campaign.chuteOverload.some((meter) => meter >= this.campaign.config.blockageLimit)
            ? "An output chute overload meter reached 100%. Restart and rebalance the supply."
          : this.campaign && ["combinedControl", "master"].includes(this.campaign.config.engine) &&
            this.campaign.overloadMeter >= this.campaign.config.blockageLimit
            ? "The critical output overload meter reached 100%. Restart and stabilize both channels."
          : this.campaign && this.campaign.config.engine === "emergency" &&
            this.campaign.emergencyMistakes >= this.campaign.config.mistakeLimit
            ? "The virtual emergency mistake limit was reached. Restart and check each warning before confirming recovery."
          : this.campaign && ["emergency", "ultimate"].includes(this.campaign.config.engine) &&
            this.campaign.overloadMeter >= this.campaign.config.blockageLimit
            ? "A critical virtual output overload reached 100%. Restart and stabilize both channels."
          : this.campaign && ["pressure", "ultimate"].includes(this.campaign.config.engine) &&
            (this.campaign.pressureStability <= 0 || this.campaign.pressureStability >= this.campaign.config.pressureFailureLimit)
            ? "The fictional pressure stability meter reached a critical limit."
          : "Core stability reached zero after an unsafe temperature.";
      this.ui.showFailed(true);
    } else if (result.completed) {
      this.completed = true;
      this.phaseCompleted = true;
      this.controlOpen = false;
      this.ui.showControl(false);
      this.phaseScore = this.level.score;
      const stars = this.calculateStars(this.level, this.campaign);
      this.phaseRecords[this.currentPhase] = {
        score: this.phaseScore,
        matches: this.campaign ? this.campaign.correctInputs : this.level.matches,
        stars,
        completionTime: this.level.elapsedTime
      };
      this.totalScore = Object.values(this.phaseRecords).reduce((sum, record) => sum + (Number(record.score) || 0), 0);
      this.totalMatches = Object.values(this.phaseRecords).reduce((sum, record) => sum + (Number(record.matches) || 0), 0);
      this.totalStars = Object.values(this.phaseRecords).reduce((sum, record) => sum + (Number(record.stars) || 0), 0);
      const totalTime = Object.values(this.phaseRecords).reduce((sum, record) => sum + (Number(record.completionTime) || 0), 0);
      if (!this.completedPhases.includes(this.currentPhase)) this.completedPhases.push(this.currentPhase);
      this.unlockedPhase = Math.max(this.unlockedPhase, Math.min(20, this.currentPhase + 1));
      this.levelUnlocked = this.unlockedPhase;
      if (this.currentPhase === 20) {
        this.finalCompleted = true;
        this.finalCompletionTime = totalTime;
      }
      this.saveProgress();
      if (this.currentPhase === 20) {
        this.ui.showComplete(false);
        this.ui.showFinal(this.totalScore, this.totalMatches, this.campaign.coreStability, totalTime, this.totalStars);
      } else {
        this.ui.showResults(this.level, this.campaign, this.totalScore, this.totalMatches, stars);
        this.ui.showComplete(true);
      }
      this.playTone(523, 0.12, "triangle");
      setTimeout(() => this.playTone(784, 0.2, "triangle"), 120);
    }
    this.refreshUI();
  }

  calculateStars(level, campaign) {
    let stars;
    if (campaign && campaign.phaseNumber === 11) {
      stars = campaign.coreStability >= 90 && campaign.timeRemaining >= 60
        ? 3
        : campaign.coreStability >= 70 ? 2 : 1;
    } else if (campaign && campaign.phaseNumber >= 12 && campaign.phaseNumber <= 14) {
      stars = campaign.timeRemaining >= 90 ? 3 : campaign.timeRemaining >= 45 ? 2 : 1;
      if (campaign.phaseNumber === 12 && campaign.coreStability < 75) stars = Math.min(stars, 2);
      if ([13, 14].includes(campaign.phaseNumber) && campaign.blockageMeter > 0) stars = Math.min(stars, 2);
    } else if (campaign && campaign.phaseNumber >= 15 && campaign.phaseNumber <= 17) {
      stars = campaign.timeRemaining >= 90 ? 3 : campaign.timeRemaining >= 45 ? 2 : 1;
      if (campaign.phaseNumber === 15 && campaign.chuteOverload.some((meter) => meter > 0)) stars = Math.min(stars, 2);
      if (campaign.phaseNumber >= 16 && campaign.coreStability < 90) stars = Math.min(stars, 2);
      if (campaign.phaseNumber >= 16 && campaign.overloadMeter > 0) stars = Math.min(stars, 2);
    } else if (campaign) {
      stars = campaign.timeRemaining >= campaign.config.timer * 0.6
        ? 3
        : campaign.timeRemaining >= campaign.config.timer * 0.3 ? 2 : 1;
      if (campaign.coreStability < 90 || campaign.overloadMeter > 0 ||
        campaign.pressureWarning || campaign.emergencyMistakes > 0) stars = Math.min(stars, 2);
    } else {
      stars = level.timeRemaining >= 72 ? 3 : level.timeRemaining >= 36 ? 2 : 1;
      if (level.coreStability < 90) stars = Math.min(stars, 2);
    }
    return stars;
  }

  refreshUI() {
    this.phaseTimer = this.level.timeRemaining;
    this.ui.updateHUD(this.level, this.player, this.started, this.currentPhase, this.campaign);
  }

  adjustChute(value) {
    if (!this.campaign) return;
    if (this.currentPhase === 16 && this.campaign.hopperTaskIndex < this.campaign.config.hopperTaskCount) return;
    if (this.currentPhase === 17 && !this.campaign.temperatureTaskComplete) return;
    if (this.currentPhase === 20 &&
      (this.campaign.hopperTaskIndex < this.campaign.config.hopperTaskCount ||
        this.campaign.syncTaskIndex < this.campaign.config.conveyorTaskCount)) return;
    const [side, amount] = value.split(":");
    this.campaign.adjustChute(side, Number(amount));
    this.refreshUI();
  }

  setChuteSupply(value) {
    if (!this.campaign || !["distribution", "supplyTasks", "combinedControl", "master", "emergency", "ultimate"].includes(this.campaign.config.engine)) return;
    if (this.currentPhase === 16 && this.campaign.hopperTaskIndex < this.campaign.config.hopperTaskCount) return;
    if (this.currentPhase === 17 && !this.campaign.temperatureTaskComplete) return;
    if (this.currentPhase === 20 &&
      (this.campaign.hopperTaskIndex < this.campaign.config.hopperTaskCount ||
        this.campaign.syncTaskIndex < this.campaign.config.conveyorTaskCount)) return;
    this.campaign.setChuteSupply(value);
    this.refreshUI();
  }

  adjustConveyor(value) {
    if (!this.campaign) return;
    const [index, amount] = value.split(":");
    this.campaign.setConveyor(Number(index), Number(amount));
    this.refreshUI();
  }

  toggleConveyor() {
    if (!this.campaign || ![12, 20].includes(this.currentPhase)) return;
    this.campaign.toggleConveyor();
    this.refreshUI();
  }

  synchronizeConveyor() {
    if (!this.campaign || ![12, 20].includes(this.currentPhase)) return;
    this.campaign.synchronizeConveyor();
    this.refreshUI();
  }

  setHopperDestination(value) {
    if (!this.campaign || ![13, 16, 20].includes(this.currentPhase)) return;
    const [hopper, destination] = value.split(":");
    this.campaign.setHopperDestination(Number(hopper), destination);
    this.refreshUI();
  }

  confirmSupplyBalance() {
    if (!this.campaign || ![15, 20].includes(this.currentPhase)) return;
    this.campaign.confirmSupplyBalance();
    this.refreshUI();
  }

  selectRecoveryChannel(index) {
    if (!this.campaign || this.currentPhase !== 14) return;
    this.campaign.selectRecoveryChannel(index);
    this.refreshUI();
  }

  applyRecovery(action) {
    if (!this.campaign || this.currentPhase !== 14) return;
    this.campaign.applyRecovery(action);
    this.refreshUI();
  }

  adjustPressure(amount) {
    if (!this.campaign || ![18, 20].includes(this.currentPhase)) return;
    this.campaign.adjustPressure(amount);
    this.refreshUI();
  }

  selectEmergencyChannel(index) {
    if (!this.campaign || this.currentPhase !== 19) return;
    this.campaign.selectEmergencyChannel(index);
    this.refreshUI();
  }

  confirmEmergencyResponse() {
    if (!this.campaign || this.currentPhase !== 19) return;
    this.campaign.confirmEmergencyResponse();
    this.refreshUI();
  }

  toggleSilo(index) {
    if (!this.campaign) return;
    this.campaign.toggleSilo(index);
    this.refreshUI();
  }

  clearBlockage(index) {
    if (!this.campaign) return;
    this.campaign.clearBlockage(index);
    this.refreshUI();
  }

  selectZone(index) {
    if (!this.campaign || index < 0 || index >= this.campaign.kilnZones.length) return;
    this.campaign.activeZone = index;
    this.campaign.targetTemperature = this.campaign.kilnZones[index].target;
    this.campaign.temperature = this.campaign.kilnZones[index].temperature;
    this.refreshUI();
  }

  toggleZone(index) {
    if (!this.campaign) return;
    this.campaign.toggleZone(index);
    this.refreshUI();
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
