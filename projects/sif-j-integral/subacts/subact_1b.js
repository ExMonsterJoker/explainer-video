/**
 * Sub-Act 1B · Three Loading Modes (K_I, K_II, K_III)
 * 3-column 3D animated deformation showcase + mixed-mode asymptotic superposition footer.
 */

import { makeArrow3D } from "../shared/three_helpers.js";

export const SUBACT_1B = {
  id: "1B",
  act: "01",
  title: "1B · Three Loading Modes (K_I, K_II, K_III)",
  holdSec: 2.0,
  cues: {
    modeOne: { phrase: "Mode One", fallback: 2.4 },
    modeTwo: { phrase: "Mode Two", fallback: 5.2 },
    modeThree: { phrase: "Mode Three", fallback: 7.9 },
    allThree: { phrase: "all three", fallback: 16.0 },
  },
  sfx: [
    { cue: "modeOne", sfx: "click", gain: 0.72 },
    { cue: "modeTwo", sfx: "click", gain: 0.72 },
    { cue: "modeThree", sfx: "click", gain: 0.72 },
    { cue: "allThree", sfx: "chime", gain: 0.75 },
  ],
};

function makeSplitBlock(THREE, HEX, modeColor) {
  const root = new THREE.Group();
  const bx = 2.0;
  const by = 0.78;
  const bz = 1.45;

  // Intact right ligament (x: 0 .. +bx/2)
  const ligGeo = new THREE.BoxGeometry(bx * 0.5, by * 2, bz);
  const ligGroup = new THREE.Group();
  ligGroup.position.set(bx * 0.25, 0, 0);
  ligGroup.add(
    new THREE.Mesh(
      ligGeo,
      new THREE.MeshBasicMaterial({ color: HEX.blockFill, transparent: true, opacity: 0.44, depthWrite: false })
    )
  );
  ligGroup.add(
    new THREE.LineSegments(
      new THREE.EdgesGeometry(ligGeo),
      new THREE.LineBasicMaterial({ color: HEX.cyan, transparent: true, opacity: 0.55 })
    )
  );
  root.add(ligGroup);

  // Upper & lower cracked halves (x: -bx/2 .. 0) that deform per mode
  const halfGeo = new THREE.BoxGeometry(bx * 0.5, by, bz);
  const makeHalf = (ySign) => {
    const g = new THREE.Group();
    const inner = new THREE.Group();
    inner.position.set(-bx * 0.25, ySign * by * 0.5, 0);
    inner.add(
      new THREE.Mesh(
        halfGeo,
        new THREE.MeshBasicMaterial({ color: HEX.blockFill, transparent: true, opacity: 0.50, depthWrite: false })
      )
    );
    inner.add(
      new THREE.LineSegments(
        new THREE.EdgesGeometry(halfGeo),
        new THREE.LineBasicMaterial({ color: modeColor, transparent: true, opacity: 0.85 })
      )
    );
    g.add(inner);
    return g;
  };

  const upper = makeHalf(1);
  const lower = makeHalf(-1);
  root.add(upper);
  root.add(lower);

  // Glowing crack front line at x = 0, y = 0
  root.add(
    new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, -bz * 0.52),
        new THREE.Vector3(0, 0, bz * 0.52),
      ]),
      new THREE.LineBasicMaterial({ color: modeColor, transparent: true, opacity: 1.0 })
    )
  );

  // Mode-specific crack face highlight + 3D force arrows
  const arrows = new THREE.Group();
  root.add(arrows);

  return { root, upper, lower, arrows, bx, by, bz };
}

function buildScene1B(THREE, HEX) {
  const scene = new THREE.Scene();

  // Mode I (Left, Cyan)
  const m1 = makeSplitBlock(THREE, HEX, HEX.cyan);
  m1.root.position.set(-3.95, 0.15, 0);
  m1.arrows.add(makeArrow3D(new THREE.Vector3(-0.55, 0.92, 0.15), new THREE.Vector3(-0.55, 1.55, 0.15), HEX.cyan));
  m1.arrows.add(makeArrow3D(new THREE.Vector3(-0.55, -0.92, 0.15), new THREE.Vector3(-0.55, -1.55, 0.15), HEX.cyan));
  scene.add(m1.root);

  // Mode II (Center, Yellow)
  const m2 = makeSplitBlock(THREE, HEX, HEX.yellow);
  m2.root.position.set(0.0, 0.15, 0);
  m2.arrows.add(makeArrow3D(new THREE.Vector3(-0.95, 0.98, 0.2), new THREE.Vector3(-0.15, 0.98, 0.2), HEX.yellow));
  m2.arrows.add(makeArrow3D(new THREE.Vector3(-0.15, -0.98, 0.2), new THREE.Vector3(-0.95, -0.98, 0.2), HEX.yellow));
  scene.add(m2.root);

  // Mode III (Right, Coral)
  const m3 = makeSplitBlock(THREE, HEX, HEX.coral);
  m3.root.position.set(3.95, 0.15, 0);
  m3.arrows.add(makeArrow3D(new THREE.Vector3(-0.65, 0.55, 0.05), new THREE.Vector3(-0.65, 0.55, 1.05), HEX.coral));
  m3.arrows.add(makeArrow3D(new THREE.Vector3(-0.65, -0.55, 0.05), new THREE.Vector3(-0.65, -0.55, -1.05), HEX.coral));
  scene.add(m3.root);

  return { scene, m1, m2, m3 };
}

