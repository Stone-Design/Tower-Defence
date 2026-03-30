// ============================================================
//  SteamForge Defense — Save System
//  Persists all progress to localStorage
// ============================================================

const SAVE_KEY = 'steamforge_save_v1';

const SaveSystem = {
  // ── Default state ──────────────────────────────────────────
  defaultState() {
    return {
      version: 1,
      highestLevel: 1,         // highest level unlocked
      levelData: {},           // { [levelNum]: { stars, gearsEarned } }
      gears: 0,                // soft currency
      crystals: 0,             // premium currency (simulated)
      avatar: {
        base:      'engineer',
        hat:       'none',
        goggles:   'none',
        outfit:    'coveralls',
        accessory: 'wrench',
      },
      owned: {                 // purchased shop items
        towerSkins: [],
        outfits: [],
        premiumTowers: [],
        adFree: false,
        gearBoosterExpiry: 0,
        skipTokens: 0,
        continueTokens: 0,
      },
      settings: {
        musicVol: 0.6,
        sfxVol:   0.8,
        musicOn:  true,
        sfxOn:    true,
        notifs:   true,
        language: 'en',
      },
      stats: {
        totalEnemiesKilled: 0,
        totalGearsEarned:   0,
        totalLevelsPlayed:  0,
        bossesDefeated:     0,
      },
      selectedLoadout: ['steamCannon', 'gearTurret', 'teslaCoil', 'flameVents', 'clockSniper'],
      skipTokensUsedToday: 0,
      skipTokensDate: '',
    };
  },

  // ── Load ───────────────────────────────────────────────────
  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return this.defaultState();
      const parsed = JSON.parse(raw);
      // Deep-merge with defaults to handle new fields in updates
      return this._merge(this.defaultState(), parsed);
    } catch (e) {
      console.warn('[SaveSystem] Failed to load save:', e);
      return this.defaultState();
    }
  },

  // ── Save ───────────────────────────────────────────────────
  save(state) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('[SaveSystem] Failed to save:', e);
    }
  },

  // ── Level result ───────────────────────────────────────────
  // Supports both calling conventions:
  //   recordLevelComplete(levelNum, stars, gearsEarned)          ← used by LevelCompleteScene
  //   recordLevelComplete(state, levelNum, livesRem, startL, gears) ← legacy
  recordLevelComplete(levelNumOrState, starsOrLevel, gearsOrLives, startLives, gearsEarned) {
    let state, levelNum, stars, gears;

    if (typeof levelNumOrState === 'object' && levelNumOrState !== null) {
      // Legacy 5-arg form: (state, levelNum, livesRemaining, startLives, gearsEarned)
      state = levelNumOrState;
      levelNum = starsOrLevel;
      const livesRemaining = gearsOrLives;
      stars = 1;
      if (livesRemaining === startLives) stars = 3;
      else if (livesRemaining >= startLives * 0.5) stars = 2;
      gears = gearsEarned;
    } else {
      // Simple 3-arg form: (levelNum, stars, gearsEarned)
      state = this.load();
      levelNum = levelNumOrState;
      stars = starsOrLevel;
      gears = gearsOrLives;
    }

    const existing = state.levelData[levelNum];
    if (!existing || existing.stars < stars) {
      state.levelData[levelNum] = { stars, gearsEarned: gears };
    }

    // Unlock next level
    const next = levelNum + 1;
    if (next <= 500 && next > state.highestLevel) {
      state.highestLevel = next;
    }

    // Add gears (with booster check)
    const boosterActive = Date.now() < state.owned.gearBoosterExpiry;
    const finalGears = boosterActive ? gears * 2 : gears;
    state.gears += finalGears;
    state.stats.totalGearsEarned += finalGears;
    state.stats.totalLevelsPlayed++;

    this.save(state);
    return stars;
  },

  // ── Purchase ───────────────────────────────────────────────
  // Supports spendCrystals(amount) or spendCrystals(state, amount)
  spendCrystals(stateOrAmount, amount) {
    let state;
    if (typeof stateOrAmount === 'number') {
      state = this.load();
      amount = stateOrAmount;
    } else {
      state = stateOrAmount;
    }
    if (state.crystals < amount) return false;
    state.crystals -= amount;
    this.save(state);
    return true;
  },

  addCrystals(state, amount) {
    state.crystals += amount;
    this.save(state);
  },

  spendGears(state, amount) {
    if (state.gears < amount) return false;
    state.gears -= amount;
    this.save(state);
    return true;
  },

  // ── Skip token ─────────────────────────────────────────────
  canUseSkipToken(state) {
    const today = new Date().toDateString();
    if (state.skipTokensDate !== today) {
      state.skipTokensUsedToday = 0;
      state.skipTokensDate = today;
    }
    return state.skipTokensUsedToday < 3 && state.owned.skipTokens > 0;
  },

  useSkipToken(state, levelNum) {
    if (!this.canUseSkipToken(state)) return false;
    const today = new Date().toDateString();
    if (state.skipTokensDate !== today) { state.skipTokensUsedToday = 0; state.skipTokensDate = today; }
    state.owned.skipTokens--;
    state.skipTokensUsedToday++;
    // Record as 1-star completion
    if (!state.levelData[levelNum]) {
      state.levelData[levelNum] = { stars: 1, gearsEarned: 0 };
    }
    const next = levelNum + 1;
    if (next <= 500 && next > state.highestLevel) state.highestLevel = next;
    this.save(state);
    return true;
  },

  // ── Reset ──────────────────────────────────────────────────
  reset() {
    localStorage.removeItem(SAVE_KEY);
    return this.defaultState();
  },

  // ── Internal merge helper ──────────────────────────────────
  _merge(defaults, saved) {
    const out = { ...defaults };
    for (const key of Object.keys(saved)) {
      if (key in defaults && typeof defaults[key] === 'object' && !Array.isArray(defaults[key])) {
        out[key] = this._merge(defaults[key], saved[key]);
      } else {
        out[key] = saved[key];
      }
    }
    return out;
  },
};
