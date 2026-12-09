export function timelineWindow(total:number,focus:number,size=120){
 const count=Number.isSafeInteger(total)&&total>0?total:15;
 const width=Number.isSafeInteger(size)&&size>0?Math.min(size,500):120;
 const safe=Number.isFinite(focus)?Math.max(0,Math.min(count-1,Math.floor(focus))):0;
 const start=Math.min(Math.max(0,count-width),Math.max(0,safe-Math.floor(width/2)));
 const end=Math.min(count-1,start+width-1);
 return {start,end,total:count,ticks:Array.from({length:end-start+1},(_,i)=>end-i),hasEarlier:start>0,hasLater:end<count-1};
}
