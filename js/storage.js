// ============ GAMESENSE STORAGE MODULE ============
// Handles all interactions with localStorage, pre-seeding from data.js if empty.

const GS_STORAGE_KEY = 'gamesense_db';

const GSStorage = {
  localStorageAvailable: false,
  memoryDB: null,

  isLocalStorageAvailable() {
    try {
      const testKey = '__gs_storage_test__';
      localStorage.setItem(testKey, testKey);
      localStorage.removeItem(testKey);
      return true;
    } catch (e) {
      return false;
    }
  },

  init() {
    this.localStorageAvailable = this.isLocalStorageAvailable();
    if (!this.localStorageAvailable) {
      console.warn('GameSense localStorage unavailable — using memory fallback.');
      this.reset();
      return;
    }

    if (!localStorage.getItem(GS_STORAGE_KEY)) {
      this.reset();
    } else {
      // Self-healing database check: repair missing keys from older schema versions
      const db = this.getAll();
      let changed = false;

      if (!db.achievements || db.achievements.length === 0) {
        db.achievements = [
          { id: "a1", title: "First Chicken Dinner", icon: "🏆", date: "Mar 12", unlocked: true },
          { id: "a2", title: "7-Day Streak", icon: "🔥", date: "Apr 2", unlocked: true },
          { id: "a3", title: "Diamond Tier", icon: "💎", date: "Jun 18", unlocked: true },
          { id: "a4", title: "500 Kills", icon: "🎯", date: "Jul 1", unlocked: true },
          { id: "a5", title: "Crown Tier", icon: "👑", date: "Locked", unlocked: false },
          { id: "a6", title: "30-Day Streak", icon: "⚡", date: "Locked", unlocked: false }
        ];
        changed = true;
      }

      if (!db.seasonStats || db.seasonStats.length === 0) {
        db.seasonStats = [
          { label: "Matches", value: 214 },
          { label: "Wins", value: 39 },
          { label: "Kills", value: 512 },
          { label: "KDA", value: "3.6" },
          { label: "Avg. Damage", value: 486 },
          { label: "Hours Played", value: 96 }
        ];
        changed = true;
      }

      if (!db.favorites) { db.favorites = ["m2"]; changed = true; }
      if (!db.matchNotes) { db.matchNotes = { m2: "Perfect split flank rotation at Livik ruins." }; changed = true; }
      if (!db.practiceCalendar) {
        db.practiceCalendar = {
          "2026-07-18": ["practice", "challenge"],
          "2026-07-17": ["match"],
          "2026-07-16": ["practice"]
        };
        changed = true;
      }
      if (!db.dailyGoals) {
        db.dailyGoals = [
          { id: "dg1", title: "Reach 500 Damage in a match", total: 500, progress: 0, completed: false, key: "damage" },
          { id: "dg2", title: "Achieve 30% aim accuracy", total: 30, progress: 0, completed: false, key: "accuracy" },
          { id: "dg3", title: "Survive longer than 15 minutes", total: 15, progress: 0, completed: false, key: "survival" }
        ];
        changed = true;
      }

      if (changed) {
        this.saveAll(db);
      }
      this.syncGlobals();
    }
  },

  syncGlobals() {
    const db = this.getAll();
    if (!db) return;
    window.PLAYER = db.player;
    window.MATCH_HISTORY = db.matchHistory;
    window.RECENT_MATCHES = db.matchHistory.slice(0, 6);
    window.DAILY_CHALLENGE = db.dailyChallenge;
    window.WEEKLY_CHALLENGES = db.weeklyChallenges;
    window.DRILLS = db.drills;
    window.ACHIEVEMENTS = db.achievements;
    window.SEASON_STATS = db.seasonStats;
    window.SKILL_RADAR = db.skillRadar;
    window.WEEKLY_IMPROVEMENT = db.weeklyImprovement;
    window.MISTAKE_TIMELINE = db.mistakeTimeline;
    window.MATCH_STRENGTHS = db.matchStrengths;
    window.MATCH_WEAKNESSES = db.matchWeaknesses;
    window.SUGGESTED_QUESTIONS = db.suggestedQuestions;
    window.CHAT_MESSAGES = db.chatMessages;
    window.FAVORITES = db.favorites || [];
    window.MATCH_NOTES = db.matchNotes || {};
    window.PRACTICE_CALENDAR = db.practiceCalendar || {};
    window.DAILY_GOALS = db.dailyGoals || [];
  },

  getAll() {
    try {
      if (!this.localStorageAvailable) {
        return this.memoryDB;
      }
      const data = localStorage.getItem(GS_STORAGE_KEY);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.error("Failed to read GameSense storage:", e);
      return this.memoryDB;
    }
  },

  saveAll(db) {
    try {
      if (this.localStorageAvailable) {
        localStorage.setItem(GS_STORAGE_KEY, JSON.stringify(db));
      } else {
        this.memoryDB = db;
      }
      this.syncGlobals();
      // Dispatch storage event locally for active views
      window.dispatchEvent(new Event('gamesense_storage_update'));
      return true;
    } catch (e) {
      console.error("Failed to save GameSense storage:", e);
      return false;
    }
  },

  get(key) {
    const db = this.getAll();
    return db ? db[key] : null;
  },

  set(key, val) {
    const db = this.getAll() || {};
    db[key] = val;
    return this.saveAll(db);
  },

  reset() {
    // Default initial database pre-seeded with values from data.js
    const defaultDB = {
      player: {
        name: "Gol_D_Roger",
        username: "@goldroger_bgmi",
        tier: "Diamond III",
        season: "C7S1",
        rp: 3240,
        rpToNext: 4000,
        aiScore: 82,
        winRate: "18.4%",
        kda: "3.6",
        matchesPlayed: 214,
        favouriteWeapon: "M416",
        playstyle: "Aggressive Rusher",
        favouriteLandingSpot: "Pochinki",
        weeklyStreak: 6,
        xp: 1450, // Total XP starting
        level: 2,
        bgmiId: "542890184",
        avatar: "GR"
      },
      matchHistory: [
        { id: "m1", map: "Erangel", mode: "Squad", placement: 7, kills: 4, damage: 612, survivalTime: "14:22", accuracy: 27, headshotPct: 14, score: 72, date: "Today, 6:42 PM", weapon: "M416" },
        { id: "m2", map: "Livik", mode: "Duo", placement: 1, kills: 6, damage: 890, survivalTime: "19:05", accuracy: 34, headshotPct: 22, score: 94, date: "Today, 5:10 PM", weapon: "M416" },
        { id: "m3", map: "Sanhok", mode: "Squad", placement: 12, kills: 1, damage: 210, survivalTime: "08:41", accuracy: 18, headshotPct: 6, score: 41, date: "Yesterday, 9:20 PM", weapon: "AKM" },
        { id: "m4", map: "Erangel", mode: "Solo", placement: 4, kills: 5, damage: 705, survivalTime: "17:33", accuracy: 31, headshotPct: 19, score: 79, date: "Yesterday, 8:02 PM", weapon: "M416" },
        { id: "m5", map: "Miramar", mode: "Squad", placement: 2, kills: 7, damage: 940, survivalTime: "21:10", accuracy: 38, headshotPct: 25, score: 91, date: "2 days ago", weapon: "AWM" },
        { id: "m6", map: "Livik", mode: "Duo", placement: 15, kills: 0, damage: 95, survivalTime: "05:12", accuracy: 12, headshotPct: 0, score: 28, date: "2 days ago", weapon: "UMP45" },
        { id: "m7", map: "Erangel", mode: "Squad", placement: 3, kills: 3, damage: 560, survivalTime: "16:48", accuracy: 29, headshotPct: 15, score: 75, date: "3 days ago", weapon: "M416" },
        { id: "m8", map: "Sanhok", mode: "Solo", placement: 1, kills: 8, damage: 1020, survivalTime: "18:30", accuracy: 41, headshotPct: 28, score: 96, date: "3 days ago", weapon: "M416" },
        { id: "m9", map: "Miramar", mode: "Duo", placement: 22, kills: 1, damage: 140, survivalTime: "06:15", accuracy: 15, headshotPct: 3, score: 33, date: "4 days ago", weapon: "M16A4" },
        { id: "m10", map: "Vikendi", mode: "Squad", placement: 5, kills: 4, damage: 480, survivalTime: "15:02", accuracy: 26, headshotPct: 12, score: 68, date: "5 days ago", weapon: "M416" }
      ],
      skillRadar: [
        { skill: "Aim", score: 78 },
        { skill: "Movement", score: 72 },
        { skill: "Positioning", score: 54 },
        { skill: "Reaction", score: 81 },
        { skill: "Game Sense", score: 61 },
        { skill: "Rotation", score: 47 },
        { skill: "Survival", score: 69 },
        { skill: "Decision", score: 58 }
      ],
      weeklyImprovement: [
        { day: "Mon", score: 58 },
        { day: "Tue", score: 63 },
        { day: "Wed", score: 60 },
        { day: "Thu", score: 69 },
        { day: "Fri", score: 74 },
        { day: "Sat", score: 71 },
        { day: "Sun", score: 82 }
      ],
      mistakeTimeline: {
        m1: [
          { time: "04:12", text: "You rotated early into open ground with no cover nearby." },
          { time: "11:40", text: "That early rotation cost you the fight — you were caught mid-open." },
          { time: "13:58", text: "Good call holding the compound instead of pushing blind." }
        ],
        m2: [
          { time: "02:30", text: "Clean third-party avoidance by holding position instead of chasing kills." },
          { time: "15:44", text: "You cleared the building corner-first — that habit is paying off." }
        ],
        m3: [
          { time: "01:05", text: "You landed in a hot zone without a clear loot rotation plan." },
          { time: "03:20", text: "Died to third party while looting in the open — no cover check first." }
        ]
      },
      matchStrengths: { m1: ["Aim", "Looting"], m2: ["Rotation", "Aim", "Survival"], m3: ["Movement"] },
      matchWeaknesses: { m1: ["Rotation"], m2: [], m3: ["Positioning", "Decision"] },
      suggestedQuestions: [
        "Why do I lose close-range fights?",
        "How can I rotate more safely?",
        "What should I practice this week?"
      ],
      chatMessages: [
        { id: "c1", sender: "ai", text: "You rotated early at 04:12 into an open field with no cover — that's what cost the fight at 11:40." },
        { id: "c2", sender: "user", text: "What should I do instead next time?" },
        { id: "c3", sender: "ai", text: "Hold treeline cover until the zone forces a move. I've added a rotation drill to your Practice Plan." }
      ],
      dailyChallenge: { id: "dc1", title: "Win 2 close-range fights", xp: 150, progress: 1, total: 2, completed: false, claimed: false },
      weeklyChallenges: [
        { id: "w1", title: "Play 5 ranked matches", xp: 200, progress: 3, total: 5, completed: false, claimed: false },
        { id: "w2", title: "Land top 10 three times", xp: 180, progress: 2, total: 3, completed: false, claimed: false },
        { id: "w3", title: "Complete 4 practice drills", xp: 220, progress: 4, total: 4, completed: true, claimed: false },
        { id: "w4", title: "Ask AI Coach 3 questions", xp: 100, progress: 3, total: 3, completed: true, claimed: false }
      ],
      drills: [
        { id: "d1", title: "Treeline-to-treeline rotation drill", skillTag: "Rotation", durationMin: 12, difficulty: "Medium", completed: false },
        { id: "d2", title: "Close-range spray control — 50 kills", skillTag: "Aim", durationMin: 15, difficulty: "Hard", completed: false },
        { id: "d3", title: "Zone-edge positioning replay review", skillTag: "Positioning", durationMin: 10, difficulty: "Easy", completed: true }
      ],
      achievements: [
        { id: "a1", title: "First Chicken Dinner", icon: "🏆", date: "Mar 12", unlocked: true },
        { id: "a2", title: "7-Day Streak", icon: "🔥", date: "Apr 2", unlocked: true },
        { id: "a3", title: "Diamond Tier", icon: "💎", date: "Jun 18", unlocked: true },
        { id: "a4", title: "500 Kills", icon: "🎯", date: "Jul 1", unlocked: true },
        { id: "a5", title: "Crown Tier", icon: "👑", date: "Locked", unlocked: false },
        { id: "a6", title: "30-Day Streak", icon: "⚡", date: "Locked", unlocked: false }
      ],
      seasonStats: [
        { label: "Matches", value: 214 },
        { label: "Wins", value: 39 },
        { label: "Kills", value: 512 },
        { label: "KDA", value: "3.6" },
        { label: "Avg. Damage", value: 486 },
        { label: "Hours Played", value: 96 }
      ],
      notifications: [
        { id: "n1", title: "Welcome to GameSense!", desc: "Get started by analyzing a match or asking the coach.", time: "2 hours ago", read: false },
        { id: "n2", title: "Achievement Unlocked!", desc: "You have unlocked the 'Diamond Tier' achievement.", time: "Yesterday", read: true }
      ],
      settings: {
        theme: "dark",
        language: "en",
        notifyMatchAnalysis: true,
        notifyChallengeReminder: true,
        notifyCoachFollowup: false,
        apiKeys: {
          gemini: "",
          openai: ""
        },
        apiProvider: "local" // 'local', 'gemini', 'openai'
      },
      // Simplified client-side features
      favorites: ["m2"],
      matchNotes: {
        m2: "Perfect split flank rotation at Livik ruins."
      },
      practiceCalendar: {
        "2026-07-18": ["practice", "challenge"],
        "2026-07-17": ["match"],
        "2026-07-16": ["practice"]
      },
      dailyGoals: [
        { id: "dg1", title: "Reach 500 Damage in a match", total: 500, progress: 0, completed: false, key: "damage" },
        { id: "dg2", title: "Achieve 30% aim accuracy", total: 30, progress: 0, completed: false, key: "accuracy" },
        { id: "dg3", title: "Survive longer than 15 minutes", total: 15, progress: 0, completed: false, key: "survival" }
      ],
      aiPrompts: {
        system: "You are GameSense AI, a professional BGMI/PUBG Mobile coach. Use the player profile stats, playstyle, and weapon choices to provide hyper-specific, actionable tactical advice. Keep responses under 4 sentences, direct and professional."
      }
    };
    this.saveAll(defaultDB);
  }
};

// Initialize immediately
GSStorage.init();
