window.SiloGame = window.SiloGame || {};

/**
 * Manages player achievements, unlock checks, and localStorage persistence.
 */
window.SiloGame.AchievementManager = class AchievementManager {
  /**
   * @param {object|null} storage
   */
  constructor(storage = null) {
    this.storage = storage;
    this.catalog = [
      {
        id: "first_steps",
        title: "Facility Explorer",
        description: "Explore the silo room floor."
      },
      {
        id: "signal_master",
        title: "Signal Master",
        description: "Energize all three pyrometer filaments."
      },
      {
        id: "phase1_cleared",
        title: "Airlock Cleared",
        description: "Complete Phase 1: Silo Introduction."
      },
      {
        id: "speed_operator",
        title: "Speed Operator",
        description: "Complete Phase 1 in 25 seconds or less."
      },
      {
        id: "veteran_tech",
        title: "Certified Technician",
        description: "Earn 100 points in training."
      }
    ];

    const saved = this.storage ? this.storage.load() : {};
    this.unlockedIds = Array.isArray(saved.unlockedAchievements)
      ? saved.unlockedAchievements.filter((id) => this.catalog.some((a) => a.id === id))
      : [];
  }

  /**
   * Unlocks an achievement by ID if not already unlocked.
   * @param {string} id
   * @returns {object|null} The unlocked achievement object, or null if already unlocked/invalid.
   */
  unlock(id) {
    const entry = this.catalog.find((a) => a.id === id);
    if (!entry || this.unlockedIds.includes(id)) return null;

    this.unlockedIds.push(id);
    this.storage?.save({ unlockedAchievements: this.unlockedIds });
    return entry;
  }

  /**
   * Evaluates current level state and returns any newly unlocked achievements.
   * @param {object} level
   * @returns {Array<object>}
   */
  evaluate(level) {
    if (!level) return [];
    const newlyUnlocked = [];

    if (level.objectives?.[0]?.completed) {
      const a = this.unlock("first_steps");
      if (a) newlyUnlocked.push(a);
    }
    if (level.systemActivated) {
      const a = this.unlock("signal_master");
      if (a) newlyUnlocked.push(a);
    }
    if (level.completionModalShown) {
      const a = this.unlock("phase1_cleared");
      if (a) newlyUnlocked.push(a);

      if (level.elapsedTime <= 25) {
        const speed = this.unlock("speed_operator");
        if (speed) newlyUnlocked.push(speed);
      }
    }
    if (level.score >= 100) {
      const pts = this.unlock("veteran_tech");
      if (pts) newlyUnlocked.push(pts);
    }

    return newlyUnlocked;
  }

  /**
   * Returns all achievements with their unlocked status.
   * @returns {Array<object>}
   */
  getAll() {
    return this.catalog.map((item) => ({
      ...item,
      unlocked: this.unlockedIds.includes(item.id)
    }));
  }

  /**
   * Returns unlocked count summary.
   * @returns {string}
   */
  getSummary() {
    return `${this.unlockedIds.length}/${this.catalog.length}`;
  }
};
