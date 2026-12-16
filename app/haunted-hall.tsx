"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import type { HallRoom } from "./hall-room";
import { crop, H, PRINTS, SHEET, W } from "./hall-data";
import s from "./haunted-hall.module.css";

const opts = [
  ["Paper",["Art Paper","Fine Art Paper","Recycled Paper"]],
  ["Size",['11.7 × 16.5″ (A3)','16.5 × 23.4″ (A2)','23.4 × 33.1″ (A1)','33.1 × 46.8″ (A0)']],
  ["Signature",["Unsigned","Signed and Numbered"]],
  ["Frame",["Unframed","Classic Frame","Framed Canvas"]],
] as const;
const notes = [
  ["Paper & Sizes","Choose from the three paper finishes, four sizes and three frame styles shown above. The images show the print design, not a physical sample."],
  ["Delivery Info","This is an interactive display. No orders are taken and nothing is shipped."],
  ["Returns Policy","Nothing is sold or charged through this preview."],
] as const;
type Line = { key:string; i:number; choices:number[]; qty:number };
type ArtProps = {i:number; small?:boolean; frame?:number; className?:string};
function Art({i,small=false,frame=0,className=""}:ArtProps){
  const c=crop(i);
  const vars={
    "--print-ratio":c.w+"/"+c.h,
    "--sheet-width":W/c.w*100+"%",
    "--sheet-height":H/c.h*100+"%",
    "--sheet-left":-c.x/c.w*100+"%",
    "--sheet-top":-c.y/c.h*100+"%",
  } as CSSProperties;
  return <div className={s.art+" "+className} data-small={small} data-frame={frame} style={vars}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={SHEET} alt={PRINTS[i][0]} loading="lazy" decoding="async" draggable={false} />
  </div>;
}
function BagIcon(){return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 8h14l2 13H3L5 8Z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/></svg>;}
function ZoomIcon(){return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m3 7 9-5 9 5v10l-9 5-9-5z"/><path d="m3 7 9 5 9-5M12 12v10"/></svg>;}
function Money({amount}:{amount:number}){return <span>$ {amount.toFixed(2)}</span>;}
function Stepper({qty,onChange,label}:{qty:number;onChange:(n:number)=>void;label:string}){
  return <div className={s.stepper} role="group" aria-label={label}><button type="button" aria-label={"Decrease "+label} onClick={()=>onChange(qty-1)} disabled={qty<=1}>−</button><output>{qty}</output><button type="button" aria-label={"Increase "+label} onClick={()=>onChange(qty+1)} disabled={qty>=9}>+</button></div>;
}

export function HauntedHall(){
  const shell=useRef<HTMLDivElement>(null), scene=useRef<HTMLDivElement>(null), room=useRef<HallRoom|null>(null);
  const detailsDialog=useRef<HTMLDialogElement>(null), bagDialog=useRef<HTMLDialogElement>(null), detailImage=useRef<HTMLDivElement>(null);
  const bagOpenButton=useRef<HTMLButtonElement>(null), detailClose=useRef<HTMLButtonElement>(null);
  const galleryTrigger=useRef<HTMLButtonElement>(null), detailBagButton=useRef<HTMLButtonElement>(null);
  const from=useRef<DOMRect|null>(null), openedBy=useRef<HTMLElement|null>(null), bagBy=useRef<HTMLElement|null>(null);
  const requested=useRef<number|null>(null);
  const [mode,setMode]=useState<"gallery"|"list">("gallery");
  const [game,setGame]=useState<"loading"|"ready"|"failed">("loading");
  const [walking,setWalking]=useState(false), [focused,setFocused]=useState<number|null>(null);
  const [selected,setSelected]=useState<number|null>(null), [choices,setChoices]=useState([0,0,0,0]), [qty,setQty]=useState(1);
  const [bag,setBag]=useState<Line[]>([]), [showBag,setShowBag]=useState(false);
  const [filters,setFilters]=useState(""), [onlySaved,setOnlySaved]=useState(false), [saved,setSaved]=useState<number[]>([]);
  const [info,setInfo]=useState<"info"|"help"|null>(null);
  const [landing,setLanding]=useState(true);
  const [announced,setAnnounced]=useState("");
  const count=bag.reduce((sum,line)=>sum+line.qty,0);
  const subtotal=bag.reduce((sum,line)=>sum+PRINTS[line.i][3]*line.qty,0);
  const filterList=PRINTS.map((row,i)=>({row,i})).filter(({row,i})=>(!onlySaved||saved.includes(i))&&(row[0]+" "+row[1]).toLowerCase().includes(filters.trim().toLowerCase()));

  function openPrint(i:number,source?:DOMRect){
    openedBy.current=document.activeElement instanceof HTMLElement?document.activeElement:null;
    from.current=source??null;setLanding(!source);setSelected(i);setChoices([0,0,0,0]);setQty(1);
  }
  useEffect(()=>{
    const element=scene.current;
    if(!element)return;
    let stop=false,boot=false;
    const init=()=>{if(boot)return;boot=true;
      const ready=()=>{if(stop)return;setGame("ready");if(requested.current!==null){room.current?.view(requested.current);requested.current=null;}};
      const fail=()=>{if(!stop)setGame("failed");};
      const fallback=()=>{
        if(stop)return;
        room.current?.destroy();room.current=null;
        void import("./hall-canvas").then(({buildCanvasHall})=>{
          if(stop)return;
          try{room.current=buildCanvasHall(element,{ready,error:fail,focus:setFocused,open:openPrint});}
          catch{fail();}
        }).catch(fail);
      };
      void import("./hall-room").then(({buildHall})=>{
        if(stop)return;
        try{room.current=buildHall(element,{ready,error:fallback,focus:setFocused,open:openPrint});}
        catch{fallback();}
      }).catch(fallback);
    };
    const observer=new IntersectionObserver(x=>{if(x[0].isIntersecting){observer.disconnect();init();}},{rootMargin:"450px"});
    observer.observe(element);
    return()=>{stop=true;observer.disconnect();room.current?.destroy();room.current=null;};
  },[]);
  useEffect(()=>{room.current?.setInteractive(walking&&mode==="gallery"&&selected===null&&!showBag);},[walking,mode,selected,showBag,game]);
  useEffect(()=>{
    const el=detailsDialog.current;
    if(selected===null){if(el?.open)el.close();return;}
    if(el&&!el.open)el.showModal();
    el?.scrollTo(0,0);
    detailClose.current?.focus({preventScroll:true});
    const old=from.current;
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if(!old||reduced){setLanding(true);return;}
    const frame=requestAnimationFrame(()=>{
      const image=detailImage.current;if(!image){setLanding(true);return;}
      const next=image.getBoundingClientRect();
      if(next.width<1||old.width<1){setLanding(true);return;}
      const animation=image.animate([
        {transformOrigin:"top left",transform:"translate("+(old.left-next.left)+"px,"+(old.top-next.top)+"px) scale("+(old.width/next.width)+","+(old.height/next.height)+")"},
        {transformOrigin:"top left",transform:"none"},
      ],{duration:300,easing:"cubic-bezier(.25,.75,.25,1)"});
      animation.finished.catch(()=>{}).then(()=>setLanding(true));
    });
    return()=>cancelAnimationFrame(frame);
  },[selected]);
  useEffect(()=>{
    const dial=bagDialog.current;
    if(showBag&&dial&&!dial.open)dial.showModal();
    if(!showBag&&dial?.open)dial.close();
  },[showBag]);
  function closeDetail(){
    setSelected(null);from.current=null;
    requestAnimationFrame(()=>openedBy.current?.focus({preventScroll:true}));
  }
  function showDrawer(){bagBy.current=document.activeElement instanceof HTMLElement?document.activeElement:null;setShowBag(true);}
  function closeDrawer(){setShowBag(false);requestAnimationFrame(()=>bagBy.current?.focus({preventScroll:true}));}
  function viewInRoom(i:number){
    closeDetail();setMode("gallery");setOnlySaved(false);setInfo(null);
    if(game==="ready")room.current?.view(i);else requested.current=i;
    requestAnimationFrame(()=>galleryTrigger.current?.focus({preventScroll:true}));
  }
  function switchMode(next:"gallery"|"list"){
    setMode(next);setWalking(false);setOnlySaved(false);setInfo(null);
  }
  function toggleSaved(i:number){setSaved(items=>items.includes(i)?items.filter(j=>j!==i):[...items,i]);}
  function addToBag(i:number){
    const key=i+":"+choices.join("/");
    setBag(lines=>{
      const match=lines.find(line=>line.key===key);
      if(match)return lines.map(line=>line.key===key?{...line,qty:Math.min(9,line.qty+qty)}:line);
      return [...lines,{key,i,choices:[...choices],qty}];
    });
    setAnnounced(PRINTS[i][0]+" added to the preview bag");
    showDrawer();
  }
  function keys(e:KeyboardEvent<HTMLDivElement>){
    if(e.target instanceof HTMLInputElement||selected!==null||showBag||mode!=="gallery")return;
    if(e.key==="Escape"){e.stopPropagation();if(room.current?.active()!==null&&focused!==null)room.current?.back();else setWalking(false);return;}
    if(!walking)return;
    if(["ArrowDown","ArrowRight","ArrowUp","ArrowLeft"].includes(e.key)){e.preventDefault();room.current?.step(e.key==="ArrowDown"||e.key==="ArrowRight"?1:-1);}
    if(e.key==="Enter"&&focused!==null&&e.target===shell.current){e.preventDefault();openPrint(focused);}
  }
  function currentFocus(){
    if(focused!==null)openPrint(focused);
  }

  return <div className={s.hall} ref={shell} tabIndex={0} aria-label="Haunted Hall interactive collection" onKeyDown={keys}>
    <header className={s.hallNav}>
      <button className={s.brand} type="button" onClick={()=>switchMode("gallery")}>Lanterns</button>
      <nav aria-label="Haunted Hall"><button type="button" onClick={()=>switchMode("gallery")}>Index</button><button type="button" onClick={()=>switchMode("list")}>Shop</button><button type="button" onClick={()=>setInfo(info==="info"?null:"info")}>Info</button><button type="button" onClick={()=>setInfo(info==="help"?null:"help")}>Help</button></nav>
      <div className={s.navRight}>
        <button type="button" className={s.searchButton} onClick={()=>{switchMode("list");requestAnimationFrame(()=>shell.current?.querySelector<HTMLInputElement>("input")?.focus({preventScroll:true}));}}>⌕ Search…</button>
        <span className={s.currency}>USD</span>
        <button className={s.icon} type="button" aria-label="Saved prints" onClick={()=>{switchMode("list");setOnlySaved(true);}}>♡</button>
        <button className={s.icon} ref={bagOpenButton} type="button" aria-label={"Preview bag, "+count+" items"} onClick={showDrawer}><BagIcon />{count>0&&<b aria-hidden="true">{count}</b>}</button>
      </div>
    </header>
    {info && <aside className={s.info} role="status">{info==="info"?"Haunted Hall is a fictional print collection. The bag is a preview and does not take orders.":"Turn on Walk the Room to use the wheel or swipe. Use the arrows to move, select a print to look closer, and press Escape to leave the room controls."}<button type="button" onClick={()=>setInfo(null)} aria-label="Close information">×</button></aside>}
    <div className={s.room} data-live={mode==="gallery"} data-ready={game==="ready"} data-walking={walking}>
      <div ref={scene} className={s.canvas} aria-label="Curved gallery with framed prints" />
      {game!=="ready" && <div className={s.stageFallback} aria-hidden="true"><Art i={4} /><Art i={0} /><Art i={6} /></div>}
      <div className={s.veil} aria-hidden="true" />
      <div className={s.arrows}>
        <button type="button" aria-label="Previous print" onClick={()=>room.current?.step(-1)} disabled={game!=="ready"}>←</button>
        <button type="button" aria-label="Next print" onClick={()=>room.current?.step(1)} disabled={game!=="ready"}>→</button>
      </div>
      <div className={s.hint}>
        {game==="failed"?<>3D ROOM UNAVAILABLE<br/>OPEN THE LIST TO EXPLORE ALL PRINTS</>:focused!==null?<>CHOOSE THE PRINT TO OPEN IT<br/>ESC OR CLICK AWAY TO STEP BACK</>:<>SCROLL OR DRAG TO WALK ROUND<br/>SELECT A PAINTING TO LOOK CLOSER</>}
      </div>
      <div className={s.mode}>
        <button ref={galleryTrigger} type="button" aria-pressed={walking} onClick={()=>{ if(walking)room.current?.back();setWalking(!walking); }} disabled={game!=="ready"}>{walking?"STOP WALKING":"WALK THE ROOM"}</button>
        <button type="button" onClick={()=>switchMode("list")}>LIST</button>
      </div>
      {focused!==null && <button className={s.openPrint} type="button" onClick={currentFocus}>OPEN THE PRINT</button>}
      <div className={s.caption}><div className={s.kicker}>YOU ARE WALKING PAST</div><div className={s.captionRow}><h3>HAUNTED HALL</h3><button type="button" onClick={()=>switchMode("list")}>ENTER THE COLLECTION →</button></div></div>
    </div>
    {mode==="list" && <div className={s.catalogue}>
      <div className={s.catalogueHeader}>
        <div><p>THE LANTERNS COLLECTION</p><h3>{onlySaved?"SAVED PRINTS":"HAUNTED HALL — ALL PRINTS"}</h3></div>
        <button type="button" className={s.outline} onClick={()=>switchMode("gallery")}>← GALLERY</button>
      </div>
      <label className={s.filter}>Search prints <input type="search" value={filters} onChange={e=>setFilters(e.target.value)} placeholder="Title or artist" /></label>
      <div className={s.grid}>
        {filterList.map(({row,i})=><button type="button" className={s.card} key={row[0]} onClick={e=>openPrint(i,e.currentTarget.querySelector("img")?.parentElement?.getBoundingClientRect())}>
          <Art i={i}/><strong>{row[0]}</strong><em>{row[1]}</em><Money amount={row[3]}/>
        </button>)}
      </div>
      {!filterList.length && <p className={s.empty}>{onlySaved?"No prints saved yet.":"No prints match your search."}</p>}
    </div>}
    <span className={s.sr} aria-live="polite">{announced}</span>

    <dialog ref={detailsDialog} className={s.details} aria-label="Print preview" onCancel={e=>{e.preventDefault();closeDetail();}}>
      {selected!==null && <>
        <div className={s.sheetNav}><button type="button" ref={detailClose} onClick={closeDetail}>← HAUNTED HALL</button><button ref={detailBagButton} className={s.icon} type="button" aria-label={"Open preview bag, "+count+" items"} onClick={showDrawer}><BagIcon />{count>0&&<b>{count}</b>}</button></div>
        <div className={s.printGrid}>
          <div className={s.previewPhoto}>
            <div className={s.flyer} ref={detailImage}><Art i={selected} frame={choices[3]} /></div>
            <div className={s.meta}><span>{selected+1} / 9</span><button type="button" onClick={()=>viewInRoom(selected)}><ZoomIcon/> View in room</button><button type="button" aria-pressed={saved.includes(selected)} onClick={()=>toggleSaved(selected)}>{saved.includes(selected)?"♥ Saved":"♡ Save"}</button></div>
          </div>
          <div className={s.printInfo} data-landed={landing}>
            <p className={s.previewLabel}>LANTERNS · FICTIONAL PRINT PREVIEW</p><h2>{PRINTS[selected][0]}</h2><p className={s.artist}>{PRINTS[selected][1]}</p>
            <p className={s.description}>{PRINTS[selected][4]}, in soft Victorian tones.</p>
            <p className={s.cost}><Money amount={PRINTS[selected][3]}/></p><p className={s.disclaimer}>Display price only. Checkout is not available.</p>
            {opts.map(([name,items],j)=><fieldset key={name}><legend>{name}<span> · {items[choices[j]]}</span></legend>
              <div className={s.chips} data-frames={j===3}>{items.map((item,k)=><button type="button" key={item} aria-pressed={choices[j]===k} onClick={()=>setChoices(x=>x.map((v,l)=>l===j?k:v))}>{j===3&&<Art i={selected} small frame={k}/>}<span>{item}</span></button>)}</div>
            </fieldset>)}
            <div className={s.buy}><Stepper label="quantity" qty={qty} onChange={setQty}/><button type="button" className={s.add} onClick={()=>addToBag(selected)}>ADD TO BAG</button></div>
            <div className={s.notes}>{notes.map(([title,copy])=><details key={title}><summary>{title}<b aria-hidden="true">+</b></summary><p>{copy}</p></details>)}</div>
          </div>
        </div>
        <div className={s.related}><h3>GET THE COLLECTION</h3><div>
          {[0,1,2,3].map(n=>(selected+n)%PRINTS.length).map(i=><button type="button" className={s.card} key={i} onClick={e=>{if(i===selected){detailsDialog.current?.scrollTo({top:0,behavior:"smooth"});return;}openPrint(i,e.currentTarget.querySelector("img")?.parentElement?.getBoundingClientRect());}}><Art i={i}/><strong>{PRINTS[i][0]}</strong><em>{PRINTS[i][1]}</em><Money amount={PRINTS[i][3]}/></button>)}
        </div></div>
      </>}
    </dialog>
    <dialog ref={bagDialog} className={s.bagDialog} aria-label="Your preview bag" onCancel={e=>{e.preventDefault();closeDrawer();}}>
      <button type="button" tabIndex={-1} aria-label="Close bag overlay" className={s.bagShade} onClick={closeDrawer} />
      <aside className={s.bagPanel}>
        <div className={s.bagTop}><h3>YOUR BAG</h3><button type="button" aria-label="Close preview bag" onClick={closeDrawer}>×</button></div>
        <div className={s.bagItems}>{!bag.length?<p className={s.empty}>YOUR BAG IS EMPTY</p>:bag.map(line=><div className={s.bagLine} key={line.key}>
          <Art i={line.i} small frame={line.choices[3]} /><div><strong>{PRINTS[line.i][0]}</strong><em>{PRINTS[line.i][1]}</em><span>{opts[1][1][line.choices[1]]}</span><Stepper qty={line.qty} label={"quantity for "+PRINTS[line.i][0]} onChange={n=>setBag(lines=>lines.map(l=>l.key===line.key?{...l,qty:n}:l))}/></div>
          <button type="button" aria-label={"Remove "+PRINTS[line.i][0]} onClick={()=>setBag(lines=>lines.filter(l=>l.key!==line.key))}>×</button></div>)}</div>
        <footer className={s.bagFooter}><div><span>Subtotal</span><Money amount={subtotal}/></div><button type="button" disabled>PREVIEW ONLY · NO CHECKOUT</button></footer>
      </aside>
    </dialog>
  </div>;
}
