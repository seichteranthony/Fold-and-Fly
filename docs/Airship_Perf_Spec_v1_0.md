# Airship Perf Spec v1.0 — Smooth Damage, Crunchy Breakage

For the code robot. Scope: the structure, damage, debris and rendering performance layer of the matchstick airship game. Out of scope: the tower-defense and boss layer (its spec comes after this one).

## 1. Goal

Every break, from one stick on an edge to a fuselage-splitting explosion, responds within one frame and never drops a frame below budget on a Galaxy S21.

The game's rhythm is slow burn, then a wow moment, then slow burn, then a wow moment. Fire is the last wow moment. The wow moments are why the player stays, so they must be the smoothest frames in the game, not the worst.

**Definitions**

- **Smooth:** at the 60 fps target, p99 frame time at most 18 ms and maximum frame at most 25 ms during any damage scenario.
- **Immediate:** the first visual and audio response lands on the same frame as the impact.
- **Crunchy:** hit-stop, flash, debris and sound all synced to that frame.

## 2. Target Hardware and Budgets

- **Device:** Galaxy S21 (Adreno 660 on Snapdragon models, Mali-G78 on Exynos models), 8 cores, Chrome on Android 12 or later. Desktop Chrome or Edge is the dev target.
- **Frame:** 16.7 ms at 60 fps, stretch 120 Hz (8.3 ms).
- **Sustained load:** design for thermal sustained performance. Target at most about 60% average GPU load in steady flight so long battles do not throttle.

| Phase | Budget per 16.7 ms frame |
| --- | --- |
| Input and UI | 0.5 ms |
| Physics (aero, cells, controller) | 3.0 ms |
| Damage jobs (time-sliced) | up to 2.0 ms |
| Render CPU (submit) | 2.5 ms |
| Audio | 0.5 ms |
| Slack (GC and everything else) | 2.0 ms |
| GPU | about 10 ms |

Draw calls: at most 25. JS heap: under 150 MB. GPU buffers: under 64 MB.

## 3. Rules for the Code Robot

1. **Data-oriented.** Sticks, paper squares and cells are typed arrays (struct of arrays). No per-stick objects.
2. **CPU is authoritative** for gameplay physics. The GPU only receives data for visuals, one way. Never read back from the GPU in the frame loop.
3. **Skin, don't simulate.** Sticks follow their cell's transform. Only about 320 cells and at most 16 chunks are simulated.
4. **Amortize.** Any work over 0.5 ms runs as a time-sliced job.
5. **Preallocate.** Every pool, buffer, pipeline and shader is created at load. Nothing is created on a break.
6. **Zero allocation in the frame loop** in steady state.
7. **One data layout, two paths.** WebGPU for particles and effects (Path A), and an optimized CPU plus WebGL2 path (Path B). Path B is the baseline and must meet the budgets alone.
8. **Deterministic and testable.** Seeded RNG, fixed step, a bench harness.

## 4. Two Paths

**Path A, WebGPU.** Used for particle systems (sparks, embers, smoke, flame sprites; tens of thousands possible), ink-ribbon generation, GPU-side skinning and culling. Gameplay physics stays on the CPU.

**Path B, WebGL2 plus CPU.** Instanced sticks and squares, skinning from a float texture of cell matrices, lower particle caps, particles updated in typed arrays on the CPU. This is the fallback and the baseline.

**Selection at load**

1. If `navigator.gpu` exists, request an adapter. If that fails, retry with the compatibility feature level.
2. Request a device with minimal limits.
3. Create pipelines asynchronously (`createRenderPipelineAsync`, `createComputePipelineAsync`).
4. Run a one-second self-test (a render pass and a compute pass). If it fails or frame time blows the budget, use Path B.
5. On device loss, switch to Path B live without restarting. Particles reset.

Compatibility mode has tighter limits (for example, fewer storage buffers per shader stage). Keep each compute pass to at most 4 storage buffers, with workgroup size 64.

**Tiers:** T3 desktop WebGPU, T2 S21 on WebGPU, T1 S21 on fallback, T0 emergency. Caps are in section 11.

## 5. Data Layout

**Sticks (at most 3,072)**

| Field | Type | Notes |
| --- | --- | --- |
| endpoints a0, a1 | 6 x f32 | Local to the cell frame, set at build |
| cell | u16 | Parent cell 0 to 319, or chunk id 320 and up |
| flags | u8 | alive, burning, headFlared, debris |
| mat | u8 | Color and material id |
| strength, mass | 2 x f32 | Baked |
| age, char | 2 x f32 | Shader attributes (weathering, burn) |
| tint | u8 | Per-stick color variation |

