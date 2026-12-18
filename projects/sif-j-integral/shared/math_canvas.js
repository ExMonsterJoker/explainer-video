/**
 * Reusable HiDPI Canvas Math Typesetting Helper for `ExplainerStage`.
 * Supports stacked fractions, square roots, subscripts/superscripts, overbars,
 * absolute/norm bars, highlight pills, and readcheck bounding-box registration.
 */

import { COLORS, FONTS } from "./theme.js";

export const M = {
  v: (text, opts = {}) => ({ kind: "var", text, ...opts }),
  op: (text, opts = {}) => ({ kind: "op", text, ...opts }),
  num: (text, opts = {}) => ({ kind: "num", text, ...opts }),
  txt: (text, opts = {}) => ({ kind: "var", text, upright: true, family: FONTS.sans, ...opts }),
  frac: (num, den, opts = {}) => ({ kind: "frac", num, den, ...opts }),
  sqrt: (nodes, opts = {}) => ({ kind: "sqrt", nodes, ...opts }),
  abs: (nodes, opts = {}) => ({ kind: "bars", nodes, count: 1, ...opts }),
  norm: (nodes, opts = {}) => ({ kind: "bars", nodes, count: 2, ...opts }),
  hl: (nodes, color, alpha = 1) => ({ kind: "hl", nodes, color, alpha }),
};

function setFont(ctx, size, { italic = false, weight = 400, family = FONTS.serif } = {}) {
  ctx.font = `${italic ? "italic " : ""}${weight} ${size.toFixed(1)}px ${family}`;
}

export function measureMathSeq(ctx, nodes, size) {
  let w = 0;
  let ascent = size * 0.72;
  let descent = size * 0.24;
  for (const n of nodes) {
    const m = measureMathNode(ctx, n, size);
    w += m.w;
    ascent = Math.max(ascent, m.ascent);
    descent = Math.max(descent, m.descent);
  }
  return { w, ascent, descent, h: ascent + descent };
}

function measureMathNode(ctx, node, size) {
  if (!node) return { w: 0, ascent: 0, descent: 0 };
  if (node.kind === "hl") {
    return measureMathSeq(ctx, node.nodes, size);
  }
  if (node.kind === "bars") {
    const inner = measureMathSeq(ctx, node.nodes, size);
    const side = node.count === 2 ? size * 0.34 : size * 0.22;
    return { w: inner.w + side * 2, ascent: inner.ascent, descent: inner.descent };
  }
  if (node.kind === "var" || node.kind === "op" || node.kind === "num") {
    const italic = node.kind === "var" && !node.upright;
    setFont(ctx, size, { italic, weight: node.weight || 400, family: node.family || FONTS.serif });
    const baseW = ctx.measureText(node.text).width;
    let extraW = 0;
    const subSize = size * 0.62;
    if (node.sub) {
      setFont(ctx, subSize, { italic: !node.subUpright, weight: 400, family: FONTS.serif });
      extraW = Math.max(extraW, ctx.measureText(node.sub).width + size * 0.04);
    }
    if (node.sup) {
      setFont(ctx, subSize, { italic: !node.supUpright, weight: 400, family: FONTS.serif });
      extraW = Math.max(extraW, ctx.measureText(node.sup).width + size * 0.04);
    }
    const pad = node.kind === "op" ? size * 0.18 : size * 0.04;
    return {
      w: baseW + extraW + pad,
      ascent: size * (node.bar ? 0.92 : node.sup ? 0.95 : 0.75),
      descent: size * (node.sub ? 0.36 : 0.22),
    };
  }
  if (node.kind === "frac") {
    const childSize = size * 0.78;
    const nm = measureMathSeq(ctx, node.num, childSize);
    const dm = measureMathSeq(ctx, node.den, childSize);
    const w = Math.max(nm.w, dm.w) + size * 0.28;
    return {
      w,
      ascent: nm.h + size * 0.22,
      descent: dm.h + size * 0.12,
    };
  }
  if (node.kind === "sqrt") {
    const inner = measureMathSeq(ctx, node.nodes, size * 0.92);
    return {
      w: inner.w + size * 0.52,
      ascent: inner.ascent + size * 0.24,
      descent: inner.descent + size * 0.06,
    };
  }
  return { w: 0, ascent: size * 0.7, descent: size * 0.2 };
}

