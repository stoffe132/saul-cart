# Saul Cart

A browser-first kart-racing project with optional native/experimental modules.

## Run

Open `index.html` in a modern browser, or serve this directory:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Controls

- W / Up: accelerate
- S / Down: brake
- A / D or Left / Right: steer
- Space: boost
- C: camera view
- Escape: pause

## Project layout

- `src/`: browser game (JavaScript + Canvas)
- `tools/`: Python asset-manifest utility
- `engine-cpp/`: optional C++ physics/WASM module
- `engine-rust/`: optional Rust physics/WASM module
- `unity/`: C# Unity-side controller reference
- `asm/`: optional x86-64 low-level helper
- `native/`: Swift score-store example
- `experiments/`: Brainfuck toy experiment

The browser build runs without compiling the optional modules. They are separate implementations/examples, not artificial dependencies.

## Original game assets

This repository started empty. The original Unity models, textures, sounds, scenes and menu assets have not been added, so this is a playable reconstruction scaffold—not an exact asset-for-asset conversion. Put legally usable extracted assets under `assets/`; the Python utility can index them.