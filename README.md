# Veylora Rift

**English** · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

**Development build v0.1.17** · Three.js / WebGL 2 · Two star systems · Four landing sites

Fly the KITE-07 up to a spherical wormhole. Brake just outside it and watch the stars bend around its rim. The blue-white sun you can see inside belongs to the system on the other side. On the way home, land on Canglan’s tidal coast, then take the same jump on its icy moon and see how long you stay in the air.

**[Download ZIP](https://github.com/yoshikizh/Veylora-Rift/archive/refs/heads/main.zip)** · [Save the standalone HTML](https://raw.githubusercontent.com/yoshikizh/Veylora-Rift/main/index.html) · [Build from source](#build-from-source) · [Licenses](#licenses)

## First flight

1. Extract the ZIP and double-click **index.html**. You can also save the standalone link as `index.html`. The game runs offline in a recent desktop version of Chrome or Edge with graphics acceleration enabled. Give the models a moment to unpack.
2. The controls on screen are in Chinese. For a guided tour, choose **星球探索** (Explore) → **四站连播** (Tour all four sites). Select **手动接管** to take control at any point.
3. To fly yourself, choose **启动引擎** (Start engines). Press **F** for full screen, **M** for flight audio and **P** to pause.

## Three routes to try

### 01 · Fly through Dawn Station

Press **G** during boarding to engage flight assist. Once airborne, press **C** to watch the speed, thrust and navigation displays from the cockpit. After the third gate, press **C** again to watch the ship fly through the station’s central ring. Steer or change thrust to take over.

### 02 · Cross the rift

In free flight, press **J** to approach the wormhole. Press **J** again during the approach to resume manual control, then hold **X** to stop and watch the light bend. Fly through the sphere yourself or press **J** to resume guidance. The crossing takes about 12.7 seconds. **Enter** skips it.

The Jilan system (霁蓝星系) is open for observation only. Fly straight ahead after exiting the wormhole to see a translucent energy field and a distance indicator at the edge of the flight zone. Fly along the boundary or press **J** to return to Xihe (羲和星系). Landings are available only in Xihe.

### 03 · Compare gravity on four worlds

In Xihe, press **L** to choose a destination or use the number keys below. After touchdown, press **E** to leave the ship. Walk about 22 metres toward the beacon to record a survey. Find level ground and press **Space** to jump.

| Key | Landing site | Gravity | Jump height | What to look for |
| :---: | --- | ---: | ---: | --- |
| 1 | Canglan (沧澜星) · Tidal Coast | 1.00 G | 0.90 m | Surf breaking on reefs and palm shadows on sand |
| 2 | Chixia (赤霞星) · Wind-Carved Canyon | 0.62 G | 1.45 m | Rock arches and sunlit layers of stone |
| 3 | Frost Moon (霜月) · Aurora Icefield | 0.24 G | 3.75 m | Auroras, ice crystals and long, slow jumps |
| 4 | Yuanwang (远望星) · Basalt Cliffs | 0.83 G | 1.08 m | Twilight over the sea and columns of basalt |

Press **H** to speed up the sun’s apparent motion by 18×. Hold the camera still to see shadows move across the cliffs, wings and spacesuit. Press **H** again to restore normal lighting speed. Press **R** to return to the ship automatically, then **T** to take off.

## Controls

| Mode | Keys and mouse |
| --- | --- |
| Model viewer | **1 / 2 / 3** show both models, the ship or the pilot. Drag to rotate, scroll to zoom, **0** to reset |
| Flight | Drag to steer, **A / D** yaw, **↑ / ↓** pitch, **Q / E** roll, **Space / Z** move up or down |
| Engines | **W / S** increase or decrease thrust, **Shift** boost, **X** brake to a stop |
| View and navigation | **C** cockpit view, right-drag to look around, **G** flight assist, **V** star map, **J** wormhole, **L** landing menu |
| Surface | **WASD** walk, **Shift** run, **Space** jump, **E** disembark or board nearby, **R** return automatically, **T** take off |
| Sequences | **Enter** skip the current sequence. Press **P** to restart the route or return to the model viewer from the pause menu |

Distances and orbital periods are compressed for the demo. Each landing site has a walkable radius of about 63 metres. Switching windows pauses the flight.

## Build from source

The [source](src/) and [standalone game](index.html) are the same version. The JavaScript is readable in both. You only need `index.html` to play. Keep the full checkout for development.

Install Node.js 22 or later and run these commands from the repository root.

```sh
npm ci
npm test
npm run build
```

Keep the downloaded `index.html` until the first asset extraction. Both `npm test` and `npm run build` restore missing models and textures from this file. Run `npm run assets` to extract them separately. Existing files in `public/` are preserved. Open the rebuilt `index.html` to try your changes.

| To change | Start here |
| --- | --- |
| Model viewer, start screen and version | [src/main.js](src/main.js) · [src/index.html](src/index.html) · [src/ui.css](src/ui.css) |
| Flight controls and cockpit | [src/dynamics.js](src/dynamics.js) · [src/flight.js](src/flight.js) · [src/avionics.js](src/avionics.js) |
| Orbits, wormhole and boundary | [src/systems.js](src/systems.js) · [src/passage.js](src/passage.js) · [src/rift.js](src/rift.js) · [src/barrier.js](src/barrier.js) |
| Gravity, lighting and terrain | [src/survey.js](src/survey.js) · [src/daylight.js](src/daylight.js) · [src/landforms.js](src/landforms.js) |
| Asset extraction and packaging | [tools/assets.mjs](tools/assets.mjs) · [tools/build.mjs](tools/build.mjs) |

The build bundles the ES modules and Three.js into a single script that runs directly from disk. The HTML stores each of the eight assets once, with gzip compression for GLB models. Blender project files and rendered videos are excluded.

## Licenses

- **Original code** © 2026 yoshikizh, under the [MIT License](LICENSE).
- **Original artwork**, including models, character animations and original textures, is available under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Credit the author and work, link to the license and indicate any changes. Suggested credit — [Veylora Rift](https://github.com/yoshikizh/Veylora-Rift) by yoshikizh · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- **Third-party components** retain their own licenses. [Three.js](https://github.com/mrdoob/three.js) is MIT licensed. The full notice is embedded in the HTML. [Rock Face 03](https://polyhaven.com/a/rock_face_03) from Poly Haven is [CC0](https://creativecommons.org/publicdomain/zero/1.0/), photographed by Dario Barresi and processed by Rico Cilliers.
