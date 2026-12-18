/**
 * Shared UI components for `projects/sif-j-integral`:
 * - Mottled cobalt-to-wine engineering backdrop + 64px grid
 * - Cards, hollow 3D window frames, arrows
 * - Top-right semantic Legend Chip, Illustrative/Real badge, Roadmap bar
 * - 7-Act bottom progress bar (`00 Hook` .. `06 Validation & FAD`)
 * - Shared API 579 Option 3 FAD chart with axis ticks & extended load-ratio ray
 */

import { TAU, clamp, createRng, lerp, noise2D, Easing } from "/core/runtime/motion.js";
import { ACTS, COLORS, FONTS, SPACE } from "./theme.js";
import { M, drawMathExpr } from "./math_canvas.js";

export function buildBackdrop(W, H) {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  const rng = createRng(582);
  const img = g.createImageData(W, H);
  for (let y = 0, i = 0; y < H; y++) {
    for (let x = 0; x < W; x++, i += 4) {
      const u = x / W;
      const v = y / H;
      const f =
        noise2D(x / 267, y / 231, 22) +
        0.58 * noise2D(x / 94, y / 75, 86) +
        0.32 * noise2D(x / 37, y / 34, 15) +
        0.16 * noise2D(x / 9, y / 9, 51);
      const ink = 0.98 + 0.36 * f;
      const blue = Math.exp(-6.5 * (u - 0.16) ** 2 - 4.2 * (v - 0.28) ** 2) * ink;
      const wine = Math.exp(-12.0 * (u - 0.9) ** 2 - 4.8 * (v - 0.22) ** 2) * ink;
      const grain = (rng() - 0.5) * 7 + f * 3.5;
      img.data[i] = clamp(8 + wine * 112 + grain, 0, 255);
      img.data[i + 1] = clamp(15 + blue * 44 + grain, 0, 255);
      img.data[i + 2] = clamp(40 + blue * 118 + wine * 28 + grain, 0, 255);
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);

  g.strokeStyle = "rgba(128, 238, 255, 0.055)";
  g.lineWidth = 1;
  for (let gx = 0; gx <= W; gx += 64) {
    g.beginPath();
    g.moveTo(gx + 0.5, 0);
    g.lineTo(gx + 0.5, H);
    g.stroke();
  }
  for (let gy = 0; gy <= H; gy += 64) {
    g.beginPath();
    g.moveTo(0, gy + 0.5);
    g.lineTo(W, gy + 0.5);
    g.stroke();
  }
  return c;
}

export function drawCard(ctx, x, y, w, h, { alpha = 1, border = COLORS.cardBorder, bg = COLORS.cardBg, radius = SPACE.cardRadius, lineWidth = 2 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  if (bg) {
    ctx.fillStyle = bg;
    ctx.fill();
  }
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawActHeader(stage, kicker, title, alpha = 1) {
  if (alpha <= 0.01) return;
  stage.drawText(kicker, stage.safe.left, stage.safe.top + SPACE.kickerOffsetY, {
    size: 20,
    weight: 800,
    color: COLORS.yellow,
    baseline: "top",
    alpha,
    family: FONTS.sans,
  });
  if (title) {
    stage.drawText(title, stage.safe.left, stage.safe.top + SPACE.titleOffsetY, {
      size: 36,
      weight: 800,
      color: COLORS.white,
      baseline: "top",
      alpha,
      family: FONTS.sans,
      role: "heading",
    });
  }
}

export function drawLegendChip(stage, label, dotColor, alpha = 1) {
  if (alpha <= 0.02) return;
  stage.drawChip(label, stage.safe.right, stage.safe.top + 4, {
    align: "right",
    size: 18,
    weight: 700,
    color: COLORS.white,
    dotColor,
    bg: "rgba(10, 18, 46, 0.88)",
    border: "rgba(255,255,255,0.22)",
    alpha,
    family: FONTS.sans,
  });
}

export function drawDataSourceBadge(stage, isIllustrative, x, y, alpha = 1) {
  if (alpha <= 0.02) return;
  if (isIllustrative) {
    stage.drawChip("Illustrative / Schematic", x, y, {
      align: "right",
      size: 16,
      color: COLORS.yellow,
      dotColor: COLORS.yellow,
      bg: "rgba(255,212,88,0.12)",
      border: "rgba(255,212,88,0.45)",
      alpha,
      family: FONTS.sans,
    });
  } else {
    stage.drawChip("fieldcraft-WARP3D Real Output", x, y, {
      align: "right",
      size: 16,
      color: COLORS.emerald,
      dotColor: COLORS.emerald,
      bg: "rgba(74, 222, 128, 0.10)",
      border: "rgba(74, 222, 128, 0.40)",
      alpha,
      family: FONTS.sans,
    });
  }
}

export function drawRoadmapBar(stage, label, alpha = 1) {
  if (alpha <= 0.02) return;
  stage.drawChip(label, stage.W * 0.5, stage.safe.top + 4, {
    align: "center",
    size: 19,
    weight: 700,
    color: COLORS.cyan,
    dotColor: COLORS.emerald,
    bg: "rgba(10, 18, 46, 0.90)",
    border: "rgba(128, 238, 255, 0.35)",
    alpha,
    family: FONTS.sans,
  });
}

export function drawArrow2D(ctx, x0, y0, x1, y1, color, lw = 3, headLen = 14, alpha = 1) {
  if (alpha <= 0.02) return;
  const ang = Math.atan2(y1 - y0, x1 - x0);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1 - headLen * 0.72 * Math.cos(ang), y1 - headLen * 0.72 * Math.sin(ang));
  ctx.stroke();

  ctx.beginPath();
  ctx.translate(x1, y1);
  ctx.rotate(ang);
  ctx.moveTo(0, 0);
  ctx.lineTo(-headLen, -headLen * 0.44);
  ctx.lineTo(-headLen * 0.8, 0);
  ctx.lineTo(-headLen, headLen * 0.44);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * 7-Act Progress Bar along the bottom edge (`00 Hook` .. `06 Validation & FAD`).
 * Works seamlessly for both the full 18-sub-act timeline and `--only` batch subsets.
 */
export function drawActProgressBar(stage, t, subactWindows) {
  if (!subactWindows || !subactWindows.length) return;
  const ctx = stage.ctx;
  const y = stage.H - (stage.isPortrait ? 38 : 22);
  const x0 = stage.safe.left;
  const totalW = stage.safe.w;
  const gap = 10;
  const n = ACTS.length;
  const segW = (totalW - gap * (n - 1)) / n;
  const height = 5;

  const activeWin =
    subactWindows.find((w) => t >= w.start && t < w.end) || subactWindows[subactWindows.length - 1];
  const activeActIdx = ACTS.findIndex((a) => a.subacts.includes(activeWin.id));

  ACTS.forEach((act, idx) => {
    const segX = x0 + idx * (segW + gap);
    const matching = subactWindows.filter((w) => act.subacts.includes(w.id));
    const hasSubacts = matching.length > 0;
    const isActive = idx === activeActIdx;

    let p = 0;
    if (hasSubacts) {
      const aStart = matching[0].start;
      const aEnd = matching[matching.length - 1].end;
      if (t >= aEnd) p = 1;
      else if (t >= aStart) p = clamp((t - aStart) / Math.max(0.05, aEnd - aStart), 0, 1);
    }

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(segX, y, segW, height, 3);
    ctx.fillStyle = hasSubacts ? "rgba(255,255,255,0.16)" : "rgba(255,255,255,0.07)";
    ctx.fill();

    if (p > 0) {
      ctx.beginPath();
      ctx.roundRect(segX, y, Math.max(4, segW * p), height, 3);
      ctx.fillStyle = COLORS.cyan;
      ctx.fill();
    }
    ctx.restore();

    const textColor = isActive
      ? COLORS.white
      : hasSubacts
        ? "rgba(210, 224, 245, 0.78)"
        : "rgba(184, 199, 224, 0.36)";

    stage.drawText(act.label, segX, y - 9, {
      size: 14.5,
      weight: isActive ? 700 : 500,
      color: textColor,
      baseline: "bottom",
      maxWidth: segW - 6,
      family: FONTS.sans,
      decorative: true,
    });
  });
}

/**
 * Compute geometric intersection of ray s * (lr, kr), s > 0, with piecewise-linear FAD curve.
 */
function findFadRayIntersection(pts, lr, kr) {
  if (!pts || pts.length < 2 || (lr <= 0 && kr <= 0)) return null;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const dx = p1.l_r - p0.l_r;
    const dy = p1.k_r_allow - p0.k_r_allow;
    const denom = lr * dy - kr * dx;
    if (Math.abs(denom) < 1e-9) continue;
    const s = (p0.l_r * dy - p0.k_r_allow * dx) / denom;
    const u = (p0.l_r * kr - p0.k_r_allow * lr) / denom;
    if (s > 0.01 && u >= -1e-4 && u <= 1 + 1e-4) {
      return { l_r: s * lr, k_r: s * kr, s };
    }
  }
  return null;
}

/**
 * Shared API 579-1 Part 9 Option 3 Failure Assessment Diagram (used in 0A preview & 6C).
 */
export function drawFadChart(stage, fadPlot, x, y, w, h, { alpha = 1, curveProg = 1, pointProg = 0, showIllustrative = false } = {}) {
  if (alpha <= 0.02) return;
  const ctx = stage.ctx;
  drawCard(ctx, x, y, w, h, { alpha, border: "rgba(255,212,88,0.34)", bg: COLORS.cardBgDark });

  const padL = 94;
  const padR = 36;
  const padT = 68;
  const padB = 78;
  const px = x + padL;
  const py = y + padT;
  const pw = w - padL - padR;
  const ph = h - padT - padB;
  const lrMax = fadPlot.l_r_max || 1.25;
  const krMax = 1.15;
  const mapX = (lr) => px + (lr / lrMax) * pw;
  const mapY = (kr) => py + ph - (kr / krMax) * ph;

  stage.drawText("API 579 Option 3 FAD", x + 28, y + 24, {
    size: 26,
    weight: 800,
    color: COLORS.white,
    family: FONTS.sans,
    baseline: "top",
    alpha,
    role: "heading",
  });

  if (showIllustrative) {
    drawDataSourceBadge(stage, true, x + w - 24, y + 18, alpha);
  }

  ctx.save();
  ctx.globalAlpha *= alpha;

  // Grid
  ctx.strokeStyle = "rgba(184, 199, 224, 0.14)";
  ctx.lineWidth = 1;
  for (const gx of [0.25, 0.5, 0.75, 1.0, 1.25]) {
    if (gx > lrMax) continue;
    const xx = mapX(gx);
    ctx.beginPath();
    ctx.moveTo(xx, py);
    ctx.lineTo(xx, py + ph);
    ctx.stroke();
  }
  for (const gy of [0.25, 0.5, 0.75, 1.0]) {
    const yy = mapY(gy);
    ctx.beginPath();
    ctx.moveTo(px, yy);
    ctx.lineTo(px + pw, yy);
    ctx.stroke();
  }

  // Axes
  ctx.strokeStyle = COLORS.muted;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(px, py + ph);
  ctx.lineTo(px + pw, py + ph);
  ctx.stroke();

  // Safe fill & Option 3 curve
  const pts = fadPlot.curve_points || [];
  const nDraw = Math.max(2, Math.floor(pts.length * clamp(curveProg, 0, 1)));
  if (nDraw >= 2) {
    ctx.beginPath();
    ctx.moveTo(mapX(pts[0].l_r), mapY(0));
    for (let i = 0; i < nDraw; i++) {
      ctx.lineTo(mapX(pts[i].l_r), mapY(pts[i].k_r_allow));
    }
    ctx.lineTo(mapX(pts[nDraw - 1].l_r), mapY(0));
    ctx.closePath();
    ctx.fillStyle = "rgba(74, 222, 128, 0.10)";
    ctx.fill();

    ctx.beginPath();
    for (let i = 0; i < nDraw; i++) {
      const cx = mapX(pts[i].l_r);
      const cy = mapY(pts[i].k_r_allow);
      if (i === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    }
    ctx.strokeStyle = COLORS.yellow;
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  ctx.restore();

  // Numeric Axis Ticks (0, 0.5, 1.0)
  for (const tx of [0, 0.5, 1.0]) {
    const label = tx === 0 ? "0" : tx.toFixed(1);
    stage.drawText(label, mapX(tx), py + ph + 16, {
      size: 16,
      weight: 600,
      color: COLORS.muted,
      align: "center",
      baseline: "top",
      alpha,
      family: FONTS.sans,
    });
  }
  for (const ty of [0.5, 1.0]) {
    stage.drawText(ty.toFixed(1), px - 12, mapY(ty), {
      size: 16,
      weight: 600,
      color: COLORS.muted,
      align: "right",
      baseline: "middle",
      alpha,
      family: FONTS.sans,
    });
  }

  // Axis labels
  stage.drawText("Lᵣ (Load Ratio)", px + pw * 0.5, y + h - 22, {
    size: 20,
    weight: 600,
    color: COLORS.muted,
    align: "center",
    baseline: "middle",
    alpha,
    family: FONTS.sans,
  });
  drawMathExpr(stage, [M.v("K", { sub: "r", color: COLORS.muted })], px - 56, py + ph * 0.5, {
    size: 24,
    color: COLORS.muted,
    align: "center",
    alpha,
    label: "K_r",
  });

  // Assessment point (L_r, K_r) + load-ratio ray extending through point up to FAD curve
  if (pointProg > 0.02) {
    const ap = fadPlot.assessment_point || { l_r: 0.65, k_r: 0.52, reserve_factor: 1.59 };
    const ax = mapX(ap.l_r);
    const ay = mapY(ap.k_r);
    const dropP = Easing.easeOutBack(clamp(pointProg, 0, 1));
    const pyAnim = lerp(py + 12, ay, dropP);

    const hit = findFadRayIntersection(pts, ap.l_r, ap.k_r);
    const rayExtendP = clamp((pointProg - 0.35) / 0.65, 0, 1);

    ctx.save();
    ctx.globalAlpha *= alpha * clamp(pointProg * 1.4, 0, 1);

    // Dashed load-ratio ray from origin through assessment point up to FAD curve
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = "rgba(74, 222, 128, 0.72)";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(mapX(0), mapY(0));
    if (hit && rayExtendP > 0.01) {
      const ix = mapX(hit.l_r);
      const iy = mapY(hit.k_r);
      ctx.lineTo(lerp(ax, ix, rayExtendP), lerp(pyAnim, iy, rayExtendP));
    } else {
      ctx.lineTo(ax, pyAnim);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    if (hit && rayExtendP > 0.85) {
      const ix = mapX(hit.l_r);
      const iy = mapY(hit.k_r);
      ctx.fillStyle = COLORS.bg;
      ctx.strokeStyle = COLORS.yellow;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(ix, iy, 5.5, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }

    // Glowing Emerald diamond
    const r = 11;
    ctx.fillStyle = COLORS.emerald;
    ctx.strokeStyle = COLORS.white;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(ax, pyAnim - r);
    ctx.lineTo(ax + r, pyAnim);
    ctx.lineTo(ax, pyAnim + r);
    ctx.lineTo(ax - r, pyAnim);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    stage.drawText(`(Lᵣ = ${ap.l_r.toFixed(2)}, Kᵣ = ${ap.k_r.toFixed(2)}) · SAFE`, ax + 18, pyAnim + 16, {
      size: 18,
      weight: 700,
      color: COLORS.emerald,
      align: "left",
      baseline: "middle",
      alpha: alpha * clamp(pointProg, 0, 1),
      family: FONTS.sans,
    });
  }
}
