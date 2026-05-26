/**
 * Stabilize fingertip position; sticky gesture mode (draw stays locked).
 */

import { GestureMode } from "./gestures.js";

export class PointSmoother {
  constructor(alpha = 0.45) {
    this.alpha = alpha;
    this.x = null;
    this.y = null;
  }

  update(x, y) {
    if (this.x === null) {
      this.x = x;
      this.y = y;
      return { x, y };
    }
    this.x = this.alpha * x + (1 - this.alpha) * this.x;
    this.y = this.alpha * y + (1 - this.alpha) * this.y;
    return { x: this.x, y: this.y };
  }

  reset() {
    this.x = null;
    this.y = null;
  }
}

/**
 * Draw mode sticks until open palm or fist is held clearly.
 */
export class StickyGestureController {
  constructor() {
    this.mode = GestureMode.IDLE;
    this.eraseStreak = 0;
    this.pauseStreak = 0;
    this.drawStreak = 0;
  }

  update(raw) {
    if (raw === GestureMode.DRAW) {
      this.drawStreak++;
      this.eraseStreak = 0;
      this.pauseStreak = 0;
    } else if (raw === GestureMode.ERASE) {
      this.eraseStreak++;
      this.drawStreak = 0;
      this.pauseStreak = 0;
    } else if (raw === GestureMode.PAUSE) {
      this.pauseStreak++;
      this.drawStreak = 0;
      this.eraseStreak = 0;
    } else {
      this.drawStreak = 0;
      this.eraseStreak = 0;
      this.pauseStreak = 0;
    }

    if (this.mode === GestureMode.DRAW) {
      if (this.eraseStreak >= 5) {
        this.mode = GestureMode.ERASE;
      } else if (this.pauseStreak >= 4) {
        this.mode = GestureMode.PAUSE;
      }
      return this.mode;
    }

    if (this.drawStreak >= 1) {
      this.mode = GestureMode.DRAW;
    } else if (this.eraseStreak >= 4) {
      this.mode = GestureMode.ERASE;
    } else if (this.pauseStreak >= 3) {
      this.mode = GestureMode.PAUSE;
    }

    return this.mode;
  }

  reset() {
    this.mode = GestureMode.IDLE;
    this.eraseStreak = 0;
    this.pauseStreak = 0;
    this.drawStreak = 0;
  }
}
