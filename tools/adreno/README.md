# What a picture costs on the phone's GPU, counted in the lab

There is no phone in the lab, and a software GPU says nothing of a phone's. But the open driver for Tony's GPU (an Adreno 650) runs its compiler anywhere, and it says how many instructions each program takes. With the corners and the pixels of each draw, which the page tells, that is the work of a picture. Build 344 came from it: 1630 to 1700 million instructions a picture in build 338, and a third of that after it.

## The tools

- `dump.js PAGE OUT.json`: all programs and pipelines of a page.
- `see.sh FILTER`: the driver's counts of the programs of this tree, by day. `BVERT` is a corner in the sorting pass (the GPU runs each corner twice), `VERT` a corner in the drawing, `FRAG` a pixel. `nop` is time in which it waits for its own last result.
- `way.sh 'vsX/fsX$'`: the blocks of one program, one after the other, with their jumps. So one sees what an empty pixel costs.
- `count.js PAGE OUT.json all|kept [FORM] [PLACES]`: how many corners and pixels each draw of one picture has at the phone's size, some 90 s a place.
- `cost.py COUNTS.json STATS.json [LEAST]`: the table of all draws in millions of instructions. `WAY` in it holds the means of the programs that end early: look them up with `way.sh`.
- `../look.js PAGE OUTDIR [FORM] [PLACES] [SCALE] [PICTURES]` and `../look_cmp.py A B [OUTDIR]`: the same moments of a flight as pictures, and how far two builds differ. **Take them after each change of a program.** In build 344 the farm's fence was gone, and no error said so. What moves by itself (props, water, the small viewport, crowns that come) differs between two runs of one build too.

An instruction is some 1 / 512 of a clock: the GPU has two shader processors. At its best clock of 587 MHz a picture of 600 million instructions takes 2 ms, and at 400 MHz, where a warm phone often is, 2.9.

## The driver, once in a new workspace (some 10 minutes)

1. `apt-get update`, then `apt-get install` meson's needs: `flex bison glslang-tools libdrm-dev python3-mako pkg-config ninja-build`, and `pip install --break-system-packages meson==1.9.2 wgpu==0.33.0`.
2. Mesa's source: a `deb-src` line for Ubuntu's main archive, `apt-get source mesa` (build 344 had 25.2.8).
3. The driver's stand-in for a GPU does not know the 650. In `src/freedreno/drm-shim/freedreno_noop.c`, beside the 660: `{ .gpu_id = 650, .chip_id = CHIPID(6, 5, 0, 2), .gmem_size = 1024 * 1024 + 512 * 1024, },`
4. `meson setup build -Dvulkan-drivers=freedreno -Dgallium-drivers= -Dfreedreno-kmds=msm -Dtools=drm-shim -Dplatforms= -Dglx=disabled -Degl=disabled -Dgbm=disabled -Dllvm=disabled -Dopengl=false -Dgles1=disabled -Dgles2=disabled -Dbuildtype=release && ninja -C build`

Tony's phone has Qualcomm's own driver, not this one. The hardware is the same, so the counts rank the programs well, and the true times come from his accept log (its line "what a picture costs, part by part").
