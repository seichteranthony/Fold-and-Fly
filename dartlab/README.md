# The dart page

`dartlab/index.html` is a page of its own: build 94's paper dart in the new physics, in the game's painted valley. From build 383 on the game opens this page in a frame for its paper start (`proc/paper.js`; Tony, 2026-12-30: "Put them in"). There `page.js` gets a host from the game: the opening to play, the parts that the player has, and where to hand the parts over. The test buttons are away, nothing points to the plane in the tree, and the scene at the tree waits until there are parts for the first plane. By itself the page works as before. A build of the game does not build this page: run `python3 -I dartlab/build.py` when a module that it takes has changed.

Tony, 2026-12-30: "build the dart for the new physics, such that hits crumple it nice and realistic till it can't fly. The spider mends, but stopped is stopped, there is only one magic lifting wind that starts us off at 2/3rds treetop height."

Tony, 2026-12-30, on the plane in the tree: "The plane should always be however many parts you've collected so far, and it paints at the top of the tree. Then we will land the dart nearby and do like an expedition through the grass cutscene like jungle style where the blades of grass part and you can see the plane drift down from the tree and crash lightly nose into the dirt, ready for gear, minor repairs, and a crew to trickle in." And: "The dart valley falls away at the glide rate. Periodically a plane tree is placed in front of the user ready to begin the scene. For the purpose of the scene, the spider emerges from blades near a sort of cliff overlooking, so you get a good view of it coming down and grinding to rest. The props fall separately, and a spooky owl hoot hoots as the gear and props fall."

- `sheet.js`: the folded sheet as a live mesh. An edge does not stretch, and it wrinkles past its limit. A bend past the paper's limit stays as a crease. No part is rigid, and no shape is stored for a crash. The step is implicit, so stiff paper stays stiff.
- `air.js`: build 94's vortex lattice, hung on the live points. It is solved again when the shape changes. A crumpled dart flies as its shape flies.
- `dart.js`: one flight: the wind, the finger's bends, the ground and the wood, the clock, and the stop.
- `crew.js`: Charlotte's mends.
- `pilot.js`: Charlotte helps fly (Tony, 2026-12-30: "Dart is still too hard kinda. Give me some aim asist. The spider helps fly."). She pulls the same back edges as the finger, on threads that show. She turns a long pull into a steady turn, steers round the wood and the banks of the valley, leans toward the pickups, and lands the dart near the tree with the plane when no finger is on a wing. Her aim and her landing fade as the parts add up (Tony, 2026-12-30: "Fade it with parts"): full with the first handful, and gone when the parts make the whole big plane. The steady turn stays. She only bends the paper, so no force is added.
- `stock.js`: what the dart collects: the game's own pickups. The magnet reaches 12 m here, four times the game's 3 m (Tony, 2026-12-30: "Magenet mode on. Pickups are way hard for a tutorial how to fly by pulling wings part of the game."). Each dart starts near the road, because the pickups hang along it, and in a lane with no limb in its first way (`lane` in `scene.js`).
- `perch.js`: the tree with the plane, every 750 m: where it stands, the plane from exactly the parts so far, and its fall in the game's own step (`particle/`), with no pilot and no path. A step of the fall takes as much of the solve as the game's rule says (`calm` in `proc/keeper.js`), and it goes by the newest summary, so a late answer of the GPU does not stop it (build 397). `scene.js` steps the plane before it sets the eye. The gear and the props are small bodies with their own air.
- `grass.js`: the blades that part, and the ledge.
- `walk.js`: the scene, from the still dart (within 30 m of the tree) to the plane at rest.
- `mend.js`: what comes after the crash. The game's own float, webs and spider lift and mend the plane (`proc/float.js`, `proc/webs.js`, `proc/spider.js`), Charlotte's threads bring the gear and the props back, and the crew comes aboard: Pip and Chris, and Gerald when the plane has two engines.
- `house.js`: the first opening, as in `docs/FBF_spec.md`, 4.2: Charlotte's house in the crack of the dart that lies on its back. She rocks, looks at her walls, cooks for two, hears her cups and goes to bed, and then the wind shuts the crack, turns the dart over and carries her off. It plays on the first launch, until the player saw it up to the wind (the browser keeps that), and from its own button.
- `pack.js`: the short intro, on each later launch and from the button "She packs" (Tony, 2026-12-30: "Short intro gets the title too. It's only run on launch."). It takes some 20 s up to the wind ("Cut it"). A new dart in between starts right with the wind. In it she pulls her chair, her pot and her bed up onto the folded dart, ties them down and waits for the wind. She says Tony's line, "It's time, it's time! I must find them." The page never says whom she means.
- `play.js`: the beats that both openings run on. A tap goes on to the next beat, and Skip goes on to the wind. `speech.js`: her words, in the game's own bubble. The words are Tony's script of 2026-12-31. `tale.js`: the narrator's words, low in the picture.
- `title.js`: the game's name in matchsticks, "Acorn Airway" (Tony, 2026-12-30: "With matchstick art title text. The new final game name is "Acorn Airway""). It is the bar of the loading too (build 405): the game's page has it over the splash, and its last match lands when all is loaded.
- `ink.js`: the brush of the openings (Tony, 2026-12-30: "Make the Intro look better and better conform to the art style."): a stroke that presses, thins out and runs dry, as `render/brush.wgsl` has it, and watercolor with a bled edge. It works on the screen, so no line turns into a bar when the eye comes near. `things.js`: Charlotte's things, the grass, the stones, the petals and the wind, painted with it. In the openings and the lift the sheet is clean paper with one stroke along each edge (`edges` in `draw.js`), and as the wind lets go that look goes over into the flight's.
- Charlotte and the crew take the game's own fill, ink on paper with a wash (`figure` in `draw.js`, from `render/draw.wgsl`).
- `hoot.js`: the owl.
- `draw.js`, `scene.js`, `page.js`, `shell.html`: the picture, the place and the page.
- `build.py`: builds the page (`python3 -I dartlab/build.py`). A line of `proc/valley.js` and one of `proc/road.js` change on the way into this page, so its floor and its road fall as steeply as the dart glides. The files themselves stay as they are.
- `test.js`: the checks on the CPU (`node dartlab/test.js`, some 12 s).

Claude's readings, for Tony to confirm: the one wind replaces the dart's thermals, so there are none. The air is calm.

A square needs a frame of sticks. So squares with no frame yet wait among the parts, and are not on the plane.

With a new dart far down the valley, the world's origin moves along (`origin` in `scene.js`), because the glue breaks by itself 2 km from it.

The page's valley falls as steeply as the dart glides, so a plane on wheels rolls off. Her threads keep it there. On this page the float also takes a plane that lies on its back, which is the crane's work in the game.

Not in it: the fold round, birds, the crew's talk, and the take-off. The two halves of a wing do not feel each other when they fold over, and leaves do not push the dart.
