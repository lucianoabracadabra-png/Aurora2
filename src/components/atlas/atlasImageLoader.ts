export const DECODED_ATLAS_IMAGES = new Set<string>();
export const FAILED_ATLAS_IMAGES = new Set<string>();
const INFLIGHT_ATLAS_PRELOADS = new Map<string, Promise<void>>();

export function preloadAndDecodeAtlasImage(url: string): Promise<void> {
  if (!url || typeof Image === 'undefined' || DECODED_ATLAS_IMAGES.has(url)) {
    return Promise.resolve();
  }
  const existing = INFLIGHT_ATLAS_PRELOADS.get(url);
  if (existing) return existing;

  const promise = new Promise<void>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    let settled=false;
    const finish = (ok:boolean) => {
      if(settled)return;
      settled=true; clearTimeout(timeout); img.onload=null; img.onerror=null;
      if(ok){
      FAILED_ATLAS_IMAGES.delete(url);
      DECODED_ATLAS_IMAGES.add(url);
      }else if(!DECODED_ATLAS_IMAGES.has(url)){FAILED_ATLAS_IMAGES.add(url);}
      INFLIGHT_ATLAS_PRELOADS.delete(url);
      resolve();
    };
    const timeout=setTimeout(()=>finish(false),15000);
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(()=>finish(true),()=>finish(img.complete&&img.naturalWidth>0));
      } else {
        finish(true);
      }
    };
    img.onerror = () => finish(false);
    img.src = url;
  });

  INFLIGHT_ATLAS_PRELOADS.set(url, promise);
  return promise;
}

