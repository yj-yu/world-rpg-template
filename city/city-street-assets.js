/* Gwanak CC0 GLB assets: load each once, reuse instanced meshes.
 * OSM points where available; additional decor is explicitly illustrative.
 */
(()=>{
"use strict";
const K=window.KRPG;
// Bound prop samples by player projection, preserving original route chainage.
function sampleRange(s,x,z,radius,gap){
 const projection=(x-s.a[0])*s.dx+(z-s.a[1])*s.dz,base=gap/2-(s.along%gap);
 return [base+gap*Math.max(0,Math.floor((projection-radius-base)/gap)-1),Math.min(s.len,projection+radius+gap)];
}
K.onBuilt(()=>{
 const T=K.T,R=K.cityRoads,D=K.D,low=K.tier==="low",radius=low?275:440;
 const ids=["bench_park","bench_wood","trash_bin","planter","bike_rack","bicycle_b"];
 const S=K.cityStreetAssets={ready:false,loaded:0,instances:0,mapped:0,illustrative:0,byAsset:{},positions:[],sampleRange,source:"Gwanak CC0 library"};
 const cache=new Map(),batches=new Map(),footprints=new Map(),loader=new T.GLTFLoader();
 const group=new T.Group();group.name="city-cc0-street-assets";K.scene.add(group);
 const treeCells=new Map(),cell=12,key=(x,z)=>Math.floor(x/cell)+","+Math.floor(z/cell);
 for(const q of K.trees?.points||[]){const a=treeCells.get(key(q[0],q[1]))||[];a.push(q);treeCells.set(key(q[0],q[1]),a);}
 function nearTree(x,z,r){for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const t of treeCells.get(key(x+i*cell,z+j*cell))||[])if(Math.hypot(t[0]-x,t[1]-z)<r+.6)return true;return false;}
 const lamps=K.lamps?.spots||[],cross=D.roadCrossings||[];
 const point=(s,t,d)=>[s.a[0]+s.dx*t+s.nx*d,s.a[1]+s.dz*t+s.nz*d];
 let last;
 function rebuild(){
  const p=K.player?.pos;if(!p||last&&Math.hypot(p.x-last[0],p.z-last[1])<90)return;last=[p.x,p.z];
  const placed=[],counts=Object.fromEntries(ids.map(id=>[id,[]]));
  function add(id,x,z,ry,mapped=false){
   const r=footprints.get(id);
   if(!Number.isFinite(r)||counts[id].length>=(low?18:40)||Math.hypot(x-p.x,z-p.z)>radius||!R.clear(x,z)||R.pedestrianOccupied(x,z,r+.20)||nearTree(x,z,r)||lamps.some(a=>Math.hypot(x-a[0],z-a[1])<r+.6)||cross.some(c=>Math.hypot(x-c.c[0],z-c.c[1])<r+3)||placed.some(a=>Math.hypot(x-a.x,z-a.z)<r+a.radius+.35))return;
   // Sample the model envelope; this is a conservative placement screen.
   for(let i=0;i<16;i++){const a=i*Math.PI/8;if(!R.clear(x+Math.cos(a)*r,z+Math.sin(a)*r))return;}
   if(Math.abs(R.ground(x+.6,z)-R.ground(x-.6,z))>.28||Math.abs(R.ground(x,z+.6)-R.ground(x,z-.6))>.28)return;
   const q={id,x,z,ry,y:R.ground(x,z),mapped,radius:r};placed.push(q);counts[id].push(q);
  }
  const lookup={bench:"bench_park",waste_basket:"trash_bin",bicycle_parking:"bike_rack"};
  for(const q of D.poi||[])if(lookup[q.t]&&q.c)add(lookup[q.t],...q.c,0,true);
  // Existing occupancy grid includes both paths and vehicle routes.
  const near=R.streetCandidates(p.x,p.z,radius+80);
  const hash=(x,z)=>((Math.imul(Math.round(x),73856093)^Math.imul(Math.round(z),19349663))>>>0);
  for(const [,s] of near){
   const tags=s.r.road_evidence?.tags||{};if(["private","no","customers","destination","permit"].includes(tags.access)||tags.service==="driveway")continue;
   const road=/^(primary|secondary|tertiary|residential|unclassified|living_street)$/.test(s.r.t),walk=/^(footway|path|pedestrian)$/.test(s.r.t);
   if(!road&&!walk)continue;
   const gap=road?48:32;
   const [start,end]=sampleRange(s,p.x,p.z,radius,gap);
   for(let t=start;t<end;t+=gap){if(t<3||s.len-t<3)continue;
    for(const sign of [-1,1]){
     const sw=s.p.sidewalks[sign>0?"right":"left"]?.width_m||0;if(road&&!sw)continue;
     const q=point(s,t,sign*(s.p.width_m/2+sw+1)),h=hash(...q);
     const choices=road?["trash_bin","planter","bench_wood","bike_rack","bicycle_b"]:["bench_park","trash_bin","bench_wood","planter"];
     const id=choices[h%choices.length],r=footprints.get(id);
     if(!Number.isFinite(r))continue;
     const [x,z]=point(s,t,sign*(s.p.width_m/2+sw+r+.65));
     if(walk&&!D.a.some(a=>a.t==="park"&&inside(x,z,a.p)))continue;
     add(id,x,z,-Math.atan2(s.dz,s.dx)+(sign<0?Math.PI:0));
    }
   }
  }
  const M=new T.Matrix4(),o=new T.Object3D();
  for(const id of ids){for(const m of batches.get(id)||[]){group.remove(m);m.dispose();}const src=cache.get(id),list=counts[id];const next=[];
   if(src&&list.length){for(const a of src){const mesh=new T.InstancedMesh(a.geometry,a.material,list.length);mesh.name="city-asset-"+id;mesh.receiveShadow=true;mesh.castShadow=!low;
     list.forEach((q,i)=>{o.position.set(q.x,q.y,q.z);o.rotation.set(0,q.ry,0);o.updateMatrix();M.multiplyMatrices(o.matrix,a.transform);mesh.setMatrixAt(i,M);});mesh.computeBoundingSphere();group.add(mesh);next.push(mesh);}}
   batches.set(id,next);
  }
  S.positions=placed;S.instances=placed.length;S.mapped=placed.filter(a=>a.mapped).length;S.illustrative=S.instances-S.mapped;S.byAsset=Object.fromEntries(ids.map(id=>[id,counts[id].length]));
 }
 function inside(x,z,p){let v=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])v=!v;}return v;}
 (async()=>{
   const res=await fetch("models/cc0/library.json");if(!res.ok)throw Error("CC0 catalog unavailable");const catalog=(await res.json()).items;
   await Promise.all(ids.map(async id=>{const e=catalog[id];if(!e||e.license!=="CC0-1.0"||!/^lib\/[a-z0-9_]+\.glb$/.test(e.file))throw Error("Unverified model "+id);
    const gl=await loader.loadAsync("models/cc0/"+e.file);gl.scene.updateMatrixWorld(true);
    // Bounding disk encloses the loaded model at every yaw, including off-center meshes.
    const b=new T.Box3().setFromObject(gl.scene),r=Math.hypot(Math.max(Math.abs(b.min.x),Math.abs(b.max.x)),Math.max(Math.abs(b.min.z),Math.abs(b.max.z)));
    if(!Number.isFinite(r)||r<=0||r>4)throw Error("Street model footprint outside supported range "+id);
    footprints.set(id,r);const meshes=[];gl.scene.traverse(a=>{if(a.isMesh)meshes.push({geometry:a.geometry,material:a.material,transform:a.matrixWorld.clone()});});if(!meshes.length)throw Error("Empty GLB "+id);cache.set(id,meshes);S.loaded++;
   }));
   rebuild();S.ready=true;
 })().catch(e=>{S.error=String(e);console.error("City street assets",e);});
 let t=0;K.onFrame(dt=>{if(S.ready&&(t+=dt)>1.5){t=0;rebuild();}});
});
})();
