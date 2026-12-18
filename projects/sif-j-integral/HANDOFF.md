# SIF & J-Integral (`projects/sif-j-integral`) — Modular Handoff

## Sub-Act Checklist (18 Total, Spec v5.1)
- [x] `0A` Cold Open: Vessel Flaw & Option 3 FAD Preview
- [x] `1A` Singularity (`1/√r`) & `K` | [x] `1B` Modes `K_I, K_II, K_III` | [x] `1C` Mesh Divergence, Quarter-Point Hex20 & SSY/LSY
- [ ] `2A` Rice Energy Sink | [ ] `2B` Deformation Plasticity & HRR | [ ] `2C` Path Independence & `K–J` Bridge
- [ ] `3A` Roadmap & Why Energy Wins | [ ] `3B` Divergence Theorem & `H_kj` | [ ] `3C` Hex20 Rings & Plateau `q`
- [ ] `4A` Finite-Strain & 8 Terms | [ ] `4B` Weld Residual Stress Recovery
- [ ] `5A` Williams Superposition (`I`) | [ ] `5B` Mode Separation, `T`-Stress & Cross-Check
- [x] `6A` Semi-Elliptical BM-01 (`K_I(φ)` + Rings) | [ ] `6B` Rust 0-ULP & V&V 10 | [ ] `6C` Option 3 FAD | [ ] `6D` Scope & Repo

## `renderSubActXX(ctx, state)` Contract
- Export `SUBACT_XX = { id, act, title, holdSec, cues: { key: { phrase, fallback } }, sfx: [{ cue, sfx, gain }] }` and `renderSubActXX(ctx, state)` in `subacts/subact_xx.js`, then register in `REGISTRY` in `index.html` + `SUB_ACTS` in `scripts/build_audio.py`.
- `ctx`: `{ stage, c, three, data: { raju, fad, rings }, theme: { COLORS, HEX, FONTS, SPACE, ACTS }, ui, math: { M, drawMathExpr }, motion }`.
- `state`: `{ t, localT, alpha, cues, subactId }`. Clear 3D via `three.clear()` in 2D-only sub-acts; register formulas via `math.drawMathExpr` and headings/labels via `stage.drawText`.
- Batch preview: pass `?only=1B,1C` to `index.html` and slice WAV via `scripts/build_audio.py --slice-only ...`.

## Available `data/*.json` & Keys (Fallback stamps `isIllustrative: true`)
- `data/raju_newman_ki.json` (`6A`): `geometry.{a,c,t,a_c,a_t}`, `units.{j,k}`, `stations[].{phi_deg,fieldcraft_ki,raju_newman_ki,warp3d_ki,j_mean,rings}`, `deepest_station_rings_2_to_5[].{ring,j}`, `deepest_ring_spread_pct`.
- `data/option3_fad.json` (`0A,6C`): `l_r_max`, `curve_points[].{step,l_r,k_r_allow,j_e,j_ep}`, `assessment_point.{l_r,k_r,reserve_factor,safe,safety_margin_kr,safety_margin_lr}`.
- `data/ring_convergence.json` (`4B`): `sigma_0_mpa`, `units.{j,sigma_y}`, `rings_2_to_5[].{ring,j}`, `rings_curve[].{ring,r_over_a,modified_j,unmodified_rice_j}`, `modified_rings_2_to_5_spread_pct`, `unmodified_rings_2_to_5_spread_pct`.

## Continuity Notes
- Palette: Cyan `#80EEFF` (Elastic/Mode I/Mesh), Yellow `#FFD458` (q/Mode II/FAD), Coral `#FF917B` (Singularity/Plasticity/WRS/Mode III), Emerald `#4ADE80` (Verified/Safe/Convergence).
- 7-Act progress bar in `shared/ui.js` (`drawActProgressBar`) replaces sub-act labels; TTS uses `"Raju Newman"` in `en-US-ChristopherNeural` (`-4%` rate).
