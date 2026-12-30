# The valley's test page

The whole game with three changes that the live game does not have yet, and with warps to look at them. Tony, 2026-12-30, 20:27Z: "Make the test page / With warps to each type of river valley so I can see how they go. / And don't forget the tunnel."

Live: `valleylab/` on the game's site.

## What is new in it

- **Hard turns:** the painter works out where the camera looks next and paints that part of the land first, on both sides and behind the plane (render/land.js, proc/rig.js, proc/nav.js).
- **The mountain** behind the start, at the stations under 0 (proc/mount.js).
- **The road:** ramps up to a canyon's ledge and down again, bridges, and tunnels where a crevasse leaves no room (proc/road.js, render/works.js).

These modules are not on main. The page is built from their joined version, and `index.html` holds all of it.

## The warps

The button Warp stands under Options. Each warp starts a new flight in the air with the plane of two engines and its cabin: farm, wide valley, canyon, crevasse, ramp, bridge, short tunnel, long tunnel, mountain. The page saves no flight, so the flight of the live game on the same device stays as it is.
