    // MMU procedural rig with city stride timing adapted from yj-yu/mmu-rpg@1924232fab2af2a336d9cec6e262f416837946ad player.js (blob cc3962a682d391d9dd634205e1b1ed2a3dd5ad51).
    // All geometry is generated locally, with no downloaded assets.
    function sculpt(rings, segments=24, colorize=null) {
      const positions=[],colors=[],indices=[];
      for(let j=0;j<rings.length;j++){
        const [y,rx,rz,cz=0]=rings[j];
        for(let i=0;i<=segments;i++){
          const a=2*Math.PI*i/segments, x=rx*Math.sin(a),z=cz+rz*Math.cos(a);
          positions.push(x,y,z);
          if(colorize){const rgb=colorize(x,y,z,a,j);colors.push(...rgb);}
        }
      }
      for(let j=0;j<rings.length-1;j++)for(let i=0;i<segments;i++){
        const a=j*(segments+1)+i,b=a+segments+1;
        indices.push(a,a+1,b,a+1,b+1,b);
      }
      const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(positions,3));
      if(colors.length)g.setAttribute("color",new T.Float32BufferAttribute(colors,3));
      g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();return g;
    }
    const cloth=(x,y,z,a,j)=>{const k=.94+.035*Math.sin(a*5+j*1.8)+.025*Math.cos(a*11-j);return [k,k,k];};
    const shapes = {
      body: sculpt([[-.32,.01,.01],[-.30,.175,.115],[-.22,.18,.125],[-.10,.175,.125],[.03,.19,.135],[.18,.222,.15],[.31,.239,.137],[.39,.20,.11],[.43,.09,.075],[.45,.001,.001]],28,cloth),
      head: sculpt([[-.17,.001,.001,.025],[-.145,.065,.075,.025],[-.105,.098,.096,.015],[-.045,.119,.116,.004],[.025,.124,.122,-.005],[.095,.119,.112,-.013],[.145,.09,.088,-.014],[.174,.001,.001,-.015]],32),
      hair: sculpt([[-.075,.108,.105,-.025],[-.035,.126,.125,-.014],[.04,.132,.131,-.009],[.105,.123,.115,-.013],[.153,.087,.085,-.02],[.18,.001,.001,-.022]],32),
      pelvis: sculpt([[-.13,.10,.082],[-.10,.188,.109],[-.04,.213,.126],[.045,.207,.13],[.10,.175,.115],[.13,.095,.075]],20,cloth),
      legSegment: sculpt([[-.245,.001,.001],[-.225,.051,.058],[-.175,.077,.080],[-.105,.081,.084],[0,.085,.092],[.10,.093,.101],[.175,.093,.099],[.225,.058,.065],[.245,.001,.001]],20,cloth),
      sleeve: sculpt([[-.235,.001,.001],[-.21,.071,.075],[-.12,.076,.082],[.02,.085,.088],[.12,.094,.092],[.19,.079,.079],[.23,.001,.001]],20,cloth),
      cuff: sculpt([[-.205,.001,.001],[-.18,.053,.055],[-.11,.059,.063],[.015,.07,.07],[.12,.071,.071],[.17,.001,.001]],20,cloth),
      bag: sculpt([[-.23,.001,.001],[-.215,.145,.075],[-.16,.176,.095],[.12,.176,.10],[.20,.145,.082],[.235,.001,.001]],24,cloth),
      shoe: sculpt([[-.058,.001,.001,.04],[-.052,.082,.145,.035],[-.015,.084,.15,.035],[.025,.078,.132,.021],[.065,.062,.085,-.01],[.082,.001,.001,-.02]],20),
      hand: sculpt([[-.085,.001,.001],[-.07,.043,.029,.01],[-.035,.051,.035,.005],[.03,.046,.035],[.07,.037,.032],[.085,.001,.001]],16),
      detail: new T.SphereGeometry(1,12,8)
    };
    for(const g of Object.values(shapes)){if(!g.getAttribute("color")){const col=new Float32Array(g.getAttribute("position").count*3).fill(1);g.setAttribute("color",new T.BufferAttribute(col,3));}}
    const hp=shapes.hair.getAttribute("position");
    for(let i=0;i<hp.count;i++){const z=hp.getZ(i),y=hp.getY(i);if(z>.025&&y<.045)hp.setY(i,y+(.045-y)*Math.min(1,(z-.025)/.075));}
    hp.needsUpdate=true;shapes.hair.computeVertexNormals();shapes.hair.computeBoundingSphere();
    const fabrics = new Map();
    function fabric(color) {
      if (!fabrics.has(color)) fabrics.set(color, new T.MeshStandardMaterial({ color, roughness: .85, vertexColors:true }));
      return fabrics.get(color);
    }
    function part(shape, color) {
      return new T.Mesh(shapes[shape], fabric(color));
    }
    // Closed, shared trouser surface, bound to the existing rig. No external model.
    function trouserGeometry(){
      const N=24,H=12,p=[],col=[],idx=[],si=[],sw=[],weights=[];
      const add=(x,y,z,w)=>{const id=p.length/3;p.push(x,y,z);const k=.96+.022*Math.sin(x*36+z*29+y*19);col.push(k,k,k);weights.push(w);for(let i=0;i<4;i++){si.push(w[i]?.[0]||0);sw.push(w[i]?.[1]||0);}return id;};
      const blend=(a,b,t)=>{const w=new Map();for(const [id,v] of a)w.set(id,v*(1-t));for(const [id,v] of b)w.set(id,(w.get(id)||0)+v*t);return [...w].filter(x=>x[1]>1e-8);};
      const ring=(cx,y,rx,rz,w)=>Array.from({length:N},(_,i)=>{const a=i*2*Math.PI/N;return add(cx+rx*Math.sin(a),y,rz*Math.cos(a),typeof w==="function"?w(a):w);});
      const join=(top,bottom)=>{for(let i=0;i<N;i++){const j=(i+1)%N;idx.push(top[i],bottom[i],top[j],top[j],bottom[i],bottom[j]);}};
      const root=[[0,1]],waist=ring(0,.875,.169,.111,root),hip=ring(0,.81,.213,.133,root);
      const split=ring(0,.725,.218,.127,a=>{const u=Math.abs(Math.sin(a));return [[0,1-.30*u],[Math.sin(a)>=0?3:1,.30*u]];});
      const seam=[split[0]];for(let j=1;j<H;j++){const a=j*Math.PI/H;seam.push(add(0,.725-.08*Math.sin(a),.127*Math.cos(a),[[0,.72],[1,.14],[3,.14]]));}seam.push(split[H]);
      const cap=add(0,.875,0,root);for(let i=0;i<N;i++)idx.push(cap,waist[i],waist[(i+1)%N]);join(waist,hip);join(hip,split);
      for(const side of [-1,1]){
        const upper=side<0?1:3,lower=upper+1,cx=side*.115;
        const start=Array.from({length:N},(_,i)=>side<0?(i<=H?seam[i]:split[i]):(i<=H?split[i]:seam[N-i]));
        const top=ring(cx,.565,.094,.098,[[0,.22],[upper,.78]]);
        const mid=start.map((id,i)=>{const j=top[i];return add((p[3*id]+p[3*j])*.5,(p[3*id+1]+p[3*j+1])*.5,(p[3*id+2]+p[3*j+2])*.5,blend(weights[id],weights[j],.5));});
        join(start,mid);join(mid,top);let prev=top;
        for(const [y,rx,rz,w] of [[.515,.09,.096,0],[.465,.084,.09,.08],[.425,.084,.092,.31],[.385,.083,.091,.63],[.34,.078,.086,.91],[.275,.076,.085,1],[.19,.069,.074,1],[.105,.059,.065,1],[.039,.055,.060,1]]){
          const next=ring(cx,y,rx,rz,[[upper,1-w],[lower,w]]);join(prev,next);prev=next;
        }
        const end=add(cx,.039,0,[[lower,1]]);for(let i=0;i<N;i++)idx.push(end,prev[(i+1)%N],prev[i]);
      }
      const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setAttribute("skinIndex",new T.Uint16BufferAttribute(si,4));g.setAttribute("skinWeight",new T.Float32BufferAttribute(sw,4));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();return g;
    }
    const sharedTrousers=trouserGeometry();
    function connectTrousers(g){
      const r=g.userData,root=new T.Bone();root.name="trouser-root";r.figure.add(root);const bones=[root];
      for(let i=0;i<2;i++){const a=new T.Bone(),b=new T.Bone();a.name="trouser-thigh-"+i;b.name="trouser-shin-"+i;r.hips[i].add(a);r.knees[i].add(b);bones.push(a,b);r.hips[i].children.find(x=>x.isMesh).visible=false;r.knees[i].children.find(x=>x.isMesh).visible=false;}
      r.pelvis.visible=false;const mesh=new T.SkinnedMesh(sharedTrousers,fabric("#2b3240"));mesh.name="connected-trousers";mesh.frustumCulled=false;r.figure.add(mesh);g.updateMatrixWorld(true);mesh.bind(new T.Skeleton(bones));r.trousers=mesh;r.trouserBones=bones;
    }
    function makeStudent(jacket = "#1a5fb4", options = {}) {
      const g = new T.Group();
      const body = part("body", jacket); body.position.y = 1.0; body.scale.set(1, 1.18, 1);
      const head = part("head", "#f1c9a5"); head.position.y = 1.65; head.scale.set(1,1,1);
      const hair = part("hair", "#1d1d22"); hair.position.y = 1.69; hair.scale.set(1,1,1);
      const legL = new T.Group(); legL.name="left-hip-pivot"; legL.position.set(-.115, .75, 0);
      const hip = new T.Group(); hip.name = "hip"; hip.position.y = 0;
      const thigh = part("legSegment", "#2b3240"); thigh.position.y = -.175;
      const knee = new T.Group(); knee.name = "knee"; knee.position.y = -.35;
      const shin=thigh.clone(); shin.scale.set(.86,1,.86); knee.add(shin);
      const ankle=new T.Group();ankle.name="ankle";ankle.position.y=-.35;
      const shoe=part("shoe","#26292e");shoe.position.set(0,0,.035);ankle.add(shoe);knee.add(ankle);
      hip.add(thigh, knee); legL.add(hip);
      const legR = legL.clone(); legR.name="right-hip-pivot";legR.position.x = .115;
      const bag = part("bag", "#e8e3d5"); bag.position.set(0, 1.08, -.23);
      const armL = new T.Group();
      armL.position.set(-.245, 1.39, 0); armL.rotation.order = "YXZ";
      const sleeve = part("sleeve", jacket); sleeve.position.y = -.19;
      const elbow = new T.Group(); elbow.name = "elbow"; elbow.position.y = -.38;
      const cuff = part("cuff", jacket); cuff.position.y = -.14;
      const hand = part("hand", "#f1c9a5"); hand.name = "fist"; hand.position.y = -.36;
      elbow.add(cuff, hand); armL.add(sleeve, elbow);
      const armR = armL.clone(); armR.position.x = -armL.position.x;
      // 미터 단위 지도에서 발바닥이 y=0이고 머리카락 끝까지 1.75m인 기본 학생.
      g.scale.setScalar(1.75 / (hair.position.y + .18));
      const torso = new T.Group();
      const neck = new T.Mesh(new T.CylinderGeometry(.065,.075,.16,8),fabric("#f1c9a5")); neck.position.y=1.50;neck.geometry.setAttribute("color",new T.BufferAttribute(new Float32Array(neck.geometry.getAttribute("position").count*3).fill(1),3));
      torso.add(body, neck, head, hair, bag, armL, armR);
      function detail(parent,color,x,y,z,sx,sy,sz){
        const mesh=part("detail",color);mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);parent.add(mesh);return mesh;
      }
      // Face: eyes, brows, nose bridge, mouth, ears and jaw silhouette.
      for(const side of [-1,1]){
        detail(torso,"#e2b592",side*.12,1.65,-.002,.025,.047,.022);
        detail(torso,"#eee6db",side*.048,1.666,.108,.026,.011,.009);
        detail(torso,"#302923",side*.048,1.666,.116,.011,.010,.005);
        detail(torso,"#292329",side*.048,1.692,.109,.031,.007,.007);
      }
      detail(torso,"#e6b895",0,1.63,.124,.023,.035,.025);
      detail(torso,"#99645c",0,1.586,.105,.033,.007,.006);
      // Jacket zipper, collar, belt and bag straps remain readable from chase camera.
      detail(torso,"#c4cbd0",0,1.10,.145,.008,.245,.009);
      for(const side of [-1,1]){
        const strap=detail(torso,"#353b40",side*.155,1.13,.116,.026,.265,.018);
        strap.rotation.z=-side*.07;
        detail(torso,"#25384d",side*.115,.94,.128,.050,.014,.009);
      }
      detail(torso,"#252c34",0,.755,.015,.177,.052,.118);
      detail(torso,"#d4d8d9",-.10,1.28,.139,.035,.023,.010);
      const pelvis=part("pelvis","#2b3240");pelvis.name="pelvis";pelvis.position.y=.75;
      const figure = new T.Group(); figure.add(pelvis,torso, legL, legR); g.add(figure);
      g.userData = { legL, legR, body, bag, armL, armR, torso, figure,
        hips: [hip, legR.getObjectByName("hip")], knees: [knee, legR.getObjectByName("knee")], ankles:[ankle,legR.getObjectByName("ankle")], pelvis, rigVersion:2, legRestY:.75, hipRestY:0, legLink:.35,
        elbowL: elbow, elbowR: armR.getObjectByName("elbow") };
      if(!options.instanced)connectTrousers(g);
      g.traverse(o => { if (o.isMesh) o.castShadow = true; });
      return g;
    }
    K.makeStudent = makeStudent;
    // All poses use the pelvis at .75m, never a pivot below the hip.
    // Preserve the public rig names consumed by vehicles, combat and network peers.
    K.resetHumanPose = mesh => {
      const r=mesh.userData;if(r?.rigVersion!==2)return false;
      r.figure.position.set(0,0,0);r.torso.position.set(0,0,0);r.torso.rotation.set(0,0,0);
      r.body.position.y=1;r.body.scale.y=1.18;
      for(const [i,leg] of [r.legL,r.legR].entries()){
        leg.position.set(i?.115:-.115,r.legRestY,0);leg.rotation.set(0,0,0);
        r.hips[i].position.set(0,0,0);r.hips[i].rotation.set(0,0,0);
        r.knees[i].rotation.set(0,0,0);r.ankles[i].rotation.set(0,0,0);
      }
      return true;
    };
    // Pivot the torso at the waist while retaining the original absolute mesh coordinates.
    function leanAtWaist(r,pitch,twist=0){
      r.torso.rotation.set(pitch,twist,0,"YXZ");
      r.torso.position.set(0,.75*(1-Math.cos(pitch)),-.75*Math.sin(pitch));
      r.torso.position.x=r.torso.position.z*Math.sin(twist);
      r.torso.position.z*=Math.cos(twist);
    }
    K.humanSeatPose=(mesh,knee,stride=0)=>{
      if(!K.resetHumanPose(mesh))return false;
      const r=mesh.userData,t=Math.max(0,Math.min(1,knee/1.2));
      r.figure.position.y=-.36*t;
      r.legL.rotation.x=-1.05*t+stride;r.legR.rotation.x=-1.05*t-stride;
      for(let i=0;i<2;i++){r.knees[i].rotation.x=1.35*t;r.ankles[i].rotation.x=-(i?r.legR:r.legL).rotation.x-r.knees[i].rotation.x;}
      leanAtWaist(r,.10*t);return true;
    };
    // Two-link leg IK, with alternating stance/swing phases and ankle counterrotation.
    // The root remains at the simulation position; the existing fast traversal speeds
    // are unchanged. This reduces float/sliding but is not world-space foot locking.
    K.humanGait = (mesh, phase, run, air, amount) => {
      if(!K.resetHumanPose(mesh))return;
      const r=mesh.userData,m=Math.max(0,Math.min(1,amount));
      // Opposite hands and feet reach forward together. Double support spans 8% of each cycle.
      const contact=.58, swing=Math.cos(phase-Math.PI*(contact-.5));
      const L=r.legLink,reach=2*L-.002,stride=(run?.28:.19)*m;
      const lower=(run?.073:.041)*m;
      r.figure.position.y=-lower+.012*m*(1-swing*swing);
      leanAtWaist(r,(run?.14:.035)*m,-.045*swing*m);
      for(let i=0;i<2;i++){
        const cycle=((phase/(Math.PI*2)+i*.5)%1+1)%1;
        const stance=cycle<contact,u=stance?cycle/contact:(cycle-contact)/(1-contact);
        const t=stance?u:u*u*(3-2*u);
        const z=stride*(stance?1-2*t:-1+2*t);
        // Ease both takeoff and touchdown without changing the planted foot or route speed.
        const clearance=stance?0:Math.sin(Math.PI*u)**2;
        const lift=clearance*(run?.155:.09)*m;
        const down=Math.max(.12,.75+r.figure.position.y-.058-lift);
        const d=Math.min(reach,Math.hypot(z,down));
        const knee=2*Math.acos(Math.max(-1,Math.min(1,d/(2*L))));
        const thigh=-Math.atan2(z,down)-knee/2;
        const leg=i?r.legR:r.legL;leg.rotation.x=thigh;
        r.knees[i].rotation.x=knee;
        r.ankles[i].rotation.x=-thigh-knee+.12*clearance*m;
      }
      // Arms counter-swing with the legs, relaxed at idle.
      r.armL.rotation.x=.58*swing*m*(run?1.1:.72);r.armR.rotation.x=-r.armL.rotation.x;
      r.elbowL.rotation.x=r.elbowR.rotation.x=-(run?.85:.22)*m;
      r.armL.rotation.z=.04;r.armR.rotation.z=-.04;
      if(air){r.figure.position.y=0;r.legL.rotation.x=-.48;r.legR.rotation.x=-.22;r.knees[0].rotation.x=.84;r.knees[1].rotation.x=.55;
        r.ankles[0].rotation.x=-.36;r.ankles[1].rotation.x=-.33;leanAtWaist(r,.10);r.armL.rotation.x=-.40;r.armR.rotation.x=-.28;r.elbowL.rotation.x=r.elbowR.rotation.x=-.65;}
    };
    K.setStudentJacket = (mesh, color) => {
      const previous = mesh.userData.body?.material;
      if (!previous) return null;
      const next = color.isMaterial ? color : fabric(color);
      mesh.traverse(part => { if (part.material === previous) part.material = next; });
      return previous;
    };

