/**
 * Sub-Act 6A · Worked 3D Example: Semi-Elliptical Surface Crack Under Tension
 * Real BM-01 fieldcraft-WARP3D vs Raju-Newman K_I(phi) + Rings 2-5 convergence inset.
 */

import { makeWireframeBox, makeArrow3D } from "../shared/three_helpers.js";

export const SUBACT_6A = {
  id: "6A",
  act: "06",
  title: "6A · Worked 3D Example: Semi-Elliptical Surface Crack",
  holdSec: 3.0,
  cues: {
    surfaceCrack: { phrase: "surface crack", fallback: 4.2 },
    rajuNewman: { phrase: "Raju Newman", fallback: 13.8 },
    converging: { phrase: "converging", fallback: 20.5 },
  },
  sfx: [
    { cue: "surfaceCrack", sfx: "whoosh", gain: 0.70 },
    { cue: "rajuNewman", sfx: "data_tick", gain: 0.75 },
    { cue: "converging", sfx: "chime", gain: 0.70 },
  ],
};

function buildScene6A(THREE, HEX, lerp) {
  const scene = new THREE.Scene();
  const group = new THREE.Group();
  scene.add(group);

  const pw = 5.2;
  const ph = 4.4;
  const pt = 1.4;
  const aSemi = pt * 0.52;
  const cSemi = aSemi / 0.5;

  group.add(
    makeWireframeBox(pw, ph, pt, {
      fillColor: HEX.blockFill,
      fillOpacity: 0.42,
      edgeColor: HEX.cyan,
      edgeOpacity: 0.68,
      slicesX: 8,
      sliceOpacity: 0.22,
    })
  );

  // Horizontal mesh lines on front & side faces
  const meshMat = new THREE.LineBasicMaterial({ color: HEX.cyan, transparent: true, opacity: 0.22 });
  for (let j = 1; j < 6; j++) {
    const y = lerp(-ph / 2, ph / 2, j / 6);
    group.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(-pw / 2, y, pt / 2),
          new THREE.Vector3(pw / 2, y, pt / 2),
          new THREE.Vector3(pw / 2, y, -pt / 2),
        ]),
        meshMat
      )
    );
  }

  // Semi-elliptical crack on mid-plane y = 0
  const nSeg = 48;
  const fillVerts = [];
  const fillIndices = [];
  const crackCurvePts = [];
  for (let i = 0; i <= nSeg; i++) {
    const phi = (i / nSeg) * Math.PI;
    const x = cSemi * Math.cos(phi);
    const z = pt / 2 - aSemi * Math.sin(phi);
    crackCurvePts.push(new THREE.Vector3(x, 0, z));
    fillVerts.push(x, 0, pt / 2, x, 0, z);
    if (i < nSeg) {
      const idx = i * 2;
      fillIndices.push(idx, idx + 1, idx + 2, idx + 1, idx + 3, idx + 2);
    }
  }
  const crackFillGeo = new THREE.BufferGeometry();
  crackFillGeo.setAttribute("position", new THREE.Float32BufferAttribute(fillVerts, 3));
  crackFillGeo.setIndex(fillIndices);
  group.add(
    new THREE.Mesh(
      crackFillGeo,
      new THREE.MeshBasicMaterial({ color: HEX.coral, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
    )
  );
  group.add(
    new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(crackCurvePts),
      new THREE.LineBasicMaterial({ color: HEX.coral, transparent: true, opacity: 1.0 })
    )
  );

  // Concentric Hex20-style ring contours
  for (let r = 1; r <= 3; r++) {
    const scale = 1 + r * 0.14;
    const ringPts = [];
    for (let i = 0; i <= nSeg; i++) {
      const phi = (i / nSeg) * Math.PI;
      ringPts.push(new THREE.Vector3(cSemi * scale * Math.cos(phi), 0, pt / 2 - aSemi * scale * Math.sin(phi)));
    }
    group.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(ringPts),
        new THREE.LineBasicMaterial({ color: HEX.emerald, transparent: true, opacity: 0.48 - r * 0.08 })
      )
    );
  }

  // Remote tension arrows
  for (const sx of [-1.6, -0.55, 0.55, 1.6]) {
    for (const sgn of [1, -1]) {
      const y0 = sgn * (ph / 2 + 0.08);
      const y1 = sgn * (ph / 2 + 0.62);
      group.add(
        makeArrow3D(new THREE.Vector3(sx, y0, 0), new THREE.Vector3(sx, y1, 0), HEX.cyan, {
          opacity: 0.9,
          coneRadius: 0.085,
          coneHeight: 0.22,
        })
      );
    }
  }

  const marker = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 18, 18),
    new THREE.MeshBasicMaterial({ color: HEX.cyan })
  );
  group.add(marker);

  return { scene, group, marker, pt, aSemi, cSemi };
}

