# Veylora Rift

**English** · [Simplified Chinese](README.zh-CN.md) · [Japanese](README.ja.md)

**Development build v0.1.41** · Three.js / WebGL 2 · Three star systems · 464 landing sites

Pilot the KITE-07 through a spherical wormhole. Brake at its rim to watch starlight bend around the blue-white sun on the other side. Back home, land on Canglan’s tidal coast and compare a jump on the beach with one on its icy moon.

**[Download ZIP](https://github.com/yoshikizh/Veylora-Rift/archive/refs/heads/main.zip)** · [Save the standalone HTML](https://raw.githubusercontent.com/yoshikizh/Veylora-Rift/main/index.html) · [Build from source](#build-from-source) · [Licenses](#licenses)

## Flight footage

**[▶ Inside Chixia’s rings · 0:24](media/chixia-rings.mp4?raw=true)** · [Full-resolution still](media/chixia-rings.jpg)

[![KITE-07 descends between Chixia’s rings, then the view switches to the cockpit as rocks pass the canopy](media/chixia-preview.webp)](media/chixia-rings.mp4?raw=true)

Watch the bright rings break up into individual rocks as KITE-07 descends. At **0:11** the view switches to the cockpit. Select the 3× preview for the full 1080p flight with game audio, or press **I** in Xihe to fly it yourself.

**Vertical cut · 0:20** · [English](media/chixia-rings-en.mp4?raw=true) · [Japanese](media/chixia-rings-ja.mp4?raw=true) · [Simplified Chinese](media/chixia-rings-zh.mp4?raw=true)

**[▶ Through the wormhole at light speed · 0:30](media/wormhole.mp4?raw=true)** · [Full-resolution still](media/wormhole.jpg)

[![KITE-07 enters a spherical wormhole, accelerates through a field of blue streaks and emerges in Jilan](media/rift-preview.webp)](media/wormhole.mp4?raw=true)

Watch the blue-white star inside the sphere. KITE-07 enters at **0:05**, reaches simulated light speed at **0:21** and emerges in Jilan at **0:28**. Select the 3× preview to watch the full flight in 1080p with in-game sound.

**Vertical cut · 0:20** · [English](media/wormhole-en.mp4?raw=true) · [Japanese](media/wormhole-ja.mp4?raw=true) · [Simplified Chinese](media/wormhole-zh.mp4?raw=true)

| [▶ Into Nadir · 0:40](media/nadir-dive.mp4?raw=true) · [Still](media/nadir-dive.jpg) | [▶ Xihe at close range · 0:15](media/xihe-approach.mp4?raw=true) · [Still](media/xihe-approach.jpg) |
| :---: | :---: |
| [![KITE-07 banks through the glowing accretion disc of Nadir as starlight bends around the black hole](media/nadir-preview.webp)](media/nadir-dive.mp4?raw=true) | [![KITE-07 flies toward Xihe until the thermal shield lights up beside the star’s plasma loops](media/xihe-preview.webp)](media/xihe-approach.mp4?raw=true) |

In the Nadir flight, the ship crosses the event horizon at **0:26**. The final 14 seconds imagine the view beyond it. The Xihe preview plays at 3× speed.

| [▶ Tidal Coast landing · 0:14](media/tidal-landing.mp4?raw=true) | [▶ Low gravity on Frost Moon · 0:12](media/frost-moon.mp4?raw=true) | [▶ Dawn Station flythrough · 0:16](media/dawn-station.mp4?raw=true) |
| :---: | :---: | :---: |
| [![KITE-07 firing its landing jets over the beach on Canglan](media/tidal-landing.jpg)](media/tidal-landing.jpg) | [![An astronaut running between ice crystals under the aurora on Frost Moon](media/frost-moon.jpg)](media/frost-moon.jpg) | [![The approach gates and Dawn Station through the cockpit canopy](media/dawn-station.jpg)](media/dawn-station.jpg) |

## First flight

1. Extract the ZIP and double-click **index.html**. You can also save the standalone link as `index.html`. The game runs offline in a recent desktop version of Chrome or Edge with graphics acceleration enabled. Give the models a moment to unpack.
2. The interface starts in English. Use the buttons at the top right to switch between English, Japanese and Simplified Chinese without interrupting your flight. Your browser remembers the choice if local storage is available.
3. For the guided tour, select **Explore** → **Tour all four sites**. Select **Take over** on the tour counter to fly manually.
4. To fly yourself, choose **Start engines**. Press **F** for full screen, **M** for flight audio and **P** to pause.

### Flying on a phone

Open the game in a WebGL 2 browser and tap **Start engines**. Drag across the sky to steer. For one-thumb flight, hold **Thrust** and slide in the direction you want to turn. Release to cruise at the current throttle setting. Hold **Slow** to slow down and reverse, or **Brake** to stop. **Boost** uses power while held.

Tap **Cockpit** to move inside or **Chase** to return to the external view. Pinch in chase view to adjust the camera distance. **Map** opens the star chart, including the star and ring routes. Rotate the phone during flight to switch between stacked controls and a two-handed layout.

Tap **Land** to pick a site. After touchdown, tap **Disembark**. Push the left stick gently to walk or to its rim to run. Drag with your other thumb to look around. Drag upward to look all the way to the zenith. Drag back down to bring the ground markers back into view. Pinch to change camera distance. Tap **Jump** and compare gravity at each site. Walk close to the beacon to record a sample. Tap **Board** near the ship or **Auto-return** farther away, then **Take off**.

### Cosmic wonders

Select **Cosmic wonders** in Overview or the pause menu. Choose a stellar flyby, ring flight, ocean landing, wormhole crossing, black hole dive or aurora. Select **Solar System** to fly through the second wormhole or **Earth** to land directly on Jiajing Island. The four-stop tour visits Xihe. Use **Take over** during an approach or steer during guided flight. The wormhole tunnel, final plunge past the horizon and landing sequences are scripted. On arrival, replay the route, pick another destination or close the controls and keep exploring.

**Share a route.** Open **Cosmic wonders**, tap **Share**, then pick a route. You can also share on arrival. A hosted link starts the flight muted. Tap the speaker to enable audio. Add `?experience=star`, `?experience=rings`, `?experience=landing`, `?experience=wormhole`, `?experience=blackhole`, `?experience=aurora`, `?experience=solar`, `?experience=earth`, `?experience=moon`, `?experience=europa`, `?experience=titan`, `?experience=jupiter`, `?experience=saturn`, `?experience=saturn-rings`, `?experience=uranus`, `?experience=neptune` or `?experience=tour` to the game URL. Missing or unknown values open the viewer. Offline files provide only the suffix.

**Preview on a phone.** With Node.js 22 or newer, double-click `tools/preview.cmd` on Windows or run `node tools/preview.mjs --lan`. On the same trusted network, open the displayed address. The preview uses the web build if available and otherwise serves the standalone game. Append `&perf=1` to a route link to see the frame meter. Close the terminal to stop the preview.

## Visit the Solar System

In Xihe, press **O** or open the chart with **V** and select **Travel to Solar System**. On arrival, open the chart again. Press **J** to fly back to Xihe.

| Keys | Destination | Flight |
| --- | --- | --- |
| **1 / 2** | Mercury / Venus | Walk among impact craters in Caloris Basin or through the haze of Lavinia Planitia. |
| **3 / 4** | Earth / Mars | Wade into the shallows of Jiajing Island off Wanning, Hainan, or follow the dry channels to a six-wheeled rover in Jezero Crater. |
| **5 / 6** | Jupiter / Saturn | Fly over the cloud bands or look out across the rings. |
| **7 / 8** | Uranus / Neptune | Approach the tilted rings or skim the blue cloud tops. |

**L** lists the four rocky planets and opens the moon directory. Press **E** to disembark, **R** to return and **T** to lift off. The four giant planets have no solid surface to land on. Steer to take over a flyby. Pressure protection keeps you above the clouds in free flight.

**Fly through Saturn’s rings.** Press **I** in the Solar System, select **Ring flight** under Saturn on the **V** chart, or open **Saturn’s rings** in **Cosmic wonders**. **Enter** skips the approach. The ship descends from the outer rim into the B ring for a 28-second pass. Switch to the cockpit with **C**. Press **I** again or steer to take over. Large ice fragments can damage the shield. **6** still starts the cloud flyby.

**Dive into a giant planet.** Select **Dive** on the chart or press **K** during a flyby. You can also choose a giant in **Cosmic wonders**. Follow the spiral of Jupiter's Great Red Spot into thunderclouds, skim Saturn's polar hexagon, descend into the blue-green haze of Uranus or chase bright clouds around a dark vortex on Neptune.

Press **Enter** to skip the approach. Drag or use the arrow keys to steer among the clouds. Use **C** for the cockpit and **R** to climb out early. The ship returns above the clouds automatically after about 47 seconds. The interiors, pressures and wind speeds are artistic simulations.

**Land on a moon.** In the Solar System, open **V** or **L** and choose **Moon landings**. Filter by parent planet or type a name or designation. All 456 catalogued moons support landing, walking, sampling, reboarding and takeoff. The Moon, Europa and Titan also have direct routes in **Cosmic wonders**. The four-stop Solar System tour visits the rocky planets.

The directory marks 15 image maps, 18 partial views and 423 terrain analogues. Missing coverage is filled from other imagery. Walking areas are simulated, with compressed orbital distances, time and sizes. An approximate sign marks estimated gravity. Suit jets limit jump time on very small moons.

## Five routes to try

### 01 · Fly through Dawn Station

Press **G** during boarding to engage flight assist. Once airborne, press **C** to watch the speed, thrust and navigation displays from the cockpit. After the third gate, press **C** again to watch the ship fly through the station’s central ring. Steer or change thrust to take over.

### 02 · Cross the rift

In free flight, press **J** to approach the wormhole. Press **J** again during the approach to resume manual control, then hold **X** to stop and watch the light bend. Fly through the sphere yourself or press **J** to resume guidance. The crossing lasts 23 seconds. The ship starts accelerating inside the 12.7-second tunnel and continues to a simulated **1.000 c**. The stars converge ahead of you. The destination comes into view as you slow down. Press **Enter** during either stage to skip to the destination.

Fly straight ahead in Jilan to see the translucent field at the edge of the observation zone. Look to the right for Nadir, the black hole. **J** guides you back to Xihe, where you can land.

### 03 · Compare gravity on four worlds

In Xihe, press **L** to choose a destination or use the number keys below. Watch the landing gear slide out along the belly and unfold. After touchdown, press **E** to take the lift down. Walk about 22 metres toward the beacon to record a survey. Find level ground and press **Space** to jump.

| Key | Landing site | Gravity | Jump height | What to look for |
| :---: | --- | ---: | ---: | --- |
| 1 | Canglan · Tidal Coast | 1.00 G | 0.90 m | Surf breaking on reefs and palm shadows on sand |
| 2 | Chixia · Wind-Carved Canyon | 0.62 G | 1.45 m | Rock arches and sunlit layers of stone |
| 3 | Frost Moon · Aurora Icefield | 0.24 G | 3.75 m | Watch green and violet curtains ripple behind the ice spires as you jump |
| 4 | Yuanwang · Basalt Cliffs | 0.83 G | 1.08 m | Twilight over the sea and columns of basalt |

Press **H** to speed up the sun’s apparent motion by 18×. Hold the camera still to see shadows move across the cliffs, wings and spacesuit. Press **H** again to restore normal lighting speed. Press **R** to return to the ship automatically, then **T** to take off.

**Fly through Chixia’s rings.** Press **I** in Xihe or select **Ring flight** on the **V** star map. **Enter** skips the approach. Switch to the cockpit with **C** as the ship banks into a gap in the rings. Press **I** again or steer to take over. Large rocks can damage your shields. Press **2** to land on Chixia.

### 04 · Skim the edge of Xihe

In the home system, press **U** to approach the star. The long cruise runs in compressed time. Press **Enter** to go straight to the observation point, or steer or press **U** again to take control. Switch to the cockpit with **C** and watch bright plasma loop over the limb while dark spots drift across the surface.

Glare grows as you approach Xihe. Hold **Q** or **E**, or the **Roll left** or **Roll right** button on the flight display, to follow the plasma trails along the star’s edge. Turn away to reduce the glare.

The thermal shield stops inward motion about **15.13 km above the surface**. You can still fly along the shield or hold **S** to back away. Orbital distances and the initial distance to Xihe are 10 times their original values. For manual flight, full thrust reaches **660 m/s** and **Shift** boosts up to **1,525 m/s**.

### 05 · Skim the accretion disc of Nadir

After crossing to Jilan, press **B** or select Nadir on the **V** chart. **Enter** skips the approach. The ship climbs above the glowing disc, then banks down toward its edge. Watch the far side wrap above and below the shadow. Switch to **C** for a view from the cockpit.

Press **B** again or steer to take over. The small plot predicts six seconds of coasting. Gravity keeps pulling when you brake. Compare the ship and base clocks, and watch the shields dip close to hot gas.

Press **K** to start a 40-second dive. The ship spirals through the accretion disc, banks along the photon ring and loses thrust. Watch the countdown. You have 26 seconds to press **R** and break away before crossing the event horizon.

The final 14 seconds show an imagined view from inside the horizon. Switch cameras with **C** as the light from Jilan narrows to a sliver. After two seconds of signal loss, flight resumes at your last safe position. **M** toggles all flight audio, including the creaks of the hull.

Distances use the horizon radius (Rs). Light bending uses a non-rotating black hole model. The flight controls, heating and clock rates are simplified for play.

## Controls

| Mode | Keys and mouse |
| --- | --- |
| Model viewer | **1 / 2 / 3** show both models, the ship or the pilot. Drag to rotate, scroll to zoom, **0** to reset |
| Flight | Drag to steer, **A / D** yaw, **↑ / ↓** pitch, **Q / E** roll, **Space / Z** move up or down |
| Engines | **W / S** increase or decrease thrust, **Shift** boost, **X** brake |
| Black hole in Jilan | **B** orbit or take over, **K** dive, **R** escape before crossing the horizon |
| View and navigation | **C** cockpit view, right-drag to look around, **G** flight assist, **V** star map, **U** stellar observation, **I** ring flight, **J** wormhole, **L** landing menu |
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

For static hosting, install ImageMagick and run `node tools/build.mjs --web` after the standalone build. Serve `public/web/` over HTTP or HTTPS, including `assets/`. Phones get smaller models and load surface maps, cockpit finishes and dive audio on demand. Append `?perf=1` to view frame rate, slowest frame, texture and geometry counts and JS heap size where available.

You can rebuild the included assets with `npm run build` alone after `npm ci`. To optimize new textures, set `MAGICK_BIN` to the ImageMagick `magick` executable and `LITEPNG_BIN` to the LitePNG executable before building. The release uses JPEG quality 86 for color and 90 for normal and material maps, plus LitePNG `medium` for PNGs. The build keeps the original resolution, caches results and skips previously optimized images. Files in `public/` stay untouched.

Keep the downloaded `index.html` until the first asset extraction. Both `npm test` and `npm run build` restore missing models, textures and sound from this file. Run `npm run assets` to extract them separately. Existing files in `public/` are preserved. Open the rebuilt `index.html` to try your changes.

| To change | Start here |
| --- | --- |
| Model viewer, start screen and version | [src/main.js](src/main.js) · [src/index.html](src/index.html) · [src/ui.css](src/ui.css) |
| Interface language and translations | [src/i18n.js](src/i18n.js) · [src/messages.js](src/messages.js) |
| Flight controls and cockpit | [src/dynamics.js](src/dynamics.js) · [src/flight.js](src/flight.js) · [src/avionics.js](src/avionics.js) |
| Giant planet atmospheres | [src/giant-dive.js](src/giant-dive.js) · [src/storm-sky.js](src/storm-sky.js) |
| Moon landings and imagery | [src/moon-sites.js](src/moon-sites.js) · [src/moon-directory.js](src/moon-directory.js) · [src/map-catalog.js](src/map-catalog.js) · [src/solar-bodies.js](src/solar-bodies.js) |
| Chixia and Saturn rings and flight paths | [src/rings.js](src/rings.js) · [src/ring-field.js](src/ring-field.js) |
| Orbits, wormhole, light speed and boundary | [src/systems.js](src/systems.js) · [src/passage.js](src/passage.js) · [src/rift.js](src/rift.js) · [src/lightspeed.js](src/lightspeed.js) · [src/barrier.js](src/barrier.js) |
| Black hole, flight and instruments | [src/black-hole.js](src/black-hole.js) · [src/infall.js](src/infall.js) · [src/nadir.js](src/nadir.js) · [src/nadir-ui.js](src/nadir-ui.js) · [src/engine-audio.js](src/engine-audio.js) |
| Gravity, lighting and terrain | [src/survey.js](src/survey.js) · [src/daylight.js](src/daylight.js) · [src/landforms.js](src/landforms.js) |
| Asset extraction and packaging | [tools/assets.mjs](tools/assets.mjs) · [tools/build.mjs](tools/build.mjs) · [tools/litepng.mjs](tools/litepng.mjs) · [tools/jpeg.mjs](tools/jpeg.mjs) · [tools/models.mjs](tools/models.mjs) |

The build bundles the ES modules and Three.js into a single script that runs directly from disk. The HTML stores each of the 53 assets once. Meshoptimizer compresses the triangle indices and quantizes vertex positions, normals and UVs before gzip compression. The bone weights and animation tracks retain their original values. The `EXT_meshopt_compression` decoder runs offline. The [screenshots and recordings](media/) are separate from the game. The original Blender project files are excluded.

## Licenses

- **Earth by day and night** uses NASA Earth Observatory imagery from [Blue Marble Next Generation](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography/) (July 2004, Reto Stockli, NASA GSFC) and [Black Marble](https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/) (2016).
- **Clouds and ocean reflections** use Earth Clouds and Earth Specular Map by [Solar System Scope](https://www.solarsystemscope.com/textures/), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The layers were resampled and converted to grayscale JPEG for moving clouds, shadows and ocean highlights.
- **Planet and moon textures** use the Mercury, Venus Atmosphere, Venus Surface, Mars, Saturn, Uranus, Neptune and Moon maps by [Solar System Scope](https://www.solarsystemscope.com/textures/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Maps were resized, converted to JPEG and blended with observations.
- **Spacecraft imagery** includes [Cassini's Jupiter mosaic](https://science.nasa.gov/photojournal/cassinis-best-maps-of-jupiter-cylindrical-map/) (NASA/JPL/Space Science Institute), [USGS Astrogeology](https://astrogeology.usgs.gov/search/) mosaics and [NASA Photojournal](https://science.nasa.gov/photojournal/) images. Mission credits and image IDs are in [the build script](tools/build.mjs) and the standalone HTML.
- **Saturn, Uranus and Neptune** also use [Hubble OPAL](https://doi.org/10.17909/T9G593) data from NASA/ESA, program GO13937 (PI A. Simon), archived at STScI, operated by AURA under NASA contract NAS 5-26555. Mean surface gravity for 40 moons is derived from [JPL physical parameters](https://ssd.jpl.nasa.gov/sats/phys_par/). The remaining values are game estimates.
- Satellite names and orbital data come from the NASA/JPL [discovery catalog](https://ssd.jpl.nasa.gov/sats/discovery.html) and [mean elements](https://ssd.jpl.nasa.gov/sats/elem/).
- **Original code** © 2026 yoshikizh, under the [MIT License](LICENSE).
- **Original artwork**, including models, character animations and original textures, is available under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Credit the author and work, link to the license and indicate any changes. Suggested credit — [Veylora Rift](https://github.com/yoshikizh/Veylora-Rift) by yoshikizh · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- The **Nadir hull sound effects** were created with OpenAI Sound and are included under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- **Third-party components** retain their own licenses. [Three.js](https://github.com/mrdoob/three.js) and [meshoptimizer](https://github.com/zeux/meshoptimizer) use the MIT license. Both notices are embedded in the HTML. [Rock Face 03](https://polyhaven.com/a/rock_face_03) from Poly Haven is [CC0](https://creativecommons.org/publicdomain/zero/1.0/), photographed by Dario Barresi and processed by Rico Cilliers.
