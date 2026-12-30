#!/bin/bash
# the driver's own words on each program of PIPES.json whose name fits FILTER: IR3=/path/to/mesa/build tools/adreno/run.sh PIPES.json FILTER [--ir]
P=$(realpath "$1"); H=$(cd "$(dirname "$0")" && pwd); shift; cd "${IR3:?the folder of the built driver}" || exit 1
export VK_ICD_FILENAMES=$PWD/src/freedreno/vulkan/freedreno_devenv_icd.x86_64.json FD_GPU_ID=650 MESA_SHADER_CACHE_DISABLE=true IR3_SHADER_DEBUG=vs,fs,cs,disasm,nocache WGPU_BACKEND_TYPE=Vulkan
LD_PRELOAD=$PWD/src/freedreno/drm-shim/libfreedreno_noop_drm_shim.so python3 "$H/ir3.py" "$P" "$@" 2>/dev/null
