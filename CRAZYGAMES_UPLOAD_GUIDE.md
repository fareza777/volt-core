# CrazyGames Submission Guide — VOLT CORE

Everything required to upload **VOLT CORE** to the CrazyGames Developer Portal is prepared and verified in this repository.

## 1. Ready-to-Upload Files

- **Game Build ZIP**: `volt-core-crazygames.zip` (packaged directly from `dist/` — root contains `index.html` with relative `./` asset paths).
- **Mandatory Cover Images (`crazygames-assets/`)**:
  - **Landscape (16:9)**: `crazygames-assets/cover-landscape-1920x1080.png` (`1920 × 1080`)
  - **Portrait (2:3)**: `crazygames-assets/cover-portrait-800x1200.png` (`800 × 1200`)
  - **Square (1:1)**: `crazygames-assets/cover-square-800x800.png` (`800 × 800`)
  - **High-Res Icon (1:1)**: `crazygames-assets/icon-512x512.png` (`512 × 512`)

## 2. Portal Settings to Enable

- **Progress Save (Cloud Data)**: **ON** (the game uses `CrazyGames.SDK.data` to sync Shards, Armory upgrades, Suits, Badges, High Scores, and Settings).
- **Orientation**: Supports Desktop Landscape + Mobile Landscape & Portrait touch controls.
- **Fullscreen Button**: No custom fullscreen button inside the game (managed natively by CrazyGames).
- **Audio Mute**: Automatically respects `CrazyGames.SDK.game.settings.muteAudio` and mutes during ads.

## 3. Ready-to-Paste CrazyGames Store Listing

**Game Title:**
`VOLT CORE`

**Short Tagline:**
`High-voltage 3D cyberpunk bullet-hell dungeon shooter — descend 9 neon sectors and crush the rogue AI Overmind.`

**Description:**
> Descend nine subterranean cyberpunk sectors in **VOLT CORE**, a fast-paced 3D anime-inspired top-down bullet-hell roguelite shooter. Weave through radiant plasma patterns, phase-roll straight through enemy fire, unleash chaining **Arc Pulse** lightning, scorch rooms with **Thermite Flares**, and wipe the screen clean with **Overdrive**.
>
> Every run generates fresh industrial sectors filled with interactive environmental hazards—electrify flooded floors, dodge live commuter trains, shatter cryo pods to freeze hostiles, and blow volatile server racks. Between runs, spend **Core Shards** in the **Tactical Armory** to permanently upgrade your weapons, armor, and cooldowns, and unlock 3 distinct **Tactical Suits** (**Striker MK-IV**, **Vanguard Aegis**, and **Phantom Volt**).
>
> **Features:**
> - **2 Playable Modes**: 9-Sector **Core Descent** & high-octane **Overdrive Blitz**
> - **3 Difficulty Tiers**: Standard, Veteran, and Chaos
> - **3 Unlockable Tactical Suits** & **6 Permanent Armory Upgrades**
> - **14 Cybernetic Implants** including Crit Optics, EMP Roll Coil, Cryo Capacitor, and Volt Surge
> - **Full Keyboard/Mouse, Gamepad & Mobile Touch Controls** with CrazyGames Cloud Saves

**Suggested Tags:**
`Shooter`, `Action`, `Bullet Hell`, `Roguelike`, `Cyberpunk`, `3D`, `Top-Down`, `Sci-Fi`, `Boss`, `Upgrade`

## 4. CrazyGames QA Checklist Status

- [x] CrazyGames HTML5 SDK v3 loaded (`https://sdk.crazygames.com/crazygames-sdk-v3.js`) and initialized via `await SDK.init()`
- [x] `loadingStart()` / `loadingStop()` tracked around asset boot
- [x] `gameplayStart()` / `gameplayStop()` called on start, pause, resume, implant screen, game over, and title return
- [x] `happytime()` triggered on boss kills, achievement unlocks, and B9 victory
- [x] `settings.muteAudio` listener synced to master audio gain
- [x] Midgame ads gated by 90s cooldown at natural transitions with audio muted & UI locked
- [x] Optional Rewarded ads (Second Chance Revive, 2× Shards, +150 Armory Shards) with error-safe fallback
- [x] No external links, no app store badges, no custom fullscreen button
- [x] Space / Arrow keys / Tab scroll prevention enabled
- [x] Relative `./` base path (`vite.config.ts`) verified for subpath hosting
