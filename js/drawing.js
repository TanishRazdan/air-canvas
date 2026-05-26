import { drawNeonSegment, compositeGlow, clearGlowLayer } from "./effects.js";

const THICKNESS_MAP = {
  thin: 3,
  medium: 6,
  thick: 12,
};

export class NeonCanvas {
  constructor(canvasEl, glowCanvas) {
    this.canvas = canvasEl;
    this.ctx = canvasEl.getContext("2d");
    this.glowCanvas = glowCanvas;
    this.glowCtx = glowCanvas.getContext("2d");
    this.color = "#00f5ff";
    this.thicknessKey = "medium";
    this.lastPoint = null;
    this.eraseRadius = 55;
  }

  resize(width, height) {
    this.canvas.width = width;
    this.canvas.height = height;
    this.glowCanvas.width = width;
    this.glowCanvas.height = height;
    this.ctx.lineCap = "round";
    this.ctx.lineJoin = "round";
  }

  setColor(hex) {
    this.color = hex;
  }

  setThickness(key) {
    if (THICKNESS_MAP[key]) {
      this.thicknessKey = key;
    }
  }

  getThickness() {
    return THICKNESS_MAP[this.thicknessKey] ?? THICKNESS_MAP.medium;
  }

  mapPoint(normX, normY) {
    return {
      x: normX * this.canvas.width,
      y: normY * this.canvas.height,
    };
  }

  strokeTo(x, y) {
    const t = this.getThickness();
    if (this.lastPoint) {
      drawNeonSegment(
        this.ctx,
        this.glowCtx,
        this.lastPoint.x,
        this.lastPoint.y,
        x,
        y,
        this.color,
        t
      );
      compositeGlow(this.ctx, this.glowCanvas, 0.55);
      clearGlowLayer(this.glowCtx, this.glowCanvas.width, this.glowCanvas.height);
    }
    this.lastPoint = { x, y };
  }

  moveTo(x, y) {
    this.lastPoint = { x, y };
  }

  lift() {
    this.lastPoint = null;
  }

  eraseAt(x, y) {
    const r = this.eraseRadius;
    this.ctx.save();
    this.ctx.globalCompositeOperation = "destination-out";
    this.ctx.beginPath();
    this.ctx.arc(x, y, r, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.restore();
  }

  clear() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    clearGlowLayer(this.glowCtx, this.glowCanvas.width, this.glowCanvas.height);
    this.lift();
  }

  toDataURL() {
    const merged = document.createElement("canvas");
    merged.width = this.canvas.width;
    merged.height = this.canvas.height;
    const mctx = merged.getContext("2d");
    mctx.fillStyle = "#05060f";
    mctx.fillRect(0, 0, merged.width, merged.height);
    mctx.drawImage(this.canvas, 0, 0);
    return merged.toDataURL("image/png");
  }
}
