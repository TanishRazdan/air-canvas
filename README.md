# Neon Air Canvas

Touchless neon drawing in the browser. Use your webcam and hand gestures to paint glowing artwork in the air — no mouse or keyboard required.

![Neon Air Canvas](https://img.shields.io/badge/MediaPipe-Hands-00f5ff?style=flat-square)
![MVP](https://img.shields.io/badge/status-MVP-39ff14?style=flat-square)

## Features (MVP)

- **Hand tracking** — MediaPipe Hands (21 landmarks) in real time
- **Draw** — Index finger up, others folded
- **Erase** — Open palm clears strokes near your hand
- **Pause** — Closed fist stops drawing until you change gesture
- **Neon glow** — Blurred halo + sharp core strokes
- **6 colors** — Cyan, pink, purple, green, yellow, white
- **3 brush sizes** — Thin, medium, thick
- **Save** — Export your artwork as PNG

## Quick start

Serve the site over **localhost** (required for webcam access):

```bash
# Python
python -m http.server 8080

# or Node
npx serve . -p 8080
```

Open [http://localhost:8080](http://localhost:8080), scroll to **Drawing Studio**, and click **Enable Camera**.

## Project structure

```
air-canvas/
├── index.html          # Landing page + drawing studio
├── css/styles.css      # Neon UI theme
├── js/
│   ├── app.js          # Main loop & UI wiring
│   ├── gestures.js     # Draw / erase / pause detection
│   ├── drawing.js      # Canvas & stroke logic
│   ├── effects.js      # Neon glow compositing
│   └── tracking.js     # MediaPipe Hands setup
├── AGENT.md            # Full product spec
└── README.md
```

## Gesture guide

| Gesture | Hand pose | Action |
|--------|-----------|--------|
| Draw | ☝ Index up only | Trace neon strokes |
| Erase | ✋ Open palm | Erase near fingertip |
| Pause | ✊ Closed fist | Stop drawing |

## Tech stack

| Layer | Technology |
|-------|------------|
| Hand tracking | [MediaPipe Hands](https://developers.google.com/mediapipe/solutions/vision/hand_landmarker) (CDN) |
| Rendering | HTML5 Canvas |
| UI | Vanilla HTML / CSS / ES modules |

## Optional Python desktop build

See `AGENT.md` for a Python + OpenCV + MediaPipe desktop variant (`requirements.txt`).

## License

MIT — use freely for learning and demos.