About 52 bytes per stick, roughly 160 KB total.

**Paper squares (at most 3,072):** four corners in the cell frame, cell u16, flags u8, tint u8, char f32.

**Cells (about 320):** matrices stored as three vec4 rows (48 bytes) for about 15 KB total, plus mass, strain, parent segment, and adjacency in CSR form (u16 offsets and neighbors).

**GPU copies:** static data (local endpoints, material, tint) is uploaded once. Small dynamic buffers carry the cell index per stick (changes only on detach), flags, char and age (dirty ranges only), and the cell matrices (about 15 KB, every frame).

## 6. Cells Carry Sticks (Skinning)

Each frame, compute about 320 cell transforms from the structural sim (flex shows up as per-cell rotation and offset), and upload one 15 KB buffer. The vertex shader computes each stick's endpoints as cell matrix times local endpoints, builds the ink ribbon from them, and applies strain bend.

Flexing wings cost 320 matrix writes, not 3,000 stick transforms.

**Pre-break tell, at no extra CPU cost:** pass cell strain to the shader so sticks bow slightly and shift tint as they near failure. The audio creak reads the same strain value.

**Chunks:** when pieces separate, their sticks switch their cell index to a chunk id (320 and up). Chunk transforms live in the same matrix buffer (up to 16 slots). Thousands of sticks fly with one transform per chunk and no per-stick simulation.

## 7. Damage Pipeline

**Classes by sticks broken** (thresholds tunable)

| Class | Sticks | Typical case |
| --- | --- | --- |
| Micro | 1 to 7 | An edge or a tip |
| Minor | 8 to 59 | A wingtip |
| Major | 60 to 299 | An engine strike |
| Catastrophic | 300 or more, or a split | Detonation, fuselage in half |

**Frame 0 (at most 3 ms for Micro and Minor, at most 4 ms for Major and Catastrophic)**

- Resolve the tear plan: the deterministic energy walk limited to the affected segment, at most 400 steps.
- Mark flags, spawn debris from the pool.
- Trigger flash, sound, hit-stop and camera punch.
- Enqueue jobs. Nothing else runs here.

**Frames 1 to N (through the job scheduler, at most 2 ms per frame in total)**

- Union-find on the affected segment only, with preallocated arrays, to detect chunks.
- Assign chunk bodies from the pool.
- Update mass properties by subtracting the removed sticks (delta, not a full pass).
- Mark affected aero panels dirty and regroup only those.
- Warm-start the trim solver at 1 to 2 iterations per frame for 6 to 10 frames.
- Update neighbor cell stiffness and the dirty instance ranges.

**Idle:** a full mass-property recompute to clear drift, chunked autosave, spider re-planning.

**The micro path (the edge break) is the crunchy champion.** Skip union-find unless the broken stick could disconnect its cell (check its neighbors in the adjacency: if every neighbor stays connected through at least two others, skip). Target cost at most 0.3 ms: write flags, spawn at most 8 debris, 40 ms hit-stop, a pop sound, a small camera nudge. A tense moment where only an edge goes should feel sharp and cost almost nothing.

**Staggered application:** the tear plan carries timestamps, and sticks are applied over 80 to 200 ms along the tear path (about 6 to 20 per frame). It reads as a crack propagating and spreads the cost. Mass properties update incrementally as sticks are applied.

**Time dilation for Major and above:** sim time scale 0.35 for about 350 ms with continuous interpolated rendering, which gives the jobs more wall frames per game second. Hit-stop stays at 40 to 70 ms.

## 8. Debris and Exploding Pieces

**Pool capacities (before tier caps):** stick debris 512, paper debris 256, sparks and embers 1,024, smoke 64, flame sprites 40.

**Stick debris:** typed arrays for position (3), velocity (3), orientation quaternion (4), angular velocity (3) and life (1). Semi-implicit Euler with drag and gravity. Optional heightfield bounce once, then fade. No debris-to-debris collision.

**Explosion:** apply a radial impulse to cells within radius R, which affects chunk bodies and flex. Spawn debris with velocity equal to ship velocity plus a radial component with falloff plus noise. Chunk bodies get the impulse at the blast point, so fuselage halves spin apart physically.

