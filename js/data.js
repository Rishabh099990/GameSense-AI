// ============ MOCK DATA ============
// Single source of truth for all mock content across the app.
// Changed to 'var' to allow dynamic database reassignments.

var PLAYER = {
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
};

var RECENT_MATCHES = [
  { id: "m1", map: "Erangel", mode: "Squad", placement: 7, kills: 4, damage: 612, survivalTime: "14:22", accuracy: 27, headshotPct: 14, score: 72, date: "Today, 6:42 PM" },
  { id: "m2", map: "Livik", mode: "Duo", placement: 1, kills: 6, damage: 890, survivalTime: "19:05", accuracy: 34, headshotPct: 22, score: 94, date: "Today, 5:10 PM" },
  { id: "m3", map: "Sanhok", mode: "Squad", placement: 12, kills: 1, damage: 210, survivalTime: "08:41", accuracy: 18, headshotPct: 6, score: 41, date: "Yesterday, 9:20 PM" },
  { id: "m4", map: "Erangel", mode: "Solo", placement: 4, kills: 5, damage: 705, survivalTime: "17:33", accuracy: 31, headshotPct: 19, score: 79, date: "Yesterday, 8:02 PM" },
  { id: "m5", map: "Miramar", mode: "Squad", placement: 2, kills: 7, damage: 940, survivalTime: "21:10", accuracy: 38, headshotPct: 25, score: 91, date: "2 days ago" },
  { id: "m6", map: "Livik", mode: "Duo", placement: 15, kills: 0, damage: 95, survivalTime: "05:12", accuracy: 12, headshotPct: 0, score: 28, date: "2 days ago" },
];

var MATCH_HISTORY = RECENT_MATCHES.concat([
  { id: "m7", map: "Erangel", mode: "Squad", placement: 3, kills: 3, damage: 560, survivalTime: "16:48", accuracy: 29, headshotPct: 15, score: 75, date: "3 days ago" },
  { id: "m8", map: "Sanhok", mode: "Solo", placement: 1, kills: 8, damage: 1020, survivalTime: "18:30", accuracy: 41, headshotPct: 28, score: 96, date: "3 days ago" },
  { id: "m9", map: "Miramar", mode: "Duo", placement: 22, kills: 1, damage: 140, survivalTime: "06:15", accuracy: 15, headshotPct: 3, score: 33, date: "4 days ago" },
  { id: "m10", map: "Vikendi", mode: "Squad", placement: 5, kills: 4, damage: 480, survivalTime: "15:02", accuracy: 26, headshotPct: 12, score: 68, date: "5 days ago" },
]);

var SKILL_RADAR = [
  { skill: "Aim", score: 78 },
  { skill: "Movement", score: 72 },
  { skill: "Positioning", score: 54 },
  { skill: "Reaction", score: 81 },
  { skill: "Game Sense", score: 61 },
  { skill: "Rotation", score: 47 },
  { skill: "Survival", score: 69 },
  { skill: "Decision", score: 58 },
];

var WEEKLY_IMPROVEMENT = [
  { day: "Mon", score: 58 },
  { day: "Tue", score: 63 },
  { day: "Wed", score: 60 },
  { day: "Thu", score: 69 },
  { day: "Fri", score: 74 },
  { day: "Sat", score: 71 },
  { day: "Sun", score: 82 },
];

var MISTAKE_TIMELINE = {
  m1: [
    { time: "04:12", text: "You rotated early into open ground with no cover nearby." },
    { time: "11:40", text: "That early rotation cost you the fight — you were caught mid-open." },
    { time: "13:58", text: "Good call holding the compound instead of pushing blind." },
  ],
  m2: [
    { time: "02:30", text: "Clean third-party avoidance by holding position instead of chasing kills." },
    { time: "15:44", text: "You cleared the building corner-first — that habit is paying off." },
  ],
  m3: [
    { time: "01:05", text: "You landed in a hot zone without a clear loot rotation plan." },
    { time: "03:20", text: "Died to third party while looting in the open — no cover check first." },
  ],
};

var MATCH_STRENGTHS = { m1: ["Aim", "Looting"], m2: ["Rotation", "Aim", "Survival"], m3: ["Movement"] };
var MATCH_WEAKNESSES = { m1: ["Rotation"], m2: [], m3: ["Positioning", "Decision"] };

var SUGGESTED_QUESTIONS = [
  "Why do I lose close-range fights?",
  "How can I rotate more safely?",
  "What should I practice this week?",
];

var CHAT_MESSAGES = [
  { id: "c1", sender: "ai", text: "You rotated early at 04:12 into an open field with no cover — that's what cost the fight at 11:40." },
  { id: "c2", sender: "user", text: "What should I do instead next time?" },
  { id: "c3", sender: "ai", text: "Hold treeline cover until the zone forces a move. I've added a rotation drill to your Practice Plan." },
];

var DAILY_CHALLENGE = { id: "dc1", title: "Win 2 close-range fights", xp: 150, progress: 1, total: 2, completed: false };

var WEEKLY_CHALLENGES = [
  { id: "w1", title: "Play 5 ranked matches", xp: 200, progress: 3, total: 5, completed: false },
  { id: "w2", title: "Land top 10 three times", xp: 180, progress: 2, total: 3, completed: false },
  { id: "w3", title: "Complete 4 practice drills", xp: 220, progress: 4, total: 4, completed: true },
  { id: "w4", title: "Ask AI Coach 3 questions", xp: 100, progress: 3, total: 3, completed: true },
];

var DRILLS = [
  { id: "d1", title: "Treeline-to-treeline rotation drill", skillTag: "Rotation", durationMin: 12, difficulty: "Medium", completed: false },
  { id: "d2", title: "Close-range spray control — 50 kills", skillTag: "Aim", durationMin: 15, difficulty: "Hard", completed: false },
  { id: "d3", title: "Zone-edge positioning replay review", skillTag: "Positioning", durationMin: 10, difficulty: "Easy", completed: true },
];

var SKILL_GROWTH = [
  { skill: "Rotation", before: 38, after: 47 },
  { skill: "Aim", before: 70, after: 78 },
  { skill: "Positioning", before: 46, after: 54 },
  { skill: "Decision", before: 51, after: 58 },
];

var SEASON_STATS = [
  { label: "Matches", value: 214 },
  { label: "Wins", value: 39 },
  { label: "Kills", value: 512 },
  { label: "KDA", value: "3.6" },
  { label: "Avg. Damage", value: 486 },
  { label: "Hours Played", value: 96 },
];

var ACHIEVEMENTS = [
  { id: "a1", title: "First Chicken Dinner", icon: "🏆", date: "Mar 12", unlocked: true },
  { id: "a2", title: "7-Day Streak", icon: "🔥", date: "Apr 2", unlocked: true },
  { id: "a3", title: "Diamond Tier", icon: "💎", date: "Jun 18", unlocked: true },
  { id: "a4", title: "500 Kills", icon: "🎯", date: "Jul 1", unlocked: true },
  { id: "a5", title: "Crown Tier", icon: "👑", date: "Locked", unlocked: false },
  { id: "a6", title: "30-Day Streak", icon: "⚡", date: "Locked", unlocked: false },
];

function getMatchById(id) {
  return MATCH_HISTORY.find((m) => m.id === id) || MATCH_HISTORY[0];
}

// Auto-run local storage sync if GSStorage is already loaded
if (typeof GSStorage !== 'undefined') {
  GSStorage.init();
}
