/* Evidence-separated road surface and local geometry, reusable in every WORLD city.
 * Gwanak road techniques: continuous pavement, DEM-triangle drape, crossing
 * and kerb checks, batched near detail. No school coordinates or map imagery. */
(()=>{
"use strict";
const K=window.KRPG,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const palette={asphalt:"#53575c",concrete:"#a5a5a0",pavers:"#b9b4a8",gravel:"#aaa18f",earth:"#9c8c6f",water:"#6aa6c8"};
const maskColor={asphalt:"#ff0000",concrete:"#ff0000",pavers:"#00ff00",gravel:"#0000ff",earth:"#0000ff"};
let maskCanvas,painted=0;
// Lane order follows the source OSM way from its left side to its right.
// The shared centre lane, when reported, has two boundaries rather than
// a fabricated single divider. All paint patterns remain visual estimates.
function laneLayout(p){
 const n=Math.max(1,Math.min(12,p.visual_lanes||1)),w=p.width_m;
 if(n<2||w/n<2.15)return [];
 const back=p.backward_lanes||0,fwd=p.forward_lanes||0,shared=p.shared_lanes||0;
 const exact=!p.lane_conflict&&back>0&&fwd>0&&back+fwd+shared===n;
 const center=p.direction==="oneway"?[]:exact?(shared?[back,back+shared]:[back]):n%2===0?[n/2]:[];
 return Array.from({length:n-1},(_,j)=>{const i=j+1;return {index:i,offset:-w/2+i*w/n,color:center.includes(i)?"yellow":"white",solid:center.includes(i)};});
}
function offset(points,d){
 const p=points.filter((q,i)=>!i||Math.hypot(q[0]-points[i-1][0],q[1]-points[i-1][1])>.01);
 if(p.length<2)return p;
 const n=p.slice(1).map((q,i)=>{let dx=q[0]-p[i][0],dz=q[1]-p[i][1],l=Math.hypot(dx,dz);return[-dz/l,dx/l]});
 return p.map((q,i)=>{let a=n[Math.max(0,i-1)],b=n[Math.min(i,n.length-1)],x=a[0]+b[0],z=a[1]+b[1],l=Math.hypot(x,z);if(l<.15)return[q[0]+b[0]*d,q[1]+b[1]*d];x/=l;z/=l;let m=d/clamp(x*b[0]+z*b[1],.65,1);return[q[0]+x*m,q[1]+z*m];});
}
// Conservative asymmetric capsule around carriageway and drawn sidewalks.
// Positive signed normal follows the renderer's right side.
function corridorOccupied(s,x,z,pad=0){
 const p=s.p,w=p.width_m/2;
 const l=p.sidewalks?.left?.width_m||0,r=p.sidewalks?.right?.width_m||0;
 const left=w+(l>0?l+.12:0)+.18,right=w+(r>0?r+.12:0)+.18;
 const shift=(right-left)/2,half=(right+left)/2+Math.max(0,pad);
 const dx=x-s.a[0]-s.nx*shift,dz=z-s.a[1]-s.nz*shift;
 const t=clamp(dx*s.dx+dz*s.dz,0,s.len);
 return Math.hypot(dx-s.dx*t,dz-s.dz*t)<half;
}
// A strip can cross a junction or path even when its midpoint is clear.
 // Sample the actual ribbon (centre and both edges) at bounded intervals.
 // This is a conservative visual check, not a surveyed curb or ramp.
function ribbonClear(s,a,b,d,w,allowed){
 if(![a,b,d,w].every(Number.isFinite)||b<=a||w<=0)return false;
 const n=Math.max(1,Math.ceil((b-a)/1.25));
 for(let i=0;i<=n;i++){
  const t=a+(b-a)*i/n;
  for(const q of [d-w/2,d,d+w/2]){
   const x=s.a[0]+s.dx*t+s.nx*q,z=s.a[1]+s.dz*t+s.nz*q;
   if(!allowed(x,z))return false;
  }
 }
 return true;
}
// Reuse the existing road occupancy grid for detail LOD. Preserve exact
// distance filtering and original source order for equal distances (mesh cap).
function segmentDistance(s,x,z){
 const t=clamp((x-s.a[0])*s.dx+(z-s.a[1])*s.dz,0,s.len);
 return Math.hypot(x-s.a[0]-t*s.dx,z-s.a[1]-t*s.dz);
}
function detailSegments(grid,cell,x,z,radius,modes=["vehicle"]){
 const candidates=new Set();
 for(let i=Math.floor((x-radius)/cell);i<=Math.floor((x+radius)/cell);i++)
  for(let j=Math.floor((z-radius)/cell);j<=Math.floor((z+radius)/cell);j++)
   for(const s of grid.get(i+","+j)||[])if(modes.includes(s.p.mode))candidates.add(s);
 return Array.from(candidates,s=>[segmentDistance(s,x,z),s]).filter(([d])=>d<radius)
  .sort((a,b)=>a[0]-b[0]||a[1].order-b[1].order);
}
// Bound the existing 4 m strip iteration around the player projection.
// Keep source-aligned 4 m starts, final partial chunk and dash phase unchanged.
// Extra one-chunk margin makes this conservative even at exact boundaries.
function detailChunkRange(s,x,z,radius){
 const t=(x-s.a[0])*s.dx+(z-s.a[1])*s.dz;
 return [Math.max(0,Math.floor((t-radius-4)/4)*4),Math.min(s.len,t+radius+4)];
}
window.CityRoads={laneLayout,corridorOccupied,ribbonClear,segmentDistance,detailSegments,detailChunkRange,paint(g,D,TX,TZ,sx){
 const cv=document.createElement("canvas"),scale=Math.min(1,2048/Math.max(g.canvas.width,g.canvas.height));
 cv.width=Math.max(1,Math.round(g.canvas.width*scale));cv.height=Math.max(1,Math.round(g.canvas.height*scale));
 const mg=cv.getContext("2d");mg.fillStyle="#000";mg.fillRect(0,0,cv.width,cv.height);mg.scale(cv.width/g.canvas.width,cv.height/g.canvas.height);
 for(const c of [g,mg]){c.lineJoin="round";c.lineCap="round";}
 function stroke(c,p,w,color){if(!color||w<=0||p.length<2)return;c.strokeStyle=color;c.lineWidth=w*sx;c.beginPath();p.forEach((q,i)=>i?c.lineTo(TX(q[0]),TZ(q[1])):c.moveTo(TX(q[0]),TZ(q[1])));c.stroke();}
 const active=D.r.filter(r=>r.road_profile?.detail&&r.p.length>1);painted=active.length;
 for(const r of D.r){const p=r.road_profile;if(p?.mode==="water"&&p.structure==="at-grade-assumed")stroke(g,r.p,p.width_m,palette.water);}
 for(const r of active){const p=r.road_profile;if(p.mode!=="vehicle")continue;for(const [side,s] of Object.entries(p.sidewalks)){
  if(s.width_m<=0)continue;const q=offset(r.p,(side==="right"?1:-1)*(p.width_m/2+.12+s.width_m/2));stroke(g,q,s.width_m,palette.pavers);stroke(mg,q,s.width_m,maskColor.pavers);
 }}
 // All outlines first, then all road surfaces: no coplanar carriageway meshes.
 for(const r of active)stroke(g,r.p,r.road_profile.width_m+.36,"#827f76");
 active.sort((a,b)=>(a.road_profile.mode==="vehicle"?1:0)-(b.road_profile.mode==="vehicle"?1:0)||a.road_profile.width_m-b.road_profile.width_m);
 for(const r of active){const p=r.road_profile;stroke(g,r.p,p.width_m,palette[p.surface]||palette.asphalt);stroke(mg,r.p,p.width_m,maskColor[p.surface]||maskColor.asphalt);}
 maskCanvas=cv;
}};
K.onBuilt(()=>{
 const T=K.T,D=K.D,low=K.tier==="low",radius=low?310:520,cell=32;
 if(!maskCanvas||!D.r.every(r=>r.road_profile))throw Error("Missing road profiles");
 const mask=new T.CanvasTexture(maskCanvas);mask.colorSpace=T.NoColorSpace;
 const mat=K.ground.material,prev=mat.onBeforeCompile,oldKey=mat.customProgramCacheKey?.bind(mat);
 // The same underlying terrain renders road grit and paving. Distance fade
 // avoids high-frequency texture shimmer and geometry overlap.
 mat.onBeforeCompile=function(sh,renderer){
  if(prev)prev.call(this,sh,renderer);sh.uniforms.cityRoadMask={value:mask};
  sh.vertexShader="varying vec3 vCityRoadW;\n"+sh.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\n vCityRoadW=(modelMatrix*vec4(transformed,1.0)).xyz;");
  sh.fragmentShader="uniform sampler2D cityRoadMask; varying vec3 vCityRoadW;\nfloat crHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n"+sh.fragmentShader.replace("#include <map_fragment>",[
   "#include <map_fragment>","#ifdef USE_MAP",
   " { vec3 rm=texture2D(cityRoadMask,vMapUv).rgb; vec2 wp=vCityRoadW.xz; float f=1.0-smoothstep(24.0,90.0,length(vCityRoadW-cameraPosition));",
   " float grit=crHash(floor(wp*16.0)); vec2 b=vec2(wp.x*5.0,wp.y*10.0); b.x+=mod(floor(b.y),2.0)*0.5;",
   " vec2 e=min(fract(b),1.0-fract(b)); vec2 aa=max(fwidth(b),vec2(0.001));",
   " float j=1.0-min(smoothstep(0.025,0.025+aa.x,e.x),smoothstep(0.035,0.035+aa.y,e.y));",
   " float pav=(0.94+0.10*crHash(floor(b)))*(1.0-0.24*j);",
   " diffuseColor.rgb*=1.0+f*(rm.r*(0.94+0.12*grit-1.0)+rm.g*(pav-1.0)+rm.b*(0.92+0.16*grit-1.0)); }","#endif"].join("\n"));
 };
 mat.customProgramCacheKey=()=> (oldKey?oldKey():"")+"+city-road-v1";mat.needsUpdate=true;
 const grid=new Map(),segments=[],key=(i,j)=>i+","+j;
 for(const r of D.r){const p=r.road_profile;if(!p.detail)continue;let along=0;
  for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(len<.05)continue;
   const s={r,p,a,dx:dx/len,dz:dz/len,nx:-dz/len,nz:dx/len,len,along,order:segments.length};along+=len;segments.push(s);
   const pad=p.width_m/2+Math.max(p.sidewalks?.left?.width_m||0,p.sidewalks?.right?.width_m||0)+6;
   for(let i=Math.floor((Math.min(a[0],b[0])-pad)/cell);i<=Math.floor((Math.max(a[0],b[0])+pad)/cell);i++)for(let j=Math.floor((Math.min(a[1],b[1])-pad)/cell);j<=Math.floor((Math.max(a[1],b[1])+pad)/cell);j++){const id=key(i,j),q=grid.get(id)||[];q.push(s);grid.set(id,q);}
  }
 }
 const distance=segmentDistance;
 const nearby=(x,z)=>grid.get(key(Math.floor(x/cell),Math.floor(z/cell)))||[];
 const occupied=(x,z,pad=0,skip=null,motorOnly=false)=>nearby(x,z).some(s=>s.r!==skip&&(!motorOnly||s.p.mode==="vehicle")&&distance(s,x,z)<s.p.width_m/2+pad);
 const pedestrianOccupied=(x,z,pad=0)=>nearby(x,z).some(s=>corridorOccupied(s,x,z,pad));
 const [x0,z0,x1,z1]=D.bounds,N=D.hm.n,gx=(x1-x0)/(N-1),gz=(z1-z0)/(N-1),ga=K.ground.geometry.attributes.position;
 function ground(x,z){const u=clamp((x-x0)/gx,0,N-1),v=clamp((z-z0)/gz,0,N-1),i=Math.min(N-2,Math.floor(u)),j=Math.min(N-2,Math.floor(v)),a=u-i,b=v-j,A=ga.getY(j*N+i),B=ga.getY(j*N+i+1),C=ga.getY((j+1)*N+i),E=ga.getY((j+1)*N+i+1);return a+b<=1?A+(B-A)*a+(C-A)*b:E+(C-E)*(1-a)+(B-E)*(1-b);}
 const clear=(x,z)=>x>x0+1&&x<x1-1&&z>z0+1&&z<z1-1&&!K.buildingAt(x,z)&&K.waterAt?.(x,z)==null;
 const status=K.cityRoads={painted,profiles:D.r.length,segments:segments.length,triangles:0,marks:0,curbMetres:0,crossings:0,markRejected:0,curbRejected:0,occupied,pedestrianOccupied,ground,clear,segmentsList:segments,detailCandidates:(x,z,r)=>detailSegments(grid,cell,x,z,r),streetCandidates:(x,z,r)=>detailSegments(grid,cell,x,z,r,["vehicle","path"]),provenance:"tagged-plus-illustrative"};
 const colors={white:new T.Color("#eeede5"),yellow:new T.Color("#e7b137"),curb:new T.Color("#b9b5ab"),edge:new T.Color("#8e8980")},MAX=low?28000:64000;
 const detailMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 let pos=[],col=[],mesh,last;
 function clip(p,fn){const out=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],u=fn(a),v=fn(b);if(u>=-1e-8)out.push(a);if((u<-1e-8)!==(v<-1e-8)){const t=u/(u-v);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}}return out;}
 function tri(a,b,c,color){if(pos.length/9>=MAX)return false;for(const p of [a,b,c]){pos.push(...p);col.push(color.r,color.g,color.b);}return true;}
 // Each marking polygon is clipped to the terrain's actual DEM triangles.
 function drape(poly,lift,c){
  if(pos.length/9>=MAX)return 0;const q=poly.map(p=>[(p[0]-x0)/gx,(p[1]-z0)/gz]);let count=0;
  const l=clamp(Math.floor(Math.min(...q.map(p=>p[0]))),0,N-2),r=clamp(Math.floor(Math.max(...q.map(p=>p[0]))),0,N-2),t=clamp(Math.floor(Math.min(...q.map(p=>p[1]))),0,N-2),b=clamp(Math.floor(Math.max(...q.map(p=>p[1]))),0,N-2);
  for(let j=t;j<=b;j++)for(let i=l;i<=r;i++){let p=q;for(const fn of [a=>a[0]-i,a=>i+1-a[0],a=>a[1]-j,a=>j+1-a[1]])p=clip(p,fn);if(p.length<3)continue;
   for(const lower of [true,false]){const pp=clip(p,a=>lower?i+j+1-a[0]-a[1]:a[0]+a[1]-i-j-1);
    for(let k=1;k+1<pp.length;k++){const v=[pp[0],pp[k],pp[k+1]],area=(v[1][0]-v[0][0])*(v[2][1]-v[0][1])-(v[1][1]-v[0][1])*(v[2][0]-v[0][0]);if(Math.abs(area)<1e-10)continue;if(area>0)[v[1],v[2]]=[v[2],v[1]];
     const p3=v.map(a=>{const x=x0+a[0]*gx,z=z0+a[1]*gz;return[x,ground(x,z)+lift,z]});if(!tri(...p3,c))return count;count++;}
   }
  }
  return count;
 }
 const point=(s,t,d=0)=>[s.a[0]+s.dx*t+s.nx*d,s.a[1]+s.dz*t+s.nz*d];
 const strip=(s,a,b,d,w,lift,c)=>drape([point(s,a,d-w/2),point(s,b,d-w/2),point(s,b,d+w/2),point(s,a,d+w/2)],lift,c);
 const crossings=(D.roadCrossings||[]).filter(c=>c.render);
 const nearCross=(x,z)=>crossings.some(c=>Math.hypot(x-c.c[0],z-c.c[1])<4);
 function rebuild(){
  const P=K.player?.pos;if(!P||last&&Math.hypot(P.x-last[0],P.z-last[1])<95)return;last=[P.x,P.z];pos=[];col=[];let marks=0,curbMetres=0,crossCount=0,markRejected=0,curbRejected=0;
  for(const c of crossings){const [x,z]=c.c;if(Math.hypot(x-P.x,z-P.z)>radius||!clear(x,z))continue;
   const [dx,dz]=c.direction,w=Math.min(28,c.width_m);let done=false;
   for(let d=-w/2+.3;d+.4<=w/2-.15;d+=.8){const q=(u,v)=>[x+dx*u-dz*v,z+dz*u+dx*v],poly=[q(-1.4,d),q(1.4,d),q(1.4,d+.4),q(-1.4,d+.4)];if(poly.every(a=>clear(...a)))done=!!drape(poly,.035,colors.white)||done;}
   if(done)crossCount++;
  }
  const near=detailSegments(grid,cell,P.x,P.z,radius);
  for(const [,s] of near){if(pos.length/9>=MAX)break;const p=s.p,w=p.width_m,major=/^(motorway|trunk|primary|secondary|tertiary)(?:_link)?$/.test(s.r.t),lanes=laneLayout(p),drawLanes=major||(p.effective_lanes||0)>=2;
   const [start,end]=detailChunkRange(s,P.x,P.z,radius);
   for(let a=start;a<end;a+=4){const b=Math.min(s.len,a+4),m=(a+b)/2,[x,z]=point(s,m);if(Math.hypot(x-P.x,z-P.z)>radius||!clear(x,z))continue;
    const junction=occupied(x,z,1,s.r,true),atCross=nearCross(x,z);
    if(drawLanes&&!junction&&!atCross&&lanes.length&&/^(asphalt|concrete)$/.test(p.surface)){
     const allowed=(x,z)=>clear(x,z)&&!nearCross(x,z)&&!occupied(x,z,.7,s.r,true);
     const marking=(from,to,d,width,color)=>{
      if(!ribbonClear(s,from,to,d,width,allowed)){markRejected++;return;}
      if(strip(s,from,to,d,width,.035,color))marks++;
     };
     for(const lane of lanes){const d=lane.offset;if(lane.solid){marking(a,b,d,.14,colors.yellow);}else {let j=a;while(j<b-.01){const phase=(s.along+j)%7,end=Math.min(b,j+(phase<3?3-phase:7-phase));if(end-j<.0001)break;if(phase<3)marking(j,end,d,.12,colors.white);j=end;}}}
     for(const side of [-1,1])marking(a,b,side*(w/2-.25),.12,colors.white);
    }
    for(const [side,sw] of Object.entries(p.sidewalks)){if(sw.width_m<=0||atCross)continue;const sign=side==="right"?1:-1,d=sign*(w/2+.08),v=point(s,m,d),outer=point(s,m,sign*(w/2+sw.width_m));if(!clear(...v)||!clear(...outer)||occupied(v[0],v[1],.2,s.r)||occupied(outer[0],outer[1],.15,s.r))continue;
     // Check the whole kerb ribbon and the outer sidewalk edge, including
     // the ends of this segment. Do not run a raised kerb across a mapped path.
     const allowed=(x,z)=>clear(x,z)&&!nearCross(x,z)&&!occupied(x,z,.2,s.r);
     if(!ribbonClear(s,a,b,d,.18,allowed)||!ribbonClear(s,a,b,sign*(w/2+sw.width_m),.12,allowed)){curbRejected++;continue;}
     if(strip(s,a,b,d,.18,.10,colors.curb)){curbMetres+=b-a;for(let t=a;t<b-.001;t+=1){const u=Math.min(b,t+1),q=point(s,t,d-sign*.09),r=point(s,u,d-sign*.09),A=[q[0],ground(...q)+.015,q[1]],B=[r[0],ground(...r)+.015,r[1]],C=[r[0],ground(...r)+.10,r[1]],E=[q[0],ground(...q)+.10,q[1]];tri(A,B,C,colors.edge);tri(A,C,E,colors.edge);}}
    }
   }
  }
  if(mesh){K.scene.remove(mesh);mesh.geometry.dispose();}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.computeVertexNormals();mesh=new T.Mesh(g,detailMat);mesh.name="city-road-detail";mesh.receiveShadow=true;K.scene.add(mesh);
  Object.assign(status,{triangles:pos.length/9,marks,curbMetres:Math.round(curbMetres),crossings:crossCount,markRejected,curbRejected});
 }
 rebuild();let t=0;K.onFrame(dt=>{if((t+=dt)>1){t=0;rebuild();}});
});
})();
