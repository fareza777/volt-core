# CrazyGames Submission Guide — VOLT CORE

Everything required to upload **VOLT CORE** to the CrazyGames Developer Portal is prepared, verified, and optimized for both Desktop and Mobile Homepage eligibility.

## 1. Ready-to-Upload Files

- **Game Build ZIP**: `volt-core-crazygames.zip` — **2.72 MB** (**269 files**, **5.31 MB uncompressed** — well under CrazyGames' 20 MB Mobile Homepage & 250 MB / 1,500 files QA limits!).
- **Mandatory Cover Images (`crazygames-assets/`)**:
  - **Landscape (16:9)**: `crazygames-assets/cover-landscape-1920x1080.png` (`1920 × 1080`)
  - **Portrait (2:3)**: `crazygames-assets/cover-portrait-800x1200.png` (`800 × 1200`)
  - **Square (1:1)**: `crazygames-assets/cover-square-800x800.png` (`800 × 800`)
  - **High-Res Icon (1:1)**: `crazygames-assets/icon-512x512.png` (`512 × 512`)

## 2. Portal Settings to Enable

- **Progress Save (Cloud Data)**: **ON** (`CrazyGames.SDK.data` syncs Core Shards, Armory upgrades, Suits, Badges, High Scores, and Settings).
- **Mobile & Desktop**: Full Keyboard/Mouse, Gamepad, and responsive Landscape/Portrait Touch controls.
- **Fullscreen Button**: No custom fullscreen button (managed natively by CrazyGames).
- **Audio Mute**: Automatically syncs with `CrazyGames.SDK.game.settings.muteAudio` and mutes cleanly during ads.

## 3. Ready-to-Paste CrazyGames Store Listing

**Game Title:**
`VOLT CORE`

**Short Tagline:**
`High-voltage 3D cyberpunk bullet-hell roguelite — deploy orbiting turret drones, trigger Volt Counter slow-mo, and extract or descend deeper!`

**Description:**
> Drop into nine neon subterranean sectors in **VOLT CORE**, an ultra-fast 3D cyberpunk top-down bullet-hell roguelite shooter. Weave through plasma patterns, phase-roll straight through enemy bullets to trigger **Volt Counter** slow-motion lightning, collect magnetic **Volt Orbs** to level up mid-combat, and stack game-changing **Overclock Mods** like **Autonomous Orbiting Turret Drones**, **Wall-Bouncing Ricochet Rounds**, **Twin Barrels**, **Volt Nova Pulses**, and **Plasma Seekers**.
>
> Clear each sector's lockdown to bring the elevator online—then make the call: press **`X`** to **Extract Safe** and bank your Core Shards immediately, or **Descend Deeper** to multiply your Shard rewards up to `3.4×` against colossal **Overmind** mech guardians!
>
> **Features:**
> - **Instant Click-to-Play (< 3 MB Bundle)** with crisp 3D cel-shaded graphics & zero-latency arcade audio
> - **Real-Time Combat Level-Up**: Deploy up to 3 orbiting turret drones, ricochet rounds, plasma seekers & electric novas
> - **VOLT COUNTER Perfect Dodge**: Roll through enemy bullets for slow-mo, instant cooldown refund & automatic counter-lightning
> - **Risk-Reward Extraction**: Extract safely at any online lift or push deeper for up to `3.4×` Shard multipliers
> - **3 Unlockable Tactical Suits & 6 Permanent Armory Upgrades** synced via CrazyGames Cloud Saves
> - **2 Playable Modes** (**Core Descent** & **Overdrive Blitz**) × **3 Difficulties**

**Suggested Tags:**
`Shooter`, `Action`, `Bullet Hell`, `Roguelike`, `Cyberpunk`, `3D`, `Top-Down`, `Sci-Fi`, `Boss`, `Upgrade`

## 4. CrazyGames QA Checklist Status

- [x] **100% Original Visual & Audio Identity**: Custom 3D armored VEX hero & Overmind boss rigs, original cyberpunk sector textures, decals, FX sprites, animated VEX visor HUD portrait, and procedural Web Audio SFX/ambience
- [x] **Ultra-Fast Load**: `2.72 MB` ZIP / `269 files` (eligible for CrazyGames Mobile Homepage `< 20 MB` threshold!)
- [x] CrazyGames HTML5 SDK v3 initialized (`await SDK.init()`) before `loadingStart()`/`loadingStop()`
- [x] `gameplayStart()` / `gameplayStop()` tracked on play, pause, level-up mod picker, implant screen, extraction/game over, and title return
- [x] `happytime()` triggered on boss kills, achievement unlocks, safe extraction, and B9 victory
- [x] `settings.muteAudio` synced to master audio gain; audio muted & UI locked during Midgame/Rewarded ads
- [x] Zero console/JS/WebGL errors, zero external links, zero custom fullscreen button, full scroll prevention (`Space`, Arrows, `Tab`)
