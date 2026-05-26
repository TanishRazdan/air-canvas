import {
  classifyGesture,
  getModeLabel,
  getIndexTip,
  getPalmCenter,
  getFingerStates,
  getFingerHint,
  GestureMode,
} from "./gestures.js";
import { NeonCanvas } from "./drawing.js";
import { createHands, createCamera, drawHandOverlay } from "./tracking.js";
import { PointSmoother, StickyGestureController } from "./smoothing.js";

const video = document.getElementById("webcam");
const overlay = document.getElementById("overlay");
const drawCanvas = document.getElementById("draw-canvas");
const overlayCtx = overlay.getContext("2d");
const placeholder = document.getElementById("camera-placeholder");
const modeBadge = document.getElementById("mode-badge");
const modeText = document.getElementById("mode-text");
const fpsCounter = document.getElementById("fps-counter");
const gestureHud = document.getElementById("gesture-hud");

const glowCanvas = document.createElement("canvas");
const neon = new NeonCanvas(drawCanvas, glowCanvas);
const tipSmoother = new PointSmoother(0.5);
const gestureSticky = new StickyGestureController();

const MIN_STROKE_PX = 2;

let currentMode = GestureMode.IDLE;
let camera = null;
let hands = null;
let frameCount = 0;
let lastFpsTime = performance.now();
let lostHandFrames = 0;

function resizeCanvases() {
  const frame = drawCanvas.parentElement;
  const w = frame.clientWidth;
  const h = frame.clientHeight;
  overlay.width = w;
  overlay.height = h;
  neon.resize(w, h);
}

function setMode(mode) {
  if (mode === currentMode) return;
  currentMode = mode;
  modeBadge.dataset.mode = mode;
  modeText.textContent = getModeLabel(mode);
  gestureHud.textContent = getModeLabel(mode);
  if (mode !== GestureMode.DRAW) {
    neon.lift();
    tipSmoother.reset();
  }
}

function landmarkToCanvas(lm) {
  return neon.mapPoint(lm.x, lm.y);
}

function drawAt(x, y) {
  if (neon.lastPoint) {
    const dx = x - neon.lastPoint.x;
    const dy = y - neon.lastPoint.y;
    if (Math.hypot(dx, dy) < MIN_STROKE_PX) return;
    neon.strokeTo(x, y);
  } else {
    neon.moveTo(x, y);
  }
}

function onResults(results) {
  const w = overlay.width;
  const h = overlay.height;

  overlayCtx.clearRect(0, 0, w, h);

  frameCount++;
  const now = performance.now();
  if (now - lastFpsTime >= 1000) {
    fpsCounter.textContent = `${frameCount} FPS`;
    frameCount = 0;
    lastFpsTime = now;
  }

  if (!results.multiHandLandmarks?.length) {
    lostHandFrames++;
    if (lostHandFrames > 8) {
      setMode(GestureMode.IDLE);
      gestureSticky.reset();
      tipSmoother.reset();
      neon.lift();
    }
    return;
  }

  lostHandFrames = 0;

  const landmarks = results.multiHandLandmarks[0];
  const fingerStates = getFingerStates(landmarks);
  const rawMode = classifyGesture(landmarks);
  const mode = gestureSticky.update(rawMode);
  setMode(mode);

  drawHandOverlay(overlayCtx, landmarks, w, h, mode, fingerStates);

  const hint = getFingerHint(landmarks);
  if (hint && mode !== GestureMode.DRAW) {
    gestureHud.textContent = hint;
  }

  const source =
    mode === GestureMode.ERASE ? getPalmCenter(landmarks) : getIndexTip(landmarks);
  const raw = landmarkToCanvas(source);
  const { x, y } = tipSmoother.update(raw.x, raw.y);

  if (mode === GestureMode.DRAW) {
    drawAt(x, y);
  } else if (mode === GestureMode.ERASE) {
    neon.eraseAt(x, y);
    neon.lift();
    tipSmoother.reset();
  } else {
    neon.lift();
    tipSmoother.reset();
  }
}

async function startCamera() {
  resizeCanvases();
  hands = createHands(onResults);
  camera = createCamera(video, hands);
  await camera.start();
  placeholder.classList.add("is-hidden");
}

function setupControls() {
  document.querySelectorAll(".color-swatch").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".color-swatch").forEach((b) => {
        b.classList.remove("is-active");
        b.setAttribute("aria-checked", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-checked", "true");
      neon.setColor(btn.dataset.color);
    });
  });

  document.querySelectorAll(".thickness-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".thickness-btn").forEach((b) => {
        b.classList.remove("is-active");
        b.setAttribute("aria-checked", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-checked", "true");
      neon.setThickness(btn.dataset.thickness);
    });
  });

  document.getElementById("clear-canvas-btn").addEventListener("click", () => {
    neon.clear();
  });

  document.getElementById("save-canvas-btn").addEventListener("click", () => {
    const link = document.createElement("a");
    link.download = `neon-air-canvas-${Date.now()}.png`;
    link.href = neon.toDataURL();
    link.click();
  });

  document.getElementById("enable-camera-btn").addEventListener("click", startCamera);

  const modal = document.getElementById("gesture-modal");
  document.getElementById("demo-gestures-btn").addEventListener("click", () => modal.showModal());
  document.getElementById("close-modal").addEventListener("click", () => modal.close());

  document.getElementById("start-btn")?.addEventListener("click", (e) => {
    e.preventDefault();
    document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" });
    if (placeholder && !placeholder.classList.contains("is-hidden")) return;
    if (!camera) {
      setTimeout(() => {
        if (!camera) startCamera().catch(showCameraError);
      }, 600);
    }
  });
}

function showCameraError(err) {
  console.error(err);
  modeText.textContent = "Camera access denied or unavailable";
  placeholder.classList.remove("is-hidden");
}

window.addEventListener("resize", resizeCanvases);
setupControls();
resizeCanvases();
