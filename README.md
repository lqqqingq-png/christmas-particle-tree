# Christmas Particle Tree

A full-screen Christmas scene made entirely with native HTML, CSS, JavaScript, and Canvas. Glowing particles spiral into a blue-white tree, joined by a star, rising light ribbons, an aurora, falling snow, golden fireworks, and a handwritten holiday greeting. The 18-second scene loops continuously and uses no image or video assets.

## Live demo

https://lqqqingq-png.github.io/christmas-particle-tree/

## Run locally

Open `index.html` in a modern browser, or serve this folder over HTTP.
On Windows:

```sh
py -m http.server 8000
```

On macOS or Linux:

```sh
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

## Customize

Open `main.js` and edit the constants near the top:

- `GREETING` contains the two lines displayed beneath the tree.
- `COLORS` contains the background, tree-particle, aurora, and firework colors.
- `LOOP_SECONDS` sets the overall animation-loop duration. The scene timing points below are expressed in seconds in the drawing functions and should be adjusted to match if you change the loop length.

Tree particle density is selected automatically using screen size, pointer type, processor cores, and available device memory.

## Animation timing

- **0–2 s:** luminous particle trails circle through a deep-blue winter sky.
- **2–6 s:** particles converge from top to bottom to form the tree.
- **6–11 s:** the complete tree glows beneath a star, with spiraling ribbons and a teal halo.
- **11–13 s:** aurora, distant hills, pine silhouettes, stars, and snow emerge.
- **13–17 s:** gold fireworks bloom beside the tree while the greeting appears character by character.
- **17–18 s:** the scene fades out and returns to the opening sky.

## Technical notes

- Canvas 2D and native browser APIs only; no runtime dependencies or external assets.
- `requestAnimationFrame` drives a time-based, 18-second loop. Animation time is capped per frame to avoid large jumps after a stalled frame.
- The animation pauses while the document is hidden and resumes without advancing the scene.
- Canvas resolution is adapted to the viewport and device pixel ratio. Particle, star, snow, and fireworks counts are lower on smaller or lower-capability devices.
- `prefers-reduced-motion: reduce` displays a still frame of the completed tree instead of animating.
- The page resizes to fit desktop and mobile screens without scrollbars or interactive controls.

## License

Released under the [MIT License](./LICENSE).
