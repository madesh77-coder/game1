window.SiloGame = window.SiloGame || {};

/**
 * Manages DOM HUD updates, modals, touch controls, and accessible focus handling.
 */
window.SiloGame.GameUI = class GameUI {
  /**
   * @param {object} callbacks
   */
  constructor(callbacks) {
    this.callbacks = callbacks || {};

    this.healthBar = this.getEl("hud-health-bar");
    this.healthText = this.getEl("hud-health-text");
    this.systemStatus = this.getEl("hud-system-status");
    this.scoreText = this.getEl("hud-score");
    this.progressBadge = this.getEl("hud-progress");
    this.kilnTempText = this.getEl("hud-kiln-temp");
    this.timerText = this.getEl("hud-timer");
    this.objCounter = this.getEl("hud-obj-counter");
    this.objectivesList = this.getEl("objectives-list");
    this.instructionsText = this.getEl("hud-instructions");
    this.promptDot = this.getEl("prompt-dot");
    this.muteButton = this.getEl("btn-mute");
    this.touchInteractBtn = this.getEl("btn-touch-interact");

    this.pyrometerModal = this.getEl("pyrometer-modal");
    this.pyroBanner = this.getEl("pyro-status-banner");
    this.pyroCount = this.getEl("pyro-count");
    this.btnReturnFloor = this.getEl("btn-return-floor");

    this.mainMenuModal = this.getEl("main-menu-modal");
    this.instructionsModal = this.getEl("instructions-modal");
    this.creditsModal = this.getEl("credits-modal");
    this.pauseModal = this.getEl("pause-modal");
    this.settingsModal = this.getEl("settings-modal");
    this.levelsModal = this.getEl("levels-modal");
    this.levelsGrid = this.getEl("levels-grid");
    this.achievementsModal = this.getEl("achievements-modal");
    this.achievementsList = this.getEl("achievements-list");
    this.achievementsCount = this.getEl("achievements-count");
    this.achievementToast = this.getEl("achievement-toast");
    this.toastTitle = this.getEl("toast-title");
    this.toastTimer = null;
    this.completeModal = this.getEl("complete-modal");
    this.unlockedModal = this.getEl("unlocked-modal");
    this.settingSoundBtn = this.getEl("setting-sound");
    this.settingVolumeInput = this.getEl("setting-volume");
    this.settingVolumeVal = this.getEl("setting-volume-val");
    this.settingQualitySelect = this.getEl("setting-quality");
    this.completeTimeText = this.getEl("complete-time");
    this.completeBestTimeText = this.getEl("complete-best-time");

    this.filamentButtons = {
      red: this.getEl("filament-btn-red"),
      yellow: this.getEl("filament-btn-yellow"),
      blue: this.getEl("filament-btn-blue")
    };
    this.filamentStates = {
      red: this.getEl("state-red"),
      yellow: this.getEl("state-yellow"),
      blue: this.getEl("state-blue")
    };

    this.lastFocusedElement = null;
    this.resetHudCache();
    this.bindEvents();
  }

  /**
   * Safely looks up a DOM element by ID.
   * @param {string} id
   * @returns {HTMLElement|null}
   */
  getEl(id) {
    const el = document.getElementById(id);
    if (!el) {
      console.warn(`GameUI: Missing expected element #${id}`);
    }
    return el;
  }

  /**
   * Resets cached HUD values so the next updateHUD() refreshes all elements.
   */
  resetHudCache() {
    this.lastObjectivesHash = "";
    this.lastPyroHash = "";
    this.lastHealthPct = -1;
    this.lastHealthText = "";
    this.lastSystemActivated = null;
    this.lastScore = -1;
    this.lastInstruction = "";
    this.lastReadyState = null;
    this.lastKilnTemp = -1;
    this.lastTimerText = "";
  }

  /**
   * Formats seconds into MM:SS display string.
   * @param {number} totalSeconds
   * @returns {string}
   */
  static formatTime(totalSeconds) {
    const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
    const mins = Math.floor(safe / 60);
    const secs = safe % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  bindEvents() {
    const bindClick = (id, handler) => {
      const el = this.getEl(id);
      if (el && typeof handler === "function") {
        el.addEventListener("click", handler);
      }
    };

    bindClick("btn-menu-play", () => this.callbacks.onPlayFromMenu?.());
    bindClick("btn-menu-instructions", () => this.callbacks.onOpenInstructions?.());
    bindClick("btn-menu-settings", () => this.callbacks.onOpenSettings?.());
    bindClick("btn-menu-credits", () => this.callbacks.onOpenCredits?.());
    bindClick("btn-close-instructions", () => this.callbacks.onBackToMenu?.());
    bindClick("btn-instructions-back", () => this.callbacks.onBackToMenu?.());
    bindClick("btn-instructions-play", () => this.callbacks.onPlayFromMenu?.());
    bindClick("btn-credits-back", () => this.callbacks.onBackToMenu?.());
    bindClick("btn-pause", () => this.callbacks.onTogglePause?.());
    bindClick("btn-achievements", () => this.callbacks.onOpenAchievements?.());
    bindClick("btn-close-achievements", () => this.callbacks.onCloseAchievements?.());
    bindClick("btn-levels", () => this.callbacks.onOpenLevels?.());
    bindClick("btn-settings", () => this.callbacks.onOpenSettings?.());
    bindClick("btn-restart", () => this.callbacks.onRestart?.());
    bindClick("btn-mute", () => this.callbacks.onToggleMute?.());
    bindClick("btn-resume", () => this.callbacks.onTogglePause?.());
    bindClick("btn-pause-settings", () => this.callbacks.onOpenSettings?.());
    bindClick("btn-pause-restart", () => this.callbacks.onRestart?.());
    bindClick("btn-pause-menu", () => this.callbacks.onReturnToMenu?.());
    bindClick("btn-close-settings", () => this.callbacks.onCloseSettings?.());
    bindClick("btn-settings-done", () => this.callbacks.onCloseSettings?.());
    bindClick("setting-sound", () => this.callbacks.onToggleMute?.());
    bindClick("btn-close-pyro", () => this.callbacks.onClosePyrometer?.());
    bindClick("btn-return-floor", () => this.callbacks.onClosePyrometer?.());
    bindClick("btn-continue", () => this.callbacks.onContinueAfterComplete?.());
    bindClick("btn-complete-replay", () => this.callbacks.onRestart?.());
    bindClick("btn-complete-menu", () => this.callbacks.onReturnToMenu?.());
    bindClick("btn-unlocked-levels", () => this.callbacks.onOpenLevels?.());
    bindClick("btn-unlocked-replay", () => this.callbacks.onRestart?.());
    bindClick("btn-close-levels", () => this.callbacks.onCloseLevels?.());
    bindClick("btn-touch-interact", () => this.callbacks.onInteract?.());

    for (const color of ["red", "yellow", "blue"]) {
      const btn = this.filamentButtons[color];
      if (btn) {
        btn.addEventListener("click", () => {
          this.callbacks.onActivateFilament?.(color);
        });
      }
    }

    if (this.settingVolumeInput) {
      this.settingVolumeInput.addEventListener("input", (e) => {
        const val = Number(e.target.value);
        if (this.settingVolumeVal) {
          this.settingVolumeVal.textContent = `${val}%`;
        }
        this.callbacks.onVolumeChange?.(val / 100);
      });
    }

    if (this.settingQualitySelect) {
      this.settingQualitySelect.addEventListener("change", (e) => {
        this.callbacks.onQualityChange?.(e.target.value);
      });
    }

    const touchButtons = document.querySelectorAll("[data-touch-key]");
    touchButtons.forEach((btn) => {
      const key = btn.getAttribute("data-touch-key");
      if (!key) return;

      const setPressed = (pressed) => {
        btn.classList.toggle("pressed", pressed);
        this.callbacks.onTouchKey?.(key, pressed);
      };

      btn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        setPressed(true);
      });
      btn.addEventListener("pointerup", () => setPressed(false));
      btn.addEventListener("pointerleave", () => setPressed(false));
      btn.addEventListener("pointercancel", () => setPressed(false));
    });
  }

  /**
   * Updates mute button label and ARIA state.
   * @param {boolean} muted
   */
  syncMuteState(muted) {
    const label = muted ? "SOUND: OFF" : "SOUND: ON";
    for (const btn of [this.muteButton, this.settingSoundBtn]) {
      if (!btn) continue;
      btn.textContent = label;
      btn.setAttribute("aria-pressed", String(Boolean(muted)));
      btn.classList.toggle("muted", Boolean(muted));
    }
  }

  /**
   * Syncs settings controls with current persisted preferences.
   * @param {{ muted: boolean, volume: number, graphicsQuality: string }} settings
   */
  syncSettings(settings) {
    if (!settings) return;
    this.syncMuteState(settings.muted);
    const pct = Math.round((settings.volume ?? 0.6) * 100);
    if (this.settingVolumeInput) {
      this.settingVolumeInput.value = String(pct);
    }
    if (this.settingVolumeVal) {
      this.settingVolumeVal.textContent = `${pct}%`;
    }
    if (this.settingQualitySelect && settings.graphicsQuality) {
      this.settingQualitySelect.value = settings.graphicsQuality;
    }
  }

  /**
   * Updates HUD metrics only when values change to avoid 60fps DOM thrashing.
   * @param {object} player
   * @param {object} level
   */
  updateHUD(player, level) {
    const pct = Math.max(0, Math.min(100, (player.health / player.maxHealth) * 100));
    if (pct !== this.lastHealthPct && this.healthBar) {
      this.lastHealthPct = pct;
      this.healthBar.style.width = `${pct}%`;
    }

    const hText = `${player.health}/${player.maxHealth}`;
    if (hText !== this.lastHealthText && this.healthText) {
      this.lastHealthText = hText;
      this.healthText.textContent = hText;
    }

    if (level.systemActivated !== this.lastSystemActivated && this.systemStatus) {
      this.lastSystemActivated = level.systemActivated;
      if (level.systemActivated) {
        this.systemStatus.textContent = "SYSTEM ACTIVATED";
        this.systemStatus.className = "status-pill status-active";
      } else {
        this.systemStatus.textContent = "STANDBY";
        this.systemStatus.className = "status-pill status-standby";
      }
    }

    if (level.score !== this.lastScore && this.scoreText) {
      this.lastScore = level.score;
      this.scoreText.textContent = String(level.score).padStart(3, "0");
    }

    const kilnTemp = typeof level.getKilnTemperature === "function"
      ? level.getKilnTemperature()
      : (level.systemActivated ? 850 : 24);
    const kilnZone = typeof level.getKilnZone === "function"
      ? level.getKilnZone()
      : (level.systemActivated ? "OPTIMAL" : "AMBIENT");
    if (kilnTemp !== this.lastKilnTemp && this.kilnTempText) {
      this.lastKilnTemp = kilnTemp;
      this.kilnTempText.textContent = `${kilnTemp}°C (${kilnZone})`;
      this.kilnTempText.classList.toggle("hot", kilnTemp >= 750);
      this.kilnTempText.classList.toggle("warming", kilnTemp >= 150 && kilnTemp < 750);
    }

    const formattedTime = GameUI.formatTime(level.elapsedTime);
    if (formattedTime !== this.lastTimerText && this.timerText) {
      this.lastTimerText = formattedTime;
      this.timerText.textContent = formattedTime;
    }

    const instruction = level.getInstructionText();
    if (instruction !== this.lastInstruction && this.instructionsText) {
      this.lastInstruction = instruction;
      this.instructionsText.textContent = instruction;
    }

    const ready = Boolean(level.nearPanel || level.systemActivated);
    if (ready !== this.lastReadyState) {
      this.lastReadyState = ready;
      this.promptDot?.classList.toggle("ready", ready);
      this.touchInteractBtn?.classList.toggle("ready", Boolean(level.nearPanel));
    }

    const hash = level.objectives.map((o) => (o.completed ? "1" : "0")).join("");
    if (hash !== this.lastObjectivesHash) {
      this.lastObjectivesHash = hash;
      this.renderObjectives(level.objectives);
    }

    this.syncPyrometerPanel(level);
  }

  renderObjectives(objectives) {
    if (!this.objectivesList || !this.objCounter) return;
    const completedCount = objectives.filter((o) => o.completed).length;
    this.objCounter.textContent = `${completedCount}/${objectives.length}`;

    let foundNextActive = false;
    this.objectivesList.innerHTML = "";

    objectives.forEach((obj, idx) => {
      const li = document.createElement("li");
      li.className = "objective-item";

      if (obj.completed) {
        li.classList.add("completed");
      } else if (!foundNextActive) {
        li.classList.add("active");
        foundNextActive = true;
      }

      const check = document.createElement("span");
      check.className = "obj-check";
      check.textContent = obj.completed ? "✓" : String(idx + 1);

      const label = document.createElement("span");
      label.textContent = obj.text;

      li.appendChild(check);
      li.appendChild(label);
      this.objectivesList.appendChild(li);
    });
  }

  syncPyrometerPanel(level) {
    const hash = `${level.filaments.red ? 1 : 0}${level.filaments.yellow ? 1 : 0}${level.filaments.blue ? 1 : 0}-${level.systemActivated ? 1 : 0}`;
    if (hash === this.lastPyroHash) return;
    this.lastPyroHash = hash;

    const count = level.getActivatedFilamentCount();

    for (const color of ["red", "yellow", "blue"]) {
      const active = Boolean(level.filaments[color]);
      const btn = this.filamentButtons[color];
      const stateEl = this.filamentStates[color];
      if (btn) {
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-pressed", String(active));
      }
      if (stateEl) {
        stateEl.textContent = active ? "ACTIVE" : "OFFLINE";
      }
    }

    if (this.pyroBanner) {
      if (level.systemActivated) {
        this.pyroBanner.className = "pyro-banner activated";
        this.pyroBanner.textContent = "SYSTEM ACTIVATED — KILN & EXIT DOOR ONLINE";
        this.btnReturnFloor?.classList.remove("hidden");
      } else {
        this.pyroBanner.className = "pyro-banner standby";
        this.pyroBanner.textContent = `SIGNALS ENERGIZED: ${count} / 3`;
        this.btnReturnFloor?.classList.add("hidden");
      }
    }
  }

  /**
   * Opens or closes a modal with accessible focus management.
   * @param {HTMLElement|null} modal
   * @param {boolean} show
   */
  toggleModal(modal, show) {
    if (!modal) return;
    const wasHidden = modal.classList.contains("hidden");
    modal.classList.toggle("hidden", !show);

    if (show && wasHidden) {
      this.lastFocusedElement = document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
      const focusTarget = modal.querySelector("button:not(.hidden), [tabindex]");
      if (focusTarget instanceof HTMLElement) {
        focusTarget.focus();
      }
    } else if (!show && !wasHidden) {
      if (this.lastFocusedElement && document.contains(this.lastFocusedElement)) {
        this.lastFocusedElement.focus();
      }
      this.lastFocusedElement = null;
    }
  }

  showPyrometerModal(show) {
    this.toggleModal(this.pyrometerModal, show);
  }

  /**
   * Updates HUD progression summary badge and renders phase selection cards.
   * @param {object} progression
   */
  syncProgression(progression) {
    if (!progression) return;
    if (this.progressBadge) {
      this.progressBadge.textContent = progression.getProgressSummary();
    }
    if (!this.levelsGrid) return;

    this.levelsGrid.innerHTML = "";
    const phases = progression.getPhaseList();

    for (const phase of phases) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "level-card";
      if (phase.completed) btn.classList.add("completed");
      if (phase.playable) btn.classList.add("playable");
      btn.disabled = !phase.playable;

      const head = document.createElement("div");
      head.className = "level-card-head";

      const code = document.createElement("span");
      code.textContent = phase.code;

      const status = document.createElement("span");
      status.className = "level-card-status";
      status.textContent = phase.statusLabel;

      head.appendChild(code);
      head.appendChild(status);

      const title = document.createElement("div");
      title.className = "level-card-title";
      title.textContent = phase.title;

      const meta = document.createElement("div");
      meta.className = "level-card-meta";
      meta.textContent = phase.playable
        ? `REWARD: +${phase.points} PTS • CLICK TO DEPLOY`
        : "REQUIRES NEXT CAMPAIGN BUILD";

      btn.appendChild(head);
      btn.appendChild(title);
      btn.appendChild(meta);

      if (phase.playable) {
        btn.addEventListener("click", () => {
          this.callbacks.onSelectPhase?.(phase.id);
        });
      }

      this.levelsGrid.appendChild(btn);
    }
  }

  showMainMenuModal(show) {
    this.toggleModal(this.mainMenuModal, show);
  }

  showInstructionsModal(show) {
    this.toggleModal(this.instructionsModal, show);
  }

  showCreditsModal(show) {
    this.toggleModal(this.creditsModal, show);
  }

  /**
   * Renders achievements list and updates unlocked counter.
   * @param {object} achievementManager
   */
  syncAchievements(achievementManager) {
    if (!achievementManager) return;
    if (this.achievementsCount) {
      this.achievementsCount.textContent = achievementManager.getSummary();
    }
    if (!this.achievementsList) return;

    this.achievementsList.innerHTML = "";
    for (const item of achievementManager.getAll()) {
      const li = document.createElement("li");
      li.className = "achievement-item";
      if (item.unlocked) li.classList.add("unlocked");

      const info = document.createElement("div");
      info.className = "achievement-info";
      const title = document.createElement("strong");
      title.textContent = item.title;
      const desc = document.createElement("span");
      desc.textContent = item.description;
      info.appendChild(title);
      info.appendChild(desc);

      const status = document.createElement("span");
      status.className = "achievement-status";
      status.textContent = item.unlocked ? "UNLOCKED" : "LOCKED";

      li.appendChild(info);
      li.appendChild(status);
      this.achievementsList.appendChild(li);
    }
  }

  /**
   * Displays a temporary toast when an achievement is unlocked.
   * @param {string} title
   */
  showAchievementToast(title) {
    if (!this.achievementToast || !this.toastTitle) return;
    this.toastTitle.textContent = title;
    this.achievementToast.classList.remove("hidden");
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.achievementToast?.classList.add("hidden");
      this.toastTimer = null;
    }, 3000);
  }

  showAchievementsModal(show) {
    this.toggleModal(this.achievementsModal, show);
  }

  showLevelsModal(show) {
    this.toggleModal(this.levelsModal, show);
  }

  showPauseModal(show) {
    this.toggleModal(this.pauseModal, show);
  }

  showSettingsModal(show) {
    this.toggleModal(this.settingsModal, show);
  }

  showCompleteModal(show, stats = {}) {
    if (show) {
      if (this.completeTimeText && typeof stats.clearTimeSeconds === "number") {
        this.completeTimeText.textContent = GameUI.formatTime(stats.clearTimeSeconds);
      }
      if (this.completeBestTimeText) {
        this.completeBestTimeText.textContent =
          typeof stats.bestTimeSeconds === "number"
            ? GameUI.formatTime(stats.bestTimeSeconds)
            : "--:--";
      }
    }
    this.toggleModal(this.completeModal, show);
  }

  showUnlockedModal(show) {
    this.toggleModal(this.unlockedModal, show);
  }

  hideAllModals() {
    this.mainMenuModal?.classList.add("hidden");
    this.instructionsModal?.classList.add("hidden");
    this.creditsModal?.classList.add("hidden");
    this.pyrometerModal?.classList.add("hidden");
    this.pauseModal?.classList.add("hidden");
    this.settingsModal?.classList.add("hidden");
    this.achievementsModal?.classList.add("hidden");
    this.levelsModal?.classList.add("hidden");
    this.completeModal?.classList.add("hidden");
    this.unlockedModal?.classList.add("hidden");
    this.lastFocusedElement = null;
  }

  forceObjectivesRefresh() {
    this.resetHudCache();
  }
};
