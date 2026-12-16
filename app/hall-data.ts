export const SHEET = "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261204_135004_ea641fdd-5fce-4f49-b21e-971e0612822f.png&w=1744&q=85";
export const W = 1744, H = 2336;
export const PRINTS = [
  ["Lantern Ghost","Edmund Greyle",2024,60,"A small ghost in a lace collar holds a lantern"],
  ["Lady in Lilac","Agatha Thorne",2024,65,"A ghostly figure in a high-necked Victorian gown"],
  ["The Swing","Percy Wick",2023,55,"A ghost swings between the roses"],
  ["Mirror Guest","Hester Vane",2024,60,"A shy ghost peers through a gilded oval mirror"],
  ["Night Tea","Ottoline Marsh",2023,55,"A ghost takes tea by candlelight"],
  ["The Stairs","Silas Gloam",2024,60,"A little ghost waits at the top of a lantern-lit staircase"],
  ["Moon Visitor","Beatrix Hollow",2022,55,"A ghost rests at a moonlit window"],
  ["Candle Hour","Ambrose Pell",2024,60,"A small ghost holds a candle in a dim hallway"],
  ["Last Waltz","Clementine Ash",2023,65,"Two ghosts waltz under a chandelier"],
] as const;
export function crop(i:number){
  const [a,b]=[[0,576],[588,1159],[1169,1743]][i%3];
  const [c,d]=[[0,767],[778,1536],[1546,2335]][Math.floor(i/3)];
  return {x:a+6,y:c+6,w:b-a-12,h:d-c-12};
}