**Chunk bodies:** rigid bodies with inertia from stick mass sums (computed during the split pass, one pass over the chunk's sticks), at most 16, using the ship's 6-DOF integrator with drag only. They live until offscreen or about 8 to 10 seconds, then fade.

**Surviving half:** a game-rule decision (see open questions). The other half becomes a tumbling chunk.

**Path A (WebGPU):** sparks, embers, smoke and flames update in one compute dispatch (workgroup size 64) with indirect draw arguments. Spawns arrive through a small ring buffer written with `queue.writeBuffer` each frame (at most 4 KB).

**Path B (CPU):** the same particle types at the tier cap, updated in typed arrays in an O(n) loop with n at most 1,024.

## 9. Render Budget

**Draw calls (at most 25):** sticks (1, instanced ribbon), paper squares (1), stick and paper debris (1 to 2), sparks (1), smoke (1), flames (1), crew sprites (1 atlas), terrain (1 to 2), clouds and backdrop (1 to 3), effects such as the starburst and shock ring (1), and the fullscreen grain pass (1). The HUD is DOM.

**Geometry:** one ribbon quad per stick, built in the vertex shader. One quad per paper square. No per-stick geometry beyond that.

**Ink and outlines:** stroke width is computed in the vertex shader. No post-process edge pass at tier T1.

**Buffer updates**

- WebGL2: `bufferSubData` on dirty ranges only. Orphan streaming buffers once per frame. No `readPixels` or `getError` in the frame loop.
- WebGPU: `queue.writeBuffer`. No `mapAsync` in the frame loop.

**Warm-up:** at load, run a hidden frame that draws every effect once at zero alpha (flame, smoke, spark, ribbon, debris, explosion ring) so no shader or pipeline compiles during play.

**DOM HUD:** update text only when it changes. Move levers with transforms only. Avoid SVG filters and heavy box-shadows on elements above the canvas, since they re-rasterize. Pre-render the parchment borders once into a bitmap sprite sheet.

**Resolution scale:** dynamic from 1.0 down to 0.75 under load.

## 10. Job Scheduler

A cooperative queue with a per-frame time budget.

```js
function runJobs(budgetMs) {
  const t0 = performance.now();
  while (queue.length > 0 && performance.now() - t0 < budgetMs) {
    const job = queue.peek();
    const done = job.step(budgetMs - (performance.now() - t0));
    if (done) queue.pop();
  }
}
```

- Jobs are resumable state machines with preallocated state. No closures created per frame.
- **Priority, high to low:** dirty uploads and visuals, mass delta, components, panel regroup, trim warm-start, stiffness, spider plan, autosave.
- **Budget:** 2.0 ms normally, 3.0 ms if the previous frame used under 10 ms, 1.0 ms if the previous frame already exceeded 16 ms.
- If a single `step` takes over 1 ms, log it and flag the job for splitting.

## 11. Tier Caps

|  | T3 desktop WebGPU | T2 S21 WebGPU | T1 S21 fallback | T0 emergency |
| --- | --- | --- | --- | --- |
| Stick debris | 1,024 | 512 | 384 | 128 |
| Paper debris | 512 | 256 | 192 | 64 |
| Sparks and embers | 20,000 | 4,096 | 1,024 | 256 |
| Smoke sprites | 256 | 64 | 32 | 8 |
| Flame sprites | 200 | 40 | 24 | 8 |
| Particle update | GPU | GPU | CPU | CPU |
| Render scale | 1.0 | 1.0 to 0.85 | 0.85 to 0.75 | 0.6 |
| Physics rate | 120 Hz | 60 Hz (120 with headroom) | 60 Hz | 60 Hz |
| Outline and grain pass | yes | yes | no | no |
| Line boil rate | 12 Hz | 10 Hz | 8 Hz | off |

## 12. Wow-Moment Effects (Budget View)

- **Headroom principle:** slow-burn flight runs at no more than about 60% GPU load, so wow moments have about 40% headroom.
- **Pooled and prewarmed:** flames, smoke, embers, the ink starburst, the shock ring, the flash, and match-head pops. All are created at load.
- **Match-head pops:** a per-stick flag plus a shader flash and a spark spawn, staggered along the burn path. At most 24 pops per frame.
- **Char:** a per-instance float on paper squares, blended in the shader. It costs nothing extra.
- **Flame sprites:** a flipbook at about 10 fps (matches the line boil), additive blend, one instanced draw call, at most 40 live on T2.
- **No per-particle lights and no heat distortion on mobile.**

## 13. Allocation and GC Rules

- No object literals, array spreads, closures, `map` or `forEach` in hot paths. Use indexed loops over typed arrays.
- Preallocated vectors, quaternions and scratch arrays. Pass indices, not objects.
- Pools for debris, chunks, jobs and sprites.
- Build debug-overlay strings at most a few times per second.
- Verify with the Chrome allocation profiler: the target is zero allocations per frame in steady flight, and no GC pause over 4 ms during any damage scenario.

## 14. Measurement

**In-game perf overlay (from P0):** frame-time graph (last 240 frames), phase times (input, sim, jobs, submit), draw calls, instance counts, active jobs, pool usage, and GPU timestamps where `timestamp-query` is available (quantized, roughly 100 microseconds).

**Bench harness:** URL parameters such as `?bench=S3&tier=T1`, a deterministic seed, and CSV output of frame times to the console and a download button.

| Scenario | What it does | Pass criteria |
| --- | --- | --- |
| S1 | Steady flight, 3,000 sticks, no damage | CPU frame at most 8 ms, p99 at most 18 ms |
| S2 | Micro break, 3 to 7 edge sticks | Break-frame cost at most 0.3 ms, no frame over 17 ms |
| S3 | Left-engine tree strike (about 120 sticks) | Max frame at most 20 ms, p99 at most 18 ms |
| S4 | Fuselage split and detonation (about 1,500 sticks to chunks plus 400 debris) | Max frame at most 25 ms, p99 at most 18 ms |
| S5 | Sustained battle for 10 minutes | Average at least 55 fps, no thermal collapse |

First visual and audio response at most 1 frame after impact in every scenario.

## 15. Profiling Playbook

1. Connect the S21 by USB and use Chrome remote debugging.
2. Record the Performance panel across a break.
3. Look for Long Tasks, Major GC, Layout and Style recalculation (the DOM HUD), and shader compile in the GPU process.
4. Bisect with debug flags that disable one phase at a time.
5. Fix the biggest item, re-measure, and log the result in a table.

**Known suspects for a one-second break stall:** rebuilding the whole ship's buffers, a full mass-property recompute, running the trim solver to convergence, whole-ship union-find, per-break allocations, first-use shader compile, a synchronous autosave (`JSON.stringify` of everything), and DOM HUD layout.

## 16. Degradation Ladder

**Trigger:** average frame over 18 ms for 1.0 s, or any frame over 33 ms twice in 2 s.

**Steps, in order**

1. Flame and smoke caps down 25%.
2. Ink boil rate halved.
3. Render scale down by 0.1 (minimum 0.75).
4. Outline and grain pass off.
5. Spark and ember caps down 50%.
6. Debris caps down 25%.
7. Physics from 120 Hz to 60 Hz.

**Never reduce:** the structural sim, the trim solver, or tear-plan correctness.

**Recovery:** restore one step after 5 s with the average under 14 ms.

## 17. Implementation Order and Acceptance

| Step | Work | Accept when |
| --- | --- | --- |
| P0 | Instrumentation: overlay, bench harness, phase timers | Baseline numbers for S1 to S5 recorded |
| P1 | Struct-of-arrays data and cell skinning in the current renderer | S1 CPU at most 8 ms, flex visible |
| P2 | Micro-break path | S2 break frame at most 0.3 ms |
| P3 | Job scheduler and staged damage | S3 max frame at most 20 ms |
| P4 | Debris pool, chunks, explosion impulse | S4 max at most 25 ms, p99 at most 18 ms |
| P5 | Staggered tear, hit-stop, time dilation | Visual review, no new spikes |
| P6 | WebGPU particle path, live fallback switch, warm-up | Higher caps with same visuals; forced-fallback and device-lost tests pass |
| P7 | Tuning and the thermal test | S5 average at least 55 fps over 10 minutes |

## 18. Prompt Block for the Code Robot

```
Implement the airship damage and rendering performance layer per this spec.
Rules: typed-array struct-of-arrays for sticks, squares and cells; cell-matrix
skinning (three vec4 rows per cell) so sticks follow cells; CPU-authoritative
physics with one-way data to the GPU and no GPU readback in the frame loop;
all pools, buffers, pipelines and shaders created at load with a warm-up frame;
zero allocation in the frame loop; a cooperative job scheduler with a per-frame
time budget; damage handled as frame-0 minimal work plus time-sliced jobs;
a micro-break path under 0.3 ms; chunk bodies that carry sticks via one
transform each; WebGPU for particles with a live fallback to WebGL2 plus CPU.
Build in order P0 to P7 and report the S1 to S5 benchmark results after each step.
```

## 19. Open Questions

- **Which half survives** when the fuselage splits: the larger half, the captain's half, or the half with the most engines?
- **Current renderer:** is it WebGL2, WebGL1, or something else? Instancing and float textures need WebGL2.
- **Where does the one-second stall actually come from?** Profile first (section 15) before building anything.
- **Is the structural sim already cell-based,** or per-stick? P1 depends on it.
- **Minimum supported Android and Chrome versions** for Path A.
