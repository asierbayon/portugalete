# Portugalete 1900

Fly a gull over the Nervión estuary, skim the water under Puente Bizkaia, or climb above the old town. The field guide records six landmarks in the browser and lets you start a flight near each one.

![A gull approaching Puente Bizkaia from the sea](dist/flight.jpg)

## Run locally

From the repository root, serve the static files with Python 3.

```sh
python3 -m http.server 8000 --directory dist
```

Open [localhost:8000](http://localhost:8000). The source modules, fonts, textures and Three.js runtime are all in `dist/`. There is no package installation or build step. To deploy elsewhere, serve that directory as the site root.

## Fly

| Action | Keyboard | Touch |
| --- | --- | --- |
| Bank left or right | ← / → or A / D | Drag sideways |
| Climb or dive | ↑ / ↓ or W / S | Drag up or down |
| Flap for speed | Hold Space | Hold the wing button |
| Change camera | C | Tap the eye |
| Pause | Esc or P | Tap pause |
| Restart | R | Pause, then tap restart |

The WebGL 2 renderer uses planar reflections, shadow maps and atmospheric lighting. The CPU fallback reduces resolution during flight to keep controls responsive. To test it directly, open [localhost:8000/#software](http://localhost:8000/#software) and reload.

## Scene modules

- `flight.js` runs the controls, camera, obstacle avoidance, map and field guide.
- `terrain.js`, `town.js` and `landmarks.js` build the hills, streets, terraces and architecture.
- `bridge.js`, `harbour.js`, `pier.js` and `fishing.js` model the crossing, waterfront and boats.
- `gull.js` animates the bird. `sky.js` and `software.js` render the same scene through different graphics paths.

## Historical scope

This is an interpretation of the waterfront around 1900. The pier is shortened. The terrain, street spacing, building dimensions, colours and daily activity are approximate. The field guide links to period photographs, architectural studies and the bridge’s technical history.

The [sky panorama](https://polyhaven.com/a/evening_road_01_puresky) comes from Poly Haven. Licenses for Three.js, DM Sans and Fraunces are included alongside the local assets.
