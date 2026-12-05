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
      else if (action === "conveyor-toggle") this.callbacks.onToggleConveyor();
      else if (action === "conveyor-sync") this.callbacks.onSyncConveyor();
      else if (action === "hopper-route") this.callbacks.onSetHopperDestination(value);
      else if (action === "recovery-channel") this.callbacks.onSelectRecoveryChannel(Number(value));
      else if (action === "recovery-action") this.callbacks.onApplyRecovery(value);
      else if (action === "supply-confirm") this.callbacks.onConfirmSupplyBalance();
      else if (action === "blockage") this.callbacks.onClearBlockage(Number(value));
      else if (action === "pressure") this.callbacks.onAdjustPressure(Number(value));
      else if (action === "emergency-channel") this.callbacks.onSelectEmergencyChannel(Number(value));
      else if (action === "emergency-confirm") this.callbacks.onConfirmEmergencyResponse();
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
    if (campaign && [12, 13, 14].includes(campaign.phaseNumber)) {
      const setMetric = (id, label, value) => {
        const element = document.getElementById(id);
        element.closest(".metric-box").querySelector(".metric-label").textContent = label;
        element.textContent = value;
      };
      if (campaign.phaseNumber === 12) {
        setMetric("hud-matches", "SYNC TASKS", `${campaign.syncTaskIndex}/3`);
        setMetric("hud-kiln", "ZONE TEMPS", campaign.kilnZones.map((zone) => `${zone.name}${Math.round(zone.temperature)}`).join(" "));
        setMetric("hud-chutes", "CONVEYOR", `${Math.round(campaign.conveyorSpeed[0])}→${campaign.syncTargetSpeed}%`);
        setMetric("hud-silos", "CORE TRAVEL", `${Math.round(campaign.conveyorProgress)}%`);
      } else if (campaign.phaseNumber === 13) {
        const hopperPosition = (index) => Math.round(((campaign.hopperPositions[index].x - 260) / 530) * 100);
        setMetric("hud-matches", "ROUTE TASKS", `${campaign.hopperTaskIndex}/4`);
        setMetric("hud-kiln", "FLOW STATUS", `${campaign.flowStable ? "GREEN" : "WARNING"} ${100 - campaign.blockageMeter}%`);
        setMetric("hud-chutes", "HOPPER A", `${hopperPosition(0)}%`);
        setMetric("hud-silos", "HOPPER B", `${hopperPosition(1)}%`);
      } else {
        const event = campaign.recoveryEvents[campaign.recoveryEventIndex];
        const channelStatus = (index) => !campaign.recoveryWarningActive
          ? "GREEN"
          : event.channels.includes(index) ? "WARNING" : event.cautionChannel === index ? "CAUTION" : "GREEN";
        setMetric("hud-matches", "RECOVERY", `${campaign.recoveryEventIndex}/5`);
        setMetric("hud-kiln", "CHANNEL A", channelStatus(0));
        setMetric("hud-chutes", "CHANNEL B", channelStatus(1));
        setMetric("hud-silos", "RESPONSE", campaign.recoveryWarningActive ? `${Math.ceil(campaign.recoveryResponseTimer)}s` : "CLEAR");
      }
    } else if (campaign && campaign.phaseNumber === 15) {
      const setMetric = (id, label, value) => {
        const element = document.getElementById(id);
        element.closest(".metric-box").querySelector(".metric-label").textContent = label;
        element.textContent = value;
      };
      setMetric("hud-matches", "BALANCE TASKS", `${campaign.balanceTaskIndex}/5`);
      setMetric("hud-kiln", "CHUTE A", `${Math.round(campaign.leftChuteSupply)}%`);
      setMetric("hud-chutes", "CHUTE B", `${Math.round(campaign.rightChuteSupply)}%`);
      setMetric("hud-silos", "TOTAL SUPPLY", `${Math.round(campaign.leftChuteSupply + campaign.rightChuteSupply)}%`);
    } else if (campaign && campaign.phaseNumber === 16) {
      const setMetric = (id, label, value) => {
        const element = document.getElementById(id);
        element.closest(".metric-box").querySelector(".metric-label").textContent = label;
        element.textContent = value;
      };
      const tasksComplete = Number(campaign.matches >= campaign.config.matches) +
        Number(campaign.temperatureTaskComplete) +
        Number(campaign.hopperTaskIndex >= campaign.config.hopperTaskCount) +
        Number(campaign.balanceTaskComplete);
      setMetric("hud-matches", "TASK PROGRESS", `${tasksComplete}/4`);
      setMetric("hud-kiln", "ZONE TEMPS", campaign.kilnZones.map((zone) => `${zone.name}${Math.round(zone.temperature)}`).join(" "));
      setMetric("hud-chutes", "OUTPUT A", `${Math.round(campaign.leftChuteSupply)}%`);
      setMetric("hud-silos", "OUTPUT B", `${Math.round(campaign.rightChuteSupply)}%`);
    } else if (campaign && campaign.phaseNumber === 17) {
      const setMetric = (id, label, value) => {
        const element = document.getElementById(id);
        element.closest(".metric-box").querySelector(".metric-label").textContent = label;
        element.textContent = value;
      };
      const stages = Number(campaign.masterMatchCount >= campaign.config.matches) +
        Number(campaign.temperatureHold >= campaign.config.safeSeconds) +
        Number(campaign.balanceTaskComplete);
      setMetric("hud-matches", "MASTER MATCHES", `${campaign.masterMatchCount}/6`);
      setMetric("hud-kiln", "ZONE TEMPS", campaign.kilnZones.map((zone) => `${zone.name}${Math.round(zone.temperature)}`).join(" "));
      setMetric("hud-chutes", "CHUTE A", `${Math.round(campaign.leftChuteSupply)}%`);
      setMetric("hud-silos", `STAGE ${Math.min(3, stages + 1)}/3`, `${stages}/3`);
    } else if (campaign && campaign.phaseNumber >= 18) {
      const setMetric = (id, label, value) => {
        const element = document.getElementById(id);
        element.closest(".metric-box").querySelector(".metric-label").textContent = label;
        element.textContent = value;
      };
      const zoneTemps = campaign.kilnZones.map((zone) => `${zone.name}${Math.round(zone.temperature)}`).join(" ");
      if (campaign.phaseNumber === 18) {
        setMetric("hud-matches", "COLOR MATCHES", `${campaign.matches}/5`);
        setMetric("hud-kiln", "ZONE TEMPS", zoneTemps);
        setMetric("hud-chutes", "PRESSURE", `${Math.round(campaign.pressureStability)}%`);
        setMetric("hud-silos", "PRESSURE HOLD", `${campaign.pressureSafeHold.toFixed(1)}s`);
      } else if (campaign.phaseNumber === 19) {
        const event = campaign.emergencyEvents[campaign.emergencyEventIndex];
        setMetric("hud-matches", "EVENTS", `${campaign.emergencyEventIndex}/5`);
        setMetric("hud-kiln", "ZONE TEMPS", zoneTemps);
        setMetric("hud-chutes", "CHUTES A/B", `${Math.round(campaign.leftChuteSupply)}/${Math.round(campaign.rightChuteSupply)}`);
        setMetric("hud-silos", "RESPONSE / ERRORS", `${Math.ceil(campaign.emergencyResponseTimer)}s / ${campaign.emergencyMistakes}/${campaign.config.mistakeLimit}`);
        if (!event) setMetric("hud-silos", "EVENT STATUS", "ALL CLEAR");
      } else {
        const stages = Number(campaign.sequenceCount >= campaign.config.sequenceCount) +
          Number(campaign.temperatureTaskComplete) +
          Number(campaign.coreProtectionBonusAwarded) +
          Number(campaign.hopperTaskIndex >= campaign.config.hopperTaskCount &&
            campaign.syncTaskIndex >= campaign.config.conveyorTaskCount) +
          Number(campaign.balanceTaskIndex >= campaign.balanceTargets.length) +
          Number(campaign.ultimateFinalHold >= campaign.config.finalHoldSeconds);
        setMetric("hud-matches", "MASTER COLORS", `${campaign.matches}/6`);
        setMetric("hud-kiln", "ZONE TEMPS", zoneTemps);
        setMetric("hud-chutes", "CHUTES A/B", `${Math.round(campaign.leftChuteSupply)}/${Math.round(campaign.rightChuteSupply)}`);
        setMetric("hud-silos", "FINAL STAGES", `${stages}/6`);
      }
    }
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
      document.getElementById("control-title").textContent = `PYROMETER CONTROL // P-${String(campaign.phaseNumber).padStart(2, "0")}`;
      const panelSubtitle = document.querySelector("#control-modal .panel-header .panel-subtitle");
      const panelHint = document.querySelector("#control-modal .control-hint");
      const progressLabel = document.querySelector("#control-modal .match-progress > span");
      if (campaign.phaseNumber === 12) {
        panelSubtitle.textContent = "Protect the core while syncing the conveyor to three kiln zones.";
        panelHint.textContent = "Adjust conveyor speed with the buttons or [←]/[→]. Press SPACE to synchronize; ENTER starts or stops the belt.";
        progressLabel.textContent = "CONVEYOR TASK PROGRESS";
      } else if (campaign.phaseNumber === 13) {
        panelSubtitle.textContent = "Route the moving hoppers and match each target filament.";
        panelHint.textContent = "Choose a hopper route, then match the displayed color with the buttons or [1]–[5] and SPACE.";
        progressLabel.textContent = "COLOR MATCH PROGRESS";
      } else if (campaign.phaseNumber === 14) {
        panelSubtitle.textContent = "Read each virtual channel alert and restore safe flow.";
        panelHint.textContent = "Select warning channels with buttons or [1]/[2], then choose a recovery action.";
        progressLabel.textContent = "RECOVERY EVENT PROGRESS";
      } else if (campaign.phaseNumber === 15) {
        panelSubtitle.textContent = "Balance both chutes to each target and confirm five supply tasks.";
        panelHint.textContent = "Adjust the slider or chute buttons. Keep the two displayed target ranges balanced.";
        progressLabel.textContent = "SUPPLY TASK PROGRESS";
      } else if (campaign.phaseNumber === 16) {
        panelSubtitle.textContent = "Complete color, kiln, hopper, and output tasks in order.";
        panelHint.textContent = "Use [W]/[S] to select a zone, [Q]/[E] to adjust, arrows for colors/supply, and [1]/[2] for hoppers.";
        progressLabel.textContent = "COLOR MATCH PROGRESS";
      } else if (campaign.phaseNumber === 17) {
        panelSubtitle.textContent = "Read the sequence, stabilize three zones, then balance both output chutes.";
        panelHint.textContent = "Choose colors with [1]–[5] or [←]/[→] + SPACE; [W]/[S] selects zones, [Q]/[E] adjusts, arrows balance supply after Stage 2.";
        progressLabel.textContent = "MASTER MATCH PROGRESS";
      } else if (campaign.phaseNumber === 18) {
        panelSubtitle.textContent = "Match five colors, stabilize the kiln, then keep the fictional pressure meter green.";
        panelHint.textContent = "Match colors with [1]–[5] + SPACE. Select zones with [W]/[S], adjust temperatures with [Q]/[E], and use the pressure buttons.";
        progressLabel.textContent = "COLOR MATCH PROGRESS";
      } else if (campaign.phaseNumber === 19) {
        panelSubtitle.textContent = "Identify each highlighted chute and confirm the matching virtual recovery.";
        panelHint.textContent = "Select channels with [1]/[2], adjust supply with [←]/[→], and confirm recovery with SPACE. Use [W]/[S] and [Q]/[E] for kiln zones.";
        progressLabel.textContent = "EMERGENCY EVENT PROGRESS";
      } else if (campaign.phaseNumber === 20) {
        panelSubtitle.textContent = "Complete six colors, stabilize the kiln and core, then run the combined final checks.";
        panelHint.textContent = "Colors: [1]–[5] + SPACE. Zones: [W]/[S], temperature: [Q]/[E]. Route hoppers with [1]/[2], start conveyor with ENTER, sync with SPACE, then balance supply with arrows.";
        progressLabel.textContent = "MASTER SEQUENCE PROGRESS";
      } else {
        panelSubtitle.textContent = "Match the target filament, then safely operate the kiln.";
        panelHint.textContent = "Click a filament to submit, or choose with [1]–[5] / [←] [→] and press SPACE.";
        progressLabel.textContent = "MATCHING PROGRESS";
      }
      const targetLabel = document.querySelector("#target-card .metric-label");
      if (campaign.phaseNumber === 12) {
        targetLabel.textContent = "CONVEYOR TARGET";
        document.getElementById("target-color").textContent = `${campaign.syncTargetSpeed}%`;
        document.getElementById("target-card").dataset.color = "yellow";
      } else if (campaign.phaseNumber === 14) {
        const event = campaign.recoveryEvents[campaign.recoveryEventIndex];
        const channels = campaign.recoveryWarningActive && event
          ? event.channels.map((index) => String.fromCharCode(65 + index)).join(" + ")
          : "CLEAR";
        targetLabel.textContent = "PYROMETER WARNING";
        document.getElementById("target-color").textContent = campaign.recoveryWarningActive && event ? `${channels} · ${event.type}` : "FLOW GREEN";
        document.getElementById("target-card").dataset.color = !campaign.recoveryWarningActive
          ? "green"
          : event.channels.length > 1 ? "yellow" : event.channels[0] === 0 ? "red" : "orange";
      } else if (campaign.phaseNumber === 15) {
        const target = campaign.balanceTargets[Math.min(campaign.balanceTaskIndex, campaign.balanceTargets.length - 1)];
        targetLabel.textContent = "CHUTE BALANCE TARGET";
        document.getElementById("target-color").textContent = `A ${target}% · B ${100 - target}%`;
        document.getElementById("target-card").dataset.color = "yellow";
      } else if (campaign.phaseNumber === 19) {
        const event = campaign.emergencyEvents[campaign.emergencyEventIndex];
        targetLabel.textContent = "VIRTUAL CHUTE WARNING";
        document.getElementById("target-color").textContent = event
          ? `${event.description} · A ${event.target}% / B ${100 - event.target}%`
          : "ALL WARNINGS CLEARED";
        document.getElementById("target-card").dataset.color = event ? "red" : "green";
      } else {
        targetLabel.textContent = "TARGET FILAMENT";
        document.getElementById("target-color").textContent = campaign.targetColors.length
          ? campaign.targetColors.map((color, index) => index === campaign.sequenceIndex ? `[${color.toUpperCase()}]` : color.toUpperCase()).join(" → ")
          : campaign.targetColor.toUpperCase();
        document.getElementById("target-card").dataset.color = campaign.targetColors.length
          ? campaign.targetColors[campaign.sequenceIndex]
          : campaign.targetColor;
      }
      document.getElementById("control-feedback").textContent = campaign.feedback;
      const required = campaign.phaseNumber === 12 ? campaign.config.conveyorTaskCount
        : campaign.phaseNumber === 14 ? campaign.config.recoveryEventCount
          : campaign.phaseNumber === 15 ? campaign.balanceTargets.length
            : campaign.phaseNumber === 19 ? campaign.config.emergencyEventCount
              : campaign.config.matches || campaign.config.sequenceCount || 3;
      const progress = campaign.phaseNumber === 12 ? campaign.syncTaskIndex
        : campaign.phaseNumber === 14 ? campaign.recoveryEventIndex
          : campaign.phaseNumber === 15 ? campaign.balanceTaskIndex
            : campaign.phaseNumber === 19 ? campaign.emergencyEventIndex
            : campaign.phaseNumber === 17 ? campaign.masterMatchCount
          : campaign.matches;
      document.getElementById("panel-matches").textContent = `${progress} / ${required}`;
      document.getElementById("match-progress-fill").style.width = `${Math.min(100, progress / required * 100)}%`;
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
      const lit = ["sequence", "master", "pressure", "ultimate"].includes(features) &&
        (level.sequenceLit.includes(color) || (level.sequenceCompleteFlash > 0 && level.lastCompletedSequence.includes(color)));
      const colorsComplete = ["coreGuard", "hoppers", "combinedControl"].includes(features)
        ? level.matches >= config.matches
        : features === "master" && level.phaseNumber === 17
          ? level.masterMatchCount >= config.matches
          : ["pressure", "ultimate"].includes(features)
            ? level.matches >= config.matches
          : false;
      const colorStageLocked = level.phaseNumber === 18 && !level.temperatureTaskComplete;
      const disabled = colorsComplete || colorStageLocked;
      return `<button type="button" class="campaign-color color-${color}${level.selectedColor === color ? " selected" : ""}${lit ? " lit" : ""}" data-action="color" data-value="${color}" ${disabled ? "disabled" : ""}>${colorLabels[color]}</button>`;
    }).join("");
    const zonesUnlocked = features === "combinedControl"
      ? level.matches >= config.matches
      : features === "master" && level.phaseNumber === 17
        ? level.masterMatchCount >= config.matches
        : features === "ultimate"
        ? level.sequenceCount >= config.sequenceCount
        : true;
    const zones = level.kilnZones.map((zone, index) => `<div class="campaign-zone"><button type="button" data-action="zone" data-value="${index}" class="${index === level.activeZone ? "active" : ""}" ${zonesUnlocked ? "" : "disabled"}>ZONE ${zone.name}: <span data-zone-temperature="${index}"></span> / TARGET <span data-zone-target="${index}"></span> · SAFE ${zone.safeMin}–${zone.safeMax} ${unit}</button>${features === "zones" ? `<button type="button" data-action="zone-toggle" data-value="${index}" class="${zone.active ? "active" : ""}">${zone.active ? "PAUSE" : "ACTIVATE"} ZONE ${zone.name}</button>` : ""}</div>`).join("");
    const silos = level.siloActive.map((active, index) => `<button type="button" data-action="silo" data-value="${index}">SILO ${index === 0 ? "A" : "B"}: ${active ? "ACTIVE" : "STANDBY"}</button>`).join("");
    const blockages = level.blockageStatus.map((blocked, index) => `<button type="button" data-action="blockage" data-value="${index}" ${blocked ? "" : "disabled"}>${features === "auger" ? "AUGER RESET" : `ROUTE ${index + 1}: ${blocked ? "RESET BLOCKAGE" : "FLOW RESTORED"}`}</button>`).join("");
    const supplyUnlocked = features === "combinedControl"
      ? level.hopperTaskIndex >= config.hopperTaskCount
      : features === "master" && level.phaseNumber === 17
        ? level.temperatureTaskComplete
        : features === "ultimate"
          ? level.hopperTaskIndex >= config.hopperTaskCount && level.syncTaskIndex >= config.conveyorTaskCount
        : true;
    const chuteLabels = ["supplyTasks", "combinedControl", "master", "emergency", "ultimate"].includes(features) ? ["CHUTE A", "CHUTE B"] : ["LEFT CHUTE", "RIGHT CHUTE"];
    const chuteControls = `<div class="campaign-row"><span>${chuteLabels[0]} <span data-chute-level="left"></span>%</span><button data-action="chute" data-value="left:-5" ${supplyUnlocked ? "" : "disabled"}>−</button><button data-action="chute" data-value="left:5" ${supplyUnlocked ? "" : "disabled"}>+</button></div><div class="campaign-row"><span>${chuteLabels[1]} <span data-chute-level="right"></span>%</span><button data-action="chute" data-value="right:-5" ${supplyUnlocked ? "" : "disabled"}>−</button><button data-action="chute" data-value="right:5" ${supplyUnlocked ? "" : "disabled"}>+</button></div>`;
    const chuteSlider = ["distribution", "supplyTasks", "combinedControl", "master", "emergency", "ultimate"].includes(features)
      ? `<label class="campaign-slider-label" for="chute-distribution">${features === "distribution" ? "LEFT / RIGHT DISTRIBUTION" : "CHUTE A / B DISTRIBUTION"} <input id="chute-distribution" type="range" min="0" max="100" step="5" value="${level.leftChuteSupply}" data-action="chute-slider" aria-label="Chute A supply percentage" ${supplyUnlocked ? "" : "disabled"}><span><span data-chute-level="left"></span>% / <span data-chute-level="right"></span>%${features === "distribution" ? "" : ` · TOTAL <span data-total-supply></span>%`}</span></label><p class="campaign-balance" data-balance-status aria-live="polite"></p><p>Keep both indicators inside their displayed safe ranges.</p>`
      : "";
    const conveyorControls = level.conveyorSpeed.slice(0, ["conveyorSync", "ultimate"].includes(features) ? 1 : level.conveyorSpeed.length).map((speed, index) => `<div class="campaign-row"><span>CONVEYOR ${index + 1} <span data-conveyor-speed="${index}"></span>%</span><button data-action="conveyor" data-value="${index}:-5">−</button><button data-action="conveyor" data-value="${index}:5">+</button></div>`).join("");
    const hopperTask = level.hopperRoutePlan[level.hopperTaskIndex];
    const recoveryEvent = level.recoveryEvents[level.recoveryEventIndex];
    const emergencyEvent = level.emergencyEvents[level.emergencyEventIndex];
    const phase15Target = level.balanceTargets[Math.min(level.balanceTaskIndex, level.balanceTargets.length - 1)];
    const recoveryActionLabels = { reset: "RESET VIRTUAL FLOW", balance: "REBALANCE FLOW", clear: "CLEAR SIMULATED PATH" };
    const recoveryChannelMarkup = [0, 1].map((index) => {
      const activeWarning = level.recoveryWarningActive && recoveryEvent;
      const status = !activeWarning ? "FLOW GREEN"
        : recoveryEvent.channels.includes(index) ? `WARNING · ${recoveryEvent.type}`
          : recoveryEvent.cautionChannel === index ? "CAUTION" : "FLOW GREEN";
      const selected = level.recoverySelectedChannels.includes(index);
      const disabled = !level.recoveryWarningActive || selected;
      return `<button type="button" data-action="recovery-channel" data-value="${index}" class="${selected ? "active" : ""}" ${disabled ? "disabled" : ""}>CHANNEL ${String.fromCharCode(65 + index)} · <span data-channel-status="${index}">${status}</span></button>`;
    }).join("");
    const recoveryReady = recoveryEvent && level.recoverySelectedChannels.length === recoveryEvent.channels.length;
    const recoveryActions = ["reset", "balance", "clear"].map((action) =>
      `<button type="button" data-action="recovery-action" data-value="${action}" ${!level.recoveryWarningActive || !recoveryReady ? "disabled" : ""}>${recoveryActionLabels[action]}</button>`
    ).join("");
    const hopperRoutes = [0, 1].flatMap((hopper) => ["left", "right"].map((destination) => {
      const complete = level.hopperTaskIndex >= level.config.hopperTaskCount;
      const available = !["combinedControl", "ultimate"].includes(features) ||
        level.temperatureTaskComplete && (features !== "ultimate" || level.sequenceCount >= config.sequenceCount);
      return `<button type="button" data-action="hopper-route" data-value="${hopper}:${destination}" ${complete || !available ? "disabled" : ""}>HOPPER ${String.fromCharCode(65 + hopper)} → ${destination.toUpperCase()} BAY</button>`;
    })).join("");
    const zoneControls = `<div class="campaign-row"><span>TARGET ZONE ${level.kilnZones[level.activeZone].name}: <span data-active-zone-target></span> ${unit}</span><button data-action="temperature" data-value="-5" ${zonesUnlocked ? "" : "disabled"}>− TEMP</button><button data-action="temperature" data-value="5" ${zonesUnlocked ? "" : "disabled"}>+ TEMP</button></div>`;
    const zoneControlExtended = ["pressure", "emergency", "ultimate"].includes(features)
      ? `<div class="campaign-section"><strong>THREE-ZONE KILN CONTROL</strong>${zones}<div class="campaign-row"><button data-action="kiln" ${zonesUnlocked ? "" : "disabled"}>${level.kilnActive ? "PAUSE KILN" : "ACTIVATE KILN"}</button>${zoneControls}</div><p>Safe bands: ${level.kilnZones.map((zone) => `${zone.name} ${zone.safeMin}–${zone.safeMax}`).join(" · ")} ${unit}</p><p>All zones safe together: <span data-temperature-hold></span> / ${config.safeSeconds}s</p><p class="campaign-zone-status" data-thermal-status aria-live="polite"></p></div>`
      : "";
    const pressurePanel = ["pressure", "ultimate"].includes(features)
      ? `<div class="campaign-section"><strong>FICTIONAL PRESSURE STABILITY · SAFE ${config.pressureSafeMin}–${config.pressureSafeMax}%</strong><p>STABILITY <strong data-pressure-value></strong>% · GREEN HOLD <span data-pressure-hold></span> / ${config.pressureHoldSeconds}s</p><div class="flow-meter"><div data-pressure-fill></div></div><div class="campaign-row"><button data-action="pressure" data-value="-5">− PRESSURE</button><button data-action="pressure" data-value="5">+ PRESSURE</button></div><p class="campaign-zone-status" data-pressure-status aria-live="polite"></p></div>`
      : "";
    const emergencyChannels = [0, 1].map((index) => {
      const activeWarning = emergencyEvent && emergencyEvent.channels.includes(index);
      const caution = emergencyEvent && emergencyEvent.cautionChannel === index;
      const selected = level.emergencySelectedChannels.includes(index);
      const status = !emergencyEvent ? "FLOW GREEN"
        : activeWarning ? emergencyEvent.description
          : caution ? "CAUTION · FLOW SHIFT" : "FLOW GREEN";
      return `<button type="button" data-action="emergency-channel" data-value="${index}" class="${selected ? "active" : ""}" ${!emergencyEvent || selected ? "disabled" : ""}>CHUTE ${String.fromCharCode(65 + index)} · <span>${status}</span></button>`;
    }).join("");
    const emergencyPanel = features === "emergency"
      ? `<div class="campaign-section"><strong>VIRTUAL CHUTE EMERGENCY · EVENT ${Math.min(level.emergencyEventIndex + 1, config.emergencyEventCount)}/${config.emergencyEventCount}</strong><p class="campaign-warning" role="status" data-emergency-warning></p>${emergencyChannels}${chuteSlider}${chuteControls}<button data-action="emergency-confirm" ${!emergencyEvent || level.emergencySelectedChannels.length !== emergencyEvent.channels.length ? "disabled" : ""}>CONFIRM VIRTUAL RECOVERY</button><p class="campaign-zone-status" data-emergency-feedback aria-live="polite">${level.emergencyFeedback}</p><p>MISTAKES ${level.emergencyMistakes}/${config.mistakeLimit} · OVERLOAD <span data-overload-value></span>%</p><div class="flow-meter"><div data-emergency-overload></div></div></div>`
      : "";
    const phase20Stages = [
      `1 · COLORS ${level.matches}/${config.matches}`,
      `2 · KILN <span data-ultimate-kiln></span>/${config.safeSeconds}s`,
      `3 · CORE <span data-core-hold></span>/${config.coreProtectionSeconds}s`,
      `4 · HOPPERS / BELT <span data-ultimate-hopper></span>`,
      `5 · OUTPUT <span data-ultimate-output></span>`,
      `6 · FINAL HOLD <span data-ultimate-final></span>/${config.finalHoldSeconds}s`
    ].map((text, index) => `<div class="stage-progress"><span>${text}</span><div><i data-stage-fill="${index}"></i></div></div>`).join("");
    const phase20Panel = features === "ultimate"
      ? `<div class="campaign-section"><strong>FINAL CAMPAIGN · SIX STAGES</strong>${phase20Stages}<p class="campaign-zone-status ${level.thermalWarning || level.pressureWarning ? "warning" : "safe"}">${level.thermalWarning || level.pressureWarning ? "WARNING — RESTORE SAFE READINGS" : "PYROMETER READINGS STABLE"}</p><p>CORE STABILITY <span data-phase20-core></span>% · VIRTUAL BLOCKAGES ${level.blockageStatus.filter((blocked) => !blocked).length}/${config.blockageCount}</p></div><div class="campaign-section"><strong>HOPPER ROUTES · ${level.hopperTaskIndex}/${config.hopperTaskCount}</strong><p data-hopper-task>${hopperTask ? `TASK ${level.hopperTaskIndex + 1}/${config.hopperTaskCount} · ROUTE HOPPER ${String.fromCharCode(65 + hopperTask.hopper)} TO ${hopperTask.destination.toUpperCase()} BAY` : "ALL HOPPER ROUTES COMPLETE"}</p>${hopperRoutes}<p>HOPPER A <span data-hopper-position="0"></span>% · HOPPER B <span data-hopper-position="1"></span>%</p></div><div class="campaign-section"><strong>CONVEYOR SYNC · ${level.syncTaskIndex}/${config.conveyorTaskCount} · TARGET ${level.syncTargetSpeed}%</strong>${conveyorControls}<div class="campaign-row"><button data-action="conveyor-toggle" ${level.hopperTaskIndex < config.hopperTaskCount || !level.temperatureTaskComplete ? "disabled" : ""}>${level.conveyorActive ? "STOP CONVEYOR" : "START CONVEYOR"}</button><button data-action="conveyor-sync" ${level.hopperTaskIndex < config.hopperTaskCount || !level.temperatureTaskComplete ? "disabled" : ""}>SYNCHRONIZE</button></div><p class="campaign-status" data-sync-status>${level.conveyorStatus}</p></div><div class="campaign-section"><strong>DUAL OUTPUT TASK · ${level.balanceTaskIndex}/${level.balanceTargets.length} · TARGET A ${level.balanceTargetSupply}% / B ${100 - level.balanceTargetSupply}%</strong>${chuteSlider}${chuteControls}<button data-action="supply-confirm" ${!supplyUnlocked ? "disabled" : ""}>CONFIRM OUTPUT BALANCE</button><p class="campaign-balance" data-balance-status aria-live="polite"></p></div>`
      : "";
    const showColors = ["intro", "sequence", "master", "rapid", "coreGuard", "pressure"].includes(features) ||
      ["dualSilo", "auger", "hoppers", "combinedControl", "dualOutput", "combined", "ultimate"].includes(features);
    const matchesText = features === "emergency"
      ? `VIRTUAL EVENT ${Math.min(level.emergencyEventIndex + 1, config.emergencyEventCount)}/${config.emergencyEventCount} · ${emergencyEvent ? emergencyEvent.description : "ALL CLEAR"}`
      : features === "pressure" && level.phaseNumber === 18
        ? `PRESSURE TRAINING · COLOR MATCHES ${level.matches}/${config.matches} · SAFE HOLD ${level.pressureSafeHold.toFixed(1)}s`
        : features === "ultimate"
          ? level.targetColors.length
            ? `MASTER SEQUENCE · STEP ${level.sequenceIndex + 1}/${level.targetColors.length} · ${level.matches}/${config.matches} MATCHES`
            : `MASTER SEQUENCE COMPLETE · FINAL STAGES ${level.ultimateStageBonuses.filter(Boolean).length}/6`
      : features === "conveyorSync"
      ? `TARGET SPEED ${level.syncTargetSpeed}% · ZONE ${Math.min(level.syncTaskIndex + 1, config.conveyorTaskCount)}/${config.conveyorTaskCount}`
      : features === "blockage"
      ? `VIRTUAL WARNING ${Math.min(level.recoveryEventIndex + 1, config.recoveryEventCount)}/${config.recoveryEventCount}`
      : features === "supplyTasks"
        ? `BALANCE TASK ${Math.min(level.balanceTaskIndex + 1, config.balanceTargets.length)}/${config.balanceTargets.length} · TARGET A ${phase15Target}% / B ${100 - phase15Target}%`
      : level.targetColors.length
        ? `PATTERN ${level.sequenceCount + 1}/${config.sequenceCount} · STEP ${level.sequenceIndex + 1}/${level.targetColors.length}`
        : `TARGET ${level.targetColor.toUpperCase()} · MATCHES ${level.matches}/${config.matches || 3}`;
    const zoneControl = zoneControlExtended || (features === "zones"
      ? `<div class="campaign-section"><strong>INDEPENDENT KILN ZONES</strong>${zones}${zoneControls}<p>Activate each zone and hold it within its own safe band for ${config.safeSeconds}s.</p></div>`
      : level.phaseNumber === 11
        ? `<div class="campaign-section"><strong>THREE-ZONE KILN CONTROL</strong>${zones}<div class="campaign-row"><button data-action="kiln">${level.kilnActive ? "PAUSE KILN" : "ACTIVATE KILN"}</button>${zoneControls}</div><p>Safe bands: A 100–120 °C · B 140–160 °C · C 180–200 °C</p><p>All zones safe together: <span data-temperature-hold></span> / ${config.safeSeconds}s</p><p class="campaign-zone-status" data-thermal-status aria-live="polite"></p></div>`
      : features === "conveyorSync"
        ? `<div class="campaign-section"><strong>THREE-ZONE KILN CONTROL</strong>${zones}<div class="campaign-row"><button data-action="kiln">${level.kilnActive ? "PAUSE KILN" : "ACTIVATE KILN"}</button>${zoneControls}</div><p>Safe bands: A 100–120 °C · B 140–160 °C · C 180–200 °C</p><p>Safe hold bonus: <span data-temperature-hold></span> / ${config.safeSeconds}s</p></div>`
      : ["combinedControl", "master"].includes(features)
        ? `<div class="campaign-section"><strong>THREE-ZONE KILN CONTROL</strong>${zones}<div class="campaign-row"><button data-action="kiln" ${zonesUnlocked ? "" : "disabled"}>${level.kilnActive ? "PAUSE KILN" : "ACTIVATE KILN"}</button>${zoneControls}</div><p>Safe bands: A 100–120 °C · B 140–160 °C · C 180–200 °C</p><p>All zones safe together: <span data-temperature-hold></span> / ${config.safeSeconds}s</p><p class="campaign-zone-status" data-thermal-status aria-live="polite"></p></div>`
      : level.kilnZones.length && !["distribution", "supplyTasks", "hoppers", "blockage"].includes(features)
          ? `<div class="campaign-section"><strong>KILN ZONES</strong>${zones}<div class="campaign-row"><button data-action="kiln">${level.kilnActive ? "PAUSE KILN" : "ACTIVATE KILN"}</button>${zoneControls}</div><p>Safe range: 90–110 °C · Hold: <span data-temperature-hold></span> / ${config.safeSeconds || 5}s</p></div>`
        : "");
    const phase12Panel = features === "conveyorSync"
      ? `<div class="campaign-section"><strong>CORE CONVEYOR · TARGET <span data-sync-target></span>%</strong>${conveyorControls}<div class="campaign-row"><button data-action="conveyor-toggle">${level.conveyorActive ? "STOP CONVEYOR" : "START CONVEYOR"}</button><button data-action="conveyor-sync">SYNCHRONIZE ZONE</button></div><p>Zone progress: ${level.syncTaskIndex}/${config.conveyorTaskCount} · Core travel: <span data-core-travel></span>%</p><div class="flow-meter"><div data-core-travel-fill></div></div><p class="campaign-status" data-sync-status>${level.conveyorStatus}</p></div>`
      : "";
    const phase13Panel = features === "hoppers"
      ? `<div class="campaign-section"><strong>HOPPER POSITIONS</strong><p>HOPPER A: <span data-hopper-position="0"></span>% · HOPPER B: <span data-hopper-position="1"></span>%</p><p data-hopper-task>${hopperTask ? `TASK ${level.hopperTaskIndex + 1}/4 · ROUTE HOPPER ${String.fromCharCode(65 + hopperTask.hopper)} TO ${hopperTask.destination.toUpperCase()} BAY` : "ALL HOPPER ROUTES COMPLETE"}</p>${hopperRoutes}<p>COLOR MATCHES: ${level.matches}/${config.matches}</p><p>SIMULATED FLOW: <span data-flow-status></span></p><div class="flow-meter"><div data-flow-fill></div></div><p>Virtual blockage: <span data-blockage-value></span>%</p></div>`
      : "";
    const phase14Panel = features === "blockage"
      ? `<div class="campaign-section"><strong>VIRTUAL FLOW RECOVERY · EVENT ${Math.min(level.recoveryEventIndex + 1, config.recoveryEventCount)}/${config.recoveryEventCount}</strong><p class="campaign-warning" data-recovery-warning>${level.recoveryWarningActive ? `${recoveryEvent.type}: select the warning channel, then its matching recovery.` : "ALL CLEAR — both channels stable."}</p><p>Response window: <span data-recovery-time>${Math.ceil(level.recoveryResponseTimer)}</span>s</p>${recoveryChannelMarkup}<p>RECOVERY OPTIONS</p>${recoveryActions}<p class="campaign-zone-status" data-recovery-feedback aria-live="polite">${level.recoveryFeedback}</p><p>Virtual blockage meter: <span data-blockage-value></span>%</p><div class="flow-meter"><div data-blockage-fill></div></div></div>`
      : "";
    const phase15Panel = features === "supplyTasks"
      ? `<div class="campaign-section"><strong>OUTPUT DISTRIBUTION · TASK ${Math.min(level.balanceTaskIndex + 1, config.balanceTargets.length)}/${config.balanceTargets.length}</strong><p>CHUTE A TARGET ${Math.max(0, phase15Target - 5)}–${Math.min(100, phase15Target + 5)}% · CHUTE B TARGET ${95 - phase15Target}–${105 - phase15Target}%</p>${chuteSlider}${chuteControls}<p>COLLECTED · A <span data-collection-count="0"></span> · B <span data-collection-count="1"></span></p><p>OVERLOAD · A <span data-chute-overload="0"></span>% · B <span data-chute-overload="1"></span>%</p><div class="campaign-row"><button data-action="supply-confirm">CONFIRM BALANCE</button></div><p>Safe hold: <span data-balance-hold></span> / ${config.safeSeconds}s</p><div class="flow-meter"><div data-overload-a-fill></div></div><div class="flow-meter"><div data-overload-b-fill></div></div></div>`
      : "";
    const phase16Panel = features === "combinedControl"
      ? `<div class="campaign-section"><strong>HOPPER TASKS · ${level.hopperTaskIndex}/${config.hopperTaskCount}</strong><p data-hopper-task>${hopperTask ? `TASK ${level.hopperTaskIndex + 1}/2 · ROUTE HOPPER ${String.fromCharCode(65 + hopperTask.hopper)} TO ${hopperTask.destination.toUpperCase()} BAY` : "HOPPER TASKS COMPLETE"}</p>${hopperRoutes}<p class="campaign-zone-status ${level.flowStable ? "safe" : "warning"}" data-combined-flow>CRITICAL OVERLOAD ${Math.round(level.overloadMeter)}% · ${level.flowStable ? "FLOW STABLE" : "FLOW WARNING"}</p></div><div class="campaign-section"><strong>DUAL OUTPUT BALANCE · ${supplyUnlocked ? "ACTIVE" : "UNLOCKS AFTER BOTH HOPPER TASKS"}</strong>${chuteSlider}${chuteControls}<p>Chute A/B target: 35–65% each · Stable hold: <span data-output-hold></span> / 3s</p><div class="flow-meter"><div data-overload-fill></div></div></div><div class="campaign-section"><strong>INDUSTRIAL TASK STAGES</strong>${`<div class="stage-progress"><span>1 · COLORS ${level.matches}/${config.matches}</span><div><i data-stage-fill="0"></i></div></div><div class="stage-progress"><span>2 · KILN ${level.temperatureHold.toFixed(1)}/${config.safeSeconds}s</span><div><i data-stage-fill="1"></i></div></div><div class="stage-progress"><span>3 · HOPPERS ${level.hopperTaskIndex}/${config.hopperTaskCount}</span><div><i data-stage-fill="2"></i></div></div><div class="stage-progress"><span>4 · OUTPUT ${level.outputStableHold.toFixed(1)}/3s</span><div><i data-stage-fill="3"></i></div></div>`}</div>`
      : "";
    const phase17Panel = features === "master" && level.phaseNumber === 17
      ? `<div class="campaign-section"><strong>MASTER PYROMETER STAGES</strong><div class="stage-progress"><span>STAGE 1 · COLORS ${level.masterMatchCount}/${config.matches}</span><div><i data-stage-fill="0"></i></div></div><div class="stage-progress"><span>STAGE 2 · SAFE KILN ${level.temperatureHold.toFixed(1)}/${config.safeSeconds}s</span><div><i data-stage-fill="1"></i></div></div><div class="stage-progress"><span>STAGE 3 · OUTPUT ${level.outputStableHold.toFixed(1)}/3s</span><div><i data-stage-fill="2"></i></div></div><p class="campaign-zone-status ${level.thermalWarning ? "warning" : "safe"}" data-master-warning>${level.thermalWarning ? "TEMPERATURE WARNING — RESTORE SAFE READINGS" : "PYROMETER READINGS STABLE"}</p>${chuteSlider}${chuteControls}<p>Chute A/B safe range: 35–65% · Core <span data-master-core></span>% · Overload <span data-overload-value></span>%</p><div class="flow-meter"><div data-overload-fill></div></div></div>`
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
    const showConveyorControls = features === "conveyorSync" ||
      (level.phaseNumber < 6 || level.phaseNumber > 11) && level.conveyorSpeed.length > 1 &&
      ["conveyors", "combined", "ultimate"].includes(features);
    const legacyConveyorPanel = features !== "conveyorSync" && features !== "ultimate" && showConveyorControls
      ? `<div class="campaign-section"><strong>CONVEYOR SYNCHRONIZATION</strong>${conveyorControls}</div>`
      : "";
    const markup = `<p class="campaign-instruction">${config.title} // ${config.difficulty}</p><p class="campaign-target">${matchesText}</p>${phase11Hint}${rapidMetrics}${showColors ? `<div class="campaign-color-grid">${colorButtons}</div>` : ""}${zoneControl}${phase12Panel}${phase13Panel}${phase14Panel}${phase15Panel}${phase16Panel}${phase17Panel}${emergencyPanel}${phase20Panel}${pressurePanel}${features === "distribution" ? `<div class="campaign-section"><strong>SUPPLY BALANCE (TOTAL 100%)</strong>${chuteSlider}${chuteControls}<p>Balanced hold: <span data-distribution-hold></span> / ${config.safeSeconds || 10}s</p></div>` : ""}${!["distribution", "emergency", "ultimate"].includes(features) && level.isDistributionPhase() ? `<div class="campaign-section"><strong>SUPPLY BALANCE</strong>${chuteControls}<p>Balanced hold: <span data-distribution-hold></span> / ${config.safeSeconds || 10}s</p></div>` : ""}${level.siloActive.length > 1 && ["dualSilo", "combined"].includes(features) ? `<div class="campaign-section"><strong>INDEPENDENT SILOS</strong>${silos}</div>` : ""}${level.blockageStatus.length ? `<div class="campaign-section"><strong>${features === "auger" ? "AUGER SUPPLY RESET" : features === "ultimate" ? "VIRTUAL BLOCKAGE CLEARANCE" : "SUPPLY BLOCKAGES"}</strong>${blockages}</div>` : ""}${legacyConveyorPanel}${distributionWarning}<p class="campaign-status">${level.feedback}</p>`;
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
    setText("[data-sync-target]", level.syncTargetSpeed);
    setText("[data-core-travel]", Math.round(level.conveyorProgress));
    setText("[data-hopper-position='0']", Math.round(((level.hopperPositions[0] ? level.hopperPositions[0].x : 260) - 260) / 530 * 100));
    setText("[data-hopper-position='1']", Math.round(((level.hopperPositions[1] ? level.hopperPositions[1].x : 260) - 260) / 530 * 100));
    setText("[data-flow-status]", level.flowStable ? "GREEN" : "WARNING");
    setText("[data-blockage-value]", Math.round(level.blockageMeter));
    setText("[data-recovery-time]", Math.ceil(level.recoveryResponseTimer));
    setText("[data-recovery-feedback]", level.recoveryFeedback);
    setText("[data-sync-status]", level.conveyorStatus);
    setText("[data-total-supply]", Math.round(level.leftChuteSupply + level.rightChuteSupply));
    setText("[data-collection-count='0']", level.collectionCounters[0].toFixed(1));
    setText("[data-collection-count='1']", level.collectionCounters[1].toFixed(1));
    setText("[data-chute-overload='0']", Math.round(level.chuteOverload[0]));
    setText("[data-chute-overload='1']", Math.round(level.chuteOverload[1]));
    setText("[data-balance-hold]", level.balanceHold.toFixed(1));
    setText("[data-output-hold]", level.outputStableHold.toFixed(1));
    setText("[data-master-core]", Math.round(level.coreStability));
    setText("[data-overload-value]", Math.round(level.overloadMeter));
    setText("[data-pressure-value]", Math.round(level.pressureStability));
    setText("[data-pressure-hold]", level.pressureSafeHold.toFixed(1));
    setText("[data-emergency-feedback]", level.emergencyFeedback);
    setText("[data-phase20-core]", Math.round(level.coreStability));
    setText("[data-ultimate-kiln]", level.temperatureHold.toFixed(1));
    setText("[data-core-hold]", level.coreProtectionHold.toFixed(1));
    setText("[data-ultimate-hopper]", `${level.hopperTaskIndex}/${level.config.hopperTaskCount} · ${level.syncTaskIndex}/${level.config.conveyorTaskCount}`);
    setText("[data-ultimate-output]", `${level.balanceTaskIndex}/${level.balanceTargets.length}`);
    setText("[data-ultimate-final]", level.ultimateFinalHold.toFixed(1));
    setText("[data-emergency-warning]", level.emergencyEvents[level.emergencyEventIndex]
      ? `${level.emergencyEvents[level.emergencyEventIndex].description} · RESPOND WITHIN ${Math.ceil(level.emergencyResponseTimer)}s`
      : "ALL VIRTUAL WARNINGS CLEARED");
    const fillStyle = (selector, value) => {
      const element = this.campaignControls.querySelector(selector);
      if (element) element.style.width = `${Math.max(0, Math.min(100, value))}%`;
    };
    fillStyle("[data-core-travel-fill]", level.conveyorProgress);
    fillStyle("[data-flow-fill]", 100 - level.blockageMeter);
    fillStyle("[data-blockage-fill]", level.blockageMeter);
    fillStyle("[data-overload-a-fill]", level.chuteOverload[0]);
    fillStyle("[data-overload-b-fill]", level.chuteOverload[1]);
    fillStyle("[data-overload-fill]", level.overloadMeter);
    fillStyle("[data-pressure-fill]", level.pressureStability);
    fillStyle("[data-emergency-overload]", level.overloadMeter);
    const stageProgress = level.phaseNumber === 16
      ? [
          level.matches / level.config.matches * 100,
          level.temperatureHold / level.config.safeSeconds * 100,
          level.hopperTaskIndex / level.config.hopperTaskCount * 100,
          level.outputStableHold / 3 * 100
        ]
      : level.phaseNumber === 17
        ? [
            level.masterMatchCount / level.config.matches * 100,
            level.temperatureHold / level.config.safeSeconds * 100,
            level.outputStableHold / 3 * 100
          ]
        : level.phaseNumber === 20
          ? [
              level.matches / level.config.matches * 100,
              level.temperatureHold / level.config.safeSeconds * 100,
              level.coreProtectionHold / level.config.coreProtectionSeconds * 100,
              Math.min(level.hopperTaskIndex / level.config.hopperTaskCount,
                level.syncTaskIndex / level.config.conveyorTaskCount) * 100,
              level.balanceTaskIndex / level.balanceTargets.length * 100,
              level.ultimateFinalHold / level.config.finalHoldSeconds * 100
            ]
        : [];
    stageProgress.forEach((value, index) => fillStyle(`[data-stage-fill="${index}"]`, value));
    const flowStatus = this.campaignControls.querySelector("[data-flow-status]");
    if (flowStatus) flowStatus.className = level.flowStable ? "safe" : "warning";
    const blockageFill = this.campaignControls.querySelector("[data-blockage-fill]");
    if (blockageFill) blockageFill.classList.toggle("critical", level.blockageMeter >= 60);
    const syncStatus = this.campaignControls.querySelector("[data-sync-status]");
    if (syncStatus) syncStatus.className = `campaign-status ${level.conveyorActive && level.conveyorSpeed[0] > level.syncTargetSpeed + 10 ? "warning" : ""}`;

    const thermalStatus = this.campaignControls.querySelector("[data-thermal-status]");
    if (thermalStatus) {
      const unsafe = level.kilnZones.filter((zone) => !level.isSafe(zone));
      thermalStatus.className = `campaign-zone-status ${unsafe.length ? "warning" : "safe"}`;
      thermalStatus.textContent = unsafe.length
        ? `WARNING: Zone ${unsafe.map((zone) => zone.name).join(", ")} outside safe band. Core stability is draining.`
        : "ALL THREE ZONES SAFE — CORE STABLE";
    }
    const pressureStatus = this.campaignControls.querySelector("[data-pressure-status]");
    if (pressureStatus) {
      pressureStatus.className = `campaign-zone-status ${level.isPressureSafe() ? "safe" : "warning"}`;
      pressureStatus.textContent = level.isPressureSafe()
        ? "FICTIONAL PRESSURE STABILITY IN GREEN ZONE"
        : "WARNING: fictional pressure is outside the safe band.";
      const pressureFill = this.campaignControls.querySelector("[data-pressure-fill]");
      if (pressureFill) pressureFill.classList.toggle("critical", !level.isPressureSafe());
    }

    const slider = this.campaignControls.querySelector('input[data-action="chute-slider"]');
    if (slider && document.activeElement !== slider) slider.value = String(level.leftChuteSupply);
    const balance = this.campaignControls.querySelector("[data-balance-status]");
    if (balance) {
      const stable = ["supplyTasks", "emergency", "ultimate"].includes(level.config.engine)
        ? level.isSupplyBalanced()
        : level.leftChuteSupply >= 35 && level.leftChuteSupply <= 65 &&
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

  showResults(level, campaign, totalScore, totalMatches, starsEarned) {
    if (campaign) {
      document.getElementById("complete-title").textContent = campaign.phaseNumber === 20 ? "PHASE 20 COMPLETED!" : `PHASE ${campaign.phaseNumber} COMPLETED!`;
      const newPhase = campaign.phaseNumber >= 11 && campaign.phaseNumber <= 20;
      document.getElementById("result-score").textContent = String(newPhase ? campaign.score : totalScore);
      document.getElementById("result-matches").textContent = campaign.phaseNumber === 11
        ? `${campaign.matches} / ${campaign.config.matches}`
        : campaign.phaseNumber === 12
          ? `${campaign.syncTaskIndex} / ${campaign.config.conveyorTaskCount} syncs`
          : campaign.phaseNumber === 13
            ? `${campaign.hopperTaskIndex} / 4 routes · ${campaign.matches} / 4 colors`
            : campaign.phaseNumber === 14
              ? `${campaign.recoveryEventIndex} / ${campaign.config.recoveryEventCount} events`
              : campaign.phaseNumber === 15
                ? `${campaign.balanceTaskIndex} / ${campaign.balanceTargets.length} supply tasks`
                : campaign.phaseNumber === 16
                  ? `${campaign.matches} / ${campaign.config.matches} colors · ${campaign.hopperTaskIndex} / ${campaign.config.hopperTaskCount} hopper routes`
                  : campaign.phaseNumber === 17
                    ? `${campaign.masterMatchCount} / ${campaign.config.matches} master colors`
                    : campaign.phaseNumber === 18
                      ? `${campaign.matches} / ${campaign.config.matches} colors`
                      : campaign.phaseNumber === 19
                        ? `${campaign.emergencyEventIndex} / ${campaign.config.emergencyEventCount} emergency events`
                        : campaign.phaseNumber === 20
                          ? `${campaign.matches} / ${campaign.config.matches} master colors · ${campaign.balanceTaskIndex} / ${campaign.balanceTargets.length} output tasks`
              : `${totalMatches} successful`;
      document.getElementById("result-temperature").textContent = campaign.phaseNumber === 12
        ? "All three kiln zones safe"
        : campaign.phaseNumber === 13
          ? "Simulated flow stable"
          : campaign.phaseNumber === 14
            ? "Both flow channels stable"
            : campaign.phaseNumber === 15
              ? "Both output chutes held in target ranges"
              : campaign.phaseNumber === 16
                ? `Kiln safe ${campaign.temperatureHold.toFixed(1)}s · outputs ${campaign.balanceTaskComplete ? "stable" : "pending"}`
                : campaign.phaseNumber === 17
                  ? `All kiln zones safe for ${campaign.temperatureHold.toFixed(1)}s`
                  : campaign.phaseNumber === 18
                    ? `Pressure stable for ${campaign.pressureSafeHold.toFixed(1)}s`
                    : campaign.phaseNumber === 19
                      ? `All three kiln zones safe for ${campaign.temperatureHold.toFixed(1)}s`
                      : campaign.phaseNumber === 20
                        ? `Final stability hold ${campaign.ultimateFinalHold.toFixed(1)}s · pressure ${Math.round(campaign.pressureStability)}%`
            : `${campaign.temperatureHold.toFixed(1)}s stable`;
      const coreResultLabel = document.getElementById("result-core").previousElementSibling;
      if (campaign.phaseNumber === 13) {
        coreResultLabel.textContent = "FLOW STATUS";
        document.getElementById("result-core").textContent = "GREEN";
      } else if (campaign.phaseNumber === 14) {
        coreResultLabel.textContent = "BLOCKAGE METER";
        document.getElementById("result-core").textContent = `${Math.round(campaign.blockageMeter)}%`;
      } else if (campaign.phaseNumber === 15) {
        coreResultLabel.textContent = "OUTPUT BALANCE";
        document.getElementById("result-core").textContent = `A ${Math.round(campaign.leftChuteSupply)}% / B ${Math.round(campaign.rightChuteSupply)}%`;
      } else {
        coreResultLabel.textContent = "CORE STABILITY";
        document.getElementById("result-core").textContent = `${Math.round(campaign.coreStability)}%`;
      }
      document.getElementById("result-time-label").textContent = campaign.phaseNumber === 11 ? "COMPLETION TIME" : "TIME REMAINING";
      document.getElementById("result-time").textContent = campaign.phaseNumber === 11
        ? `${campaign.elapsedTime.toFixed(1)}s`
        : `${Math.ceil(campaign.timeRemaining)}s`;
      document.getElementById("result-stars-card").classList.toggle("hidden", campaign.phaseNumber < 11 || campaign.phaseNumber > 20);
      if (campaign.phaseNumber === 11) {
        const stars = campaign.coreStability >= 90 && campaign.timeRemaining >= 60
          ? 3
          : campaign.coreStability >= 70 ? 2 : 1;
        document.getElementById("result-stars").textContent = "★".repeat(stars);
      } else if (campaign.phaseNumber >= 12 && campaign.phaseNumber <= 14) {
        let stars = campaign.timeRemaining >= 90 ? 3 : campaign.timeRemaining >= 45 ? 2 : 1;
        if (campaign.phaseNumber === 12 && campaign.coreStability < 75) stars = Math.min(stars, 2);
        if (campaign.phaseNumber === 13 && campaign.blockageMeter > 0) stars = Math.min(stars, 2);
        if (campaign.phaseNumber === 14 && campaign.blockageMeter > 0) stars = Math.min(stars, 2);
        document.getElementById("result-stars").textContent = "★".repeat(stars);
      } else if (campaign.phaseNumber >= 15 && campaign.phaseNumber <= 17) {
        let stars = campaign.timeRemaining >= 90 ? 3 : campaign.timeRemaining >= 45 ? 2 : 1;
        if (campaign.phaseNumber === 15 && campaign.chuteOverload.some((meter) => meter > 0)) stars = Math.min(stars, 2);
        if (campaign.phaseNumber >= 16 && campaign.coreStability < 90) stars = Math.min(stars, 2);
        if (campaign.phaseNumber >= 16 && campaign.overloadMeter > 0) stars = Math.min(stars, 2);
        document.getElementById("result-stars").textContent = "★".repeat(stars);
      } else if (campaign.phaseNumber >= 18 && campaign.phaseNumber <= 20) {
        document.getElementById("result-stars").textContent = "★".repeat(starsEarned || 1);
      }
      document.getElementById("btn-next-phase").textContent = campaign.phaseNumber === 11
        ? "CONTINUE TO PHASE 12"
        : campaign.phaseNumber >= 12 && campaign.phaseNumber <= 19
          ? `CONTINUE TO PHASE ${campaign.phaseNumber + 1}`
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
      document.getElementById("result-core").previousElementSibling.textContent = "CORE STABILITY";
      document.getElementById("result-core").textContent = `${Math.round(level.coreStability)}%`;
      document.getElementById("result-time").textContent = `${Math.ceil(level.timeRemaining)}s`;
      document.getElementById("result-time-label").textContent = "TIME REMAINING";
      document.getElementById("result-stars-card").classList.add("hidden");
      document.getElementById("btn-next-phase").textContent = "UNLOCK NEXT PHASE";
      document.getElementById("btn-complete-replay").textContent = "REPLAY PHASE";
      document.getElementById("btn-view-levels").classList.remove("hidden");
    }
  }

  showFinal(totalScore, totalMatches, coreStability, totalTime, totalStars) {
    document.getElementById("final-score").textContent = String(totalScore);
    document.getElementById("final-matches").textContent = String(totalMatches);
    document.getElementById("final-total-time").textContent = `${Math.round(totalTime)}s`;
    document.getElementById("final-stars").textContent = `${totalStars} / 60`;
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
