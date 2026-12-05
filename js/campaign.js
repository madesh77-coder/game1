window.SiloGame = window.SiloGame || {};

window.SiloGame.PHASE_CONFIGS = {
  1: { level: 1, title: "Pyrometer Basics", difficulty: "Easy", timer: 120, engine: "intro" },
  2: { level: 1, title: "Kiln Warm-up", difficulty: "Easy", timer: 120, engine: "intro", matches: 3, safeSeconds: 6 },
  3: { level: 1, title: "Core Watch", difficulty: "Easy", timer: 120, engine: "intro", matches: 3, safeSeconds: 7, coreFloor: 80 },
  4: { level: 1, title: "Silo-Chute Basics", difficulty: "Easy", timer: 120, engine: "intro", matches: 4, safeSeconds: 8 },
  5: { level: 2, title: "Dual Silo Control", difficulty: "Easy", timer: 150, engine: "dualSilo", matches: 4, safeSeconds: 6 },
  6: { level: 2, title: "Filament Combination", difficulty: "Normal", timer: 150, engine: "sequence", sequenceCount: 4, sequenceLength: 3, colorPoints: 100, sequenceBonus: 250 },
  7: { level: 2, title: "Supply Distribution", difficulty: "Normal", timer: 150, engine: "distribution", safeSeconds: 10 },
  8: { level: 2, title: "Auger Introduction", difficulty: "Normal", timer: 150, engine: "auger", matches: 3, safeSeconds: 6, coreFloor: 50, hopperCount: 1, blockageCount: 1, collisionLimit: 4 },
  9: { level: 3, title: "Multiple Kiln Zones", difficulty: "Normal", timer: 180, engine: "zones", zoneCount: 3, safeSeconds: 10, temperatureUnit: "units", zoneRanges: [{ min: 100, max: 120, target: 110 }, { min: 140, max: 160, target: 150 }, { min: 180, max: 200, target: 190 }] },
  10: { level: 3, title: "Rapid Color Matching", difficulty: "Hard", timer: 150, engine: "rapid", matches: 5, safeSeconds: 5, targetInterval: 5, attempts: 3, matchBonus: 500 },
  11: {
    level: 3,
    title: "Fragile Core Protection",
    difficulty: "Hard",
    timer: 150,
    engine: "coreGuard",
    matches: 5,
    matchBonus: 200,
    safeSeconds: 10,
    coreFloor: 50,
    fluctuationInterval: 8,
    fluctuationRepeat: 18,
    fluctuationMagnitude: 16,
    zoneCount: 3,
    zoneRanges: [
      { min: 100, max: 120, target: 90 },
      { min: 140, max: 160, target: 130 },
      { min: 180, max: 200, target: 170 }
    ]
  },
  12: {
    level: 3,
    title: "Conveyor Synchronization",
    difficulty: "Hard",
    timer: 150,
    engine: "conveyorSync",
    zoneCount: 3,
    zoneRanges: [
      { min: 100, max: 120, target: 110 },
      { min: 140, max: 160, target: 150 },
      { min: 180, max: 200, target: 190 }
    ],
    conveyorTargets: [45, 60, 75],
    conveyorTaskCount: 3,
    safeSeconds: 3,
    safeTemperatureBonus: 100,
    taskBonus: 300
  },
  13: {
    level: 4,
    title: "Moving Auger Hoppers",
    difficulty: "Hard",
    timer: 150,
    engine: "hoppers",
    matches: 4,
    hopperCount: 2,
    hopperTaskCount: 4,
    taskBonus: 300,
    blockageLimit: 100
  },
  14: {
    level: 4,
    title: "Blockage Management",
    difficulty: "Hard",
    timer: 180,
    engine: "blockage",
    recoveryEventCount: 5,
    responseWindow: 18,
    blockageLimit: 100,
    taskBonus: 400
  },
  15: {
    level: 4,
    title: "Dual Output Challenge",
    difficulty: "Hard",
    timer: 180,
    engine: "supplyTasks",
    balanceTargets: [50, 40, 60, 35, 65],
    taskBonus: 400,
    fluctuationInterval: 15,
    blockageLimit: 100,
    safeSeconds: 3
  },
  16: {
    level: 4,
    title: "Combined Industrial Control",
    difficulty: "Expert",
    timer: 210,
    engine: "combinedControl",
    matches: 3,
    hopperTaskCount: 2,
    hopperCount: 2,
    zoneCount: 3,
    zoneRanges: [
      { min: 100, max: 120, target: 110 },
      { min: 140, max: 160, target: 150 },
      { min: 180, max: 200, target: 190 }
    ],
    safeSeconds: 5,
    taskBonus: 500,
    blockageLimit: 100
  },
  17: {
    level: 5,
    title: "Master Pyrometer",
    difficulty: "Master",
    timer: 240,
    engine: "master",
    matches: 6,
    sequenceCount: 3,
    sequenceLength: 3,
    colorPoints: 100,
    matchBonus: 300,
    zoneCount: 3,
    zoneRanges: [
      { min: 100, max: 120, target: 110 },
      { min: 140, max: 160, target: 150 },
      { min: 180, max: 200, target: 190 }
    ],
    safeSeconds: 10,
    coreFloor: 50,
    fluctuationInterval: 24,
    fluctuationRepeat: 20,
    fluctuationMagnitude: 8,
    taskBonus: 500,
    blockageLimit: 100
  },
  18: {
    level: 5,
    title: "High-Pressure Kiln Control",
    difficulty: "Expert",
    timer: 210,
    engine: "pressure",
    matches: 5,
    sequenceCount: 5,
    sequenceLength: 1,
    sequenceBonus: 0,
    colorPoints: 100,
    wrongColorPenalty: 25,
    zoneCount: 3,
    zoneRanges: [
      { min: 100, max: 120, target: 110 },
      { min: 140, max: 160, target: 150 },
      { min: 180, max: 200, target: 190 }
    ],
    safeSeconds: 10,
    coreFloor: 50,
    temperatureBonus: 150,
    pressureStart: 70,
    pressureSafeMin: 55,
    pressureSafeMax: 85,
    pressureInterval: 20,
    pressureFluctuation: 15,
    pressureHoldSeconds: 5,
    pressureBonus: 150,
    fluctuationInterval: 32,
    fluctuationRepeat: 24,
    fluctuationMagnitude: 8,
    taskBonus: 500,
    pressureFailureLimit: 100
  },
  19: {
    level: 5,
    title: "Dual Chute Emergency",
    difficulty: "Expert",
    timer: 240,
    engine: "emergency",
    emergencyEventCount: 5,
    emergencyTargets: [55, 45, 50, 40, 60],
    emergencyResponseWindows: [30, 30, 18, 18, 15],
    mistakeLimit: 4,
    zoneCount: 3,
    zoneRanges: [
      { min: 100, max: 120, target: 110 },
      { min: 140, max: 160, target: 150 },
      { min: 180, max: 200, target: 190 }
    ],
    safeSeconds: 10,
    coreFloor: 50,
    temperatureBonus: 150,
    fluctuationInterval: 25,
    fluctuationMagnitude: 5,
    blockageLimit: 100,
    taskBonus: 500
  },
  20: {
    level: 5,
    title: "Ultimate Factory Challenge",
    difficulty: "Master",
    timer: 300,
    engine: "ultimate",
    matches: 6,
    sequenceCount: 1,
    sequenceLength: 6,
    sequenceBonus: 0,
    colorPoints: 100,
    wrongColorPenalty: 25,
    zoneCount: 3,
    zoneRanges: [
      { min: 100, max: 120, target: 110 },
      { min: 140, max: 160, target: 150 },
      { min: 180, max: 200, target: 190 }
    ],
    safeSeconds: 10,
    coreFloor: 50,
    temperatureBonus: 200,
    coreProtectionSeconds: 5,
    hopperCount: 2,
    hopperTaskCount: 3,
    conveyorTargets: [45, 65],
    conveyorTaskCount: 2,
    balanceTargets: [45, 55, 50],
    pressureStart: 70,
    pressureSafeMin: 55,
    pressureSafeMax: 85,
    pressureInterval: 24,
    pressureFluctuation: 12,
    pressureHoldSeconds: 5,
    pressureBonus: 150,
    fluctuationInterval: 30,
    fluctuationRepeat: 24,
    fluctuationMagnitude: 8,
    outputFluctuationInterval: 24,
    blockageCount: 2,
    blockageLimit: 100,
    stageBonus: 300,
    finalHoldSeconds: 5,
    taskBonus: 1000,
    pressureFailureLimit: 100
  }
};

