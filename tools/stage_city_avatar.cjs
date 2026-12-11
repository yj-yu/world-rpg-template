// Staging-only authored-avatar adapter. No upstream, public release, or world map is edited.
"use strict";
const fs=require("node:fs"),path=require("node:path"),http=require("node:http"),assert=require("node:assert/strict");
const {execFileSync}=require("node:child_process");
const PIN="2212bb4a9bc111af9fc3d285b51d955e1899d0fa";
const BLOBS={"campus-avatar.js":"5f71132292ec7d1d223cd111bddd60dab0b22104","campus-avatarbake.js":"c87d9faf5be22614ae2f4004540a848220af33df","avatar-assets/manifest.json":"f7360e88d3fceea9b434fa1503b2d08afbae8229","avatar-assets/LICENSE-Quaternius.txt":"f932b8b66011327cc8e69a8bfa744c43749abef5","avatar-assets/LICENSE-THREE.txt":"d07e209686512b9ac93d7df5481a4a6f622093e7"};
const LOADER="6070ecb5ed063093a599ddbaa9397dba2ff3afa6";
const git=(dir,...args)=>execFileSync("git",["-C",dir,...args],{encoding:"utf8"}).trim();
function checkGlb(buf,name){
 assert(buf.length>=12&&buf.toString("ascii",0,4)==="glTF"&&buf.readUInt32LE(4)===2&&buf.readUInt32LE(8)===buf.length,"Invalid GLB: "+name);
}
function replaceOnce(s,old,value){
 assert.equal(s.split(old).length,2,"Unexpected source marker: "+old);return s.replace(old,value);
}

