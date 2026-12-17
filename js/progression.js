window.SiloGame = window.SiloGame || {};

/**
 * Reusable level progression manager for SILO-CHUTE PYROMETER.
 * Tracks phase metadata, completion records, unlock state, and HUD summaries.
 */
window.SiloGame.ProgressionManager = class ProgressionManager {
  /**
   * @param {object|null} storage
   */
  constructor(storage = null) {
    this.storage = storage;
    this.totalPhases = 20;
    this.phases = [
      {
        id: 1,
        code: "PHASE 1",
        title: "Silo Introduction",
        implemented: true,
        points: 100
      },
      {
        id: 2,
        code: "PHASE 2",
        title: "Chute Draft Calibration",
        implemented: false,
        points: 150
      },
      {
        id: 3,
        code: "PHASE 3",
        title: "Thermal Surge Interlock",
        implemented: false,
        points: 200
      },
      {
        id: 4,
        code: "PHASE 4",
        title: "Multi-Silo Balancing",
        implemented: false,
        points: 250
      }
    ];

    this.loadFromStorage();
  }

  /**
   * Loads progression state from Storage safely.
   */
  loadFromStorage() {
    const saved = this.storage ? this.storage.load() : {};
    this.completedPhases = Array.isArray(saved.completedPhases)
      ? saved.completedPhases.filter((n) => Number.isInteger(n) && n >= 1 && n <= this.totalPhases)
      : [];

    if (saved.phase2Unlocked && !this.completedPhases.includes(1)) {
      this.completedPhases.push(1);
    }

    this.unlockedPhase = typeof saved.unlockedPhase === "number" && saved.unlockedPhase >= 1
      ? saved.unlockedPhase
      : (this.completedPhases.includes(1) ? 2 : 1);

    this.bestTimeSeconds = typeof saved.bestTimeSeconds === "number" ? saved.bestTimeSeconds : null;
    this.completions = typeof saved.completions === "number" ? saved.completions : 0;
  }

  /**
   * Records completion of a phase and updates unlock/best-time state.
   * @param {number} phaseId
   * @param {number} clearTimeSeconds
   * @returns {{ bestTimeSeconds: number|null, completedCount: number }}
   */
  recordCompletion(phaseId, clearTimeSeconds) {
    if (Number.isInteger(phaseId) && phaseId >= 1 && !this.completedPhases.includes(phaseId)) {
      this.completedPhases.push(phaseId);
    }

    if (typeof clearTimeSeconds === "number" && Number.isFinite(clearTimeSeconds) && clearTimeSeconds >= 0) {
      if (this.bestTimeSeconds === null || clearTimeSeconds < this.bestTimeSeconds) {
        this.bestTimeSeconds = clearTimeSeconds;
      }
    }

    this.completions += 1;
    if (phaseId === 1 && this.unlockedPhase < 2) {
      this.unlockedPhase = 2;
    }

    this.storage?.save({
      completedPhases: this.completedPhases,
      unlockedPhase: this.unlockedPhase,
      bestTimeSeconds: this.bestTimeSeconds,
      phase2Unlocked: this.completedPhases.includes(1),
      completions: this.completions
    });

    return {
      bestTimeSeconds: this.bestTimeSeconds,
      completedCount: this.completedPhases.length
    };
  }

  /**
   * Returns display descriptors for all listed phases.
   * Phase 2+ remains locked until its gameplay is implemented.
   * @returns {Array<object>}
   */
  getPhaseList() {
    return this.phases.map((phase) => {
      const completed = this.completedPhases.includes(phase.id);
      const playable = Boolean(phase.implemented);
      const unlockedInLog = phase.id <= this.unlockedPhase;

      let statusLabel = "LOCKED";
      if (completed) {
        statusLabel = "COMPLETED";
      } else if (playable) {
        statusLabel = "AVAILABLE";
      } else if (unlockedInLog) {
        statusLabel = "LOCKED (NEXT BUILD)";
      }

      return {
        ...phase,
        completed,
        playable,
        unlockedInLog,
        statusLabel
      };
    });
  }

  /**
   * Returns HUD progress summary text.
   * @returns {string}
   */
  getProgressSummary() {
    return `${this.completedPhases.length}/${this.totalPhases} CLEARED`;
  }
};
