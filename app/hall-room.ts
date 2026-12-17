import * as T from "three";
import { ROOM_HEIGHT, ROOM_PALETTE as P, stringHeight } from "./hall-style";
import { crop, FRAME_H, FRAME_W, GALLERY, H, makeGalleryAtlas, W } from "./hall-data";

type Pose = {a:number;r:number;y:number;yaw:number;pitch:number};
type Hang = {i:number;a:number;outer:boolean};
type Signals = {ready:()=>void;error:()=>void;focus:(i:number|null)=>void;open:(i:number,rect?:DOMRect)=>void};
export type HallRoom = { destroy:()=>void; step:(direction:number)=>void; back:()=>void; setInteractive:(on:boolean)=>void; view:(i:number)=>void; active:()=>number|null };
const OUT=18, IN=12.2, HEIGHT=ROOM_HEIGHT, PY=1.95, PW=FRAME_W, PH=FRAME_H;
const TAU=Math.PI*2, STEP=TAU/36;
const through=(x:number,y:number,t:number)=>x+(y-x)*t;
const near=(x:number,to:number)=>to+Math.atan2(Math.sin(x-to),Math.cos(x-to));
function map(w:number,h:number,paint:(x:CanvasRenderingContext2D)=>void){
  const c=document.createElement("canvas");c.width=w;c.height=h;
  const x=c.getContext("2d");if(x)paint(x);
  const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;return texture;
}
function wall(stops:[number,string][]){
  return map(4,256,x=>{const g=x.createLinearGradient(0,0,0,256);stops.forEach(([p,c])=>g.addColorStop(p,c));x.fillStyle=g;x.fillRect(0,0,4,256);});
}
function floorTexture(){
  return map(1024,1024,x=>{
    x.fillStyle=P.boards[0];x.fillRect(0,0,1024,1024);
    for(let i=0;i<100;i++){
      const a=i/100*Math.PI*2,b=(i+1)/100*Math.PI*2;
      x.beginPath();x.moveTo(512,512);x.arc(512,512,512,a,b);x.closePath();
      x.fillStyle=P.boards[(i*7+Math.floor(i/4))%P.boards.length];x.fill();
      x.beginPath();x.moveTo(512+512*.67*Math.cos(a),512+512*.67*Math.sin(a));x.lineTo(512+512*Math.cos(a),512+512*Math.sin(a));
      x.strokeStyle="#6b4d3838";x.lineWidth=1.2;x.stroke();
    }
  });
}
export function buildHall(host:HTMLElement,signals:Signals):HallRoom {
  const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:"low-power"});
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.NoToneMapping;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,2));
  host.append(renderer.domElement);
  const cvs=renderer.domElement;
  const scene=new T.Scene();scene.background=new T.Color(P.far);scene.fog=new T.Fog(P.far,18,59);
  const camera=new T.PerspectiveCamera(56,1,.05,100);
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
  const small=window.matchMedia("(max-width:819px),(orientation:portrait) and (max-width:1100px),(orientation:landscape) and (max-height:500px)");
  const allGeos=new Set<T.BufferGeometry>(),allMats=new Set<T.Material>(),allTex=new Set<T.Texture>();
  const mat=(p:T.MeshBasicMaterialParameters)=>{if(p.map)allTex.add(p.map);const m=new T.MeshBasicMaterial(p);allMats.add(m);return m;};
  const add=(g:T.BufferGeometry,m:T.Material,parent:T.Object3D=scene)=>{allGeos.add(g);let v=new T.Mesh(g,m);parent.add(v);return v;};
  const a=add(new T.CylinderGeometry(OUT,OUT,HEIGHT,160,1,true),mat({map:wall([[0,P.ceiling],[.22,P.wallOuter],[.75,P.wallOuter],[1,P.wallBase]]),side:T.BackSide}));a.position.y=HEIGHT/2;
  const b=add(new T.CylinderGeometry(IN,IN,HEIGHT,120,1,true),mat({map:wall([[0,P.ceiling],[.22,P.wallInner],[.75,P.wallInner],[1,P.wallBase]]),side:T.FrontSide}));b.position.y=HEIGHT/2;
  const floor=add(new T.CircleGeometry(OUT,160),mat({map:floorTexture()}));floor.rotation.x=-Math.PI/2;
  const ceil=add(new T.CircleGeometry(OUT,160),mat({color:P.ceiling,side:T.BackSide}));ceil.rotation.x=-Math.PI/2;ceil.position.y=HEIGHT;
  // Shallow trim and warm festoon lights, taken from the venue photo.
  for(const [radius,side] of [[OUT-.024,T.BackSide],[IN+.024,T.FrontSide]] as const){
    const trim=add(new T.CylinderGeometry(radius,radius,.16,120,1,true),mat({color:P.skirting,side}));trim.position.y=.08;
    const rail=add(new T.CylinderGeometry(radius,radius,.075,120,1,true),mat({color:P.rail,side}));rail.position.y=3.82;
  }
  for(const radius of [OUT-.21,IN+.21]){
    const points=Array.from({length:361},(_,i)=>{const a=i/360*Math.PI*2;return new T.Vector3(radius*Math.cos(a),stringHeight(a),radius*Math.sin(a));});
    const geo=new T.BufferGeometry().setFromPoints(points), material=new T.LineBasicMaterial({color:P.cable,transparent:true,opacity:.75});
    allGeos.add(geo);allMats.add(material);scene.add(new T.Line(geo,material));
    const bulbGeo=new T.SphereGeometry(.052,8,6), bulbMat=mat({color:P.lampCore});
    allGeos.add(bulbGeo);
    const bulbs=new T.InstancedMesh(bulbGeo,bulbMat,72), matrix=new T.Matrix4();
    for(let i=0;i<72;i++){const a=i/72*Math.PI*2;matrix.makeTranslation(radius*Math.cos(a),stringHeight(a)-.022,radius*Math.sin(a));bulbs.setMatrixAt(i,matrix);}
    scene.add(bulbs);
  }
  const shadow=map(256,256,x=>{const g=x.createRadialGradient(128,128,34,128,128,128);g.addColorStop(0,"rgba(0,0,0,.17)");g.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=g;x.fillRect(0,0,256,256);});
  const shade=mat({map:shadow,transparent:true,depthWrite:false});
  const frame=mat({color:"#272522"});
  const faceGeo=new T.PlaneGeometry(PW,PH),boxGeo=new T.BoxGeometry(PW+.07,PH+.07,.06),shadowGeo=new T.PlaneGeometry(PW*1.25,PH*1.18),labelGeo=new T.PlaneGeometry(.92,.92*260/640);
  const hangings:Hang[]=[...Array.from({length:36},(_,k)=>({i:k%GALLERY.length,a:k*STEP,outer:true})),...Array.from({length:24},(_,k)=>({i:(k+4)%GALLERY.length,a:(k+.5)*TAU/24,outer:false}))];
  const planes:T.Mesh[]=[];
  const surfaces=GALLERY.map(()=>mat({color:"#eeebe5"}));
  const labels=GALLERY.map(()=>mat({transparent:true,depthWrite:false,opacity:0}));
  let dead=false, visible=false, interactive=false, loaded=false;
  for(const item of hangings){
    const group=new T.Group();scene.add(group);const r=item.outer?17.98:12.22;
    group.position.set(r*Math.cos(item.a),0,r*Math.sin(item.a));
    group.lookAt(item.outer?new T.Vector3(0,0,0):group.position.clone().multiplyScalar(2));
    add(shadowGeo,shade,group).position.set(.05,PY-.06,.010);
    add(boxGeo,frame,group).position.set(0,PY,.045);
    const face=add(faceGeo,surfaces[item.i],group);face.position.set(0,PY,.077);face.userData.hang=item;planes.push(face);
    add(labelGeo,labels[item.i],group).position.set(-PW/2+.46,PY-PH/2-.42,.021);
  }
  const paintLabels=()=>{
    if(dead)return;
    for(let i=0;i<GALLERY.length;i++){
      const {title}=GALLERY[i];
      const lbl=map(640,260,x=>{
        x.fillStyle="#282421";x.font='600 55px "Hanken Grotesk", Arial, sans-serif';x.fillText(title,28,90,585);
      });
      allTex.add(lbl);labels[i].map=lbl;labels[i].opacity=1;labels[i].needsUpdate=true;
    }
  };
  let target=offset(), pose=walk(target),active:Hang|null=null;
  let glide:{start:Pose;end:Pose;at:number;ms:number;intro:boolean}|null=null;
  let raf=0,last=0;
  function portrait(){return small.matches && host.clientWidth<host.clientHeight;}
  function offset(){return .14+(portrait()?.9*STEP:0);}
  function walk(theta:number):Pose{return {a:theta,r:portrait()?15.4:15.6,y:portrait()?1.90:1.92,yaw:portrait()?-.42:-.30,pitch:portrait()?-.10:-.12};}
  function shot(item:Hang):Pose{
    const dist=portrait()?5.2:4.26;
    return {a:near(item.a,pose.a),r:item.outer?OUT-dist:IN+dist,y:PY-(portrait()?1.05:.52),yaw:item.outer?Math.PI/2:-Math.PI/2,pitch:0};
  }
  function position(){
    const c=Math.cos(pose.a),s=Math.sin(pose.a),u=Math.cos(pose.yaw),v=Math.sin(pose.yaw);
    camera.position.set(pose.r*c,pose.y,pose.r*s);
    camera.lookAt(camera.position.x+s*u+c*v,pose.y+pose.pitch,camera.position.z-c*u+s*v);
  }
  function queue(){if(!dead&&visible&&!raf)raf=requestAnimationFrame(tick);}
  function tick(now:number){
    raf=0;if(dead||!visible)return;
    const dt=last?Math.min(.08,(now-last)/1000):1/60;last=now;
    if(glide){
      const g=glide;const t=g.ms?Math.min(1,(now-g.at)/g.ms):1;
      const e3=1-(1-t)**3,e4=1-(1-t)**4,e2=1-(1-t)**2,x=g.intro?(t===1?1:1-2**(-10*t)):e4;
      pose={a:through(g.start.a,g.end.a,x),r:through(g.start.r,g.end.r,g.intro?x:e3),y:through(g.start.y,g.end.y,e3),pitch:through(g.start.pitch,g.end.pitch,e3),yaw:through(g.start.yaw,g.end.yaw,e2)};
      if(t>=1)glide=null;
    }else if(!active){
      const th=reduced.matches?target:through(pose.a,target,1-Math.exp(-dt/.36));
      pose=walk(Math.abs(th-target)<.00015?target:th);
    }
    position();renderer.render(scene,camera);
    if(glide||(!active&&Math.abs(pose.a-target)>.0001))queue();else last=0;
  }
  function tween(end:Pose,ms=950,intro=false){glide={start:{...pose},end,at:performance.now(),ms:reduced.matches?0:ms,intro};queue();}
  function focus(item:Hang){active=item;signals.focus(item.i);tween(shot(item));}
  function back(){
    if(!active)return;
    active=null;signals.focus(null);target=pose.a+offset();tween(walk(target));
  }
  function step(direction:number){
    if(active){back();return;}
    target=(Math.round((target-offset())/STEP)-direction)*STEP+offset();glide=null;queue();
  }
  function resize(){
    if(dead)return;const w=Math.max(host.clientWidth,1),h=Math.max(host.clientHeight,1);camera.aspect=w/h;camera.fov=w<h?70:56;camera.updateProjectionMatrix();renderer.setSize(w,h,false);queue();
  }
  const ro=new ResizeObserver(resize);ro.observe(host);resize();
  const io=new IntersectionObserver(x=>{visible=x[0].isIntersecting;if(visible)queue();else if(raf){cancelAnimationFrame(raf);raf=0;last=0;}},{threshold:.01});io.observe(host);
  const ray=new T.Raycaster(), point=new T.Vector2();
  function hit(x:number,y:number){
    const b=cvs.getBoundingClientRect();point.set((x-b.left)/b.width*2-1,-((y-b.top)/b.height)*2+1);
    ray.setFromCamera(point,camera);const p=ray.intersectObjects(planes,false)[0]?.object;return p as T.Mesh|undefined;
  }
  function rect(face:T.Mesh){
    const b=cvs.getBoundingClientRect(), xs:number[]=[], ys:number[]=[];
    for(const x of [-PW/2,PW/2])for(const y of [-PH/2,PH/2]){
      const v=face.localToWorld(new T.Vector3(x,y,0)).project(camera);
      xs.push(b.left+(v.x+1)*b.width/2);ys.push(b.top+(1-v.y)*b.height/2);
    }
    return new DOMRect(Math.min(...xs),Math.min(...ys),Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys));
  }
  let drag:{id:number;x:number;y:number;a:number;moved:boolean}|null=null;
  const down=(e:PointerEvent)=>{
    if(e.button!==0)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:target,moved:false};
    if(e.pointerType!=="touch"||interactive)cvs.setPointerCapture(e.pointerId);
  };
  const move=(e:PointerEvent)=>{
    if(!drag){cvs.style.cursor=hit(e.clientX,e.clientY)&&loaded?"pointer":interactive?"grab":"default";return;}
    if(e.pointerId!==drag.id)return;
    if(e.pointerType==="touch"&&!interactive)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.hypot(dx,dy)>6){if(!drag.moved&&active){back();drag.a=target;}drag.moved=true;}
    if(drag.moved){target=drag.a+(Math.abs(dx)>Math.abs(dy)?dx:dy)*(small.matches?.0042:.0022);glide=null;cvs.style.cursor="grabbing";queue();}
  };
  const up=(e:PointerEvent)=>{
    if(!drag||drag.id!==e.pointerId)return;const moved=drag.moved;drag=null;
    cvs.style.cursor="grab";if(moved||!loaded)return;
    const face=hit(e.clientX,e.clientY);if(!face){back();return;}
    const h=face.userData.hang as Hang;
    if(active===h)signals.open(h.i,rect(face));else focus(h);
  };
  const cancel=()=>{drag=null;};
  const wheel=(e:WheelEvent)=>{if(!interactive)return;e.preventDefault();if(active){back();return;}target-=e.deltaY*(e.deltaMode===1?33:1)*.0016;glide=null;queue();};
  const lost=()=>signals.error();
  cvs.addEventListener("pointerdown",down);cvs.addEventListener("pointermove",move);cvs.addEventListener("pointerup",up);cvs.addEventListener("pointercancel",cancel);
  cvs.addEventListener("wheel",wheel,{passive:false});cvs.addEventListener("webglcontextlost",lost);
  let timeout=window.setTimeout(()=>{if(!dead&&!loaded)signals.error();},8000);
  void makeGalleryAtlas().then(atlas=>{
    if(dead)return;
    const tex=new T.CanvasTexture(atlas);allTex.add(tex);tex.colorSpace=T.SRGBColorSpace;
    const an=renderer.capabilities.getMaxAnisotropy();
    for(let i=0;i<GALLERY.length;i++){
      const c=crop(i);const t=tex.clone();t.repeat.set(c.w/W,c.h/H);t.offset.set(c.x/W,1-(c.y+c.h)/H);t.anisotropy=an;t.needsUpdate=true;
      allTex.add(t);surfaces[i].color.set("#ffffff");surfaces[i].map=t;surfaces[i].needsUpdate=true;
    }
    loaded=true;window.clearTimeout(timeout);
    const init=()=>{if(dead)return;paintLabels();const p=walk(target);pose={...p,a:p.a+.16,r:p.r-.35};tween(p,1400,true);signals.ready();};
    void Promise.race([document.fonts.ready,new Promise(resolve=>window.setTimeout(resolve,900))]).then(init);
  }).catch(()=>{if(!dead){window.clearTimeout(timeout);signals.error();}});
  return {step,back,active:()=>active?.i??null,
    setInteractive(on){interactive=on;cvs.style.touchAction=on?"none":"pan-y";},
    view(i){const copies=hangings.filter(h=>h.i===i&&h.outer);copies.sort((x,y)=>Math.abs(near(x.a,pose.a)-pose.a)-Math.abs(near(y.a,pose.a)-pose.a));if(copies[0])focus(copies[0]);},
    destroy(){dead=true;window.clearTimeout(timeout);if(raf)cancelAnimationFrame(raf);io.disconnect();ro.disconnect();cvs.removeEventListener("pointerdown",down);cvs.removeEventListener("pointermove",move);cvs.removeEventListener("pointerup",up);cvs.removeEventListener("pointercancel",cancel);cvs.removeEventListener("wheel",wheel);cvs.removeEventListener("webglcontextlost",lost);allGeos.forEach(g=>g.dispose());allMats.forEach(m=>m.dispose());allTex.forEach(t=>t.dispose());renderer.dispose();cvs.remove();}
  };
}
