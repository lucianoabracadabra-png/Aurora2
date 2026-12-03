// Reproducible terrain model from legacy polygon geometry. No measured elevations.
export function generateTerrainV2(regions){
 const step=8,W=181,H=136,N=W*H;
 const xy=i=>[(i%W)*step+4,Math.floor(i/W)*step+4];
 const polys=regions.map(z=>({id:z.zoneId,polys:z.path.split(/Z/i).filter(s=>s.trim()).map(s=>[...s.matchAll(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g)].map(m=>[+m[1],+m[2]]))}));
 const inPoly=(x,y,p)=>{let yes=false;for(let i=0,k=p.length-1;i<p.length;k=i++){const [a,b]=p[i],[d,e]=p[k];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)yes=!yes}return yes};
 const land=Array.from({length:N},(_,i)=>{const [x,y]=xy(i);if(y>=1086)return false;const ids=polys.filter(z=>z.polys.reduce((v,p)=>v!==inPoly(x,y,p),false)).map(z=>z.id);return !ids.includes('4')&&ids.some(x=>x.startsWith('3.'))});
 const neighbors=i=>{const x=i%W,y=Math.floor(i/W),a=[];if(x)a.push(i-1);if(x<W-1)a.push(i+1);if(y)a.push(i-W);if(y<H-1)a.push(i+W);return a};
 const coast=Array.from({length:N},(_,i)=>i).filter(i=>land[i]&&(neighbors(i).some(j=>!land[j])||neighbors(i).length<4));
 const dist=new Int32Array(N).fill(-1),queue=[...coast];for(const i of coast)dist[i]=0;
 for(let k=0;k<queue.length;k++)for(const j of neighbors(queue[k]))if(land[j]&&dist[j]<0){dist[j]=dist[queue[k]]+1;queue.push(j)}
 const seeds=[[1120,350,170,100,1700],[1200,390,65,90,1000],[426,818,55,65,3800],[1000,110,120,70,1400],[1066,540,95,110,950],[280,600,80,100,650],[810,700,120,100,480]];
 const elevation=Array.from({length:N},(_,i)=>{if(!land[i])return -1;let [x,y]=xy(i);let relief=seeds.reduce((s,[a,b,sx,sy,h])=>s+h*Math.exp(-((x-a)**2/sx**2+(y-b)**2/sy**2)/2),0);let noise=90*Math.sin(x/37)*Math.cos(y/49)+50*Math.sin((x+y)/19);return Math.max(5,Math.round((relief+110+noise)*Math.min(1,(dist[i]+.15)/9)))});
 const heap=[];const push=v=>{let i=heap.length;heap.push(v);while(i){const p=(i-1)>>1;if(heap[p][0]<=v[0])break;heap[i]=heap[p];i=p}heap[i]=v};const pop=()=>{const out=heap[0],last=heap.pop();if(heap.length){let i=0;while(i*2+1<heap.length){let j=i*2+1;if(j+1<heap.length&&heap[j+1][0]<heap[j][0])j++;if(heap[j][0]>=last[0])break;heap[i]=heap[j];i=j}heap[i]=last}return out};
 const visited=new Uint8Array(N),receiver=new Int32Array(N).fill(-1),outlet=new Int32Array(N).fill(-1),filled=new Float64Array(N),order=[];
 for(const i of coast){visited[i]=1;outlet[i]=i;filled[i]=elevation[i];push([filled[i],i])}
 while(heap.length){const [h,i]=pop();order.push(i);for(const j of neighbors(i)){if(!land[j]||visited[j])continue;visited[j]=1;receiver[j]=i;outlet[j]=outlet[i];filled[j]=Math.max(elevation[j],h+.01);push([filled[j],j])}}
 const accum=new Int32Array(N);for(const i of order)accum[i]=1;for(let k=order.length-1;k>=0;k--){const i=order[k];if(receiver[i]>=0)accum[receiver[i]]+=accum[i]}
 const topOutlets=coast.filter(i=>accum[i]>=55).sort((a,b)=>accum[b]-accum[a]||a-b);const basinIds=new Map(topOutlets.map((i,j)=>[i,'bacia-'+(j+1)]));
 const bands=[{id:'1',min:0,max:99},{id:'2',min:100,max:299},{id:'3',min:300,max:599},{id:'4',min:600,max:999},{id:'5',min:1000,max:1799},{id:'6',min:1800,max:2999},{id:'7',min:3000,max:null}];
 const heightClass=elevation.map(h=>bands.find(b=>h>=b.min&&(b.max===null||h<=b.max))?.id??'1');
 const biome=elevation.map((h,i)=>{let [x,y]=xy(i);return h>=2600?'alpino':y<265&&x>800?'tundra':x<515&&y>680?(dist[i]<3?'estepe':'arido'):x<345&&y>425?'floresta':x>690&&y>610?'floresta':x>980&&y<490?'estepe':x>1010&&y>490?'bosque':dist[i]<2?'litoral':'campos'});
 const runs=values=>{const groups={};for(let y=0;y<H;y++)for(let x=0;x<W;){let i=y*W+x;if(!land[i]||!values[i]){x++;continue}const v=values[i],start=x;while(x<W&&land[y*W+x]&&values[y*W+x]===v)x++;(groups[v]??=[]).push('M'+start*step+','+y*step+'h'+(x-start)*step+'v'+step+'h-'+(x-start)*step+'Z')}return Object.entries(groups).map(([id,d])=>({id,path:d.join('')}))};
 const riverPaths=new Map();let riverEdges=0,uphill=0;for(const i of order){if(receiver[i]<0||accum[i]<30)continue;const j=receiver[i],b=basinIds.get(outlet[i])??'litoral-difuso',a=xy(i),z=xy(j);riverEdges++;if(filled[j]>=filled[i])uphill++;const group=b+'-'+(accum[i]>=120?'principal':'afluente');(riverPaths.get(group)||riverPaths.set(group,[]).get(group)).push('M'+a.join(',')+'L'+z.join(','))}
 const basins=runs(Array.from(outlet,i=>basinIds.get(i)??'')).map(p=>{const i=topOutlets[Number(p.id.split('-')[1])-1];return {...p,outlet:xy(i),cells:accum[i],areaKm2:accum[i]*step*step}});
 return {status:'proposta-editorial',mapId:'mereen_arikaue',gridStep:step,viewBox:[1448,1086],elevationBands:bands,relief:runs(heightClass),vegetation:runs(biome),basins,rivers:[...riverPaths].map(([id,d])=>({id,path:d.join(''),major:id.endsWith('principal')})),stats:{landCells:land.filter(Boolean).length,drainedCells:order.length,coastalOutlets:coast.length,majorBasins:basins.length,riverEdges,nonDescendingFilledEdges:uphill,maxElevation:Math.max(...elevation),filledDepressions:order.filter(i=>filled[i]-elevation[i]>.1).length,unassignedCells:land.filter(Boolean).length-order.length},method:'priority flood with parent drainage; meters and areas modeled, not measured; 8 km cells at editorial fixed scale. Small catchments omitted from basin coloring.'};
}

// Run from repository root: node scripts/generateMereenTerrain.mjs
if(process.argv[1]?.endsWith('generateMereenTerrain.mjs')){const fs=await import('node:fs');const source=fs.readFileSync('src/data/atlasRegionalGeometry.ts','utf8');const g=source.slice(source.indexOf('"mereen_arikaue":')),gs=g.indexOf('"regions":'),ge=g.indexOf('\n    ]',gs);const regions=JSON.parse(g.slice(g.indexOf('[',gs),ge+6));fs.writeFileSync('src/data/mereenTerrainV2.json',JSON.stringify(generateTerrainV2(regions))+'\n')}