let cached = null;

export function renderSubAct6A(ctx, state) {
  const { stage, c: canvasCtx, three, data, theme, ui, math, motion } = ctx;
  const { COLORS, HEX, FONTS } = theme;
  const { M, drawMathExpr } = math;
  const { TAU, clamp, lerp, smoothstep, smootherstep, Easing } = motion;
  const { t, localT, alpha: subAlpha, cues } = state;
  const rajuPlot = data.raju;

  if (!cached) {
    cached = buildScene6A(three.THREE, HEX, lerp);
  }
  const { scene, group, marker, pt, aSemi, cSemi } = cached;

  const sweepProg = smoothstep(cues.rajuNewman - 0.4, cues.rajuNewman + 5.2, t);
  const phiDeg = sweepProg * 90;
  const plateAppear = clamp(localT / 1.1, 0, 1);
  const p = smootherstep(0, 1, plateAppear);

  group.position.set(-2.35, -0.58, 0);
  group.rotation.x = 0.44 + Math.sin(localT * 0.28) * 0.02;
  group.rotation.y = -0.38 + 0.04 * Math.sin(localT * 0.22);
  group.scale.setScalar(lerp(0.72, 0.78, p));

  three.camera.position.set(0, 1.35, 8.8);
  three.camera.lookAt(0, -0.26, 0);

  const phiRad = (clamp(phiDeg, 0, 90) * Math.PI) / 180;
  marker.position.set(cSemi * Math.cos(phiRad), 0, pt / 2 - aSemi * Math.sin(phiRad));
  three.render(scene);

  const p0 = new three.THREE.Vector3(cSemi, 0, pt / 2);
  const p90 = new three.THREE.Vector3(0, 0, pt / 2 - aSemi);
  const pCur = marker.position.clone();
  group.localToWorld(p0);
  group.localToWorld(p90);
  group.localToWorld(pCur);
  const phi0Screen = three.projectVec(p0);
  const phi90Screen = three.projectVec(p90);
  const phiCurScreen = three.projectVec(pCur);

  // Roadmap bar during first 4.2s
  const roadAlpha = subAlpha * smoothstep(0.0, 0.4, localT) * (1 - smoothstep(3.6, 4.4, localT));
  ui.drawRoadmapBar(stage, "1–5. Theory & Solvers ✓   →   [6. 3D Results & Validation]", roadAlpha);

  const headAlpha = subAlpha * smoothstep(0.2, 0.8, localT);
  ui.drawActHeader(stage, "ACT 06 · 3D WORKED BENCHMARK", "Semi-Elliptical Surface Crack Under Tension", headAlpha);
  ui.drawLegendChip(stage, "Cyan = Mode I / Fieldcraft", COLORS.cyan, headAlpha);

  // 3D Geometry annotations on left
  const geom = rajuPlot.geometry || { a_c: 0.5, a_t: 0.5 };
  const labelAlpha3D = subAlpha * smoothstep(cues.surfaceCrack, cues.surfaceCrack + 0.6, t);
  if (labelAlpha3D > 0.02) {
    stage.drawChip(`Plate BM-01 · a/c = ${geom.a_c.toFixed(2)} · a/t = ${geom.a_t.toFixed(2)}`, stage.safe.left, stage.safe.bottom - 58, {
      align: "left",
      size: 20,
      weight: 700,
      color: COLORS.white,
      dotColor: COLORS.coral,
      bg: "rgba(10, 18, 46, 0.86)",
      border: "rgba(255, 145, 123, 0.35)",
      alpha: labelAlpha3D,
    });

    if (phi0Screen.visible) {
      stage.drawText("φ = 0° (Surface)", phi0Screen.x + 14, phi0Screen.y + 22, {
        size: 19,
        weight: 700,
        color: COLORS.muted,
        alpha: labelAlpha3D,
        family: FONTS.sans,
      });
    }
    if (phi90Screen.visible) {
      stage.drawText("φ = 90° (Deepest)", phi90Screen.x - 16, phi90Screen.y - 24, {
        size: 19,
        weight: 700,
        color: COLORS.cyan,
        align: "right",
        alpha: labelAlpha3D,
        family: FONTS.sans,
      });
    }
    if (sweepProg > 0.02 && sweepProg < 0.99 && phiCurScreen.visible) {
      stage.drawText(`φ = ${Math.round(phiDeg)}°`, phiCurScreen.x + 16, phiCurScreen.y - 16, {
        size: 22,
        weight: 800,
        color: COLORS.yellow,
        alpha: labelAlpha3D,
        family: FONTS.sans,
      });
    }
  }

  // Right Panel: K_I(phi) Curve + Ring 2-5 Convergence Inset
  const cardX = stage.W * 0.5 + 24;
  const cardY = stage.safe.top + 102;
  const cardW = stage.safe.right - cardX;
  const cardH = 740;
  const cardAlpha = subAlpha * smoothstep(0.4, 1.0, localT);
  ui.drawCard(canvasCtx, cardX, cardY, cardW, cardH, { alpha: cardAlpha, border: "rgba(128, 238, 255, 0.34)" });

  stage.drawText("SIF Along Crack Front:", cardX + 28, cardY + 22, {
    size: 26,
    weight: 800,
    color: COLORS.white,
    baseline: "top",
    alpha: cardAlpha,
    family: FONTS.sans,
    role: "heading",
  });
  drawMathExpr(stage, [M.v("K", { sub: "I", color: COLORS.cyan }), M.op("(φ)")], cardX + 358, cardY + 35, {
    size: 27,
    color: COLORS.cyan,
    align: "left",
    alpha: cardAlpha,
    label: "K_I(phi)",
  });
  ui.drawDataSourceBadge(stage, rajuPlot.isIllustrative, cardX + cardW - 24, cardY + 18, cardAlpha);

  // Legend row cleanly padded ABOVE the plot grid
  const legY = cardY + 66;
  const px = cardX + 126;
  const py = cardY + 116;
  const pw = cardW - 158;
  const ph = 290;

  stage.drawChip("White Dash: Raju–Newman", px, legY, {
    size: 15,
    padX: 14,
    padY: 7,
    color: COLORS.white,
    dotColor: COLORS.white,
    bg: "rgba(8,15,40,0.82)",
    border: "rgba(255,255,255,0.22)",
    alpha: cardAlpha,
    family: FONTS.sans,
  });
  stage.drawChip("Cyan: fieldcraft-WARP3D", px + 242, legY, {
    size: 15,
    padX: 14,
    padY: 7,
    color: COLORS.cyan,
    dotColor: COLORS.cyan,
    bg: "rgba(8,15,40,0.82)",
    border: "rgba(128,238,255,0.35)",
    alpha: cardAlpha,
    family: FONTS.sans,
  });

  // K_I(phi) plot
  const stations = rajuPlot.stations || [];
  const kMin = 440;
  const kMax = 590;
  const mapX = (phi) => px + (phi / 90) * pw;
  const mapY = (k) => py + ph - ((k - kMin) / (kMax - kMin)) * ph;

  canvasCtx.save();
  canvasCtx.globalAlpha *= cardAlpha;
  canvasCtx.strokeStyle = "rgba(184, 199, 224, 0.14)";
  canvasCtx.lineWidth = 1;
  for (const gp of [0, 30, 60, 90]) {
    canvasCtx.beginPath();
    canvasCtx.moveTo(mapX(gp), py);
    canvasCtx.lineTo(mapX(gp), py + ph);
    canvasCtx.stroke();
  }
  for (const gk of [460, 500, 540, 580]) {
    canvasCtx.beginPath();
    canvasCtx.moveTo(px, mapY(gk));
    canvasCtx.lineTo(px + pw, mapY(gk));
    canvasCtx.stroke();
  }

  // Axes
  canvasCtx.strokeStyle = COLORS.muted;
  canvasCtx.lineWidth = 2;
  canvasCtx.beginPath();
  canvasCtx.moveTo(px, py);
  canvasCtx.lineTo(px, py + ph);
  canvasCtx.lineTo(px + pw, py + ph);
  canvasCtx.stroke();

  if (stations.length >= 2) {
    canvasCtx.save();
    canvasCtx.setLineDash([10, 7]);
    canvasCtx.strokeStyle = COLORS.white;
    canvasCtx.lineWidth = 3;
    canvasCtx.beginPath();
    stations.forEach((st, idx) => {
      const cx = mapX(st.phi_deg);
      const cy = mapY(st.raju_newman_ki);
      if (idx === 0) canvasCtx.moveTo(cx, cy);
      else canvasCtx.lineTo(cx, cy);
    });
    canvasCtx.stroke();
    canvasCtx.restore();

    const visibleStations = stations.filter((s) => s.phi_deg <= Math.max(5, phiDeg));
    if (visibleStations.length >= 1) {
      canvasCtx.strokeStyle = COLORS.cyan;
      canvasCtx.lineWidth = 3.5;
      canvasCtx.beginPath();
      visibleStations.forEach((st, idx) => {
        const cx = mapX(st.phi_deg);
        const cy = mapY(st.fieldcraft_ki);
        if (idx === 0) canvasCtx.moveTo(cx, cy);
        else canvasCtx.lineTo(cx, cy);
      });
      canvasCtx.stroke();

      for (const st of visibleStations) {
        const cx = mapX(st.phi_deg);
        const cy = mapY(st.fieldcraft_ki);
        canvasCtx.fillStyle = COLORS.cyan;
        canvasCtx.strokeStyle = COLORS.bg;
        canvasCtx.lineWidth = 2;
        canvasCtx.beginPath();
        canvasCtx.arc(cx, cy, 6.5, 0, TAU);
        canvasCtx.fill();
        canvasCtx.stroke();
      }
    }
  }
  canvasCtx.restore();

  // Numeric y-axis ticks + units
  for (const gk of [460, 500, 540, 580]) {
    stage.drawText(String(gk), px - 12, mapY(gk), {
      size: 16,
      weight: 600,
      color: COLORS.muted,
      align: "right",
      baseline: "middle",
      alpha: cardAlpha,
      family: FONTS.sans,
    });
  }
  drawMathExpr(stage, [M.v("K", { sub: "I", color: COLORS.muted })], px - 78, py + ph * 0.5 - 14, {
    size: 22,
    color: COLORS.muted,
    align: "center",
    alpha: cardAlpha,
    label: "K_I",
  });
  stage.drawText("MPa√mm", px - 78, py + ph * 0.5 + 14, {
    size: 14,
    weight: 600,
    color: COLORS.muted,
    align: "center",
    baseline: "middle",
    alpha: cardAlpha,
    family: FONTS.sans,
  });

  // X-axis ticks + label
  stage.drawText("0°", mapX(0), py + ph + 16, { size: 16, color: COLORS.muted, align: "center", alpha: cardAlpha, family: FONTS.sans });
  stage.drawText("45°", mapX(45), py + ph + 16, { size: 16, color: COLORS.muted, align: "center", alpha: cardAlpha, family: FONTS.sans });
  stage.drawText("90°", mapX(90), py + ph + 16, { size: 16, color: COLORS.muted, align: "center", alpha: cardAlpha, family: FONTS.sans });
  stage.drawText("Front Angle φ (deg)", px + pw * 0.5, py + ph + 44, { size: 18, weight: 600, color: COLORS.muted, align: "center", alpha: cardAlpha, family: FONTS.sans });

  // Bottom Inset: Ring Convergence (Ring 2 muted near-tip, Rings 3-5 Spread)
  const ringAlpha = subAlpha * smoothstep(cues.converging - 0.5, cues.converging + 0.5, t);
  const bx = cardX + 28;
  const by = cardY + 482;
  const bw = cardW - 56;
  const bh = 232;
  ui.drawCard(canvasCtx, bx, by, bw, bh, { alpha: cardAlpha * ringAlpha, border: "rgba(74, 222, 128, 0.36)", bg: "rgba(6, 12, 32, 0.85)" });

  const rings = rajuPlot.deepest_station_rings_2_to_5 || [];
  const outerRings = rings.filter((r) => r.ring >= 3);
  let spread35 = rajuPlot.deepest_ring_spread_pct ?? 0.01;
  if (outerRings.length >= 2) {
    const vals = outerRings.map((r) => r.j);
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
    spread35 = mean > 0 ? ((Math.max(...vals) - Math.min(...vals)) / mean) * 100 : 0;
  }
  const jUnit = rajuPlot.units?.j || "N/mm";

  stage.drawText(`Ring Convergence (φ = 90°) · J (${jUnit})`, bx + 20, by + 20, {
    size: 19,
    weight: 800,
    color: COLORS.white,
    baseline: "top",
    alpha: cardAlpha * ringAlpha,
    family: FONTS.sans,
  });
  stage.drawChip(`Rings 3–5 Spread: ${spread35.toFixed(2)}% (< 1.0%)`, bx + bw - 18, by + 14, {
    align: "right",
    size: 15,
    color: COLORS.emerald,
    dotColor: COLORS.emerald,
    bg: "rgba(74, 222, 128, 0.12)",
    border: "rgba(74, 222, 128, 0.45)",
    alpha: cardAlpha * ringAlpha,
  });

  const barAreaX = bx + 28;
  const barAreaY = by + 80;
  const barAreaW = bw - 56;
  const maxJ = Math.max(1.5, ...rings.map((r) => r.j)) * 1.12;
  const colW = barAreaW / Math.max(1, rings.length);

  rings.forEach((r, idx) => {
    const isNearTip = r.ring === 2;
    const prog = Easing.easeOutCubic(clamp(ringAlpha * 1.3 - idx * 0.12, 0, 1));
    const barW = colW * 0.54;
    const barX = barAreaX + idx * colW + (colW - barW) * 0.5;
    const maxH = 84;
    const barH = maxH * (r.j / maxJ) * prog;
    const barY = barAreaY + maxH - barH;

    canvasCtx.save();
    canvasCtx.globalAlpha *= cardAlpha * ringAlpha * (isNearTip ? 0.55 : 1.0);
    canvasCtx.fillStyle = isNearTip ? "rgba(184, 199, 224, 0.14)" : "rgba(74, 222, 128, 0.25)";
    canvasCtx.strokeStyle = isNearTip ? COLORS.muted : COLORS.emerald;
    canvasCtx.lineWidth = isNearTip ? 2 : 2.5;
    if (isNearTip) canvasCtx.setLineDash([5, 4]);
    canvasCtx.beginPath();
    canvasCtx.roundRect(barX, barY, barW, Math.max(4, barH), [6, 6, 0, 0]);
    canvasCtx.fill();
    canvasCtx.stroke();
    canvasCtx.setLineDash([]);
    canvasCtx.restore();

    stage.drawText(`${r.j.toFixed(3)} ${jUnit}`, barX + barW * 0.5, barY - 12, {
      size: 15,
      weight: 700,
      color: isNearTip ? COLORS.muted : COLORS.emerald,
      align: "center",
      alpha: cardAlpha * ringAlpha * prog * (isNearTip ? 0.72 : 1.0),
      family: FONTS.sans,
    });
    stage.drawText(`Ring ${r.ring}`, barX + barW * 0.5, barAreaY + maxH + 20, {
      size: 17,
      weight: 700,
      color: isNearTip ? "rgba(184,199,224,0.72)" : COLORS.white,
      align: "center",
      alpha: cardAlpha * ringAlpha,
      family: FONTS.sans,
    });
    if (isNearTip) {
      stage.drawText("(near-tip)", barX + barW * 0.5, barAreaY + maxH + 40, {
        size: 13.5,
        weight: 600,
        color: COLORS.muted,
        align: "center",
        alpha: cardAlpha * ringAlpha * 0.78,
        family: FONTS.sans,
      });
    }
  });
}
