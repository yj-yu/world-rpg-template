/* Real surrounding DEM. Render only the exterior ring; keep city ground and player physics unchanged. */
(()=>{
 "use strict";
 const K=window.KRPG;
 K.onBuilt(()=>{
   const T=K.T,d=K.D.surroundingTerrain;
   if(!d)return;
   const {x,z,v,inner}=d,w=x.length,h=z.length,start=inner.start,n=inner.size,end=start+n-1;
   if(v.length!==w*h||n!==K.D.hm.n)throw Error("Invalid surrounding terrain");
   const positions=[],colors=[],indices=[];
   const grass=new T.Color("#829b72"),forest=new T.Color("#526e54"),rock=new T.Color("#a4a493"),c=new T.Color();
   const ground=K.groundCanvas,ctx=ground.getContext("2d"),im=ctx.getImageData(0,0,ground.width,ground.height).data;
   const [x0,z0,x1,z1]=K.D.bounds;
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
     const k=j*w+i,y=v[k]-K.BASE,ix=Math.max(0,i-1),jx=Math.min(w-1,i+1),iz=Math.max(0,j-1),jz=Math.min(h-1,j+1);
     const slope=Math.hypot((v[j*w+jx]-v[j*w+ix])/Math.max(.1,x[jx]-x[ix]),(v[jz*w+i]-v[iz*w+i])/Math.max(.1,z[jz]-z[iz]));
     const t=Math.min(1,Math.max(0,(y-35)/130+slope*.85));
     c.copy(grass).lerp(forest,t).lerp(rock,Math.max(0,Math.min(.5,(slope-.55)*.55)));
     const dist=Math.max(x0-x[i],x[i]-x1,z0-z[j],z[j]-z1,0);
     if(dist<100){
       const px=Math.max(0,Math.min(ground.width-1,Math.round((x[i]-x0)/(x1-x0)*(ground.width-1))));
       const pz=Math.max(0,Math.min(ground.height-1,Math.round((z[j]-z0)/(z1-z0)*(ground.height-1))));
       const k=(pz*ground.width+px)*4,edge=new T.Color().setRGB(im[k]/255,im[k+1]/255,im[k+2]/255,T.SRGBColorSpace);
       c.lerp(edge,1-dist/100);
     }
     positions.push(x[i],y,z[j]);colors.push(c.r,c.g,c.b);
   }
   for(let j=0;j<h-1;j++)for(let i=0;i<w-1;i++){
     if(i>=start&&i<end&&j>=start&&j<end)continue;
     const a=j*w+i,b=a+1,c=a+w,d=c+1;indices.push(a,c,b,c,d,b);
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute("position",new T.Float32BufferAttribute(positions,3));
   geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));geo.setIndex(indices);geo.computeVertexNormals();
   const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0}));
   mesh.name="city-surrounding-dem";K.scene.add(mesh);
   K.citySurroundings={mesh,triangles:indices.length/3,innerSize:n,source:d.source};
 });
})();
