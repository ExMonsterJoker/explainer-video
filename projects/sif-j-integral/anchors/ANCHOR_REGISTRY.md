# Anchor Registry & Geometry Contracts — `sif-j-integral`

Companion visual specification to `sif-j-video-spec-v5.2.md` for `projects/sif-j-integral/anchors/`. Use this file so the coding agent matches exact engineering topology and formula layout on geometrically or mathematically dense sub-acts rather than improvising stacked wireframe primitives.

## 1. Global Visual & Rendering Rules (Apply to All Anchored Sub-Acts)

1. **No Wireframe Soup**: Render 3D solids with opaque or semi-opaque shaded faces (`MeshLambertMaterial` / `MeshPhongMaterial` or depth-sorted filled polygons) plus crisp edge outlines (`EdgesGeometry` / `LineSegments`). Never use raw transparent wireframe boxes where back edges obscure crack-face displacement.
2. **Distinct Crack-Plane Highlighting**: Shade the two exposed crack surfaces in a clearly contrasting tinted fill (matching the sub-act's semantic accent) so opening, sliding, and tearing motions read immediately.
3. **Continuous Intact Ligament**: A cracked block is **one continuous body** split only from the free edge to the crack front. Never fake a crack by placing 3 separate floating cubes next to each other.
4. **Bold Directional Arrows**: Use thick 3D shafts and solid cones (or high-contrast 2D vector arrows with clear perspective) that never clip into the mesh.
5. **Straight-Edged Crack-Tip Rings (`1C`, `3C`)**: Keep all element edges in spider-web rings **straight** (polygonal rings, never curved circular arcs), and shift mid-side nodes to the **25% quarter-point ($L/4$)** on **Ring 1 only**—all outer rings (Rings 2–4) keep mid-side nodes at the 50% midpoint ($L/2$).
6. **Palette Translation**: Anchor images may be white-background textbook or paper figures, or our dark-themed SVG/PNG pairs. Copy their **exact topology, proportions, and camera angle**, applying the spec palette (`#080F28` cobalt-to-wine background, `#80EEFF` Cyan, `#FFD458` Yellow, `#FF917B` Coral, `#4ADE80` Emerald, `#FAFCFF` White).
7. **Equation Glyph Guardrail**: Verify that italic function symbols like `f` in $f_{ij}^{I}(\theta)$ render as a recognizable `f` (not an integral sign `∫`) in `STIX Two Text` / fallback serif fonts, and that stacked fractions never collide with `=` signs or neighboring symbols.

## 2. Authoritative Reference & Anchor Registry (10 Tier-1 Sub-Acts)

Place reference `.svg` and `.png` pairs in `projects/sif-j-integral/anchors/`. Foundational fracture figures anchor to **T. L. Anderson, *Fracture Mechanics: Fundamentals and Applications*** (verified in your Gemini Notebook), while 3D computational methods anchor to **Moran & Shih (1987)**, **WARP3D 18.5.0**, **Lei et al. (2000)**, **Walters et al. (2005)**, **Nakamura & Parks (1992)**, and **API 579-1 Part 9**.

| Sub-Act | Anchor Pair | Authoritative Technical Reference | Engine |
| :--- | :--- | :--- | :--- |
| **0A** | `anchors/0A_vessel_crack.{svg,png}` | Anderson Sec. 9.4 (Fig. 9.20, $J$-based FAD) + API 579-1 Part 9 Option 3 | Three.js + 2D overlay |
| **1B** | `anchors/1B_three_modes.{svg,png}` | Anderson Ch. 2 (Table 2.1–2.3, Modes I/II/III) + Textbook Fig. 8.9 topology | Three.js |
| **1C** | `anchors/1C_quarter_point.{svg,png}` | Anderson Sec. 12.4 (Fig. 12.16 collapsed 3D wedge, Fig. 12.17(a) $L/4$ nodes), Fig. 3.23(a) (SSY) + `fracturemechanics.org/feamesh.html` meshing rules | Three.js / 2.5D Canvas |
| **2A** | `anchors/2A_rice_contour.{svg,png}` | Anderson Sec. 3.2.2 & App. A3.2 (Fig. A3.2 closed contour $\Gamma^*$) | 2D Canvas |
| **2B** | `anchors/2B_hrr_annulus.{svg,png}` | Anderson Sec. 3.2.3 & Sec. 3.5.1 (Fig. 3.10–3.12, Fig. 3.23 $K$/$J$/finite-strain zones) | 2D Canvas |
| **3B** | `anchors/3B_moran_shih.{svg,png}` | Moran & Shih (1987) Fig. 2c + Anderson Sec. 12.3 (Energy Domain Integral) | Three.js |
| **3C** | `anchors/3C_hex20_rings.{svg,png}` | Anderson Sec. 12.3–12.4 (Fig. 12.11(b) plateau $q$, Fig. 12.12 3D $q$, Fig. 12.19 spider-web rings) + WARP3D 18.5.0 Ch. 4.2 | Three.js + 2D plot |
| **4A** | `anchors/4A_finite_strain.{svg,png}` | Moran & Shih (1987) Sec. 9 + WARP3D 18.5.0 Ch. 3.1.1 & Ch. 4.2–4.4 (8-term finite-strain $\bar{J}$) | Three.js / 2D Canvas |
| **5B** | `anchors/5B_mode_isolation.{svg,png}` | Walters et al. (2005) + WARP3D 18.5.0 Sec. 4.5 (Eq. 4.5.5, Eq. 4.5.29–4.5.31, Eq. 4.5.35) + Nakamura & Parks ($T_{33}$) | 2D Canvas |
| **6A** | `anchors/6A_semi_elliptical.{svg,png}` | Anderson Sec. 9.1.1 (Fig. 9.2 Newman–Raju surface crack $a/c, a/t, \phi$) & Fig. 12.20 (3D spider-web mesh) | Three.js + 2D plot |

*(Non-anchored sub-acts `1A`, `2C`, `3A`, `4B`, `5A`, `6B`, `6C`, `6D` map to Anderson Fig. 2.15, Fig. A3.5, Sec. 9.4.2 / Fig. 9.20, Lei et al. 2000, WARP3D Eq. 4.5.5, and ASME V&V 10 directly via `sif-j-video-spec-v5.2.md` and `data/*.json`.)*

## 3. Per-Sub-Act Geometry & Layout Contracts

### 0A · The Real Engineering Question
- **Anchor**: `anchors/0A_vessel_crack.{svg,png}`
- **Must-Have Topology**: Curved cylindrical shell segment representing a welded pressure vessel/pipe wall with a visible girth weld seam band and a glowing Coral semi-elliptical surface crack at the weld toe—not a plain featureless cylinder.
- **Avoid**: Generic untextured tube with a flat red line drawn on top.
- **Peak-Frame Check**: Crack depth/length is readable against the curved wall thickness before sliding left for the API 579 Option 3 FAD preview.

### 1B · Three Loading Modes ($K_I, K_{II}, K_{III}$)
- **Anchor**: `anchors/1B_three_modes.{svg,png}`
- **Must-Have Topology**: Three separate, continuous, shaded 3D blocks (one per column) with an intact back ligament and a slit from the front face to the mid-plane.
  - **Mode I (Cyan)**: Upper and lower lips hinge cleanly apart into a crisp V-wedge; vertical opposing arrows on the front-top and front-bottom faces; tinted Cyan exposed crack faces.
  - **Mode II (Yellow)**: Upper half slides forward/back relative to the lower half parallel to the crack propagation direction; horizontal opposing arrows along the top/bottom crack lips; tinted Yellow exposed step surface.
  - **Mode III (Coral)**: Upper and lower lips shear sideways in opposite directions parallel to the crack front (scissoring); lateral opposing arrows pointing left/right on the front faces; tinted Coral exposed diagonal wedge faces.
- **Avoid**: Overlapping transparent wireframe cubes; unreadable dots for Mode III arrows; clipping faces at the back ligament.
- **Peak-Frame Check**: At peak displacement, a viewer can tell Mode I, II, and III apart in under 1 second with labels hidden.

### 1C · FEA Mesh Divergence, Quarter-Point Elements & SSY
- **Anchor**: `anchors/1C_quarter_point.{svg,png}`
- **Must-Have Topology**:
  - Single 20-node hexahedral brick with straight element edges and clearly visible corner + mid-side nodes (Anderson Fig. 12.16–12.17(a)).
  - Smooth animation collapsing one full face of the brick onto the crack-tip line to form a 3D wedge, followed by **only the tip-adjacent Ring-1 mid-side nodes** sliding visibly from $L/2$ to $L/4$ (outer-ring mid-side nodes stay at $L/2$).
  - Clean transition to SSY (`K` valid: tiny Coral plastic zone inside Cyan elastic field) vs. LSY (`LEFM fails`: Coral zone overwhelms tip, matching Anderson Fig. 3.23).
- **Avoid**: Curving element edges into circular arcs; moving outer-ring or far-edge mid-side nodes to $L/4$.
- **Peak-Frame Check**: The collapsed tip edge, straight wedge edges, and $L/2 \to L/4$ node shift are unmistakably distinct.

### 2A · The Energy Sink & Rice's Contour
- **Anchor**: `anchors/2A_rice_contour.{svg,png}`
- **Must-Have Topology**: 2D horizontal crack entering from the left, terminating at an origin tip $(x_1, x_2)$ with a subtle glowing energy sink. A smooth, closed counter-clockwise contour $\Gamma$ starts on the lower crack face, loops around the tip, and ends on the upper crack face (Anderson Fig. A3.2), with clear outward unit normal vectors $\mathbf{n}$ and traction arrows $\mathbf{T}$ on $\Gamma$.
- **Avoid**: Full circle crossing straight through the open crack gap without terminating on the upper/lower crack faces.
- **Peak-Frame Check**: Contour start/end on the crack faces, $\mathbf{n}$ pointing outward, and $x_1$ aligned with crack advance are all correct.

### 2B · Deformation Plasticity, HRR & $J$-Dominance
- **Anchor**: `anchors/2B_hrr_annulus.{svg,png}`
- **Must-Have Topology**: Concentric zones around the crack tip (Anderson Sec. 3.5.1, Fig. 3.23): tiny inner finite-strain/blunting process zone ($\sim 2\delta$), surrounded by a glowing Emerald `J-Dominant Annulus` ring, bounded outside by the remote geometry/plasticity boundary. Animate the Coral outer plasticity/constraint-loss zone encroaching inward until the Emerald annulus collapses.
- **Avoid**: Unlabeled overlapping circles that look identical to `2C` path-independence contours.
- **Peak-Frame Check**: Visual distinction between the valid annulus (Emerald band) and encroaching plasticity (Coral) is clear at both start and end frames.

### 3B · 3D Divergence Theorem & Tensor $H_{kj}$
- **Anchor**: `anchors/3B_moran_shih.{svg,png}`
- **Must-Have Topology**: Curved 3D crack front segment $L_c$ inside a semi-transparent outer domain volume $V_0$. Wrap a small cylindrical vanishing tube $S_t$ tightly around $L_c$ with a local orthonormal triad $(X_1 \text{ normal to front}, X_2 \text{ normal to crack plane}, X_3 \text{ tangent to front})$ and outward surface normal $\mathbf{m}$ on $S_t$ (Moran & Shih 1987 Fig. 2c).
- **Avoid**: 2D flat sketch masquerading as 3D; omitting the local triad $(X_1, X_2, X_3)$ or placing $X_1$ tangent to the front instead of normal to it.
- **Peak-Frame Check**: Tube $S_t$ clearly encloses $L_c$ inside $V_0$, and the triad axes follow the right-hand rule.

### 3C · Automatic Hex20 Rings & Plateau $q$-Function
- **Anchor**: `anchors/3C_hex20_rings.{svg,png}`
- **Must-Have Topology**: Left panel shows a **straight-edged polygonal spider-web mesh** (Anderson Fig. 12.19; `feamesh.html` straight-edge rule) with Ring 1 (collapsed quarter-point wedges, $L/4$ nodes) surrounded by concentric straight-edged quad/Hex20 Rings 2, 3, and 4 ($L/2$ mid-side nodes) lighting up sequentially. Right panel shows the aligned plateau $q(\mathbf{X})$ profile (Anderson Fig. 12.11(b)): flat at $q = 1$ across the inner plateau (Yellow, $\nabla q = 0$), ramping smoothly down to $q = 0$ across the outer active ring.
- **Avoid**: Cartesian square grid around the tip; curved circular-arc ring edges; a triangle/pyramid spike for $q$ instead of a flat-topped plateau.
- **Peak-Frame Check**: Ring boundaries on the polygonal spider-web mesh visually align with the $q = 1 \to 0$ transition on the right plot.

### 4A · Finite-Strain Frame & WARP3D's 8 Terms
- **Anchor**: `anchors/4A_finite_strain.{svg,png}`
- **Must-Have Topology**: Left undeformed square/brick element ($\Omega_0$, Cyan outline) mapped via a curved arrow labeled $\mathbf{F}$ into a visibly sheared, stretched, and blunted deformed element ($\Omega$, Coral/Yellow outline), with $\mathbf{P} = (\det\mathbf{F})\boldsymbol{\sigma}\mathbf{F}^{-T}$ and $W_0$ cleanly anchored beside the mapping.
- **Avoid**: Two identical un-deformed boxes; overlapping the element graphic with the 5-row $\bar{J}_1\text{–}\bar{J}_8$ stack.
- **Peak-Frame Check**: Large-strain distortion between $\Omega_0$ and $\Omega$ is obvious at a glance.

### 5B · Isolating 3 $K$'s, 2 $T$-Stresses & Energy Cross-Check
- **Anchor**: `anchors/5B_mode_isolation.{svg,png}`
- **Must-Have Layout**:
  - Top full-width integrand banner displaying WARP3D Eq. 4.5.5 ($\bar{I}(s) = \int_V [\sigma_{ij}^{(1)} u_{j,1}^{(2)} + \sigma_{ij}^{(2)} u_{j,1}^{(1)} - \sigma_{jk}^{(1)}\varepsilon_{jk}^{(2)}\delta_{1i}] q_{,i}\,dV$).
  - Four equal-width semantic extraction cards across the middle:
    1. **Mode I (Cyan)**: pill `K_I^(2)=1, K_II=K_III=0` $\to$ $K_I = \frac{E^*}{2} I_I$
    2. **Mode II (Yellow)**: pill `K_II^(2)=1, K_I=K_III=0` $\to$ $K_{II} = \frac{E^*}{2} I_{II}$
    3. **Mode III (Coral)**: pill `K_III^(2)=1, K_I=K_II=0` $\to$ $K_{III} = \mu I_{III}$
    4. **3D $T$-Stresses (Emerald)**: pill `Michell line load f along X_1` $\to$ two stacked sub-cards: In-Plane $T_{11} = (E^*/f)\cdot I_T$ (Eq. 4.5.35) and Out-of-Plane $T_{33} = E\varepsilon_{33} + \nu T_{11}$ (Nakamura & Parks, 3D Mode I).
  - Bottom Emerald energy cross-check bar: $|J_{\text{domain}} - [(K_I^2 + K_{II}^2)/E^* + K_{III}^2/(2\mu)]| / J_{\text{domain}} < 0.5\%$ with `✓ VERIFIED IN RUST` pill.
- **Avoid**: Colliding `=` signs with fraction bars; clipping `I_T` or `T_11` against the inner card border; conflating $T_{11}$ and $T_{33}$ into a single unnamed `$T$-stress`.
- **Peak-Frame Check**: All 5 extracted quantities ($K_I, K_{II}, K_{III}, T_{11}, T_{33}$), their orthogonal auxiliary selectors, and the `< 0.5%` cross-check are legible at 1080p with zero text overlap.

### 6A · Worked 3D Example: Semi-Elliptical Surface Crack
- **Anchor**: `anchors/6A_semi_elliptical.{svg,png}`
- **Must-Have Topology**: Solid shaded 3D rectangular plate of thickness $t$ with a recessed semi-elliptical surface crack of depth $a$ and half-length $c$ on the top/front face (Anderson Fig. 9.2 & Fig. 12.20). Highlight the curved crack front and sweep a glowing marker along parametric angle $\phi = 0^\circ$ (free surface) $\to 90^\circ$ (deepest point), synchronized with the live $K_I(\phi)$ curve on the right.
- **Avoid**: Inverting $\phi = 0^\circ$ and $\phi = 90^\circ$; drawing a through-thickness straight crack instead of a semi-ellipse.
- **Peak-Frame Check**: Free-surface point ($\phi = 0^\circ$) and deepest point ($\phi = 90^\circ$) match the $x$-axis of the $K_I(\phi)$ plot.

## 4. Visual Verification Loop for the Coding Agent

Add this instruction to your CLI agent prompt whenever implementing or fixing any Tier-1 sub-act:

> Before coding `renderSubAct<ID>`, inspect `projects/sif-j-integral/anchors/<file>.png` (and `<file>.svg` for exact coordinates/topology) and read its Geometry Contract in `projects/sif-j-integral/anchors/ANCHOR_REGISTRY.md`. After implementing the sub-act, render a single 1080p still frame at peak displacement/reveal, inspect it side-by-side against the anchor image, and verify the Peak-Frame Check passes before moving to the next sub-act.
