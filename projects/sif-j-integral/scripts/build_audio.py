#!/usr/bin/env python3
"""
Synthesize per-sub-act neural TTS WAVs via edge-tts (en-US-ChristopherNeural),
append explicit silence holds (+2s/+3s), stitch into voice.wav, and emit
offset-aligned captions.json + external captions.srt.

Also supports `--slice-only 1B,1C --slice-wav <out.wav>` to extract an exact
sample-aligned subset WAV from an existing stitched voice.wav + captions.json.
"""

import argparse
import json
import os
import sys
import tempfile
import wave
import numpy as np

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../.."))
sys.path.insert(0, os.path.join(REPO_ROOT, "core/audio"))
from tts_align import generate_voiceover, write_srt  # noqa: E402

SR = 48000

SUB_ACTS = [
    {
        "id": "0A",
        "title": "0A · The Real Engineering Question",
        "hold_sec": 3.0,
        "text": (
            "Imagine a crack discovered in a welded pressure vessel during inspection. "
            "Shutting down costs millions; ignoring it risks catastrophic fracture. "
            "Answering whether it is safe to keep running requires turning three-dimensional "
            "fracture mechanics into a verified fitness-for-service assessment—and that is "
            "what our Rust solver does."
        ),
    },
    {
        "id": "1A",
        "title": "1A · The Singularity & What K Means",
        "hold_sec": 3.0,
        "text": (
            "Near any sharp elastic crack tip, linear theory predicts stress shooting toward "
            "infinity as one over root r. The infinity itself isn't real—real metals yield—but "
            "the physics it signals is. The stress intensity factor K sets the amplitude of that "
            "entire stress field, unifying remote load, crack length, and component geometry "
            "into one severity number."
        ),
    },
    {
        "id": "1B",
        "title": "1B · Three Loading Modes (K_I, K_II, K_III)",
        "hold_sec": 2.0,
        "text": (
            "A crack can deform in three fundamental ways: Mode One pulls the faces open, "
            "Mode Two slides them in-plane, and Mode Three tears them out-of-plane. "
            "Each mode carries its own stress intensity factor—K-one, K-two, and K-three—and "
            "real 3D cracks often experience all three at once."
        ),
    },
    {
        "id": "1C",
        "title": "1C · FEA Mesh Divergence, Quarter-Point Elements & SSY",
        "hold_sec": 3.0,
        "text": (
            "In finite elements, peak nodal stress at a crack tip never converges—it climbs forever "
            "as you refine the mesh, while K stays steady. To capture that one-over-root-r strain "
            "field cleanly, engineers collapse 20-node brick elements into wedges and shift their "
            "mid-side nodes to the quarter-point position. Even then, K only holds under small-scale "
            "yielding: once the plastic zone grows large, linear elasticity breaks down."
        ),
    },
    {
        "id": "6A",
        "title": "6A · Worked 3D Example: Semi-Elliptical Surface Crack",
        "hold_sec": 3.0,
        "text": (
            "Here is why full 3D matters. Take a classic semi-elliptical surface crack under tension: "
            "K varies continuously along the curved front from the free surface to the deepest point. "
            "Plotting our solver's K-one curve against the benchmark Raju Newman solution shows "
            "tight agreement across the entire front, with concentric rings converging cleanly."
        ),
    },
]


def read_pcm_stereo(wav_path: str) -> np.ndarray:
    with wave.open(wav_path, "rb") as wf:
        assert wf.getframerate() == SR and wf.getnchannels() == 2 and wf.getsampwidth() == 2
        raw = wf.readframes(wf.getnframes())
    return np.frombuffer(raw, dtype=np.int16).reshape(-1, 2)


def write_pcm_stereo(wav_path: str, pcm: np.ndarray):
    os.makedirs(os.path.dirname(os.path.abspath(wav_path)), exist_ok=True)
    with wave.open(wav_path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.astype(np.int16).tobytes())