// Keep the donor immutable; this small city-only adapter pins the preview above scrollable controls.
function cityWardrobeLayout(source){
 const patches=[
  [
    "  document.head.append(css);",
    "  css.textContent+=`\n#avatar-wardrobe .aw-city-header,#avatar-wardrobe .aw-city-controls{display:contents}\n@media (max-width:640px),(max-height:520px){\n #avatar-wardrobe[open]{display:flex;flex-direction:column;height:min(700px,90dvh);max-height:90dvh;overflow:hidden;gap:4px}\n #avatar-wardrobe .aw-city-header{display:block;flex:0 0 auto;min-width:0}\n #avatar-wardrobe #avatar-preview{height:clamp(84px,20dvh,170px)}\n #avatar-wardrobe .aw-city-controls{display:block;flex:1 1 0;min-height:0;min-width:0;overflow:auto;overscroll-behavior:contain;scrollbar-gutter:stable}\n #avatar-wardrobe .aw-bar{position:static;flex:0 0 auto;margin:0;padding:4px 0 0}\n}\n@media (max-height:520px){\n #avatar-wardrobe .aw-city-header>p:not(.aw-hint){display:none}\n #avatar-wardrobe .aw-city-header .aw-hint{display:none}\n #avatar-wardrobe[open]{padding:8px}\n}\n`;\n  document.head.append(css);"
  ],
  [
    "   dialog.replaceChildren();",
    "   const controlScroll=dialog.querySelector(\".aw-city-controls\")?.scrollTop||0;\n   dialog.replaceChildren();"
  ],
  [
    "   if(stepFocus){const next=",
    "   // Keep the 3D canvas and actions outside the independently scrolling options.\n   const hint=dialog.querySelector(\".aw-hint\"),header=el(\"div\",null,null),controls=el(\"div\",null,null);\n   header.className=\"aw-city-header\";controls.className=\"aw-city-controls\";\n   const children=[...dialog.children],end=children.indexOf(hint);\n   for(const child of children.slice(0,end+1))header.append(child);\n   for(const child of children.slice(end+1))if(child!==bar)controls.append(child);\n   dialog.prepend(header,controls);controls.scrollTop=controlScroll;\n   if(stepFocus){const next="
  ]
];
 for(const [before,after] of patches)source=replaceOnce(source,before,after);
 return source;
}
function stage(source,donor,out){
 assert.equal(git(donor,"rev-parse","HEAD"),PIN,"Wrong avatar donor");
 assert(!fs.existsSync(out),"Use a fresh avatar preview directory");
 for(const [file,sha] of Object.entries(BLOBS))assert.equal(git(donor,"hash-object",file),sha,file);
 assert.equal(git(source,"hash-object",path.join(source,"gltf-loader.js")),LOADER,"City loader differs");
 const assets=path.join(donor,"avatar-assets"),m=JSON.parse(fs.readFileSync(path.join(assets,"manifest.json"),"utf8"));
 assert.equal(m.license,"CC0-1.0");
 const files=[...Object.values(m.bodies).map(b=>b.anims),...m.parts.map(p=>p.file)];
 assert.equal(new Set(files).size,86);
 for(const f of files){
  assert(/^(parts\/)?[a-z0-9-]+\.glb$/.test(f),"Unexpected asset path: "+f);
  const p=path.join(assets,f);assert(fs.lstatSync(p).isFile(),"Not a regular GLB: "+f);checkGlb(fs.readFileSync(p),f);
  assert.equal(git(donor,"hash-object",p),git(donor,"rev-parse",PIN+":avatar-assets/"+f),"Asset differs: "+f);
 }
 fs.cpSync(source,out,{recursive:true,errorOnExist:true,force:false});
 fs.cpSync(assets,path.join(out,"avatar-assets"),{recursive:true,errorOnExist:true,force:false});
 const a=fs.readFileSync(path.join(donor,"campus-avatar.js"),"utf8");
 // Only the city-specific multiplayer promise is removed; use the existing wardrobe and GLB system.
 const module=replaceOnce(a,"헤어, 옷, 신발과 색을 골라 보세요. 고른 모습은 이 기기에 저장되고 멀티 친구들에게도 보입니다.","헤어, 옷, 신발과 색을 골라 보세요. 고른 모습은 이 기기에 저장됩니다.");
 fs.writeFileSync(path.join(out,"campus-avatar.js"),cityWardrobeLayout(replaceOnce(module,"Pick hair, clothes, shoes and colors. Your look is saved on this device and shown to friends in multiplayer.","Pick hair, clothes, shoes and colors. Your look is saved on this device.")));
 fs.copyFileSync(path.join(donor,"campus-avatarbake.js"),path.join(out,"campus-avatarbake.js"));
 const school=path.join(out,"school.js");
 fs.appendFileSync(school,'\nwindow.SCHOOL.avatar={key:window.SCHOOL.id+".avatar.preview.v1",varsity:false};\n');
 const index=path.join(out,"index.html"),marker='<script src="city-main.js"></script>';
 fs.writeFileSync(index,replaceOnce(fs.readFileSync(index,"utf8"),marker,'<script src="campus-avatar.js"></script><script src="campus-avatarbake.js"></script>'+marker));
 fs.writeFileSync(path.join(out,"provenance","avatar-preview.json"),JSON.stringify({status:"unverified-preview",donor:"yj-yu/mmu-rpg",revision:PIN,blobs:BLOBS,loader:LOADER,glbCount:files.length,saveKey:"<world-id>.avatar.preview.v1",multiplayer:false},null,2)+"\n");
 return files.length;
}
// Exercise the actual authored rig after restoring a customized profile.
async function authoredMotion(page,name,diagnostics){
 await page.evaluate(()=>{
  const k=window.__g,p=k.player; p.cam.dist=4;
  const q=window.__authoredMotion={mode:"idle",walk:[],run:[],air:[],landing:null};
  k.onFrame(()=>{
   if(q.mode==="done"||q.mode==="idle")return;
   const a=k.avatar,m=a.model,host=p.mesh;
   const bones=["UpperLegL","UpperLegR","LowerLegL","LowerLegR"].map(n=>m?.getObjectByName(n));
   let attached=false;for(let o=m;o;o=o.parent)if(o===host)attached=true;
   const f={pos:p.pos.toArray(),height:p.pos.y-k.walkHeightAt(p.pos.x,p.pos.z),speed:p.speed,air:p.jumping,run:p.run,clip:a.clip,
    visible:!!(m?.visible&&host.visible&&attached&&!host.userData.figure.visible&&a.status==="ready"),
    legs:bones.flatMap(b=>b?b.quaternion.toArray():[])};
   if(q.mode==="walk"&&!f.air&&!f.run&&f.speed>.15&&f.clip==="Walk"&&q.walk.length<120)q.walk.push(f);
   if(q.mode==="run"&&!f.air&&f.run&&f.speed>.15&&f.clip==="Run"&&q.run.length<120)q.run.push(f);
   if(q.mode==="jump"){
    if(f.air&&q.air.length<240)q.air.push(f);
    else if(q.air.length&&!f.air&&!q.landing)q.landing=f;
   }
  });
 });
 const mode=m=>page.evaluate(m=>{window.__authoredMotion.mode=m;},m);
 const waitGait=m=>page.waitForFunction(m=>{
  const a=window.__authoredMotion[m];if(a.length<4||a[0].legs.length!==16)return false;
  return a.some(f=>f.legs.some((v,i)=>Math.abs(v-a[0].legs[i])>.025));
 },m,{timeout:45000});
 const waitStop=()=>page.waitForFunction(()=>!__g.player.jumping&&__g.player.speed<.1,{},{timeout:45000});
 const touchMove=async (fraction,action)=>{
  const b=await page.locator("#stick").boundingBox();assert(b,"Missing joystick");
  const x=b.x+b.width/2,y=b.y+b.height*(.5+fraction/2);
  assert(await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.closest("#stick")?.id==="stick",{x,y}),"Joystick obscured");
  const cdp=await page.context().newCDPSession(page);
  try{
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y,id:2}]});
   await action();
  }finally{await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await cdp.detach();}
 };
 await mode("walk");
 if(name==="desktop"){
  await page.keyboard.down("s");try{await waitGait("walk");}finally{await page.keyboard.up("s");}
 }else await touchMove(.65,()=>waitGait("walk"));
 await waitStop();await mode("run");
 if(name==="desktop"){
  await page.keyboard.down("Shift");await page.keyboard.down("s");
  try{
   await waitGait("run");await mode("jump");await page.keyboard.press("Space");
   await page.waitForFunction(()=>!!window.__authoredMotion.landing,{},{timeout:45000});
  }finally{await page.keyboard.up("s");await page.keyboard.up("Shift");}
 }else{
  await touchMove(.98,()=>waitGait("run"));await waitStop();
  await mode("jump");await page.locator("#b-jump").tap();
  await page.waitForFunction(()=>!!window.__authoredMotion.landing,{},{timeout:45000});
 }
 const q=await page.evaluate(()=>{const q=window.__authoredMotion;q.mode="done";return q;});
 fs.writeFileSync(path.join(diagnostics,name+"-authored-motion.json"),JSON.stringify(q,null,2));
 const finite=f=>f&&f.visible&&f.legs.length===16&&[...f.pos,f.height,f.speed,...f.legs].every(Number.isFinite);
 for(const m of ["walk","run"])assert(q[m].length>=4&&q[m].every(finite),"Invalid GLB "+m+" frames");
 const peak=Math.max(...q.air.map(f=>f.height));
 assert(q.air.length>=3&&q.air.every(finite)&&peak>.5&&peak<1.5,"Invalid GLB air frames: "+peak);
 assert(finite(q.landing)&&!q.landing.air&&Math.abs(q.landing.height)<.05,"GLB landing invalid");
 const displacement=Math.hypot(q.landing.pos[0]-q.air[0].pos[0],q.landing.pos[2]-q.air[0].pos[2]);
 if(name==="desktop")assert(displacement>.15,"Moving jump did not move horizontally");
 // Report the existing donor's airborne clip (currently Run), not a dedicated jump animation.
 console.log(name+" authored motion",JSON.stringify({walk:q.walk.length,run:q.run.length,air:q.air.length,peak,displacement,airClips:[...new Set(q.air.map(f=>f.clip))]}));
 await waitStop();
 await page.screenshot({path:path.join(diagnostics,name+"-authored-landed.png")});
}
// Reuse the verified MMU manual retry/alternate outfit gate with the isolated city save key.
async function checkInitialAssetRecovery({browser,base,out,key}){
 for(const mobile of [false,true]){
  const name=mobile?"mobile":"desktop",page=await browser.newPage(mobile?{viewport:{width:390,height:844},hasTouch:true,isMobile:true}:{viewport:{width:1280,height:800}});
  const saved={body:"m",head:"m-casualhoodie-head",top:"m-casualhoodie-top",legs:"m-casualhoodie-legs",feet:"m-casualhoodie-feet",colors:{hair:"#123456",top:"#2f7d5b"}};
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  let blockManifest=!mobile,blockHead=true,manifests=0,failedHeads=0;
  const site=new URL(base);
  await page.route(u=>u.origin===site.origin&&u.pathname.startsWith("/avatar-assets/"),async route=>{
   const path=new URL(route.request().url()).pathname;
   if(path.endsWith("/manifest.json")){manifests++;if(blockManifest)return route.fulfill({status:503,body:"QA manifest unavailable"});}
   if(path.endsWith("/m-casualhoodie-head.glb")&&blockHead){failedHeads++;return route.fulfill({status:503,body:"QA GLB unavailable"});}
   await route.continue();
  });
  const failed=()=>page.waitForFunction(()=>window.__g?.avatar?.status==="failed"&&!document.getElementById("hud").hidden,null,{timeout:150000});
  const ready=()=>page.waitForFunction(()=>window.__g?.avatar?.status==="ready",null,{timeout:150000});
  const fallback=async()=>assert(await page.evaluate(()=>!__g.avatar.model&&__g.player.mesh.userData.figure.visible),"classic fallback should remain visible");
  const retry=async()=>{
   const prev=manifests;
   assert(await page.evaluate(()=>{const a=__g.avatar;a.open();const p=a.pending;a.open();return a.status==="loading"&&a.pending===p&&!document.getElementById("avatar-wardrobe").open;}),"manual retry must not duplicate pending work");
   await page.waitForFunction(()=>__g.avatar.status!=="loading",null,{timeout:150000});
   assert.equal(manifests,prev+1,"one manifest per manual retry");
  };
  try{
   await page.addInitScript(({key,saved})=>localStorage.setItem(key,JSON.stringify(saved)),{key,saved});
   await page.goto(base,{waitUntil:"commit"});
   await failed();await fallback();
   await page.evaluate(()=>{__g.closeCard?.();for(const d of document.querySelectorAll("dialog[open]"))d.close();document.activeElement?.blur();});
   assert.equal(manifests,1);
   await page.screenshot({path:out+"/avatar-"+name+"-fallback.png",timeout:90000});
   if(!mobile){
    blockManifest=false;await retry();await failed();await fallback();
    assert(failedHeads>0,"actual GLB failure was injected");
    blockHead=false;await retry();await ready();
    const p=await page.evaluate(()=>__g.avatar.profile);
    assert.equal(p.head,saved.head);assert.equal(p.colors.top,saved.colors.top);
   }else{
    assert(failedHeads>0,"actual saved GLB failed");
    await retry();await failed();await fallback();
    const prev=manifests;
    await page.evaluate(()=>__g.avatar.open());
    const wardrobe=page.locator("#avatar-wardrobe");await wardrobe.waitFor({state:"visible"});
    assert.equal(manifests,prev,"permanent failure must allow alternate outfit without another manifest retry");
    await wardrobe.getByRole("button",{name:"캐주얼 A",exact:true}).click();await ready();
    await wardrobe.getByRole("button",{name:"이 모습으로",exact:true}).click();
    await page.waitForFunction(()=>!document.getElementById("avatar-wardrobe").open,null,{timeout:90000});
    assert.equal(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).head,key),"m-casual2-head");
   }
   assert(await page.evaluate(()=>__g.avatar.skinCount>=4&&__g.avatar.model?.parent?.parent===__g.player.mesh&&!__g.player.mesh.userData.figure.visible),"recovered skeleton must attach and hide classic figure");
   if(!mobile)assert.deepEqual(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),saved,"retry must not rewrite saved appearance");
   assert.deepEqual(errors,[]);
   console.log(name,"initial avatar recovery assertions passed; capture pending",JSON.stringify({manifests,failedHeads}));
   await page.screenshot({path:out+"/avatar-"+name+"-recovered.png",timeout:90000});
   console.log(name,"initial avatar recovery PASS",JSON.stringify({manifests,failedHeads}));
  }catch(e){await page.screenshot({path:out+"/avatar-"+name+"-recovery-failure.png"}).catch(()=>{});throw e;}finally{await page.close();}
 }
}
async function smoke(root,diagnostics){
 const {chromium}=require("playwright");
 fs.mkdirSync(diagnostics,{recursive:true});
 const types={".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json",".glb":"model/gltf-binary"};
 const server=http.createServer((req,res)=>{
  const p=path.resolve(root,"."+new URL(req.url,"http://localhost").pathname);
  if(!p.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  fs.readFile(p,(e,b)=>{if(e){res.writeHead(404).end();return;}res.setHeader("Content-Type",types[path.extname(p)]||"application/octet-stream");res.end(b);});
 });
 let browser;
 try{
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  browser=await chromium.launch({headless:true,args:["--enable-webgl","--use-angle=swiftshader","--enable-unsafe-swiftshader","--no-sandbox"]});
  const url="http://127.0.0.1:"+server.address().port+"/index.html?gfx=low&weather=off&lang=ko";
  const schoolLine=fs.readFileSync(path.join(root,"school.js"),"utf8").split("\n")[0];
  assert(schoolLine.startsWith("window.SCHOOL=")&&schoolLine.trimEnd().endsWith(";"),"Unexpected generated city SCHOOL format");
  const city=JSON.parse(schoolLine.slice("window.SCHOOL=".length).trimEnd().slice(0,-1));
  assert(typeof city.id==="string"&&/^[a-z0-9-]+$/.test(city.id),"Invalid city id");
  await checkInitialAssetRecovery({browser,base:url,out:diagnostics,key:city.id+".avatar.preview.v1"});
  for(const [name,opts,broken] of [
   ["desktop",{viewport:{width:1280,height:800}},false],
   ["mobile",{viewport:{width:390,height:844},isMobile:true,hasTouch:true},false],
   ["bad-model",{viewport:{width:1280,height:800}},true]
  ]){
   const page=await browser.newPage(opts),errors=[],warnings=[];
   try{
    page.on("pageerror",e=>errors.push(e.message));
    page.on("console",m=>{if(m.type()==="error")errors.push(m.text());if(m.type()==="warning")warnings.push(m.text());});
    if(broken)await page.route("**/avatar-assets/parts/*.glb",r=>r.fulfill({status:200,contentType:"model/gltf-binary",body:"invalid glb"}));
    await page.goto(url,{waitUntil:"commit"});
    await page.waitForFunction(()=>["ready","failed"].includes(window.__g?.avatar?.status),null,{timeout:90000});
    const inspect=()=>page.evaluate(()=>{
     const k=window.__g,a=k.avatar,host=k.player.mesh,model=a.model;
     let attached=false;for(let p=model;p;p=p.parent)if(p===host)attached=true;
     return {status:a.status,error:a.error,skinCount:a.skinCount,attached,classic:host.userData.figure.visible,host:host.visible,profile:a.profile,calls:k.renderer.info.render.calls,triangles:k.renderer.info.render.triangles};
    });
    const initial=await inspect();
    if(broken){
     assert.equal(initial.status,"failed");assert(initial.classic&&initial.host&&!initial.attached,"Missing GLB must preserve fallback");
    }else{
     const valid=x=>x.status==="ready"&&x.skinCount>0&&x.attached&&!x.classic&&x.host;
     assert(valid(initial),JSON.stringify(initial));
     await page.locator("#dk-avatar").click();
     const wardrobe=page.locator("#avatar-wardrobe");
     await wardrobe.waitFor({state:"visible"});
     const checkMobileLayout=async()=>{
      if(name!=="mobile")return null;
      const m=await page.evaluate(()=>{
       const d=document.querySelector("#avatar-wardrobe"),c=d.querySelector("#avatar-preview"),o=d.querySelector(".aw-city-controls"),b=d.querySelector(".aw-bar");
       const cr=c.getBoundingClientRect(),or=o.getBoundingClientRect(),br=b.getBoundingClientRect(),dr=d.getBoundingClientRect();
       const hit=document.elementFromPoint(cr.x+cr.width/2,cr.y+cr.height/2);
       return {canvasHeight:cr.height,canvasWidth:cr.width,visible:hit===c,within:cr.top>=dr.top&&cr.bottom<=dr.bottom&&cr.top>=0&&cr.bottom<=innerHeight,optionsHeight:or.height,scrollable:o.scrollHeight>o.clientHeight,nonoverlap:cr.bottom<=or.top+1&&or.bottom<=br.top+1,footerVisible:br.bottom<=innerHeight&&br.bottom<=dr.bottom,scrollTop:o.scrollTop};
      });
      assert(m.visible&&m.within&&m.canvasHeight>=80&&m.canvasWidth>0&&m.optionsHeight>50&&m.scrollable&&m.nonoverlap&&m.footerVisible,JSON.stringify(m));return m;
     };
     const initialLayout=await checkMobileLayout();
     await wardrobe.getByRole("button",{name:"여성",exact:true}).click();
     await page.waitForFunction(()=>__g.avatar.status==="ready"&&__g.avatar.profile.body==="f",null,{timeout:90000});
     const before=await page.evaluate(()=>__g.avatar.profile);
     await wardrobe.getByRole("button",{name:"얼굴 다음",exact:true}).click();
     await page.waitForFunction(v=>__g.avatar.status==="ready"&&__g.avatar.profile.head!==v,before.head,{timeout:90000});
     await wardrobe.getByRole("button",{name:"상의 다음",exact:true}).click();
     await page.waitForFunction(v=>__g.avatar.status==="ready"&&__g.avatar.profile.top!==v,before.top,{timeout:90000});
     // The first female face after casual is formal, which has no separate hair mesh.
     // Advance to a compatible face rather than silently skipping hairstyle coverage.
     const hair=wardrobe.getByRole("button",{name:"헤어 스타일 다음",exact:true});
     for(let attempt=0;attempt<21&&!(await hair.count());attempt++){
      const previous=await page.evaluate(()=>__g.avatar.profile.head);
      await wardrobe.getByRole("button",{name:"얼굴 다음",exact:true}).click();
      await page.waitForFunction(v=>__g.avatar.status==="ready"&&__g.avatar.profile.head!==v,previous,{timeout:90000});
     }
     assert.equal(await hair.count(),1,"No compatible hairstyle control");
     const previousHair=await page.evaluate(()=>__g.avatar.profile.hair);
     await hair.click();
     await page.waitForFunction(v=>{
      const a=__g.avatar;if(a.status!=="ready"||!a.profile.hair||a.profile.hair===v)return false;
      let pieces=0;a.model?.traverse(o=>{if(o.name==="avatar-hair"&&o.isMesh&&o.visible)pieces++;});
      return pieces>0;
     },previousHair,{timeout:90000});
     const hairAvailable=true;
     const hairLayout=await checkMobileLayout();
     await wardrobe.getByRole("button",{name:"#2f7d5b"}).first().click();
     await page.waitForFunction(()=>__g.avatar.status==="ready"&&__g.avatar.profile.colors.top==="#2f7d5b",null,{timeout:90000});
     const finalLayout=await checkMobileLayout();
     if(name==="mobile"){
      // Color controls are deep in the scrolling options; the preview must remain visible.
      assert(finalLayout.scrollTop>0,"Wardrobe options unexpectedly reset to the top");
      fs.writeFileSync(path.join(diagnostics,name+"-layout.json"),JSON.stringify({initialLayout,hairLayout,finalLayout},null,2));
     }
     await page.screenshot({path:path.join(diagnostics,name+"-wardrobe.png")});
     await wardrobe.getByRole("button",{name:"이 모습으로",exact:true}).click();
     await page.waitForFunction(()=>!document.getElementById("avatar-wardrobe").open,null,{timeout:90000});
     const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem(SCHOOL.avatar.key)));
     assert(saved&&saved.head!==before.head&&saved.top!==before.top&&saved.colors.top==="#2f7d5b");
     assert(saved.hair&&saved.hair!==previousHair&&saved.hair!==saved.head);
     assert(valid(await inspect()));
     await page.reload({waitUntil:"commit"});
     await page.waitForFunction(()=>window.__g?.avatar?.status==="ready",null,{timeout:90000});
     const reloaded=await inspect();assert(valid(reloaded));assert.deepEqual(reloaded.profile,saved);
     assert(await page.evaluate(()=>{let pieces=0;__g.avatar.model.traverse(o=>{if(o.name==="avatar-hair"&&o.isMesh&&o.visible)pieces++;});return pieces>0;}),"Reloaded hairstyle mesh missing");
     fs.writeFileSync(path.join(diagnostics,name+"-wardrobe.json"),JSON.stringify({initial,saved,reloaded,hairAvailable},null,2));
     await authoredMotion(page,name,diagnostics);
    }
    await page.screenshot({path:path.join(diagnostics,name+"-avatar.png")});
    // The intentionally invalid GLB is expected to produce a caught loader warning, not a page exception.
    assert.deepEqual(errors,[]);
    fs.writeFileSync(path.join(diagnostics,name+"-result.json"),JSON.stringify({initial,final:await inspect(),warnings},null,2));
    console.log(name,"authored-avatar staging",JSON.stringify({initial,final:await inspect()}));
   }catch(e){
    fs.writeFileSync(path.join(diagnostics,name+"-failure.json"),JSON.stringify({error:String(e),errors,warnings},null,2));
    await page.screenshot({path:path.join(diagnostics,name+"-failure.png"),timeout:10000}).catch(()=>{});throw e;
   }finally{await page.close();}
  }
 }finally{if(browser)await browser.close();server.close();}
}
if(require.main===module){
 const [source,donor,out,diagnostics]=process.argv.slice(2).map(p=>path.resolve(p));
 stage(source,donor,out);smoke(out,diagnostics).catch(e=>{console.error(e);process.exitCode=1;});
}
module.exports={stage,checkGlb,replaceOnce,cityWardrobeLayout};
