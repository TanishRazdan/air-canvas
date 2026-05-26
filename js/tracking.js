/**
 * MediaPipe Hands setup and per-frame landmark processing.
 */

const FINGER_LABELS = ["index", "middle", "ring", "pinky"];
const FINGER_TIP_IDX = { index: 8, middle: 12, ring: 16, pinky: 20 };

export function createHands(onResults) {
  const hands = new Hands({
    locateFile: (file) =>
      `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
  });

  hands.setOptions({
    maxNumHands: 1,
    modelComplexity: 0,
    minDetectionConfidence: 0.5,
    minTrackingConfidence: 0.5,
  });

  hands.onResults(onResults);
  return hands;
}

export function createCamera(videoEl, hands, width = 640, height = 480) {
  return new Camera(videoEl, {
    onFrame: async () => {
      await hands.send({ image: videoEl });
    },
    width,
    height,
  });
}

function stateColor(state) {
  if (state === "up") return "#39ff14";
  if (state === "down") return "#ff2d95";
  return "#ffe600";
}

export function drawHandOverlay(ctx, landmarks, width, height, mode, fingerStates) {
  if (!landmarks) return;

  const modeColors = {
    draw: "#00f5ff",
    erase: "#ff2d95",
    pause: "#b84dff",
    idle: "#7a82a8",
  };
  const color = modeColors[mode] ?? modeColors.idle;

  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.shadowColor = color;
  ctx.shadowBlur = 8;

  const connections = [
    [0, 1], [1, 2], [2, 3], [3, 4],
    [0, 5], [5, 6], [6, 7], [7, 8],
    [5, 9], [9, 10], [10, 11], [11, 12],
    [9, 13], [13, 14], [14, 15], [15, 16],
    [13, 17], [17, 18], [18, 19], [19, 20],
    [0, 17],
  ];

  for (const [a, b] of connections) {
    const p1 = landmarks[a];
    const p2 = landmarks[b];
    ctx.beginPath();
    ctx.moveTo(p1.x * width, p1.y * height);
    ctx.lineTo(p2.x * width, p2.y * height);
    ctx.stroke();
  }

  if (fingerStates) {
    ctx.font = "bold 11px Rajdhani, sans-serif";
    ctx.textAlign = "center";
    for (const name of FINGER_LABELS) {
      const state = fingerStates[name];
      const idx = FINGER_TIP_IDX[name];
      const lm = landmarks[idx];
      const x = lm.x * width;
      const y = lm.y * height - 18;
      ctx.fillStyle = stateColor(state);
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#05060f";
      ctx.fillText(state === "up" ? "↑" : state === "down" ? "↓" : "~", x, y + 4);
    }
  }

  const tip = landmarks[8];
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(tip.x * width, tip.y * height, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
}