let cached = null;

export function renderSubAct1B(ctx, state) {
  const { stage, c: canvasCtx, three, theme, ui, math, motion } = ctx;
  const { COLORS, HEX, FONTS } = theme;
  const { M, drawMathExpr } = math;
  const { clamp, smoothstep } = motion;
  const { t, localT, alpha: subAlpha, cues } = state;

  if (!cached) {
    cached = buildScene1B(three.THREE, HEX);
  }
  const { scene, m1, m2, m3 } = cached;

  const a1 = smoothstep(cues.modeOne - 0.3, cues.modeOne + 0.5, t);
  const a2 = smoothstep(cues.modeTwo - 0.3, cues.modeTwo + 0.5, t);
  const a3 = smoothstep(cues.modeThree - 0.3, cues.modeThree + 0.5, t);
  const allP = smoothstep(cues.allThree - 0.2, cues.allThree + 0.6, t);

  const osc1 = 0.5 + 0.5 * Math.sin(localT * 2.8);
  const osc2 = Math.sin(localT * 2.8 + 0.6);
  const osc3 = Math.sin(localT * 2.8 + 1.2);

  const amp1 = (0.35 + 0.65 * Math.max(a1, allP)) * (0.3 + 0.7 * osc1);
  m1.upper.rotation.z = 0.22 * amp1;
  m1.upper.position.y = 0.08 * amp1;
  m1.lower.rotation.z = -0.22 * amp1;
  m1.lower.position.y = -0.08 * amp1;

  const amp2 = (0.35 + 0.65 * Math.max(a2, allP)) * osc2;
  m2.upper.position.x = 0.22 * amp2;
  m2.lower.position.x = -0.22 * amp2;

  const amp3 = (0.35 + 0.65 * Math.max(a3, allP)) * osc3;
  m3.upper.position.z = 0.26 * amp3;
  m3.lower.position.z = -0.26 * amp3;

  // Gentle shared isometric tumble
  [m1, m2, m3].forEach((m, idx) => {
    m.root.rotation.x = 0.36 + 0.02 * Math.sin(localT * 0.4 + idx);
    m.root.rotation.y = -0.44 + 0.03 * Math.cos(localT * 0.35 + idx);
  });

  three.camera.position.set(0, 1.15, 11.4);
  three.camera.lookAt(0, -0.05, 0);
  three.render(scene);

  // Header & Legend Chip
  const headAlpha = subAlpha * smoothstep(0.0, 0.55, localT);
  ui.drawActHeader(stage, "ACT 01 · THREE FRACTURE MODES", "How a 3D Crack Deforms: Mode I, II & III", headAlpha);
  ui.drawLegendChip(stage, "Cyan = Elastic / Mode I", COLORS.cyan, subAlpha * smoothstep(cues.modeOne, cues.modeOne + 0.6, t));

  // 3-Column Card Frames (transparent center window so Three.js blocks shine through)
  const gap = 28;
  const colW = (stage.safe.w - gap * 2) / 3;
  const cardY = stage.safe.top + 108;
  const cardH = 598;

  const cols = [
    {
      title: "MODE I · OPENING",
      sub: "Symmetric tensile pull",
      sym: [M.v("K", { sub: "I", color: COLORS.cyan, weight: 700 })],
      symLabel: "K_I",
      color: COLORS.cyan,
      border: "rgba(128, 238, 255, 0.48)",
      act: Math.max(0.28, a1),
      footer: "Pulls crack faces apart (⊥ plane)",
    },
    {
      title: "MODE II · IN-PLANE SHEAR",
      sub: "Sliding along crack direction",
      sym: [M.v("K", { sub: "II", color: COLORS.yellow, weight: 700 })],
      symLabel: "K_II",
      color: COLORS.yellow,
      border: "rgba(255, 212, 88, 0.48)",
      act: Math.max(0.28, a2),
      footer: "Slides faces in-plane (∥ front normal)",
    },
    {
      title: "MODE III · OUT-OF-PLANE",
      sub: "Anti-plane tearing shear",
      sym: [M.v("K", { sub: "III", color: COLORS.coral, weight: 700 })],
      symLabel: "K_III",
      color: COLORS.coral,
      border: "rgba(255, 145, 123, 0.48)",
      act: Math.max(0.28, a3),
      footer: "Tears faces parallel to crack front",
    },
  ];

  const pulseBoost = allP > 0.05 ? 0.14 * (0.5 + 0.5 * Math.sin(localT * 5.0)) * allP : 0;

  cols.forEach((col, idx) => {
    const cx = stage.safe.left + idx * (colW + gap);
    const cardAlpha = subAlpha * clamp(col.act + pulseBoost, 0, 1);

    // Subtle dark header & footer bands + hollow center frame
    ui.drawCard(canvasCtx, cx, cardY, colW, cardH, {
      alpha: cardAlpha,
      bg: "rgba(8, 15, 40, 0.16)",
      border: col.border,
      lineWidth: col.act > 0.8 ? 2.5 : 1.5,
    });
    ui.drawCard(canvasCtx, cx, cardY, colW, 108, {
      alpha: cardAlpha,
      bg: "rgba(8, 15, 40, 0.82)",
      border: null,
      radius: 16,
    });
    ui.drawCard(canvasCtx, cx, cardY + cardH - 94, colW, 94, {
      alpha: cardAlpha,
      bg: "rgba(8, 15, 40, 0.84)",
      border: null,
      radius: 16,
    });

    stage.drawText(col.title, cx + 24, cardY + 22, {
      size: 21,
      weight: 800,
      color: col.color,
      baseline: "top",
      alpha: cardAlpha,
      family: FONTS.sans,
      role: "heading",
    });
    stage.drawText(col.sub, cx + 24, cardY + 54, {
      size: 18,
      weight: 600,
      color: COLORS.muted,
      baseline: "top",
      alpha: cardAlpha,
      family: FONTS.sans,
    });

    drawMathExpr(stage, col.sym, cx + colW - 36, cardY + 50, {
      size: 36,
      color: col.color,
      align: "right",
      alpha: cardAlpha,
      label: col.symLabel,
    });

    stage.drawText(col.footer, cx + colW * 0.5, cardY + cardH - 46, {
      size: 19,
      weight: 700,
      color: COLORS.white,
      align: "center",
      baseline: "middle",
      alpha: cardAlpha,
      family: FONTS.sans,
    });
  });

  // Bottom Mixed-Mode Superposition Footer revealed on "all three"
  if (allP > 0.02) {
    const fy = stage.safe.bottom - 134;
    const fh = 108;
    ui.drawCard(canvasCtx, stage.safe.left, fy, stage.safe.w, fh, {
      alpha: subAlpha * allP,
      bg: "rgba(8, 15, 40, 0.90)",
      border: "rgba(128, 238, 255, 0.42)",
    });

    drawMathExpr(
      stage,
      [
        M.v("σ", { sub: "ij" }),
        M.op("="),
        M.frac([M.v("K", { sub: "I", color: COLORS.cyan, weight: 700 })], [M.sqrt([M.num("2"), M.v("π"), M.v("r")])]),
        M.op(" "),
        M.v("f", { sub: "ij", sup: "I", color: COLORS.cyan }),
        M.op("+"),
        M.frac([M.v("K", { sub: "II", color: COLORS.yellow, weight: 700 })], [M.sqrt([M.num("2"), M.v("π"), M.v("r")])]),
        M.op(" "),
        M.v("f", { sub: "ij", sup: "II", color: COLORS.yellow }),
        M.op("+"),
        M.frac([M.v("K", { sub: "III", color: COLORS.coral, weight: 700 })], [M.sqrt([M.num("2"), M.v("π"), M.v("r")])]),
        M.op(" "),
        M.v("f", { sub: "ij", sup: "III", color: COLORS.coral }),
      ],
      stage.safe.left + 40,
      fy + fh * 0.5,
      {
        size: 32,
        color: COLORS.white,
        align: "left",
        alpha: subAlpha * allP,
        label: "sigma_ij = K_I/sqrt(2pi*r) f^I + K_II/sqrt(2pi*r) f^II + K_III/sqrt(2pi*r) f^III",
      }
    );

    stage.drawChip("3D Cracks: Mixed-Mode Superposition", stage.safe.right - 28, fy + 33, {
      align: "right",
      size: 19,
      weight: 700,
      color: COLORS.white,
      dotColor: COLORS.emerald,
      bg: "rgba(74, 222, 128, 0.14)",
      border: "rgba(74, 222, 128, 0.45)",
      alpha: subAlpha * allP,
      family: FONTS.sans,
    });
  }
}
