export const GALLERY = [
  {file:"fabric", title:"Textile artwork", alt:"A colourful textile artwork depicting a house and its inhabitants"},
  {file:"collage", title:"Mixed-media collage", alt:"Hand-shaped pieces of paper and fabric layered on a reflective gold background"},
  {file:"garden", title:"The Orchard Garden", alt:"Neighbours and volunteers gathered in Longsight’s community garden"},
  {file:"gathering", title:"Inside Longsight Art Space", alt:"Neighbours gathered around a long table inside Longsight Art Space"},
  {file:"clay", title:"Clay workshop", alt:"Hand-shaped clay faces set out on a workshop table"},
  {file:"festival", title:"At Crowcroft Park", alt:"Tents and visitors among the trees in Crowcroft Park"},
  {file:"parade", title:"Neighbourhood parade", alt:"Neighbours carrying handmade signs at a community parade"},
  {file:"dance", title:"Outdoor performance", alt:"A young performer dancing at an outdoor community event"},
] as const;

export const galleryImage = (i:number) => "/art/longsight/" + GALLERY[i].file + ".webp";
const tileWidth=512,tileHeight=384, columns=4;
export const W=columns*tileWidth,H=Math.ceil(GALLERY.length/columns)*tileHeight;
export const FRAME_W=1.72, FRAME_H=1.29;
export function crop(i:number){
  return {x:(i%columns)*tileWidth+1,y:Math.floor(i/columns)*tileHeight+1,w:tileWidth-2,h:tileHeight-2};
}
export async function makeGalleryAtlas(){
  const atlas=document.createElement("canvas");atlas.width=W;atlas.height=H;
  const g=atlas.getContext("2d");if(!g)throw new Error("Gallery image canvas unavailable");
  const results=await Promise.all(GALLERY.map((_,i)=>new Promise<HTMLImageElement|null>(resolve=>{
    const img=new Image();
    img.onload=()=>resolve(img);
    img.onerror=()=>resolve(null);
    img.src=galleryImage(i);
  })));
  if(results.every(img=>!img))throw new Error("Gallery images could not load");
  g.fillStyle="#edeae6";g.fillRect(0,0,W,H);
  results.forEach((img,i)=>{
    if(!img)return;
    const c=crop(i), sourceRatio=img.naturalWidth/img.naturalHeight, tileRatio=tileWidth/tileHeight;
    const sw=sourceRatio>tileRatio?img.naturalHeight*tileRatio:img.naturalWidth;
    const sh=sourceRatio>tileRatio?img.naturalHeight:img.naturalWidth/tileRatio;
    g.drawImage(img,(img.naturalWidth-sw)/2,(img.naturalHeight-sh)/2,sw,sh,c.x-1,c.y-1,tileWidth,tileHeight);
  });
  return atlas;
}
