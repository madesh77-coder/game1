# SILO-CHUTE PYROMETER — Phase 1: Silo Introduction

An interactive 2D industrial side-scrolling training game built with **HTML5 Canvas**, **Vanilla JavaScript**, and **CSS3**. Navigate the silo facility, climb catwalk ladders, calibrate the three-filament Pyrometer Control Panel (`UNIT P-01`), ignite the kiln, and reach the exit airlock.

---

## Features

- **2D Industrial Silo Environment**: Pixel-crisp HTML5 Canvas rendering (`960×540`) with animated grain silos, overhead steam pipes, moving grain conveyor belt, flickering kiln furnace, sliding airlock doors, dust motes, and footstep dust puffs.
- **Pyrometer Control Panel (`UNIT P-01`)**: Interactive calibration modal with three kiln control signals (**Red** Ignition, **Yellow** Airflow & Pre-Heat, **Blue** Flame-Sense Reference).
- **Live Kiln Temperature & Timer HUD**: Real-time simulated kiln temperature (`24°C` ambient up to `850°C` operating temperature), phase timer, suit integrity bar, and dynamic objective tracker.
- **Synthesized Web Audio SFX**: Zero-asset Web Audio API sound effects with mute toggle (`M` key or HUD button), master volume slider, and `localStorage` persistence.
- **Settings & Graphics Quality**: In-game Settings modal (`SETTINGS`) with sound toggle, volume control, graphics quality selector (`High`, `Standard`, `Low`), and control reference.
- **Campaign Progression & Phase Select**: Reusable `ProgressionManager` tracking cleared phases (`0/20 CLEARED` HUD badge), best clear times, and a Phase Selection modal (`PHASES`) keeping Phase 2+ locked until implemented.
- **Responsive & Mobile-Ready**: Adaptive layout for desktop, tablet, and mobile viewports, complete with on-screen touch controls (`◀`, `▲`, `▼`, `▶`, `INTERACT [E]`) and scrollable modals.
- **Accessibility**: Semantic HTML landmarks, skip-to-viewport link, `:focus-visible` keyboard outlines, modal focus management, `aria-live` status updates, `aria-pressed` states, and `prefers-reduced-motion` support.

---

## Controls

| Action | Keyboard | Touch / Mouse |
| :--- | :--- | :--- |
| Move Left / Right | `A` / `D` or `◀` / `▶` | On-screen `◀` / `▶` |
| Climb / Descend Ladders | `W` / `S` or `▲` / `▼` | On-screen `▲` / `▼` |
| Interact with Panel | `E` | `INTERACT [E]` button |
| Energize Filaments | `1`, `2`, `3` (when panel open) | Click / tap filament cards |
| Toggle Sound | `M` | `SOUND: ON/OFF` button |
| Pause / Close Panel | `ESC` | `PAUSE [ESC]` / `ESC / CLOSE` |
| Instant Restart | `R` | `RESTART [R]` button |

---

## Project Structure

```text
game1/
├── index.html          # Semantic HTML5 shell, HUD, modals, and touch controls
├── style.css           # Industrial dark theme, responsive breakpoints, animations
├── README.md           # Project documentation
├── .gitignore          # Ignored OS/editor/log files
└── js/
    ├── storage.js      # Safe localStorage persistence wrapper
    ├── progression.js  # Campaign progression, phase unlock & completion manager
    ├── audio.js        # Web Audio API SoundManager with mute, volume & timer cleanup
    ├── player.js       # Player physics, AABB collision, ladder traversal, sprite rendering
    ├── phase1.js       # Phase 1 level geometry, kiln/door/particle simulation & rendering
    ├── ui.js           # Diff-cached HUD updates, objectives, modals, touch & focus handling
    ├── game.js         # Main Game loop, input binding, settings/pause/completion orchestration
    └── main.js         # DOMContentLoaded bootstrap
```

---

## Running Locally

No build step or dependencies are required. Serve the repository root with any static HTTP server (or open `index.html` directly in a modern browser):

```bash
# Using Python 3
python -m http.server 8080
```

Then open `http://localhost:8080` in your browser.
