# Explainer Video Spec (v5.2 — Portfolio & Senior Engineer Edition): From Fracture Physics to a Verified 3D Rust Solver

Use this specification with [`doorlessai/explainer-video`](https://github.com/doorlessai/explainer-video) and `projects/sif-j-integral/anchors/ANCHOR_REGISTRY.md` to build, align, and render an **\~7.5–8 minute (`~460s`) `16:9` 1080p** engineering explainer video in your CLI coding agent.

**Audience & Positioning**: Built for **hiring managers, senior mechanical/integrity engineers, and technical leads**. It prioritizes visual intuition, why 3D energy methods matter on real structures, a worked 3D semi-elliptical crack showcase, and end-to-end Rust/V&V/API 579 engineering rigor—pointing readers to the `fieldcraft-WARP3D` repository for full tensor derivations, quadrature proofs, and source code.

**Architecture**: **7 Acts segmented into 18 atomic Sub-Acts (`0A`–`6D`)**.

* **Word-Anchored Timing + Real Silence Gaps**: Visual beats and Foley SFX are anchored to normalized trigger words in `captions.json` (never hardcoded seconds). Narration totals **\~930 words** ($\approx$ 6.6 min at 140 wpm) plus **\~48 s of explicit stitched silence holds** (`+2–3s` after equation-heavy beats) $\approx$ **7.4–7.7 min total**.
* **Aspect Ratio**: `16:9` (`1920×1080`) only for the full explainer so 3D geometry and equations stay legible without fighting `readcheck.mjs`. *(Cut a separate 45–60 s `9:16` vertical teaser from `0A` + `6A` + `6C` if needed.)*

## 1. Visual Style, Color Semantics & Audio Identity

* **Base Style**: `engineering-force-diagram` (`styles/engineering-force-diagram/STYLE.md`, inspired by `@TheEfficientEngineer`)
* **3D Extension**: `Three.js` (`PerspectiveCamera`) shaded solid meshes + crack-plane projection in `0A`, `1A`, `1B`, `1C`, `3B`, `3C`, `4A`, `6A` (following `anchors/ANCHOR_REGISTRY.md`), paired with HiDPI 2D Canvas plots, cards, and registered typography (`stage.drawText`)
* **Color Palette (Strict Semantic Roles + First-Use Legend Chip)**:
  * Display a subtle top-right **Legend Chip** the first time each color appears so viewers build a consistent visual vocabulary.
  * Background: Deep mottled cobalt-to-wine gradient (`#080F28` base with subtle `64px` engineering grid)
  * `#80EEFF` (Cyan / Ice): **Elastic fields, Mode I, mesh geometry & Rust architecture**
  * `#FFD458` (Yellow): **Energy/work weight ($q$-field, traction work, Mode II, Option 3 FAD curve)**
  * `#FF917B` (Coral): **Singularity, plasticity, residual stress & failure/divergence warnings**
  * `#4ADE80` (Emerald): **Convergence, path independence, cross-checks & safe validation margins**
  * `#FAFCFF` (White) headlines & equations | `#B8C7E0` (Muted) axes, citations & subtitles
* **Typography**:
  * Headlines & UI: `"Helvetica Neue", Arial, sans-serif` (700–800 weight)
  * Equations (`role: "formula"`): `"STIX Two Text", Georgia, "DejaVu Serif", serif` (italic)
* **Audio & TTS Phonetics**:
  * BGM preset: `editorial_pulse` (sidechain-ducked under voiceover, mastered to `-14 LUFS`)
  * Voiceover: Neural TTS (`en-US`), calm documentary engineering tone (\~135–145 wpm)
  * **Phonetic Normalization Rule for `narration.txt`**: Use the exact phonetic tokens below in `narration.txt` (matching Section 2 scripts verbatim) while keeping standard mathematical symbols on-screen:
    * `K_I, K_II, K_III` $\to$ `"K-one"`, `"K-two"`, `"K-three"` | `T_11, T_33` $\to$ `"T-eleven"`, `"T-thirty-three"`
    * `J̄_1..J̄_8` $\to$ `"J-bar one"` .. `"J-bar eight"` | `W_0` $\to$ `"W-naught"` | `r^{-1/2}` $\to$ `"one over root r"`
    * `K_r, L_r` $\to$ `"K-r"`, `"L-r"` | `HRR` $\to$ `"H-R-R"` | `Lei` $\to$ `"Lay"` | `Raju–Newman` $\to$ `"Rah-joo Newman"`
    * `0-ULP` $\to$ `"zero U-L-P"` | `ASME V&V 10` $\to$ `"A-S-M-E V and V ten"`
  * Procedural Foley SFX: `click`, `sub_drop`, `whoosh`, `data_tick`, `marker`, `chime`

## 2. Sub-Act Storyboard, Narration & Word-Anchored Cues (18 Sub-Acts, \~460s / \~7m 40s)

### Act 00 · Cold Open (`~20s`)

| Sub-Act | Est. Dur. | Narration Script (Phonetic TTS-Ready) | Layout, Visuals & Equations | Word-Anchored Cues (`captions.json`) |
| :--- | :--- | :--- | :--- | :--- |
| **0A · The Real Engineering Question** | `~20s` | *"Imagine a crack discovered in a welded pressure vessel during inspection. Shutting down costs millions; ignoring it risks catastrophic fracture. Answering whether it is safe to keep running requires turning three-dimensional fracture mechanics into a verified fitness-for-service assessment—and that is what our Rust solver does."* | **Full-width 3D → Split** *(Anchor: `0A_vessel_crack`)*: 3D shaded welded pipe/vessel wall with a glowing Coral surface crack zooming in, then sliding left as an API 579 Option 3 FAD curve + sample assessment point $(L_r, K_r)$ fades in on the right. Subtle title card at end: `SIF & J-Integral: From Physics to Rust`. | `on "crack"` $\to$ `sub_drop`<br>`on "millions"` $\to$ `data_tick`<br>`on "fitness-for-service"` $\to$ `whoosh` + FAD preview<br>`+3s silence hold` |

### Act 01 · Linear Elastic Fracture Mechanics (`~88s`)

| Sub-Act | Est. Dur. | Narration Script (Phonetic TTS-Ready) | Layout, Visuals & Equations | Word-Anchored Cues (`captions.json`) |
| :--- | :--- | :--- | :--- | :--- |
| **1A · The Singularity & What $K$ Means** | `~29s` | *"Near any sharp elastic crack tip, linear theory predicts stress shooting toward infinity as one over root r. The infinity itself isn't real—real metals yield—but the physics it signals is. The stress intensity factor K sets the amplitude of that entire stress field, unifying remote load, crack length, and component geometry into one severity number."* | **Left**: 3D cracked block zooming into tip + polar $(r, \theta)$ overlay. **Right**: Live curve $\sigma_{ij}(r,\theta) = \frac{K}{\sqrt{2\pi r}} f_{ij}(\theta)$ spiking at $r \to 0$ (Coral glow + Legend Chip: `Coral = Singularity / Plasticity`). **Footer**: $K = Y\sigma\sqrt{\pi a}$ (`Load × Crack Size × Geometry → 1 Amplitude`). | `on "infinity"` $\to$ `sub_drop`<br>`on "amplitude"` $\to$ `marker` highlight $K$<br>`on "geometry"` $\to$ `click` reveal $K = Y\sigma\sqrt{\pi a}$<br>`+3s silence hold` |
| **1B · Three Loading Modes ($K_I, K_{II}, K_{III}$)** | `~22s` | *"A crack can deform in three fundamental ways: Mode One pulls the faces open, Mode Two slides them in-plane, and Mode Three tears them out-of-plane. Each mode carries its own stress intensity factor—K-one, K-two, and K-three—and real 3D cracks often experience all three at once."* | **3-column animated showcase** *(Anchor: `1B_three_modes`)*: Continuous shaded solid blocks with intact back ligament and tinted crack faces—**Mode I: Opening** ($K_I$, Cyan), **Mode II: In-Plane Shear** ($K_{II}$, Yellow), **Mode III: Out-of-Plane Tearing** ($K_{III}$, Coral). All three pulse together at the close. | `on "Mode One"` $\to$ `click` col 1<br>`on "Mode Two"` $\to$ `click` col 2<br>`on "Mode Three"` $\to$ `click` col 3<br>`on "all three"` $\to$ `chime`<br>`+2s silence hold` |
| **1C · FEA Mesh Divergence, Quarter-Point Elements & SSY** | `~37s` | *"In finite elements, peak nodal stress at a crack tip never converges—it climbs forever as you refine the mesh, while K stays steady. To capture that one-over-root-r strain field cleanly, engineers collapse 20-node brick elements into wedges and shift their mid-side nodes to the quarter-point position. Even then, K only holds under small-scale yielding: once the plastic zone grows large, linear elasticity breaks down."* | **3-column** *(Anchor: `1C_quarter_point`)*: **Left**: Coral `Peak Tip Stress` diverging upward vs. flat Cyan `SIF (K)`. **Center**: Straight-edged 20-node hex collapsing into a crack-tip wedge with Ring-1 mid-side nodes sliding $L/2 \to L/4$. **Right**: SSY (`K valid`) vs. LSY (`Coral zone overwhelms tip → LEFM fails`). | `on "never converges"` $\to$ `data_tick`<br>`on "quarter-point"` $\to$ `click` slide mid-side nodes<br>`on "breaks down"` $\to$ `sub_drop` expand plastic zone<br>`+3s silence hold` |

| Sub-Act | Est. Dur. | Narration Script (Phonetic TTS-Ready) | Layout, Visuals & Equations | Word-Anchored Cues (`captions.json`) |
| :--- | :--- | :--- | :--- | :--- |
| **2A · The Energy Sink & Rice's Contour** | `~27s` | *"To go beyond linear elasticity, Rice's J-integral reframes fracture as an energy balance. Picture the crack tip as an energy sink surrounded by a closed fence, gamma. Integrating around that fence, J equals the strain energy density W stored inside minus the mechanical traction work flowing across the boundary."* | **Left** *(Anchor: `2A_rice_contour`)*: 2D crack tip as glowing energy sink with flux streamlines crossing counter-clockwise contour $\Gamma$ (starting on lower face, ending on upper face) and outward normal $\mathbf{n}$. **Right**: $J = \int_\Gamma \left(W\,dx_2 - T_i \frac{\partial u_i}{\partial x_1}\,ds\right)$ with Cyan (`W`) and Yellow (`T_i u_{i,1}` + Legend Chip: `Yellow = Energy / Weight`) callouts. | `on "energy sink"` $\to$ `whoosh`<br>`on "W"` $\to$ `marker` highlight Cyan<br>`on "traction work"` $\to$ `marker` highlight Yellow<br>`+3s silence hold` |
| **2B · Deformation Plasticity, HRR & $J$-Dominance** | `~24s` | *"Strictly speaking, Rice's path-independent energy balance assumes deformation plasticity with no unloading. In real elastic-plastic metals, J's deeper physical meaning is as the amplitude of the H-R-R crack-tip stress and strain field—playing the exact role K played in linear elasticity, right up until large-scale yielding or crack growth destroys J-dominance."* | **Left** *(Anchor: `2B_hrr_annulus`)*: Comparison cards `LEFM: K sets 1/√r field` $\longrightarrow$ `EPFM: J sets HRR field (r^{-1/(n+1)})`. **Right**: Nested crack-tip zones showing valid `J-Dominant Annulus` (Emerald ring) shrinking as plasticity/constraint loss expands (Coral). | `on "deformation plasticity"` $\to$ `click`<br>`on "H-R-R"` $\to$ `marker` highlight HRR card<br>`on "destroys"` $\to$ `sub_drop` shrink annulus<br>`+2s silence hold` |
| **2C · Path Independence & The $K\text{–}J$ Bridge** | `~22s` | *"Within those bounds, shrink the fence near the tip or expand it far away—J returns the same value. That path independence is what makes J practical in finite elements, and in the linear elastic limit J reduces directly to the energy release rate G, linking straight back to K-one, K-two, and K-three."* | **Center**: Three concentric contours $\Gamma_1, \Gamma_2, \Gamma_3$ pulsing outward in Emerald (`J(Γ₁) = J(Γ₂) = J(Γ₃)` + Legend Chip: `Emerald = Path Independence / Verified`). **Footer**: $J = G = \frac{K_I^2 + K_{II}^2}{E^*} + \frac{K_{III}^2}{2\mu}$. | `on "same value"` $\to$ `data_tick` pulse contours<br>`on "energy release rate"` $\to$ `chime` reveal $K\text{–}J$ bridge<br>`+3s silence hold` |

### Act 03 · From 2D Contour to 3D Domain Integral (`~73s`)

| Sub-Act | Est. Dur. | Narration Script (Phonetic TTS-Ready) | Layout, Visuals & Equations | Word-Anchored Cues (`captions.json`) |
| :--- | :--- | :--- | :--- | :--- |
| **3A · Roadmap & Why Energy Integrals Win** | `~22s` | *"Now that we have the physics of K and J, how do we compute them accurately in 3D? Classical displacement extrapolation and nodal stress fitting are sensitive to near-tip mesh quality. Energy-based domain and interaction integrals average over element volumes away from the tip, making them far more robust on practical engineering meshes."* | **Top (first 6s)**: Compact roadmap bar `1–2. Theory ✓  →  [3–5. 3D Computation]  →  6. Validation`. **Center**: Clean 2-column comparison card: `Nodal Stress / Disp. Extrapolation` (Coral: tip-sensitive, fine-mesh dependent) vs. `Domain / Interaction Integrals` (Emerald: volume-averaged, mesh-robust). | `on "compute them"` $\to$ `whoosh` roadmap bar<br>`on "sensitive"` $\to$ `click` left card<br>`on "robust"` $\to$ `chime` right card<br>`+2s silence hold` |
| **3B · 3D Divergence Theorem & Tensor $H_{kj}$** | `~27s` | *"Instead of evaluating a noisy line integral on singular 3D tip nodes, Moran and Shih wrap a vanishing tube around a crack-front segment inside a surrounding volume. Introducing the quasi-static energy-momentum tensor H and applying the divergence theorem converts that delicate surface integral into a smooth volume integral over surrounding finite elements."* | **Left** *(Anchor: `3B_moran_shih`)*: 3D curved front $L_c$ with orthonormal triad $(X_1, X_2, X_3)$, shrinking inner tube $S_t$, and outer volume $V_0$ (Moran & Shih 1987 Fig. 2c). **Right**: Quasi-static $H_{kj} = W\delta_{kj} - \sigma_{ij}u_{i,k}$ morphing into $\lim_{\Gamma\to 0}\oint_{S_t} H_{1j}m_j\,dS \;\Longrightarrow\; -\int_{V_0}(H_{1j}q_{,j} + H_{1j,j}q)\,dV_0$. | `on "vanishing tube"` $\to$ `whoosh` shrink $S_t$<br>`on "divergence theorem"` $\to$ `marker` trigger equation morph<br>`+3s silence hold` |
| **3C · Automatic Hex20 Rings & Plateau $q$-Function** | `~24s` | *"WARP3D builds concentric rings of 20-node brick elements automatically from mesh connectivity—starting from those collapsed quarter-point wedges in Ring One. A smooth plateau weight function q equals one on the crack front and drops to zero on the outer boundary, normalized by the effective virtual crack-front area A-q."* | **Left** *(Anchor: `3C_hex20_rings`)*: Straight-edged polygonal spider-web mesh of 4 concentric Hex20 rings (`Ring 1` collapsed wedges $\to$ `Ring 4`) lighting up ring-by-ring. **Right**: Plateau $q(\mathbf{X})$ profile (`q = 1` Yellow $\to$ `q = 0` outer ring) + normalization pill $J_{\text{mean}}(L_c) = \bar{J}/A_q,\; A_q = \int_{L_c} q(s)\,ds$. | `on "Ring One"` $\to$ `click` light Ring 1–4<br>`on "plateau"` $\to$ `marker` draw $q$-ramp<br>`on "A-q"` $\to$ `click` reveal normalization<br>`+2s silence hold` |

### Act 04 · Finite-Strain Formulation & Weld Residual Stress (`~58s`)

| Sub-Act | Est. Dur. | Narration Script (Phonetic TTS-Ready) | Layout, Visuals & Equations | Word-Anchored Cues (`captions.json`) |
| :--- | :--- | :--- | :--- | :--- |
| **4A · Finite-Strain Frame & WARP3D's 8 Terms** | `~27s` | *"Under large crack-tip blunting, we pull the integral back to the undeformed reference frame using the first Piola-Kirchhoff stress P and reference energy W-naught. WARP3D sums the full domain integral across eight modular terms: mechanical work, dynamic inertia—where kinetic energy L enters—crack-face pressure, thermal gradients, and initial-state residual stress."* | **Left** *(Anchor: `4A_finite_strain`)*: Undeformed ($\Omega_0$) $\xrightarrow{\mathbf{F}}$ Deformed ($\Omega$) element morph with $\mathbf{P} = (\det\mathbf{F})\boldsymbol{\sigma}\mathbf{F}^{-T}$ and $W_0$. **Right**: Clean 5-row modular stack for $\bar{J} = \sum_{k=1}^8 \bar{J}_k$: `J̄₁, J̄₂` Mechanical ($\mathbf{P}, W_0$), `J̄₃, J̄₄` Dynamic Inertia ($\rho_0, L$), `J̄₅` Crack-Face Pressure, `J̄₆` Thermal/Eigenstrain, `J̄₇, J̄₈` Initial-State Residual Stress. | `on "Piola-Kirchhoff"` $\to$ `whoosh` morph $\mathbf{F}$<br>`on "eight modular"` $\to$ `click` stagger 5 term rows<br>`on "residual stress"` $\to$ `marker` highlight `J̄₇, J̄₈`<br>`+3s silence hold` |
| **4B · Weld Residual Stress & Path-Independence Recovery** | `~31s` | *"Welds are where naive J calculations quietly fail. Pre-existing plastic work from welding makes standard Rice J drift with domain size. Following Lay, O'Dowd, and Webster, subtracting pre-crack plastic work and adding the initial-strain gradient in J-bar seven and J-bar eight restores path independence across outer rings—a behavior our Rust benchmarks reproduce within one percent."* | **Left**: 2-curve plot credited `Lei, O'Dowd & Webster (2000)`—dashed Coral `Unmodified Rice J` drifting downward vs. solid Emerald `Modified J` staying flat for $R/a > 0.1$, with equation $W = W^{\text{total}} - W^p\big\vert_{n_{is}}$. **Right**: `fieldcraft-WARP3D` Ring 2–5 convergence bars from `data/ring_convergence.json` (`< 1.0%` Emerald badge; stamp `Illustrative` if data file absent). | `on "quietly fail"` $\to$ `sub_drop` draw Coral drift<br>`on "restores"` $\to$ `chime` draw Emerald flat curve<br>`on "one percent"` $\to$ `data_tick` animate ring bars<br>`+3s silence hold` |

| Sub-Act | Est. Dur. | Narration Script (Phonetic TTS-Ready) | Layout, Visuals & Equations | Word-Anchored Cues (`captions.json`) |
| :--- | :--- | :--- | :--- | :--- |
| **5A · Roadmap & Williams Superposition** | `~29s` | *"Domain J gives total energy release rate, not individual K modes. To separate them in 3D, Walters, Paulino, and Dodds superpose our finite element solution with analytical Williams auxiliary fields. Canceling the self-energies leaves the cross-term interaction integral I, evaluated in straight-edge local coordinates along each front segment."* | **Top (first 5s)**: Roadmap bar `1–4. Theory & Domain J ✓  →  [5. Interaction Integral]  →  6. Validation`. **Center**: Visual banner `Actual FEA (1) ⊕ Williams Auxiliary (2) → (S)` + equation morph $\bar{J}^{(S)} = \bar{J}^{(1)} + \bar{J}^{(2)} + \bar{I}(s)$ expanding to the homogeneous volume integrand $\bar{I}(s) = \int_{V}\left[\sigma_{ij}^{(1)}u_{j,1}^{(2)} + \sigma_{ij}^{(2)}u_{j,1}^{(1)} - \sigma_{jk}^{(1)}\varepsilon_{jk}^{(2)}\delta_{1i}\right]q_{,i}\,dV$ (WARP3D Eq. 4.5.5). **Footer**: Local straight-edge $(r, \theta)$ pill ($r = \lVert AB \times AP \rVert / \lVert AB \rVert$). | `on "separate them"` $\to$ `whoosh` roadmap bar<br>`on "superpose"` $\to$ `click` merge fields<br>`on "cross-term"` $\to$ `marker` highlight $\bar{I}(s)$ integrand<br>`+3s silence hold` |
| **5B · Isolating 3 $K$'s, 2 $T$-Stresses & Energy Cross-Check** | `~28s` | *"By setting one unit Williams mode at a time and zeroing the others, orthogonality isolates K-one, K-two, and K-three directly—including exact crack-face pressure integration. Swapping in a unit point-force auxiliary field extracts T-eleven, and crack-front axial strain yields T-thirty-three. Recombining our Rust K values matches domain J within half a percent."* | **Top** *(Anchor: `5B_mode_isolation`)*: 4 symmetric extraction cards lighting up sequentially:<br>1. **Mode I (Cyan)**: Tag `Unit aux: K_I^(2)=1, others=0` $\to$ $K_I = \frac{E^*}{2} I_I$<br>2. **Mode II (Yellow)**: Tag `Unit aux: K_II^(2)=1, others=0` $\to$ $K_{II} = \frac{E^*}{2} I_{II}$<br>3. **Mode III (Coral)**: Tag `Unit aux: K_III^(2)=1, others=0` $\to$ $K_{III} = \mu I_{III}$<br>4. **3D $T$-Stresses (Emerald/White)**: Tag `Michell line load f along X_1` $\to$ $T_{11} = \frac{E^*}{f} I_T$ and $T_{33} = E\varepsilon_{33} + \nu T_{11}$.<br>**Footer**: `fieldcraft-WARP3D` Emerald cross-check $\lvert J_{\text{domain}} - [(K_I^2+K_{II}^2)/E^* + K_{III}^2/(2\mu)]\rvert / J_{\text{domain}} < 0.5\%$. | `on "K-one"` $\to$ `click` cards 1–3<br>`on "point-force"` $\to$ `marker` card 4 ($T_{11}, T_{33}$)<br>`on "half a percent"` $\to$ `chime` Emerald bar<br>`+3s silence hold` |

### Act 06 · Worked 3D Example, Rust Validation & Option 3 FAD (`~91s`)

| Sub-Act | Est. Dur. | Narration Script (Phonetic TTS-Ready) | Layout, Visuals & Equations | Word-Anchored Cues (`captions.json`) |
| :--- | :--- | :--- | :--- | :--- |
| **6A · Worked 3D Example: Semi-Elliptical Surface Crack** | `~31s` | *"Here is why full 3D matters. Take a classic semi-elliptical surface crack under tension: K varies continuously along the curved front from the free surface to the deepest point. Plotting our solver's K-one curve against the benchmark Rah-joo Newman solution shows tight agreement across the entire front, with concentric rings converging cleanly."* | **Top (first 4s)**: Roadmap bar `1–5. Theory & Solvers ✓  →  [6. 3D Results & Validation]`. **Left** *(Anchor: `6A_semi_elliptical`)*: 3D shaded plate with glowing semi-elliptical crack front swept by $\phi = 0^\circ \to 90^\circ$ (display `a/c`, `a/t` from `data/raju_newman_ki.json`). **Right**: Animated $K_I(\phi)$ curve (`fieldcraft-WARP3D` Cyan dots on White dashed `Raju–Newman` reference) + inset Ring 2–5 bars (`Illustrative / Schematic` badge if JSON absent). | `on "surface crack"` $\to$ `whoosh` 3D mesh<br>`on "Rah-joo Newman"` $\to$ `data_tick` sweep $\phi$ along front<br>`on "converging"` $\to$ `chime` inset rings<br>`+3s silence hold` |
| **6B · Deterministic Rust Port, 0-ULP Parity & V&V 10** | `~25s` | *"Under the hood, we ported all eleven WARP3D Fortran domain-integral routines into a thread-safe, deterministic Rust fracture engine. Across 37 meshes and 43 WARP3D golden benchmarks under matching quadrature, our outputs hit zero U-L-P bit identity—and achieve a 5.1 percent validation metric against our 10 percent acceptance criterion, following the A-S-M-E V and V ten framework."* | **Top**: Clean pipeline `11 WARP3D di*.f Routines → crates/fracture_engine (Rust)` + diff line (`Δ = 0.000000000000000e0`). **Bottom**: Two large KPI cards—Cyan `0-ULP Bit-Identity · 37 Meshes · 43 Goldens` and Emerald `ASME V&V 10 Framework · Validation Metric = 5.1% (Criterion ≤ 10%)` with margin bar. | `on "Rust"` $\to$ `whoosh` architecture flow<br>`on "zero U-L-P"` $\to$ `chime` diff line<br>`on "5.1 percent"` $\to$ `chime` V&V 10 card<br>`+2s silence hold` |
| **6C · API 579-1 Part 9 Option 3 FAD** | `~21s` | *"Returning to our opening question: running 50 converged elastic-plastic J steps constructs the component-specific API 579 Option 3 Failure Assessment curve, K-r equals root J-elastic over J-elastic-plastic. Plotting the flaw's load-case assessment point L-r, K-r with safety factors against that curve gives the engineer a rigorous fitness-for-service decision."* | **Full-width animated FAD** loaded from `data/option3_fad.json` (stamp `Illustrative` if absent): 50 Yellow dots trace out the **Option 3 boundary curve** $K_r = f_3(L_r) = \sqrt{J_e/J_{ep}}$ (`50 EPFM Steps Build Curve`), then a distinct glowing Emerald diamond plots a **separate example assessment point $(L_r, K_r)$ with safety-factor bars** inside the safe region. | `on "50 converged"` $\to$ `data_tick` trace curve<br>`on "assessment point"` $\to$ `marker` drop $(L_r, K_r)$ diamond<br>`on "decision"` $\to$ `chime`<br>`+3s silence hold` |
| **6D · Scope, Limitations & Repository** | `~14s` | *"Every verified tool has clear boundaries: this framework covers stationary cracks without tearing growth and relies on well-characterized initial residual-stress states. For the full equations, benchmarks, and Rust source code, check out the fieldcraft-WARP3D repository linked below."* | **Left**: Clean `Current Scope & Boundaries` card (2 crisp bullets: `Stationary cracks (no J–R tearing)` and `Initial residual-stress field assumptions`). **Right**: High-contrast repository card `fieldcraft-WARP3D` (`Full derivations · 43 WARP3D goldens · Rust source`). | `on "boundaries"` $\to$ `click` limits card<br>`on "repository"` $\to$ `chime` repo card<br>`+3s closing hold` |

## 3. Grounded Equations & Technical Footnotes

* **Asymptotic Crack-Tip Field (`1A`–`1B` — Anderson Ch. 2, Table 2.1–2.3; Walters et al. 2005 Eq. 4)**:

  $$
  \sigma_{ij} = \frac{K_I}{\sqrt{2\pi r}} f_{ij}^{I}(\theta) + \frac{K_{II}}{\sqrt{2\pi r}} f_{ij}^{II}(\theta) + \frac{K_{III}}{\sqrt{2\pi r}} f_{ij}^{III}(\theta)
  $$

* **2D Rice $J$-Integral & LEFM Bridge (`2A`–`2C` — Anderson Sec. 3.2.2, App. A3.2; Lei et al. 2000 Eq. 1 & 18)**:

  $$
  J = \int_\Gamma \left(W\delta_{1i} - \sigma_{ij}\frac{\partial u_j}{\partial x_1}\right) n_i\,ds, \qquad J = \frac{K_I^2 + K_{II}^2}{E^*} + \frac{K_{III}^2}{2\mu}
  $$

* **Quasi-Static 3D Domain Integral (`3B`–`3C` — Moran & Shih 1987 Eq. 4.3, 7.9–7.10; Anderson Sec. 12.3; WARP3D 18.5.0 Ch. 4.2.8)**:

  $$
  H_{kj} = W\delta_{kj} - \sigma_{ij} u_{i,k}, \qquad J_{\text{mean}}(L_c) = \frac{\bar{J}}{A_q} = \frac{-\int_{V_0} \left(H_{1j} q_{,j} + H_{1j,j} q\right) dV_0}{\int_{L_c} q(s)\,ds}
  $$

  *(Kinetic energy density $L$ enters $H_{kj} = (W + L)\delta_{kj} - \sigma_{ij} u_{i,k}$ in dynamic terms $\bar{J}_3, \bar{J}_4$; crack-face traction surface term enters in $\bar{J}_5$.)*

* **Finite-Strain 8-Term Domain $J$ & Residual Stress (`4A`–`4B` — Moran & Shih 1987 Sec. 9; WARP3D 18.5.0 Ch. 3.1.1, Ch. 4.2–4.4 Eq. 4.2.50–4.2.57; Lei et al. 2000 Eq. 3, 5, 7, 8)**:

  $$
  \mathbf{P} = (\det\mathbf{F})\,\boldsymbol{\sigma}\mathbf{F}^{-T}, \qquad \bar{J} = \sum_{k=1}^{8} \bar{J}_k, \qquad W = W^{\text{total}} - W^p\big\vert_{n_{is}}, \qquad \varepsilon_{ij}^m = (\varepsilon_{ij}^e + \varepsilon_{ij}^p) - \varepsilon_{ij}^p\big\vert_{n_{is}}
  $$

  *Quadrature footnote (for repo docs)*: WARP3D 18.5.0 defaults to `2×2×2` (8-pt) for Hex20 (with 9-pt and 14-pt options); 0-ULP parity benchmarks run under matching integration rules, while FieldCraft's standalone crack-tip benchmark workflow also supports `3×3×3` (27-pt) for collapsed wedges.

* **3D Interaction Integral, Mode Isolation & $T$-Stresses (`5A`–`5B` — Walters et al. 2005 Eq. 10, 16–23; WARP3D 18.5.0 Sec. 4.5, Eq. 4.5.5, 4.5.29–4.5.35; Nakamura & Parks 1992)**:

  $$
  \bar{I}(s) = \int_{V}\left[\sigma_{ij}^{(1)}u_{j,1}^{(2)} + \sigma_{ij}^{(2)}u_{j,1}^{(1)} - \sigma_{jk}^{(1)}\varepsilon_{jk}^{(2)}\delta_{1i}\right]q_{,i}\,dV - \int_{S_2+S_3} t_j^{(1)}u_{j,1}^{(2)}q\,dS
  $$

  $$
  K_I = \frac{E^*}{2} I_I, \qquad K_{II} = \frac{E^*}{2} I_{II}, \qquad K_{III} = \mu I_{III}, \qquad T_{11} = \frac{E^*}{f} I_T, \qquad T_{33} = E\,\varepsilon_{33} + \nu\,T_{11}
  $$

  *(Isolating each $K$ sets one unit Williams auxiliary mode active and the other two to zero; $T_{11}$ uses the Michell line-load auxiliary field $f$ along $X_1$, valid for 2D in-plane Mode I/II and 3D Mode I; $T_{33}$ combines $T_{11}$ with crack-front axial strain $\varepsilon_{33}$ per WARP3D Sec. 4.5.5 & 4.5.6.7. Straight-edge local coordinate: $r = \lVert AB \times AP \rVert / \lVert AB \rVert$.)*

## 4. CLI Reproduction, Anchor Verification & Data Asset Contract

Assuming `explainer-video` is cloned at `$EXPLAINER_ROOT` with `npm install` completed:

1. **Synthesize per-sub-act WAVs + real silence gaps**:

   * Generate each sub-act (`0A`–`6D`) from its phonetic text in Section 2, insert the exact silence duration (`2.0s` or `3.0s` of PCM silence) between sub-acts, stitch into `projects/sif-j-integral/voice.wav`, and merge/offset word timestamps into `projects/sif-j-integral/captions.json` (plus `captions.srt`).

2. **Normalized word-anchored cue matching**:

   * Derive each sub-act's `[startSec, endSec]` (including its trailing silence hold) from the stitched `captions.json`, matching trigger phrases within each sub-act's normalized lowercase alphanumeric token span.

3. **Tier-1 Anchor Visual Verification (`projects/sif-j-integral/anchors/`)**:

   * Before implementing any Tier-1 sub-act (`0A`, `1B`, `1C`, `2A`, `2B`, `3B`, `3C`, `4A`, `5B`, `6A`), inspect its `.png` (and `.svg` geometry) and read its Geometry Contract in `anchors/ANCHOR_REGISTRY.md`. Render a single 1080p still frame at peak displacement/reveal and verify the Peak-Frame Check passes before moving on.

4. **Real Solver Data vs. Illustrative Guardrail**:

   * Place exported solver data in `projects/sif-j-integral/data/`: `ring_convergence.json` (`4B`), `raju_newman_ki.json` (`6A`), `option3_fad.json` (`6C`).
   * **Hard rule**: If any JSON file is absent, render a clearly labeled `Illustrative / Schematic` badge on that chart—never fabricate numbers and present them as real solver output.

5. **Run `16:9` Readcheck QA & Render 1080p MP4**:

   ```bash
   node "$EXPLAINER_ROOT/core/render/readcheck.mjs" \
     projects/sif-j-integral/index.html \
     --aspect 16:9
   
   node "$EXPLAINER_ROOT/core/build-film.mjs" \
     projects/sif-j-integral/index.html \
     --aspect 16:9 \
     --fps 30 \
     --out out/sif_j_integral_explainer_v5_2.mp4 \
     --poster out/poster.webp
   ```

## 5. Prompt Template for Your CLI Agent

> Using `explainer-video`, `sif-j-video-spec-v5.2.md`, and `projects/sif-j-integral/anchors/ANCHOR_REGISTRY.md`, build `projects/sif-j-integral/index.html` in the `engineering-force-diagram` style (`16:9` 1080p only) with 18 modular sub-act renderers (`renderSubAct0A`–`renderSubAct6D`). For every Tier-1 sub-act (`0A`, `1B`, `1C`, `2A`, `2B`, `3B`, `3C`, `4A`, `5B`, `6A`), inspect its matching anchor PNG/SVG and Geometry Contract before coding, then render and visually verify a peak-displacement 1080p still frame against the anchor before proceeding. Synthesize each sub-act's phonetic narration from Section 2 with real trailing silence, stitch into `voice.wav`, and align `captions.json`. Load `4B`, `6A`, and `6C` plots from `projects/sif-j-integral/data/*.json` if present; otherwise stamp `Illustrative / Schematic`. Run `readcheck.mjs --aspect 16:9` until it passes, then render the final 1080p MP4 with `build-film.mjs`.