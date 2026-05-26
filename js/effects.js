/**
 * Neon glow rendering — blurred halo + sharp core stroke.
 */

export function hexToRgb(hex) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return {
    r: (n >> 16) & 255,
    g: (n >> 8) & 255,
    b: n & 255,
  };
}

export function createGlowLayer(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

/**
 * Draw neon segment: glow on offscreen layer, sharp line on main ctx.
 */
export function drawNeonSegment(mainCtx, glowCtx, x1, y1, x2, y2, color, thickness) {
  const glowWidth = thickness * 3;

  glowCtx.strokeStyle = color;
  glowCtx.lineWidth = glowWidth;
  glowCtx.lineCap = "round";
  glowCtx.lineJoin = "round";
  glowCtx.beginPath();
  glowCtx.moveTo(x1, y1);
  glowCtx.lineTo(x2, y2);
  glowCtx.stroke();

  mainCtx.strokeStyle = color;
  mainCtx.lineWidth = thickness;
  mainCtx.lineCap = "round";
  mainCtx.lineJoin = "round";
  mainCtx.shadowColor = color;
  mainCtx.shadowBlur = thickness * 2;
  mainCtx.beginPath();
  mainCtx.moveTo(x1, y1);
  mainCtx.lineTo(x2, y2);
  mainCtx.stroke();
  mainCtx.shadowBlur = 0;
}

/**
 * Composite glow layer onto main with blur (canvas filter approximates Gaussian).
 */
export function compositeGlow(mainCtx, glowCanvas, alpha = 0.65) {
  const temp = document.createElement("canvas");
  temp.width = glowCanvas.width;
  temp.height = glowCanvas.height;
  const tctx = temp.getContext("2d");
  tctx.filter = "blur(12px)";
  tctx.drawImage(glowCanvas, 0, 0);
  tctx.filter = "none";

  mainCtx.save();
  mainCtx.globalAlpha = alpha;
  mainCtx.globalCompositeOperation = "lighter";
  mainCtx.drawImage(temp, 0, 0);
  mainCtx.restore();
}

export function clearGlowLayer(glowCtx, width, height) {
  glowCtx.clearRect(0, 0, width, height);
}
