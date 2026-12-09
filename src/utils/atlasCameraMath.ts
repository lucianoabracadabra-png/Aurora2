export type AtlasPoint={x:number;y:number};
export type AtlasCamera={zoom:number;left:number;top:number};
export type AtlasGesture=AtlasCamera&{x:number;y:number;distance:number;moved:boolean};
export const clampAtlasZoom=(z:number)=>Number.isFinite(z)?Math.max(1,Math.min(5,z)):1;
export function beginAtlasGesture(points:AtlasPoint[],camera:AtlasCamera,moved=false):AtlasGesture|null{
 if(!points.length)return null;
 const [a,b]=points;
 return {...camera,x:a.x,y:a.y,distance:b?Math.hypot(a.x-b.x,a.y-b.y):0,moved:moved||Boolean(b)};
}
export function computeAtlasGesture(start:AtlasGesture,points:AtlasPoint[]):AtlasCamera|null{
 const [a,b]=points;if(!a)return null;
 if(b)return start.distance>0?{zoom:clampAtlasZoom(start.zoom*Math.hypot(a.x-b.x,a.y-b.y)/start.distance),left:start.left,top:start.top}:null;
 if(!start.moved&&Math.hypot(a.x-start.x,a.y-start.y)<=6)return null;
 return {zoom:start.zoom,left:Math.max(0,start.left+start.x-a.x),top:Math.max(0,start.top+start.y-a.y)};
}
