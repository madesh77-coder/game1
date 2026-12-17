window.SiloGame = window.SiloGame || {};

window.SiloGame.Phase1Level = class Phase1Level {
  constructor() {
    this.width = 960;
    this.height = 540;

    this.world = {
      bounds: {
        left: 24,
        right: 936,
        top: 40,
        bottom: 472
      },
      solids: [
        { x: 0, y: 472, width: 960, height: 68 },
        { x: 0, y: 0, width: 24, height: 540 },
        { x: 936, y: 0, width: 24, height: 540 }
      ],
      platforms: [
        { x: 46, y: 264, width: 280, height: 14, label: "SILO WALKWAY" },
        { x: 392, y: 312, width: 382, height: 14, label: "CONTROL CATWALK" }
      ],
      ladders: [
        { x: 138, y: 264, width: 34, height: 208 },
        { x: 412, y: 312, width: 34, height: 160 },
        { x: 716, y: 312, width: 34, height: 160 }
      ]
    };

    this.panelRect = { x: 608, y: 242, width: 58, height: 70 };
    this.panelInteractZone = { x: 582, y: 244, width: 110, height: 74 };
    this.panelFindZone = { x: 405, y: 210, width: 360, height: 145 };

    this.kilnRect = { x: 488, y: 356, width: 152, height: 116 };
    this.exitDoorRect = { x: 840, y: 370, width: 74, height: 102 };

    this.dustMotes = Array.from({ length: 28 }, (_, i) => ({
      x: (i * 73) % 920 + 20,
      y: (i * 59) % 410 + 50,
      speedY: 6 + (i % 5) * 3,
      drift: (i % 2 === 0 ? 1 : -1) * (4 + (i % 4) * 2),
      size: i % 3 === 0 ? 3 : 2,
      alpha: 0.18 + (i % 4) * 0.08
    }));

    this.conveyorGrains = Array.from({ length: 18 }, (_, i) => ({
      offset: i * 14,
      yJitter: (i % 3) - 1
    }));

    this.steamPuffs = [];
    this.completionParticles = [];
    this.footstepPuffs = [];
    this.kilnEmbers = [];
    this.panelSparks = [];
    this.silos = [
      { x: 58, w: 126, baseFill: 0.72, fillLevel: 0.72, label: "SILO-01" },
      { x: 226, w: 136, baseFill: 0.58, fillLevel: 0.58, label: "SILO-02" },
      { x: 644, w: 118, baseFill: 0.82, fillLevel: 0.82, label: "SILO-03" }
    ];
    this.backdropGradient = null;
    this.kilnGlowGradient = null;
    this.graphicsQuality = "high";
    this.reset();
  }

  reset() {
    this.elapsedTime = 0;
    this.steamTimer = 0;
    this.footstepTimer = 0;
    this.emberTimer = 0;
    this.fadeInTimer = 0.4;
    this.steamPuffs = [];
    this.completionParticles = [];
    this.footstepPuffs = [];
    this.kilnEmbers = [];
    this.panelSparks = [];

    this.filaments = {
      red: false,
      yellow: false,
      blue: false
    };
    this.systemActivated = false;
    this.kilnTemp = 24;
    this.chuteFlowRate = 1.0;
    this.chuteGateOpen = 0.35;
    this.ignitionFlash = 0;
    this.doorOpenProgress = 0;
    this.completionStarted = false;
    this.completionAnimTimer = 0;
    this.completionModalShown = false;
    this.score = 0;
    this.phase2Unlocked = false;

    this.nearPanel = false;
    this.nearExit = false;

    this.objectives = [
      { id: "explore", text: "Explore the silo room.", completed: false },
      { id: "find_panel", text: "Find the pyrometer control panel.", completed: false },
      { id: "approach_panel", text: "Approach the control panel.", completed: false },
      { id: "press_e", text: "Press E to interact.", completed: false },
      { id: "activate_sys", text: "Activate the basic pyrometer system.", completed: false },
      { id: "reach_exit", text: "Reach the exit door.", completed: false }
    ];
  }

  /**
   * Marks an objective as completed.
   * @param {string} id
   * @returns {boolean} True if newly completed.
   */
  setObjectiveComplete(id) {
    if (typeof id !== "string" || !id) return false;
    const obj = this.objectives.find((item) => item.id === id);
    if (obj && !obj.completed) {
      obj.completed = true;
      return true;
    }
    return false;
  }

  /**
   * Energizes a pyrometer filament signal and activates the kiln when all 3 are online.
   * @param {"red"|"yellow"|"blue"} color
   * @returns {boolean} True if the filament state changed.
   */
  activateFilament(color) {
    if (typeof color !== "string" || !(color in this.filaments)) return false;
    const changed = !this.filaments[color];
    this.filaments[color] = true;

    if (changed) {
      const sparkColor =
        color === "red" ? "#ef4444" : color === "yellow" ? "#facc15" : "#38bdf8";
      for (let i = 0; i < 10; i++) {
        this.panelSparks.push({
          x: this.panelRect.x + this.panelRect.width / 2,
          y: this.panelRect.y + 24,
          vx: (Math.random() - 0.5) * 90,
          vy: -30 - Math.random() * 65,
          color: sparkColor,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.25
        });
      }
    }

    if (this.filaments.red && this.filaments.yellow && this.filaments.blue && !this.systemActivated) {
      this.systemActivated = true;
      this.ignitionFlash = 0.6;
      this.setObjectiveComplete("activate_sys");
    }
    return changed;
  }

  /**
   * Sets graphics quality ("high", "medium", "low") for particle & lighting detail.
   * @param {"high"|"medium"|"low"} quality
   */
  setGraphicsQuality(quality) {
    if (["high", "medium", "low"].includes(quality)) {
      this.graphicsQuality = quality;
    }
  }

  /**
   * Returns current simulated kiln temperature in degrees Celsius.
   * @returns {number}
   */
  getKilnTemperature() {
    return Math.round(this.kilnTemp);
  }

  /**
   * Returns the current kiln thermal zone label.
   * @returns {"AMBIENT"|"PRE-HEAT"|"IGNITION"|"OPTIMAL"}
   */
  getKilnZone() {
    if (this.kilnTemp >= 750) return "OPTIMAL";
    if (this.kilnTemp >= 450) return "IGNITION";
    if (this.kilnTemp >= 150) return "PRE-HEAT";
    return "AMBIENT";
  }

  getActivatedFilamentCount() {
    return (
      (this.filaments.red ? 1 : 0) +
      (this.filaments.yellow ? 1 : 0) +
      (this.filaments.blue ? 1 : 0)
    );
  }

  update(dt, player) {
    if (!Number.isFinite(dt) || dt <= 0 || !player) {
      return { newlyCompletedObjective: false, triggerPhaseCompleteModal: false };
    }
    const Player = window.SiloGame.Player;
    this.elapsedTime += dt;
    let newlyCompletedObjective = false;
    let triggerPhaseCompleteModal = false;

    for (const mote of this.dustMotes) {
      mote.y += mote.speedY * dt;
      mote.x += Math.sin(this.elapsedTime + mote.y * 0.03) * mote.drift * dt;
      if (mote.y > 466) {
        mote.y = 48;
      }
      if (mote.x < 28) mote.x = 930;
      if (mote.x > 932) mote.x = 30;
    }

    const targetTemp = this.systemActivated
      ? 850
      : 24 + this.getActivatedFilamentCount() * 145;
    this.kilnTemp += (targetTemp - this.kilnTemp) * Math.min(1, dt * 3.2);

    const targetGate = this.systemActivated ? 1.0 : (this.filaments.yellow ? 0.75 : 0.35);
    this.chuteGateOpen += (targetGate - this.chuteGateOpen) * Math.min(1, dt * 3.0);
    this.chuteFlowRate = 1.0 + this.chuteGateOpen * 1.1;

    for (let i = 0; i < this.silos.length; i++) {
      const s = this.silos[i];
      const wave = Math.sin(this.elapsedTime * 0.9 + i * 1.4) * 0.025;
      s.fillLevel = Math.max(0.2, Math.min(0.95, s.baseFill + wave));
    }

    if (this.ignitionFlash > 0) {
      this.ignitionFlash = Math.max(0, this.ignitionFlash - dt);
    }
    if (this.fadeInTimer > 0) {
      this.fadeInTimer = Math.max(0, this.fadeInTimer - dt);
    }

    if (this.systemActivated && this.graphicsQuality !== "low") {
      this.emberTimer += dt;
      if (this.emberTimer >= 0.14 && this.kilnEmbers.length < 28) {
        this.emberTimer = 0;
        this.kilnEmbers.push({
          x: this.kilnRect.x + 36 + Math.random() * 80,
          y: this.kilnRect.y + 72,
          vx: (Math.random() - 0.5) * 18,
          vy: -28 - Math.random() * 26,
          size: Math.random() < 0.4 ? 3 : 2,
          color: Math.random() < 0.5 ? "#fb923c" : "#fde047",
          life: 0,
          maxLife: 0.8 + Math.random() * 0.5
        });
      }
    }

    for (let i = this.kilnEmbers.length - 1; i >= 0; i--) {
      const em = this.kilnEmbers[i];
      em.life += dt;
      em.x += (em.vx + Math.sin(this.elapsedTime * 6 + i) * 8) * dt;
      em.y += em.vy * dt;
      if (em.life >= em.maxLife) {
        this.kilnEmbers.splice(i, 1);
      }
    }

    for (let i = this.panelSparks.length - 1; i >= 0; i--) {
      const sp = this.panelSparks[i];
      sp.life += dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 140 * dt;
      if (sp.life >= sp.maxLife) {
        this.panelSparks.splice(i, 1);
      }
    }

    if (player.isMoving && player.onGround) {
      this.footstepTimer += dt;
      if (this.footstepTimer >= 0.16 && this.footstepPuffs.length < 24) {
        this.footstepTimer = 0;
        this.footstepPuffs.push({
          x: player.x + player.width / 2 - player.facing * 6,
          y: player.y + player.height - 2,
          vx: -player.facing * (14 + Math.random() * 12),
          vy: -10 - Math.random() * 10,
          life: 0,
          maxLife: 0.35
        });
      }
    } else {
      this.footstepTimer = 0.12;
    }

    for (let i = this.footstepPuffs.length - 1; i >= 0; i--) {
      const fp = this.footstepPuffs[i];
      fp.life += dt;
      fp.x += fp.vx * dt;
      fp.y += fp.vy * dt;
      if (fp.life >= fp.maxLife) {
        this.footstepPuffs.splice(i, 1);
      }
    }

    this.steamTimer += dt;
    if (this.steamTimer >= 0.32 && this.steamPuffs.length < 40) {
      this.steamTimer = 0;
      this.steamPuffs.push({
        x: 348,
        y: 112,
        vx: -12 + Math.random() * 8,
        vy: -26 - Math.random() * 14,
        life: 0,
        maxLife: 1.4,
        size: 6
      });
      if (this.systemActivated) {
        this.steamPuffs.push({
          x: 564,
          y: 120,
          vx: (Math.random() - 0.5) * 14,
          vy: -38 - Math.random() * 18,
          life: 0,
          maxLife: 1.2,
          size: 8
        });
      }
    }

    for (let i = this.steamPuffs.length - 1; i >= 0; i--) {
      const puff = this.steamPuffs[i];
      puff.life += dt;
      puff.x += puff.vx * dt;
      puff.y += puff.vy * dt;
      puff.size += 8 * dt;
      if (puff.life >= puff.maxLife) {
        this.steamPuffs.splice(i, 1);
      }
    }

    if (this.systemActivated && this.doorOpenProgress < 1) {
      this.doorOpenProgress = Math.min(1, this.doorOpenProgress + dt * 1.4);
    }

    const pRect = player.getRect();

    if (!this.objectives[0].completed) {
      if (player.walkDistance >= 145 || player.x >= 235 || player.y < 380) {
        if (this.setObjectiveComplete("explore")) newlyCompletedObjective = true;
      }
    }

    const panelCenterX = this.panelRect.x + this.panelRect.width / 2;
    const panelCenterY = this.panelRect.y + this.panelRect.height / 2;
    const playerCenterX = player.x + player.width / 2;
    const playerCenterY = player.y + player.height / 2;
    const distToPanel = Math.hypot(panelCenterX - playerCenterX, panelCenterY - playerCenterY);

    if (Player.rectsOverlap(pRect, this.panelFindZone) || distToPanel < 205) {
      if (this.setObjectiveComplete("explore")) newlyCompletedObjective = true;
      if (this.setObjectiveComplete("find_panel")) newlyCompletedObjective = true;
    }

    this.nearPanel = Player.rectsOverlap(pRect, this.panelInteractZone);
    if (this.nearPanel) {
      if (this.setObjectiveComplete("explore")) newlyCompletedObjective = true;
      if (this.setObjectiveComplete("find_panel")) newlyCompletedObjective = true;
      if (this.setObjectiveComplete("approach_panel")) newlyCompletedObjective = true;
    }

    this.nearExit = Player.rectsOverlap(pRect, this.exitDoorRect);
    if (this.nearExit && this.systemActivated && !this.completionStarted) {
      if (this.setObjectiveComplete("reach_exit")) newlyCompletedObjective = true;
      this.startCompletionSequence(player);
    }

    if (this.completionStarted) {
      this.completionAnimTimer += dt;

      if (this.completionAnimTimer < 1.2 && Math.random() < 0.45) {
        this.completionParticles.push({
          x: this.exitDoorRect.x + 12 + Math.random() * 50,
          y: this.exitDoorRect.y + 85 - Math.random() * 50,
          vx: (Math.random() - 0.5) * 80,
          vy: -60 - Math.random() * 90,
          color: Math.random() < 0.5 ? "#4ade80" : "#facc15",
          life: 0,
          maxLife: 1.0
        });
      }

      for (let i = this.completionParticles.length - 1; i >= 0; i--) {
        const pt = this.completionParticles[i];
        pt.life += dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 120 * dt;
        if (pt.life >= pt.maxLife) {
          this.completionParticles.splice(i, 1);
        }
      }

      if (this.completionAnimTimer >= 1.15 && !this.completionModalShown) {
        this.completionModalShown = true;
        this.score = 100;
        this.phase2Unlocked = true;
        triggerPhaseCompleteModal = true;
      }
    }

    return { newlyCompletedObjective, triggerPhaseCompleteModal };
  }

  startCompletionSequence(player) {
    this.completionStarted = true;
    this.completionAnimTimer = 0;
    player.celebrating = true;

    for (let i = 0; i < 26; i++) {
      this.completionParticles.push({
        x: this.exitDoorRect.x + this.exitDoorRect.width / 2,
        y: this.exitDoorRect.y + 48,
        vx: (Math.random() - 0.5) * 160,
        vy: -50 - Math.random() * 140,
        color: i % 3 === 0 ? "#4ade80" : i % 3 === 1 ? "#facc15" : "#38bdf8",
        life: 0,
        maxLife: 1.1 + Math.random() * 0.4
      });
    }
  }

  getInstructionText() {
    if (this.completionStarted) {
      return "Exit airlock reached! Completing Phase 1 training...";
    }
    if (this.nearPanel && !this.systemActivated) {
      return "Press [E] to open the Pyrometer Control Panel.";
    }
    if (this.nearPanel && this.systemActivated) {
      return "Pyrometer online! Climb down the ladder and head right to the green Exit Door.";
    }
    if (this.nearExit && !this.systemActivated) {
      return "Exit Door locked! Climb the ladder to the Control Catwalk and activate the Pyrometer first.";
    }
    if (this.systemActivated) {
      return "SYSTEM ACTIVATED — Proceed to the green Exit Door on the lower right.";
    }
    if (this.objectives[1].completed) {
      return "Climb the ladder with [W / Up] onto the Control Catwalk and approach the Pyrometer Panel.";
    }
    return "Use [A/D] or Arrow Keys to explore the silo room and locate the Pyrometer Panel.";
  }

  render(ctx, player) {
    this.renderBackdrop(ctx);
    this.renderSilos(ctx);
    this.renderPipesAndSteam(ctx);
    this.renderConveyorBelt(ctx);
    this.renderKilnMachine(ctx);
    this.renderExitDoor(ctx);
    this.renderPlatformsAndLadders(ctx);
    this.renderControlPanel(ctx);
    this.renderWarningLights(ctx);

    player.render(ctx);

    this.renderDustAndParticles(ctx);
    this.renderInteractionPrompts(ctx, player);
  }

  renderBackdrop(ctx) {
    if (!this.backdropGradient) {
      const grad = ctx.createLinearGradient(0, 0, 0, this.height);
      grad.addColorStop(0, "#10161f");
      grad.addColorStop(0.55, "#18212d");
      grad.addColorStop(1, "#121821");
      this.backdropGradient = grad;
    }
    ctx.fillStyle = this.backdropGradient;
    ctx.fillRect(0, 0, this.width, this.height);

    if (this.graphicsQuality !== "low") {
      // Subtle atmospheric ceiling light shafts
      ctx.fillStyle = "rgba(148, 163, 184, 0.03)";
      for (const shaftX of [130, 480, 790]) {
        ctx.beginPath();
        ctx.moveTo(shaftX - 24, 40);
        ctx.lineTo(shaftX + 24, 40);
        ctx.lineTo(shaftX + 86, 472);
        ctx.lineTo(shaftX - 86, 472);
        ctx.closePath();
        ctx.fill();
      }
    }

    ctx.fillStyle = "rgba(255, 255, 255, 0.025)";
    for (let x = 24; x < 936; x += 24) {
      ctx.fillRect(x, 40, 4, 432);
    }

    ctx.fillStyle = "#1f2937";
    for (const colX of [24, 218, 464, 774, 918]) {
      ctx.fillRect(colX, 36, 16, 436);
      ctx.fillStyle = "#2d3a4d";
      ctx.fillRect(colX + 3, 36, 4, 436);
      ctx.fillStyle = "#1f2937";
    }

    ctx.fillStyle = "#263142";
    ctx.fillRect(0, 0, 960, 40);
    ctx.fillStyle = "#334155";
    ctx.fillRect(0, 32, 960, 8);
    ctx.fillStyle = "#475569";
    for (let x = 16; x < 950; x += 28) {
      ctx.fillRect(x, 34, 4, 4);
    }

    ctx.fillStyle = "#1c2430";
    ctx.fillRect(0, 0, 24, 540);
    ctx.fillRect(936, 0, 24, 540);
    ctx.fillStyle = "#334155";
    ctx.fillRect(20, 40, 4, 432);
    ctx.fillRect(936, 40, 4, 432);
  }

  renderSilos(ctx) {
    for (const s of this.silos) {
      const topY = 58;
      const bodyH = 310;

      ctx.fillStyle = "#243040";
      ctx.fillRect(s.x, topY, s.w, bodyH);
      ctx.fillStyle = "#2e3d52";
      ctx.fillRect(s.x + 14, topY, s.w - 34, bodyH);
      ctx.fillStyle = "#3b4d66";
      ctx.fillRect(s.x + 26, topY, 30, bodyH);
      ctx.fillStyle = "#1b2430";
      ctx.fillRect(s.x + s.w - 18, topY, 18, bodyH);

      ctx.fillStyle = "#222d3d";
      ctx.fillRect(s.x + 12, topY + bodyH, s.w - 24, 20);
      ctx.fillRect(s.x + 28, topY + bodyH + 20, s.w - 56, 18);
      ctx.fillStyle = "#171f2b";
      ctx.fillRect(s.x + s.w / 2 - 14, topY + bodyH + 38, 28, 16);

      for (let ry = topY + 34; ry < topY + bodyH; ry += 48) {
        ctx.fillStyle = "#18202c";
        ctx.fillRect(s.x, ry, s.w, 4);
        ctx.fillStyle = "#4b5e78";
        for (let rx = s.x + 8; rx < s.x + s.w - 8; rx += 16) {
          ctx.fillRect(rx, ry + 1, 3, 2);
        }
      }

      ctx.fillStyle = "#0f172a";
      ctx.fillRect(s.x + s.w / 2 - 28, topY + 14, 56, 16);
      ctx.fillStyle = "#f59e0b";
      ctx.font = "bold 10px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillText(s.label, s.x + s.w / 2, topY + 25);

      const glassX = s.x + s.w - 34;
      const glassY = topY + 62;
      const glassH = 110;
      ctx.fillStyle = "#0b1017";
      ctx.fillRect(glassX - 2, glassY - 2, 16, glassH + 4);
      const grainH = Math.round(glassH * s.fillLevel);
      ctx.fillStyle = "#eab308";
      ctx.fillRect(glassX, glassY + (glassH - grainH), 12, grainH);
      ctx.fillStyle = "#fde047";
      ctx.fillRect(glassX + 2, glassY + (glassH - grainH), 4, grainH);

      // Analog pressure gauge dial on each silo
      const dialX = s.x + 28;
      const dialY = topY + 78;
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(dialX, dialY, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 2;
      ctx.stroke();
      const needleAngle = -Math.PI * 0.75 + s.fillLevel * Math.PI * 1.1 + Math.sin(this.elapsedTime * 2 + s.x) * 0.06;
      ctx.strokeStyle = this.systemActivated ? "#4ade80" : "#f59e0b";
      ctx.beginPath();
      ctx.moveTo(dialX, dialY);
      ctx.lineTo(dialX + Math.cos(needleAngle) * 8, dialY + Math.sin(needleAngle) * 8);
      ctx.stroke();
    }
    ctx.textAlign = "left";
  }

  renderPipesAndSteam(ctx) {
    ctx.fillStyle = "#3b4a5e";
    ctx.fillRect(24, 56, 912, 14);
    ctx.fillStyle = "#526580";
    ctx.fillRect(24, 58, 912, 4);

    ctx.fillStyle = "#475569";
    ctx.fillRect(24, 114, 620, 10);
    ctx.fillStyle = "#64748b";
    ctx.fillRect(24, 116, 620, 3);

    for (const fx of [110, 290, 440, 610, 790]) {
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(fx, 52, 8, 22);
    }

    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(342, 102, 12, 14);
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(338, 98, 20, 4);

    ctx.fillStyle = "#334155";
    ctx.fillRect(554, 68, 24, 292);
    ctx.fillStyle = "#475569";
    ctx.fillRect(558, 68, 6, 292);

    for (const puff of this.steamPuffs) {
      const progress = puff.life / puff.maxLife;
      const alpha = (1 - progress) * 0.42;
      ctx.fillStyle = `rgba(226, 232, 240, ${alpha.toFixed(2)})`;
      const s = Math.round(puff.size);
      ctx.fillRect(Math.round(puff.x - s / 2), Math.round(puff.y - s / 2), s, s);
    }
  }

  renderConveyorBelt(ctx) {
    const beltX = 200;
    const beltY = 398;
    const beltW = 266;
    const beltH = 20;

    ctx.fillStyle = "#293548";
    ctx.fillRect(beltX + 18, beltY + beltH, 10, 54);
    ctx.fillRect(beltX + beltW - 28, beltY + beltH, 10, 54);
    ctx.fillRect(beltX + beltW / 2 - 5, beltY + beltH, 10, 54);

    ctx.fillStyle = "#334155";
    ctx.fillRect(276, 372, 32, 28);
    // Chute gate status indicator
    ctx.fillStyle = this.systemActivated ? "#4ade80" : this.filaments.yellow ? "#facc15" : "#f59e0b";
    ctx.fillRect(280, 375, 24, 4);

    ctx.fillStyle = "#eab308";
    const dropStep = this.chuteGateOpen > 0.6 ? 6 : 8;
    const dropShift = Math.floor(this.elapsedTime * 40 * this.chuteFlowRate) % 10;
    for (let y = 380 + (dropShift % dropStep); y < 400; y += dropStep) {
      ctx.fillRect(286, y, 4, 4);
      ctx.fillRect(294, y + 2, 4, 4);
    }

    ctx.fillStyle = "#1e293b";
    ctx.fillRect(beltX, beltY, beltW, beltH);
    ctx.fillStyle = "#475569";
    ctx.fillRect(beltX + 4, beltY + 3, beltW - 8, beltH - 6);

    const beltSpeed = Math.round(36 * this.chuteFlowRate);
    const slatOffset = Math.floor(this.elapsedTime * beltSpeed) % 16;
    ctx.fillStyle = "#0f172a";
    for (let sx = beltX + 10 + slatOffset; sx < beltX + beltW - 10; sx += 16) {
      ctx.fillRect(sx, beltY + 2, 4, beltH - 4);
    }

    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(beltX + 2, beltY + 2, 12, 16);
    ctx.fillRect(beltX + beltW - 14, beltY + 2, 12, 16);

    for (const grain of this.conveyorGrains) {
      const gx = beltX + 86 + ((grain.offset + this.elapsedTime * beltSpeed) % (beltW - 98));
      const gy = beltY - 5 + grain.yJitter;
      ctx.fillStyle = "#ca8a04";
      ctx.fillRect(Math.round(gx), Math.round(gy), 8, 5);
      ctx.fillStyle = "#facc15";
      ctx.fillRect(Math.round(gx + 1), Math.round(gy - 2), 5, 3);
    }

    ctx.fillStyle = "#334155";
    ctx.fillRect(beltX + beltW - 4, beltY + 2, 24, 34);
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(beltX + beltW + 2, beltY + 12, 18, 24);
  }

  renderKilnMachine(ctx) {
    const k = this.kilnRect;

    ctx.fillStyle = "#26303f";
    ctx.fillRect(k.x, k.y, k.width, k.height);
    ctx.fillStyle = "#364459";
    ctx.fillRect(k.x + 6, k.y + 6, k.width - 12, k.height - 12);

    ctx.fillStyle = "#1a222d";
    ctx.fillRect(k.x - 4, k.y, k.width + 8, 12);
    ctx.fillRect(k.x, k.y + k.height - 10, k.width, 10);

    ctx.fillStyle = "#0f172a";
    ctx.fillRect(k.x + 30, k.y + 16, 92, 16);
    ctx.fillStyle = this.systemActivated ? "#4ade80" : "#94a3b8";
    ctx.font = "bold 10px Consolas, monospace";
    ctx.textAlign = "center";
    ctx.fillText(
      this.systemActivated ? "KILN: ONLINE" : "KILN: DORMANT",
      k.x + k.width / 2,
      k.y + 27
    );
    ctx.textAlign = "left";

    const vx = k.x + 28;
    const vy = k.y + 42;
    const vw = 96;
    const vh = 48;
    ctx.fillStyle = "#090d14";
    ctx.fillRect(vx - 3, vy - 3, vw + 6, vh + 6);
    ctx.fillStyle = "#111827";
    ctx.fillRect(vx, vy, vw, vh);

    if (this.systemActivated) {
      if (this.graphicsQuality !== "low") {
        const cx = k.x + k.width / 2;
        const cy = k.y + 66;
        if (!this.kilnGlowGradient) {
          const rg = ctx.createRadialGradient(cx, cy, 12, cx, cy, 130);
          rg.addColorStop(0, "rgba(251, 146, 60, 0.22)");
          rg.addColorStop(1, "rgba(251, 146, 60, 0)");
          this.kilnGlowGradient = rg;
        }
        ctx.fillStyle = this.kilnGlowGradient;
        ctx.fillRect(cx - 130, cy - 130, 260, 200);
      }

      const flicker = Math.sin(this.elapsedTime * 18) * 3;
      const glowAlpha = 0.22 + Math.sin(this.elapsedTime * 10) * 0.05;
      ctx.fillStyle = `rgba(249, 115, 22, ${glowAlpha.toFixed(2)})`;
      ctx.fillRect(vx - 10, vy - 10, vw + 20, vh + 20);

      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(vx + 10, vy + vh - 12, vw - 20, 10);

      for (let fx = vx + 14; fx < vx + vw - 16; fx += 18) {
        const fh = 22 + Math.round(Math.sin(this.elapsedTime * 15 + fx) * 6 + flicker);
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(fx, vy + vh - fh, 12, fh - 4);
        ctx.fillStyle = "#facc15";
        ctx.fillRect(fx + 3, vy + vh - Math.max(10, fh - 8), 6, Math.max(6, fh - 12));
      }
    } else {
      ctx.fillStyle = "#1f2937";
      for (let gx = vx + 10; gx < vx + vw - 10; gx += 14) {
        ctx.fillRect(gx, vy + vh - 12, 6, 10);
      }
    }

    ctx.fillStyle = "#334155";
    ctx.fillRect(vx + 30, vy, 4, vh);
    ctx.fillRect(vx + 62, vy, 4, vh);

    const colors = [
      { active: this.filaments.red, on: "#ef4444", off: "#451a1a" },
      { active: this.filaments.yellow, on: "#facc15", off: "#423a12" },
      { active: this.filaments.blue, on: "#38bdf8", off: "#163042" }
    ];
    colors.forEach((c, idx) => {
      ctx.fillStyle = c.active ? c.on : c.off;
      ctx.fillRect(k.x + 48 + idx * 22, k.y + 96, 12, 6);
    });

    // Vertical thermal gauge bar on the right side of the kiln
    const gaugeX = k.x + k.width - 18;
    const gaugeY = k.y + 42;
    const gaugeH = 48;
    const tempRatio = Math.max(0.05, Math.min(1, (this.kilnTemp - 24) / (850 - 24)));
    const fillH = Math.round(gaugeH * tempRatio);
    ctx.fillStyle = "#090d14";
    ctx.fillRect(gaugeX, gaugeY, 8, gaugeH);
    ctx.fillStyle = this.kilnTemp >= 750 ? "#4ade80" : this.kilnTemp >= 150 ? "#f59e0b" : "#38bdf8";
    ctx.fillRect(gaugeX + 1, gaugeY + (gaugeH - fillH), 6, fillH);
  }

  renderExitDoor(ctx) {
    const d = this.exitDoorRect;

    ctx.fillStyle = "#2b3648";
    ctx.fillRect(d.x - 6, d.y - 26, d.width + 12, d.height + 26);
    ctx.fillStyle = "#141a24";
    ctx.fillRect(d.x, d.y, d.width, d.height);

    if (this.doorOpenProgress > 0.05) {
      const glow = 0.25 + this.doorOpenProgress * 0.45;
      ctx.fillStyle = `rgba(34, 197, 94, ${glow.toFixed(2)})`;
      ctx.fillRect(d.x + 4, d.y + 4, d.width - 8, d.height - 4);
      ctx.fillStyle = "#bbf7d0";
      ctx.fillRect(d.x + d.width / 2 - 10, d.y + 18, 20, d.height - 22);
    }

    const slideOffset = Math.round(this.doorOpenProgress * (d.width / 2 - 4));
    const leafW = d.width / 2 - 2;

    ctx.fillStyle = "#475569";
    ctx.fillRect(d.x + 2, d.y + 2, Math.max(0, leafW - slideOffset), d.height - 2);
    ctx.fillRect(
      d.x + d.width / 2 + slideOffset,
      d.y + 2,
      Math.max(0, leafW - slideOffset),
      d.height - 2
    );

    if (this.doorOpenProgress < 0.85) {
      ctx.fillStyle = "#f59e0b";
      for (let sx = d.x + 6; sx < d.x + d.width - 8; sx += 14) {
        if (sx < d.x + leafW - slideOffset || sx > d.x + d.width / 2 + slideOffset) {
          ctx.fillRect(sx, d.y + d.height - 10, 7, 6);
        }
      }
    }

    ctx.fillStyle = "#090d14";
    ctx.fillRect(d.x + 8, d.y - 21, d.width - 16, 16);
    ctx.fillStyle = this.systemActivated ? "#4ade80" : "#ef4444";
    ctx.font = "bold 11px Consolas, monospace";
    ctx.textAlign = "center";
    ctx.fillText(this.systemActivated ? "EXIT OPEN" : "LOCKED", d.x + d.width / 2, d.y - 9);
    ctx.textAlign = "left";
  }

  renderPlatformsAndLadders(ctx) {
    ctx.fillStyle = "#222c3a";
    ctx.fillRect(0, 472, 960, 68);
    ctx.fillStyle = "#3b495e";
    ctx.fillRect(0, 472, 960, 8);
    ctx.fillStyle = "#4b5d78";
    for (let x = 0; x < 960; x += 24) {
      ctx.fillRect(x, 474, 12, 3);
    }

    for (let x = 24; x < 72; x += 12) {
      ctx.fillStyle = (x / 12) % 2 === 0 ? "#eab308" : "#111827";
      ctx.fillRect(x, 482, 12, 5);
    }
    for (let x = 840; x < 924; x += 12) {
      ctx.fillStyle = (x / 12) % 2 === 0 ? "#eab308" : "#111827";
      ctx.fillRect(x, 482, 12, 5);
    }

    for (const plat of this.world.platforms) {
      ctx.fillStyle = "#1f2937";
      ctx.fillRect(plat.x + 10, plat.y + plat.height, 8, 472 - (plat.y + plat.height));
      ctx.fillRect(
        plat.x + plat.width - 18,
        plat.y + plat.height,
        8,
        472 - (plat.y + plat.height)
      );

      ctx.fillStyle = "#d97706";
      ctx.fillRect(plat.x + 2, plat.y - 26, plat.width - 4, 3);
      ctx.fillStyle = "#92400e";
      ctx.fillRect(plat.x + 2, plat.y - 14, plat.width - 4, 2);
      for (let rx = plat.x + 4; rx <= plat.x + plat.width - 6; rx += 46) {
        ctx.fillStyle = "#b45309";
        ctx.fillRect(rx, plat.y - 26, 3, 26);
      }

      ctx.fillStyle = "#334155";
      ctx.fillRect(plat.x, plat.y, plat.width, plat.height);
      ctx.fillStyle = "#64748b";
      ctx.fillRect(plat.x, plat.y, plat.width, 4);
      ctx.fillStyle = "#1e293b";
      for (let gx = plat.x + 6; gx < plat.x + plat.width - 6; gx += 12) {
        ctx.fillRect(gx, plat.y + 6, 6, 5);
      }

      if (plat.label) {
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(plat.x + 16, plat.y + 16, 126, 14);
        ctx.fillStyle = "#94a3b8";
        ctx.font = "bold 9px Consolas, monospace";
        ctx.fillText(plat.label, plat.x + 22, plat.y + 26);
      }
    }

    for (const lad of this.world.ladders) {
      ctx.fillStyle = "#d97706";
      ctx.fillRect(lad.x + 2, lad.y, 4, lad.height);
      ctx.fillRect(lad.x + lad.width - 6, lad.y, 4, lad.height);
      ctx.fillStyle = "#fbbf24";
      ctx.fillRect(lad.x + 3, lad.y, 2, lad.height);
      ctx.fillRect(lad.x + lad.width - 5, lad.y, 2, lad.height);

      for (let ry = lad.y + 10; ry < lad.y + lad.height - 4; ry += 16) {
        ctx.fillStyle = "#f59e0b";
        ctx.fillRect(lad.x + 5, ry, lad.width - 10, 4);
        ctx.fillStyle = "#fde68a";
        ctx.fillRect(lad.x + 6, ry, lad.width - 12, 1);
      }
    }
  }

  renderControlPanel(ctx) {
    const p = this.panelRect;

    ctx.fillStyle = "#1e293b";
    ctx.fillRect(p.x + 20, p.y + 42, 18, 28);

    ctx.fillStyle = "#334155";
    ctx.fillRect(p.x, p.y, p.width, 48);
    ctx.fillStyle = "#475569";
    ctx.fillRect(p.x + 3, p.y + 3, p.width - 6, 42);

    ctx.fillStyle = "#090f18";
    ctx.fillRect(p.x + 7, p.y + 7, p.width - 14, 18);

    if (this.systemActivated) {
      ctx.fillStyle = "#22c55e";
      ctx.fillRect(p.x + 10, p.y + 10, p.width - 20, 12);
      ctx.fillStyle = "#052e16";
      ctx.font = "bold 9px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillText("ACTIVE", p.x + p.width / 2, p.y + 19);
    } else {
      const blink = Math.floor(this.elapsedTime * 3) % 2 === 0;
      ctx.fillStyle = blink ? "#f59e0b" : "#92400e";
      ctx.font = "bold 9px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillText("PYRO-01", p.x + p.width / 2, p.y + 19);
    }
    ctx.textAlign = "left";

    const ledColors = [
      { active: this.filaments.red, on: "#ef4444", off: "#451a1a" },
      { active: this.filaments.yellow, on: "#facc15", off: "#423a12" },
      { active: this.filaments.blue, on: "#38bdf8", off: "#163042" }
    ];
    ledColors.forEach((led, idx) => {
      ctx.fillStyle = led.active ? led.on : led.off;
      ctx.fillRect(p.x + 10 + idx * 14, p.y + 31, 10, 8);
    });

    if (!this.systemActivated) {
      const pulse = 0.25 + Math.sin(this.elapsedTime * 4) * 0.15;
      ctx.strokeStyle = `rgba(245, 158, 11, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x - 3, p.y - 3, p.width + 6, 54);
    }
  }

  renderWarningLights(ctx) {
    const beacons = [
      { x: 185, y: 40, mode: "amber" },
      { x: 564, y: 40, mode: this.systemActivated ? "green" : "amber" },
      { x: 877, y: 334, mode: this.systemActivated ? "green" : "red" }
    ];

    for (let i = 0; i < beacons.length; i++) {
      const b = beacons[i];
      const pulse = 0.5 + 0.5 * Math.sin(this.elapsedTime * 5 + i * 1.7);

      ctx.fillStyle = "#1e293b";
      ctx.fillRect(b.x - 7, b.y, 14, 6);

      let coreColor = "#f59e0b";
      let glowRgba = `rgba(245, 158, 11, ${(0.12 + pulse * 0.18).toFixed(2)})`;
      if (b.mode === "red") {
        coreColor = "#ef4444";
        glowRgba = `rgba(239, 68, 68, ${(0.14 + pulse * 0.22).toFixed(2)})`;
      } else if (b.mode === "green") {
        coreColor = "#22c55e";
        glowRgba = `rgba(34, 197, 94, ${(0.16 + pulse * 0.2).toFixed(2)})`;
      }

      ctx.fillStyle = coreColor;
      ctx.fillRect(b.x - 5, b.y + 6, 10, 8);

      ctx.fillStyle = glowRgba;
      ctx.beginPath();
      ctx.moveTo(b.x - 6, b.y + 14);
      ctx.lineTo(b.x + 6, b.y + 14);
      ctx.lineTo(b.x + 34, b.y + 72);
      ctx.lineTo(b.x - 34, b.y + 72);
      ctx.closePath();
      ctx.fill();
    }
  }

  renderDustAndParticles(ctx) {
    for (const mote of this.dustMotes) {
      ctx.fillStyle = `rgba(253, 230, 138, ${mote.alpha.toFixed(2)})`;
      ctx.fillRect(Math.round(mote.x), Math.round(mote.y), mote.size, mote.size);
    }

    for (const fp of this.footstepPuffs) {
      const alpha = Math.max(0, (1 - fp.life / fp.maxLife) * 0.45);
      ctx.fillStyle = `rgba(148, 163, 184, ${alpha.toFixed(2)})`;
      ctx.fillRect(Math.round(fp.x), Math.round(fp.y), 4, 3);
    }

    for (const em of this.kilnEmbers) {
      const alpha = Math.max(0, (1 - em.life / em.maxLife) * 0.85);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = em.color;
      ctx.fillRect(Math.round(em.x), Math.round(em.y), em.size, em.size);
    }

    for (const sp of this.panelSparks) {
      const alpha = Math.max(0, 1 - sp.life / sp.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = sp.color;
      ctx.fillRect(Math.round(sp.x), Math.round(sp.y), 3, 3);
    }

    for (const pt of this.completionParticles) {
      const alpha = Math.max(0, 1 - pt.life / pt.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), 5, 5);
    }
    ctx.globalAlpha = 1;

    if (this.ignitionFlash > 0) {
      const flashAlpha = (this.ignitionFlash / 0.6) * 0.16;
      ctx.fillStyle = `rgba(251, 146, 60, ${flashAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    if (this.fadeInTimer > 0) {
      const fadeAlpha = this.fadeInTimer / 0.4;
      ctx.fillStyle = `rgba(9, 12, 16, ${fadeAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, this.width, this.height);
    }
  }

  renderInteractionPrompts(ctx, player) {
    const floatY = Math.round(Math.sin(this.elapsedTime * 5) * 3);

    if (this.nearPanel) {
      const label = this.systemActivated ? "[E] VIEW PANEL" : "[E] INTERACT";
      const bx = this.panelRect.x + this.panelRect.width / 2;
      const by = this.panelRect.y - 26 + floatY;
      this.drawPromptBadge(ctx, bx, by, label, "#f59e0b", "#0f172a");
    }

    if (this.nearExit && !this.systemActivated) {
      const bx = this.exitDoorRect.x + this.exitDoorRect.width / 2;
      const by = this.exitDoorRect.y - 44 + floatY;
      this.drawPromptBadge(ctx, bx, by, "ACTIVATE PYROMETER FIRST", "#ef4444", "#0f172a");
    }

    const Player = window.SiloGame.Player;
    const playerRect = player.getRect();
    const atLadder = this.world.ladders.find((lad) =>
      Player.rectsOverlap(
        { x: playerRect.x + 4, y: playerRect.y + 4, width: playerRect.width - 8, height: playerRect.height + 6 },
        lad
      )
    );
    if (atLadder && !player.onLadder && !this.nearPanel && !this.completionStarted) {
      const dirHint = player.y + player.height > atLadder.y + 40 ? "[W/▲] CLIMB" : "[S/▼] DESCEND";
      this.drawPromptBadge(
        ctx,
        atLadder.x + atLadder.width / 2,
        player.y - 16 + floatY,
        dirHint,
        "#38bdf8",
        "#0f172a"
      );
    }
  }

  drawPromptBadge(ctx, centerX, y, text, borderColor, bgColor) {
    ctx.font = "bold 11px Consolas, monospace";
    const metrics = ctx.measureText(text);
    const padX = 8;
    const w = Math.ceil(metrics.width) + padX * 2;
    const h = 20;
    const x = Math.round(centerX - w / 2);

    ctx.fillStyle = bgColor;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);

    ctx.fillStyle = "#f8fafc";
    ctx.textAlign = "center";
    ctx.fillText(text, Math.round(centerX), y + 14);
    ctx.textAlign = "left";
  }
};
