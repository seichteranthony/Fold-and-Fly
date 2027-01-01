// What the birds cost a frame (build 251; spec 12.15), on the CPU of this machine and in counts for the GPU: node tools/bird_cost.js [another copy of the repository] [waves, as 1,12,30]. The page's own code (proc/birds.js, proc/birdview.js, render/render.js's birdPics) on a stand-in plane and a stand-in GPU. QUICK=1: a short warm-up and no swarm
const path=require('path').resolve(process.argv[2]||require('path').join(__dirname,'..'))+'/',fs=require('fs'),vm=require('vm');
const U=new Proxy({},{get:(t,k)=>k===Symbol.toPrimitive?undefined:1});Object.assign(globalThis,{GPUBufferUsage:U,GPUTextureUsage:U,GPUShaderStage:U,GPUMapMode:U,document:{createElementNS:()=>({}),getElementById:()=>null}});
const list=['shared/build.js','shared/consts.js','shared/layout.js','shared/phys.js','shared/vec.js','proc/cards.js','proc/weigh.js', 'proc/cards.js', 'proc/weigh.js','proc/grow.js','proc/frame.js','proc/lattice.js','proc/air.js','proc/mount.js', 'proc/valley.js', 'proc/road.js', 'proc/ground.js', 'proc/farm.js','proc/world.js','proc/pickups.js','proc/loot.js','proc/energy.js','proc/rng.js','proc/inputs.js','proc/ring.js','proc/motor.js','proc/sling.js', 'proc/keeper.js','proc/grown.js','render/bird.js','proc/waves.js','proc/swarm.js','proc/birds.js'];for(const f of list)if(fs.existsSync(path+f))require(path+f);
const F=globalThis.FBF;vm.runInThisContext(fs.readFileSync(path+'render/render.js','utf8').replace('birds: birds,','birds: birds, birdMake: birdMake, birdPics: birdPics,'),{filename:'render.js'});vm.runInThisContext(fs.readFileSync(path+'proc/birdview.js','utf8'),{filename:'birdview.js'});
const B=F.birds,world=require(path+'test/unit_birds.js').world;F.music={birds:()=>{}};
const C={};
const zero=()=>Object.assign(C,{pass:0,clear:0,load:0,store:0,reads:0,tiles:0,bytes:0,draws:0,tri:0});zero();
const tex=(d)=>({d,createView(){return{d}},destroy(){}});
const dev={createTexture:(d)=>tex(d),createBuffer:(d)=>({size:d.size,destroy(){}}),createBindGroup:()=>({}),createBindGroupLayout:()=>({}),createPipelineLayout:()=>({}),createSampler:()=>({}),createRenderPipelineAsync:async(d)=>({d}),queue:{writeBuffer:(b,o,s,f,n)=>{C.bytes+=(s.BYTES_PER_ELEMENT||1)*(n===undefined?s.length||s.byteLength:n)},writeTexture(){},submit(){}},createCommandEncoder:()=>enc};
let R0=null;
const enc={finish:()=>0,beginRenderPass(d){const a=d.colorAttachments[0],s=a.view.d.size,px=s[0]*s[1]/1e6;C.pass++;if(a.loadOp==='load')C.load+=px;else C.clear+=px;C.store+=px;
let pipe=null,vp=[0,0,0,0],fmt=a.view.d.format;return{setPipeline(p){pipe=p},setBindGroup(){},setVertexBuffer(){},setViewport(x,y,w,h){vp=[x,y,w,h]},setScissorRect(){},draw(n,i){C.draws++;if(fmt==='r8unorm'){C.tiles+=vp[2]*vp[3]/1e6;}else C.tri+=n/3*(i||1)},end(){}}}};
const persp=(eye,at,asp,fov)=>{const z=[eye[0]-at[0],eye[1]-at[1],eye[2]-at[2]],l=Math.hypot(...z),f=z.map(q=>q/l),x0=[-f[1],f[0],0],lx=Math.hypot(...x0)||1,x=x0.map(q=>q/lx),y=[f[1]*x[2]-f[2]*x[1],f[2]*x[0]-f[0]*x[2],f[0]*x[1]-f[1]*x[0]],t=1/Math.tan(fov/2),a=t/asp;
const m=new Float32Array(16),d=(v)=>-(v[0]*eye[0]+v[1]*eye[1]+v[2]*eye[2]);for(let i=0;i<3;i++){m[4*i]=a*x[i];m[4*i+1]=t*y[i];m[4*i+2]=-f[i];m[4*i+3]=-f[i]}m[12]=a*d(x);m[13]=t*d(y);m[14]=-d(f)-0.05;m[15]=-d(f);return{m,t}};
const CAM=[{},{}];
(async()=>{const W0=1080,H0=2191;
const R={dev,mod:{},fmt:'bgra8unorm',shade:{on:false},E:{buf:{pos:{},old:{}}},bn:0};R.bird=F.render.birdMake(R);await R.bird.ready;await new Promise(r=>setTimeout(r,5));
const run=(n,seed,quiet,kind)=>{const W=world(F,{seed});B.S.wait=1e9;if(kind)B.send(W,kind[0],kind[1]);else B.wave(W,n);
const a=[],p=[],st=[],pics=[];zero();
let alloc=0,sn=0,fr=0,m0=process.memoryUsage().heapUsed;
const T0=performance.now();for(let i=0;i<+(process.env.FRAMES||7200)&&(kind?B.S.list.length||i<300:B.S.fight);i++){let t=performance.now();if(i%12===0)W.Sx.ver=(W.Sx.ver||0)+1;W.step();st.push(performance.now()-t);
const m=W.mid,ah=W.ahead,eye=[m[0]-1.1*ah[0],m[1]-1.1*ah[1],m[2]+0.45];t=performance.now();
const v=persp(eye,m,W0/H0,0.9),ph=0.01*i,win=[m[0]+3*Math.cos(ph),m[1]+3*Math.sin(ph),m[2]+1],B0=B.S.list.find(b=>b.st==='tell'||b.st==='dash'||b.st==='carry'),q=B0?1.6*B0.K.span:0,fw=B0?[B0.R[3],B0.R[4],0]:0,e2=B0?[B0.p[0]-q*fw[0],B0.p[1]-q*fw[1],B0.p[2]+0.42*q]:win,w=persp(e2,B0?B0.p:m,1.4,0.7);t=performance.now();F.birdview.draw(R,eye,[v.m,w.m]);p.push(performance.now()-t);sn+=R.sn||0;pics.push(R.bn>0?R.blist.filter(q=>q.count>0).length:0);if(R.bn>0||R.sn>0){const pics9=F.render.flyPics||F.render.birdPics,c=new Float32Array(40);c[32]=eye[0];c[33]=eye[1];c[34]=eye[2];c[35]=v.t*H0/2;t=performance.now();pics9(R,enc,0,v.m,CAM[0],c,W0,H0);c[32]=e2[0];c[33]=e2[1];c[34]=e2[2];c[35]=w.t*130;if(process.env.WIN!=='0')pics9(R,enc,1,w.m,CAM[1],c,360,260);a.push(performance.now()-t);}else a.push(0);fr++;}
if(quiet)return;
const s=(q)=>{const z=q.slice().sort((x,y)=>x-y);return (z.reduce((x,y)=>x+y,0)/z.length).toFixed(2)+' (p95 '+z[Math.floor(z.length*0.95)].toFixed(2)+', worst '+z[z.length-1].toFixed(2)+')'};
const all=st.map((x,i)=>x+p[i]+a[i]);console.log((kind?kind.join(' '):'wave '+n).padEnd(14),fr,'frames | logic',s(st),'| bodies',s(p),'| pictures',s(a),'| all',s(all));console.log('   a frame: passes',(C.pass/fr).toFixed(1),' cleared',(C.clear/fr).toFixed(2),'loaded',(C.load/fr).toFixed(2),'stored',(C.store/fr).toFixed(2),'Mpx | distance tiles',(C.tiles/fr).toFixed(3),'Mpx | triangles',(C.tri/fr).toFixed(0),'| upload',(C.bytes/fr/1024).toFixed(0),'KB | pictures',(pics.reduce((x,y)=>x+y,0)/fr).toFixed(1),'| splats',(sn/fr).toFixed(0));};
for(let i=0;i<(process.env.QUICK?1:3);i++)run(12,50+i,true);for(const n of (process.argv[3]||'1,5,12,21,30').split(',').map(Number))run(n,5);if(!process.env.QUICK)run(0,7,false,['starlings',10]);
})();
