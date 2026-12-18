/**
 * Sub-Act 0A · The Real Engineering Question
 * Welded pressure vessel inspection flaw -> split to API 579 Option 3 FAD preview.
 */

export const SUBACT_0A = {
  id: "0A",
  act: "00",
  title: "0A · The Real Engineering Question",
  holdSec: 3.0,
  cues: {
    crack: { phrase: "crack", fallback: 1.1 },
    millions: { phrase: "millions", fallback: 6.6 },
    ffs: { phrase: "fitness-for-service", fallback: 16.0 },
  },
  sfx: [
    { cue: "crack", sfx: "sub_drop", gain: 0.72 },
    { cue: "millions", sfx: "data_tick", gain: 0.75 },
    { cue: "ffs", sfx: "whoosh", gain: 0.72 },
  ],
};

function buildScene0A(THREE, HEX, lerp) {
  const scene = new THREE.Scene();
  const group = new THREE.Group();
  scene.add(group);

  const R = 3.2;
  const L = 7.4;
  const aStart = -Math.PI * 0.42;
  const aEnd = Math.PI * 0.42;

  const shellGeo = new THREE.CylinderGeometry(R, R, L, 64, 14, true, aStart, aEnd - aStart);
  shellGeo.rotateZ(Math.PI / 2);
  group.add(
    new THREE.Mesh(
      shellGeo,
      new THREE.MeshBasicMaterial({
        color: HEX.shellFill,
        transparent: true,
        opacity: 0.48,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    )
  );

  // Wireframe grid lines hugging exact cylinder OD
  const wireMat = new THREE.LineBasicMaterial({ color: HEX.cyan, transparent: true, opacity: 0.45 });
  const nAx = 16;
  const nCirc = 18;
  for (let i = 0; i <= nAx; i++) {
    const x = lerp(-L / 2, L / 2, i / nAx);
    const pts = [];
    for (let j = 0; j <= 64; j++) {
      const th = lerp(aStart, aEnd, j / 64);
      pts.push(new THREE.Vector3(x, R * Math.cos(th), R * Math.sin(th)));
    }
    group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireMat));
  }
  for (let j = 0; j <= nCirc; j++) {
    const th = lerp(aStart, aEnd, j / nCirc);
    const pts = [
      new THREE.Vector3(-L / 2, R * Math.cos(th), R * Math.sin(th)),
      new THREE.Vector3(L / 2, R * Math.cos(th), R * Math.sin(th)),
    ];
    group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireMat));
  }

  // Circumferential weld seam band flush with cylinder OD
  const weldPts1 = [];
  const weldPts2 = [];
  for (let j = 0; j <= 64; j++) {
    const th = lerp(aStart, aEnd, j / 64);
    const rr = R + 0.005;
    weldPts1.push(new THREE.Vector3(-0.22, rr * Math.cos(th), rr * Math.sin(th)));
    weldPts2.push(new THREE.Vector3(0.22, rr * Math.cos(th), rr * Math.sin(th)));
  }
  const weldMat = new THREE.LineBasicMaterial({ color: HEX.yellow, transparent: true, opacity: 0.72 });
  group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(weldPts1), weldMat));
  group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(weldPts2), weldMat));

  // Conformal Coral surface crack along the weld toe (x = 0.22):
  // Surface mouth sits flush on OD (R + 0.004) with slight axial slit opening, penetrating radially inward
  const nCrack = 48;
  const crackTipPts = [];
  const crackMouthLeft = [];
  const crackMouthRight = [];
  const ribVerts = [];
  const ribIndices = [];

  for (let k = 0; k <= nCrack; k++) {
    const u = k / nCrack;
    const phi = u * Math.PI;
    const th = lerp(-0.26, 0.26, u);
    const env = Math.sin(phi);
    const depth = 0.24 * env;
    const halfOpen = 0.022 * env;
    const rSurf = R + 0.004;
    const rTip = R - depth;

    const pL = new THREE.Vector3(0.22 - halfOpen, rSurf * Math.cos(th), rSurf * Math.sin(th));
    const pR = new THREE.Vector3(0.22 + halfOpen, rSurf * Math.cos(th), rSurf * Math.sin(th));
    const pT = new THREE.Vector3(0.22, rTip * Math.cos(th), rTip * Math.sin(th));

    crackMouthLeft.push(pL);
    crackMouthRight.push(pR);
    crackTipPts.push(pT);

    // Build two smooth V-groove crack faces conforming to the cylinder curvature
    ribVerts.push(pL.x, pL.y, pL.z, pT.x, pT.y, pT.z, pR.x, pR.y, pR.z);
    if (k < nCrack) {
      const a = k * 3;
      const b = (k + 1) * 3;
      ribIndices.push(a, a + 1, b, a + 1, b + 1, b);
      ribIndices.push(a + 2, a + 1, b + 2, a + 1, b + 1, b + 2);
    }
  }

  const crackGeo = new THREE.BufferGeometry();
  crackGeo.setAttribute("position", new THREE.Float32BufferAttribute(ribVerts, 3));
  crackGeo.setIndex(ribIndices);
  const crackMesh = new THREE.Mesh(
    crackGeo,
    new THREE.MeshBasicMaterial({ color: HEX.coral, transparent: true, opacity: 0.62, side: THREE.DoubleSide })
  );
  crackMesh.name = "crackMesh0A";
  group.add(crackMesh);

  const edgeMat = new THREE.LineBasicMaterial({ color: HEX.coral, transparent: true, opacity: 0.98 });
  group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(crackMouthLeft), edgeMat));
  group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(crackMouthRight), edgeMat));
  group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(crackTipPts), edgeMat));

  return { scene, group, R };
}

