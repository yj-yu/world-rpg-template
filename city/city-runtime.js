/* Local-only exploration UI. No school-specific gameplay or automatic network rooms. */
(() => {
  "use strict";
  const K=window.KRPG,L=I18N.L,$=id=>document.getElementById(id),S=window.SCHOOL;
  let destination=null, places=[], shopMode=false, shops=[], mapRoads=[];
  // Retain a route if ANY segment can intersect the visible map, not just its first node.
  function routeBounds(points){
    if(points.length<2)return null;
    let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;
    for(const [x,z] of points){if(!Number.isFinite(x)||!Number.isFinite(z))return null;x0=Math.min(x0,x);z0=Math.min(z0,z);x1=Math.max(x1,x);z1=Math.max(z1,z);}
    return [x0,z0,x1,z1];
  }
  function visibleBounds(b,x,z,rx,rz){return !!b&&b[0]<=x+rx&&b[2]>=x-rx&&b[1]<=z+rz&&b[3]>=z-rz;}
  // Intersection with inset rectangle preserves bearing; independent axis clamping does not.
  function targetMarker(u,v,w,h,inset=9){
    const dx=u-w/2,dz=v-h/2,rx=Math.max(1,w/2-inset),rz=Math.max(1,h/2-inset);
    // An axis with zero displacement imposes no constraint.
    const k=Math.min(1,dx?rx/Math.abs(dx):Infinity,dz?rz/Math.abs(dz):Infinity);
    return {x:w/2+dx*k,y:h/2+dz*k,edge:k<1,angle:Math.atan2(dz,dx)};
  }
  function roadStyle(r){
    const p=r.road_profile;
    if(!p||!["vehicle","path","water"].includes(p.mode))return null;
    if(p.structure!=="at-grade-assumed")return {color:"#8998a5",width:1.8,dash:[4,3],unresolved:true};
    if(p.mode==="water")return {color:"#84b3cd",width:2,dash:[]};
    if(p.mode==="path")return {color:"#a99a78",width:1.6,dash:[]};
    return {color:"#c2c6c1",width:/primary|secondary|tertiary|trunk|motorway/.test(r.t)?3:1.5,dash:[]};
  }
  K.cityMapGeometry={routeBounds,visibleBounds,targetMarker,roadStyle};
  const categories={convenience:["편의점","Convenience store"],market:["마트","Market"],bakery:["빵집","Bakery"],service:["생활 서비스","Local service"],retail:["소매점","Retail shop"],restaurant:["음식점","Restaurant"],cafe:["카페","Cafe"]};
  const cat=p=>L(...(categories[p.category]||["상점","Shop"]));
  const txt=(id,s)=>{$(id).textContent=s;};
  const name=p=>L(p.name.ko,p.name.en);
  K.toast=s=>{const e=document.createElement("div");e.className="toast";e.textContent=s;$("toasts").append(e);setTimeout(()=>e.remove(),3500);};
  // Keep feature controls addressable and idempotent during module initialization.
  K.addButton=(id,icon,label,fn)=>{
    if(typeof id!=="string"||!/^[-_a-zA-Z][-_a-zA-Z0-9]*$/.test(id)||typeof fn!=="function")throw Error("Invalid menu button");
    const menu=$("menu");let b=$(id);
    if(b&&(b.tagName!=="BUTTON"||b.parentElement!==menu))throw Error("Menu ID collision: "+id);
    if(!b){b=document.createElement("button");b.id=id;menu.append(b);}
    b.type="button";b.textContent=icon;b.title=label;b.setAttribute("aria-label",label);b.onclick=fn;return b;
  };
  function drawPlaces(){
    const q=$("place-search").value.toLocaleLowerCase(),list=$("place-list");list.replaceChildren();
    const P=K.player.pos,records=shopMode?shops:places;
    const filtered=records.filter(p=>[p.name.ko,p.name.en,shopMode?cat(p):""].join(" ").toLocaleLowerCase().includes(q));
    if(shopMode)filtered.sort((a,b)=>Math.hypot(a.local[0]-P.x,a.local[1]-P.z)-Math.hypot(b.local[0]-P.x,b.local[1]-P.z));
    for(const p of filtered.slice(0,80)){
      const b=document.createElement("button"),t=document.createElement("span"),s=document.createElement("small");
      t.textContent=name(p);s.textContent=shopMode?cat(p)+" / "+(p.snapshot?p.snapshot+" "+L("자료","record"):L("OSM 자료","OSM record"))+" / "+L("영업 여부 미확인","Current status unverified"):p.coordinates?L("목적지 표시","Mark destination"):L("위치 확인 중","Location unverified");b.disabled=!p.coordinates;b.append(t,s);
      b.onclick=()=>{destination=p;$("b-clear").hidden=false;$("places").close();K.player.clearInput();};list.append(b);
    }
  }
  function nearCard(){
    if(!$("card").hidden){$("card").hidden=true;return;}
    const P=K.player;
    const near=K.buildingsNear(P.pos.x,P.pos.z,12).filter(b=>b.b.n||b.b.en).map(b=>[K.distToBuilding(b,P.pos.x,P.pos.z),b]).sort((a,b)=>a[0]-b[0])[0];
    if(!near||near[0]>10){K.toast(L("가까운 건물 정보가 없어요.","No named building nearby."));return;}
    const b=near[1].b,card=$("card");card.replaceChildren();
    const h=document.createElement("strong");h.textContent=L(b.n||b.en,b.en||b.n);const p=document.createElement("p");
    p.textContent=L("표현 높이 ","Rendered height ")+b.h+"m ("+(b.hs==="default"?L("시각화 추정","illustrative estimate"):b.city_evidence?.floor_evidence?L("공개 층수 자료 기반, 높이 추정","reported floors, estimated height"):L("OSM 자료 기반","OSM-based"))+")";
    const close=document.createElement("button");close.textContent=L("닫기","Close");close.onclick=()=>card.hidden=true;card.append(h,p,close);card.hidden=false;
  }
  function mini(){
    const cv=$("mini"),g=cv.getContext("2d"),P=K.player,x=P.pos.x,z=P.pos.z,w=cv.width,h=cv.height,scale=.44;
    g.fillStyle="#f2f5ed";g.fillRect(0,0,w,h);const xy=p=>[(p[0]-x)*scale+w/2,(p[1]-z)*scale+h/2];
    const rx=w/(2*scale)+8,rz=h/(2*scale)+8;
    // Canvas clips polylines naturally. Bounding boxes are cached once at boot.
    // Unresolved grade-separated routes are dashed, not portrayed as traversable.
    for(const {r,b,style} of mapRoads){
      if(!visibleBounds(b,x,z,rx,rz))continue;
      g.strokeStyle=style.color;g.lineWidth=style.width;g.setLineDash(style.dash);g.beginPath();
      r.p.forEach((p,i)=>{const [u,v]=xy(p);i?g.lineTo(u,v):g.moveTo(u,v)});g.stroke();
    }
    g.setLineDash([]);
    g.fillStyle="#9eaaa8";for(const B of K.buildingsNear(x,z,200)){g.beginPath();B.p.forEach((p,i)=>{const [u,v]=xy(p);i?g.lineTo(u,v):g.moveTo(u,v)});g.closePath();g.fill();}
    g.fillStyle="#93683d";for(const p of shops){const [u,v]=xy(p.local);if(u>2&&u<w-2&&v>2&&v<h-2)g.fillRect(u-1.5,v-1.5,3,3);}
    if(destination){
      const [u,v]=xy(destination.local),m=targetMarker(u,v,w,h);g.fillStyle="#e29c35";g.beginPath();
      if(m.edge){g.save();g.translate(m.x,m.y);g.rotate(m.angle);g.moveTo(5,0);g.lineTo(-5,-4);g.lineTo(-5,4);g.closePath();g.fill();g.restore();}
      else {g.arc(m.x,m.y,5,0,Math.PI*2);g.fill();}
    }
    g.save();g.translate(w/2,h/2);g.rotate(-P.yaw+Math.PI);g.fillStyle="#235d70";g.beginPath();g.moveTo(0,-8);g.lineTo(-5,5);g.lineTo(5,5);g.fill();g.restore();
  }
  K.onBuilt(()=>{
    const P=K.player;
    mapRoads=K.D.r.map(r=>({r,b:routeBounds(r.p),style:roadStyle(r)})).filter(o=>o.b&&o.style);
    K.cityMapStats={routes:mapRoads.length,unresolved:mapRoads.filter(o=>o.style.unresolved).length};
    const miniLabel=L("미니맵: 갈색 보행로, 파란 점선은 입체 구조 미확인. 주황색 화살표는 목적지 방향이며 실제 길 안내가 아닙니다.","Minimap: tan paths, blue dashed lines are unresolved grade-separated routes. Orange arrow indicates target bearing, not a route.");
    $("mini").title=miniLabel;$("mini").setAttribute("aria-label",miniLabel);$("mini").setAttribute("role","img");
    document.title=L(S.full[0],S.full[1])+" RPG";txt("world-name",L(S.full[0],S.full[1]));
    txt("quality-note",L("실제 지도 및 고도 / 건물 높이 대부분 추정","Real map and terrain / mostly estimated building heights"));
    txt("b-places",L("장소","Places"));txt("b-clear",L("목적지 해제","Clear target"));$("b-clear").onclick=()=>{destination=null;$("b-clear").hidden=true;};txt("b-lang",I18N.lang==="en"?"한국어":"English");txt("b-hub",L("세계 허브","World hub"));txt("places-title",L("동네 탐험","Explore the neighborhood"));txt("places-close",L("닫기","Close"));txt("b-jump",L("점프","Jump"));
    $("place-search").placeholder=L("장소 검색","Search places");$("b-lang").onclick=()=>{const u=new URL(location.href);u.searchParams.set("lang",I18N.lang==="en"?"ko":"en");location.href=u.href;};
    shops=(K.D.cityShops||[]).map(p=>({...p,name:{ko:p.name,en:p.name_en}}));
    K.cityShopRecords=shops;txt("b-shops",L("상가","Shops"));
    const openPlaces=mode=>{shopMode=mode;$("place-search").value="";txt("places-title",mode?L("동네 상가 (자료 기준)","Local shops (source records)"):L("동네 탐험","Explore the neighborhood"));P.clearInput();drawPlaces();$("places").showModal();};
    $("b-places").onclick=()=>openPlaces(false);$("b-shops").onclick=()=>openPlaces(true);$("places-close").onclick=()=>$("places").close();$("place-search").oninput=drawPlaces;
    $("b-punch").hidden=true;const touch=K.mobile||matchMedia("(pointer:coarse)").matches;
    if(touch){$("b-jump").hidden=false;$("b-jump").onclick=()=>P.cityJump();$("stick").setAttribute("aria-label",L("이동 조이스틱","Movement joystick"));$("b-act").textContent=L("정보","Info");}
    $("places").addEventListener("close",()=>P.clearInput());
    K.on("act",nearCard);K.on("close",()=>{$("card").hidden=true;});
    fetch("places.json").then(r=>{if(!r.ok)throw Error("places "+r.status);return r.json()}).then(j=>{places=j.places;drawPlaces();K.cityPlacesReady=true;}).catch(e=>{console.error(e);});
    let t=0;K.onFrame(dt=>{K.humanGait?.(P.mesh,P.gaitPhase||0,P.run,P.jumping,P.gaitAmount||0);if((t+=dt)<.25)return;t=0;mini();txt("position",L("표고 ","Elevation ")+(P.pos.y+K.BASE).toFixed(1)+" m");txt("hint",destination?name(destination)+" / "+L("직선거리 ","Straight-line ")+Math.round(Math.hypot(destination.local[0]-P.pos.x,destination.local[1]-P.pos.z))+" m":touch?L("조이스틱 이동 / 화면 드래그 회전 / 점프","Joystick move / drag view / jump"):L("WASD 이동 / Shift 달리기 / Space 점프 / E 정보","WASD move / Shift run / Space jump / E info"));});
  });
})();
