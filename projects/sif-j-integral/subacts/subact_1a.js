/**
 * Sub-Act 1A · The Singularity & What K Means
 * 3D cracked block polar (r, theta) overlay + 1/sqrt(r) singularity curve + K = Y*sigma*sqrt(pi*a).
 */

import { makeWireframeBox, makeStraightCrackPlane } from "../shared/three_helpers.js";

export const SUBACT_1A = {
  id: "1A",
  act: "01",
  title: "1A · The Singularity & What K Means",
  holdSec: 3.0,
  cues: {
    infinity: { phrase: "infinity", fallback: 4.5 },
    amplitude: { phrase: "amplitude", fallback: 15.8 },
    geometry: { phrase: "geometry", fallback: 22.0 },
  },
  sfx: [
    { cue: "infinity", sfx: "sub_drop", gain: 0.74 },
    { cue: "amplitude", sfx: "marker", gain: 0.75 },
    { cue: "geometry", sfx: "click", gain: 0.78 },
  ],
};

function buildScene1A(THREE, HEX) {
  const scene = new THREE.Scene();
  const group = new THREE.Group();
  scene.add(group);

  const bx = 4.0;
  const by = 2.6;
  const bz = 2.4;

  const boxGroup = makeWireframeBox(bx, by, bz, {
    fillColor: HEX.blockFill,
    fillOpacity: 0.44,
    edgeColor: HEX.cyan,
    edgeOpacity: 0.65,
    slicesX: 8,
    sliceOpacity: 0.22,
  });
  group.add(boxGroup);
  group.add(makeStraightCrackPlane(-bx / 2, 0.0, 0.08, bz, { color: HEX.coral, opacity: 0.42 }));

  const tipSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 16, 16),
    new THREE.MeshBasicMaterial({ color: HEX.coral })
  );
  tipSphere.position.set(0, 0, bz / 2);
  tipSphere.name = "tipSphere1A";
  group.add(tipSphere);

  return { scene, group, tipLocal: new THREE.Vector3(0, 0, bz / 2) };
}

let cached = null;

