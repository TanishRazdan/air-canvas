# AGENT.md

## Project Name

Neon Air Canvas

---

# Project Overview

Neon Air Canvas is an AI-powered gesture-based drawing application that allows users to draw in the air using hand movements captured through a webcam. The system uses MediaPipe Hands and OpenCV to detect hand landmarks and convert finger gestures into drawing actions on a glowing neon canvas.

The project focuses on real-time computer vision, gesture recognition, and interactive human-computer interaction.

---

# Objective

Build a touchless virtual drawing system where users can:

* Draw using finger gestures
* Erase drawings with hand gestures
* Pause drawing without touching keyboard or mouse
* Customize brush colors and thickness
* Experience neon glow visual effects in real time

---

# Core Functionalities

## Hand Tracking

* Detect hand landmarks using MediaPipe Hands
* Track fingertip coordinates in real time

## Gesture Recognition

### Draw Gesture

Condition:

* Only index finger raised

Action:

* Start drawing on canvas

### Erase Gesture

Condition:

* Open palm

Action:

* Erase nearby drawing area

### Pause Gesture

Condition:

* Closed fist

Action:

* Stop drawing temporarily

---

# UI Features

## Neon Canvas

* Dark background
* Smooth glowing brush strokes
* Real-time rendering

## Color Picker

Available colors:

* Cyan
* Pink
* Purple
* Green
* Yellow
* White

## Brush Thickness Control

* Thin
* Medium
* Thick

---

# Tech Stack

| Technology          | Usage                     |
| ------------------- | ------------------------- |
| Python              | Main language             |
| OpenCV              | Webcam & image processing |
| MediaPipe Hands     | Hand tracking             |
| NumPy               | Numerical operations      |
| Tkinter / Streamlit | Optional UI               |

---

# Suggested Folder Structure

```bash
Neon-Air-Canvas/
│
├── app.py
├── requirements.txt
├── README.md
├── AGENT.md
│
├── utils/
│   ├── gestures.py
│   ├── drawing.py
│   ├── tracking.py
│   └── effects.py
│
├── assets/
│   └── icons/
│
└── screenshots/
```

---

# Agent Responsibilities

The AI agent should:

1. Detect hand landmarks from webcam frames
2. Identify user gestures accurately
3. Convert gestures into drawing actions
4. Render smooth neon strokes
5. Manage erase and pause states
6. Maintain stable frame processing
7. Optimize drawing responsiveness

---

# Gesture Logic

## Draw Mode

* Index finger up
* Other fingers folded

## Erase Mode

* All fingers open

## Pause Mode

* All fingers closed

---

# Neon Rendering Logic

Glow effect can be achieved using:

* Thick blurred line layer
* Sharp bright overlay line
* Alpha blending
* Gaussian blur

Pseudo process:

```python
cv2.line(glow_layer, p1, p2, color, thickness*3)
glow_layer = cv2.GaussianBlur(glow_layer, (15,15), 0)
cv2.line(main_canvas, p1, p2, color, thickness)
final = cv2.addWeighted(main_canvas, 1, glow_layer, 0.7, 0)
```

---

# Development Goals

## MVP Goals

* Stable hand tracking
* Accurate gesture switching
* Smooth drawing experience
* Functional erase mode
* Basic UI controls

## Future Goals

* Save drawings
* Undo/redo support
* Multiplayer drawing
* AI shape smoothing
* Voice gesture commands
* AR integration

---

# Requirements

```txt
opencv-python
mediapipe
numpy
```

---

# Project Type

Category:

* Computer Vision
* AI/ML Project
* Gesture Recognition System
* Human Computer Interaction

Difficulty:
Intermediate

---

# Expected Output

The application should allow users to draw glowing neon artwork in the air using only hand gestures captured from a webcam in real time.
