// The physical venue has warm walls, a timber floor, and strings of lights.
export const ROOM_HEIGHT=4.4;
export const ROOM_PALETTE={
  far:"#e9d8bd",ceiling:"#e3d2bc",wallOuter:"#f0dfc7",wallInner:"#ead4b9",
  wallBase:"#ddc3a6",rail:"#fff1d8",skirting:"#866b55",
  cable:"#736354",light:"#ffdc93",lampCore:"#fff8dc",
  boards:["#ad8b6c","#a78669","#b39171","#aa896d","#b08d6f","#a48368"],
};
export const stringHeight=(angle:number)=>3.42+.2*Math.cos(angle*12);
