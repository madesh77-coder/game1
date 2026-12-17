window.SiloGame = window.SiloGame || {};

/**
 * Safe localStorage wrapper with input validation and fallback for
 * restricted environments (e.g., private browsing or disabled storage).
 */
window.SiloGame.Storage = {
  STORAGE_KEY: "silo_chute_pyrometer_v1",

  /**
   * Reads persisted game state safely.
   * @returns {{ muted: boolean, bestTimeSeconds: number|null, phase2Unlocked: boolean, completions: number }}
   */
  load() {
    const defaults = {
      muted: false,
      volume: 0.6,
      graphicsQuality: "high",
      bestTimeSeconds: null,
      phase2Unlocked: false,
      completedPhases: [],
      unlockedPhase: 1,
      unlockedAchievements: [],
      completions: 0
    };

    try {
      const raw = window.localStorage.getItem(this.STORAGE_KEY);
      if (!raw) return defaults;

      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return defaults;

      const validQuality = ["high", "medium", "low"].includes(parsed.graphicsQuality)
        ? parsed.graphicsQuality
        : "high";

      return {
        muted: Boolean(parsed.muted),
        volume:
          typeof parsed.volume === "number" &&
          Number.isFinite(parsed.volume) &&
          parsed.volume >= 0 &&
          parsed.volume <= 1
            ? parsed.volume
            : 0.6,
        graphicsQuality: validQuality,
        bestTimeSeconds:
          typeof parsed.bestTimeSeconds === "number" &&
          Number.isFinite(parsed.bestTimeSeconds) &&
          parsed.bestTimeSeconds > 0
            ? parsed.bestTimeSeconds
            : null,
        phase2Unlocked: Boolean(parsed.phase2Unlocked),
        completedPhases: Array.isArray(parsed.completedPhases)
          ? parsed.completedPhases.filter((n) => Number.isInteger(n) && n >= 1 && n <= 20)
          : [],
        unlockedPhase:
          typeof parsed.unlockedPhase === "number" &&
          Number.isInteger(parsed.unlockedPhase) &&
          parsed.unlockedPhase >= 1
            ? parsed.unlockedPhase
            : 1,
        unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
          ? parsed.unlockedAchievements.filter((id) => typeof id === "string")
          : [],
        completions:
          typeof parsed.completions === "number" &&
          Number.isInteger(parsed.completions) &&
          parsed.completions >= 0
            ? parsed.completions
            : 0
      };
    } catch (_) {
      return defaults;
    }
  },

  /**
   * Persists partial or full game state safely.
   * @param {Partial<{ muted: boolean, bestTimeSeconds: number|null, phase2Unlocked: boolean, completions: number }>} patch
   */
  save(patch) {
    if (!patch || typeof patch !== "object") return;
    try {
      const current = this.load();
      const next = { ...current, ...patch };
      window.localStorage.setItem(this.STORAGE_KEY, JSON.stringify(next));
    } catch (_) {
      // Ignore storage quota or security errors
    }
  }
};
