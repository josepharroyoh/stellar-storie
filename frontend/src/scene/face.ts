// src/scene/face.ts — la cara de Cori, según lo que siente
export type Mood = "happy" | "curious" | "worried" | "wow" | "thoughtful";
const FACE: Record<Mood, { brow: number; mouth: "smile" | "o" | "small"; open: number }> = {
  happy: { brow: 0, mouth: "smile", open: 1 }, curious: { brow: 0.25, mouth: "small", open: 1.12 },
  worried: { brow: 0.9, mouth: "o", open: 1.12 }, wow: { brow: 0, mouth: "smile", open: 1.25 },
  thoughtful: { brow: 0.35, mouth: "small", open: 0.9 },
};

export function drawFace(c: CanvasRenderingContext2D, mood: Mood, look: [number, number], blink: number) {
  const f = FACE[mood]; c.clearRect(0, 0, 256, 256);
  const ink = "#43121c", gx = look[0] * 7, gy = -look[1] * 7;
  for (const s of [-1, 1]) {
    const x = 128 + s * 40 + look[0] * 10, y = 112 - look[1] * 8, h = Math.max(2.5, 25 * f.open * blink);
    c.fillStyle = ink; c.beginPath(); c.ellipse(x, y, 17, h, 0, 0, 7); c.fill();
    if (blink > 0.5) { c.fillStyle = "#fff"; c.beginPath(); c.arc(x + gx, y - 8 + gy, 6.5, 0, 7); c.arc(x + gx - 5, y + 7 + gy, 3, 0, 7); c.fill(); }
    c.strokeStyle = ink; c.lineWidth = 6; c.lineCap = "round";
    if (f.brow) { c.beginPath(); c.moveTo(x - s * 13, y - 40 - f.brow * 9); c.lineTo(x + s * 14, y - 40 + f.brow * 3); c.stroke(); }
    c.fillStyle = "rgba(240,80,60,.42)"; c.beginPath(); c.ellipse(x + s * 21, y + 36, 14, 9, 0, 0, 7); c.fill();
  }
  const mx = 128 + look[0] * 12, my = 154 - look[1] * 8; c.fillStyle = ink; c.strokeStyle = ink; c.lineWidth = 6;
  c.beginPath();
  if (f.mouth === "smile") { c.moveTo(mx - 21, my - 4); c.quadraticCurveTo(mx, my + 34, mx + 21, my - 4); c.closePath(); c.fill(); }
  else if (f.mouth === "o") { c.ellipse(mx, my + 6, 9, 12, 0, 0, 7); c.fill(); }
  else { c.moveTo(mx - 12, my + 3); c.quadraticCurveTo(mx, my + 13, mx + 12, my + 3); c.stroke(); }
}

