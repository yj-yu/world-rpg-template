/* Original reusable urban facade kit. Decorative approximations, not surveyed facade geometry.
   Rebuild a bounded set of nearby instanced balconies, vertical accents and roof equipment. */
(()=>{
 "use strict";
 const K=window.KRPG;
 K.onBuilt(()=>{
   const T=K.T,limit=K.tier==="low"?1600:3600;
   const parts=[
     ["slabs","#d8d7d0"],["rails","#b7c8cf"],["pilasters","#8e9b9c"],["roof","#a8a7a0"]
   ].map(([name,color])=>{
     const m=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color,roughness:.83}),limit);
     m.name="city-facade-"+name;m.count=0;m.frustumCulled=false;
     m.instanceMatrix.setUsage(T.DynamicDrawUsage);K.scene.add(m);return m;
   });
   const obj=new T.Object3D(),counts=[0,0,0,0];
   function put(k,x,y,z,w,h,d,yaw=0){
     const m=parts[k],i=counts[k];if(i>=limit)return;
     obj.position.set(x,y,z);obj.rotation.set(0,yaw,0);obj.scale.set(w,h,d);obj.updateMatrix();m.setMatrixAt(i,obj.matrix);counts[k]++;
   }
   let last=null;
   function rebuild(){
     const p=K.player.pos;if(last&&Math.hypot(p.x-last[0],p.z-last[1])<110)return;
     last=[p.x,p.z];counts.fill(0);
     const blocks=K.buildingsNear(p.x,p.z,520).filter(B=>B.b.k==="apartments"&&B.b.fl>=5).sort((a,b)=>Math.hypot(a.c[0]-p.x,a.c[1]-p.z)-Math.hypot(b.c[0]-p.x,b.c[1]-p.z)).slice(0,K.tier==="low"?24:50);
     for(const B of blocks){
       const floor=(B.top-B.y0)/B.b.fl;
       if(!Number.isFinite(floor)||floor<1.5||floor>5)continue;
       const edges=B.p.map((a,i)=>{const b=B.p[(i+1)%B.p.length],dx=b[0]-a[0],dz=b[1]-a[1];return{a,dx,dz,len:Math.hypot(dx,dz)};}).sort((a,b)=>b.len-a.len).slice(0,2);
       for(const {a,dx,dz,len} of edges){
         if(len<9)continue;
         const nx=dz/len,nz=-dx/len,yaw=-Math.atan2(dz,dx),bays=Math.min(12,Math.floor(len/5.5));
         for(let j=0;j<bays;j++){
           const t=(j+.5)/bays,x=a[0]+dx*t,z=a[1]+dz*t;
           if(K.buildingAt(x+nx*.8,z+nz*.8))continue;
           const bw=Math.min(3.3,len/bays*.64);
           for(let f=1;f<B.b.fl;f++){
             const y=B.y0+floor*f+.18;
             put(0,x+nx*.25,y,z+nz*.25,bw,.15,.52,yaw);
             put(1,x+nx*.49,y+.48,z+nz*.49,bw,.82,.08,yaw);
           }
         }
         const x=a[0]+dx*.5,z=a[1]+dz*.5;
         if(!K.buildingAt(x+nx*.35,z+nz*.35))put(2,x+nx*.06,(B.y0+B.top)/2,z+nz*.06,.25,B.top-B.y0,.15,yaw);
       }
       if(K.buildingAt(B.c[0],B.c[1])===B)put(3,B.c[0],B.top+.35,B.c[1],2.4,.7,1.6);
     }
     for(let i=0;i<parts.length;i++){parts[i].count=counts[i];parts[i].instanceMatrix.needsUpdate=true;}
     K.cityFacades={blocks:blocks.length,instances:counts.reduce((a,b)=>a+b,0),status:"illustrative"};
   }
   rebuild();let t=0;K.onFrame(dt=>{if((t+=dt)>1.5){t=0;rebuild();}});
 });
})();
