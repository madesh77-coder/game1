window.SiloGame = window.SiloGame || {};

window.SiloGame.GameUI = class GameUI {
  constructor(callbacks) {
    this.callbacks = callbacks;
    this.score = document.getElementById("hud-score");
    this.timer = document.getElementById("hud-timer");
    this.core = document.getElementById("hud-core");
    this.coreBar = document.getElementById("hud-core-bar");
    this.matches = document.getElementById("hud-matches");
    this.instructions = document.getElementById("hud-instructions");
    this.promptDot = document.getElementById("prompt-dot");
    this.objectivesList = document.getElementById("objectives-list");
    this.objectiveCounter = document.getElementById("hud-obj-counter");
    this.menuModal = document.getElementById("menu-modal");
    this.tutorialModal = document.getElementById("tutorial-modal");
    this.controlModal = document.getElementById("control-modal");
    this.pauseModal = document.getElementById("pause-modal");
    this.completeModal = document.getElementById("complete-modal");
    this.failedModal = document.getElementById("failed-modal");
    this.colorButtons = Array.from(document.querySelectorAll(".filament-card"));
    this.lastObjectives = "";
    this.bindEvents();
  }

  bindEvents() {
    document.getElementById("btn-restart").addEventListener("click", this.callbacks.onRestart);
    document.getElementById("btn-pause").addEventListener("click", this.callbacks.onTogglePause);
    document.getElementById("btn-resume").addEventListener("click", this.callbacks.onTogglePause);
    document.getElementById("btn-pause-restart").addEventListener("click", this.callbacks.onRestart);
    document.getElementById("btn-tutorial-next").addEventListener("click", this.callbacks.onTutorialNext);
    document.getElementById("btn-menu-start").addEventListener("click", this.callbacks.onStartFromMenu);
    document.getElementById("btn-close-control").addEventListener("click", this.callbacks.onCloseControl);
    document.getElementById("btn-kiln-toggle").addEventListener("click", this.callbacks.onToggleKiln);
    document.getElementById("btn-temp-down").addEventListener("click", () => this.callbacks.onAdjustTemperature(-5));
    document.getElementById("btn-temp-up").addEventListener("click", () => this.callbacks.onAdjustTemperature(5));
    document.getElementById("btn-complete-replay").addEventListener("click", this.callbacks.onRestart);
    document.getElementById("btn-next-phase").addEventListener("click", () => {
      this.callbacks.onUnlockNextPhase();
      document.getElementById("phase2-note").classList.remove("hidden");
      document.getElementById("btn-next-phase").textContent = "PHASE 2 UNLOCKED";
      document.getElementById("btn-next-phase").disabled = true;
    });
    document.getElementById("btn-failed-restart").addEventListener("click", this.callbacks.onRestart);
    document.getElementById("btn-main-menu").addEventListener("click", this.callbacks.onMainMenu);
    this.colorButtons.forEach((button) => {
      button.addEventListener("click", () => this.callbacks.onChooseColor(button.dataset.color, true));
    });
  }

  updateTutorial(index, message) {
    document.getElementById("tutorial-count").textContent = `INSTRUCTION ${index + 1} / 5`;
    document.getElementById("tutorial-message").textContent = message;
    document.getElementById("btn-tutorial-next").textContent = index === 4 ? "ENTER TRAINING ROOM" : "NEXT";
  }

  updateHUD(level, player, active) {
    this.score.textContent = String(level.score);
    this.timer.textContent = `${Math.ceil(level.timeRemaining)}s`;
    this.core.textContent = `${Math.round(level.coreStability)}%`;
    this.coreBar.style.width = `${level.coreStability}%`;
    this.coreBar.classList.toggle("critical", level.coreStability < 35);
    this.matches.textContent = `${level.matches}/3`;
    this.instructions.textContent = level.getInstructionText(active);
    this.promptDot.classList.toggle("ready", level.nearPanel || level.nearKiln);

    const hash = level.objectives.map((objective) => objective.completed ? "1" : "0").join("");
    if (hash !== this.lastObjectives) {
      this.lastObjectives = hash;
      this.renderObjectives(level.objectives);
    }

    this.colorButtons.forEach((button) => {
      const color = button.dataset.color;
      button.classList.toggle("selected", level.selectedColor === color);
      button.classList.toggle("lit", level.indicators[color]);
      button.classList.toggle("target", level.matches < 3 && level.targetColor === color);
      button.disabled = level.matches >= 3;
    });
    document.getElementById("target-color").textContent = level.targetColor.toUpperCase();
    document.getElementById("target-card").dataset.color = level.targetColor;
    document.getElementById("control-feedback").textContent = level.feedback;
    document.getElementById("panel-matches").textContent = `${level.matches} / 3`;
    document.getElementById("match-progress-fill").style.width = `${(level.matches / 3) * 100}%`;

    document.getElementById("kiln-controls").classList.toggle("hidden", level.matches < 3);
    document.getElementById("current-temperature").textContent = `${Math.round(level.temperature)} °C`;
    document.getElementById("target-temperature").textContent = `${Math.round(level.targetTemperature)} °C`;
    document.getElementById("btn-kiln-toggle").textContent = level.kilnActive ? "PAUSE KILN" : "ACTIVATE KILN";
    document.getElementById("btn-temp-down").disabled = level.matches < 3;
    document.getElementById("btn-temp-up").disabled = level.matches < 3;
    document.getElementById("temperature-status").textContent = level.overheat
      ? "Overheat protection engaged. Lower the target, then reactivate."
      : level.temperatureHold >= 5
        ? "Safe temperature maintained — calibration complete!"
        : level.temperature >= 90 && level.temperature <= 110 && level.kilnActive
          ? `Safe temperature — hold steady for ${Math.max(0, 5 - level.temperatureHold).toFixed(1)} seconds.`
          : "Adjust to 90–110 °C and hold for 5 seconds.";
    document.getElementById("temperature-marker").style.left = `${Math.max(0, Math.min(100, ((level.temperature - 70) / 60) * 100))}%`;
    document.getElementById("hold-progress-fill").style.width = `${Math.min(100, (level.temperatureHold / 5) * 100)}%`;
  }

  renderObjectives(objectives) {
    const completed = objectives.filter((objective) => objective.completed).length;
    this.objectiveCounter.textContent = `${completed}/${objectives.length}`;
    this.objectivesList.replaceChildren();
    let activeFound = false;
    objectives.forEach((objective, index) => {
      const item = document.createElement("li");
      item.className = `objective-item${objective.completed ? " completed" : ""}`;
      if (!objective.completed && !activeFound) {
        item.classList.add("active");
        activeFound = true;
      }
      const check = document.createElement("span");
      check.className = "obj-check";
      check.textContent = objective.completed ? "✓" : String(index + 1);
      const label = document.createElement("span");
      label.textContent = objective.text;
      item.append(check, label);
      this.objectivesList.appendChild(item);
    });
  }

  showTutorial(show) { this.tutorialModal.classList.toggle("hidden", !show); }
  showMenu(show) { this.menuModal.classList.toggle("hidden", !show); }
  showControl(show) { this.controlModal.classList.toggle("hidden", !show); }
  showPause(show) { this.pauseModal.classList.toggle("hidden", !show); }
  showComplete(show) { this.completeModal.classList.toggle("hidden", !show); }
  showFailed(show) { this.failedModal.classList.toggle("hidden", !show); }

  showResults(level) {
    document.getElementById("result-score").textContent = String(level.score);
    document.getElementById("result-matches").textContent = `${level.matches} / 3`;
    document.getElementById("result-temperature").textContent = `${level.temperatureHold.toFixed(1)}s safe`;
    document.getElementById("result-core").textContent = `${Math.round(level.coreStability)}%`;
    document.getElementById("result-time").textContent = `${Math.ceil(level.timeRemaining)}s`;
    document.getElementById("phase2-note").classList.add("hidden");
    const nextButton = document.getElementById("btn-next-phase");
    nextButton.disabled = false;
    nextButton.textContent = "NEXT PHASE";
  }

  hideAll() {
    this.showMenu(false);
    this.showTutorial(false);
    this.showControl(false);
    this.showPause(false);
    this.showComplete(false);
    this.showFailed(false);
  }

  refreshObjectives() { this.lastObjectives = ""; }
};
