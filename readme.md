# LatexSynth

A physical-modeling synthesizer built in [Cmajor](https://cmajor.dev/).

This patch started from wanting a way to synthesize realistic latex squeaks, stretches, and friction gestures. While it approximates stick-slip excitation, viscoelastic hysteresis, Mullins softening, and membrane wave reflections, there is still plenty of room to push the physical realism further. Anyone specializing in material physics, tribology, or acoustics is warmly encouraged to take the idea and expand on it. The high-contrast UI and logo were translated from a quick Figma sketch. Generated with **Gemini 4 Hydrogen**.

## Features

* **Macroscopic Physical Controls:** Adjust **Sliding Velocity (`m/s`)**, **Normal Force (`N`)**, **Stretch Strain (`ε`)**, **Gauge / Thickness (`mm`)**, and dual **Edge Reflection Distances (`m`)** to shape membrane wave propagation and comb-like boundary notches.
* **Tactile XY Pad, Scope & Gestures:** Play continuously via MIDI or switch to **Tactile Mode** (`Hold` or `Stop` when still) to rub directly on the XY membrane pad—complete with automated gesture demos (`Demo`, `Loop`, `Balloon`, `Glove`, `Thick`), a real-time waveform scope, and dual ADSR envelopes (Volume + assignable Modulation).

## How to Use

1. **Download Cmajor:** Install the Cmajor tools/plugin from [cmajor.dev](https://cmajor.dev/) (or the Cmajor extension in VS Code).
2. **Download the code:** Clone this repository or download and unzip the release files (keep `LatexSynth.cmajorpatch`, `LatexSynth.cmajor`, and `index.js` in the same folder).
3. **Load the patch:** Open `LatexSynth.cmajorpatch` in Cmajor or drop `LatexSynth.cmajorpatch` into the Cmajor plugin in your host/DAW.

## Known Limitations & Notes

* **Physical modeling ceiling:** The DSP is an audio-rate approximation rather than a full finite-element elastomer simulation, so realistic latex behavior still has lots of room for deeper physics modeling.
* **Cmajor wrapper format:** Shipped as a raw Cmajor patch rather than a compiled native plugin binary, so standard VST3/CLAP host integration features depend on the Cmajor wrapper.
* **UI quirks:** The UI has some rough edges (including window/drag behavior shared across my Cmajor patches) that are left as-is for this quick release.
* The code is full of typical for AI weird terms, technobabble or general verbosity.

## Roadmap

* Export and ship native **VST3** and **CLAP** builds in a future release.

## License

MIT