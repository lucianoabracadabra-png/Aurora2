// Fixed project kilometer reference. Native image units differ between map frames.
// Numerical registrations are editorial proposals; not a geodetic planetary model.
export const ATLAS_SCALE={unit:'km',world:{width:1672,height:941,kmPerUnit:24},mereen_arikaue:{width:1448,height:1086,kmPerUnit:1}} as const;
export type RegisteredMap='world'|'mereen_arikaue';
export function mapKmPerUnit(id:string):number|null{return id==='world'?ATLAS_SCALE.world.kmPerUnit:id==='mereen_arikaue'?ATLAS_SCALE.mereen_arikaue.kmPerUnit:null}
export function mapDistanceKm(mapId:string,pixels:number):number|null{const k=mapKmPerUnit(mapId);return k!==null&&Number.isFinite(pixels)&&pixels>=0?k*pixels:null}
