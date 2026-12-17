"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { HallRoom } from "./hall-room";
import { GALLERY, galleryImage } from "./hall-data";
import s from "./haunted-hall.module.css";

function GalleryPhoto({ index }: { index: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={galleryImage(index)} alt={GALLERY[index].alt} loading="lazy" decoding="async" draggable={false} />;
}

export function LongsightGallery(){
  const shell=useRef<HTMLDivElement>(null), scene=useRef<HTMLDivElement>(null), room=useRef<HallRoom|null>(null);
  const dialog=useRef<HTMLDialogElement>(null), close=useRef<HTMLButtonElement>(null), opener=useRef<HTMLElement|null>(null);
  const [mode,setMode]=useState<"room"|"list">("room");
  const [status,setStatus]=useState<"loading"|"ready"|"failed">("loading");
  const [walking,setWalking]=useState(false), [focused,setFocused]=useState<number|null>(null);
  const [selected,setSelected]=useState<number|null>(null);

  function openPhoto(index:number){
    opener.current=document.activeElement instanceof HTMLElement&&shell.current?.contains(document.activeElement)?document.activeElement:shell.current;
    setSelected(index);
  }
  useEffect(()=>{
    const element=scene.current;if(!element)return;
    let stopped=false, started=false, fallbackStarted=false;
    const ready=()=>{if(!stopped)setStatus("ready");};
    const fail=()=>{if(!stopped){setStatus("failed");setMode("list");}};
    const signals={ready,error:fail,focus:setFocused,open:openPhoto};
    const fallback=()=>{
      if(stopped||fallbackStarted)return;fallbackStarted=true;
      room.current?.destroy();room.current=null;
      void import("./hall-canvas").then(({buildCanvasHall})=>{
        if(stopped)return;
        try{room.current=buildCanvasHall(element,signals);}catch{fail();}
      }).catch(fail);
    };
    const init=()=>{
      if(started||stopped)return;started=true;
      void import("./hall-room").then(({buildHall})=>{
        if(stopped)return;
        try{room.current=buildHall(element,{...signals,error:fallback});}catch{fallback();}
      }).catch(fallback);
    };
    const observer=new IntersectionObserver(x=>{if(x[0].isIntersecting){observer.disconnect();init();}},{rootMargin:"450px"});
    observer.observe(element);
    return()=>{stopped=true;observer.disconnect();room.current?.destroy();room.current=null;};
  },[]);
  useEffect(()=>{room.current?.setInteractive(walking&&mode==="room"&&selected===null);},[walking,mode,selected,status]);
  useEffect(()=>{
    if(selected===null)return;
    const el=dialog.current;if(el&&!el.open)el.showModal();
    close.current?.focus({preventScroll:true});
  },[selected]);

  function finishPhoto(){
    setSelected(null);
    requestAnimationFrame(()=>opener.current?.focus({preventScroll:true}));
  }
  function showMode(next:"room"|"list"){
    room.current?.back();setWalking(false);setMode(next);
  }
  function keys(e:KeyboardEvent<HTMLDivElement>){
    if(mode!=="room"||selected!==null)return;
    if(e.key==="Escape"&&(walking||focused!==null)){
      e.preventDefault();e.stopPropagation();
      if(focused!==null)room.current?.back();else setWalking(false);
    }
    if(!walking)return;
    if(["ArrowDown","ArrowRight","ArrowUp","ArrowLeft"].includes(e.key)){
      e.preventDefault();room.current?.step(e.key==="ArrowDown"||e.key==="ArrowRight"?1:-1);
    }
    if(e.key==="Enter"&&focused!==null&&e.target===shell.current){e.preventDefault();openPhoto(focused);}
  }

  return <div className={s.gallery} ref={shell} tabIndex={0} aria-label="Longsight Art Space photo gallery" onKeyDown={keys}>
    <div className={s.toolbar} role="group" aria-label="Gallery view">
      <button type="button" aria-pressed={mode==="room"} onClick={()=>showMode("room")} disabled={status==="failed"}>Gallery</button>
      <button type="button" aria-pressed={mode==="list"} onClick={()=>showMode("list")}>Photo list</button>
    </div>
    <div className={s.room} hidden={mode!=="room"} data-ready={status==="ready"}>
      <div className={s.canvas} ref={scene} aria-hidden="true" />
      {status==="loading"&&<div className={s.fallback} aria-hidden="true">
        {[0,1,2].map(i=><GalleryPhoto key={i} index={i}/>)}
      </div>}
      <div className={s.arrows}>
        <button type="button" aria-label="Move left" onClick={()=>room.current?.step(-1)} disabled={status!=="ready"}>←</button>
        <button type="button" aria-label="Move right" onClick={()=>room.current?.step(1)} disabled={status!=="ready"}>→</button>
      </div>
      <div className={s.walk}>
        {focused!==null&&<button type="button" onClick={()=>openPhoto(focused)}>View photo</button>}
        <button type="button" aria-pressed={walking} disabled={status!=="ready"} onClick={()=>{
          if(walking)room.current?.back();setWalking(!walking);
        }}>{walking?"Exit walk mode":"Walk the room"}</button>
      </div>
      <span className={s.sr} aria-live="polite">{focused===null?"":GALLERY[focused].title}</span>
    </div>
    {mode==="list"&&<div className={s.list}>
      {status==="failed"&&<p>The walkthrough isn’t available on this device. You can still open each photo here.</p>}
      <ul>{GALLERY.map((item,i)=><li key={item.file}><button type="button" onClick={()=>openPhoto(i)}>
        <GalleryPhoto index={i}/><span>{item.title}</span>
      </button></li>)}</ul>
    </div>}
    <dialog className={s.details} ref={dialog} aria-label={selected===null?"Gallery photo":GALLERY[selected].title} onClose={finishPhoto}>
      {selected!==null&&<>
        <button type="button" ref={close} className={s.close} aria-label="Close photo" onClick={()=>dialog.current?.close()}>×</button>
        <figure><GalleryPhoto index={selected}/><figcaption>{GALLERY[selected].title}</figcaption></figure>
      </>}
    </dialog>
  </div>;
}
