window.SiloGame = window.SiloGame || {};

window.SiloGame.PHASE_CONFIGS = {
  1: { level: 1, title: "Pyrometer Basics", difficulty: "Easy", timer: 120, engine: "intro" },
  2: { level: 1, title: "Kiln Warm-up", difficulty: "Easy", timer: 120, engine: "intro", matches: 3, safeSeconds: 6 },
  3: { level: 1, title: "Core Watch", difficulty: "Easy", timer: 120, engine: "intro", matches: 3, safeSeconds: 7, coreFloor: 80 },
  4: { level: 1, title: "Silo-Chute Basics", difficulty: "Easy", timer: 120, engine: "intro", matches: 4, safeSeconds: 8 },
  5: { level: 2, title: "Dual Silo Control", difficulty: "Easy", timer: 150, engine: "dualSilo", matches: 4, safeSeconds: 6 },
  6: { level: 2, title: "Filament Combination", difficulty: "Normal", timer: 150, engine: "sequence", sequenceCount: 4, sequenceLength: 3 },
  7: { level: 2, title: "Supply Distribution", difficulty: "Normal", timer: 150, engine: "distribution", safeSeconds: 10 },
  8: { level: 2, title: "Auger Introduction", difficulty: "Normal", timer: 150, engine: "auger", matches: 3, safeSeconds: 6, coreFloor: 50, hopperCount: 1 },
  9: { level: 3, title: "Multiple Kiln Zones", difficulty: "Normal", timer: 180, engine: "zones", zoneCount: 3, safeSeconds: 10 },
  10: { level: 3, title: "Rapid Color Matching", difficulty: "Hard", timer: 150, engine: "rapid", matches: 5, safeSeconds: 5, targetInterval: 5 },
  11: { level: 3, title: "Fragile Core Protection", difficulty: "Hard", timer: 180, engine: "coreGuard", safeSeconds: 12, coreFloor: 60 },
  12: { level: 3, title: "Conveyor Synchronization", difficulty: "Hard", timer: 180, engine: "conveyors", safeSeconds: 15 },
  13: { level: 4, title: "Moving Auger Hoppers", difficulty: "Hard", timer: 180, engine: "hoppers", matches: 4, hopperCount: 2, collisionLimit: 3 },
  14: { level: 4, title: "Blockage Management", difficulty: "Hard", timer: 180, engine: "blockage", blockageCount: 3, safeSeconds: 8 },
  15: { level: 4, title: "Dual Output Challenge", difficulty: "Hard", timer: 180, engine: "dualOutput", matches: 4, safeSeconds: 10, zoneCount: 2, hopperCount: 1 },
  16: { level: 4, title: "Combined Industrial Control", difficulty: "Expert", timer: 210, engine: "combined", matches: 5, safeSeconds: 12, zoneCount: 2, hopperCount: 2, blockageCount: 2 },
  17: { level: 5, title: "Master Pyrometer", difficulty: "Expert", timer: 210, engine: "master", sequenceCount: 3, sequenceLength: 4 },
  18: { level: 5, title: "High-Pressure Kiln Control", difficulty: "Expert", timer: 210, engine: "pressure", zoneCount: 3, safeSeconds: 20, coreFloor: 60 },
  19: { level: 5, title: "Dual Chute Emergency", difficulty: "Expert", timer: 210, engine: "emergency", matches: 5, safeSeconds: 12, targetInterval: 6, hopperCount: 2 },
  20: { level: 5, title: "Ultimate Factory Challenge", difficulty: "Master", timer: 240, engine: "ultimate", matches: 6, safeSeconds: 15, zoneCount: 3, hopperCount: 2, blockageCount: 2 }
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
    this.targetTimer = 0;
    this.targetInterval = config.targetInterval || 0;
    this.temperature = 80;
    this.targetTemperature = 100;
    this.kilnActive = false;
    this.kilnZones = Array.from({ length: config.zoneCount || 1 }, (_, index) => ({
      name: String.fromCharCode(65 + index),
      temperature: 80 + (index % 2) * 5,
      target: config.zoneCount > 1 && index === 1 ? 85
        : config.zoneCount > 2 && index === 2 ? 120
          : 100,
      safeSeconds: 0
    }));
    this.activeZone = 0;
    this.temperatureHold = 0;
    this.coreStability = 100;
    this.coreStabilities = [100, 100, 100];
    this.siloSupply = ["distribution", "conveyors", "dualOutput", "combined", "emergency", "ultimate"].includes(config.engine) ? [80, 20] : [50, 50];
    this.siloActive = [false, false];
    this.leftChuteSupply = this.siloSupply[0];
    this.rightChuteSupply = this.siloSupply[1];
    this.conveyorSpeed = [50, 50];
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
    if (this.config.engine === "sequence" || this.config.engine === "master") this.newSequence();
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
      sequence: ["Read the displayed color pattern.", "Enter four color sequences in order.", "Keep the fragile core stable."],
      distribution: ["Balance the limited supply between both chutes.", "Keep both supply meters in range for 10 seconds."],
      auger: ["Align three pyrometer targets.", "Avoid the moving auger.", "Keep the kiln and core stable."],
      zones: ["Adjust kiln zones A, B and C independently.", "Hold every zone in range for 10 seconds."],
      rapid: ["Complete five consecutive rapid color matches.", "Maintain safe kiln conditions."],
      coreGuard: ["Keep the core above 60% stability.", "Hold safe kiln temperature for 12 seconds."],
      conveyors: ["Synchronize conveyor speeds.", "Balance both chutes.", "Hold stable flow for 15 seconds."],
      hoppers: ["Complete four pyrometer matches.", "Avoid both moving augers (3 collisions maximum)."],
      blockage: ["Reset all three simulated blockage alarms.", "Restore stable supply and kiln temperature."],
      dualOutput: ["Complete four filament matches.", "Balance both output chutes for 10 seconds.", "Keep both systems stable."],
      combined: ["Complete five color matches.", "Regulate both kiln zones and protect the core.", "Clear blockages and balance both chutes."],
      master: ["Complete three master four-color patterns.", "Protect every fragile core.", "Maintain safe temperature stability."],
      pressure: ["Regulate three independent high-pressure zones.", "Hold all zones safe for 20 seconds.", "Keep every core above 60%."],
      emergency: ["Complete five rapid filament matches.", "Balance both chutes and avoid moving augers.", "Respond to all emergency warnings."],
      ultimate: ["Activate both silo systems and clear blockages.", "Complete six master pyrometer matches.", "Stabilize three kilns, cores and both output chutes."]
    };
    const texts = objectives[this.config.engine] || ["Complete the phase objectives."];
    return texts.map((text) => ({ text, completed: false }));
  }

  newSequence() {
    this.targetColors = Array.from({ length: this.config.sequenceLength }, () => this.randomColor());
    this.sequenceIndex = 0;
  }

  selectColor(color) {
    if (!this.colors.includes(color)) return;
    this.selectedColor = color;
  }

  confirmColor() {
    const engine = this.config.engine;
    if (engine === "sequence" || engine === "master") return this.confirmSequenceColor();
    const correct = this.selectedColor === this.targetColor;
    if (correct) {
      this.correctInputs += 1;
      this.matches += 1;
      this.score += 100;
      this.feedback = `${this.selectedColor.toUpperCase()} aligned.`;
      if (engine === "rapid" || engine === "emergency") {
        this.targetColor = this.randomColor();
        this.targetTimer = 0;
      } else {
        this.targetColor = this.randomColor();
      }
      if (this.matches >= (this.config.matches || 3)) this.objectives[0].completed = true;
      return "correct";
    }

    this.score -= 20;
    if (engine === "rapid" || engine === "emergency") this.matches = 0;
    this.coreStability = Math.max(0, this.coreStability - (engine === "coreGuard" ? 7 : 2));
    this.coreStabilities = this.coreStabilities.map((stability) => Math.max(0, stability - 2));
    this.feedback = `Wrong filament. Target is ${this.targetColor.toUpperCase()}.`;
    this.warningFlash = 0.6;
    return "wrong";
  }

  confirmSequenceColor() {
    if (this.selectedColor === this.targetColors[this.sequenceIndex]) {
      this.correctInputs += 1;
      this.sequenceIndex += 1;
      this.score += 25;
      if (this.sequenceIndex >= this.targetColors.length) {
        this.sequenceCount += 1;
        this.matches = this.sequenceCount;
        this.score += 100;
        this.feedback = `Pattern ${this.sequenceCount} complete!`;
        this.newSequence();
      } else {
        this.feedback = `Correct — ${this.sequenceIndex}/${this.targetColors.length} in sequence.`;
      }
      if (this.sequenceCount >= this.config.sequenceCount) this.objectives[1].completed = true;
      return "correct";
    }
    this.score -= 20;
    this.sequenceIndex = 0;
    this.coreStability = Math.max(0, this.coreStability - 3);
    this.feedback = `Sequence error. Start again from ${this.targetColors[0].toUpperCase()}.`;
    return "wrong";
  }

  adjustTarget(amount) {
    const zone = this.kilnZones[this.activeZone];
    if (zone) zone.target = Math.max(70, Math.min(140, zone.target + amount));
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
    this.feedback = this.kilnActive ? "Kiln active. Monitor all temperature zones." : "Kiln paused.";
    if (this.kilnActive) this.overheat = false;
  }

  setConveyor(index, amount) {
    this.conveyorSpeed[index] = Math.max(0, Math.min(100, this.conveyorSpeed[index] + amount));
  }

  clearBlockage(index) {
    if (index >= 0 && index < this.blockageStatus.length && this.blockageStatus[index]) {
      this.blockageStatus[index] = false;
      this.score += 50;
      this.feedback = `Route ${index + 1} cleared. Supply flow restored.`;
    }
  }

  isSafe(zone) {
    return zone.temperature >= 90 && zone.temperature <= 110;
  }

  update(dt, player) {
    this.elapsedTime += dt;
    this.timeRemaining = Math.max(0, this.timeRemaining - dt);
    this.warningFlash = Math.max(0, this.warningFlash - dt);
    this.collisionCooldown = Math.max(0, this.collisionCooldown - dt);
    this.targetTimer += dt;
    if (this.targetInterval > 0 && this.targetTimer >= this.targetInterval) {
      this.targetColor = this.randomColor();
      this.targetTimer = 0;
      this.feedback = "Target changed — match quickly!";
    }
    this.nearPanel = Math.hypot(player.x + 16 - 680, player.y + 26 - 360) < 112;
    this.nearKiln = Math.hypot(player.x + 16 - 506, player.y + 26 - 418) < 112;

    this.hopperPositions.forEach((hopper) => {
      hopper.x += hopper.direction * hopper.speed * dt;
      if (hopper.x < 260 || hopper.x > 790) hopper.direction *= -1;
      if (this.collisionCooldown <= 0 && this.rectsOverlap(player, hopper)) {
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
        const difference = zone.target - zone.temperature;
        zone.temperature += Math.sign(difference) * Math.min(Math.abs(difference), 12 * dt);
        if (zone.temperature >= 125) {
          zone.temperature = 125;
          this.kilnActive = false;
          this.overheat = true;
          this.coreStability = Math.max(0, this.coreStability - 15);
          this.warningFlash = 1;
          this.feedback = "OVERHEAT! Kiln safety interlock engaged.";
        }
        zone.safeSeconds = this.isSafe(zone) ? zone.safeSeconds + dt : 0;
      });
    } else {
      this.kilnZones.forEach((zone) => { zone.safeSeconds = 0; });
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

    this.updateObjectiveState();
    const completed = this.isPhaseComplete();
    const failed = this.timeRemaining <= 0 || this.coreStability <= 0 ||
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
    const targetsSafe = this.kilnZones.every((zone) => this.isSafe({ temperature: zone.target }));

    if (engine === "intro") {
      this.objectives[0].completed = enoughMatches;
      this.objectives[1].completed = safeTime;
      if (this.objectives[2]) this.objectives[2].completed = this.coreStability >= this.config.coreFloor;
    } else if (engine === "dualSilo") {
      this.objectives[0].completed = enoughMatches;
      this.objectives[1].completed = allSilos;
      this.objectives[2].completed = safeTime;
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
      this.objectives[0].completed = this.coreStability >= this.config.coreFloor;
      this.objectives[1].completed = safeTime;
    } else if (engine === "auger") {
      this.objectives[0].completed = enoughMatches;
      this.objectives[1].completed = this.collisionCount <= 4;
      this.objectives[2].completed = this.coreStability > 0 && safeTime;
    } else if (engine === "blockage") {
      this.objectives[0].completed = noBlockages;
      this.objectives[1].completed = noBlockages && safeTime;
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
    if (engine === "intro") return this.matches >= (this.config.matches || 3) &&
      this.temperatureHold >= (this.config.safeSeconds || 5) &&
      this.coreStability >= (this.config.coreFloor || 0);
    if (engine === "dualSilo") return this.matches >= this.config.matches && this.siloActive.every(Boolean) && this.temperatureHold >= this.config.safeSeconds;
    if (engine === "sequence" || engine === "master") return this.sequenceCount >= this.config.sequenceCount && this.coreStability > 0 && this.temperatureHold >= 5;
    if (engine === "distribution") return this.distributionHold >= this.config.safeSeconds;
    if (engine === "auger") return this.matches >= this.config.matches && this.collisionCount <= 4 && this.coreStability > 0 && this.temperatureHold >= this.config.safeSeconds;
    if (engine === "zones" || engine === "pressure") return this.kilnActive && this.kilnZones.every((zone) => zone.safeSeconds >= this.config.safeSeconds) && this.coreStabilities.every((stability) => stability >= (this.config.coreFloor || 0));
    if (engine === "rapid") return this.matches >= this.config.matches && this.temperatureHold >= this.config.safeSeconds;
    if (engine === "coreGuard") return this.temperatureHold >= this.config.safeSeconds && this.coreStability >= this.config.coreFloor;
    if (engine === "conveyors") return this.conveyorHold >= this.config.safeSeconds && this.kilnActive && this.temperatureHold >= this.config.safeSeconds;
    if (engine === "hoppers") return this.matches >= this.config.matches && this.collisionCount <= this.config.collisionLimit;
    if (engine === "blockage") return this.blockageStatus.every((blocked) => !blocked) && this.temperatureHold >= this.config.safeSeconds;
    if (engine === "dualOutput") return this.matches >= this.config.matches && this.distributionHold >= this.config.safeSeconds && this.temperatureHold >= this.config.safeSeconds;
    if (engine === "combined") return this.matches >= this.config.matches && this.temperatureHold >= this.config.safeSeconds && this.blockageStatus.every((blocked) => !blocked) && this.distributionHold >= this.config.safeSeconds && this.siloActive.every(Boolean) && this.conveyorHold >= this.config.safeSeconds;
    if (engine === "emergency") return this.matches >= this.config.matches && this.distributionHold >= this.config.safeSeconds && this.collisionCount <= 5 && this.temperatureHold >= this.config.safeSeconds;
    if (engine === "ultimate") return this.matches >= this.config.matches && this.siloActive.every(Boolean) && this.blockageStatus.every((blocked) => !blocked) && this.temperatureHold >= this.config.safeSeconds && this.distributionHold >= this.config.safeSeconds && this.conveyorHold >= this.config.safeSeconds;
    return this.matches >= (this.config.matches || 3) && this.temperatureHold >= (this.config.safeSeconds || 5);
  }

  getInstructionText(active) {
    if (!active) return `Level ${this.config.level} // Phase ${this.phaseNumber}: ${this.config.title}.`;
    if (this.nearPanel || this.nearKiln) return "Press [E] to operate the control panel.";
    return `Level ${this.config.level} // Phase ${this.phaseNumber}: ${this.config.title}. Reach the control panel.`;
  }

  rectsOverlap(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  }

  render(ctx, player) {
    const palette = ["#15212b", "#18272b", "#201f29", "#292019", "#1a1b29"];
    const base = palette[this.config.level - 1];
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
    const count = this.config.engine === "conveyors" || this.config.engine === "combined" || this.config.engine === "ultimate" ? 2 : 1;
    for (let i = 0; i < count; i++) {
      const x = 120 + i * 340;
      const y = 410 - i * 35;
      ctx.fillStyle = "#11191d";
      ctx.fillRect(x, y, 280, 18);
      ctx.fillStyle = "#879191";
      ctx.fillRect(x + 4, y + 3, 272, 12);
      const speed = this.conveyorSpeed[i] || 50;
      const offset = Math.floor(this.elapsedTime * (8 + speed / 4)) % 20;
      ctx.fillStyle = "#29373b";
      for (let sx = x + offset; sx < x + 280; sx += 20) ctx.fillRect(sx, y + 4, 5, 10);
      for (let g = 0; g < 9; g++) {
        const gx = x + 20 + ((g * 28 + this.elapsedTime * (4 + speed / 10)) % 250);
        ctx.fillStyle = "#e7b23e";
        ctx.fillRect(gx, y - 5, 8, 5);
      }
    }
  }

  drawKiln(ctx) {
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
    ctx.fillText(`ZONE ${this.activeZone + 1}: ${Math.round(this.temperature)}°`, 510, 375);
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
    });
    if (["dualSilo", "combined", "ultimate"].includes(this.config.engine)) {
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
    ctx.fillStyle = "#202d32";
    ctx.fillRect(295, 391, 48, 48);
    ctx.fillStyle = color;
    ctx.fillRect(305, 401, 28, 28);
    ctx.fillStyle = "#fff3c9";
    ctx.fillRect(313, 408, 9, 9);
    ctx.fillStyle = "#e6dec5";
    ctx.font = "bold 9px Consolas, monospace";
    ctx.textAlign = "center";
    ctx.fillText(`CORE ${Math.round(this.coreStability)}%`, 319, 453);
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
      ctx.fillText(`AUGER ${index + 1}`, hopper.x - 3, hopper.y - 5);
    });
  }

  drawWarnings(ctx) {
    const warning = this.warningFlash > 0 || this.overheat;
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
