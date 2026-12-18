/**
 * Sub-Act 1C · FEA Mesh Divergence, Quarter-Point Elements & SSY
 * Left: Mesh refinement divergence (Peak Tip Stress Coral vs steady SIF K Cyan).
 * Right Phase 1: Three.js 20-node Hex collapsing to quarter-point wedge (mid-side nodes L/2 -> L/4).
 * Right Phase 2: Small-Scale Yielding (K valid) vs Large-Scale Yielding (LEFM breaks down).
 */

export const SUBACT_1C = {
  id: "1C",
  act: "01",
  title: "1C · FEA Mesh Divergence, Quarter-Point Elements & SSY",
  holdSec: 3.0,
  cues: {
    neverConverges: { phrase: "never converges", fallback: 4.0 },
    quarterPoint: { phrase: "quarter-point", fallback: 16.0 },
    ssy: { phrase: "small-scale yielding", fallback: 24.5 },
    breaksDown: { phrase: "breaks down", fallback: 30.8 },
  },
  sfx: [
    { cue: "neverConverges", sfx: "data_tick", gain: 0.74 },
    { cue: "quarterPoint", sfx: "click", gain: 0.76 },
    { cue: "breaksDown", sfx: "sub_drop", gain: 0.75 },
  ],
};

function buildScene1C(THREE, HEX, lerp) {
  const scene = new THREE.Scene();
  const group = new THREE.Group();
  scene.add(group);

  // Build dynamic 8-corner + 12-midside Hex20 wireframe & node spheres
  // Local coordinates: x in [-1.5, +1.5] (tip at -1.5), y in [-1.0, +1.0], z in [-1.1, +1.1]
  const linePositions = new Float32Array(12 * 2 * 3); // 12 edges
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute("position", new THREE.BufferAttribute(linePositions, 3));
  const wireLines = new THREE.LineSegments(
    lineGeo,
    new THREE.LineBasicMaterial({ color: HEX.cyan, transparent: true, opacity: 0.85 })
  );
  group.add(wireLines);

  // Translucent shaded faces (6 quads = 12 tris)
  const facePos = new Float32Array(8 * 3);
  const faceGeo = new THREE.BufferGeometry();
  faceGeo.setAttribute("position", new THREE.BufferAttribute(facePos, 3));
  faceGeo.setIndex([
    0, 1, 2, 0, 2, 3, // back
    4, 6, 5, 4, 7, 6, // front
    0, 4, 5, 0, 5, 1, // bottom
    3, 2, 6, 3, 6, 7, // top
    0, 3, 7, 0, 7, 4, // left (tip face)
    1, 5, 6, 1, 6, 2, // right
  ]);
  const mesh = new THREE.Mesh(
    faceGeo,
    new THREE.MeshBasicMaterial({
      color: HEX.blockFill,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  group.add(mesh);

  // Tip edge highlight along collapsed left edge
  const tipGeo = new THREE.BufferGeometry();
  tipGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(6), 3));
  const tipLine = new THREE.Line(
    tipGeo,
    new THREE.LineBasicMaterial({ color: HEX.coral, transparent: true, opacity: 1.0 })
  );
  group.add(tipLine);

  // Corner node spheres (8)
  const cornerSpheres = [];
  const cGeo = new THREE.SphereGeometry(0.068, 12, 12);
  for (let i = 0; i < 8; i++) {
    const isTip = i === 0 || i === 3 || i === 4 || i === 7;
    const sp = new THREE.Mesh(cGeo, new THREE.MeshBasicMaterial({ color: isTip ? HEX.coral : HEX.cyan }));
    group.add(sp);
    cornerSpheres.push(sp);
  }

  // 4 radial mid-side nodes along top/bottom x-edges (shift from L/2 -> L/4)
  const midSpheres = [];
  const mGeo = new THREE.SphereGeometry(0.09, 14, 14);
  for (let i = 0; i < 4; i++) {
    const sp = new THREE.Mesh(mGeo, new THREE.MeshBasicMaterial({ color: HEX.yellow }));
    group.add(sp);
    midSpheres.push(sp);
  }

  // Other 8 mid-side nodes (subtle smaller Cyan)
  const otherMidSpheres = [];
  const omGeo = new THREE.SphereGeometry(0.052, 10, 10);
  for (let i = 0; i < 8; i++) {
    const sp = new THREE.Mesh(omGeo, new THREE.MeshBasicMaterial({ color: HEX.cyan, transparent: true, opacity: 0.72 }));
    group.add(sp);
    otherMidSpheres.push(sp);
  }

  function updateMorph(collapseP, qpP) {
    const xL = -1.5;
    const xR = 1.5;
    const yTip = lerp(1.0, 0.0, collapseP);
    const yFar = 1.0;
    const zH = 1.05;

    // 8 corners: 0..3 at z=-zH, 4..7 at z=+zH
    const corners = [
      [xL, -yTip, -zH], // 0 tip-bot-back
      [xR, -yFar, -zH], // 1 far-bot-back
      [xR,  yFar, -zH], // 2 far-top-back
      [xL,  yTip, -zH], // 3 tip-top-back
      [xL, -yTip,  zH], // 4 tip-bot-front
      [xR, -yFar,  zH], // 5 far-bot-front
      [xR,  yFar,  zH], // 6 far-top-front
      [xL,  yTip,  zH], // 7 tip-top-front
    ];

    corners.forEach((c, i) => {
      facePos[i * 3] = c[0];
      facePos[i * 3 + 1] = c[1];
      facePos[i * 3 + 2] = c[2];
      cornerSpheres[i].position.set(c[0], c[1], c[2]);
    });
    faceGeo.attributes.position.needsUpdate = true;

    const edges = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ];
    edges.forEach(([a, b], idx) => {
      const ca = corners[a];
      const cb = corners[b];
      linePositions[idx * 6] = ca[0];
      linePositions[idx * 6 + 1] = ca[1];
      linePositions[idx * 6 + 2] = ca[2];
      linePositions[idx * 6 + 3] = cb[0];
      linePositions[idx * 6 + 4] = cb[1];
      linePositions[idx * 6 + 5] = cb[2];
    });
    lineGeo.attributes.position.needsUpdate = true;

    // Collapsed tip line
    const tipArr = tipGeo.attributes.position.array;
    tipArr[0] = xL; tipArr[1] = 0; tipArr[2] = -zH;
    tipArr[3] = xL; tipArr[4] = 0; tipArr[5] = zH;
    tipGeo.attributes.position.needsUpdate = true;

    // 4 radial mid-side nodes: edges (0->1), (3->2), (4->5), (7->6)
    const radialPairs = [[0, 1], [3, 2], [4, 5], [7, 6]];
    const uShift = lerp(0.5, 0.25, qpP);
    radialPairs.forEach(([a, b], i) => {
      const ca = corners[a];
      const cb = corners[b];
      midSpheres[i].position.set(
        lerp(ca[0], cb[0], uShift),
        lerp(ca[1], cb[1], uShift),
        lerp(ca[2], cb[2], uShift)
      );
    });

    const otherPairs = [[1, 2], [3, 0], [5, 6], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
    otherPairs.forEach(([a, b], i) => {
      const ca = corners[a];
      const cb = corners[b];
      otherMidSpheres[i].position.set(
        (ca[0] + cb[0]) * 0.5,
        (ca[1] + cb[1]) * 0.5,
        (ca[2] + cb[2]) * 0.5
      );
    });

    return {
      tipFront: new THREE.Vector3(xL, 0, zH),
      qpFrontTop: midSpheres[3].position.clone(),
    };
  }

  return { scene, group, updateMorph };
}

let cached = null;

export function renderSubAct1C(ctx, state) {
  const { stage, c: canvasCtx, three, theme, ui, math, motion } = ctx;
  const { COLORS, HEX, FONTS } = theme;
  const { M, drawMathExpr } = math;
  const { TAU, clamp, lerp, smoothstep, smootherstep } = motion;
  const { t, localT, alpha: subAlpha, cues } = state;

  if (!cached) {
    cached = buildScene1C(three.THREE, HEX, lerp);
  }
  const { scene, group, updateMorph } = cached;

  // Phase 1 (Hex20 -> Quarter-Point Wedge) vs Phase 2 (SSY vs LSY)
  const phase2Blend = smoothstep(cues.ssy - 0.6, cues.ssy + 0.8, t);
  const phase1Alpha = subAlpha * (1 - phase2Blend);
  const phase2Alpha = subAlpha * phase2Blend;

  const collapseProg = smootherstep(0, 1, clamp((localT - 6.5) / 4.2, 0, 1));
  const qpProg = smootherstep(0, 1, clamp((t - cues.quarterPoint) / 1.5, 0, 1));

  let projNodes = null;
  if (phase1Alpha > 0.02) {
    const localPts = updateMorph(collapseProg, qpProg);
    group.position.set(2.38, 0.72, 0);
    group.rotation.x = 0.42 + 0.02 * Math.sin(localT * 0.35);
    group.rotation.y = -0.52 + 0.04 * Math.cos(localT * 0.25);
    group.scale.setScalar(0.76);

    three.camera.position.set(0, 1.0, 9.2);
    three.camera.lookAt(0, 0, 0);
    three.render(scene);

    const wTip = localPts.tipFront.clone();
    const wQp = localPts.qpFrontTop.clone();
    group.localToWorld(wTip);
    group.localToWorld(wQp);
    projNodes = {
      tipScreen: three.projectVec(wTip),
      qpScreen: three.projectVec(wQp),
    };
  } else {
    three.clear();
  }

  // Header & Legend Chip
  const headAlpha = subAlpha * smoothstep(0.0, 0.55, localT);
  ui.drawActHeader(stage, "ACT 01 · NUMERICAL REALITY & YIELDING", "Mesh Divergence, Quarter-Point Elements & SSY", headAlpha);
  ui.drawLegendChip(stage, "Yellow = Quarter-Point (L/4)", COLORS.yellow, subAlpha * smoothstep(cues.quarterPoint - 1.5, cues.quarterPoint, t) * (1 - phase2Blend));
  ui.drawLegendChip(stage, "Coral = Plasticity / LEFM Limit", COLORS.coral, phase2Alpha);

  // =========================================================================
  // LEFT PANEL: Mesh Refinement Plot (Diverging Stress vs Flat K)
  // =========================================================================
  const leftX = stage.safe.left;
  const leftY = stage.safe.top + 106;
  const leftW = 790;
  const leftH = 746;
  const cardAlpha = subAlpha * smoothstep(0.25, 0.85, localT);

  ui.drawCard(canvasCtx, leftX, leftY, leftW, leftH, { alpha: cardAlpha, border: "rgba(128, 238, 255, 0.34)" });
  stage.drawText("FEA Mesh-Refinement Behavior", leftX + 28, leftY + 24, {
    size: 26,
    weight: 800,
    color: COLORS.white,
    baseline: "top",
    alpha: cardAlpha,
    family: FONTS.sans,
    role: "heading",
  });

  // Plot legend chips cleanly above grid
  stage.drawChip("Coral: Peak Tip Stress", leftX + 28, leftY + 68, {
    size: 15,
    padX: 13,
    padY: 6,
    color: COLORS.coral,
    dotColor: COLORS.coral,
    bg: "rgba(8,15,40,0.8)",
    border: "rgba(255,145,123,0.4)",
    alpha: cardAlpha,
    family: FONTS.sans,
  });
  stage.drawChip("Cyan: Extracted SIF (K)", leftX + 332, leftY + 68, {
    size: 15,
    padX: 13,
    padY: 6,
    color: COLORS.cyan,
    dotColor: COLORS.cyan,
    bg: "rgba(8,15,40,0.8)",
    border: "rgba(128,238,255,0.4)",
    alpha: cardAlpha,
    family: FONTS.sans,
  });

  const px = leftX + 104;
  const py = leftY + 126;
  const pw = leftW - 142;
  const ph = 468;
  const traceP = smoothstep(cues.neverConverges - 1.5, cues.neverConverges + 3.2, t);

  const mapX = (u) => px + u * pw; // u in [0..1] representing 1x..16x refinement
  const mapY = (v) => py + ph - (v / 4.2) * ph;

  canvasCtx.save();
  canvasCtx.globalAlpha *= cardAlpha;
  canvasCtx.strokeStyle = "rgba(184, 199, 224, 0.14)";
  canvasCtx.lineWidth = 1;
  for (const gx of [0.25, 0.5, 0.75, 1.0]) {
    canvasCtx.beginPath();
    canvasCtx.moveTo(mapX(gx), py);
    canvasCtx.lineTo(mapX(gx), py + ph);
    canvasCtx.stroke();
  }
  for (const gy of [1, 2, 3, 4]) {
    canvasCtx.beginPath();
    canvasCtx.moveTo(px, mapY(gy));
    canvasCtx.lineTo(px + pw, mapY(gy));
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

  // Flat Cyan SIF (K) curve at y = 1.0
  const nPts = 64;
  const nDraw = Math.max(2, Math.floor(nPts * traceP));
  if (traceP > 0.02) {
    canvasCtx.beginPath();
    for (let i = 0; i < nDraw; i++) {
      const u = i / (nPts - 1);
      const val = 1.0 + 0.08 * Math.exp(-u * 6.5);
      const cx = mapX(u);
      const cy = mapY(val);
      if (i === 0) canvasCtx.moveTo(cx, cy);
      else canvasCtx.lineTo(cx, cy);
    }
    canvasCtx.strokeStyle = COLORS.cyan;
    canvasCtx.lineWidth = 4;
    canvasCtx.stroke();

    // Diverging Coral Peak Tip Stress curve: climbs as 1 * 2^(2u) -> 4.0+
    canvasCtx.beginPath();
    for (let i = 0; i < nDraw; i++) {
      const u = i / (nPts - 1);
      const val = Math.min(4.15, 1.0 * Math.pow(2.0, u * 2.04));
      const cx = mapX(u);
      const cy = mapY(val);
      if (i === 0) canvasCtx.moveTo(cx, cy);
      else canvasCtx.lineTo(cx, cy);
    }
    canvasCtx.strokeStyle = COLORS.coral;
    canvasCtx.lineWidth = 4.5;
    canvasCtx.stroke();

    // Endpoint markers
    const uEnd = (nDraw - 1) / (nPts - 1);
    const kEnd = 1.0 + 0.08 * Math.exp(-uEnd * 6.5);
    const sEnd = Math.min(4.15, 1.0 * Math.pow(2.0, uEnd * 2.04));
    for (const [val, col] of [[kEnd, COLORS.cyan], [sEnd, COLORS.coral]]) {
      canvasCtx.fillStyle = col;
      canvasCtx.beginPath();
      canvasCtx.arc(mapX(uEnd), mapY(val), 7, 0, TAU);
      canvasCtx.fill();
    }
  }
  canvasCtx.restore();

  // Ticks & axis labels
  for (const [u, lbl] of [[0, "1×"], [0.25, "2×"], [0.5, "4×"], [0.75, "8×"], [1.0, "16×"]]) {
    stage.drawText(lbl, mapX(u), py + ph + 16, { size: 16, weight: 600, color: COLORS.muted, align: "center", alpha: cardAlpha, family: FONTS.sans });
  }
  for (const gy of [1, 2, 3, 4]) {
    stage.drawText(`${gy}×`, px - 14, mapY(gy), { size: 16, weight: 600, color: COLORS.muted, align: "right", baseline: "middle", alpha: cardAlpha, family: FONTS.sans });
  }
  stage.drawText("Mesh Refinement (1 / h)", px + pw * 0.5, py + ph + 46, {
    size: 19,
    weight: 600,
    color: COLORS.muted,
    align: "center",
    alpha: cardAlpha,
    family: FONTS.sans,
  });
  stage.drawText("Norm.", px - 56, py + ph * 0.5, {
    size: 18,
    weight: 600,
    color: COLORS.muted,
    align: "center",
    alpha: cardAlpha,
    family: FONTS.sans,
  });

  if (traceP > 0.7) {
    const lblA = cardAlpha * smoothstep(0.7, 0.95, traceP);
    stage.drawText("Diverges (σ → ∞)", mapX(0.84), mapY(3.88), {
      size: 18,
      weight: 800,
      color: COLORS.coral,
      align: "right",
      alpha: lblA,
      family: FONTS.sans,
    });
    stage.drawText("K Converges Steady", mapX(0.95), mapY(1.28), {
      size: 18,
      weight: 800,
      color: COLORS.cyan,
      align: "right",
      alpha: lblA,
      family: FONTS.sans,
    });
  }

  stage.drawChip("Single-point tip stress fails; extract K via energy or singular elements", leftX + leftW * 0.5, leftY + leftH - 58, {
    align: "center",
    size: 17,
    weight: 700,
    color: COLORS.white,
    dotColor: COLORS.cyan,
    bg: "rgba(10, 18, 46, 0.85)",
    border: "rgba(128, 238, 255, 0.30)",
    alpha: cardAlpha,
    family: FONTS.sans,
  });

  // =========================================================================
  // RIGHT PANEL (Phase 1: Hex20 -> Quarter-Point Wedge | Phase 2: SSY vs LSY)
  // =========================================================================
  const rightX = leftX + leftW + 28;
  const rightW = stage.safe.right - rightX;
  const rightY = leftY;
  const rightH = leftH;

  if (phase1Alpha > 0.02) {
    // Hollow top window for Three.js + darker bottom schematic card
    ui.drawCard(canvasCtx, rightX, rightY, rightW, rightH, {
      alpha: phase1Alpha,
      bg: "rgba(8, 15, 40, 0.16)",
      border: "rgba(255, 212, 88, 0.38)",
    });
    ui.drawCard(canvasCtx, rightX, rightY, rightW, 82, {
      alpha: phase1Alpha,
      bg: "rgba(8, 15, 40, 0.82)",
      border: null,
    });

    stage.drawText("Quarter-Point Singular Element (Hex20 → Wedge)", rightX + 26, rightY + 24, {
      size: 24,
      weight: 800,
      color: COLORS.white,
      baseline: "top",
      alpha: phase1Alpha,
      family: FONTS.sans,
      role: "heading",
    });

    if (projNodes) {
      if (collapseProg > 0.55 && projNodes.tipScreen.visible) {
        stage.drawText("Collapsed Tip Edge", projNodes.tipScreen.x - 16, projNodes.tipScreen.y + 34, {
          size: 17,
          weight: 700,
          color: COLORS.coral,
          align: "right",
          alpha: phase1Alpha * smoothstep(0.55, 0.9, collapseProg),
          family: FONTS.sans,
        });
      }
      if (projNodes.qpScreen.visible) {
        const qpLabel = qpProg > 0.5 ? "Mid-Side Nodes → L/4" : "Mid-Side Nodes (L/2)";
        stage.drawText(qpLabel, projNodes.qpScreen.x + 16, projNodes.qpScreen.y - 24, {
          size: 18,
          weight: 800,
          color: COLORS.yellow,
          align: "left",
          alpha: phase1Alpha,
          family: FONTS.sans,
        });
      }
    }

    // Bottom 2D cross-section & math card inside right panel
    const botY = rightY + 462;
    const botH = rightH - 462;
    ui.drawCard(canvasCtx, rightX, botY, rightW, botH, {
      alpha: phase1Alpha,
      bg: "rgba(8, 15, 40, 0.88)",
      border: "rgba(255, 212, 88, 0.30)",
    });

    // 2D Wedge Edge Cross-Section illustrating L/2 -> L/4 slide
    const wx0 = rightX + 90;
    const wx1 = rightX + rightW - 90;
    const wy = botY + 72;
    const wLen = wx1 - wx0;
    const nodeX = lerp(wx0 + wLen * 0.5, wx0 + wLen * 0.25, qpProg);

    canvasCtx.save();
    canvasCtx.globalAlpha *= phase1Alpha;
    // Wedge triangle edges
    canvasCtx.fillStyle = "rgba(128, 238, 255, 0.09)";
    canvasCtx.strokeStyle = COLORS.cyan;
    canvasCtx.lineWidth = 2.5;
    canvasCtx.beginPath();
    canvasCtx.moveTo(wx0, wy);
    canvasCtx.lineTo(wx1, wy - 44);
    canvasCtx.lineTo(wx1, wy + 44);
    canvasCtx.closePath();
    canvasCtx.fill();
    canvasCtx.stroke();

    // Ghost L/2 marker once shifted
    if (qpProg > 0.1) {
      canvasCtx.setLineDash([4, 4]);
      canvasCtx.strokeStyle = "rgba(184, 199, 224, 0.45)";
      canvasCtx.beginPath();
      canvasCtx.moveTo(wx0 + wLen * 0.5, wy - 24);
      canvasCtx.lineTo(wx0 + wLen * 0.5, wy + 24);
      canvasCtx.stroke();
      canvasCtx.setLineDash([]);
    }

    // Tip node & Quarter-point nodes
    canvasCtx.fillStyle = COLORS.coral;
    canvasCtx.beginPath();
    canvasCtx.arc(wx0, wy, 7, 0, TAU);
    canvasCtx.fill();

    const ny = lerp(0, 22, qpProg > 0.5 ? 0.5 : 1.0);
    const nodeYTop = wy - (nodeX - wx0) / wLen * 44;
    const nodeYBot = wy + (nodeX - wx0) / wLen * 44;
    for (const yy of [nodeYTop, nodeYBot]) {
      canvasCtx.fillStyle = COLORS.yellow;
      canvasCtx.strokeStyle = COLORS.bg;
      canvasCtx.lineWidth = 2;
      canvasCtx.beginPath();
      canvasCtx.arc(nodeX, yy, 8, 0, TAU);
      canvasCtx.fill();
      canvasCtx.stroke();
    }
    canvasCtx.restore();

    stage.drawText("r = 0", wx0, wy + 26, { size: 16, weight: 700, color: COLORS.coral, align: "center", alpha: phase1Alpha, family: FONTS.sans });
    stage.drawText(qpProg > 0.5 ? "L / 4" : "L / 2", nodeX, nodeYTop - 22, { size: 17, weight: 800, color: COLORS.yellow, align: "center", alpha: phase1Alpha, family: FONTS.sans });
    stage.drawText("L", wx1 + 14, wy, { size: 16, weight: 700, color: COLORS.cyan, align: "left", baseline: "middle", alpha: phase1Alpha, family: FONTS.sans });

    drawMathExpr(
      stage,
      [
        M.v("u"),
        M.op("("),
        M.v("r"),
        M.op(")"),
        M.op("∝"),
        M.sqrt([M.v("r")]),
        M.op("   ⇒   "),
        M.v("ε"),
        M.op("("),
        M.v("r"),
        M.op(")"),
        M.op("∝"),
        M.frac([M.num("1")], [M.sqrt([M.v("r")])]),
      ],
      rightX + rightW * 0.5,
      botY + botH - 64,
      { size: 32, color: COLORS.white, alpha: phase1Alpha, label: "u(r) ~ sqrt(r) => eps(r) ~ 1/sqrt(r)" }
    );
  }

  // Phase 2: Small-Scale Yielding (SSY) vs Large-Scale Yielding (LSY)
  if (phase2Alpha > 0.02) {
    ui.drawCard(canvasCtx, rightX, rightY, rightW, rightH, {
      alpha: phase2Alpha,
      bg: COLORS.cardBgDark,
      border: "rgba(255, 145, 123, 0.42)",
    });

    stage.drawText("Yielding Limit: SSY vs. LSY", rightX + 28, rightY + 24, {
      size: 26,
      weight: 800,
      color: COLORS.white,
      baseline: "top",
      alpha: phase2Alpha,
      family: FONTS.sans,
      role: "heading",
    });

    const boxX = rightX + 28;
    const boxW = rightW - 56;
    const ssyY = rightY + 86;
    const boxH = 278;
    const lsyY = ssyY + boxH + 22;

    // --- Box 1: Small-Scale Yielding (SSY) ---
    ui.drawCard(canvasCtx, boxX, ssyY, boxW, boxH, {
      alpha: phase2Alpha,
      bg: "rgba(10, 20, 48, 0.85)",
      border: "rgba(74, 222, 128, 0.42)",
    });
    stage.drawText("Small-Scale Yielding (SSY)", boxX + 22, ssyY + 20, {
      size: 22,
      weight: 800,
      color: COLORS.emerald,
      baseline: "top",
      alpha: phase2Alpha,
      family: FONTS.sans,
    });
    stage.drawChip("Plastic Zone ≪ a · K Valid", boxX + boxW - 20, ssyY + 14, {
      align: "right",
      size: 16,
      color: COLORS.emerald,
      dotColor: COLORS.emerald,
      bg: "rgba(74, 222, 128, 0.14)",
      border: "rgba(74, 222, 128, 0.45)",
      alpha: phase2Alpha,
      family: FONTS.sans,
    });

    const tipX1 = boxX + 220;
    const tipY1 = ssyY + 160;
    canvasCtx.save();
    canvasCtx.globalAlpha *= phase2Alpha;
    // Cyan K-dominant annulus
    canvasCtx.strokeStyle = COLORS.cyan;
    canvasCtx.lineWidth = 2.5;
    canvasCtx.setLineDash([7, 5]);
    canvasCtx.beginPath();
    canvasCtx.arc(tipX1, tipY1, 92, 0, TAU);
    canvasCtx.stroke();
    canvasCtx.setLineDash([]);
    // Tiny Coral plastic zone
    canvasCtx.fillStyle = "rgba(255, 145, 123, 0.38)";
    canvasCtx.strokeStyle = COLORS.coral;
    canvasCtx.lineWidth = 2;
    canvasCtx.beginPath();
    canvasCtx.ellipse(tipX1 + 14, tipY1, 24, 18, 0, 0, TAU);
    canvasCtx.fill();
    canvasCtx.stroke();
    // Crack line
    canvasCtx.strokeStyle = COLORS.white;
    canvasCtx.lineWidth = 3.5;
    canvasCtx.beginPath();
    canvasCtx.moveTo(boxX + 36, tipY1);
    canvasCtx.lineTo(tipX1, tipY1);
    canvasCtx.stroke();
    canvasCtx.restore();

    stage.drawText("K-Dominant Annulus", tipX1 + 124, tipY1 - 24, {
      size: 19,
      weight: 700,
      color: COLORS.cyan,
      alpha: phase2Alpha,
      family: FONTS.sans,
    });
    stage.drawText("Tiny Plastic Zone", tipX1 + 124, tipY1 + 14, {
      size: 18,
      weight: 600,
      color: COLORS.coral,
      alpha: phase2Alpha,
      family: FONTS.sans,
    });

    // --- Box 2: Large-Scale Yielding (LSY) ---
    const lsyExpand = smootherstep(0, 1, clamp((t - cues.breaksDown) / 1.4, 0, 1));
    ui.drawCard(canvasCtx, boxX, lsyY, boxW, boxH, {
      alpha: phase2Alpha,
      bg: "rgba(24, 14, 38, 0.85)",
      border: "rgba(255, 145, 123, 0.55)",
    });
    stage.drawText("Large-Scale Yielding (LSY)", boxX + 22, lsyY + 20, {
      size: 22,
      weight: 800,
      color: COLORS.coral,
      baseline: "top",
      alpha: phase2Alpha,
      family: FONTS.sans,
    });
    stage.drawChip("LEFM Breaks Down → Need J", boxX + boxW - 20, lsyY + 14, {
      align: "right",
      size: 16,
      color: COLORS.coral,
      dotColor: COLORS.coral,
      bg: "rgba(255, 145, 123, 0.14)",
      border: "rgba(255, 145, 123, 0.50)",
      alpha: phase2Alpha * (0.45 + 0.55 * lsyExpand),
      family: FONTS.sans,
    });

    const tipX2 = boxX + 220;
    const tipY2 = lsyY + 160;
    const pzRx = lerp(34, 118, lsyExpand);
    const pzRy = lerp(24, 82, lsyExpand);
    canvasCtx.save();
    canvasCtx.globalAlpha *= phase2Alpha;
    // Fading broken K-annulus
    canvasCtx.strokeStyle = `rgba(128, 238, 255, ${lerp(0.65, 0.18, lsyExpand)})`;
    canvasCtx.lineWidth = 2;
    canvasCtx.setLineDash([5, 9]);
    canvasCtx.beginPath();
    canvasCtx.arc(tipX2, tipY2, 92, 0, TAU);
    canvasCtx.stroke();
    canvasCtx.setLineDash([]);
    // Expanding Coral plastic zone engulfing K-annulus
    canvasCtx.fillStyle = `rgba(255, 145, 123, ${lerp(0.32, 0.48, lsyExpand)})`;
    canvasCtx.strokeStyle = COLORS.coral;
    canvasCtx.lineWidth = 2.8;
    canvasCtx.beginPath();
    canvasCtx.ellipse(tipX2 + 24, tipY2, pzRx, pzRy, 0, 0, TAU);
    canvasCtx.fill();
    canvasCtx.stroke();
    // Crack line
    canvasCtx.strokeStyle = COLORS.white;
    canvasCtx.lineWidth = 3.5;
    canvasCtx.beginPath();
    canvasCtx.moveTo(boxX + 36, tipY2);
    canvasCtx.lineTo(tipX2, tipY2);
    canvasCtx.stroke();
    canvasCtx.restore();

    stage.drawText("Plastic Zone Overwhelms Tip", tipX2 + 164, tipY2 - 14, {
      size: 19,
      weight: 800,
      color: COLORS.coral,
      alpha: phase2Alpha * (0.4 + 0.6 * lsyExpand),
      family: FONTS.sans,
    });
    stage.drawText("1/√r field is no longer valid", tipX2 + 164, tipY2 + 18, {
      size: 17,
      weight: 600,
      color: COLORS.muted,
      alpha: phase2Alpha * (0.4 + 0.6 * lsyExpand),
      family: FONTS.sans,
    });

    // Bottom transition prompt inside right panel
    drawMathExpr(
      stage,
      [
        M.v("r", { sub: "p" }),
        M.op("≈"),
        M.frac([M.num("1")], [M.num("2"), M.v("π")]),
        M.op("("),
        M.frac([M.v("K")], [M.v("σ", { sub: "ys" })]),
        M.op(")", { sup: "2" }),
      ],
      rightX + rightW * 0.5,
      rightY + rightH - 38,
      { size: 26, color: COLORS.muted, alpha: phase2Alpha, label: "r_p ~ (1/2pi)(K/sigma_ys)^2" }
    );
  }
}