function drawMathSeq(ctx, nodes, x, yBaseline, size, defaultColor) {
  let cx = x;
  for (const n of nodes) {
    cx += drawMathNode(ctx, n, cx, yBaseline, size, defaultColor);
  }
  return cx - x;
}

function drawMathNode(ctx, node, x, yBaseline, size, defaultColor) {
  if (!node) return 0;
  if (node.kind === "hl") {
    const m = measureMathSeq(ctx, node.nodes, size);
    if (node.alpha > 0.05) {
      ctx.save();
      ctx.globalAlpha *= node.alpha * 0.24;
      ctx.fillStyle = node.color;
      ctx.beginPath();
      ctx.roundRect(x - 6, yBaseline - m.ascent - 4, m.w + 12, m.h + 8, 8);
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.globalAlpha *= node.alpha * 0.85;
      ctx.strokeStyle = node.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x - 6, yBaseline - m.ascent - 4, m.w + 12, m.h + 8, 8);
      ctx.stroke();
      ctx.restore();
    }
    return drawMathSeq(ctx, node.nodes, x, yBaseline, size, node.alpha > 0.4 ? node.color : defaultColor);
  }

  const col = node.color || defaultColor;
  if (node.kind === "bars") {
    const inner = measureMathSeq(ctx, node.nodes, size);
    const side = node.count === 2 ? size * 0.34 : size * 0.22;
    const y0 = yBaseline - inner.ascent;
    const y1 = yBaseline + inner.descent;
    ctx.save();
    ctx.strokeStyle = col;
    ctx.lineWidth = Math.max(1.6, size * 0.055);
    const drawBar = (bx) => {
      ctx.beginPath();
      ctx.moveTo(bx, y0);
      ctx.lineTo(bx, y1);
      ctx.stroke();
    };
    drawBar(x + size * 0.07);
    if (node.count === 2) drawBar(x + size * 0.19);
    drawMathSeq(ctx, node.nodes, x + side, yBaseline, size, col);
    drawBar(x + side + inner.w + size * 0.08);
    if (node.count === 2) drawBar(x + side + inner.w + size * 0.20);
    ctx.restore();
    return inner.w + side * 2;
  }

  if (node.kind === "var" || node.kind === "op" || node.kind === "num") {
    const m = measureMathNode(ctx, node, size);
    const italic = node.kind === "var" && !node.upright;
    const leftPad = node.kind === "op" ? size * 0.09 : 0;
    ctx.save();
    ctx.fillStyle = col;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    setFont(ctx, size, { italic, weight: node.weight || 400, family: node.family || FONTS.serif });
    const baseW = ctx.measureText(node.text).width;
    ctx.fillText(node.text, x + leftPad, yBaseline);

    if (node.bar) {
      ctx.strokeStyle = col;
      ctx.lineWidth = Math.max(1.5, size * 0.055);
      ctx.beginPath();
      ctx.moveTo(x + leftPad + baseW * 0.08, yBaseline - size * 0.82);
      ctx.lineTo(x + leftPad + baseW * 0.96, yBaseline - size * 0.82);
      ctx.stroke();
    }

    const subSize = size * 0.62;
    if (node.sub) {
      setFont(ctx, subSize, { italic: !node.subUpright, weight: 400, family: FONTS.serif });
      ctx.fillText(node.sub, x + leftPad + baseW + size * 0.02, yBaseline + size * 0.2);
    }
    if (node.sup) {
      setFont(ctx, subSize, { italic: !node.supUpright, weight: 400, family: FONTS.serif });
      ctx.fillText(node.sup, x + leftPad + baseW + size * 0.02, yBaseline - size * 0.42);
    }
    ctx.restore();
    return m.w;
  }

  if (node.kind === "frac") {
    const m = measureMathNode(ctx, node, size);
    const childSize = size * 0.78;
    const nm = measureMathSeq(ctx, node.num, childSize);
    const dm = measureMathSeq(ctx, node.den, childSize);
    const midY = yBaseline - size * 0.28;

    drawMathSeq(ctx, node.num, x + (m.w - nm.w) * 0.5, midY - nm.descent - size * 0.1, childSize, col);

    ctx.save();
    ctx.strokeStyle = col;
    ctx.lineWidth = Math.max(1.8, size * 0.055);
    ctx.beginPath();
    ctx.moveTo(x + size * 0.06, midY);
    ctx.lineTo(x + m.w - size * 0.06, midY);
    ctx.stroke();
    ctx.restore();

    drawMathSeq(ctx, node.den, x + (m.w - dm.w) * 0.5, midY + dm.ascent + size * 0.1, childSize, col);
    return m.w;
  }

  if (node.kind === "sqrt") {
    const m = measureMathNode(ctx, node, size);
    const innerSize = size * 0.92;
    const inner = measureMathSeq(ctx, node.nodes, innerSize);
    const topY = yBaseline - inner.ascent - size * 0.14;
    const botY = yBaseline + inner.descent * 0.45;
    const hookX = x + size * 0.36;

    ctx.save();
    ctx.strokeStyle = col;
    ctx.lineWidth = Math.max(1.8, size * 0.055);
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(x + size * 0.04, yBaseline - size * 0.32);
    ctx.lineTo(x + size * 0.14, yBaseline - size * 0.36);
    ctx.lineTo(x + size * 0.24, botY);
    ctx.lineTo(hookX, topY);
    ctx.lineTo(x + m.w - size * 0.04, topY);
    ctx.stroke();
    ctx.restore();

    drawMathSeq(ctx, node.nodes, hookX + size * 0.08, yBaseline, innerSize, col);
    return m.w;
  }

  return 0;
}

