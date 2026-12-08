# VOLT CORE

**VOLT CORE** is an ultra-fast, high-voltage cyberpunk 3D top-down bullet-hell action roguelite built with Three.js (WebGL2), TypeScript, and Vite — engineered for instant-play performance (< 6 MB total package) and **CrazyGames SDK v3**.

## Key Features

- **Instant Click-to-Play (< 1s Load)**: Ultra-lightweight WebGL2 bundle with zero external MP3 downloads (100% procedural Web Audio arcade synthesizer + atmospheric reactor ambience).
- **Combat Overclock Level-Up System**: Collect magnetic **Volt Orbs** dropped by defeated hostiles to level up mid-combat and pick game-changing mods (**Orbit Turret Drones**, **Ricochet Coil**, **Twin Barrel**, **Volt Nova Pulse**, **Plasma Seekers**, **Turbo Overclock**).
- **Perfect Dodge — VOLT COUNTER**: Phase-roll through incoming enemy fire to trigger cinematic slow-motion, refund 45% ARC cooldown, charge Overdrive, and unleash an automatic counter-lightning strike.
- **Risk-Reward Extraction**: Clear sectors to bring the lift online — press **`X`** to **Extract Safe** and bank your Core Shards, or **Descend Deeper** to multiply your Shard payout up to `3.4×`.
- **3 Playable Tactical Suits & Permanent Armory**: Equip **Striker MK-IV**, **Vanguard Aegis**, or **Phantom Volt** (with live 3D shader palette & matching animated VEX Cyber-Visor HUD portrait) and upgrade 6 permanent Armory stats up to MK 5.
- **2 Modes × 3 Difficulties**: **Core Descent** & **Overdrive Blitz** across Standard, Veteran, and Chaos.
- **CrazyGames SDK v3 Ready**: Full lifecycle (`init`, `loadingStart`/`Stop`, `gameplayStart`/`Stop`, `happytime`, `muteAudio` sync, Cloud Saves `SDK.data`, Midgame & optional Rewarded Ads).

## Development & Build

```bash
npm install
npm run dev
npm run build
```

See [`CRAZYGAMES_UPLOAD_GUIDE.md`](./CRAZYGAMES_UPLOAD_GUIDE.md) for CrazyGames submission checklist and store listing copy.