export function renderSubAct1A(ctx, state) {
  const { stage, c: canvasCtx, three, theme, ui, math, motion } = ctx;
  const { COLORS, HEX, FONTS } = theme;
  const { M, drawMathExpr } = math;
  const { clamp, lerp, smoothstep, smootherstep } = motion;
  const { t, localT, alpha: subAlpha, cues } = state;

  if (!cached) {
    cached = buildScene1A(three.THREE, HEX);
  }
  const { scene, group, tipLocal } = cached;

  const enterProg = clamp(localT / 1.4, 0, 1);
  const p = smootherstep(0, 1, enterProg);

  group.position.set(-2.35, -0.1, 0);
  group.rotation.x = 0.32 + Math.sin(localT * 0.3) * 0.02;
  group.rotation.y = lerp(0.22, 0.42, p) + Math.cos(localT * 0.25) * 0.025;

  three.camera.position.set(0, 0.85, lerp(8.4, 7.1, p));
  three.camera.lookAt(0, -0.05, 0);

  const tipSphere = group.getObjectByName("tipSphere1A");
  if (tipSphere) {
    tipSphere.scale.setScalar(0.9 + 0.25 * Math.sin(localT * 4.0));
  }
  three.render(scene);

  const wTip = tipLocal.clone();
  const wX = tipLocal.clone().add(new three.THREE.Vector3(1.15, 0, 0));
  const wR = tipLocal.clone().add(new three.THREE.Vector3(0.88, 0.56, 0));
  group.localToWorld(wTip);
  group.localToWorld(wX);
  group.localToWorld(wR);
  const tipScreen = three.projectVec(wTip);
  const xAxisScreen = three.projectVec(wX);
  const rVecScreen = three.projectVec(wR);

  // Header & top-right Legend Chip ("Coral = Singularity / Plasticity")
  const headAlpha = subAlpha * smoothstep(0.0, 0.55, localT);
  ui.drawActHeader(stage, "ACT 01 · LINEAR ELASTIC FRACTURE MECHANICS", "The 1/√r Singularity & Stress Intensity Factor K", headAlpha);
  ui.drawLegendChip(stage, "Coral = Singularity / Plasticity", COLORS.coral, subAlpha * smoothstep(0.3, 0.9, localT));

  // Polar (r, theta) overlay anchored to 3D crack tip
  const polarAlpha = subAlpha * smoothstep(0.6, 1.3, localT);
  if (polarAlpha > 0.02 && tipScreen.visible) {
    canvasCtx.save();
    canvasCtx.globalAlpha *= polarAlpha;
    canvasCtx.setLineDash([7, 6]);
    canvasCtx.strokeStyle = "rgba(250, 252, 255, 0.65)";
    canvasCtx.lineWidth = 2;
    canvasCtx.beginPath();
    canvasCtx.moveTo(tipScreen.x, tipScreen.y);
    canvasCtx.lineTo(xAxisScreen.x, xAxisScreen.y);
    canvasCtx.stroke();
    canvasCtx.setLineDash([]);

    const angX = Math.atan2(xAxisScreen.y - tipScreen.y, xAxisScreen.x - tipScreen.x);
    const angR = Math.atan2(rVecScreen.y - tipScreen.y, rVecScreen.x - tipScreen.x);
    canvasCtx.strokeStyle = COLORS.yellow;
    canvasCtx.lineWidth = 2.5;
    canvasCtx.beginPath();
    canvasCtx.arc(tipScreen.x, tipScreen.y, 44, angR, angX, false);
    canvasCtx.stroke();
    canvasCtx.restore();

    ui.drawArrow2D(canvasCtx, tipScreen.x, tipScreen.y, rVecScreen.x, rVecScreen.y, COLORS.cyan, 3, 13, polarAlpha);
    stage.drawText("r", (tipScreen.x + rVecScreen.x) * 0.5 - 14, (tipScreen.y + rVecScreen.y) * 0.5 - 18, {
      size: 26,
      color: COLORS.cyan,
      family: FONTS.serif,
      style: "italic",
      weight: 400,
      alpha: polarAlpha,
    });
    stage.drawText("θ", tipScreen.x + 56, tipScreen.y - 16, {
      size: 24,
      color: COLORS.yellow,
      family: FONTS.serif,
      style: "italic",
      weight: 400,
      alpha: polarAlpha,
    });
    stage.drawText("Crack Tip (r → 0)", tipScreen.x - 16, tipScreen.y + 42, {
      size: 20,
      weight: 700,
      color: COLORS.coral,
      align: "right",
      alpha: polarAlpha,
      family: FONTS.sans,
    });
  }

  // Right card: Live 1/sqrt(r) Stress Singularity Curve + Asymptotic Equation
  const cardX = stage.W * 0.5 + 32;
  const cardY = stage.safe.top + 106;
  const cardW = stage.safe.right - cardX;
  const cardH = 568;
  const cardAlpha = subAlpha * smoothstep(0.3, 0.9, localT);
  ui.drawCard(canvasCtx, cardX, cardY, cardW, cardH, { alpha: cardAlpha, border: "rgba(255,145,123,0.34)" });

  const kHighlight = smoothstep(cues.amplitude, cues.amplitude + 0.45, t);
  drawMathExpr(
    stage,
    [
      M.v("σ", { sub: "ij" }),
      M.op("("),
      M.v("r"),
      M.op(","),
      M.v("θ"),
      M.op(")"),
      M.op("="),
      M.frac([M.hl([M.v("K", { weight: 700 })], COLORS.yellow, kHighlight)], [M.sqrt([M.num("2"), M.v("π"), M.v("r")])]),
      M.v("f", { sub: "ij" }),
      M.op("("),
      M.v("θ"),
      M.op(")"),
    ],
    cardX + cardW * 0.5,
    cardY + 78,
    { size: 38, color: COLORS.white, alpha: cardAlpha, label: "sigma_ij = K / sqrt(2*pi*r) f_ij(theta)" }
  );

  // Singularity plot inside right card
  const padL = 82;
  const padR = 36;
  const padT = 158;
  const padB = 68;
  const px = cardX + padL;
  const py = cardY + padT;
  const pw = cardW - padL - padR;
  const ph = cardH - padT - padB;
  const curveProg = smoothstep(cues.infinity - 1.0, cues.infinity + 1.4, t);
  const pulse = 0.75 + 0.25 * Math.sin(localT * 3.8);

  canvasCtx.save();
  canvasCtx.globalAlpha *= cardAlpha;

  const yieldY = py + 44;
  canvasCtx.fillStyle = "rgba(255, 145, 123, 0.14)";
  canvasCtx.fillRect(px, py, pw, yieldY - py);
  canvasCtx.setLineDash([7, 6]);
  canvasCtx.strokeStyle = "rgba(255, 145, 123, 0.72)";
  canvasCtx.lineWidth = 2;
  canvasCtx.beginPath();
  canvasCtx.moveTo(px, yieldY);
  canvasCtx.lineTo(px + pw, yieldY);
  canvasCtx.stroke();
  canvasCtx.setLineDash([]);

  // Axes
  canvasCtx.strokeStyle = COLORS.muted;
  canvasCtx.lineWidth = 2;
  canvasCtx.beginPath();
  canvasCtx.moveTo(px, py);
  canvasCtx.lineTo(px, py + ph);
  canvasCtx.lineTo(px + pw, py + ph);
  canvasCtx.stroke();

  // Asymptotic curve 1/sqrt(r)
  const nPts = 90;
  const drawCount = Math.max(2, Math.floor(nPts * curveProg));
  if (drawCount >= 2) {
    canvasCtx.beginPath();
    for (let i = 0; i < drawCount; i++) {
      const frac = i / (nPts - 1);
      const rNorm = lerp(1.0, 0.025, frac);
      const val = Math.min(1.0, 0.15 / Math.sqrt(rNorm));
      const cx = px + rNorm * pw;
      const cy = py + ph - val * (ph - 8);
      if (i === 0) canvasCtx.moveTo(cx, cy);
      else canvasCtx.lineTo(cx, cy);
    }
    canvasCtx.strokeStyle = COLORS.coral;
    canvasCtx.lineWidth = 4.5;
    canvasCtx.shadowColor = COLORS.coral;
    canvasCtx.shadowBlur = 14 * pulse;
    canvasCtx.stroke();
    canvasCtx.shadowBlur = 0;
  }
  canvasCtx.restore();

  stage.drawText("Yield Cutoff (σᵧₛ) — Plastic Zone", px + 14, yieldY - 12, {
    size: 18,
    weight: 700,
    color: COLORS.coral,
    baseline: "bottom",
    alpha: cardAlpha * smoothstep(cues.infinity, cues.infinity + 0.6, t),
    family: FONTS.sans,
  });
  stage.drawText("Distance from Crack Tip r", px + pw * 0.5, cardY + cardH - 22, {
    size: 20,
    weight: 600,
    color: COLORS.muted,
    align: "center",
    alpha: cardAlpha,
    family: FONTS.sans,
  });
  stage.drawText("Stress σ", px - 14, py + ph * 0.5, {
    size: 20,
    weight: 600,
    color: COLORS.muted,
    align: "right",
    alpha: cardAlpha,
    family: FONTS.sans,
  });

  // Footer equation: K = Y * sigma * sqrt(pi * a)
  const footAlpha = subAlpha * smoothstep(cues.geometry - 0.3, cues.geometry + 0.55, t);
  if (footAlpha > 0.01) {
    ui.drawCard(canvasCtx, stage.safe.left, stage.safe.bottom - 134, stage.safe.w, 108, {
      alpha: footAlpha,
      bg: "rgba(8, 15, 40, 0.88)",
      border: "rgba(255, 212, 88, 0.38)",
    });
    drawMathExpr(
      stage,
      [M.v("K", { color: COLORS.yellow, weight: 700 }), M.op("="), M.v("Y"), M.op("·"), M.v("σ"), M.op("·"), M.sqrt([M.v("π"), M.v("a")])],
      stage.safe.left + 280,
      stage.safe.bottom - 80,
      { size: 42, color: COLORS.white, alpha: footAlpha, label: "K = Y * sigma * sqrt(pi * a)" }
    );
    stage.drawText("Load  ×  Crack Size  ×  Geometry  →  1 Severity Amplitude", stage.safe.right - 36, stage.safe.bottom - 80, {
      size: 25,
      weight: 700,
      color: COLORS.cyan,
      align: "right",
      baseline: "middle",
      alpha: footAlpha,
      family: FONTS.sans,
    });
  }
}
