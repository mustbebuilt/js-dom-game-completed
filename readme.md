# JavaScript DOM Game (Completed)

A simple DOM-based animation and events game built with HTML, CSS, and vanilla JavaScript. Collect all the animated dots on the grid as quickly as possible.

This repository is the completed version of the [js-dom-game](https://github.com/mustbebuilt/js-dom-game) lab, following the step-by-step [Wiki tutorial](https://github.com/mustbebuilt/js-dom-game/wiki) including all stretch challenges.

## Features

### Core Tutorial
- **Dynamic DOM Manipulation**: Generates and removes `.dot` elements dynamically inside `.playGround`.
- **CSS `@keyframes` & Custom Properties**: Staggered pop-in bounce animations using standalone `scale` and per-dot `--transform-size`.
- **Accessible Motion**: Respects `prefers-reduced-motion: reduce` with a gentle fade-in instead of scaling or drifting.
- **Vibrant HSL Colours**: Randomises hue (`hsl(h 75% 55%)`) so every dot stays bright and clearly visible.
- **Respawning Dots & Web Animations API**: Roughly half the dots dodge the first click, jump to a new position with a new colour, and animate with `element.animate()`. Collected dots pop out and are removed via `animation.finished`.
- **Drift-Free Timer**: High-resolution timing with `requestAnimationFrame()` and `performance.now()`, styled with `font-variant-numeric: tabular-nums`.
- **Mobile & Touch Ready**: Unified `pointerdown` input and `touch-action: manipulation` for instant response across mouse, touch, and stylus.

### Stretch Challenges
- **Drifting Dots**: Composes standalone `translate` (`@keyframes drift`) alongside `scale` with randomised `--drift-x`, `--drift-y`, and `--drift-duration` per dot.
- **Best Time Leaderboard**: Persists fastest completion times per difficulty in `localStorage` and celebrates new records with a highlight animation.
- **Difficulty Selector**: Choose between **Easy** (8 dots), **Normal** (12 dots), and **Hard** (20 smaller dots).
- **Web Audio API Sound Effects**: Synthesises pop and higher-pitched respawn tones in pure JavaScript with no audio files required.

## Running Locally

Open `index.html` directly in a browser, or serve the folder with a local server (e.g. VS Code Live Server or `python3 -m http.server`).