/**
 * Draw a formatted equation at (x, yCenter) and register its screen-space
 * bounding box in `stage.frameTexts` (via `stage.drawText` registration contract).
 */
export function drawMathExpr(stage, nodes, x, yCenter, opts = {}) {
  const {
    size = 38,
    color = COLORS.white,
    align = "center",
    alpha = 1,
    label = "formula",
    shadowBlur = 10,
    shadowColor = "#05091eae",
  } = opts;

  if (alpha <= 0.01) return { width: 0, height: 0 };
  const ctx = stage.ctx;
  ctx.save();
  ctx.globalAlpha *= Math.max(0, Math.min(1, alpha));
  if (shadowBlur > 0) {
    ctx.shadowBlur = shadowBlur;
    ctx.shadowColor = shadowColor;
  }
  const m = measureMathSeq(ctx, nodes, size);
  let x0 = x;
  if (align === "center") x0 = x - m.w * 0.5;
  else if (align === "right") x0 = x - m.w;

  const yBaseline = yCenter + (m.ascent - m.descent) * 0.5;
  drawMathSeq(ctx, nodes, x0, yBaseline, size, color);

  const effectiveAlpha = ctx.globalAlpha;
  if (effectiveAlpha >= 0.25 && m.w > 2) {
    const ctm = ctx.getTransform();
    const ly0 = yBaseline - m.ascent;
    const ly1 = yBaseline + m.descent;
    const pts = [
      ctm.transformPoint(new DOMPoint(x0, ly0)),
      ctm.transformPoint(new DOMPoint(x0 + m.w, ly0)),
      ctm.transformPoint(new DOMPoint(x0 + m.w, ly1)),
      ctm.transformPoint(new DOMPoint(x0, ly1)),
    ];
    const xs = pts.map((p) => p.x);
    const ys = pts.map((p) => p.y);
    const rx0 = Math.round(Math.min(...xs));
    const ry0 = Math.round(Math.min(...ys));
    const rx1 = Math.round(Math.max(...xs));
    const ry1 = Math.round(Math.max(...ys));

    // Register through stage.drawText with zero-alpha probe? Wait: stage.drawText pushes its own text metrics,
    // whereas custom math expressions need the exact multi-row fraction/sqrt box registered in stage.frameTexts.
    // Let's also allow a transparent stage.drawText anchor when single-line, or push directly to stage.frameTexts.
    stage.frameTexts.push({
      text: label,
      role: "formula",
      x0: rx0,
      y0: ry0,
      x1: rx1,
      y1: ry1,
      alpha: Number(effectiveAlpha.toFixed(2)),
    });
  }
  ctx.restore();
  return { width: m.w, height: m.h };
}