def slice_subset_wav(out_dir: str, only_ids: list, out_wav: str):
    cap_path = os.path.join(out_dir, "captions.json")
    full_wav = os.path.join(out_dir, "voice.wav")
    with open(cap_path, "r", encoding="utf-8") as f:
        cap = json.load(f)
    pcm = read_pcm_stereo(full_wav)
    sub_map = {s["id"]: s for s in cap["subacts"]}
    chunks = []
    for sid in only_ids:
        s = sub_map[sid]
        i0 = max(0, int(round(s["start"] * SR)))
        i1 = min(len(pcm), int(round(s["end"] * SR)))
        chunks.append(pcm[i0:i1])
    out_pcm = np.concatenate(chunks, axis=0)
    write_pcm_stereo(out_wav, out_pcm)
    print(f"Sliced {','.join(only_ids)} -> {out_wav} ({len(out_pcm)/SR:.2f}s)")


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--only", default=None, help="Comma-separated sub-act IDs to synthesize (default: all in SUB_ACTS)")
    p.add_argument("--slice-only", default=None, help="Comma-separated sub-act IDs to slice from existing voice.wav")
    p.add_argument("--slice-wav", default=None, help="Output WAV path for --slice-only")
    p.add_argument("--voice", default="en-US-ChristopherNeural")
    p.add_argument("--rate", default="-4%", help="TTS speaking rate adjustment (~135-145 wpm)")
    p.add_argument("--out-dir", default=os.path.join(REPO_ROOT, "projects/sif-j-integral"))
    args = p.parse_args()

    if args.slice_only:
        only_ids = [s.strip().upper() for s in args.slice_only.split(",") if s.strip()]
        out_wav = args.slice_wav or os.path.join(args.out_dir, f"voice_{'_'.join(only_ids).lower()}.wav")
        slice_subset_wav(args.out_dir, only_ids, out_wav)
        return

    if args.only:
        selected_ids = {s.strip().upper() for s in args.only.split(",") if s.strip()}
        items = [s for s in SUB_ACTS if s["id"] in selected_ids]
    else:
        items = list(SUB_ACTS)

    pcm_chunks = []
    all_words = []
    all_cues = []
    subact_meta = []
    cursor_sec = 0.0
    lead_in_sec = 0.35

    pcm_chunks.append(np.zeros((int(round(lead_in_sec * SR)), 2), dtype=np.int16))
    cursor_sec += lead_in_sec

    with tempfile.TemporaryDirectory() as tmpdir:
        for item in items:
            sid = item["id"]
            sub_wav = os.path.join(tmpdir, f"{sid}.wav")
            res = generate_voiceover(
                text=item["text"],
                out_wav=sub_wav,
                lang="en",
                voice=args.voice,
                rate=args.rate,
                force_offline=False,
            )
            if res["engine"] != "edge-tts":
                raise RuntimeError(f"Expected edge-tts for {sid}, got {res['engine']}")

            speech_pcm = read_pcm_stereo(sub_wav)
            speech_dur = len(speech_pcm) / SR
            hold_sec = float(item["hold_sec"])
            hold_pcm = np.zeros((int(round(hold_sec * SR)), 2), dtype=np.int16)

            speech_start = cursor_sec
            speech_end = cursor_sec + speech_dur
            subact_end = speech_end + hold_sec

            word_start_idx = len(all_words)
            for w in res["words"]:
                all_words.append({
                    "text": w["text"],
                    "start": round(speech_start + w["start"], 3),
                    "end": round(speech_start + w["end"], 3),
                    "subact": sid,
                })
            word_end_idx = len(all_words)

            for c in res["cues"]:
                all_cues.append({
                    "start": round(speech_start + c["start"], 3),
                    "end": round(speech_start + c["end"], 3),
                    "text": c["text"],
                    "subact": sid,
                    "words": [
                        {
                            "text": cw["text"],
                            "start": round(speech_start + cw["start"], 3),
                            "end": round(speech_start + cw["end"], 3),
                        }
                        for cw in c.get("words", [])
                    ],
                })

            wpm = (len(res["words"]) / speech_dur) * 60.0 if speech_dur > 0 else 0.0
            print(f"[{sid}] speech={speech_dur:.2f}s hold=+{hold_sec:.1f}s words={len(res['words'])} (~{wpm:.0f} wpm)")

            subact_meta.append({
                "id": sid,
                "title": item["title"],
                "start": round(speech_start if sid != items[0]["id"] else 0.0, 3),
                "speechStart": round(speech_start, 3),
                "speechEnd": round(speech_end, 3),
                "holdSec": hold_sec,
                "end": round(subact_end, 3),
                "wordStartIdx": word_start_idx,
                "wordEndIdx": word_end_idx,
            })

            pcm_chunks.append(speech_pcm)
            pcm_chunks.append(hold_pcm)
            cursor_sec = subact_end

    full_pcm = np.concatenate(pcm_chunks, axis=0)
    total_dur = len(full_pcm) / SR

    out_wav = os.path.join(args.out_dir, "voice.wav")
    out_json = os.path.join(args.out_dir, "captions.json")
    out_srt = os.path.join(args.out_dir, "captions.srt")

    write_pcm_stereo(out_wav, full_pcm)
    write_srt(all_cues, out_srt)

    payload = {
        "engine": "edge-tts",
        "voice": args.voice,
        "rate": args.rate,
        "duration": round(total_dur, 3),
        "subacts": subact_meta,
        "cues": all_cues,
        "words": all_words,
    }
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2, ensure_ascii=False)
    print(f"Wrote {out_wav} ({total_dur:.2f}s), {out_json}, {out_srt}")


if __name__ == "__main__":
    main()
