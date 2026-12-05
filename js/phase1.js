window.SiloGame = window.SiloGame || {};

window.SiloGame.Phase1Level = class Phase1Level {
  constructor() {
    this.width = 960;
    this.height = 540;
    this.panelRect = { x: 642, y: 314, width: 76, height: 92 };
    this.kilnRect = { x: 435, y: 364, width: 142, height: 108 };
    this.coreRect = { x: 302, y: 398, width: 34, height: 34 };
    this.playerStart = { x: 80, y: 408 };
    this.colors = ["blue", "green", "yellow"];
    this.reset();
  }

  reset() {
    this.elapsedTime = 0;
    this.timeRemaining = 120;
    this.score = 0;
    this.coreStability = 100;
    this.matches = 0;
    this.targetColor = this.colors[Math.floor(Math.random() * this.colors.length)];
    this.selectedColor = "blue";
    this.indicators = { blue: false, green: false, yellow: false };
    this.lastCorrectColor = null;
    this.confirmFlash = 0;
    this.warningFlash = 0;
    this.feedback = "Select the filament that matches the target.";
    this.nearPanel = false;
    this.nearKiln = false;
    this.temperature = 80;
    this.targetTemperature = 100;
    this.kilnActive = false;
    this.temperatureHold = 0;
    this.overheat = false;
    this.objectives = [
      { text: "Match the target filament 3 times.", completed: false },
      { text: "Activate the kiln after color alignment.", completed: false },
      { text: "Hold a safe temperature for 5 seconds.", completed: false }
    ];
  }

  chooseTarget() {
    const choices = this.colors.filter((color) => color !== this.targetColor);
    this.targetColor = choices[Math.floor(Math.random() * choices.length)];
  }

  selectColor(color) {
    if (!this.colors.includes(color) || this.matches >= 3) return;
    this.selectedColor = color;
  }

  confirmColor() {
    if (this.matches >= 3) return "locked";
    if (this.selectedColor === this.targetColor) {
      this.matches += 1;
      this.score += 100;
      this.indicators[this.selectedColor] = true;
      this.lastCorrectColor = this.selectedColor;
      this.confirmFlash = 0.65;
      this.feedback = `Correct! ${this.selectedColor.toUpperCase()} filament aligned.`;
      if (this.matches === 3) this.objectives[0].completed = true;
      else this.chooseTarget();
      return "correct";
    }

    this.score -= 20;
    this.warningFlash = 0.7;
    this.feedback = `Not quite — the target is ${this.targetColor.toUpperCase()}. Try again.`;
    return "wrong";
  }

  adjustTarget(amount) {
    if (this.matches < 3) return;
    this.targetTemperature = Math.max(80, Math.min(130, this.targetTemperature + amount));
  }

  toggleKiln() {
    if (this.matches < 3) return false;
    this.kilnActive = !this.kilnActive;
    if (this.kilnActive) {
      this.objectives[1].completed = true;
      this.overheat = false;
      this.feedback = "Kiln active. Keep the current temperature in the safe range.";
    }
    return this.kilnActive;
  }

  update(dt, player, active) {
    this.elapsedTime += dt;
    this.confirmFlash = Math.max(0, this.confirmFlash - dt);
    this.warningFlash = Math.max(0, this.warningFlash - dt);
    if (!active) return { failed: false, completed: false };

    this.timeRemaining = Math.max(0, this.timeRemaining - dt);
    const playerCenterX = player.x + player.width / 2;
    const playerCenterY = player.y + player.height / 2;
    this.nearPanel = Math.hypot(playerCenterX - (this.panelRect.x + 38), playerCenterY - (this.panelRect.y + 46)) < 112;
    this.nearKiln = Math.hypot(playerCenterX - (this.kilnRect.x + 71), playerCenterY - (this.kilnRect.y + 54)) < 112;

    if (this.kilnActive) {
      const difference = this.targetTemperature - this.temperature;
      this.temperature += Math.sign(difference) * Math.min(Math.abs(difference), 10 * dt);
      this.temperature = Math.round(this.temperature * 10) / 10;

      if (this.temperature >= 120) {
        this.temperature = 120;
        this.kilnActive = false;
        this.coreStability = Math.max(0, this.coreStability - 15);
        this.overheat = true;
        this.temperatureHold = 0;
        this.feedback = "OVERHEAT! Kiln paused and core protected. Lower the target, then restart.";
        this.warningFlash = 1;
      }
    }

    const inSafeRange = this.temperature >= 90 && this.temperature <= 110;
    if (this.matches === 3 && this.kilnActive && inSafeRange) {
      this.temperatureHold = Math.min(5, this.temperatureHold + dt);
      this.objectives[2].completed = this.temperatureHold >= 5;
    } else if (this.matches === 3) {
      this.temperatureHold = 0;
      this.objectives[2].completed = false;
    }

    const completed = this.matches === 3 && this.temperatureHold >= 5 && this.coreStability > 0;
    const failed = this.timeRemaining <= 0 || this.coreStability <= 0;
    return { failed, completed };
  }

  getInstructionText(active) {
    if (!active) return "Read the training brief, then enter the room.";
    if (this.matches < 3) {
      return this.nearPanel
        ? "Press [E] to open the pyrometer and match the target filament."
        : "Move to the pyrometer control panel and press [E] to interact.";
    }
    if (!this.objectives[1].completed) {
      return this.nearKiln ? "Press [E] to open the kiln controls." : "Color alignment complete. Move to the kiln and press [E].";
    }
    if (this.temperatureHold >= 5) return "Safe temperature held. Training complete!";
    if (!this.kilnActive) return "Kiln paused. Set a safe target and activate the kiln.";
    return this.temperature >= 90 && this.temperature <= 110
      ? "Temperature is safe — hold it steady for 5 seconds."
      : "Adjust the target temperature into the safe 90–110 °C range.";
  }

  render(ctx, player) {
    this.drawBackground(ctx);
    this.drawSilo(ctx);
    this.drawPipes(ctx);
    this.drawConveyor(ctx);
    this.drawChutes(ctx);
    this.drawKiln(ctx);
    this.drawPanel(ctx);
    this.drawCore(ctx);
    this.drawRoomDetails(ctx);
    this.drawPlayer(ctx, player);
    this.drawPrompts(ctx);
  }

  drawBackground(ctx) {
    const gradient = ctx.createLinearGradient(0, 0, 0, 540);
    gradient.addColorStop(0, "#15212b");
    gradient.addColorStop(1, "#26323a");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 960, 540);
    for (let x = 0; x < 960; x += 32) {
      ctx.fillStyle = x % 64 === 0 ? "rgba(255,255,255,.025)" : "rgba(0,0,0,.035)";
      ctx.fillRect(x, 0, 4, 470);
    }
    ctx.fillStyle = "#18212a";
    ctx.fillRect(0, 454, 960, 86);
    ctx.fillStyle = "#69757a";
    ctx.fillRect(0, 454, 960, 8);
    for (let x = 12; x < 960; x += 34) {
      ctx.fillStyle = "#3e4b50";
      ctx.fillRect(x, 466, 18, 3);
    }
    ctx.fillStyle = "#303c43";
    ctx.fillRect(0, 34, 960, 16);
    ctx.fillStyle = "#657176";
    ctx.fillRect(0, 46, 960, 4);
    for (let x = 20; x < 950; x += 40) {
      ctx.fillStyle = "#a0a9a7";
      ctx.fillRect(x, 39, 3, 3);
    }
  }

  drawSilo(ctx) {
    const x = 80;
    ctx.fillStyle = "#34454c";
    ctx.fillRect(x, 70, 260, 260);
    ctx.fillStyle = "#53656a";
    ctx.fillRect(x + 18, 74, 30, 252);
    ctx.fillStyle = "#26363d";
    ctx.fillRect(x + 235, 72, 22, 256);
    ctx.fillStyle = "#65777a";
    ctx.fillRect(x, 70, 260, 12);
    ctx.fillStyle = "#1c2a30";
    ctx.fillRect(x + 24, 155, 208, 122);
    ctx.fillStyle = "#c18a2c";
    ctx.fillRect(x + 30, 213, 196, 58);
    for (let i = 0; i < 13; i++) {
      ctx.fillStyle = i % 2 ? "#e4b348" : "#b57b20";
      ctx.fillRect(x + 32 + i * 14, 215 + (i % 3) * 7, 12, 8);
    }
    for (let y = 110; y < 320; y += 42) {
      ctx.fillStyle = "#1f3036";
      ctx.fillRect(x, y, 260, 5);
      ctx.fillStyle = "#849092";
      for (let rx = x + 12; rx < x + 250; rx += 26) ctx.fillRect(rx, y + 1, 3, 3);
    }
    ctx.fillStyle = "#1c2a30";
    ctx.fillRect(x + 82, 88, 98, 21);
    ctx.fillStyle = "#ffd166";
    ctx.font = "bold 12px Consolas, monospace";
    ctx.textAlign = "center";
    ctx.fillText("GRAIN SILO 01", x + 131, 103);
    ctx.fillStyle = "#35464c";
    ctx.fillRect(x + 68, 330, 124, 22);
    ctx.fillStyle = "#26363d";
    ctx.fillRect(x + 94, 352, 72, 18);
    ctx.textAlign = "left";
  }

  drawPipes(ctx) {
    ctx.fillStyle = "#59676b";
    ctx.fillRect(22, 104, 916, 17);
    ctx.fillStyle = "#859191";
    ctx.fillRect(22, 106, 916, 4);
    ctx.fillStyle = "#46575d";
    ctx.fillRect(346, 118, 15, 206);
    ctx.fillRect(354, 315, 194, 14);
    ctx.fillStyle = "#7c8988";
    for (const x of [126, 332, 560, 768, 900]) {
      ctx.fillRect(x, 98, 8, 29);
      ctx.fillRect(x - 5, 96, 18, 4);
    }
    ctx.fillStyle = "#d35445";
    ctx.fillRect(338, 126, 30, 5);
    ctx.fillRect(351, 118, 5, 24);
    ctx.fillStyle = "#36454a";
    ctx.fillRect(742, 121, 18, 178);
    ctx.fillStyle = "#69777a";
    ctx.fillRect(747, 121, 4, 178);
  }

  drawConveyor(ctx) {
    const x = 160;
    const y = 394;
    ctx.fillStyle = "#303d42";
    ctx.fillRect(x + 20, y + 14, 11, 48);
    ctx.fillRect(x + 240, y + 14, 11, 48);
    ctx.fillStyle = "#111a1e";
    ctx.fillRect(x, y, 280, 20);
    ctx.fillStyle = "#839093";
    ctx.fillRect(x + 5, y + 3, 270, 14);
    ctx.fillStyle = "#273238";
    const offset = Math.floor(this.elapsedTime * 35) % 18;
    for (let sx = x + offset; sx < x + 278; sx += 18) ctx.fillRect(sx, y + 4, 5, 12);
    for (let i = 0; i < 14; i++) {
      const gx = x + 28 + ((i * 19 + this.elapsedTime * 35) % 215);
      ctx.fillStyle = "#e7b23e";
      ctx.fillRect(gx, y - 5 - (i % 2) * 3, 8, 5);
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(gx + 2, y - 7 - (i % 2) * 3, 4, 3);
    }
    ctx.fillStyle = "#27363b";
    ctx.fillRect(x + 271, y - 7, 30, 24);
    ctx.fillStyle = "#526369";
    ctx.fillRect(x + 275, y - 4, 22, 4);
  }

  drawChutes(ctx) {
    ctx.fillStyle = "#43535a";
    ctx.fillRect(370, 353, 35, 44);
    ctx.fillRect(597, 354, 36, 44);
    ctx.fillStyle = "#829092";
    ctx.fillRect(373, 353, 29, 5);
    ctx.fillRect(600, 354, 29, 5);
    ctx.fillStyle = "#26343a";
    ctx.fillRect(378, 378, 20, 6);
    ctx.fillRect(605, 379, 20, 6);
    ctx.fillStyle = "#d8a43d";
    for (let i = 0; i < 5; i++) ctx.fillRect(380 + i * 4, 383 + (i % 2) * 3, 3, 3);
    ctx.fillStyle = "#e7b23e";
    for (let i = 0; i < 4; i++) ctx.fillRect(608 + i * 4, 385 + (i % 2) * 3, 3, 3);
    ctx.fillStyle = "#cbd5d3";
    ctx.font = "bold 9px Consolas, monospace";
    ctx.fillText("CHUTE A", 368, 348);
    ctx.fillText("CHUTE B", 596, 348);
  }

  drawKiln(ctx) {
    const { x, y, width, height } = this.kilnRect;
    ctx.fillStyle = "#29373d";
    ctx.fillRect(x - 6, y, width + 12, height);
    ctx.fillStyle = "#526269";
    ctx.fillRect(x + 4, y + 6, width - 8, height - 12);
    ctx.fillStyle = "#172126";
    ctx.fillRect(x + 24, y + 29, width - 48, 52);
    const glow = this.kilnActive ? 0.55 + Math.sin(this.elapsedTime * 13) * 0.15 : 0.12;
    ctx.fillStyle = `rgba(255, 115, 35, ${glow})`;
    ctx.fillRect(x + 29, y + 34, width - 58, 42);
    if (this.kilnActive) {
      for (let i = 0; i < 5; i++) {
        const flameHeight = 12 + Math.round((Math.sin(this.elapsedTime * 11 + i * 1.8) + 1) * 7);
        ctx.fillStyle = i % 2 ? "#ffd166" : "#ff7438";
        ctx.fillRect(x + 36 + i * 15, y + 75 - flameHeight, 9, flameHeight);
      }
    }
    ctx.fillStyle = "#10191d";
    ctx.fillRect(x + 33, y + 10, 76, 15);
    ctx.fillStyle = this.kilnActive ? "#7ef0a3" : "#ffc45e";
    ctx.font = "bold 10px Consolas, monospace";
    ctx.textAlign = "center";
    ctx.fillText(this.kilnActive ? `${this.temperature.toFixed(0)} °C` : "KILN / P-01", x + 71, y + 21);
    ctx.textAlign = "left";
    ctx.fillStyle = "#242f34";
    ctx.fillRect(x + 22, y + 87, 100, 8);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = this.indicators[this.colors[i]] ? this.colors[i] === "blue" ? "#4db9ff" : this.colors[i] === "green" ? "#54df87" : "#ffd34d" : "#27353a";
      ctx.fillRect(x + 39 + i * 23, y + 90, 12, 5);
    }
  }

  drawPanel(ctx) {
    const { x, y, width, height } = this.panelRect;
    const pulse = 0.35 + (Math.sin(this.elapsedTime * 4) + 1) * 0.1;
    ctx.fillStyle = "#27353b";
    ctx.fillRect(x + 17, y + 64, 42, 33);
    ctx.fillStyle = "#46575d";
    ctx.fillRect(x, y, width, 69);
    ctx.fillStyle = "#839092";
    ctx.fillRect(x + 4, y + 4, width - 8, 61);
    ctx.fillStyle = "#121b20";
    ctx.fillRect(x + 10, y + 10, width - 20, 24);
    ctx.fillStyle = "#7de0ce";
    ctx.font = "bold 9px Consolas, monospace";
    ctx.textAlign = "center";
    ctx.fillText(this.matches === 3 ? "ALIGN OK" : "PYRO P-01", x + width / 2, y + 25);
    ctx.textAlign = "left";
    const lampColors = ["#4db9ff", "#54df87", "#ffd34d"];
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = this.indicators[this.colors[i]] ? lampColors[i] : "#27353a";
      ctx.fillRect(x + 12 + i * 18, y + 42, 11, 9);
    }
    ctx.strokeStyle = `rgba(255, 190, 75, ${pulse})`;
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 3, y - 3, width + 6, height - 18);
  }

  drawCore(ctx) {
    const { x, y, width, height } = this.coreRect;
    const safe = this.temperature >= 90 && this.temperature <= 110;
    const color = this.coreStability < 40 ? "#ff665e" : safe && this.kilnActive ? "#6effa1" : "#ffcc66";
    ctx.fillStyle = "rgba(0,0,0,.35)";
    ctx.fillRect(x - 8, y + height, width + 16, 5);
    ctx.fillStyle = "#27343a";
    ctx.fillRect(x - 5, y - 5, width + 10, height + 10);
    ctx.fillStyle = color;
    ctx.fillRect(x + 6, y + 5, width - 12, height - 10);
    ctx.fillStyle = "#fff4c9";
    ctx.fillRect(x + 13, y + 9, 8, 8);
    ctx.fillStyle = "rgba(255, 190, 80, .16)";
    ctx.fillRect(x - 12, y - 12, width + 24, height + 24);
    ctx.fillStyle = "#e8d9b3";
    ctx.font = "bold 9px Consolas, monospace";
    ctx.textAlign = "center";
    ctx.fillText("FRAGILE CORE", x + width / 2, y + height + 18);
    ctx.textAlign = "left";
  }

  drawRoomDetails(ctx) {
    const warning = this.warningFlash > 0 || Math.floor(this.elapsedTime * 3) % 2 === 0;
    for (const x of [42, 530, 875]) {
      ctx.fillStyle = "#27343a";
      ctx.fillRect(x - 9, 64, 18, 9);
      ctx.fillStyle = warning ? "#ff5b50" : "#7f312b";
      ctx.fillRect(x - 5, 73, 10, 9);
      ctx.fillStyle = "rgba(255,80,65,.14)";
      ctx.fillRect(x - 19, 82, 38, 21);
    }
    ctx.fillStyle = "#3e4e53";
    ctx.fillRect(23, 235, 5, 219);
    ctx.fillRect(930, 235, 5, 219);
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = "#c08a2f";
      ctx.fillRect(30 + i * 12, 455, 8, 4);
    }
  }

  drawPlayer(ctx, player) {
    const x = Math.round(player.x);
    const y = Math.round(player.y);
    const stride = player.moving ? Math.sin(this.elapsedTime * 14) * 3 : 0;
    ctx.fillStyle = "rgba(0,0,0,.32)";
    ctx.fillRect(x + 3, y + 49, 26, 5);
    ctx.fillStyle = "#263449";
    ctx.fillRect(x + 6, y + 35 + stride, 7, 13);
    ctx.fillRect(x + 18, y + 35 - stride, 7, 13);
    ctx.fillStyle = "#101820";
    ctx.fillRect(x + 5, y + 47 + stride, 10, 5);
    ctx.fillRect(x + 17, y + 47 - stride, 10, 5);
    ctx.fillStyle = "#1e4b83";
    ctx.fillRect(x + 5, y + 20, 22, 18);
    ctx.fillStyle = "#f28a36";
    ctx.fillRect(x + 7, y + 22, 18, 12);
    ctx.fillStyle = "#ffe06a";
    ctx.fillRect(x + 7, y + 28, 18, 3);
    ctx.fillStyle = "#d9a276";
    ctx.fillRect(x + 9, y + 8, 15, 14);
    ctx.fillStyle = "#e5aa28";
    ctx.fillRect(x + 6, y + 3, 21, 7);
    ctx.fillRect(x + 9, y, 15, 4);
    ctx.fillStyle = "#71d9ff";
    ctx.fillRect(x + 19, y + 13, 4, 3);
    ctx.fillStyle = "#3172bd";
    ctx.fillRect(x + 2, y + 23, 5, 14);
    ctx.fillRect(x + 25, y + 23, 5, 14);
  }

  drawPrompts(ctx) {
    const yOffset = Math.round(Math.sin(this.elapsedTime * 5) * 2);
    if (this.nearPanel) this.drawBadge(ctx, 680, 292 + yOffset, "[E] PYROMETER", "#ffc45e");
    if (this.nearKiln && this.matches === 3) this.drawBadge(ctx, 506, 343 + yOffset, "[E] KILN CONTROLS", "#ffc45e");
    if (this.confirmFlash > 0 && this.lastCorrectColor) {
      const colors = { blue: "#4db9ff", green: "#54df87", yellow: "#ffd34d" };
      this.drawBadge(ctx, 680, 286 + yOffset, `${this.lastCorrectColor.toUpperCase()} ALIGNED!`, colors[this.lastCorrectColor]);
    }
  }

  drawBadge(ctx, centerX, y, text, color) {
    ctx.font = "bold 11px Consolas, monospace";
    const width = ctx.measureText(text).width + 20;
    ctx.fillStyle = "#10191d";
    ctx.fillRect(centerX - width / 2, y, width, 22);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.strokeRect(centerX - width / 2, y, width, 22);
    ctx.fillStyle = "#f2f4e9";
    ctx.textAlign = "center";
    ctx.fillText(text, centerX, y + 15);
    ctx.textAlign = "left";
  }
};
