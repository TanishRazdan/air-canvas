/**
 * Gesture recognition — strict palm/fist checks; index-up defaults to DRAW.
 */

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Per-finger state: up | down | mid
 * Uses wrist distance + vertical tip vs pip (hand facing camera).
 */
export function getFingerStates(landmarks) {
  return {
    thumb: fingerState(landmarks, 4, 3),
    index: fingerState(landmarks, 8, 6),
    middle: fingerState(landmarks, 12, 10),
    ring: fingerState(landmarks, 16, 14),
    pinky: fingerState(landmarks, 20, 18),
  };
}

function fingerState(landmarks, tipIdx, pipIdx) {
  const tip = landmarks[tipIdx];
  const pip = landmarks[pipIdx];
  const wrist = landmarks[0];
  const tipDist = dist(tip, wrist);
  const pipDist = dist(pip, wrist);
  const ratio = tipDist / pipDist;

  const verticalUp = tip.y < pip.y - 0.02;
  const verticalDown = tip.y > pip.y + 0.015;

  if (ratio > 1.14 || verticalUp) return "up";
  if (ratio < 0.9 || verticalDown) return "down";
  return "mid";
}

function isUp(state) {
  return state === "up";
}

function isDown(state) {
  return state === "down";
}

export const GestureMode = {
  IDLE: "idle",
  DRAW: "draw",
  ERASE: "erase",
  PAUSE: "pause",
};

/**
 * Raw pose each frame (no temporal smoothing).
 * Priority: open palm → fist → index point (draw).
 */
export function classifyGesture(landmarks) {
  if (!landmarks || landmarks.length < 21) {
    return null;
  }

  const f = getFingerStates(landmarks);

  const palmOpen =
    isUp(f.middle) && isUp(f.ring) && isUp(f.pinky);

  const fullFist =
    isDown(f.index) &&
    isDown(f.middle) &&
    isDown(f.ring) &&
    isDown(f.pinky);

  const indexPointing = isUp(f.index) || f.index === "mid";
  const othersNotOpen =
    [f.middle, f.ring, f.pinky].filter((s) => isUp(s)).length === 0;

  if (palmOpen) {
    return GestureMode.ERASE;
  }

  if (fullFist) {
    return GestureMode.PAUSE;
  }

  if (indexPointing && othersNotOpen) {
    return GestureMode.DRAW;
  }

  if (indexPointing) {
    return GestureMode.DRAW;
  }

  return null;
}

export function getModeLabel(mode) {
  const labels = {
    [GestureMode.IDLE]: "Waiting for hand…",
    [GestureMode.DRAW]: "Draw — index finger up",
    [GestureMode.ERASE]: "Erase — open palm",
    [GestureMode.PAUSE]: "Pause — fist",
  };
  return labels[mode] ?? "Unknown";
}

export function getFingerHint(landmarks) {
  const f = getFingerStates(landmarks);
  if (!landmarks) return "";

  if (isUp(f.middle) && isUp(f.ring) && isUp(f.pinky)) {
    return "Open palm detected — erase mode";
  }
  if (isDown(f.index) && isDown(f.middle) && isDown(f.ring) && isDown(f.pinky)) {
    return "Fist detected — pause mode";
  }
  if (!isUp(f.index) && f.index !== "mid") {
    return "Raise index finger to draw";
  }
  const needCurl = [];
  if (isUp(f.middle)) needCurl.push("middle");
  if (isUp(f.ring)) needCurl.push("ring");
  if (isUp(f.pinky)) needCurl.push("pinky");
  if (needCurl.length > 0) {
    return `Curl ${needCurl.join(", ")} tighter`;
  }
  return "Good — keep index up, others curled";
}

export function getIndexTip(landmarks) {
  return landmarks[8];
}

export function getPalmCenter(landmarks) {
  const ids = [0, 5, 9, 13, 17];
  let x = 0;
  let y = 0;
  for (const i of ids) {
    x += landmarks[i].x;
    y += landmarks[i].y;
  }
  return { x: x / ids.length, y: y / ids.length };
}
