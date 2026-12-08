# VOLT CORE

**VOLT CORE** is a high-voltage 90s anime cyberpunk 3D top-down bullet-hell dungeon shooter built with Three.js (WebGL2), TypeScript, and Vite — engineered and packaged ready for **CrazyGames** (SDK v3).

> Originally evolved and significantly expanded from the MIT-licensed [hollowcore](https://github.com/kevintngo/hollowcore) engine.

## What's New & Upgraded in VOLT CORE

- **CrazyGames SDK v3 Full Integration**: `init()`, `loadingStart`/`loadingStop`, `gameplayStart`/`gameplayStop`, `happytime()`, `settings.muteAudio` sync, Cloud Saves (`SDK.data`), policy-compliant Midgame Ads, and optional Rewarded Ads (Second Chance Revive, 2× Core Shards, +150 Armory Supply).
- **3 Playable Tactical Suits** (with live 3D cel-shaded vertex-color suit recoloring & distinct perks):
  - **STRIKER MK-IV** (Balanced Assault — +12% Fire Rate, 20% Faster Roll)
  - **VANGUARD AEGIS** (Heavy Breacher — +25 Max HP, +40 Start Armor, +12% Gun Damage)
  - **PHANTOM VOLT** (High-Voltage Tech — +14% Speed, -25% Skill Cooldown, 35% Starting Overdrive)
- **2 Game Modes & 3 Difficulty Tiers**: **Core Descent** (9-floor roguelite) & **Overdrive Blitz** (all 4 weapons unlocked, accelerated Overdrive & score multiplier), across `Standard`, `Veteran`, and `Chaos`.
- **Permanent Tactical Armory & Progression**: Earn Core Shards every run to permanently upgrade 6 suit systems (Hull Plating, Ballistic Core, Aegis Capacitor, Volt Bank, Magnetic Harvest, Score Overclock) up to MK 5.
- **14 Cybernetic Implants** (including 4 new builds: Optic Crit Lock, Volt Surge Cell, EMP Roll Coil, Cryo Capacitor), **Floating Damage / CRIT Popups**, **Run Rank Grades (`S`/`A`/`B`/`C`)**, **Daily Supply Drop**, and **10 Operative Badges**.
- **Clean Sci-Fi Ambience Audio**: Procedural Web Audio subterranean soundscape (zero instrumental music tracks), 132 punchy sci-fi SFX, and tactical radio callouts — cutting bundle weight by ~17.7 MB for faster CrazyGames loading.
- **CrazyGames Promotional Assets Included**: Ready-to-upload `1920x1080` landscape cover, `800x1200` portrait cover, `800x800` square cover, and `512x512` icon in [`crazygames-assets/`](./crazygames-assets/).

## Controls

- **Keyboard & Mouse**: `WASD` or Arrow keys move · Mouse aims · Left click fires · `Shift` / `Space` / Right click rolls · `Q` Arc Pulse · `E` / Middle click Thermite Flare · `F` Overdrive · `R` reload · `1–4` or scroll wheel swap guns · `P` pause.
- **Touch**: Left virtual stick moves · Right virtual stick aims & fires · Dedicated Roll, Arc, Flare, and Overdrive buttons.
- **Gamepad**: Twin-stick move/aim · `RT` fire · `A`/`LT` roll · `LB` Arc · `RB` Flare · `B` Overdrive · `X` reload · `Y` swap · `Start` pause.

## Development & Build

```bash
npm install
npm run dev
npm run build
```

See [`CRAZYGAMES_UPLOAD_GUIDE.md`](./CRAZYGAMES_UPLOAD_GUIDE.md) for CrazyGames Developer Portal submission details and ready-to-paste store copy.

## License

MIT — see [`LICENSE`](./LICENSE) and [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md).
