/**
 * Shared Three.js WebGL context, PerspectiveCamera, 3D projection,
 * and reusable wireframe/crack-plane/arrow builders for `projects/sif-j-integral`.
 */

import * as THREE from "/node_modules/three/build/three.module.js";
import { lerp } from "/core/runtime/motion.js";
import { HEX } from "./theme.js";

export { THREE };

export function createThreeContext(stage) {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(1);
  renderer.setSize(stage.W, stage.H, false);
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.style.display = "block";
  stage.glContainer.innerHTML = "";
  stage.glContainer.appendChild(renderer.domElement);

  const camera = new THREE.PerspectiveCamera(36, stage.W / stage.H, 0.1, 120);

  stage.onResize((w, h) => {
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  });

  function projectVec(v) {
    const p = v.clone().project(camera);
    return {
      x: (p.x * 0.5 + 0.5) * stage.W,
      y: (-p.y * 0.5 + 0.5) * stage.H,
      visible: p.z >= -1 && p.z <= 1,
    };
  }

  function render(scene) {
    camera.updateMatrixWorld();
    renderer.render(scene, camera);
  }

  function clear() {
    renderer.clear();
  }

  return { THREE, renderer, camera, projectVec, render, clear };
}

/**
 * Create a translucent cobalt wireframe box with Cyan edges + optional structured internal slices.
 */
export function makeWireframeBox(bx, by, bz, {
  fillColor = HEX.blockFill,
  fillOpacity = 0.44,
  edgeColor = HEX.cyan,
  edgeOpacity = 0.65,
  slicesX = 0,
  sliceOpacity = 0.22,
} = {}) {
  const group = new THREE.Group();
  const boxGeo = new THREE.BoxGeometry(bx, by, bz);
  group.add(
    new THREE.Mesh(
      boxGeo,
      new THREE.MeshBasicMaterial({
        color: fillColor,
        transparent: true,
        opacity: fillOpacity,
        depthWrite: false,
      })
    )
  );
  group.add(
    new THREE.LineSegments(
      new THREE.EdgesGeometry(boxGeo),
      new THREE.LineBasicMaterial({ color: edgeColor, transparent: true, opacity: edgeOpacity })
    )
  );

  if (slicesX > 0) {
    const subMat = new THREE.LineBasicMaterial({ color: edgeColor, transparent: true, opacity: sliceOpacity });
    for (let i = 1; i < slicesX; i++) {
      const x = lerp(-bx / 2, bx / 2, i / slicesX);
      const pts = [
        new THREE.Vector3(x, -by / 2, bz / 2),
        new THREE.Vector3(x, by / 2, bz / 2),
        new THREE.Vector3(x, by / 2, -bz / 2),
      ];
      group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), subMat));
    }
  }
  return group;
}

/**
 * Create a 3D arrow (line shaft + cone tip) from `from` to `to`.
 */
export function makeArrow3D(from, to, color, { opacity = 0.92, coneRadius = 0.08, coneHeight = 0.22 } = {}) {
  const group = new THREE.Group();
  const dir = new THREE.Vector3().subVectors(to, from);
  const len = dir.length();
  if (len < 1e-5) return group;
  dir.normalize();

  const shaftEnd = to.clone().addScaledVector(dir, -coneHeight * 0.65);
  group.add(
    new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([from, shaftEnd]),
      new THREE.LineBasicMaterial({ color, transparent: true, opacity })
    )
  );

  const cone = new THREE.Mesh(
    new THREE.ConeGeometry(coneRadius, coneHeight, 12),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity })
  );
  cone.position.copy(to).addScaledVector(dir, -coneHeight * 0.5);
  cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  group.add(cone);
  return group;
}

/**
 * Build a semi-elliptical or straight-through crack plane inside a 3D box.
 */
export function makeStraightCrackPlane(xStart, xEnd, halfOpening, bz, { color = HEX.coral, opacity = 0.42 } = {}) {
  const group = new THREE.Group();
  const geo = new THREE.BufferGeometry();
  const verts = new Float32Array([
    xStart, halfOpening, bz / 2,
    xEnd,   0.0,         bz / 2,
    xEnd,   0.0,        -bz / 2,
    xStart, halfOpening,-bz / 2,
    xStart,-halfOpening, bz / 2,
    xEnd,   0.0,         bz / 2,
    xEnd,   0.0,        -bz / 2,
    xStart,-halfOpening,-bz / 2,
  ]);
  geo.setAttribute("position", new THREE.BufferAttribute(verts, 3));
  geo.setIndex([0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6]);
  group.add(
    new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity, side: THREE.DoubleSide })
    )
  );
  group.add(
    new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(xEnd, 0, -bz / 2),
        new THREE.Vector3(xEnd, 0, bz / 2),
      ]),
      new THREE.LineBasicMaterial({ color, transparent: true, opacity: 1.0 })
    )
  );
  return group;
}
