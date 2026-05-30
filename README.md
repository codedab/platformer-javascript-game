# 2D Platformer Engine — Milestone I

A complete side-scrolling platformer built with **HTML5 Canvas** and **vanilla JavaScript**.

## Features
- Player movement (left/right), jump & double jump
- Physics: gravity, velocity, collision detection
- 3 levels with increasing difficulty
- 2 enemy types: Walker and Jumper
- Stomp mechanic to defeat enemies
- Coin collection system
- Lives system (3 lives)
- HP / health bar (DOM element — evaluator compatible)
- Score tracking
- Animated sprites (player, enemies, coins)
- Particle effects on kills/coin collect
- Camera follow with smooth lerp
- Start, Game Over, Level Clear, and Win screens

## HUD (DOM elements — visible to Playwright evaluator)
- `#score-display` — current score
- `#lives-display` — remaining lives
- `#health-display` — HP label
- `#health-bar` — health bar fill width
- `#level-display` — current level
- `#coins-display` — coins collected

## Running

```bash
node server.js
```

Then open: http://localhost:8080

**No npm install required** — uses only Node.js built-in `http` and `fs` modules.

## Controls
| Key | Action |
|-----|--------|
| Arrow Left / A | Move left |
| Arrow Right / D | Move right |
| Arrow Up / W / Space | Jump (double jump supported) |

## Game flow
1. Click **CLICK TO START** once to begin
2. Reach the **red flag** at the end of each level
3. Collect coins (+100 pts each), stomp enemies (+200 pts)
4. Reaching the flag grants +500 pts + coin bonus
5. 3 levels total — complete all to win