let cached = null;

export function renderSubAct0A(ctx, state) {
  const { stage, c: canvasCtx, three, data, theme, ui, motion } = ctx;
  const { COLORS, HEX, FONTS } = theme;
  const { TAU, clamp, lerp, smoothstep, smootherstep } = motion;
  const { t, localT, alpha: subAlpha, cues } = state;

  if (!cached) {
    cached = buildScene0A(three.THREE, HEX, lerp);
  }
  const { scene, group, R } = cached;

  const zoomCue = clamp((t - cues.crack) / 3.2, 0, 1);
  const splitProg = clamp((t - cues.ffs) / 1.45, 0, 1);
  const zoomP = smootherstep(0, 1, zoomCue);
  const splitP = smootherstep(0, 1, splitProg);

  group.position.x = lerp(0.0, -2.55, splitP);
  group.position.y = lerp(-2.45, -2.4, splitP);
  group.rotation.x = lerp(0.44, 0.34, zoomP) + Math.sin(localT * 0.35) * 0.025;
  group.rotation.y = lerp(-0.36, -0.18, splitP) + Math.cos(localT * 0.25) * 0.02;

  three.camera.position.set(lerp(0.0, 0.2, splitP), lerp(1.75, 1.45, zoomP), lerp(7.8, 5.9, zoomP) + splitP * 1.1);
  three.camera.lookAt(0, 0.35, 0);

  const crackObj = group.getObjectByName("crackMesh0A");
  if (crackObj) {
    crackObj.material.opacity = 0.50 + 0.24 * Math.sin(localT * 3.4);
  }
  three.render(scene);

  const crackWorld = new three.THREE.Vector3(0.22, R + 0.004, 0.0);
  group.localToWorld(crackWorld);
  const crackScreen = three.projectVec(crackWorld);

  // First-use legend chip (top right)
  ui.drawLegendChip(stage, "Coral = Flaw / Plasticity", COLORS.coral, subAlpha * smoothstep(cues.crack, cues.crack + 0.8, t));

  // Top-left context kicker
  ui.drawActHeader(stage, "FIELD INSPECTION · WELDED PRESSURE VESSEL", null, subAlpha * smoothstep(0.15, 0.7, localT));

  // Leader callout pointing to 3D crack on vessel wall
  const calloutAlpha = subAlpha * smoothstep(cues.crack, cues.crack + 0.55, t) * (1 - 0.15 * splitProg);
  if (calloutAlpha > 0.02 && crackScreen.visible) {
    const cx = clamp(crackScreen.x, stage.safe.left + 80, stage.W * 0.48);
    const cy = clamp(crackScreen.y, stage.safe.top + 130, stage.H * 0.65);
    const lx = clamp(cx + 18, stage.safe.left + 40, stage.W * 0.42);
    const ly = cy - 124;
    canvasCtx.save();
    canvasCtx.globalAlpha *= calloutAlpha;
    canvasCtx.strokeStyle = COLORS.coral;
    canvasCtx.lineWidth = 2.5;
    canvasCtx.beginPath();
    canvasCtx.moveTo(cx, cy);
    canvasCtx.lineTo(lx - 8, ly + 12);
    canvasCtx.stroke();
    canvasCtx.fillStyle = COLORS.coral;
    canvasCtx.beginPath();
    canvasCtx.arc(cx, cy, 6, 0, TAU);
    canvasCtx.fill();
    canvasCtx.restore();

    stage.drawText("Surface Weld Flaw", lx, ly, {
      size: 24,
      weight: 800,
      color: COLORS.coral,
      align: "left",
      baseline: "middle",
      alpha: calloutAlpha,
      family: FONTS.sans,
    });
  }

  // Millions / Risk contrast pill before split
  const riskAlpha = subAlpha * smoothstep(cues.millions, cues.millions + 0.45, t) * (1 - smoothstep(cues.ffs - 0.2, cues.ffs + 0.4, t));
  if (riskAlpha > 0.02) {
    stage.drawChip("Unplanned Shutdown: $$$M   |   Unverified Flaw: Fracture Risk", stage.W * 0.5, stage.safe.bottom - 54, {
      align: "center",
      size: 22,
      weight: 700,
      color: COLORS.white,
      dotColor: COLORS.coral,
      bg: "rgba(10, 18, 46, 0.88)",
      border: "rgba(255, 145, 123, 0.48)",
      alpha: riskAlpha,
    });
  }

  // Right-side API 579 Option 3 FAD card fades in on "fitness-for-service"
  const fadAlpha = subAlpha * smoothstep(cues.ffs, cues.ffs + 0.9, t);
  if (fadAlpha > 0.01) {
    const cardW = 800;
    const cardH = 540;
    const cardX = stage.safe.right - cardW;
    const cardY = stage.safe.top + 88;
    const curveP = clamp((t - cues.ffs) / 1.4, 0, 1);
    const ptP = clamp((t - (cues.ffs + 0.7)) / 0.95, 0, 1);

    ui.drawFadChart(stage, data.fad, cardX, cardY, cardW, cardH, {
      alpha: fadAlpha,
      curveProg: curveP,
      pointProg: ptP,
      showIllustrative: data.fad.isIllustrative,
    });

    const titleAlpha = subAlpha * smoothstep(cues.ffs + 1.5, cues.ffs + 2.3, t);
    if (titleAlpha > 0.02) {
      ui.drawCard(canvasCtx, stage.safe.left, stage.safe.bottom - 140, stage.safe.w, 114, {
        alpha: titleAlpha,
        bg: "rgba(8, 15, 40, 0.88)",
        border: "rgba(128, 238, 255, 0.35)",
      });
      stage.drawText("SIF & J-Integral: From Physics to Rust", stage.W * 0.5, stage.safe.bottom - 94, {
        size: 40,
        weight: 800,
        color: COLORS.white,
        align: "center",
        baseline: "middle",
        alpha: titleAlpha,
        family: FONTS.sans,
        role: "title",
      });
      stage.drawText("3D Fracture Mechanics · WARP3D Parity · API 579-1 Part 9", stage.W * 0.5, stage.safe.bottom - 48, {
        size: 20,
        weight: 600,
        color: COLORS.cyan,
        align: "center",
        baseline: "middle",
        alpha: titleAlpha,
        family: FONTS.sans,
      });
    }
  }
}
