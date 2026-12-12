const {chromium}=require("playwright"),http=require("node:http"),fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root=path.resolve(process.argv[2]),out=process.argv[3]||"/tmp/city-qa";fs.mkdirSync(out,{recursive:true});
const types={".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json"};
const server=http.createServer((req,res)=>{const p=path.resolve(root,"."+new URL(req.url,"http://localhost").pathname);if(!p.startsWith(root+path.sep)){res.writeHead(403).end();return;}fs.readFile(p,(e,b)=>{if(e){res.writeHead(404).end();return;}res.setHeader("Content-Type",types[path.extname(p)]||"application/octet-stream");res.end(b);});});
(async()=>{let browser;try{await new Promise(r=>server.listen(0,"127.0.0.1",r));browser=await chromium.launch({headless:true,args:["--enable-webgl","--use-angle=swiftshader","--enable-unsafe-swiftshader","--no-sandbox"]});
for(const [name,opts] of [["desktop",{viewport:{width:1280,height:800}}],["mobile",{viewport:{width:390,height:844},isMobile:true,hasTouch:true}]]){
 const page=await browser.newPage(opts),errors=[];try{page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
 await page.goto("http://127.0.0.1:"+server.address().port+"/index.html?gfx=low&weather=off"+(name==="mobile"?"&lang=en":""));
 await page.waitForFunction(()=>window.__g?.cityPlacesReady&&window.__g?.cityStreetAssets?.ready&&window.__g?.renderer.info.render.calls>0,{},{timeout:90000});
 const avatar=await page.evaluate(()=>{
  const k=window.__g, r=k.player.mesh.userData;
  if(r.rigVersion!==2||!r.trousers?.isSkinnedMesh||!r.trousers.visible) return {connected:false};
  const mesh=k.makeStudent(), rig=mesh.userData, g=rig.trousers.geometry, edges=new Map(), ix=g.index.array;
  for(let i=0;i<ix.length;i+=3)for(let j=0;j<3;j++){
    const a=ix[i+j],b=ix[i+(j+1)%3],id=Math.min(a,b)+":"+Math.max(a,b);
    edges.set(id,(edges.get(id)||0)+1);
  }
  const v=new k.T.Vector3(), p=g.attributes.position;
  let finite=0,invalid=0;
  for(const run of [false,true])for(const air of [false,true])for(const amount of [0,.5,1])for(let phase=0;phase<12;phase++){
    k.humanGait(mesh,phase*Math.PI/6,run,air,amount);mesh.updateMatrixWorld(true);
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i);rig.trousers.applyBoneTransform(i,v);
      if([v.x,v.y,v.z].every(Number.isFinite))finite++;else invalid++;
    }
  }
  // Test the assembled city rig, including torso rotation and both stance endpoints.
  const worldZ=joint=>joint.getWorldPosition(v).z;
  let wrongSide=0,opposed=0;
  for(const run of [false,true])for(let frame=0;frame<240;frame++){
    k.humanGait(mesh,frame*Math.PI/120,run,false,1);mesh.updateMatrixWorld(true);
    const feet=worldZ(rig.ankles[0])-worldZ(rig.ankles[1]),arms=worldZ(rig.elbowL)-worldZ(rig.elbowR);
    if(Math.abs(feet)>.03){if(feet*arms>=0)wrongSide++;else opposed++;}
  }
  return {connected:true,wrongSide,opposed,bones:rig.trouserBones.length,vertices:p.count,openEdges:[...edges.values()].filter(n=>n!==2).length,finite,invalid};
 });
 assert(avatar.connected&&avatar.wrongSide===0&&avatar.opposed>400&&avatar.bones===5&&avatar.vertices===614&&avatar.openEdges===0&&avatar.invalid===0&&avatar.finite===88416,"City fallback avatar regression "+JSON.stringify(avatar));
 console.log("city fallback avatar",JSON.stringify(avatar));
 const mapTests=await page.evaluate(()=>{
  const {routeBounds,visibleBounds,targetMarker,roadStyle}=window.__g.cityMapGeometry;
  const long=routeBounds([[-1000,0],[1000,0]]),m=targetMarker(1000,300,176,176),v=targetMarker(88,-500,176,176),inside=targetMarker(88,90,176,176);
  return {checks:[visibleBounds(long,0,0,200,200),!visibleBounds(long,0,500,200,200),routeBounds([[0,0]])===null,
    m.edge&&Math.abs((m.y-88)/(m.x-88)-(300-88)/(1000-88))<1e-9,v.edge&&v.x===88&&v.y===9,
    !inside.edge&&inside.x===88&&inside.y===90,
    roadStyle({road_profile:{mode:"vehicle",structure:"bridge"}}).unresolved,
    roadStyle({road_profile:{mode:"path",structure:"tunnel"}}).dash.length>0,
    !roadStyle({road_profile:{mode:"path",structure:"at-grade-assumed"}}).unresolved,
    roadStyle({road_profile:{mode:"other",structure:"at-grade-assumed"}})===null],
    stats:window.__g.cityMapStats,expected:window.__g.D.r.filter(r=>r.p.length>=2&&["vehicle","path","water"].includes(r.road_profile.mode)&&r.road_profile.structure!=="at-grade-assumed").length};
 });
 assert(mapTests.checks.every(Boolean)&&mapTests.stats.routes>0&&mapTests.stats.unresolved===mapTests.expected,"Minimap regression "+JSON.stringify(mapTests));
 console.log("city minimap",JSON.stringify(mapTests));
 const before=await page.evaluate(()=>{const k=window.__g;return {p:k.player.pos.toArray(),b:k.buildings.length,h:k.D.hm.v.length,sky:!!k.skyDome,clock:!!k.clock,nature:!!k.nature,lamps:!!k.lamps,blocked:k.player.blocked(k.player.pos.x,k.player.pos.z),combat:k.combat.down,vehicle:k.vehicles.active,roadEvidence:k.D.r.filter(r=>r.road_evidence?.status==="exact-geometry").length,roadCount:k.D.r.length}});
 const scenery=await page.evaluate(()=>{const k=window.__g,d=k.D.surroundingTerrain;return {outer:k.citySurroundings?.triangles||0,synthetic:!!k.scene.getObjectByName("nature-mountains"),innerPreserved:!!d&&Array.from({length:d.inner.size},(_,j)=>Array.from({length:d.inner.size},(_,i)=>d.v[(j+d.inner.start)*d.x.length+i+d.inner.start]===k.D.hm.v[j*d.inner.size+i]).every(Boolean)).every(Boolean),floors:k.D.b.filter(b=>b.city_evidence?.floor_evidence).length,facades:k.cityFacades?.instances||0};});
 assert(scenery.outer>0&&!scenery.synthetic&&scenery.innerPreserved&&scenery.floors===5&&scenery.facades>0,JSON.stringify(scenery));console.log("city scenery",JSON.stringify(scenery));
 const roads=await page.evaluate(async()=>{const k=window.__g,R=k.cityRoads,A=k.cityStreetAssets,p=await (await fetch("provenance/road-profile.json")).json(),mesh=k.scene.getObjectByName("city-road-detail");return {records:R.profiles,painted:R.painted,expected:p.renderable_roads,triangles:R.triangles,marks:R.marks,curbMetres:R.curbMetres,crossings:R.crossings,sourceCrossings:p.marked_unique_crossings,loaded:A.loaded,instances:A.instances,byAsset:A.byAsset,bad:A.positions.filter(a=>!Number.isFinite(a.radius)||R.pedestrianOccupied(a.x,a.z,a.radius+.19)||!R.clear(a.x,a.z)).length,overlaps:A.positions.some((a,i)=>A.positions.slice(i+1).some(b=>Math.hypot(a.x-b.x,a.z-b.z)<a.radius+b.radius+.34)),meshTriangles:mesh.geometry.attributes.position.count/3,markRejected:R.markRejected,curbRejected:R.curbRejected};});
 const clearance=await page.evaluate(()=>{
  const hit=window.CityRoads.corridorOccupied,s={a:[0,0],dx:1,dz:0,nx:0,nz:1,len:10,p:{width_m:6,sidewalks:{left:{width_m:0},right:{width_m:2}}}};
  return [hit(s,5,4.8),!hit(s,5,-4.8),!hit(s,5,6),hit(s,5,6,.9),hit(s,10.5,4.8),!hit(s,18,1)];
 });
 assert(clearance.every(Boolean),"Asymmetric sidewalk clearance fixture failed "+JSON.stringify(clearance));
 const ribbonChecks=await page.evaluate(()=>{
  const f=window.CityRoads.ribbonClear,s={a:[0,0],dx:1,dz:0,nx:0,nz:1};
  return [f(s,0,4,3,.18,()=>true),!f(s,0,4,3,.18,(x)=>x<3.9),!f(s,0,4,3,.18,(x,z)=>z<3.08),!f(s,0,4,3,.18,x=>Math.abs(x-1)>.01),!f(s,4,0,3,.18,()=>true),!f(s,0,4,3,0,()=>true)];
 });
 assert(ribbonChecks.every(Boolean)&&[roads.markRejected,roads.curbRejected].every(x=>Number.isInteger(x)&&x>=0),"Road ribbon sampling regression "+JSON.stringify(ribbonChecks));
 const detailChecks=await page.evaluate(()=>{
  const R=window.__g.cityRoads,P=window.__g.player.pos,H=window.CityRoads,results=[];
  for(const [x,z] of [[P.x,P.z],[P.x+290,P.z-130],[P.x-400,P.z+310]])for(const radius of [310,520]){
   const old=R.segmentsList.map(s=>[H.segmentDistance(s,x,z),s]).filter(([d,s])=>d<radius&&s.p.mode==="vehicle").sort((a,b)=>a[0]-b[0]);
   const now=R.detailCandidates(x,z,radius);
   let same=old.length===now.length&&old.every((v,i)=>v[1]===now[i][1]&&v[0]===now[i][0]);
   for(const [,s] of old){
    const chunks=(start,end)=>{const a=[];for(let t=start;t<end;t+=4){const m=(t+Math.min(s.len,t+4))/2;if(Math.hypot(s.a[0]+s.dx*m-x,s.a[1]+s.dz*m-z)<=radius)a.push(t)}return a.join(",")};
    same=same&&chunks(0,s.len)===chunks(...H.detailChunkRange(s,x,z,radius));
   }
   results.push({same,segments:old.length});
  }
  return results;
 });
 assert(detailChecks.every(q=>q.same)&&detailChecks.some(q=>q.segments>0),"Road detail spatial LOD mismatch "+JSON.stringify(detailChecks));
 console.log("city detail LOD",JSON.stringify(detailChecks));
 const streetChecks=await page.evaluate(()=>{
  const R=window.__g.cityRoads,A=window.__g.cityStreetAssets,H=window.CityRoads,P=window.__g.player.pos,checks=[];
  for(const [x,z] of [[P.x,P.z],[P.x+320,P.z-120],[P.x-400,P.z+310]])for(const radius of [275,440]){
   const old=R.segmentsList.filter(s=>["vehicle","path"].includes(s.p.mode)).map(s=>[H.segmentDistance(s,x,z),s]).filter(([d])=>d<radius+80).sort((a,b)=>a[0]-b[0]||a[1].order-b[1].order);
   const now=R.streetCandidates(x,z,radius+80);
   let same=old.length===now.length&&old.every((v,i)=>v[1]===now[i][1]&&v[0]===now[i][0]);
   for(const [,s] of old)for(const gap of [32,48]){
    const project=(x-s.a[0])*s.dx+(z-s.a[1])*s.dz;
    const samples=(start,end)=>{const q=[];for(let t=start;t<end;t+=gap)if(t>=3&&s.len-t>=3&&Math.abs(t-project)<=radius)q.push(t);return q;};
    const a=samples(gap/2-s.along%gap,s.len),b=samples(...A.sampleRange(s,x,z,radius,gap));
    same=same&&a.length===b.length&&a.every((t,i)=>Math.abs(t-b[i])<1e-8);
   }
   checks.push({same,segments:now.length});
  }
  const range=A.sampleRange({a:[0,0],dx:1,dz:0,len:2000,along:0},50,0,275,48);
  return {checks,longEnd:range[1],longStart:range[0]};
 });
 assert(streetChecks.checks.every(c=>c.same)&&streetChecks.checks.some(c=>c.segments>0)&&streetChecks.longEnd<500&&streetChecks.longStart===24,"Street asset locality regression "+JSON.stringify(streetChecks));
 console.log("city street asset locality",JSON.stringify(streetChecks));
 const laneTests=await page.evaluate(()=>{const l=window.CityRoads.laneLayout;const p={width_m:19.5,visual_lanes:6,direction:"twoway",forward_lanes:2,backward_lanes:3,shared_lanes:1};return {six:l(p),one:l({...p,width_m:9,visual_lanes:3,direction:"oneway"}),two:l({...p,width_m:6,visual_lanes:2,forward_lanes:1,backward_lanes:1,shared_lanes:0})};});
 assert.equal(laneTests.six.length,5);assert.deepEqual(laneTests.six.filter(x=>x.solid).map(x=>x.index),[3,4]);assert(laneTests.one.length===2&&laneTests.one.every(x=>x.color==="white"));assert(laneTests.two.length===1&&laneTests.two[0].color==="yellow");
 assert(roads.records===before.roadCount&&roads.painted===roads.expected&&roads.painted>0&&roads.triangles===roads.meshTriangles&&roads.triangles>0&&roads.crossings<=roads.sourceCrossings,"Road render profile mismatch "+JSON.stringify(roads));
 assert(roads.loaded===6&&roads.instances>0&&roads.bad===0&&!roads.overlaps,"CC0 asset placement failed "+JSON.stringify(roads));console.log("city road render",JSON.stringify(roads));
 assert(before.roadCount>=before.roadEvidence&&before.roadEvidence>0,"Exact road evidence missing from runtime");
 assert(before.b>0&&before.h>100&&!before.blocked&&before.sky&&before.clock&&before.nature&&before.lamps,JSON.stringify(before));
 // Hold input until simulated movement is observed, not for a fixed wall-clock
 // delay: SwiftShader can spend more than a second on a single frame.
 const moved=()=>page.waitForFunction(p=>{const v=window.__g.player.pos;return Math.hypot(v.x-p[0],v.z-p[2])>.25;},before.p,{timeout:45000});
 if(name==="desktop"){
   await page.keyboard.down("w");try{await moved();}finally{await page.keyboard.up("w");}
 }else{
   const stick=page.locator("#stick");assert(await stick.isVisible());
   const b=await stick.boundingBox(),x=Math.round(b.x+b.width/2),y=Math.round(b.y+b.height*.17);
   await page.evaluate(()=>{window.__cityTouchQA=[];for(const event of ["pointerdown","pointerup","pointercancel","lostpointercapture"])document.getElementById("stick").addEventListener(event,e=>window.__cityTouchQA.push({event,pointerType:e.pointerType,knob:e.currentTarget.firstElementChild.style.transform}));});
   assert(await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.closest("#stick")?.id==="stick",{x,y}),"Joystick is obscured");
   // Real Chromium touch input rather than a desktop mouse on a mobile viewport.
   const cdp=await page.context().newCDPSession(page);
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y,id:1}]});
   try{await page.waitForFunction(()=>document.getElementById("stick").firstElementChild.style.transform!=="",{},{timeout:15000});await moved();}
   finally{await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await cdp.detach();}
   await page.waitForFunction(()=>document.getElementById("stick").firstElementChild.style.transform==="",{},{timeout:15000});
   const events=await page.evaluate(()=>window.__cityTouchQA);assert(events.some(e=>e.event==="pointerdown"&&e.pointerType==="touch"),JSON.stringify(events));console.log("mobile touch events",JSON.stringify(events));
 }
 const after=await page.evaluate(()=>window.__g.player.pos.toArray());assert(Math.hypot(after[0]-before.p[0],after[2]-before.p[2])>.15,"Player did not move");
 // Allow queued release to be applied, then check that three rendered frames do not drift.
 const stationary=await page.evaluate(async()=>{for(let i=0;i<2;i++)await new Promise(requestAnimationFrame);const a=window.__g.player.pos.clone();for(let i=0;i<3;i++)await new Promise(requestAnimationFrame);const b=window.__g.player.pos;return Math.hypot(a.x-b.x,a.z-b.z);});
 assert(stationary<.05,"Movement persisted after input release: "+stationary);

 // Observe live player frames, not poses manufactured by the numerical mesh fixture.
 // The sampler does not modify the rig or movement; it records the real runtime state.
 await page.evaluate(()=>{
  const k=window.__g, p=k.player;
  window.__cityMotionQA={mode:"run",run:[],jump:[],landed:false};
  k.onFrame(()=>{
   const q=window.__cityMotionQA,r=p.mesh.userData;
   const frame=()=>({pos:p.pos.toArray(),height:p.pos.y-k.walkHeightAt(p.pos.x,p.pos.z),
    phase:p.gaitPhase,amount:p.gaitAmount,speed:p.speed,run:p.run,air:p.jumping,
    leg:[r.legL.rotation.x,r.legR.rotation.x],knee:r.knees.map(b=>b.rotation.x),
    visible:p.mesh.visible&&r.trousers.visible});
   if(q.mode==="run"&&p.run&&p.speed>.1&&q.run.length<120)q.run.push(frame());
   if(q.mode==="jump"){
    if(p.jumping&&q.jump.length<240)q.jump.push(frame());
    else if(q.jump.length&&!p.jumping&&!q.landed){q.landing=frame();q.landed=true;}
   }
  });
  // Only change the camera distance for closer diagnostic captures.
  p.cam.dist=4;
 });
 const running=()=>page.waitForFunction(()=>{const a=window.__cityMotionQA.run;
  return a.length>=3&&Math.abs(a.at(-1).phase-a[0].phase)>.25;
 },{},{timeout:45000});
 if(name==="desktop"){
  await page.keyboard.down("Shift");await page.keyboard.down("s");
  try{await running();await page.screenshot({path:path.join(out,name+"-run.png")});}
  finally{await page.keyboard.up("s");await page.keyboard.up("Shift");}
 }else{
  const b=await page.locator("#stick").boundingBox();assert(b,"Run joystick missing");
  const x=b.x+b.width/2,y=b.y+b.height*.99;
  assert(await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.closest("#stick")?.id==="stick",{x,y}),"Run joystick is obscured");
  const cdp=await page.context().newCDPSession(page);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y,id:2}]});
  try{await running();await page.screenshot({path:path.join(out,name+"-run.png")});}
  finally{await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await cdp.detach();}
  await page.waitForFunction(()=>document.getElementById("stick").firstElementChild.style.transform==="",{},{timeout:15000});
 }
 await page.waitForFunction(()=>!window.__g.player.run&&window.__g.player.speed<.1,{},{timeout:45000});
 await page.evaluate(()=>{window.__cityMotionQA.mode="jump";});
 if(name==="desktop")await page.keyboard.press("Space");else await page.locator("#b-jump").tap();
 await page.waitForFunction(()=>window.__cityMotionQA.landed,{},{timeout:45000});
 const motion=await page.evaluate(()=>{const q=window.__cityMotionQA;q.mode="done";return q;});
 fs.writeFileSync(path.join(out,name+"-motion.json"),JSON.stringify(motion,null,2));
 const finite=f=>[...f.pos,f.height,f.phase,f.amount,f.speed,...f.leg,...f.knee].every(Number.isFinite)&&f.visible;
 assert(motion.run.length>=3&&motion.run.every(f=>finite(f)&&f.run&&!f.air),"Live run samples invalid");
 assert(motion.run.some(f=>Math.abs(f.leg[0]-motion.run[0].leg[0])>.03||Math.abs(f.leg[1]-motion.run[0].leg[1])>.03),"Running leg pose did not change");
 const peak=Math.max(...motion.jump.map(f=>f.height));
 assert(motion.jump.length>=3&&motion.jump.every(f=>finite(f)&&f.air)&&peak>.5&&peak<1.5,"Live jump pose/height invalid: "+peak);
 assert(finite(motion.landing)&&!motion.landing.air&&Math.abs(motion.landing.height)<.05,"Player did not land on terrain");
 console.log(name+" live motion",JSON.stringify({runFrames:motion.run.length,airFrames:motion.jump.length,peak,landing:motion.landing.height}));
 await page.screenshot({path:path.join(out,name+"-landed.png")});
 const roadInfo=await page.evaluate(async()=>{const r=await fetch("provenance/road-evidence.json");if(!r.ok)throw Error("road evidence missing");return r.json()});assert.equal(roadInfo.roads,before.roadCount);assert.equal(roadInfo.matches["exact-geometry"],before.roadEvidence);
 // Verify the real shared menu API, including reinitialization and click delivery.
 const menuProbe=await page.evaluate(()=>{const k=window.__g;window.__menuProbeClicks=0;
  const b=k.addButton("b-qa-menu-probe","QA","Menu regression",()=>window.__menuProbeClicks++);
  const same=k.addButton("b-qa-menu-probe","QA","Menu regression",()=>window.__menuProbeClicks+=2);
  return {same:b===same,count:document.querySelectorAll("#b-qa-menu-probe").length,label:b.getAttribute("aria-label")};
 });
 assert(menuProbe.same&&menuProbe.count===1&&menuProbe.label==="Menu regression",JSON.stringify(menuProbe));
 await page.locator("#b-qa-menu-probe").click();assert.equal(await page.evaluate(()=>window.__menuProbeClicks),2);
 await page.locator("#b-qa-menu-probe").evaluate(b=>b.remove());
 await page.locator("#b-places").click();assert(await page.locator("#place-list button").count()>0);
 const unlocated=page.locator("#place-list button:disabled");assert(await unlocated.count()>=1,"Unverified location must remain disabled");
 await page.locator("#place-search").fill(name==="mobile"?"Manggol":"망골");assert(await page.locator("#place-list button:not(:disabled)").count()>0);await page.locator("#place-list button:not(:disabled)").first().click();
 await page.waitForFunction(()=>document.getElementById("hint").textContent.includes("Straight-line")||document.getElementById("hint").textContent.includes("직선거리"));await page.locator("#b-clear").click();assert(await page.locator("#b-clear").isHidden());
 const shopInfo=await page.evaluate(async()=>{const k=window.__g,report=await (await fetch("shops.json")).json();return {records:k.cityShopRecords.length,report:report.report,fronts:k.cityStorefronts,first:k.cityShopRecords[0]?.name?.ko};});
 assert(shopInfo.records>0&&shopInfo.records===shopInfo.report.total,"Shop record mismatch");assert(shopInfo.fronts&&shopInfo.fronts.status==="illustrative","Storefront kit missing");
 await page.locator("#b-shops").click();assert(await page.locator("#place-list button").count()>0);await page.locator("#place-search").fill(shopInfo.first);assert(await page.locator("#place-list button").count()>0);await page.locator("#place-list button").first().click();await page.locator("#b-clear").click();
 console.log("city shops",JSON.stringify(shopInfo));
 await page.screenshot({path:path.join(out,name+".png")});assert.equal(errors.length,0,errors.join("\n"));console.log(name,JSON.stringify(before),JSON.stringify(after));}catch(e){fs.writeFileSync(path.join(out,name+"-failure.json"),JSON.stringify({error:String(e),errors,touch:await page.evaluate(()=>window.__cityTouchQA||[]).catch(()=>[]),body:await page.locator("body").innerText().catch(()=>"")},null,2));await page.screenshot({path:path.join(out,name+"-failure.png"),timeout:10000}).catch(()=>{});throw e;}finally{await page.close();}
}
}finally{if(browser)await browser.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