window.SiloGame.CampaignPhase = class CampaignPhase {
  constructor(phaseNumber) {
    this.phaseNumber = Math.max(2, Math.min(20, phaseNumber));
    this.config = window.SiloGame.PHASE_CONFIGS[this.phaseNumber];
    this.width = 960;
    this.height = 540;
    this.panelRect = { x: 642, y: 314, width: 76, height: 92 };
    this.kilnRect = { x: 435, y: 364, width: 142, height: 108 };
    this.coreRect = { x: 302, y: 398, width: 34, height: 34 };
    this.playerStart = { x: 80, y: 408 };
    this.reset();
  }

  setChuteSupply(leftSupply) {
    const left = Math.max(0, Math.min(100, Math.round(leftSupply / 5) * 5));
    this.siloSupply = [left, 100 - left];
    this.leftChuteSupply = this.siloSupply[0];
    this.rightChuteSupply = this.siloSupply[1];
  }

  reset() {
    const config = this.config;
    this.elapsedTime = 0;
    this.timeRemaining = config.timer;
    this.score = 0;
    this.matches = 0;
    this.correctInputs = 0;
    this.selectedColor = "blue";
    this.colors = this.config.level === 1 ? ["blue", "green", "yellow"] : ["blue", "green", "yellow", "orange", "red"];
    this.targetColor = this.randomColor();
    this.pyrometerColors = [...this.colors];
    this.targetColors = [];
    this.sequenceIndex = 0;
    this.sequenceCount = 0;
    this.masterMatchCount = 0;
    this.targetTimer = 0;
    this.targetInterval = config.targetInterval || 0;
    this.attempts = config.attempts || 0;
    this.comboScore = 0;
    this.sequenceLit = [];
    this.lastCompletedSequence = [];
    this.sequenceCompleteFlash = 0;
    this.fluctuationTimer = 0;
    this.fluctuationCount = 0;
    this.thermalWarning = false;
    this.pressureStability = config.pressureStart || 70;
    this.pressureSafeHold = 0;
    this.pressureFluctuationTimer = 0;
    this.pressureWarning = false;
    this.pressureBonusAwarded = false;
    this.emergencyEventIndex = 0;
    this.emergencyMistakes = 0;
    this.emergencySelectedChannels = [];
    this.emergencyResponseTimer = 0;
    this.emergencyFeedback = "";
    this.emergencyFluctuationTimer = 0;
    this.ultimateStageBonuses = Array(6).fill(false);
    this.coreProtectionHold = 0;
    this.coreProtectionBonusAwarded = false;
    this.ultimateFinalHold = 0;
    this.temperature = 80;
    this.targetTemperature = 100;
    this.kilnActive = false;
    this.kilnZones = Array.from({ length: config.zoneCount || 1 }, (_, index) => {
      const range = config.zoneRanges && config.zoneRanges[index];
      return {
        name: String.fromCharCode(65 + index),
        temperature: range
          ? this.phaseNumber >= 18 ? range.min : range.min - 20
          : 80 + (index % 2) * 5,
        target: range ? range.target : config.zoneCount > 1 && index === 1 ? 85
          : config.zoneCount > 2 && index === 2 ? 120
            : 100,
        safeMin: range ? range.min : 90,
        safeMax: range ? range.max : 110,
        active: config.engine === "zones" ? false : undefined,
        safeSeconds: 0
      };
    });
    this.activeZone = 0;
    this.temperatureHold = 0;
    this.coreStability = 100;
    this.coreStabilities = [100, 100, 100];
    this.siloSupply = ["distribution", "conveyors", "dualOutput", "combined"].includes(config.engine) ? [80, 20] : [50, 50];
    this.siloActive = [false, false];
    this.leftChuteSupply = this.siloSupply[0];
    this.rightChuteSupply = this.siloSupply[1];
    this.chuteOverload = [0, 0];
    this.collectionCounters = [0, 0];
    this.balanceTaskIndex = 0;
    this.balanceTargets = config.balanceTargets ? [...config.balanceTargets] : [];
    this.balanceTargetSupply = this.balanceTargets[0] || 50;
    this.balanceHold = 0;
    this.balanceSafeBonusAwarded = false;
    this.temperatureBonusAwarded = false;
    this.masterColorBonusAwarded = false;
    this.hopperBonusAwarded = false;
    this.outputStableHold = 0;
    this.outputFluctuationTimer = 0;
    this.outputBonusAwarded = false;
    this.temperatureTaskComplete = false;
    this.balanceTaskComplete = false;
    this.overloadMeter = 0;
    this.conveyorSpeed = config.engine === "conveyorSync" ? [25, 25]
      : config.engine === "ultimate" ? [config.conveyorTargets[0], config.conveyorTargets[0]]
        : [50, 50];
    this.conveyorActive = false;
    this.syncTaskIndex = 0;
    this.syncTargetSpeed = config.conveyorTargets ? config.conveyorTargets[0] : 50;
    this.conveyorProgress = 0;
    this.conveyorStatus = "Conveyor stopped. Start it when all kiln zones are safe.";
    this.safeTemperatureBonusAwarded = false;
    this.hopperTaskIndex = 0;
    this.hopperRoutePlan = ["hoppers", "combinedControl"].includes(config.engine)
      ? [
          { hopper: 0, destination: "left" },
          { hopper: 1, destination: "right" },
          ...(config.engine === "hoppers" ? [
            { hopper: 0, destination: "right" },
            { hopper: 1, destination: "left" }
          ] : [])
        ]
      : config.engine === "ultimate"
        ? [
            { hopper: 0, destination: "left" },
            { hopper: 1, destination: "right" },
            { hopper: 0, destination: "right" }
          ]
      : [];
    this.blockageMeter = 0;
    this.flowStable = true;
    this.completionBonusAwarded = false;
    this.recoveryEvents = config.engine === "blockage" ? this.buildRecoveryEvents() : [];
    this.recoveryEventIndex = 0;
    this.recoverySelectedChannels = [];
    this.recoveryResponseTimer = 0;
    this.recoveryWarningActive = false;
    this.recoveryFeedback = "";
    this.emergencyEvents = config.engine === "emergency" ? this.buildEmergencyEvents() : [];
    if (this.emergencyEvents.length) this.emergencyResponseTimer = this.emergencyEvents[0].responseWindow;
    this.blockageStatus = Array.from({ length: config.blockageCount || 0 }, () => true);
    this.hopperPositions = Array.from({ length: config.hopperCount || 0 }, (_, index) => ({
      x: 340 + index * 190,
      y: 335,
      direction: index % 2 === 0 ? 1 : -1,
      speed: 42 + index * 16,
      width: 48,
      height: 28
    }));
    this.collisionCount = 0;
    this.collisionCooldown = 0;
    this.temperatureHold = 0;
    this.distributionHold = 0;
    this.conveyorHold = 0;
    this.feedback = "Open the control panel to begin this phase.";
    this.nearPanel = false;
    this.nearKiln = false;
    this.overheat = false;
    this.warningFlash = 0;
    this.objectives = this.makeObjectives();
    if (["sequence", "master", "pressure", "ultimate"].includes(this.config.engine)) this.newSequence();
    if (this.config.engine === "blockage") this.startRecoveryEvent();
  }

  randomColor() {
    const list = this.colors || ["blue", "green", "yellow", "orange", "red"];
    return list[Math.floor(Math.random() * list.length)];
  }

  makeObjectives() {
    const objectives = {
      intro: this.phaseNumber === 2
        ? ["Match three filament targets.", "Hold the warm-up kiln in its safe range for 6 seconds."]
        : this.phaseNumber === 3
          ? ["Align three pyrometer filament targets.", "Protect core stability above 80%.", "Hold the kiln in its safe range for 7 seconds."]
          : ["Match four filament targets.", "Maintain safe kiln operation for 8 seconds."],
      dualSilo: ["Align the pyrometer filaments.", "Activate both independent silos.", "Hold the kiln in its safe range."],
      sequence: ["Read the displayed color pattern.", "Complete four three-color combinations in order.", "Keep the kiln safe and the fragile core stable."],
      distribution: ["Balance the limited supply between both chutes.", "Keep both supply meters in range for 10 seconds."],
      auger: ["Align three pyrometer targets.", "Avoid the moving auger (4 collisions maximum).", "Reset the simulated blockage and hold stable kiln flow."],
      zones: ["Adjust kiln zones A, B and C independently.", "Hold every zone in range for 10 seconds."],
      rapid: ["Complete five consecutive rapid color matches.", "Maintain safe kiln conditions."],
      coreGuard: this.phaseNumber === 11
        ? ["Match five target filament colors.", "Bring zones A, B and C into their safe temperature bands.", "Hold all three zones safe together for 10 seconds.", "Keep core stability above 50%."]
        : ["Keep the core above 60% stability.", "Hold safe kiln temperature for 12 seconds."],
      conveyors: ["Synchronize conveyor speeds.", "Balance both chutes.", "Hold stable flow for 15 seconds."],
      conveyorSync: ["Synchronize conveyor speed for all three production zones.", "Keep all kiln zones in their safe ranges.", "Keep the fragile core above 50%."],
      hoppers: ["Route four moving-hopper tasks to the indicated bays.", "Match four target filament colors.", "Keep simulated grain flow in the green zone."],
      blockage: ["Identify and resolve five virtual blockage warnings.", "Restore both simulated channels to green flow.", "Keep the virtual blockage meter below 100%."],
      supplyTasks: ["Balance both output chutes within the displayed target ranges.", "Complete five changing supply-balancing tasks.", "Keep both overload meters below 100%."],
      combinedControl: ["Match three filament targets.", "Hold all three kiln zones safe for 5 seconds.", "Route two simulated hopper tasks correctly.", "Balance both output chutes.", "Keep core stability above 50%."],
      master: this.phaseNumber === 17
        ? ["Complete six filament matches in three increasingly long sequences.", "Hold all three kiln zones safe together for 10 seconds.", "Balance both output chutes and keep core stability above 50%."]
        : ["Complete three master four-color patterns.", "Protect every fragile core.", "Maintain safe temperature stability."],
      dualOutput: ["Complete four filament matches.", "Balance both output chutes for 10 seconds.", "Keep both systems stable."],
      combined: ["Complete five color matches.", "Regulate both kiln zones and protect the core.", "Clear blockages and balance both chutes."],
      pressure: ["Hold all three kiln zones safe together for 10 seconds.", "Complete five color calls while stabilizing fictional pressure.", "Keep core stability above 50% and pressure in the green zone."],
      emergency: ["Resolve five simulated chute warning events.", "Keep both supply indicators balanced and below overload.", "Hold all three kiln zones safe and core stability above 50%."],
      ultimate: ["Complete the six-color master sequence.", "Hold all three kiln zones safe for 10 seconds.", "Protect core stability above 50%.", "Complete three hopper routes and two conveyor syncs.", "Complete three dual-chute balancing tasks.", "Clear virtual blockages and stabilize pressure during the final combined challenge."]
    };
    const texts = objectives[this.config.engine] || ["Complete the phase objectives."];
    return texts.map((text) => ({ text, completed: false }));
  }

  newSequence() {
    const sequenceLength = this.phaseNumber === 17
      ? Math.min(this.config.sequenceLength, this.sequenceCount + 1)
      : this.config.sequenceLength;
    this.targetColors = Array.from({ length: sequenceLength }, () => this.randomColor());
    this.sequenceIndex = 0;
    this.sequenceLit = [];
  }

  selectColor(color) {
    if (!this.colors.includes(color)) return;
    this.selectedColor = color;
  }

  confirmColor() {
    const engine = this.config.engine;
    if (["sequence", "master", "pressure", "ultimate"].includes(engine)) return this.confirmSequenceColor();
    if (["coreGuard", "hoppers", "combinedControl"].includes(engine) && this.matches >= this.config.matches) return "locked";
    if (engine === "master" && this.phaseNumber === 17 && this.masterMatchCount >= this.config.matches) return "locked";
    const correct = this.selectedColor === this.targetColor;
    if (correct) {
      this.correctInputs += 1;
      this.matches += 1;
      this.score += 100;
      if (engine === "rapid") {
        this.comboScore += 100;
        this.targetInterval = Math.max(3, this.targetInterval - 0.5);
        if (this.matches === this.config.matches) {
          this.score += this.config.matchBonus || 500;
          this.comboScore += this.config.matchBonus || 500;
        }
      }
      this.feedback = `${this.selectedColor.toUpperCase()} aligned.`;
      if (engine === "hoppers") {
        this.blockageMeter = Math.max(0, this.blockageMeter - 10);
        this.updateFlowStatus();
        this.awardPhaseTaskBonus();
      }
      if (engine === "coreGuard" && this.matches === this.config.matches) {
        this.score += this.config.matchBonus;
        this.feedback = "Five filament matches complete! +200 bonus points.";
      }
      if (engine === "rapid" || engine === "emergency") {
        this.targetColor = this.randomColor();
        this.targetTimer = 0;
      } else {
        this.targetColor = this.randomColor();
      }
      if (this.matches >= (this.config.matches || 3)) this.objectives[0].completed = true;
      return "correct";
    }

    this.score -= engine === "hoppers" ? 25 : 20;
    if (engine === "rapid" || engine === "emergency") this.matches = 0;
    if (engine === "hoppers") {
      this.blockageMeter = Math.min(this.config.blockageLimit, this.blockageMeter + 20);
      this.updateFlowStatus();
    }
    if (engine === "rapid") {
      this.comboScore = 0;
      this.targetColor = this.randomColor();
      this.targetTimer = 0;
    }
    if (!["coreGuard", "hoppers", "blockage", "conveyorSync"].includes(engine)) {
      this.coreStability = Math.max(0, this.coreStability - 2);
    }
    this.coreStabilities = this.coreStabilities.map((stability) => Math.max(0, stability - 2));
    this.feedback = `Wrong filament. Target is ${this.targetColor.toUpperCase()}.`;
    this.warningFlash = 0.6;
    return "wrong";
  }

  confirmSequenceColor() {
    if (this.phaseNumber === 17 && this.masterMatchCount >= this.config.matches ||
      this.phaseNumber === 18 && (!this.temperatureTaskComplete || this.matches >= this.config.matches) ||
      this.phaseNumber === 20 && this.sequenceCount >= this.config.sequenceCount) return "locked";
    if (this.selectedColor === this.targetColors[this.sequenceIndex]) {
      this.correctInputs += 1;
      this.sequenceIndex += 1;
      this.sequenceLit = this.targetColors.slice(0, this.sequenceIndex);
      this.score += this.config.colorPoints || 25;
      if (this.phaseNumber === 17) {
        this.masterMatchCount += 1;
        this.matches = this.masterMatchCount;
      }
      if (this.phaseNumber === 20) this.matches = this.sequenceIndex;
      if (this.sequenceIndex >= this.targetColors.length) {
        this.sequenceCount += 1;
        if (this.phaseNumber !== 17 && this.phaseNumber !== 20) {
          this.matches = this.sequenceCount;
          this.score += this.config.sequenceBonus === undefined ? 100 : this.config.sequenceBonus;
        } else if (this.phaseNumber === 20) {
          this.matches = this.config.matches;
        }
        this.lastCompletedSequence = [...this.targetColors];
        this.sequenceCompleteFlash = 0.8;
        if (this.phaseNumber === 17 && this.masterMatchCount >= this.config.matches) {
          this.score += this.config.matchBonus;
          this.masterColorBonusAwarded = true;
          this.targetColors = [];
          this.sequenceIndex = 0;
          this.sequenceLit = [];
          this.feedback = `All six master filament matches complete! +${this.config.matchBonus} bonus points.`;
        } else if (this.phaseNumber === 18 && this.matches >= this.config.matches) {
          this.targetColors = [];
          this.sequenceIndex = 0;
          this.sequenceLit = [];
          this.feedback = "All five pressure-sequence colors aligned.";
        } else if (this.phaseNumber === 20) {
          this.targetColors = [];
          this.sequenceIndex = 0;
          this.sequenceLit = [];
          this.feedback = "Six-color master sequence complete. +300 stage points on the next update.";
        } else {
          this.feedback = `Pattern ${this.sequenceCount} complete!`;
          this.newSequence();
        }
      } else {
        this.feedback = `Correct — ${this.sequenceIndex}/${this.targetColors.length} in sequence.`;
      }
      if (this.phaseNumber === 17 && this.masterMatchCount >= this.config.matches) this.objectives[0].completed = true;
      else if ([18, 20].includes(this.phaseNumber) && this.matches >= this.config.matches) this.objectives[0].completed = true;
      else if (this.sequenceCount >= this.config.sequenceCount) this.objectives[1].completed = true;
      return "correct";
    }
    this.score -= this.config.wrongColorPenalty || 20;
    this.sequenceIndex = 0;
    this.sequenceLit = [];
    if (this.phaseNumber === 20) this.matches = 0;
    this.coreStability = Math.max(0, this.coreStability - 3);
    this.feedback = `Sequence error. Start again from ${this.targetColors[0].toUpperCase()}.`;
    return "wrong";
  }

  adjustTarget(amount) {
    const zone = this.kilnZones[this.activeZone];
    if (zone) zone.target = Math.max(70, Math.min(this.config.zoneRanges ? 220 : 140, zone.target + amount));
    this.targetTemperature = zone ? zone.target : this.targetTemperature;
  }

  adjustChute(side, amount) {
    const index = side === "left" ? 0 : 1;
    const next = Math.max(0, Math.min(100, this.siloSupply[index] + amount));
    this.siloSupply[index] = next;
    this.siloSupply[1 - index] = 100 - next;
    this.leftChuteSupply = this.siloSupply[0];
    this.rightChuteSupply = this.siloSupply[1];
  }

  confirmSupplyBalance() {
    if (!["supplyTasks", "ultimate"].includes(this.config.engine) ||
      this.balanceTaskIndex >= this.balanceTargets.length) return;
    if (this.config.engine === "ultimate" &&
      (this.sequenceCount < this.config.sequenceCount || !this.temperatureTaskComplete ||
        this.hopperTaskIndex < this.config.hopperTaskCount ||
        this.syncTaskIndex < this.config.conveyorTaskCount)) {
      this.feedback = "Complete the color, kiln, hopper and conveyor stages before balancing the chutes.";
      return;
    }
    const target = this.balanceTargets[this.balanceTaskIndex];
    if (Math.abs(this.leftChuteSupply - target) > 5 || Math.abs(this.rightChuteSupply - (100 - target)) > 5) {
      this.score -= 30;
      this.feedback = `Balance missed. Keep Chute A near ${target}% and Chute B near ${100 - target}%.`;
      this.warningFlash = 0.6;
      return;
    }

    this.balanceTaskIndex += 1;
    this.score += this.config.engine === "ultimate" ? 150 : 100;
    this.balanceHold = 0;
    if (this.balanceTaskIndex >= this.balanceTargets.length) {
      if (this.config.engine === "supplyTasks") {
        this.score += this.config.taskBonus;
        this.completionBonusAwarded = true;
        this.feedback = `All five supply tasks complete! +${this.config.taskBonus} bonus points.`;
      } else {
        this.feedback = "All three final dual-output balance tasks complete.";
      }
    } else {
      this.balanceTargetSupply = this.balanceTargets[this.balanceTaskIndex];
      this.feedback = `Balance task ${this.balanceTaskIndex} complete. New target: ${this.balanceTargetSupply}% / ${100 - this.balanceTargetSupply}%.`;
    }
  }

  isSupplyBalanced() {
    if (["supplyTasks", "ultimate"].includes(this.config.engine) && this.balanceTargets.length) {
      const target = this.balanceTargets[Math.min(this.balanceTaskIndex, this.balanceTargets.length - 1)];
      return Math.abs(this.leftChuteSupply - target) <= 5 &&
        Math.abs(this.rightChuteSupply - (100 - target)) <= 5;
    }
    if (this.config.engine === "emergency") {
      const event = this.emergencyEvents[this.emergencyEventIndex];
      return event
        ? Math.abs(this.leftChuteSupply - event.target) <= 5 &&
          Math.abs(this.rightChuteSupply - (100 - event.target)) <= 5
        : this.leftChuteSupply >= 35 && this.leftChuteSupply <= 65 &&
          this.rightChuteSupply >= 35 && this.rightChuteSupply <= 65;
    }
    return this.leftChuteSupply >= 35 && this.leftChuteSupply <= 65 &&
      this.rightChuteSupply >= 35 && this.rightChuteSupply <= 65;
  }

  updateOutputFlow(dt) {
    const engine = this.config.engine;
    if (!["supplyTasks", "combinedControl", "master", "emergency", "ultimate"].includes(engine) ||
      (engine === "master" && this.phaseNumber !== 17)) return;

    if (engine === "supplyTasks") {
      this.fluctuationTimer += dt;
      if (this.fluctuationTimer >= this.config.fluctuationInterval) {
        this.fluctuationTimer = 0;
        const change = Math.random() < 0.5 ? -5 : 5;
        this.setChuteSupply(this.leftChuteSupply + change);
        this.warningFlash = 0.6;
        this.feedback = "Supply fluctuation detected. Rebalance both output chutes.";
      }
    } else if (engine === "master" || engine === "ultimate") {
      this.outputFluctuationTimer += dt;
      const interval = engine === "ultimate" ? this.config.outputFluctuationInterval : 18;
      if (this.outputFluctuationTimer >= interval) {
        this.outputFluctuationTimer = 0;
        const change = Math.random() < 0.5 ? -5 : 5;
        this.setChuteSupply(this.leftChuteSupply + change);
        this.warningFlash = 0.6;
        this.feedback = "Output fluctuation detected. Rebalance both monitored chutes.";
      }
    }

    const balanced = this.isSupplyBalanced();
    this.outputBalanced = balanced;
    this.collectionCounters[0] += dt * this.leftChuteSupply / 25;
    this.collectionCounters[1] += dt * this.rightChuteSupply / 25;

    this.chuteOverload = this.siloSupply.map((supply, index) => {
      const outsideTarget = ["supplyTasks", "emergency", "ultimate"].includes(engine)
        ? !balanced
        : supply < 35 || supply > 65;
      const critical = supply < 25 || supply > 75;
      const rate = critical ? 5 : outsideTarget ? 2 : -4;
      return Math.max(0, Math.min(100, this.chuteOverload[index] + rate * dt));
    });

    if (engine !== "supplyTasks") {
      const criticallyImbalanced = this.siloSupply.some((supply) => supply < 25 || supply > 75);
      this.overloadMeter = Math.max(0, Math.min(100, this.overloadMeter + (criticallyImbalanced ? 5 : balanced ? -4 : 2) * dt));
      if (["combinedControl", "emergency", "ultimate"].includes(engine)) this.updateFlowStatus();
    }

    if (engine === "supplyTasks") {
      this.balanceHold = balanced ? this.balanceHold + dt : 0;
      if (!this.balanceSafeBonusAwarded && this.balanceHold >= this.config.safeSeconds) {
        this.balanceSafeBonusAwarded = true;
        this.score += 150;
        this.feedback = "Both output indicators held in their target ranges. +150 points.";
      }
    } else if (engine === "combinedControl" || engine === "master") {
      const stageReady = engine === "combinedControl"
        ? this.temperatureTaskComplete && this.hopperTaskIndex >= this.config.hopperTaskCount
        : this.masterMatchCount >= this.config.matches &&
          this.temperatureHold >= this.config.safeSeconds;
      this.outputStableHold = stageReady && balanced ? this.outputStableHold + dt : 0;
      if (stageReady && !this.outputBonusAwarded && this.outputStableHold >= 3) {
        this.outputBonusAwarded = true;
        this.balanceTaskComplete = true;
        this.score += 150;
        this.feedback = "Both output channels are stable. +150 points.";
      }
    }
  }

  toggleSilo(index) {
    if (this.config.engine === "dualSilo" && this.matches < (index + 1) * 2) {
      this.feedback = `Align ${index === 0 ? "two" : "four"} filaments before activating Silo ${index === 0 ? "A" : "B"}.`;
      return;
    }
    this.siloActive[index] = !this.siloActive[index];
    this.feedback = `Silo ${index === 0 ? "A" : "B"} ${this.siloActive[index] ? "activated" : "standby"}.`;
  }

  toggleKiln() {
    this.kilnActive = !this.kilnActive;
    if (this.config.engine === "zones") {
      this.kilnZones.forEach((zone) => { zone.active = this.kilnActive; });
    }
    this.feedback = this.kilnActive ? "Kiln active. Monitor all temperature zones." : "Kiln paused.";
    if (this.kilnActive) this.overheat = false;
  }

  toggleZone(index) {
    const zone = this.kilnZones[index];
    if (this.config.engine !== "zones" || !zone) return;
    zone.active = !zone.active;
    this.kilnActive = this.kilnZones.some((kilnZone) => kilnZone.active);
    if (zone.active) this.overheat = false;
    this.feedback = `Zone ${zone.name} ${zone.active ? "activated" : "paused"}.`;
  }

  setConveyor(index, amount) {
    if (!Number.isInteger(index) || index < 0 || index >= this.conveyorSpeed.length) return;
    this.conveyorSpeed[index] = Math.max(0, Math.min(100, this.conveyorSpeed[index] + amount));
    if (["conveyorSync", "ultimate"].includes(this.config.engine) && index === 0) {
      this.conveyorSpeed[1] = this.conveyorSpeed[0];
    }
  }

  toggleConveyor() {
    if (!["conveyorSync", "ultimate"].includes(this.config.engine)) return;
    if (this.config.engine === "ultimate" &&
      (this.sequenceCount < this.config.sequenceCount || !this.temperatureTaskComplete ||
        this.hopperTaskIndex < this.config.hopperTaskCount)) {
      this.feedback = "Complete the color, kiln and hopper stages before starting conveyor synchronization.";
      return;
    }
    this.conveyorActive = !this.conveyorActive;
    this.feedback = this.conveyorActive ? "Conveyor running. Match the target indicator before synchronizing." : "Conveyor stopped. The core is secured.";
  }

  synchronizeConveyor() {
    if (!["conveyorSync", "ultimate"].includes(this.config.engine) ||
      this.syncTaskIndex >= this.config.conveyorTaskCount) return;
    if (this.config.engine === "ultimate" &&
      (this.sequenceCount < this.config.sequenceCount || !this.temperatureTaskComplete ||
        this.hopperTaskIndex < this.config.hopperTaskCount)) {
      this.feedback = "Complete the color, kiln and hopper stages before conveyor synchronization.";
      return;
    }
    const zonesSafe = this.kilnActive && this.kilnZones.every((zone) => this.isSafe(zone));
    if (!this.conveyorActive || !zonesSafe) {
      this.feedback = "Start the conveyor and bring all three kiln zones into their safe bands first.";
      return;
    }
    if (Math.abs(this.conveyorSpeed[0] - this.syncTargetSpeed) > 5) {
      this.score -= 30;
      this.feedback = `Synchronization missed. Match the ${this.syncTargetSpeed}% target (±5%).`;
      this.warningFlash = 0.6;
      return;
    }

    this.syncTaskIndex += 1;
    this.conveyorProgress = this.syncTaskIndex / this.config.conveyorTaskCount * 100;
    this.score += 150;
    if (this.syncTaskIndex >= this.config.conveyorTaskCount) {
      if (this.config.engine === "conveyorSync") {
        this.score += this.config.taskBonus;
        this.completionBonusAwarded = true;
        this.feedback = `All ${this.config.conveyorTaskCount} conveyor zones synchronized! +${this.config.taskBonus} bonus points.`;
      } else {
        this.feedback = "Both final conveyor syncs complete. Dual-output balancing is now available.";
      }
    } else {
      this.syncTargetSpeed = this.config.conveyorTargets[this.syncTaskIndex];
      this.feedback = `Zone ${String.fromCharCode(64 + this.syncTaskIndex)} synchronized. Set the conveyor to ${this.syncTargetSpeed}%.`;
    }
  }

  setHopperDestination(hopper, destination) {
    if (!["hoppers", "combinedControl", "ultimate"].includes(this.config.engine) ||
      this.hopperTaskIndex >= this.hopperRoutePlan.length) return;
    if (["combinedControl", "ultimate"].includes(this.config.engine) && !this.temperatureTaskComplete) {
      this.feedback = "Complete the safe kiln temperature task before routing the hoppers.";
      return;
    }
    if (this.config.engine === "ultimate" &&
      (this.sequenceCount < this.config.sequenceCount || this.matches < this.config.matches)) {
      this.feedback = "Complete the six-color sequence before routing the final hoppers.";
      return;
    }
    const task = this.hopperRoutePlan[this.hopperTaskIndex];
    if (task.hopper === hopper && task.destination === destination) {
      this.hopperTaskIndex += 1;
      this.score += 100;
      if (this.config.engine === "combinedControl" || this.config.engine === "ultimate") this.overloadMeter = Math.max(0, this.overloadMeter - 10);
      else this.blockageMeter = Math.max(0, this.blockageMeter - 10);
      this.updateFlowStatus();
      this.feedback = `Hopper ${String.fromCharCode(65 + hopper)} reached the ${destination.toUpperCase()} bay.`;
      this.awardPhaseTaskBonus();
      return;
    }

    this.score -= 25;
    if (this.config.engine === "combinedControl" || this.config.engine === "ultimate") this.overloadMeter = Math.min(this.config.blockageLimit, this.overloadMeter + 20);
    else this.blockageMeter = Math.min(this.config.blockageLimit, this.blockageMeter + 20);
    this.updateFlowStatus();
    this.feedback = `Incorrect route. Follow the task indicator for Hopper ${String.fromCharCode(65 + task.hopper)}.`;
    this.warningFlash = 0.6;
  }

  awardPhaseTaskBonus() {
    if (this.completionBonusAwarded) return;
    const allHopperTasks = this.config.engine === "hoppers" &&
      this.hopperTaskIndex >= this.config.hopperTaskCount &&
      this.matches >= this.config.matches;
    if (allHopperTasks) {
      this.score += this.config.taskBonus;
      this.completionBonusAwarded = true;
      this.feedback = `Hopper and filament objectives complete! +${this.config.taskBonus} bonus points.`;
    }
  }

  updateFlowStatus() {
    const meter = ["combinedControl", "emergency", "ultimate"].includes(this.config.engine)
      ? this.overloadMeter
      : this.blockageMeter;
    this.flowStable = meter < 40;
  }

  buildRecoveryEvents() {
    const recoveries = [
      { type: "FLOW JAM", action: "reset" },
      { type: "FLOW IMBALANCE", action: "balance" },
      { type: "PATH ALERT", action: "clear" }
    ];
    const randomRecovery = () => recoveries[Math.floor(Math.random() * recoveries.length)];
    const firstChannel = Math.random() < 0.5 ? 0 : 1;
    const secondChannel = 1 - firstChannel;
    const first = randomRecovery();
    const second = randomRecovery();
    const third = randomRecovery();
    const fourth = randomRecovery();
    const final = randomRecovery();
    const single = (channel, recovery, responseWindow = this.config.responseWindow) => ({
      channels: [channel],
      cautionChannel: null,
      type: recovery.type,
      action: recovery.action,
      responseWindow
    });
    return [
      single(firstChannel, first),
      single(secondChannel, second),
      single(Math.floor(Math.random() * 2), third, 12),
      {
        ...single(Math.floor(Math.random() * 2), fourth),
        cautionChannel: null
      },
      {
        channels: [0, 1],
        cautionChannel: null,
        type: final.type,
        action: final.action,
        responseWindow: 15
      }
    ].map((event, index) => {
      if (index === 3) event.cautionChannel = 1 - event.channels[0];
      return event;
    });
  }

  buildEmergencyEvents() {
    const firstChannel = Math.floor(Math.random() * 2);
    const secondChannel = 1 - firstChannel;
    const channelPlans = [
      [firstChannel],
      [secondChannel],
      [Math.floor(Math.random() * 2)],
      [Math.floor(Math.random() * 2)],
      [0, 1]
    ];
    return this.config.emergencyTargets.map((target, index) => ({
      channels: channelPlans[index] || [index % 2],
      cautionChannel: index === 3 ? 1 - channelPlans[index][0] : null,
      description: index === 4
        ? "DUAL CHUTE PRESSURE ALERT"
        : `CHUTE ${String.fromCharCode(65 + channelPlans[index][0])} ${index < 2 ? "FLOW LOW" : "SUPPLY ALERT"}`,
      target,
      responseWindow: this.config.emergencyResponseWindows[index] || 20
    }));
  }

  adjustPressure(amount) {
    if (!Number.isFinite(amount) || !["pressure", "ultimate"].includes(this.config.engine)) return;
    this.pressureStability = Math.max(0, Math.min(100, this.pressureStability + amount));
    this.pressureWarning = !this.isPressureSafe();
    this.feedback = this.pressureWarning
      ? "Fictional pressure indicator is outside the green stability band."
      : "Fictional pressure indicator is stable.";
  }

  isPressureSafe() {
    return this.pressureStability >= this.config.pressureSafeMin &&
      this.pressureStability <= this.config.pressureSafeMax;
  }

  selectEmergencyChannel(index) {
    const event = this.emergencyEvents[this.emergencyEventIndex];
    if (this.config.engine !== "emergency" || !event || !this.emergencyResponseTimer) return;
    if (!event.channels.includes(index)) {
      this.score -= 40;
      this.emergencyMistakes += 1;
      this.emergencySelectedChannels = [];
      this.emergencyFeedback = "Incorrect warning channel. Recheck the highlighted indicators.";
      this.warningFlash = 0.7;
      return;
    }
    if (!this.emergencySelectedChannels.includes(index)) {
      this.emergencySelectedChannels.push(index);
      this.score += 100;
    }
    this.emergencyFeedback = this.emergencySelectedChannels.length === event.channels.length
      ? "Warning channels identified. Adjust Chute A to the target, then confirm virtual recovery."
      : `Channel ${String.fromCharCode(65 + index)} identified. Check the other warning channel.`;
  }

  confirmEmergencyResponse() {
    const event = this.emergencyEvents[this.emergencyEventIndex];
    if (this.config.engine !== "emergency" || !event || !this.emergencyResponseTimer) return;
    const selected = this.emergencySelectedChannels.slice().sort();
    const expected = event.channels.slice().sort();
    if (selected.length !== expected.length || selected.some((channel, index) => channel !== expected[index])) {
      this.score -= 30;
      this.emergencyMistakes += 1;
      this.emergencyFeedback = "Identify each highlighted channel before confirming recovery.";
      this.warningFlash = 0.7;
      return;
    }
    if (Math.abs(this.leftChuteSupply - event.target) > 5) {
      this.score -= 30;
      this.emergencyMistakes += 1;
      this.emergencyFeedback = `Recovery missed. Set Chute A near ${event.target}% and Chute B near ${100 - event.target}%.`;
      this.warningFlash = 0.7;
      return;
    }

    this.score += 150;
    this.emergencyEventIndex += 1;
    this.emergencySelectedChannels = [];
    if (this.emergencyEventIndex >= this.emergencyEvents.length) {
      this.emergencyResponseTimer = 0;
      this.score += this.config.taskBonus;
      this.completionBonusAwarded = true;
      this.emergencyFeedback = `All ${this.config.emergencyEventCount} virtual chute events resolved! +${this.config.taskBonus} bonus points.`;
      this.feedback = this.emergencyFeedback;
      return;
    }
    const nextEvent = this.emergencyEvents[this.emergencyEventIndex];
    this.emergencyResponseTimer = nextEvent.responseWindow;
    this.emergencyFeedback = `Flow restored. Next warning: ${nextEvent.description}.`;
    this.feedback = this.emergencyFeedback;
  }

  startRecoveryEvent() {
    const event = this.recoveryEvents[this.recoveryEventIndex];
    if (!event) {
      this.recoveryWarningActive = false;
      this.recoveryResponseTimer = 0;
      return;
    }
    this.recoveryWarningActive = true;
    this.recoveryResponseTimer = event.responseWindow;
    this.recoverySelectedChannels = [];
    this.recoveryFeedback = `Identify the warning channel, then choose the matching virtual recovery.`;
  }

  selectRecoveryChannel(index) {
    const event = this.recoveryEvents[this.recoveryEventIndex];
    if (this.config.engine !== "blockage" || !event || !this.recoveryWarningActive) return;
    if (!event.channels.includes(index)) {
      this.score -= 40;
      this.blockageMeter = Math.min(this.config.blockageLimit, this.blockageMeter + 20);
      this.updateFlowStatus();
      this.recoverySelectedChannels = [];
      this.recoveryFeedback = `Wrong channel. Check the warning indicators and try again.`;
      this.warningFlash = 0.7;
      return;
    }
    if (!this.recoverySelectedChannels.includes(index)) {
      this.recoverySelectedChannels.push(index);
      this.score += 100;
    }
    this.recoveryFeedback = this.recoverySelectedChannels.length === event.channels.length
      ? `Channel${event.channels.length > 1 ? "s" : ""} identified. Apply the recovery for ${event.type}.`
      : `Channel ${String.fromCharCode(65 + index)} identified. Check the other channel indicator.`;
  }

  applyRecovery(action) {
    const event = this.recoveryEvents[this.recoveryEventIndex];
    if (this.config.engine !== "blockage" || !event || !this.recoveryWarningActive) return;
    if (this.recoverySelectedChannels.length !== event.channels.length) {
      this.recoveryFeedback = "Identify every warning channel before applying a recovery.";
      return;
    }
    if (action !== event.action) {
      this.score -= 40;
      this.blockageMeter = Math.min(this.config.blockageLimit, this.blockageMeter + 20);
      this.updateFlowStatus();
      this.recoveryFeedback = `That recovery did not clear the ${event.type.toLowerCase()}. Try another virtual action.`;
      this.warningFlash = 0.7;
      return;
    }

    this.score += 150;
    this.blockageMeter = Math.max(0, this.blockageMeter - 20);
    this.recoveryEventIndex += 1;
    this.recoverySelectedChannels = [];
    this.updateFlowStatus();
    if (this.recoveryEventIndex >= this.config.recoveryEventCount) {
      this.recoveryWarningActive = false;
      this.recoveryResponseTimer = 0;
      this.score += this.config.taskBonus;
      this.completionBonusAwarded = true;
      this.recoveryFeedback = `All five virtual events resolved. Both channels are stable! +${this.config.taskBonus} bonus points.`;
      this.feedback = this.recoveryFeedback;
    } else {
      this.recoveryFeedback = "Virtual flow restored. Watch for the next channel warning.";
      this.feedback = this.recoveryFeedback;
      this.startRecoveryEvent();
    }
  }

  clearBlockage(index) {
    if (index >= 0 && index < this.blockageStatus.length && this.blockageStatus[index]) {
      this.blockageStatus[index] = false;
      this.score += 50;
      this.feedback = `Route ${index + 1} cleared. Supply flow restored.`;
    }
  }

  updatePressure(dt) {
    if (!["pressure", "ultimate"].includes(this.config.engine)) return;
    this.pressureFluctuationTimer += dt;
    if (this.pressureFluctuationTimer >= this.config.pressureInterval) {
      this.pressureFluctuationTimer = 0;
      const direction = Math.random() < 0.5 ? -1 : 1;
      this.pressureStability = Math.max(0, Math.min(100,
        this.pressureStability + direction * this.config.pressureFluctuation));
      this.pressureWarning = !this.isPressureSafe();
      this.warningFlash = this.pressureWarning ? 0.75 : this.warningFlash;
      this.feedback = this.pressureWarning
        ? "Pressure fluctuation detected. Restore the fictional stability meter to green."
        : "Pressure fluctuation monitored. Stability remains in the green zone.";
    }

    if (this.isPressureSafe()) {
      this.pressureSafeHold += dt;
      if (!this.pressureBonusAwarded && this.pressureSafeHold >= this.config.pressureHoldSeconds) {
        this.pressureBonusAwarded = true;
        this.score += this.config.pressureBonus;
        this.feedback = `Pressure stability held in the green zone. +${this.config.pressureBonus} points.`;
      }
    } else {
      this.pressureSafeHold = 0;
      this.pressureWarning = true;
      this.coreStability = Math.max(0, this.coreStability - 1.5 * dt);
    }
  }

  updateEmergency(dt) {
    if (this.config.engine !== "emergency" ||
      this.emergencyEventIndex >= this.emergencyEvents.length) return;
    this.emergencyResponseTimer = Math.max(0, this.emergencyResponseTimer - dt);
    if (this.emergencyResponseTimer > 0) return;

    this.score -= 30;
    this.emergencyMistakes += 1;
    this.emergencySelectedChannels = [];
    this.warningFlash = 0.75;
    this.emergencyResponseTimer = this.emergencyEvents[this.emergencyEventIndex].responseWindow;
    this.emergencyFeedback = "Response window elapsed. The same virtual warning is active; retry.";
  }

  awardUltimateStage(index, points, message) {
    if (this.ultimateStageBonuses[index]) return;
    this.ultimateStageBonuses[index] = true;
    this.score += points;
    this.feedback = `${message} +${points} stage points.`;
  }

  updateUltimateStages(dt) {
    if (this.phaseNumber !== 20) return;
    const config = this.config;
    if (this.sequenceCount >= config.sequenceCount && this.matches >= config.matches) {
      this.awardUltimateStage(0, config.stageBonus, "Master color sequence complete.");
    }
    if (this.temperatureTaskComplete) {
      this.awardUltimateStage(1, config.stageBonus, "Three-zone temperature stage complete.");
    }
    const allZonesSafe = this.kilnActive && this.kilnZones.every((zone) => this.isSafe(zone));
    const protectedCore = this.temperatureTaskComplete && allZonesSafe &&
      this.isPressureSafe() && this.coreStability > config.coreFloor;
    this.coreProtectionHold = protectedCore ? this.coreProtectionHold + dt : 0;
    if (this.coreProtectionHold >= config.coreProtectionSeconds) {
      if (!this.coreProtectionBonusAwarded) {
        this.coreProtectionBonusAwarded = true;
        this.score += 200;
        this.feedback = "Fragile core protected through the control hold. +200 points.";
      }
      this.awardUltimateStage(2, config.stageBonus, "Core protection stage complete.");
    }
    if (this.hopperTaskIndex >= config.hopperTaskCount &&
      this.syncTaskIndex >= config.conveyorTaskCount) {
      this.awardUltimateStage(3, config.stageBonus, "Hopper routes and conveyor syncs complete.");
    }
    if (this.balanceTaskIndex >= this.balanceTargets.length) {
      this.awardUltimateStage(4, config.stageBonus, "Dual-output balance stage complete.");
    }

    const finalStageReady = this.sequenceCount >= config.sequenceCount &&
      this.matches >= config.matches && this.temperatureHold >= config.safeSeconds &&
      this.hopperTaskIndex >= config.hopperTaskCount &&
      this.syncTaskIndex >= config.conveyorTaskCount &&
      this.balanceTaskIndex >= this.balanceTargets.length &&
      this.blockageStatus.every((blocked) => !blocked) && this.isSupplyBalanced() &&
      this.isPressureSafe() && this.coreStability > config.coreFloor &&
      this.kilnActive && this.kilnZones.every((zone) => this.isSafe(zone));
    this.ultimateFinalHold = finalStageReady ? this.ultimateFinalHold + dt : 0;
    if (this.ultimateFinalHold >= config.finalHoldSeconds && !this.completionBonusAwarded) {
      this.awardUltimateStage(5, config.stageBonus, "All final-stage indicators stabilized.");
      this.score += config.taskBonus;
      this.completionBonusAwarded = true;
      this.feedback = `ULTIMATE CHALLENGE COMPLETE! +${config.taskBonus} final bonus.`;
    }
  }

  isSafe(zone) {
    return zone.temperature >= zone.safeMin && zone.temperature <= zone.safeMax;
  }

  update(dt, player) {
    this.elapsedTime += dt;
    this.timeRemaining = Math.max(0, this.timeRemaining - dt);
    this.warningFlash = Math.max(0, this.warningFlash - dt);
    this.collisionCooldown = Math.max(0, this.collisionCooldown - dt);
    this.sequenceCompleteFlash = Math.max(0, this.sequenceCompleteFlash - dt);
    this.targetTimer += dt;
    if (this.targetInterval > 0 && this.targetTimer >= this.targetInterval) {
      this.targetTimer = 0;
      if (this.config.engine === "rapid") {
        this.attempts = Math.max(0, this.attempts - 1);
        this.matches = 0;
        this.comboScore = 0;
        this.targetInterval = Math.max(3, this.targetInterval - 0.5);
        this.warningFlash = 0.6;
        this.feedback = "Decision window expired — one attempt lost.";
      } else {
        this.targetColor = this.randomColor();
        this.feedback = "Target changed — match quickly!";
      }
    }
    this.nearPanel = Math.hypot(player.x + 16 - 680, player.y + 26 - 360) < 112;
    this.nearKiln = Math.hypot(player.x + 16 - 506, player.y + 26 - 418) < 112;

    this.hopperPositions.forEach((hopper) => {
      hopper.x += hopper.direction * hopper.speed * dt;
      if (hopper.x < 260 || hopper.x > 790) hopper.direction *= -1;
      if (this.config.engine !== "hoppers" && this.collisionCooldown <= 0 && this.rectsOverlap(player, hopper)) {
        this.collisionCount += 1;
        this.coreStability = Math.max(0, this.coreStability - 15);
        this.coreStabilities = this.coreStabilities.map((stability) => Math.max(0, stability - 15));
        this.collisionCooldown = 1.2;
        this.warningFlash = 0.8;
        this.feedback = "Hopper collision! Move clear of the marked machinery.";
      }
    });

    if (this.kilnActive) {
      this.kilnZones.forEach((zone) => {
        const zoneActive = this.config.engine === "zones" ? zone.active : this.kilnActive;
        if (!zoneActive) {
          zone.safeSeconds = 0;
          return;
        }
        const difference = zone.target - zone.temperature;
        zone.temperature += Math.sign(difference) * Math.min(Math.abs(difference), 12 * dt);
        const safetyLimit = [11, 12, 16, 17, 18, 19, 20].includes(this.phaseNumber) ? zone.safeMax + 20
          : this.config.engine === "zones" ? 210 : 125;
        if (zone.temperature >= safetyLimit) {
          zone.temperature = safetyLimit;
          this.kilnActive = false;
          this.overheat = true;
          if (this.config.engine !== "coreGuard") this.coreStability = Math.max(0, this.coreStability - 15);
          if (this.config.engine === "zones") this.kilnZones.forEach((kilnZone) => { kilnZone.active = false; });
          this.warningFlash = 1;
          this.feedback = "OVERHEAT! Kiln safety interlock engaged.";
        }
        zone.safeSeconds = this.isSafe(zone) ? zone.safeSeconds + dt : 0;
      });
    } else {
      this.kilnZones.forEach((zone) => { zone.safeSeconds = 0; });
    }

    if (this.config.engine === "coreGuard") {
      this.fluctuationTimer += dt;
      const interval = this.fluctuationCount === 0
        ? this.config.fluctuationInterval
        : this.config.fluctuationRepeat;
      if (this.fluctuationTimer >= interval) {
        this.fluctuationTimer = 0;
        this.fluctuationCount += 1;
        const zone = this.kilnZones[Math.floor(Math.random() * this.kilnZones.length)];
        const direction = Math.random() < 0.5 ? -1 : 1;
        zone.temperature = Math.max(70, Math.min(220, zone.temperature + direction * this.config.fluctuationMagnitude));
        zone.safeSeconds = 0;
        this.warningFlash = 0.75;
        this.feedback = `Temperature fluctuation detected in Zone ${zone.name}. Recheck its safe band.`;
      }

      const unsafeDistances = this.kilnZones.map((zone) => zone.temperature < zone.safeMin
        ? zone.safeMin - zone.temperature
        : zone.temperature > zone.safeMax
          ? zone.temperature - zone.safeMax
          : 0);
      const greatestDeviation = Math.max(...unsafeDistances);
      this.thermalWarning = greatestDeviation > 0;
      if (this.thermalWarning) {
        this.warningFlash = Math.max(this.warningFlash, 0.2);
        const drainRate = greatestDeviation <= 10 ? 1 : 3;
        this.coreStability = Math.max(0, Math.min(100, this.coreStability - drainRate * dt));
      }
    }
    if ([17, 18, 19, 20].includes(this.phaseNumber)) {
      this.fluctuationTimer += dt;
      const interval = this.fluctuationCount === 0
        ? this.config.fluctuationInterval
        : (this.config.fluctuationRepeat || this.config.fluctuationInterval);
      if (this.fluctuationTimer >= interval) {
        this.fluctuationTimer = 0;
        this.fluctuationCount += 1;
        const zone = this.kilnZones[Math.floor(Math.random() * this.kilnZones.length)];
        zone.temperature = Math.max(70, Math.min(220,
          zone.temperature + (Math.random() < 0.5 ? -1 : 1) * this.config.fluctuationMagnitude));
        zone.safeSeconds = 0;
        this.warningFlash = 0.75;
        this.feedback = `Kiln temperature fluctuation in Zone ${zone.name}. Restore its safe reading.`;
      }
    }

    if (this.config.engine === "combinedControl" || [17, 18, 19, 20].includes(this.phaseNumber)) {
      const unsafeDistances = this.kilnZones.map((zone) => zone.temperature < zone.safeMin
        ? zone.safeMin - zone.temperature
        : zone.temperature > zone.safeMax ? zone.temperature - zone.safeMax : 0);
      const greatestDeviation = Math.max(...unsafeDistances);
      this.thermalWarning = greatestDeviation > 0;
      if (this.thermalWarning) {
        const drainRate = greatestDeviation > 10 ? 3 : 1;
        this.coreStability = Math.max(0, this.coreStability - drainRate * dt);
      }
    }
    this.updatePressure(dt);
    this.updateEmergency(dt);

    if (this.config.engine === "conveyorSync" && this.conveyorActive) {
      const speedTooHigh = this.conveyorSpeed[0] > this.syncTargetSpeed + 10;
      if (speedTooHigh) {
        this.coreStability = Math.max(0, this.coreStability - 1.5 * dt);
        this.warningFlash = Math.max(this.warningFlash, 0.2);
      }
      if (this.conveyorSpeed[0] < this.syncTargetSpeed - 10) {
        this.conveyorStatus = "TOO SLOW — progress is falling behind the target.";
      } else if (speedTooHigh) {
        this.conveyorStatus = "TOO FAST — reduce speed to protect the fragile core.";
      } else {
        this.conveyorStatus = "Speed is near target. Synchronize at the marked indicator.";
      }
    } else if (this.config.engine === "conveyorSync") {
      this.conveyorStatus = "Conveyor stopped. Start it when all kiln zones are safe.";
    }

    if (this.config.engine === "blockage" && this.recoveryWarningActive) {
      this.recoveryResponseTimer = Math.max(0, this.recoveryResponseTimer - dt);
      if (this.recoveryResponseTimer === 0) {
        this.score -= 40;
        this.blockageMeter = Math.min(this.config.blockageLimit, this.blockageMeter + 20);
        this.recoverySelectedChannels = [];
        this.updateFlowStatus();
        this.warningFlash = 0.7;
        const event = this.recoveryEvents[this.recoveryEventIndex];
        this.recoveryResponseTimer = event ? event.responseWindow : 0;
        this.recoveryFeedback = "Response window elapsed. The same warning is active; identify it and retry.";
      }
    }

    const activeZone = this.kilnZones[this.activeZone];
    this.temperature = activeZone ? activeZone.temperature : 80;
    this.targetTemperature = activeZone ? activeZone.target : 100;

    if (this.isDistributionPhase()) {
      const balanced = this.leftChuteSupply >= 35 && this.leftChuteSupply <= 65 &&
        this.rightChuteSupply >= 35 && this.rightChuteSupply <= 65 &&
        this.siloSupply.reduce((sum, value) => sum + value, 0) <= 100;
      const requiresKiln = ["dualOutput", "combined", "emergency", "ultimate"].includes(this.config.engine);
      this.distributionHold = balanced && (!requiresKiln || (this.kilnActive && this.kilnZones.every((zone) => this.isSafe(zone)))) ? this.distributionHold + dt : 0;
      if (this.distributionHold >= (this.config.safeSeconds || 10)) this.markObjectivesFor("distribution");
    }

    if (this.config.engine === "conveyors" || this.config.engine === "combined" || this.config.engine === "ultimate") {
      const synced = Math.abs(this.conveyorSpeed[0] - this.conveyorSpeed[1]) <= 10;
      const balanced = this.leftChuteSupply >= 35 && this.leftChuteSupply <= 65;
      const safeFlow = this.kilnActive && this.kilnZones.every((zone) => this.isSafe(zone));
      this.conveyorHold = synced && balanced && safeFlow ? this.conveyorHold + dt : 0;
    }

    const allZonesSafe = this.kilnZones.every((zone) => this.isSafe(zone));
    if (this.kilnActive && allZonesSafe) this.temperatureHold += dt;
    else this.temperatureHold = 0;

    if (this.config.engine === "conveyorSync" && !this.safeTemperatureBonusAwarded &&
      this.temperatureHold >= this.config.safeSeconds) {
      this.safeTemperatureBonusAwarded = true;
      this.score += this.config.safeTemperatureBonus;
      this.feedback = `All three kiln zones held safe. +${this.config.safeTemperatureBonus} points.`;
    }

    if (["combinedControl", "pressure", "emergency", "ultimate"].includes(this.config.engine) &&
      !this.temperatureTaskComplete &&
      this.temperatureHold >= this.config.safeSeconds) {
      this.temperatureTaskComplete = true;
      this.temperatureBonusAwarded = true;
      this.score += this.config.temperatureBonus || 150;
      this.feedback = `All three kiln zones held safe. Temperature task complete! +${this.config.temperatureBonus || 150} points.`;
    }
    if (this.phaseNumber === 17 && !this.temperatureBonusAwarded &&
      this.temperatureHold >= this.config.safeSeconds) {
      this.temperatureTaskComplete = true;
      this.temperatureBonusAwarded = true;
      this.score += 200;
      this.feedback = "Three-zone master temperature stage complete! +200 points.";
    }
    if (this.phaseNumber === 18 && this.matches >= this.config.matches &&
      !this.completionBonusAwarded) {
      this.completionBonusAwarded = true;
      this.score += this.config.taskBonus;
      this.feedback = `All five pressure-sequence colors aligned! +${this.config.taskBonus} bonus points.`;
    }

    if (this.config.engine === "hoppers" || this.config.engine === "blockage") this.updateFlowStatus();
    this.updateOutputFlow(dt);
    this.updateUltimateStages(dt);
    if (this.config.engine === "combinedControl" && !this.completionBonusAwarded &&
      this.matches >= this.config.matches && this.temperatureTaskComplete &&
      this.hopperTaskIndex >= this.config.hopperTaskCount && this.balanceTaskComplete &&
      this.coreStability > 50) {
      this.completionBonusAwarded = true;
      this.score += this.config.taskBonus;
      this.feedback = `All four industrial tasks complete! +${this.config.taskBonus} bonus points.`;
    }
    if (this.phaseNumber === 17 && !this.completionBonusAwarded &&
      this.masterMatchCount >= this.config.matches && this.temperatureHold >= this.config.safeSeconds &&
      this.balanceTaskComplete && this.coreStability > this.config.coreFloor) {
      this.completionBonusAwarded = true;
      this.score += this.config.taskBonus;
      this.feedback = `All three master stages complete! +${this.config.taskBonus} bonus points.`;
    }

    this.updateObjectiveState();
    const completed = this.isPhaseComplete();
    const failed = this.timeRemaining <= 0 || this.coreStability <= 0 ||
      (this.config.engine === "rapid" && this.attempts <= 0) ||
      (["hoppers", "blockage"].includes(this.config.engine) && this.blockageMeter >= this.config.blockageLimit) ||
      (this.config.engine === "supplyTasks" && this.chuteOverload.some((meter) => meter >= 100)) ||
      (["combinedControl", "master"].includes(this.config.engine) && this.overloadMeter >= 100) ||
      (["emergency", "ultimate"].includes(this.config.engine) && this.overloadMeter >= this.config.blockageLimit) ||
      (this.config.engine === "emergency" && this.emergencyMistakes >= this.config.mistakeLimit) ||
      (["pressure", "ultimate"].includes(this.config.engine) &&
        (this.pressureStability <= 0 || this.pressureStability >= this.config.pressureFailureLimit)) ||
      this.collisionCount > (this.config.collisionLimit || Infinity);
    return { completed, failed };
  }

  isDistributionPhase() {
    return ["distribution", "conveyors", "dualOutput", "combined", "emergency", "ultimate"].includes(this.config.engine);
  }

  markObjectivesFor(engine) {
    if (engine === "distribution") this.objectives.forEach((objective) => { objective.completed = true; });
  }

  updateObjectiveState() {
    const engine = this.config.engine;
    const enoughMatches = this.matches >= (this.config.matches || 3);
    const safeTime = this.temperatureHold >= (this.config.safeSeconds || 5);
    const allZonesSafe = this.kilnActive && this.kilnZones.every((zone) => zone.safeSeconds >= (this.config.safeSeconds || 5));
    const noBlockages = this.blockageStatus.every((blocked) => !blocked);
    const allSilos = this.siloActive.every(Boolean);
    const balanced = this.leftChuteSupply >= 35 && this.leftChuteSupply <= 65;
    const noCollisions = this.collisionCount <= (this.config.collisionLimit || Infinity);
    const targetsSafe = this.kilnZones.every((zone) => zone.target >= zone.safeMin && zone.target <= zone.safeMax);

    if (engine === "pressure" && this.phaseNumber === 18) {
      this.objectives[0].completed = this.temperatureTaskComplete;
      this.objectives[1].completed = this.matches >= this.config.matches;
      this.objectives[2].completed = this.coreStability > this.config.coreFloor && this.isPressureSafe();
    } else if (engine === "emergency" && this.phaseNumber === 19) {
      this.objectives[0].completed = this.emergencyEventIndex >= this.config.emergencyEventCount;
      this.objectives[1].completed = this.isSupplyBalanced() && this.overloadMeter < this.config.blockageLimit;
      this.objectives[2].completed = this.temperatureTaskComplete && this.coreStability > this.config.coreFloor;
    } else if (engine === "ultimate" && this.phaseNumber === 20) {
      this.objectives[0].completed = this.sequenceCount >= this.config.sequenceCount && this.matches >= this.config.matches;
      this.objectives[1].completed = this.temperatureTaskComplete &&
        this.kilnZones.every((zone) => zone.safeSeconds >= this.config.safeSeconds);
      this.objectives[2].completed = this.coreProtectionBonusAwarded && this.coreStability > this.config.coreFloor;
      this.objectives[3].completed = this.hopperTaskIndex >= this.config.hopperTaskCount &&
        this.syncTaskIndex >= this.config.conveyorTaskCount;
      this.objectives[4].completed = this.balanceTaskIndex >= this.balanceTargets.length;
      this.objectives[5].completed = this.blockageStatus.every((blocked) => !blocked) &&
        this.isPressureSafe() && this.ultimateFinalHold >= this.config.finalHoldSeconds;
    } else if (engine === "intro") {
      this.objectives[0].completed = enoughMatches;
      this.objectives[1].completed = safeTime;
      if (this.objectives[2]) this.objectives[2].completed = this.coreStability >= this.config.coreFloor;
    } else if (engine === "dualSilo") {
      this.objectives[0].completed = enoughMatches;
      this.objectives[1].completed = allSilos;
      this.objectives[2].completed = safeTime;
    } else if (engine === "supplyTasks") {
      this.objectives[0].completed = this.isSupplyBalanced();
      this.objectives[1].completed = this.balanceTaskIndex >= this.balanceTargets.length;
      this.objectives[2].completed = this.chuteOverload.every((meter) => meter < 100);
    } else if (engine === "combinedControl") {
      this.objectives[0].completed = enoughMatches;
      this.objectives[1].completed = this.temperatureTaskComplete;
      this.objectives[2].completed = this.hopperTaskIndex >= this.config.hopperTaskCount;
      this.objectives[3].completed = this.balanceTaskComplete && this.isSupplyBalanced();
      this.objectives[4].completed = this.coreStability > 50;
    } else if (engine === "master" && this.phaseNumber === 17) {
      this.objectives[0].completed = this.masterMatchCount >= this.config.matches;
      this.objectives[1].completed = this.temperatureHold >= this.config.safeSeconds;
      this.objectives[2].completed = this.balanceTaskComplete && this.isSupplyBalanced() &&
        this.coreStability > this.config.coreFloor;
    } else if (engine === "sequence" || engine === "master") {
      this.objectives[0].completed = engine === "master"
        ? this.sequenceCount >= this.config.sequenceCount
        : this.sequenceCount > 0;
      this.objectives[1].completed = engine === "master"
        ? this.coreStabilities.every((stability) => stability > 0)
        : this.sequenceCount >= this.config.sequenceCount;
      if (this.objectives[2]) this.objectives[2].completed = this.coreStability > 0 && this.temperatureHold >= 5;
    } else if (engine === "zones" || engine === "pressure") {
      this.objectives[0].completed = targetsSafe;
      this.objectives[1].completed = allZonesSafe;
      if (engine === "pressure") this.objectives[2].completed = this.coreStabilities.every((stability) => stability >= this.config.coreFloor);
    } else if (engine === "coreGuard") {
      if (this.phaseNumber === 11) {
        this.objectives[0].completed = enoughMatches;
        this.objectives[1].completed = targetsSafe;
        this.objectives[2].completed = safeTime;
        this.objectives[3].completed = this.coreStability > this.config.coreFloor;
      } else {
        this.objectives[0].completed = this.coreStability >= this.config.coreFloor;
        this.objectives[1].completed = safeTime;
      }
    } else if (engine === "auger") {
      this.objectives[0].completed = enoughMatches;
      this.objectives[1].completed = this.collisionCount <= 4;
      this.objectives[2].completed = noBlockages && this.coreStability > 0 && safeTime;

    } else if (engine === "conveyorSync") {
      this.objectives[0].completed = this.syncTaskIndex >= this.config.conveyorTaskCount;
      this.objectives[1].completed = this.kilnActive && this.kilnZones.every((zone) => this.isSafe(zone));
      this.objectives[2].completed = this.coreStability > 50;
    } else if (engine === "hoppers") {
      this.objectives[0].completed = this.hopperTaskIndex >= this.config.hopperTaskCount;
      this.objectives[1].completed = enoughMatches;
      this.objectives[2].completed = this.flowStable;
    } else if (engine === "blockage") {
      this.objectives[0].completed = this.recoveryEventIndex >= this.config.recoveryEventCount;
      this.objectives[1].completed = !this.recoveryWarningActive && this.recoveryEventIndex >= this.config.recoveryEventCount;
      this.objectives[2].completed = this.blockageMeter < this.config.blockageLimit;
    } else if (engine === "conveyors") {
      this.objectives[0].completed = Math.abs(this.conveyorSpeed[0] - this.conveyorSpeed[1]) <= 10;
      this.objectives[1].completed = balanced;
      this.objectives[2].completed = this.conveyorHold >= this.config.safeSeconds && safeTime;
    } else if (engine === "distribution") {
      this.objectives[0].completed = balanced;
      this.objectives[1].completed = this.distributionHold >= (this.config.safeSeconds || 10);
    } else if (engine === "dualOutput") {
      this.objectives[0].completed = enoughMatches;
      this.objectives[1].completed = balanced && this.distributionHold >= this.config.safeSeconds;
      this.objectives[2].completed = safeTime;
    } else if (engine === "combined") {
      this.objectives[0].completed = enoughMatches;
      this.objectives[1].completed = this.kilnActive && allZonesSafe && this.coreStabilities.every((stability) => stability >= 60);
      this.objectives[2].completed = noBlockages && balanced && this.distributionHold >= this.config.safeSeconds && this.siloActive.every(Boolean);
    } else if (engine === "emergency") {
      this.objectives[0].completed = enoughMatches;
      this.objectives[1].completed = balanced && this.collisionCount <= 5 && this.distributionHold >= this.config.safeSeconds;
      this.objectives[2].completed = this.temperatureHold >= this.config.safeSeconds;
    } else if (engine === "rapid") {
      this.objectives[0].completed = enoughMatches;
      this.objectives[1].completed = safeTime;
    } else {
      this.objectives[0].completed = enoughMatches || (engine === "ultimate" && enoughMatches);
      this.objectives.forEach((objective, index) => {
        if (index > 0 && engine !== "ultimate") objective.completed = enoughMatches && (index === this.objectives.length - 1 ? noCollisions : this.kilnActive);
      });
      if (engine === "ultimate") {
        this.objectives[0].completed = allSilos && noBlockages;
        this.objectives[1].completed = enoughMatches;
        this.objectives[2].completed = this.temperatureHold >= this.config.safeSeconds &&
          this.coreStabilities.every((stability) => stability > 0) && balanced &&
          this.distributionHold >= this.config.safeSeconds && this.conveyorHold >= this.config.safeSeconds;
      }
    }
  }

  isPhaseComplete() {
    const engine = this.config.engine;
    if (engine === "pressure" && this.phaseNumber === 18) {
      return this.matches >= this.config.matches && this.temperatureTaskComplete &&
        this.kilnActive && this.kilnZones.every((zone) => zone.safeSeconds >= this.config.safeSeconds) &&
        this.pressureSafeHold >= this.config.pressureHoldSeconds && this.isPressureSafe() &&
        this.coreStability > this.config.coreFloor;
    }
    if (engine === "emergency" && this.phaseNumber === 19) {
      return this.emergencyEventIndex >= this.config.emergencyEventCount &&
        this.temperatureTaskComplete && this.kilnActive &&
        this.kilnZones.every((zone) => zone.safeSeconds >= this.config.safeSeconds) &&
        this.isSupplyBalanced() && this.overloadMeter < this.config.blockageLimit &&
        this.coreStability > this.config.coreFloor &&
        this.emergencyMistakes < this.config.mistakeLimit;
    }
    if (engine === "ultimate" && this.phaseNumber === 20) {
      return this.matches >= this.config.matches && this.sequenceCount >= this.config.sequenceCount &&
        this.temperatureTaskComplete && this.temperatureHold >= this.config.safeSeconds &&
        this.kilnActive && this.kilnZones.every((zone) => zone.safeSeconds >= this.config.safeSeconds) &&
        this.coreProtectionBonusAwarded && this.coreStability > this.config.coreFloor &&
        this.hopperTaskIndex >= this.config.hopperTaskCount &&
        this.syncTaskIndex >= this.config.conveyorTaskCount &&
        this.balanceTaskIndex >= this.balanceTargets.length &&
        this.blockageStatus.every((blocked) => !blocked) && this.isSupplyBalanced() &&
        this.isPressureSafe() && this.ultimateFinalHold >= this.config.finalHoldSeconds &&
        this.overloadMeter < this.config.blockageLimit;
    }
    if (engine === "supplyTasks") {
      return this.balanceTaskIndex >= this.balanceTargets.length &&
        this.isSupplyBalanced() && this.chuteOverload.every((meter) => meter < this.config.blockageLimit);
    }
    if (engine === "combinedControl") {
      return this.matches >= this.config.matches && this.temperatureTaskComplete &&
        this.hopperTaskIndex >= this.config.hopperTaskCount && this.balanceTaskComplete &&
        this.isSupplyBalanced() && this.coreStability > 50 && this.overloadMeter < this.config.blockageLimit;
    }
    if (engine === "master" && this.phaseNumber === 17) {
      return this.masterMatchCount >= this.config.matches &&
        this.temperatureHold >= this.config.safeSeconds &&
        this.kilnZones.every((zone) => zone.safeSeconds >= this.config.safeSeconds) &&
        this.balanceTaskComplete && this.isSupplyBalanced() &&
        this.coreStability > this.config.coreFloor && this.overloadMeter < this.config.blockageLimit;
    }
    if (engine === "intro") return this.matches >= (this.config.matches || 3) &&
      this.temperatureHold >= (this.config.safeSeconds || 5) &&
      this.coreStability >= (this.config.coreFloor || 0);
    if (engine === "dualSilo") return this.matches >= this.config.matches && this.siloActive.every(Boolean) && this.temperatureHold >= this.config.safeSeconds;
    if (engine === "sequence" || engine === "master") return this.sequenceCount >= this.config.sequenceCount && this.coreStability > 0 && this.temperatureHold >= 5;
    if (engine === "distribution") return this.distributionHold >= this.config.safeSeconds;
    if (engine === "auger") return this.matches >= this.config.matches && this.collisionCount <= this.config.collisionLimit && this.blockageStatus.every((blocked) => !blocked) && this.coreStability > 0 && this.temperatureHold >= this.config.safeSeconds;
    if (engine === "zones") return this.kilnZones.every((zone) => zone.active && zone.safeSeconds >= this.config.safeSeconds) && this.coreStability > 0;
    if (engine === "pressure") return this.kilnActive && this.kilnZones.every((zone) => zone.safeSeconds >= this.config.safeSeconds) && this.coreStabilities.every((stability) => stability >= (this.config.coreFloor || 0));
    if (engine === "rapid") return this.matches >= this.config.matches && this.temperatureHold >= this.config.safeSeconds && this.coreStability > 0;
    if (engine === "coreGuard") {
      if (this.phaseNumber === 11) {
        return this.matches >= this.config.matches &&
          this.temperatureHold >= this.config.safeSeconds &&
          this.coreStability > this.config.coreFloor &&
          this.kilnZones.every((zone) => zone.target >= zone.safeMin && zone.target <= zone.safeMax);
      }
      return this.temperatureHold >= this.config.safeSeconds && this.coreStability >= this.config.coreFloor;
    }
    if (engine === "conveyorSync") {
      return this.syncTaskIndex >= this.config.conveyorTaskCount &&
        this.kilnActive && this.kilnZones.every((zone) => this.isSafe(zone)) &&
        this.coreStability > 50;
    }
    if (engine === "conveyors") return this.conveyorHold >= this.config.safeSeconds && this.kilnActive && this.temperatureHold >= this.config.safeSeconds;
    if (engine === "hoppers") return this.matches >= this.config.matches &&
      this.hopperTaskIndex >= this.config.hopperTaskCount && this.flowStable;
    if (engine === "blockage") return this.recoveryEventIndex >= this.config.recoveryEventCount &&
      !this.recoveryWarningActive && this.blockageMeter < this.config.blockageLimit;
    if (engine === "dualOutput") return this.matches >= this.config.matches && this.distributionHold >= this.config.safeSeconds && this.temperatureHold >= this.config.safeSeconds;
    if (engine === "combined") return this.matches >= this.config.matches && this.temperatureHold >= this.config.safeSeconds && this.blockageStatus.every((blocked) => !blocked) && this.distributionHold >= this.config.safeSeconds && this.siloActive.every(Boolean) && this.conveyorHold >= this.config.safeSeconds;
    if (engine === "emergency") return this.matches >= this.config.matches && this.distributionHold >= this.config.safeSeconds && this.collisionCount <= 5 && this.temperatureHold >= this.config.safeSeconds;
    if (engine === "ultimate") return this.matches >= this.config.matches && this.siloActive.every(Boolean) && this.blockageStatus.every((blocked) => !blocked) && this.temperatureHold >= this.config.safeSeconds && this.distributionHold >= this.config.safeSeconds && this.conveyorHold >= this.config.safeSeconds;
    return this.matches >= (this.config.matches || 3) && this.temperatureHold >= (this.config.safeSeconds || 5);
  }

  getInstructionText(active) {
    if (!active) return `Level ${this.config.level} // Phase ${this.phaseNumber}: ${this.config.title}.`;
    if (this.config.engine === "conveyorSync" && this.conveyorActive) return this.conveyorStatus;
    if (this.config.engine === "hoppers" && !this.flowStable) return "FLOW WARNING: Select the indicated hopper route and color to restore simulated flow.";
    if (this.config.engine === "blockage" && this.recoveryWarningActive) {
      return `VIRTUAL ${this.recoveryEvents[this.recoveryEventIndex].type}: respond within ${Math.ceil(this.recoveryResponseTimer)} seconds.`;
    }
    if (this.phaseNumber === 11 && this.thermalWarning) {
      const unsafeZones = this.kilnZones.filter((zone) => !this.isSafe(zone)).map((zone) => zone.name);
      return `CORE WARNING: Zone${unsafeZones.length > 1 ? "s" : ""} ${unsafeZones.join(", ")} outside safe band. Stabilize the kiln.`;
    }
    if (this.config.engine === "auger" && this.blockageStatus.some(Boolean)) {
      return this.nearPanel
        ? "AUGER BLOCKAGE WARNING! Press [E] at the control panel to reset simulated flow."
        : "AUGER BLOCKAGE WARNING! Reach the control panel to reset simulated flow.";
    }
    if (this.nearPanel || this.nearKiln) return "Press [E] to operate the control panel.";
    return `Level ${this.config.level} // Phase ${this.phaseNumber}: ${this.config.title}. Reach the control panel.`;
  }

  rectsOverlap(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  }

  render(ctx, player) {
    const palette = ["#15212b", "#18272b", "#201f29", "#292019", "#1a1b29"];
    const phasePalettes = {
      6: "#17243a",
      7: "#1a2b27",
      8: "#2b211b",
      9: "#29202d",
      10: "#142238",
      12: "#172b39",
      13: "#252319",
      14: "#301b20",
      18: "#1d2b3a",
      19: "#30201d",
      20: "#172f30"
    };
    const base = phasePalettes[this.phaseNumber] || palette[this.config.level - 1];
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 960, 540);
    ctx.fillStyle = "#26363b";
    ctx.fillRect(0, 454, 960, 86);
    ctx.fillStyle = "#667477";
    ctx.fillRect(0, 454, 960, 8);
    for (let x = 25; x < 950; x += 35) {
      ctx.fillStyle = "#303f44";
      ctx.fillRect(x, 0, 4, 454);
    }
    const siloCount = this.config.level + 1;
    for (let i = 0; i < siloCount; i++) this.drawSilo(ctx, 48 + i * (850 / siloCount), 90 + (i % 2) * 15, 105, i);
    this.drawInfrastructure(ctx);
    this.drawConveyors(ctx);
    this.drawKiln(ctx);
    this.drawPanel(ctx);
    this.drawChutes(ctx);
    this.drawCore(ctx);
    this.drawHoppers(ctx);
    this.drawWarnings(ctx);
    this.drawPlayer(ctx, player);
    this.drawPrompt(ctx);
  }

  drawSilo(ctx, x, y, width, index) {
    ctx.fillStyle = "#35464c";
    ctx.fillRect(x, y, width, 240);
    ctx.fillStyle = "#627276";
    ctx.fillRect(x + 10, y + 4, 16, 230);
    ctx.fillStyle = "#1f2c30";
    for (let h = y + 32; h < y + 224; h += 45) ctx.fillRect(x, h, width, 4);
    ctx.fillStyle = "#bc852b";
    ctx.fillRect(x + 12, y + 140, width - 24, 62);
    ctx.fillStyle = "#e7b23e";
    for (let n = 0; n < 6; n++) ctx.fillRect(x + 14 + n * 13, y + 145 + (n % 2) * 12, 10, 7);
    ctx.fillStyle = "#111a1e";
    ctx.fillRect(x + 12, y + 9, width - 24, 16);
    ctx.fillStyle = "#f4ca64";
    ctx.font = "bold 9px Consolas, monospace";
    ctx.textAlign = "center";
    ctx.fillText(`SILO ${String.fromCharCode(65 + index)}`, x + width / 2, y + 21);
    ctx.textAlign = "left";
  }

  drawInfrastructure(ctx) {
    ctx.fillStyle = "#526369";
    ctx.fillRect(22, 52, 916, 14);
    ctx.fillRect(22, 71, 656, 9);
    ctx.fillStyle = "#879191";
    ctx.fillRect(22, 54, 916, 4);
    ctx.fillRect(22, 73, 656, 3);
    for (const x of [126, 332, 506, 720, 880]) {
      ctx.fillStyle = "#28383d";
      ctx.fillRect(x, 47, 10, 26);
      ctx.fillStyle = "#c65345";
      ctx.fillRect(x - 5, 43, 20, 4);
    }
    ctx.fillStyle = "#47585d";
    ctx.fillRect(352, 78, 13, 233);
    ctx.fillRect(365, 299, 168, 13);
    ctx.fillStyle = "#728084";
    ctx.fillRect(356, 78, 4, 225);
    for (let i = 0; i < 6; i++) {
      const phase = (this.elapsedTime * 0.6 + i * 0.19) % 1;
      const x = 340 + Math.sin(this.elapsedTime * 1.7 + i) * 8;
      const y = 110 - phase * 56;
      ctx.globalAlpha = 0.25 * (1 - phase);
      ctx.fillStyle = "#c5d3d4";
      ctx.fillRect(x, y, 5 + phase * 5, 5 + phase * 5);
    }
    ctx.globalAlpha = 1;
  }

  drawConveyors(ctx) {
    const count = ["conveyors", "conveyorSync", "combined", "ultimate"].includes(this.config.engine) ? 2 : 1;
    for (let i = 0; i < count; i++) {
      const x = 120 + i * 340;
      const y = 410 - i * 35;
      ctx.fillStyle = "#11191d";
      ctx.fillRect(x, y, 280, 18);
      ctx.fillStyle = "#879191";
      ctx.fillRect(x + 4, y + 3, 272, 12);
      const speed = this.conveyorSpeed[i] || 50;
      const beltRunning = !["conveyorSync", "ultimate"].includes(this.config.engine) || this.conveyorActive;
      const offset = beltRunning ? Math.floor(this.elapsedTime * (8 + speed / 4)) % 20 : 0;
      ctx.fillStyle = "#29373b";
      for (let sx = x + offset; sx < x + 280; sx += 20) ctx.fillRect(sx, y + 4, 5, 10);
      for (let g = 0; g < 9; g++) {
        const grainOffset = beltRunning ? this.elapsedTime * (4 + speed / 10) : 0;
        const gx = x + 20 + ((g * 28 + grainOffset) % 250);
        ctx.fillStyle = "#e7b23e";
        ctx.fillRect(gx, y - 5, 8, 5);
      }
    }
  }

  drawKiln(ctx) {
    const unit = this.config.temperatureUnit ? "" : "°";
    ctx.fillStyle = "#37464b";
    ctx.fillRect(435, 354, 150, 112);
    ctx.fillStyle = this.kilnActive ? "#d96a31" : "#121a1e";
    ctx.fillRect(468, 389, 84, 43);
    if (this.kilnActive) {
      for (let i = 0; i < 5; i++) {
        const flame = 12 + Math.round((Math.sin(this.elapsedTime * 12 + i) + 1) * 7);
        ctx.fillStyle = i % 2 ? "#ffd166" : "#f97335";
        ctx.fillRect(475 + i * 14, 432 - flame, 9, flame);
      }
    }
    ctx.fillStyle = "#10191d";
    ctx.fillRect(466, 363, 88, 17);
    ctx.fillStyle = "#f8cd69";
    ctx.font = "bold 10px Consolas, monospace";
    ctx.textAlign = "center";
    ctx.fillText(`ZONE ${this.kilnZones[this.activeZone].name}: ${Math.round(this.temperature)}${unit}`, 510, 375);
    ctx.textAlign = "left";
    this.kilnZones.forEach((zone, i) => {
      ctx.fillStyle = this.isSafe(zone) ? "#49db82" : "#f37450";
      ctx.fillRect(471 + i * 28, 442, 20, 6);
    });
  }

  drawPanel(ctx) {
    ctx.fillStyle = "#35464c";
    ctx.fillRect(642, 314, 76, 80);
    ctx.fillStyle = "#10191d";
    ctx.fillRect(651, 324, 58, 25);
    ctx.fillStyle = "#7de0ce";
    ctx.font = "bold 9px Consolas, monospace";
    ctx.textAlign = "center";
    ctx.fillText(`P-${this.phaseNumber}`, 680, 340);
    this.colors.slice(0, 5).forEach((color, index) => {
      const colors = { blue: "#38bdf8", green: "#4ade80", yellow: "#facc15", orange: "#fb923c", red: "#f87171" };
      ctx.fillStyle = colors[color];
      ctx.fillRect(650 + index * 12, 360, 9, 9);
      if (["sequence", "master", "pressure", "ultimate"].includes(this.config.engine) &&
        (this.sequenceLit.includes(color) || (this.sequenceCompleteFlash > 0 && this.lastCompletedSequence.includes(color)))) {
        ctx.fillStyle = "#4ade80";
        ctx.fillRect(651 + index * 12, 371, 7, 3);
      }
      if (this.config.engine === "rapid" && this.targetColor === color) {
        ctx.save();
        ctx.globalAlpha = 0.45 + Math.sin(this.elapsedTime * 12) * 0.25;
        ctx.strokeStyle = colors[color];
        ctx.lineWidth = 2;
        ctx.strokeRect(648 + index * 12, 358, 13, 13);
        ctx.restore();
      }
    });
    if (["dualSilo", "combined"].includes(this.config.engine)) {
      this.siloActive.forEach((active, index) => {
        const x = 756 + index * 82;
        ctx.fillStyle = "#26363b";
        ctx.fillRect(x, 314, 62, 67);
        ctx.fillStyle = "#526369";
        ctx.fillRect(x + 4, 318, 54, 59);
        ctx.fillStyle = "#10191d";
        ctx.fillRect(x + 8, 324, 46, 19);
        ctx.fillStyle = "#f4ca64";
        ctx.font = "bold 8px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.fillText(`SILO ${index === 0 ? "A" : "B"}`, x + 31, 337);
        ctx.fillStyle = active ? "#4ade80" : "#b77e35";
        ctx.fillRect(x + 12, 351, 12, 8);
        ctx.fillRect(x + 28, 351, 12, 8);
        ctx.fillStyle = active ? "#70e79e" : "#7f8a84";
        ctx.fillRect(x + 15, 365, 32, 4);
      });
    }
    ctx.textAlign = "left";
  }

  drawChutes(ctx) {
    ctx.fillStyle = "#56666a";
    ctx.fillRect(198, 340, 34, 86);
    ctx.fillRect(742, 340, 34, 86);
    ctx.fillStyle = "#11191d";
    ctx.fillRect(202, 389, 26, 22);
    ctx.fillRect(746, 389, 26, 22);
    ctx.fillStyle = "#f1c15c";
    ctx.font = "bold 9px Consolas, monospace";
    ctx.fillText(`L ${Math.round(this.leftChuteSupply)}%`, 186, 333);
    ctx.fillText(`R ${Math.round(this.rightChuteSupply)}%`, 730, 333);
    ctx.fillStyle = "#e5aa3c";
    for (let i = 0; i < 5; i++) {
      if (this.leftChuteSupply > i * 20) ctx.fillRect(205 + i * 4, 394, 3, 12);
      if (this.rightChuteSupply > i * 20) ctx.fillRect(749 + i * 4, 394, 3, 12);
    }
  }

  drawCore(ctx) {
    const color = this.coreStability < 40 ? "#ff6559" : "#f4bd52";
    const coreX = ["conveyorSync", "ultimate"].includes(this.config.engine)
      ? 145 + Math.round(620 * this.conveyorProgress / 100)
      : 295;
    const coreY = ["conveyorSync", "ultimate"].includes(this.config.engine) ? 382 : 391;
    ctx.fillStyle = "#202d32";
    ctx.fillRect(coreX, coreY, 48, 48);
    ctx.fillStyle = color;
    ctx.fillRect(coreX + 10, coreY + 10, 28, 28);
    ctx.fillStyle = "#fff3c9";
    ctx.fillRect(coreX + 18, coreY + 17, 9, 9);
    ctx.fillStyle = "#e6dec5";
    ctx.font = "bold 9px Consolas, monospace";
    ctx.textAlign = "center";
    ctx.fillText(`CORE ${Math.round(this.coreStability)}%`, coreX + 24, coreY + 62);
    ctx.textAlign = "left";
  }

  drawHoppers(ctx) {
    this.hopperPositions.forEach((hopper, index) => {
      ctx.fillStyle = this.warningFlash > 0 ? "#f45145" : "#ad762e";
      ctx.fillRect(hopper.x, hopper.y, hopper.width, hopper.height);
      ctx.fillStyle = "#263338";
      ctx.fillRect(hopper.x + 7, hopper.y + 5, hopper.width - 14, 6);
      ctx.fillStyle = "#d6a542";
      ctx.fillRect(hopper.x + 10, hopper.y + 17, hopper.width - 20, 5);
      ctx.fillStyle = "#f7e1a1";
      ctx.font = "bold 8px Consolas, monospace";
      const hopperMode = ["hoppers", "ultimate"].includes(this.config.engine);
      ctx.fillText(hopperMode ? `HOPPER ${String.fromCharCode(65 + index)}` : `AUGER ${index + 1}`, hopper.x - 3, hopper.y - 5);
      if (hopperMode) {
        ctx.fillStyle = "#879191";
        ctx.fillRect(260, hopper.y + 31, 530, 3);
        ctx.fillStyle = "#f1c15c";
        ctx.fillRect(hopper.x + 20, hopper.y + 29, 8, 7);
      }
    });
  }

  drawWarnings(ctx) {
    const warning = this.warningFlash > 0 || this.overheat || this.thermalWarning || this.pressureWarning;
    [170, 506, 880].forEach((x, index) => {
      ctx.fillStyle = "#25343a";
      ctx.fillRect(x - 9, 55, 18, 8);
      ctx.fillStyle = warning ? "#f45145" : index % 2 ? "#49d78b" : "#f2b84b";
      ctx.fillRect(x - 5, 63, 10, 9);
    });
    this.blockageStatus.forEach((blocked, index) => {
      if (!blocked) return;
      ctx.fillStyle = "#ff5d52";
      ctx.fillRect(364 + index * 54, 293, 12, 12);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 8px Consolas, monospace";
      ctx.fillText("!", 368 + index * 54, 302);
    });
    if (this.config.engine === "blockage") {
      const event = this.recoveryEvents[this.recoveryEventIndex];
      [0, 1].forEach((channel) => {
        const warning = this.recoveryWarningActive && event.channels.includes(channel);
        const caution = this.recoveryWarningActive && event.cautionChannel === channel;
        const x = channel === 0 ? 394 : 548;
        ctx.fillStyle = "#10191d";
        ctx.fillRect(x, 302, 108, 36);
        ctx.strokeStyle = warning ? "#f45145" : caution ? "#f2b84b" : "#49d78b";
        ctx.strokeRect(x, 302, 108, 36);
        ctx.fillStyle = warning ? "#f45145" : caution ? "#f2b84b" : "#49d78b";
        ctx.font = "bold 9px Consolas, monospace";
        ctx.fillText(`CHANNEL ${String.fromCharCode(65 + channel)}`, x + 7, 315);
        ctx.fillText(warning ? event.type : caution ? "CAUTION" : "FLOW GREEN", x + 7, 329);
      });
    }
    if (this.config.engine === "emergency") {
      const event = this.emergencyEvents[this.emergencyEventIndex];
      [0, 1].forEach((channel) => {
        const active = event && event.channels.includes(channel);
        const caution = event && event.cautionChannel === channel;
        const x = channel === 0 ? 394 : 548;
        ctx.fillStyle = "#10191d";
        ctx.fillRect(x, 302, 108, 36);
        ctx.strokeStyle = active ? "#f45145" : caution ? "#f2b84b" : "#49d78b";
        ctx.strokeRect(x, 302, 108, 36);
        ctx.fillStyle = active ? "#f45145" : caution ? "#f2b84b" : "#49d78b";
        ctx.font = "bold 9px Consolas, monospace";
        ctx.fillText(`CHUTE ${String.fromCharCode(65 + channel)}`, x + 7, 315);
        ctx.fillText(active ? "WARNING" : caution ? "CAUTION" : "FLOW GREEN", x + 7, 329);
      });
    }
    if (["pressure", "ultimate"].includes(this.config.engine)) {
      const x = 756;
      const y = 260;
      const safe = this.isPressureSafe();
      ctx.fillStyle = "#26363b";
      ctx.fillRect(x, y, 154, 66);
      ctx.fillStyle = "#10191d";
      ctx.fillRect(x + 7, y + 7, 140, 50);
      ctx.fillStyle = safe ? "#49db82" : "#f45145";
      ctx.font = "bold 9px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillText(`PRESSURE ${Math.round(this.pressureStability)}%`, x + 77, y + 20);
      ctx.fillStyle = "#39464a";
      ctx.fillRect(x + 14, y + 30, 126, 8);
      ctx.fillStyle = "#49db82";
      ctx.fillRect(x + 14, y + 30, 126 * this.pressureStability / 100, 8);
      ctx.fillStyle = "#c8d7ce";
      ctx.fillText(safe ? "STABILITY GREEN" : "STABILITY WARNING", x + 77, y + 51);
      ctx.textAlign = "left";
    }
    if (this.config.engine === "auger" && this.blockageStatus.some(Boolean)) {
      ctx.fillStyle = "#571e1d";
      ctx.fillRect(350, 268, 260, 20);
      ctx.strokeStyle = "#ff6559";
      ctx.strokeRect(350, 268, 260, 20);
      ctx.fillStyle = "#ffb3a8";
      ctx.font = "bold 11px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillText("AUGER BLOCKAGE WARNING!", 480, 282);
      ctx.textAlign = "left";
    }
  }

  drawPlayer(ctx, player) {
    ctx.fillStyle = "#263449";
    ctx.fillRect(player.x + 6, player.y + 35, 7, 14);
    ctx.fillRect(player.x + 18, player.y + 35, 7, 14);
    ctx.fillStyle = "#f28a36";
    ctx.fillRect(player.x + 5, player.y + 20, 22, 18);
    ctx.fillStyle = "#ffe06a";
    ctx.fillRect(player.x + 7, player.y + 28, 18, 3);
    ctx.fillStyle = "#d9a276";
    ctx.fillRect(player.x + 9, player.y + 8, 15, 14);
    ctx.fillStyle = "#e5aa28";
    ctx.fillRect(player.x + 6, player.y + 3, 21, 7);
  }

  drawPrompt(ctx) {
    if (!(this.nearPanel || this.nearKiln)) return;
    ctx.fillStyle = "#10191d";
    ctx.fillRect(615, 287, 130, 21);
    ctx.strokeStyle = "#f6c55a";
    ctx.strokeRect(615, 287, 130, 21);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 10px Consolas, monospace";
    ctx.textAlign = "center";
    ctx.fillText("[E] CONTROL PANEL", 680, 301);
    ctx.textAlign = "left";
  }
};
