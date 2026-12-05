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
    this.levelsModal = document.getElementById("levels-modal");
    this.tutorialModal = document.getElementById("tutorial-modal");
    this.controlModal = document.getElementById("control-modal");
    this.pauseModal = document.getElementById("pause-modal");
    this.completeModal = document.getElementById("complete-modal");
    this.failedModal = document.getElementById("failed-modal");
    this.finalModal = document.getElementById("final-modal");
    this.campaignControls = document.getElementById("campaign-controls");
    this.campaignMarkup = "";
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
    document.getElementById("btn-menu-levels").addEventListener("click", this.callbacks.onShowLevels);
    document.getElementById("btn-close-levels").addEventListener("click", () => this.showLevels(false));
    document.getElementById("btn-close-control").addEventListener("click", this.callbacks.onCloseControl);
    document.getElementById("btn-kiln-toggle").addEventListener("click", this.callbacks.onToggleKiln);
    document.getElementById("btn-temp-down").addEventListener("click", () => this.callbacks.onAdjustTemperature(-5));
    document.getElementById("btn-temp-up").addEventListener("click", () => this.callbacks.onAdjustTemperature(5));
    document.getElementById("btn-complete-replay").addEventListener("click", this.callbacks.onRestart);
    document.getElementById("btn-next-phase").addEventListener("click", this.callbacks.onUnlockNextPhase);
    document.getElementById("btn-view-levels").addEventListener("click", () => this.callbacks.onShowLevels());
    document.getElementById("btn-play-again").addEventListener("click", this.callbacks.onPlayAgain);
    document.getElementById("btn-final-levels").addEventListener("click", () => this.callbacks.onShowLevels());
    document.getElementById("btn-final-menu").addEventListener("click", this.callbacks.onMainMenu);
    this.phaseGrid = document.getElementById("phase-grid");
    this.phaseGrid.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-phase]");
      if (button && !button.disabled) this.callbacks.onSelectPhase(Number(button.dataset.phase));
    });
    document.getElementById("btn-failed-restart").addEventListener("click", this.callbacks.onRestart);
    document.getElementById("btn-main-menu").addEventListener("click", this.callbacks.onMainMenu);
    this.colorButtons.forEach((button) => {
      button.addEventListener("click", () => this.callbacks.onChooseColor(button.dataset.color, true));
    });
    this.campaignControls.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-action]");
      if (!button || button.disabled) return;
      const { action, value } = button.dataset;
      if (action === "color") this.callbacks.onChooseColor(value, true);
      else if (action === "kiln") this.callbacks.onToggleKiln();
      else if (action === "temperature") this.callbacks.onAdjustTemperature(Number(value));
      else if (action === "zone") this.callbacks.onSelectZone(Number(value));
      else if (action === "zone-toggle") this.callbacks.onToggleZone(Number(value));
      else if (action === "silo") this.callbacks.onToggleSilo(Number(value));
      else if (action === "chute") this.callbacks.onAdjustChute(value);
      else if (action === "conveyor") this.callbacks.onAdjustConveyor(value);
      else if (action === "blockage") this.callbacks.onClearBlockage(Number(value));
    });
    this.campaignControls.addEventListener("input", (event) => {
      const slider = event.target.closest('input[data-action="chute-slider"]');
      if (slider) this.callbacks.onSetChuteSupply(Number(slider.value));
    });
  }

  updateTutorial(index, message, total = 5) {
    document.getElementById("tutorial-count").textContent = `INSTRUCTION ${index + 1} / ${total}`;
    document.getElementById("tutorial-message").textContent = message;
    document.getElementById("btn-tutorial-next").textContent = index === total - 1 ? "ENTER TRAINING ROOM" : "NEXT";
  }

  updateHUD(level, player, active, phaseNumber = 1, campaign = null) {
    const config = campaign ? campaign.config : null;
    document.getElementById("hud-level").textContent = `LEVEL ${config ? config.level : 1}`;
    document.getElementById("hud-phase").textContent = `PHASE ${phaseNumber}`;
    this.score.textContent = String(level.score);
    this.timer.textContent = `${Math.ceil(level.timeRemaining)}s`;
    this.core.textContent = `${Math.round(level.coreStability)}%`;
    this.coreBar.style.width = `${level.coreStability}%`;
    this.coreBar.classList.toggle("critical", level.coreStability < 35);
    this.matches.textContent = campaign
      ? `${level.matches}/${campaign.config.matches || campaign.config.sequenceCount || 3}`
      : `${level.matches}/3`;
    document.getElementById("hud-kiln").textContent = campaign
      ? `${Math.round(campaign.temperature)} ${config.temperatureUnit || "°C"}${campaign.kilnZones.length > 1 ? ` / ${campaign.kilnZones.length}Z` : ""}`
      : `${Math.round(level.temperature)} °C`;
    document.getElementById("hud-chutes").textContent = campaign
      ? `${Math.round(campaign.leftChuteSupply)} / ${Math.round(campaign.rightChuteSupply)}`
      : "50 / 50";
    document.getElementById("hud-silos").textContent = campaign
      ? `A: ${campaign.siloActive[0] ? "ON" : "OFF"} / B: ${campaign.siloActive[1] ? "ON" : "OFF"}`
      : "A: OFF / B: OFF";
    this.instructions.textContent = level.getInstructionText(active);
    this.promptDot.classList.toggle("ready", level.nearPanel || level.nearKiln);

    const hash = level.objectives.map((objective) => objective.completed ? "1" : "0").join("");
    if (hash !== this.lastObjectives) {
      this.lastObjectives = hash;
      this.renderObjectives(level.objectives);
    }

    this.colorButtons.forEach((button) => {
      const color = button.dataset.color;
      button.classList.toggle("selected", !campaign && level.selectedColor === color);
      button.classList.toggle("lit", !campaign && level.indicators[color]);
      button.classList.toggle("target", !campaign && level.matches < 3 && level.targetColor === color);
      button.disabled = campaign ? true : level.matches >= 3;
    });
    if (campaign) {
      document.getElementById("filament-grid").classList.add("hidden");
      document.getElementById("kiln-controls").classList.add("hidden");
      this.campaignControls.classList.remove("hidden");
      this.renderCampaignControls(campaign);
      document.getElementById("target-color").textContent = campaign.targetColors.length
        ? campaign.targetColors.map((color, index) => index === campaign.sequenceIndex ? `[${color.toUpperCase()}]` : color.toUpperCase()).join(" → ")
        : campaign.targetColor.toUpperCase();
      document.getElementById("target-card").dataset.color = campaign.targetColors.length
        ? campaign.targetColors[campaign.sequenceIndex]
        : campaign.targetColor;
      document.getElementById("control-feedback").textContent = campaign.feedback;
      const required = campaign.config.matches || campaign.config.sequenceCount || 3;
      document.getElementById("panel-matches").textContent = `${campaign.matches} / ${required}`;
      document.getElementById("match-progress-fill").style.width = `${Math.min(100, campaign.matches / required * 100)}%`;
    } else {
      this.campaignControls.classList.add("hidden");
      document.getElementById("filament-grid").classList.remove("hidden");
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
  }

  renderCampaignControls(level) {
    const config = level.config;
    const features = config.engine;
    const colors = level.colors;
    const unit = config.temperatureUnit || "°C";
    const colorLabels = { blue: "BLUE", green: "GREEN", yellow: "YELLOW", orange: "ORANGE", red: "RED" };
    const colorButtons = colors.map((color) => {
      const lit = features === "sequence" &&
        (level.sequenceLit.includes(color) || (level.sequenceCompleteFlash > 0 && level.lastCompletedSequence.includes(color)));
      const disabled = features === "coreGuard" && level.matches >= config.matches;
      return `<button type="button" class="campaign-color color-${color}${level.selectedColor === color ? " selected" : ""}${lit ? " lit" : ""}" data-action="color" data-value="${color}" ${disabled ? "disabled" : ""}>${colorLabels[color]}</button>`;
    }).join("");
    const zones = level.kilnZones.map((zone, index) => `<div class="campaign-zone"><button type="button" data-action="zone" data-value="${index}" class="${index === level.activeZone ? "active" : ""}">ZONE ${zone.name}: <span data-zone-temperature="${index}"></span> / TARGET <span data-zone-target="${index}"></span> · SAFE ${zone.safeMin}–${zone.safeMax} ${unit}</button>${features === "zones" ? `<button type="button" data-action="zone-toggle" data-value="${index}" class="${zone.active ? "active" : ""}">${zone.active ? "PAUSE" : "ACTIVATE"} ZONE ${zone.name}</button>` : ""}</div>`).join("");
    const silos = level.siloActive.map((active, index) => `<button type="button" data-action="silo" data-value="${index}">SILO ${index === 0 ? "A" : "B"}: ${active ? "ACTIVE" : "STANDBY"}</button>`).join("");
    const blockages = level.blockageStatus.map((blocked, index) => `<button type="button" data-action="blockage" data-value="${index}" ${blocked ? "" : "disabled"}>${features === "auger" ? "AUGER RESET" : `ROUTE ${index + 1}: ${blocked ? "RESET BLOCKAGE" : "FLOW RESTORED"}`}</button>`).join("");
    const chuteControls = `<div class="campaign-row"><span>LEFT CHUTE <span data-chute-level="left"></span>%</span><button data-action="chute" data-value="left:-5">−</button><button data-action="chute" data-value="left:5">+</button></div><div class="campaign-row"><span>RIGHT CHUTE <span data-chute-level="right"></span>%</span><button data-action="chute" data-value="right:-5">−</button><button data-action="chute" data-value="right:5">+</button></div>`;
    const chuteSlider = features === "distribution"
      ? `<label class="campaign-slider-label" for="chute-distribution">LEFT / RIGHT DISTRIBUTION <input id="chute-distribution" type="range" min="0" max="100" step="5" value="50" data-action="chute-slider" aria-label="Left chute supply percentage"><span><span data-chute-level="left"></span>% / <span data-chute-level="right"></span>%</span></label><p class="campaign-balance" data-balance-status aria-live="polite"></p><p>Target range: 35–65% per chute. Use [←] / [→] or adjust the slider.</p>`
      : "";
    const conveyorControls = level.conveyorSpeed.map((speed, index) => `<div class="campaign-row"><span>CONVEYOR ${index + 1} <span data-conveyor-speed="${index}"></span>%</span><button data-action="conveyor" data-value="${index}:-5">−</button><button data-action="conveyor" data-value="${index}:5">+</button></div>`).join("");
    const zoneControls = `<div class="campaign-row"><span>TARGET ZONE ${level.kilnZones[level.activeZone].name}: <span data-active-zone-target></span> ${unit}</span><button data-action="temperature" data-value="-5">− TEMP</button><button data-action="temperature" data-value="5">+ TEMP</button></div>`;
    const showColors = ["intro", "sequence", "master", "rapid", "emergency", "coreGuard"].includes(features) ||
      ["dualSilo", "auger", "hoppers", "dualOutput", "combined", "ultimate"].includes(features);
    const matchesText = level.targetColors.length
      ? `PATTERN ${level.sequenceCount + 1}/${config.sequenceCount} · STEP ${level.sequenceIndex + 1}/${config.sequenceLength}`
      : `TARGET ${level.targetColor.toUpperCase()} · MATCHES ${level.matches}/${config.matches || 3}`;
    const zoneControl = features === "zones"
      ? `<div class="campaign-section"><strong>INDEPENDENT KILN ZONES</strong>${zones}${zoneControls}<p>Activate each zone and hold it within its own safe band for ${config.safeSeconds}s.</p></div>`
      : level.phaseNumber === 11
        ? `<div class="campaign-section"><strong>THREE-ZONE KILN CONTROL</strong>${zones}<div class="campaign-row"><button data-action="kiln">${level.kilnActive ? "PAUSE KILN" : "ACTIVATE KILN"}</button>${zoneControls}</div><p>Safe bands: A 100–120 °C · B 140–160 °C · C 180–200 °C</p><p>All zones safe together: <span data-temperature-hold></span> / ${config.safeSeconds}s</p><p class="campaign-zone-status" data-thermal-status aria-live="polite"></p></div>`
      : level.kilnZones.length && features !== "distribution"
        ? `<div class="campaign-section"><strong>KILN ZONES</strong>${zones}<div class="campaign-row"><button data-action="kiln">${level.kilnActive ? "PAUSE KILN" : "ACTIVATE KILN"}</button>${zoneControls}</div><p>Safe range: 90–110 °C · Hold: <span data-temperature-hold></span> / ${config.safeSeconds || 5}s</p></div>`
        : "";
    const distributionWarning = features === "auger" && level.blockageStatus.some(Boolean)
      ? `<p class="campaign-warning" role="alert">AUGER BLOCKAGE WARNING!</p>`
      : "";
    const rapidMetrics = features === "rapid"
      ? `<div class="campaign-rapid-metrics"><span>DECISION WINDOW <strong><span data-rapid-window></span>s</strong></span><span>ATTEMPTS <strong data-rapid-attempts></strong></span><span>COMBO SCORE <strong data-combo-score></strong></span></div>`
      : "";
    const phase11Hint = level.phaseNumber === 11
      ? `<p class="campaign-keyboard-hint">Zones [W]/[S] · Temperature [Q]/[E] · Colors [←]/[→] or [1]–[5] · Confirm [SPACE]</p>`
      : "";
    const showConveyorControls = level.phaseNumber < 6 || level.phaseNumber > 11
      ? level.conveyorSpeed.length > 1
      : ["conveyors", "combined", "ultimate"].includes(features);
    const markup = `<p class="campaign-instruction">${config.title} // ${config.difficulty}</p><p class="campaign-target">${matchesText}</p>${phase11Hint}${rapidMetrics}${showColors ? `<div class="campaign-color-grid">${colorButtons}</div>` : ""}${zoneControl}${features === "distribution" ? `<div class="campaign-section"><strong>SUPPLY BALANCE (TOTAL 100%)</strong>${chuteSlider}${chuteControls}<p>Balanced hold: <span data-distribution-hold></span> / ${config.safeSeconds || 10}s</p></div>` : ""}${features !== "distribution" && level.isDistributionPhase() ? `<div class="campaign-section"><strong>SUPPLY BALANCE</strong>${chuteControls}<p>Balanced hold: <span data-distribution-hold></span> / ${config.safeSeconds || 10}s</p></div>` : ""}${level.siloActive.length > 1 && ["dualSilo", "combined", "ultimate"].includes(features) ? `<div class="campaign-section"><strong>INDEPENDENT SILOS</strong>${silos}</div>` : ""}${level.blockageStatus.length ? `<div class="campaign-section"><strong>${features === "auger" ? "AUGER SUPPLY RESET" : "SUPPLY BLOCKAGES"}</strong>${blockages}</div>` : ""}${showConveyorControls ? `<div class="campaign-section"><strong>CONVEYOR SYNCHRONIZATION</strong>${conveyorControls}</div>` : ""}${distributionWarning}<p class="campaign-status">${level.feedback}</p>`;
    if (markup !== this.campaignMarkup) {
      this.campaignMarkup = markup;
      this.campaignControls.innerHTML = markup;
    }
    this.updateCampaignValues(level);
  }

  updateCampaignValues(level) {
    const setText = (selector, value) => {
      this.campaignControls.querySelectorAll(selector).forEach((element) => {
        element.textContent = String(value);
      });
    };
    level.kilnZones.forEach((zone, index) => {
      setText(`[data-zone-temperature="${index}"]`, `${Math.round(zone.temperature)}${level.config.temperatureUnit ? "" : "°"}`);
      setText(`[data-zone-target="${index}"]`, `${Math.round(zone.target)}${level.config.temperatureUnit ? "" : "°"}`);
    });
    setText("[data-active-zone-target]", Math.round(level.targetTemperature));
    setText("[data-temperature-hold]", level.temperatureHold.toFixed(1));
    setText("[data-distribution-hold]", level.distributionHold.toFixed(1));
    setText('[data-chute-level="left"]', Math.round(level.leftChuteSupply));
    setText('[data-chute-level="right"]', Math.round(level.rightChuteSupply));
    setText("[data-conveyor-speed='0']", Math.round(level.conveyorSpeed[0]));
    setText("[data-conveyor-speed='1']", Math.round(level.conveyorSpeed[1]));
    setText("[data-rapid-window]", Math.max(0, level.targetInterval - level.targetTimer).toFixed(1));
    setText("[data-rapid-attempts]", level.attempts);
    setText("[data-combo-score]", level.comboScore);

    const thermalStatus = this.campaignControls.querySelector("[data-thermal-status]");
    if (thermalStatus) {
      const unsafe = level.kilnZones.filter((zone) => !level.isSafe(zone));
      thermalStatus.className = `campaign-zone-status ${unsafe.length ? "warning" : "safe"}`;
      thermalStatus.textContent = unsafe.length
        ? `WARNING: Zone ${unsafe.map((zone) => zone.name).join(", ")} outside safe band. Core stability is draining.`
        : "ALL THREE ZONES SAFE — CORE STABLE";
    }

    const slider = this.campaignControls.querySelector('input[data-action="chute-slider"]');
    if (slider && document.activeElement !== slider) slider.value = String(level.leftChuteSupply);
    const balance = this.campaignControls.querySelector("[data-balance-status]");
    if (balance) {
      const stable = level.leftChuteSupply >= 35 && level.leftChuteSupply <= 65 &&
        level.rightChuteSupply >= 35 && level.rightChuteSupply <= 65;
      const overloaded = level.leftChuteSupply < 25 || level.leftChuteSupply > 75 ||
        level.rightChuteSupply < 25 || level.rightChuteSupply > 75;
      balance.className = `campaign-balance ${stable ? "balanced" : overloaded ? "overloaded" : "warning"}`;
      balance.textContent = stable ? "● BALANCED SUPPLY" : overloaded ? "● OVERLOAD WARNING" : "● SUPPLY OUT OF RANGE";
    }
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
  showLevels(show, unlockedThrough = 1, currentPhase = 1) {
    if (show) {
      const configs = window.SiloGame.PHASE_CONFIGS;
      this.phaseGrid.replaceChildren();
      for (let phase = 1; phase <= 20; phase++) {
        const config = configs[phase];
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.phase = String(phase);
        button.disabled = phase > unlockedThrough;
        button.className = `phase-tile${phase === currentPhase ? " current" : ""}${button.disabled ? " locked" : ""}`;
        button.innerHTML = `<span>LEVEL ${config.level} · PHASE ${phase}</span><strong>${config.title}</strong><small>${config.difficulty}${button.disabled ? " · LOCKED" : ""}</small>`;
        this.phaseGrid.appendChild(button);
      }
    }
    this.levelsModal.classList.toggle("hidden", !show);
  }
  showControl(show) { this.controlModal.classList.toggle("hidden", !show); }
  showPause(show) { this.pauseModal.classList.toggle("hidden", !show); }
  showComplete(show) { this.completeModal.classList.toggle("hidden", !show); }
  showFailed(show) { this.failedModal.classList.toggle("hidden", !show); }

  showResults(level, campaign, totalScore, totalMatches) {
    if (campaign) {
      document.getElementById("complete-title").textContent = campaign.phaseNumber === 20 ? "PHASE 20 COMPLETED!" : `PHASE ${campaign.phaseNumber} COMPLETED!`;
      document.getElementById("result-score").textContent = String(campaign.phaseNumber === 11 ? campaign.score : totalScore);
      document.getElementById("result-matches").textContent = campaign.phaseNumber === 11
        ? `${campaign.matches} / ${campaign.config.matches}`
        : `${totalMatches} successful`;
      document.getElementById("result-temperature").textContent = `${campaign.temperatureHold.toFixed(1)}s stable`;
      document.getElementById("result-core").textContent = `${Math.round(campaign.coreStability)}%`;
      document.getElementById("result-time-label").textContent = campaign.phaseNumber === 11 ? "COMPLETION TIME" : "TIME REMAINING";
      document.getElementById("result-time").textContent = campaign.phaseNumber === 11
        ? `${campaign.elapsedTime.toFixed(1)}s`
        : `${Math.ceil(campaign.timeRemaining)}s`;
      document.getElementById("result-stars-card").classList.toggle("hidden", campaign.phaseNumber !== 11);
      if (campaign.phaseNumber === 11) {
        const stars = campaign.coreStability >= 90 && campaign.timeRemaining >= 60
          ? 3
          : campaign.coreStability >= 70 ? 2 : 1;
        document.getElementById("result-stars").textContent = "★".repeat(stars);
      }
      document.getElementById("btn-next-phase").textContent = campaign.phaseNumber === 11
        ? "CONTINUE TO PHASE 12"
        : campaign.phaseNumber === 20 ? "VIEW FINAL VICTORY" : "UNLOCK NEXT PHASE";
      document.getElementById("btn-complete-replay").textContent = campaign.phaseNumber === 11 ? "RESTART PHASE" : "REPLAY PHASE";
      document.getElementById("phase2-note").classList.add("hidden");
      document.getElementById("btn-view-levels").classList.remove("hidden");
      if (campaign.phaseNumber === 20) {
        document.getElementById("btn-next-phase").textContent = "FINAL VICTORY";
        document.getElementById("btn-view-levels").classList.add("hidden");
      }
    } else {
      document.getElementById("complete-title").textContent = "PHASE 1 COMPLETED!";
      document.getElementById("result-score").textContent = String(level.score);
      document.getElementById("result-matches").textContent = `${level.matches} / 3`;
      document.getElementById("result-temperature").textContent = `${level.temperatureHold.toFixed(1)}s safe`;
      document.getElementById("result-core").textContent = `${Math.round(level.coreStability)}%`;
      document.getElementById("result-time").textContent = `${Math.ceil(level.timeRemaining)}s`;
      document.getElementById("result-time-label").textContent = "TIME REMAINING";
      document.getElementById("result-stars-card").classList.add("hidden");
      document.getElementById("btn-next-phase").textContent = "UNLOCK NEXT PHASE";
      document.getElementById("btn-complete-replay").textContent = "REPLAY PHASE";
      document.getElementById("btn-view-levels").classList.remove("hidden");
    }
  }

  showFinal(totalScore, totalMatches, coreStability) {
    document.getElementById("final-score").textContent = String(totalScore);
    document.getElementById("final-matches").textContent = String(totalMatches);
    const rating = coreStability >= 85 ? "MASTER OPERATOR" : coreStability >= 60 ? "SENIOR OPERATOR" : "CERTIFIED OPERATOR";
    document.getElementById("final-rating").textContent = `${Math.round(coreStability)}% — ${rating}`;
    this.finalModal.classList.remove("hidden");
  }

  hideAll() {
    this.showMenu(false);
    this.showLevels(false);
    this.showTutorial(false);
    this.showControl(false);
    this.showPause(false);
    this.showComplete(false);
    this.showFailed(false);
    this.finalModal.classList.add("hidden");
  }

  refreshObjectives() { this.lastObjectives = ""; }
};
