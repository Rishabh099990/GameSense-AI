# GameSense AI — AI-Powered Coaching Companion for BGMI Players

**GameSense AI** is a client-side B.Tech Computer Science & Engineering (CSE) academic project designed to help BGMI (Battlegrounds Mobile India) players improve their gameplay through offline AI-driven match analysis, coaching guidance, progress tracking, and personalized practice drills.

The project is built entirely on a lightweight, serverless frontend stack utilizing:
- **HTML5 & CSS3**: Standard markup and modern styling tokens (dark mode, glassmorphism, responsive grids).
- **Vanilla ES6+ JavaScript**: Native state management, event listeners, and interactive UI logic.
- **Local Storage API**: Persistent client-side database synchronization (no external server required).
- **SVG Charts**: Custom inline SVGs for KDA trends, aim accuracy line graphs, and activity grids (Git-style heatmap contribution calendar).
- **Progressive Web App (PWA)**: Desktop/mobile browser install capabilities and service worker caching for complete offline operation.

---

## Key Features

1. **Direct Launch (Splash to Dashboard)**: Launches immediately into the splash interface, proceeding directly to the main player dashboard.
2. **Local Storage Database Layer (`js/storage.js`)**: Seeded with default player statistics, match history, and active challenges on first run. All edits and match uploads update local storage dynamically.
3. **AI Match Analysis & Screenshot Scan**: Simulated OCR scanning loader processes match screenshots (or manual stat inputs) to award XP and run fallbacks or active Gemini/OpenAI API requests.
4. **Interactive Practice Drills**: Countdown timer modals with start, pause, and fast-forward controls that award XP and log consistency metrics.
5. **Dynamic Progress & Charts**: Custom SVG chart engines that display aim accuracy trends, win rates, and daily activity heatmaps.
6. **Local Settings Configuration**: Options for Dark/Light/Auto system themes, interface languages, notifications toggles, custom developer API keys (Gemini & OpenAI), data export (.json format), and full local database resets.

---

## File Structure

```text
GameSense-AI/
├── index.html          Splash / Launch Screen
├── dashboard.html      Main Dashboard (level, XP progress, daily challenges)
├── analysis.html       OCR screenshot upload and manual match statistics forms
├── match-detail.html   Dynamic match analysis detail card (reads ?id=<matchId>)
├── coach.html          AI Coach Chat simulator with persistent messages
├── practice.html       Target practice drills list and overlay timer countdown
├── challenges.html     Daily/Weekly challenges progress and claim buttons
├── history.html        Match history search, filter (map/mode), sort, and pagination
├── progress.html       Aim accuracy graphs, KD trend curves, and consistency heatmap
├── profile.html        Editable profile avatar, favorite weapons, and landing spots
├── settings.html       Theme preferences, developer keys, and JSON export/wipes
├── manifest.json       PWA manifest for standalone home-screen app installers
├── service-worker.js   Service Worker caching assets for offline execution
├── css/
│   ├── style.css       Core CSS custom properties and components layouts
│   ├── responsive.css  Media queries optimized for mobile and desktop screens
│   └── enhancements.css Visual animations, modal overlays, and toast stylings
└── js/
    ├── storage.js      Centralized Local Storage wrapper and default database seed
    ├── user.js         Player XP level metrics and stats recalculation logic
    ├── api.js          Gemini/OpenAI API connectors with offline simulators
    ├── notification.js Notification center dispatchers and bell indicator drawers
    ├── profile.js      Profile editing validation and photo base64 encoders
    ├── challenge.js    Daily/Weekly timer resets and challenge claim handlers
    ├── practice.js     Countdown modal timers and fast-forward completion triggers
    ├── analytics.js    SVG drawing controllers for trends and activity calendars
    ├── data.js         Seeded global arrays syncing existing code constraints
    ├── app.js          Main app utility library (icons, counts, modal frames)
    ├── navigation.js   Global navigation bars (top and bottom) templates
    └── enhance.js      Global interactive events, theme listeners, and accessibilities
```

---

## Running the Project

Since the project has no backend and does not require Node.js or npm, you can open and run it directly:

### 1. Direct Browser Load
Simply double-click `index.html` to open it inside any modern web browser.

### 2. Local HTTP Server (Recommended for PWA Features)
For best results (to allow service worker caching and manifest installations), serve the directory using a simple static web server:

```bash
# Using Python
python3 -m http.server 8000

# Using Node.js (npx serve)
npx serve .
```

Then navigate to `http://localhost:8000` or `http://localhost:3000` in your web browser.
