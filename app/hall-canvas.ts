import { crop, PRINTS, SHEET } from "./hall-data";
import type { HallRoom } from "./hall-room";

type P = [number,number,number];
type Projected = {x:number;y:number;z:number};
type Pose = {a:number;r:number;y:number;yaw:number;pitch:number};
type Art = {i:number;a:number;outer:boolean};
type Signals = {ready:()=>void;error:()=>void;focus:(i:number|null)=>void;open:(i:number,rect?:DOMRect)=>void};
const tau=2*Math.PI, step=tau/36, near=.13;
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const around=(a:number,b:number)=>b+Math.atan2(Math.sin(a-b),Math.cos(a-b));
const polar=(a:number,r:number,y:number):P=>[r*Math.cos(a),y,r*Math.sin(a)];
const artists:Art[]=[
  ...Array.from({length:36},(_,k)=>({i:k%9,a:k*step,outer:true})),
  ...Array.from({length:24},(_,k)=>({i:(k+4)%9,a:(k+.5)*tau/24,outer:false})),
];
const sectors=Array.from({length:100},(_,i)=>[i*tau/100,(i+1)*tau/100]);

/** Same interactive camera and crop sheet with a software perspective projection when WebGL is unavailable. */
export function buildCanvasHall(host:HTMLElement,signals:Signals):HallRoom {
  const canvas=document.createElement("canvas");
  const ctx=canvas.getContext("2d");if(!ctx)throw Error("Canvas is unavailable");
  const g=ctx;
  host.append(canvas);
  const image=new Image();image.crossOrigin="anonymous";
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
  let width=1,height=1,dpr=1,visible=false,interactive=false,dead=false,loaded=false;
  let active:Art|null=null,frame=0,last=0;
  let target=.14;
  let drag:{id:number;x:number;y:number;start:number;moved:boolean}|null=null;
  let hot:{item:Art;q:Projected[]}[]=[];
  let motion:{start:Pose;end:Pose;from:number;ms:number;intro:boolean}|null=null;
  const portrait=()=>width<height;
  const offset=()=>.14+(portrait()?.9*step:0);
  const walk=(a:number):Pose=>({a,r:portrait()?15.4:15.6,y:portrait()?1.90:1.92,yaw:portrait()?-.42:-.30,pitch:portrait()?-.10:-.12});
  let pos=walk(target);
  const schedule=()=>{if(!dead&&visible&&!frame)frame=requestAnimationFrame(run);};
  const intro=()=>{
    target=offset();const p=walk(target);pos={...p,a:p.a+.16,r:p.r-.35};
    tween(p,1400,true);
  };
  function tween(end:Pose,ms=950,intro=false){motion={start:{...pos},end,from:performance.now(),ms:reduced.matches?0:ms,intro};schedule();}
  function focus(item:Art){
    active=item;signals.focus(item.i);
    const dist=portrait()?5.2:4.26;
    tween({a:around(item.a,pos.a),r:item.outer?18-dist:12.2+dist,y:1.95-(portrait()?1.05:.52),yaw:item.outer?Math.PI/2:-Math.PI/2,pitch:0});
  }
  function back(){
    if(!active)return;
    active=null;signals.focus(null);target=pos.a+offset();tween(walk(target));
  }
  function stepBy(d:number){
    if(active){back();return;}
    target=(Math.round((target-offset())/step)-d)*step+offset();motion=null;schedule();
  }
  function clip(p:P[]) {
    const out:P[]=[];
    for(let i=0;i<p.length;i++){
      const a=p[i],b=p[(i+1)%p.length],ai=a[2]>=near,bi=b[2]>=near;
      if(ai)out.push(a);
      if(ai!==bi){const t=(near-a[2])/(b[2]-a[2]);out.push([mix(a[0],b[0],t),mix(a[1],b[1],t),near]);}
    }
    return out;
  }
  function path(points:Projected[],fill?:string){
    g.beginPath();points.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.closePath();
    if(fill){g.fillStyle=fill;g.fill();}
  }
  function quadPoint(q:Projected[],u:number,v:number){
    // Interpolate in camera space to keep the crop correct under perspective.
    const zw=mix(mix(q[0].z,q[1].z,u),mix(q[3].z,q[2].z,u),v);
    return {x:mix(mix(q[0].x*q[0].z,q[1].x*q[1].z,u),mix(q[3].x*q[3].z,q[2].x*q[2].z,u),v)/zw,
            y:mix(mix(q[0].y*q[0].z,q[1].y*q[1].z,u),mix(q[3].y*q[3].z,q[2].y*q[2].z,u),v)/zw,z:zw};
  }
  function tri(p:Projected,q:Projected,r:Projected,source:[number,number,number,number,number,number]){
    const [sx0,sy0,sx1,sy1,sx2,sy2]=source;
    const dx1=sx1-sx0,dy1=sy1-sy0,dx2=sx2-sx0,dy2=sy2-sy0,det=dx1*dy2-dx2*dy1;if(!det)return;
    const a=((q.x-p.x)*dy2-(r.x-p.x)*dy1)/det,c=((r.x-p.x)*dx1-(q.x-p.x)*dx2)/det;
    const b=((q.y-p.y)*dy2-(r.y-p.y)*dy1)/det,d=((r.y-p.y)*dx1-(q.y-p.y)*dx2)/det;
    g.save();path([p,q,r]);g.clip();g.transform(a,b,c,d,p.x-a*sx0-c*sy0,p.y-b*sx0-d*sy0);g.drawImage(image,0,0);g.restore();
  }
  function draw(){
    const a=pos.a,cy=pos.yaw,p=Math.atan(pos.pitch);
    const fx=Math.sin(a)*Math.cos(cy)+Math.cos(a)*Math.sin(cy),fz=-Math.cos(a)*Math.cos(cy)+Math.sin(a)*Math.sin(cy);
    const cx=pos.r*Math.cos(a),cz=pos.r*Math.sin(a),s=Math.sin(p),c=Math.cos(p);
    const f=height/2/Math.tan((portrait()?70:56)*Math.PI/360);
    const cam=(v:P):P=>{const x=v[0]-cx,y=v[1]-pos.y,z=v[2]-cz,t=x*fx+z*fz;return [-x*fz+z*fx,y*c-t*s,y*s+t*c];};
    const screen=(p:P):Projected=>({x:width/2+f*p[0]/p[2],y:height/2-f*p[1]/p[2],z:p[2]});
    const things:{z:number;run:()=>void}[]=[];
    const poly=(world:P[],colour:string)=>{
      const camera=world.map(cam);const clipped=clip(camera);
      if(clipped.length<3)return;const q=clipped.map(screen);
      if(q.every(p=>p.x<0)||q.every(p=>p.x>width)||q.every(p=>p.y<0)||q.every(p=>p.y>height))return;
      things.push({z:camera.reduce((s,p)=>s+Math.max(near,p[2]),0)/camera.length,run:()=>path(q,colour)});
    };
    for(let i=0;i<sectors.length;i++){
      const [a,b]=sectors[i],veil=(i%2===0);
      if(Math.abs(around((a+b)/2,pos.a)-pos.a)>1.75)continue;
      poly([polar(a,12.2,0),polar(b,12.2,0),polar(b,18,0),polar(a,18,0)],veil?"#29242b":"#2a252c");
      poly([polar(a,12.2,6.2),polar(b,12.2,6.2),polar(b,18,6.2),polar(a,18,6.2)],"#211e26");
      poly([polar(a,18,0),polar(b,18,0),polar(b,18,6.2),polar(a,18,6.2)],veil?"#2b2731":"#2c2832");
      poly([polar(a,12.2,0),polar(b,12.2,0),polar(b,12.2,6.2),polar(a,12.2,6.2)],veil?"#26232d":"#27242e");
    }
    if(loaded)for(const item of artists){
      const theta=item.a, r=item.outer?17.90:12.3;
      const angular=around(theta,pos.a)-pos.a;if(Math.abs(angular)>1.62)continue;
      const center=polar(theta,r,1.95);
      const side=item.outer?1:-1;const tx=-Math.sin(theta)*side,tz=Math.cos(theta)*side;
      const rect=(w:number,h:number,y=1.95)=>[[-w/2,y+h/2],[w/2,y+h/2],[w/2,y-h/2],[-w/2,y-h/2]].map(([x,y])=>cam([center[0]+x*tx,y,center[2]+x*tz]));
      const local=rect(1.36,1.83);if(local.some(v=>v[2]<near))continue;
      const q=local.map(screen);if(q.every(v=>v.x<0)||q.every(v=>v.x>width)||q.every(v=>v.y<0)||q.every(v=>v.y>height))continue;
      const cx=(q[0].x+q[1].x)/2,cy=(q[0].y+q[1].y)/2,span=Math.min(380,Math.max(13,Math.hypot(q[1].x-q[0].x,q[1].y-q[0].y)*1.13));
      const d=q.reduce((x,v)=>x+v.z,0)/4;
      things.push({z:d-.12,run:()=>{
        const glow=g.createRadialGradient(cx,cy-2,0,cx,cy-2,span);glow.addColorStop(0,"#ffbd7799");glow.addColorStop(.55,"#eab16e2a");glow.addColorStop(1,"#eab16e00");
        g.fillStyle=glow;g.fillRect(cx-span,cy-span,span*2,span*2);
        path(rect(1.43,1.90).map(screen),"#b8893e");
        const art=crop(item.i);const grid=width<700?3:4;
        for(let v=0;v<grid;v++)for(let u=0;u<grid;u++){
          const a=u/grid,b=v/grid,c=(u+1)/grid,d=(v+1)/grid;
          const p=quadPoint(q,a,b),r=quadPoint(q,c,b),s=quadPoint(q,c,d),t=quadPoint(q,a,d);
          const sx1=art.x+a*art.w,sx2=art.x+c*art.w,sy1=art.y+b*art.h,sy2=art.y+d*art.h;
          tri(p,r,s,[sx1,sy1,sx2,sy1,sx2,sy2]);tri(p,s,t,[sx1,sy1,sx2,sy2,sx1,sy2]);
        }
        const fog=Math.max(0,Math.min(.88,(d-8)/42));if(fog)path(q,"rgba(38,35,44,"+fog+")");
        const p=rect(.92,.37,.62)[0];if(p[2]>near){
          const lab=screen(p);const fs=Math.min(19,Math.max(5,34/lab.z));
          g.fillStyle="#f2ece2";g.font="500 "+fs+"px Newsreader, Georgia, serif";g.fillText(PRINTS[item.i][1],lab.x,lab.y);
          g.font="italic "+fs+"px Newsreader, Georgia, serif";g.fillText(PRINTS[item.i][0],lab.x,lab.y+fs*1.1);
          g.font=fs*.62+"px DM Mono, monospace";g.fillText(PRINTS[item.i][2]+" · PRINT",lab.x,lab.y+fs*2);
        }
        hot.push({item,q});
      }});
    }
    g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle="#26232c";g.fillRect(0,0,width,height);
    hot=[];things.sort((a,b)=>b.z-a.z).forEach(item=>item.run());
    const vignette=g.createRadialGradient(width*.54,height*.49,width*.1,width*.54,height*.49,width*.66);
    vignette.addColorStop(0,"#0f0d1100");vignette.addColorStop(1,"#100e1477");g.fillStyle=vignette;g.fillRect(0,0,width,height);
  }
  function run(now:number){
    frame=0;if(!visible||dead)return;
    if(motion){
      const m=motion,v=m.ms?Math.min(1,(now-m.from)/m.ms):1,w=1-(1-v)**3,q=1-(1-v)**2,t=m.intro?(v===1?1:1-2**(-10*v)):1-(1-v)**4;
      pos={a:mix(m.start.a,m.end.a,t),r:mix(m.start.r,m.end.r,w),y:mix(m.start.y,m.end.y,w),pitch:mix(m.start.pitch,m.end.pitch,w),yaw:mix(m.start.yaw,m.end.yaw,q)};
      if(v>=1)motion=null;
    }else if(!active){
      const dt=last?Math.min(.07,(now-last)/1000):1/60;
      const a=reduced.matches?target:mix(pos.a,target,1-Math.exp(-dt/.36));
      pos=walk(Math.abs(a-target)<.00015?target:a);
    }
    last=now;draw();if(motion||(!active&&Math.abs(pos.a-target)>.0001))schedule();else last=0;
  }
  function size(){
    width=Math.max(1,host.clientWidth);height=Math.max(1,host.clientHeight);dpr=Math.min(devicePixelRatio||1,1.5);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);schedule();
  }
  const ro=new ResizeObserver(size);ro.observe(host);size();
  const io=new IntersectionObserver(x=>{visible=x[0].isIntersecting;if(visible)schedule();else if(frame){cancelAnimationFrame(frame);frame=0;last=0;}},{threshold:.01});io.observe(host);
  function hit(e:PointerEvent){
    const b=canvas.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
    for(let i=hot.length-1;i>=0;i--){
      const h=hot[i];const signs=h.q.map((p,j)=>{const q=h.q[(j+1)%h.q.length];return (q.x-p.x)*(y-p.y)-(q.y-p.y)*(x-p.x);});
      if(signs.every(s=>s>=0)||signs.every(s=>s<=0))return h;
    }
  }
  const down=(e:PointerEvent)=>{if((e.pointerType==="touch"&&!interactive)||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:target,moved:false};canvas.setPointerCapture(e.pointerId);};
  const move=(e:PointerEvent)=>{
    if(!drag){canvas.style.cursor=hit(e)?"pointer":interactive?"grab":"default";return;}
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>6){if(!drag.moved&&active){back();drag.start=target;}drag.moved=true;}
    if(drag.moved){motion=null;target=drag.start+(Math.abs(dx)>Math.abs(dy)?dx:dy)*(portrait()?.0042:.0022);schedule();}
  };
  const cancel=()=>{drag=null;};
  const up=(e:PointerEvent)=>{
    if(!drag||drag.id!==e.pointerId)return;const moved=drag.moved;drag=null;if(moved)return;
    const h=hit(e);if(!h){back();return;}
    if(active===h.item){const xs=h.q.map(x=>x.x),ys=h.q.map(x=>x.y),b=canvas.getBoundingClientRect();const l=Math.min(...xs),t=Math.min(...ys);
      signals.open(h.item.i,new DOMRect(b.left+l,b.top+t,Math.max(...xs)-l,Math.max(...ys)-t));
    }else focus(h.item);
  };
  const wheel=(e:WheelEvent)=>{if(!interactive)return;e.preventDefault();if(active){back();return;}target-=e.deltaY*(e.deltaMode===1?33:1)*.0016;motion=null;schedule();};
  canvas.addEventListener("pointerdown",down);canvas.addEventListener("pointermove",move);canvas.addEventListener("pointerup",up);canvas.addEventListener("pointercancel",cancel);canvas.addEventListener("wheel",wheel,{passive:false});
  const timer=window.setTimeout(()=>{if(!dead&&!loaded)signals.error();},5000);
  image.onload=()=>{if(dead)return;loaded=true;clearTimeout(timer);intro();signals.ready();};
  image.onerror=()=>{clearTimeout(timer);if(!dead)signals.error();};image.src=SHEET;
  return {step:stepBy,back,active:()=>active?.i??null,setInteractive(on){interactive=on;canvas.style.touchAction=on?"none":"pan-y";},
    view(i){const a=artists.filter(x=>x.i===i&&x.outer).sort((a,b)=>Math.abs(around(a.a,pos.a)-pos.a)-Math.abs(around(b.a,pos.a)-pos.a));if(a[0])focus(a[0]);},
    destroy(){dead=true;clearTimeout(timer);image.onload=null;image.onerror=null;ro.disconnect();io.disconnect();if(frame)cancelAnimationFrame(frame);canvas.remove();}
  };
}
