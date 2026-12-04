const {chromium}=require("playwright"),http=require("node:http"),fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root=path.resolve(process.argv[2]),out=process.argv[3]||"/tmp/city-qa";fs.mkdirSync(out,{recursive:true});
const types={".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json"};
const server=http.createServer((req,res)=>{const p=path.resolve(root,"."+new URL(req.url,"http://localhost").pathname);if(!p.startsWith(root+path.sep)){res.writeHead(403).end();return;}fs.readFile(p,(e,b)=>{if(e){res.writeHead(404).end();return;}res.setHeader("Content-Type",types[path.extname(p)]||"application/octet-stream");res.end(b);});});
(async()=>{let browser;try{await new Promise(r=>server.listen(0,"127.0.0.1",r));browser=await chromium.launch({headless:true,args:["--enable-webgl","--use-angle=swiftshader","--enable-unsafe-swiftshader","--no-sandbox"]});
for(const [name,opts] of [["desktop",{viewport:{width:1280,height:800}}],["mobile",{viewport:{width:390,height:844},isMobile:true,hasTouch:true}]]){
 const page=await browser.newPage(opts),errors=[];try{page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
 await page.goto("http://127.0.0.1:"+server.address().port+"/index.html?gfx=low&weather=off"+(name==="mobile"?"&lang=en":""));
 await page.waitForFunction(()=>window.__g?.cityPlacesReady&&window.__g?.renderer.info.render.calls>0,{},{timeout:90000});
 const before=await page.evaluate(()=>{const k=window.__g;return {p:k.player.pos.toArray(),b:k.buildings.length,h:k.D.hm.v.length,sky:!!k.skyDome,clock:!!k.clock,nature:!!k.nature,lamps:!!k.lamps,blocked:k.player.blocked(k.player.pos.x,k.player.pos.z),combat:k.combat.down,vehicle:k.vehicles.active}});
 assert(before.b>0&&before.h>100&&!before.blocked&&before.sky&&before.clock&&before.nature&&before.lamps,JSON.stringify(before));
 if(name==="desktop"){await page.keyboard.down("w");await page.waitForTimeout(1100);await page.keyboard.up("w");}else{const stick=page.locator("#stick");assert(await stick.isVisible());const b=await stick.boundingBox();await page.mouse.move(b.x+b.width/2,b.y+8);await page.mouse.down();await page.waitForTimeout(1100);await page.mouse.up();}
 const after=await page.evaluate(()=>window.__g.player.pos.toArray());assert(Math.hypot(after[0]-before.p[0],after[2]-before.p[2])>.15,"Player did not move");
 await page.locator("#b-places").click();assert(await page.locator("#place-list button").count()>0);
 const unlocated=page.locator("#place-list button:disabled");assert(await unlocated.count()>=1,"Unverified location must remain disabled");
 await page.locator("#place-search").fill(name==="mobile"?"Manggol":"망골");assert(await page.locator("#place-list button:not(:disabled)").count()>0);await page.locator("#place-list button:not(:disabled)").first().click();
 await page.waitForFunction(()=>document.getElementById("hint").textContent.includes("Straight-line")||document.getElementById("hint").textContent.includes("직선거리"));await page.locator("#b-clear").click();assert(await page.locator("#b-clear").isHidden());
 await page.screenshot({path:path.join(out,name+".png")});assert.equal(errors.length,0,errors.join("\n"));console.log(name,JSON.stringify(before),JSON.stringify(after));}catch(e){fs.writeFileSync(path.join(out,name+"-failure.json"),JSON.stringify({error:String(e),errors,body:await page.locator("body").innerText().catch(()=>"")},null,2));await page.screenshot({path:path.join(out,name+"-failure.png"),timeout:10000}).catch(()=>{});throw e;}finally{await page.close();}
}
}finally{if(browser)await browser.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
