/** Cap decorative canvas pixels without changing layout or interaction coordinates. */
export function canvasBudget(width:number,height:number,maxPixels=2073600){
 const w=Math.max(1,Number.isFinite(width)?width:1),h=Math.max(1,Number.isFinite(height)?height:1);
 const scale=Math.min(1,Math.sqrt(maxPixels/(w*h)));
 return {width:Math.max(1,Math.floor(w*scale)),height:Math.max(1,Math.floor(h*scale)),scale};
}
/** Motion is time-based, bounded after backgrounding or stalled frames. */
export function frameStep(last:number|null,now:number){return last===null?1:Math.max(0,Math.min(3,(now-last)/(1000/60)))}
