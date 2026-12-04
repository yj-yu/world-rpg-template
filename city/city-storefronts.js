/* Original illustrative storefronts, independent of proprietary photos.
 * Placement is limited to eligible nonresidential buildings with shop evidence.
 * Reuse batched geometry and bound the detail budget; never claim a surveyed door.
 */
(()=>{
 "use strict";
 const K=window.KRPG;
 K.onBuilt(()=>{
   const T=K.T,low=K.tier==="low",limit=low?420:1000;
   const mats=[["glass","#496770"],["frame","#dadbd3"],["canopy","#5b7568"],["plinth","#9a9187"],["sign","#c6a36b"]];
   const meshes=mats.map(([name,color])=>{
     const m=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color,roughness:name==="glass"?.35:.82,metalness:name==="glass"?.08:0}),limit);
     m.name="city-shop-"+name;m.count=0;m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);K.scene.add(m);return m;
   });
   const obj=new T.Object3D(),n=meshes.map(()=>0),eligible=new Map();
   for(const shop of K.D.cityShops||[]){
     if(!shop.frontage_candidate||!Number.isInteger(shop.building_index))continue;
     const a=eligible.get(shop.building_index)||[];a.push(shop);eligible.set(shop.building_index,a);
   }
   const byIndex=new Map(K.buildings.map(b=>[b.i,b])),roads=(K.D.r||[]).filter(r=>/^(primary|secondary|tertiary|residential|unclassified|living_street|service|footway|pedestrian|path)$/.test(r.t)&&!r.tu);
   // A facing road is a plausible decorative frontage, not a verified entrance.
   function roadDistance(x,z){
     let best=Infinity;
     for(const r of roads)for(let i=1;i<r.p.length;i++){
       const [a,b]=r.p[i-1],[c,d]=r.p[i],dx=c-a,dz=d-b;
       if(Math.abs(a-x)>160&&Math.abs(c-x)>160||Math.abs(b-z)>160&&Math.abs(d-z)>160)continue;
       const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
       best=Math.min(best,Math.hypot(x-a-dx*t,z-b-dz*t));
     }
     return best;
   }
   function put(k,x,y,z,w,h,d,yaw){
     if(n[k]>=limit)return;
     obj.position.set(x,y,z);obj.rotation.set(0,yaw,0);obj.scale.set(w,h,d);obj.updateMatrix();meshes[k].setMatrixAt(n[k]++,obj.matrix);
   }
   let last=null;
   function rebuild(){
     const P=K.player.pos;if(last&&Math.hypot(P.x-last[0],P.z-last[1])<90)return;
     last=[P.x,P.z];n.fill(0);
     const candidates=[...eligible.keys()].map(i=>byIndex.get(i)).filter(Boolean).filter(b=>Math.hypot(b.c[0]-P.x,b.c[1]-P.z)<(low?360:600)).sort((a,b)=>Math.hypot(a.c[0]-P.x,a.c[1]-P.z)-Math.hypot(b.c[0]-P.x,b.c[1]-P.z)).slice(0,low?24:55);
     let buildings=0,bays=0;
     for(const B of candidates){
       const edges=B.p.map((a,i)=>{const b=B.p[(i+1)%B.p.length],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(len<4)return null;const nx=dz/len,nz=-dx/len,x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;return {a,dx,dz,len,nx,nz,score:roadDistance(x+nx*2,z+nz*2)};}).filter(e=>e&&e.score<35).sort((a,b)=>a.score-b.score);
       const e=edges[0];if(!e)continue;
       const {a,dx,dz,len,nx,nz}=e,yaw=-Math.atan2(dz,dx),h=Math.min(3.1,(B.top-B.y0)/Math.max(1,B.b.fl)*.88);
       if(h<2.1)continue;
       const count=Math.min(5,Math.max(1,eligible.get(B.i).length),Math.max(1,Math.floor(len/3.1))),w=Math.min(4.5,len/count*.83);
       let used=0;
       for(let j=0;j<count;j++){
         const t=(j+.5)/count,x=a[0]+dx*t,z=a[1]+dz*t,ex=x+nx*.42,ez=z+nz*.42;
         if(K.buildingAt(ex,ez)||K.waterAt?.(ex,ez)!=null)continue;
         const g=K.hAt(ex,ez);if(g+h>B.top+.1||Math.abs(K.hAt(x+nx*.8, z+nz*.8)-g)>.6)continue;
         const pos=(off)=>[x+nx*off,z+nz*off];
         let [u,v]=pos(.07);put(0,u,g+h*.46,v,w,h*.79,.14,yaw);
         [u,v]=pos(.16);put(3,u,g+.16,v,w,.28,.25,yaw);
         for(const side of [-1,1])put(1,u+dx/len*w*.48*side,g+h*.5,v+dz/len*w*.48*side,.12,h,.18,yaw);
         put(4,u,g+h*.92,v,w,.38,.15,yaw);
         [u,v]=pos(.32);put(2,u,g+h*.80,v,w,.10,.64,yaw);
         used++;bays++;
       }
       if(used)buildings++;
     }
     for(let i=0;i<meshes.length;i++){meshes[i].count=n[i];meshes[i].instanceMatrix.needsUpdate=true;}
     K.cityStorefronts={eligible:eligible.size,buildings,bays,instances:n.reduce((a,b)=>a+b,0),status:"illustrative"};
   }
   rebuild();let t=0;K.onFrame(dt=>{if((t+=dt)>1.5){t=0;rebuild();}});
 });
})();
