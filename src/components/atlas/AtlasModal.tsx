import {useDialogFocus} from '../../utils/useDialogFocus';
import {mapKmPerUnit} from '../../data/atlasScale';
import {WorldChronologyPanel} from './WorldChronologyPanel';
import {MereenRegionalMap,MereenMapLegend} from './MereenRegionalMap';
import type {MereenOccupation} from '../../data/mereenCartography';
import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  Compass,
  Map as MapIcon,
  Search,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  ATLAS_DETAILED_MAPS,
  ATLAS_MAP_BORDERLESS_IMAGE_URL,
  ATLAS_MAP_CLEAN_IMAGE_URL,
  ATLAS_MAP_HEIGHT,
  ATLAS_MAP_WIDTH,
  ATLAS_ZONES,
  ATLAS_ZONE_PATHS,
  AtlasDetailedMap,
  AtlasMapZone,
  getDetailedMapForZone,
} from '../../data/atlasMereenData';
import {AtlasDirectory,TerritoryArticle,PlaceArticle,placeById} from './AtlasTerritorialPanels';
import {territoryById,searchTerritories,levelLabel} from '../../data/atlasTerritories';
import './atlasTerritorial.css';
import { useModalLayer } from '../../utils/modalStack';
import { ATLAS_REGIONAL_GEOMETRY } from '../../data/atlasRegionalGeometry';

const DECODED_ATLAS_IMAGES = new Set<string>();
const FAILED_ATLAS_IMAGES = new Set<string>();
const INFLIGHT_ATLAS_PRELOADS = new Map<string, Promise<void>>();

function preloadAndDecodeAtlasImage(url: string): Promise<void> {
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
      }else{FAILED_ATLAS_IMAGES.add(url);}
      INFLIGHT_ATLAS_PRELOADS.delete(url);
      resolve();
    };
    const timeout=setTimeout(()=>finish(false),15000);
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(()=>finish(true),()=>finish(false));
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

export interface AtlasModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedLanguages: string[];
  onToggleLanguage: (lang: string) => void;
  readonly?: boolean;
  initialZoneId?: string;
}

export const AtlasModal: React.FC<AtlasModalProps> = ({
  isOpen,
  onClose,
  selectedLanguages,
  onToggleLanguage,
  readonly = false,
  initialZoneId = '3',
}) => {
  const [activeZoneId, setActiveZoneId] = useState<string>(initialZoneId);
  const [hoveredZoneId, setHoveredZoneId] = useState<string | null>(null);
  const [activeDetailedMapId, setActiveDetailedMapId] = useState<string | null>(null);
  const [showContours, setShowContours] = useState<boolean>(true);
  const [showRegionalContours, setShowRegionalContours] = useState<boolean>(true);
  const [mapMode, setMapMode] = useState<'complete' | 'clean'>('complete');
  const svgId = useId().replace(/:/g, '');
  const [zoneQuery, setZoneQuery] = useState<string>('');
  const [mapZoom, setMapZoom] = useState(1);
  const [view,setView]=useState<'map'|'explore'|'article'|'chronology'>('map');
  const [placeId,setPlaceId]=useState<string|null>(null);
  const [showCircuit,setShowCircuit]=useState(false);
  const [showLanguages,setShowLanguages]=useState(false);
  const [showMacros,setShowMacros]=useState(true);
  const [showRegions,setShowRegions]=useState(true);
  const [mereenMapMode,setMereenMapMode]=useState<'thematic'|'artistic'|'legacy'|'topographic'>('thematic');
  const [mereenPlaces,setMereenPlaces]=useState(true);
  const [mereenNames,setMereenNames]=useState(true);
  const [mereenTrade,setMereenTrade]=useState(false);
  const [topoRelief,setTopoRelief]=useState(true),[topoHydro,setTopoHydro]=useState(true),[topoVegetation,setTopoVegetation]=useState(true),[topoTransport,setTopoTransport]=useState(true),[topoBasins,setTopoBasins]=useState(false);
  const [mereenProposals,setMereenProposals]=useState(false);
  const [mereenOccupation,setMereenOccupation]=useState<'todos'|MereenOccupation>('todos');
  const isMereenRevision=activeDetailedMapId==='mereen_arikaue'&&mereenMapMode!=='legacy';
  const [fullMap,setFullMap]=useState(false);
  const viewportRef=useRef<HTMLDivElement>(null);
  const cameraByMap=useRef(new Map<string,{zoom:number;left:number;top:number}>());
  const previousInitial=useRef<string|null>(null);
  const pointers=useRef(new Map<number,{x:number;y:number}>());
  const gesture=useRef<{distance:number;zoom:number;left:number;top:number;x:number;y:number;moved:boolean}|null>(null);
  const suppressClick=useRef(false);
  const zoomClamp=(z:number)=>Math.max(1,Math.min(5,z));
  const saveCamera=()=>{const v=viewportRef.current;if(v&&v.clientWidth>0)cameraByMap.current.set(activeDetailedMapId||'world',{zoom:mapZoom,left:v.scrollLeft,top:v.scrollTop})};
  const restoreCamera=(id:string)=>{const s=cameraByMap.current.get(id);setMapZoom(s?.zoom||1);window.requestAnimationFrame(()=>{viewportRef.current?.scrollTo(s?.left||0,s?.top||0)})};
  const changeZoom=(z:number)=>{const next=zoomClamp(z);setMapZoom(next);const v=viewportRef.current;if(v)cameraByMap.current.set(activeDetailedMapId||'world',{zoom:next,left:v.scrollLeft,top:v.scrollTop})};
  const pointerDown=(e:React.PointerEvent<HTMLDivElement>)=>{if(e.button!==0&&e.pointerType==='mouse')return;const v=e.currentTarget;pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});const ps=[...pointers.current.values()];gesture.current={distance:ps.length>1?Math.hypot(ps[0].x-ps[1].x,ps[0].y-ps[1].y):0,zoom:mapZoom,left:v.scrollLeft,top:v.scrollTop,x:e.clientX,y:e.clientY,moved:ps.length>1};if(ps.length>1)suppressClick.current=true};
  const pointerMove=(e:React.PointerEvent<HTMLDivElement>)=>{if(!pointers.current.has(e.pointerId)||!gesture.current)return;pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});const g=gesture.current,ps=[...pointers.current.values()];if(ps.length>1&&g.distance>0){g.moved=true;changeZoom(g.zoom*Math.hypot(ps[0].x-ps[1].x,ps[0].y-ps[1].y)/g.distance)}else if(ps.length===1&&Math.hypot(e.clientX-g.x,e.clientY-g.y)>6){g.moved=true;e.currentTarget.scrollLeft=g.left+g.x-e.clientX;e.currentTarget.scrollTop=g.top+g.y-e.clientY}if(g.moved){suppressClick.current=true;try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}}};
  const pointerUp=(e:React.PointerEvent<HTMLDivElement>)=>{pointers.current.delete(e.pointerId);if(!pointers.current.size){gesture.current=null;window.setTimeout(()=>{suppressClick.current=false},0)}};
  const zoneColor=(z:AtlasMapZone)=>showCircuit?z.color:'#d8c9a4';
  const [cameraPhase, setCameraPhase] = useState<'idle' | 'diving' | 'settling'>('idle');
  const [zoomOrigin, setZoomOrigin] = useState<string>('50% 50%');
  const [detailEnterActive, setDetailEnterActive] = useState<boolean>(true);
  const [decodedVersion, setDecodedVersion] = useState<number>(0);

  const diveTimerRef = useRef<number | null>(null);
  const settleTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const { zIndex, isTopLayer } = useModalLayer(isOpen, 80);
  const dialogRef=useRef<HTMLDivElement>(null);
  useDialogFocus(isOpen,dialogRef,isTopLayer);

  const clearTransitionTimers = useCallback(() => {
    if (diveTimerRef.current !== null) {
      window.clearTimeout(diveTimerRef.current);
      diveTimerRef.current = null;
    }
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const ensureImageDecoded = useCallback((url: string) => {
    if (!url || DECODED_ATLAS_IMAGES.has(url)) return;
    void preloadAndDecodeAtlasImage(url).then(() => {
      setDecodedVersion((v) => v + 1);
    });
  }, []);

  const activeMapImageUrl =
    mapMode === 'clean' ? ATLAS_MAP_CLEAN_IMAGE_URL : ATLAS_MAP_BORDERLESS_IMAGE_URL;

  const handleSelectMapMode = (mode: 'complete' | 'clean') => {
    const targetUrl =
      mode === 'clean' ? ATLAS_MAP_CLEAN_IMAGE_URL : ATLAS_MAP_BORDERLESS_IMAGE_URL;
    ensureImageDecoded(targetUrl);
    setMapMode(mode);
    if (mode === 'clean') {
      setShowContours(false);
    } else if (mapMode === 'clean') {
      setShowContours(true);
    }
  };

  useEffect(() => {
    if (!isOpen) {
      clearTransitionTimers();
      setCameraPhase('idle');setDetailEnterActive(true);pointers.current.clear();gesture.current=null;suppressClick.current=false;
      return;
    }
    if (initialZoneId && previousInitial.current!==initialZoneId) {
      previousInitial.current=initialZoneId;
      setActiveZoneId(initialZoneId);setHoveredZoneId(null);setActiveDetailedMapId(null);setMapZoom(1);setCameraPhase('idle');setDetailEnterActive(true);setPlaceId(null);setView('map');
    }
    ensureImageDecoded(ATLAS_MAP_BORDERLESS_IMAGE_URL);
    return () => {clearTransitionTimers();};
  }, [isOpen, initialZoneId, ensureImageDecoded, clearTransitionTimers]);

  useEffect(()=>{if(isOpen){const url=activeDetailedMapId?ATLAS_DETAILED_MAPS.find(m=>m.id===activeDetailedMapId)?.imageUrl:activeMapImageUrl;if(url)ensureImageDecoded(url);const saved=cameraByMap.current.get(activeDetailedMapId||'world');if(saved)requestAnimationFrame(()=>viewportRef.current?.scrollTo(saved.left,saved.top));}},[isOpen,activeDetailedMapId,activeMapImageUrl,ensureImageDecoded]);

  const zonesById = useMemo(
    () => new Map<string, AtlasMapZone>(ATLAS_ZONES.map((z) => [z.id, z])),
    []
  );

  const macrorregions = useMemo(
    () => ATLAS_ZONES.filter((z) => z.isMacrorregionBadge),
    []
  );

  const clickablePolygons = useMemo(
    () => ATLAS_ZONES.filter((z) => !z.isMacrorregionBadge),
    []
  );

  const prefersReducedMotion = useCallback(() => {
    return (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }, []);

  const triggerSettleTransition = useCallback(() => {
    if (prefersReducedMotion()) {
      setCameraPhase('idle');
      setDetailEnterActive(true);
      return;
    }
    setCameraPhase('settling');
    setDetailEnterActive(false);
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = window.requestAnimationFrame(() => {
        setDetailEnterActive(true);
      });
    });
    settleTimerRef.current = window.setTimeout(() => {
      setCameraPhase('idle');
    }, 300);
  }, [prefersReducedMotion]);

  const returnToWorldMap = useCallback(() => {
    clearTransitionTimers();
    saveCamera();
    setActiveDetailedMapId(null);
    setHoveredZoneId(null);
    restoreCamera('world');
    setZoomOrigin('50% 50%');
    triggerSettleTransition();
  }, [clearTransitionTimers, triggerSettleTransition, activeDetailedMapId, mapZoom]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isTopLayer()) {
        e.stopPropagation();
        if (activeDetailedMapId) {
          returnToWorldMap();
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isTopLayer, activeDetailedMapId, onClose, returnToWorldMap]);

  if (!isOpen || typeof document === 'undefined') return null;

  // Keeps component synced when cached images finish decoding
  void decodedVersion;

  const activeZone: AtlasMapZone = zonesById.get(activeZoneId) || ATLAS_ZONES[0];

  const activeDetailedMap: AtlasDetailedMap | null = activeDetailedMapId
    ? ATLAS_DETAILED_MAPS.find((m) => m.id === activeDetailedMapId) || null
    : null;

  const detailedGeometry = activeDetailedMap
    ? ATLAS_REGIONAL_GEOMETRY[activeDetailedMap.id]
    : undefined;
  const detailedMapForActiveZone = getDetailedMapForZone(activeZone.id);

  const hoveredZone: AtlasMapZone | null = hoveredZoneId
    ? zonesById.get(hoveredZoneId) || null
    : null;

  const currentStageImageUrl = activeDetailedMap
    ? activeDetailedMap.imageUrl
    : activeMapImageUrl;
  const isCurrentImageDecoded = DECODED_ATLAS_IMAGES.has(currentStageImageUrl);

  const matchingZones=zoneQuery.trim()?searchTerritories(zoneQuery).map(t=>t.sourceZone):[];
  const activeTerritory=territoryById.get(activeZone.id)!;
  const sortedDetailedRegions = detailedGeometry
    ? [...detailedGeometry.regions].sort((a, b) => {
        const priority = (id: string) =>
          id === activeZoneId ? 2 : id === hoveredZoneId ? 1 : 0;
        return priority(a.zoneId) - priority(b.zoneId);
      })
    : [];

  const switchDetailedMapDirect = (dm: AtlasDetailedMap) => {
    clearTransitionTimers();
    ensureImageDecoded(dm.imageUrl);
    saveCamera();
    setActiveDetailedMapId(dm.id);
    setActiveZoneId(dm.macroIds[0] || dm.zoneIds[0]);
    setHoveredZoneId(null);
    restoreCamera(dm.id);
    setZoomOrigin('50% 50%');
    triggerSettleTransition();
  };

  const openDetailedMapForZone = (zoneId: string) => {
    const detail = getDetailedMapForZone(zoneId);
    setActiveZoneId(zoneId);
    setPlaceId(null);setView('map');
    setHoveredZoneId(null);
    if (!detail) return;
    if(activeDetailedMapId===detail.id){restoreCamera(detail.id);return;}
    saveCamera();

    clearTransitionTimers();
    ensureImageDecoded(detail.imageUrl);

    const targetZone = zonesById.get(zoneId) || activeZone;
    const focusZone =
      targetZone?.pin ||
      zonesById.get(targetZone?.macrorregionId || '')?.pin || {
        x: ATLAS_MAP_WIDTH / 2,
        y: ATLAS_MAP_HEIGHT / 2,
      };
    const originX = Math.max(8, Math.min(92, (focusZone.x / ATLAS_MAP_WIDTH) * 100));
    const originY = Math.max(10, Math.min(90, (focusZone.y / ATLAS_MAP_HEIGHT) * 100));
    const originCss = `${originX.toFixed(2)}% ${originY.toFixed(2)}%`;

    if (activeDetailedMapId || prefersReducedMotion()) {
      setActiveDetailedMapId(detail.id);
      restoreCamera(detail.id);
      setZoomOrigin(originCss);
      triggerSettleTransition();
      return;
    }

    // Targeted World-to-Region camera zoom-in, keeping skeleton geometry locked
    setMapZoom(1);
    setZoomOrigin(originCss);
    setCameraPhase('diving');

    diveTimerRef.current = window.setTimeout(() => {
      setActiveDetailedMapId(detail.id);
      restoreCamera(detail.id);
      triggerSettleTransition();
    }, 240);
  };

  const activateZone = (zoneId:string) => {
    if(suppressClick.current)return;
    setActiveZoneId(zoneId);setPlaceId(null);
  };
  const selectArticle=(id:string)=>{if(view==='map')saveCamera();setFullMap(false);setActiveZoneId(id);setPlaceId(null);setView('article')};
  const selectPlace=(id:string)=>{if(view==='map')saveCamera();setFullMap(false);setPlaceId(id);setView('article')};
  const locateTerritory=()=>{setView('map');restoreCamera(activeDetailedMapId||'world');const detail=getDetailedMapForZone(activeZone.id);if(detail&&activeDetailedMapId!==detail.id)openDetailedMapForZone(activeZone.id);else if(!detail&&activeDetailedMapId)returnToWorldMap()};
  const handleZoneHover=(id:string|null)=>setHoveredZoneId(id);
  const selectMapZone=(id:string)=>activateZone(id);
  const onZoneKeyDown = (event: React.KeyboardEvent<SVGElement>, zoneId: string) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      activateZone(zoneId);
    }
  };

  const knowsZoneLanguage = (zone: AtlasMapZone) => {
    if (!showLanguages) return false;
    if (zone.languageRoot && selectedLanguages.includes(zone.languageRoot)) return true;
    return zone.dialects.some((d) => selectedLanguages.includes(d));
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200 cosmic-overlay cosmic-legacy-dialog atlas-overlay"
      style={{ zIndex }}
      ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Atlas do Mundo Conhecido" data-cosmic-theme="amber"
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget && isTopLayer()) {
          onClose();
        }
      }}
    >
      <div
        className="atlas-workspace bg-[#07050f] border border-amber-500/30 rounded-2xl sm:rounded-[2rem] w-full max-w-[1440px] max-h-[94dvh] flex flex-col shadow-[0_24px_80px_rgba(0,0,0,0.95)] overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="cosmic-dialog-header px-4 py-3 sm:px-6 sm:py-3.5 border-b border-white/10 bg-gradient-to-r from-amber-500/10 via-violet-500/5 to-transparent flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="cosmic-dialog-icon w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-amber-300 shrink-0">
              <Compass size={18} />
            </div>
            <div className="min-w-0">
              <h3 className="cosmic-dialog-title font-bold text-sm sm:text-base text-white truncate">
                Atlas do Mundo Conhecido
              </h3>
              <p className="text-[11px] text-white/55 truncate">
                Territórios, povos, cultura e circulação
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="cosmic-close w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer shrink-0"
            title="Fechar Atlas" aria-label="Fechar Atlas"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="atlas-navigation" aria-label="Perspectivas do Atlas">{(['map','explore','article','chronology'] as const).map(v=><button type="button" key={v} aria-pressed={view===v} onClick={()=>{if(view==='map')saveCamera();setView(v);if(v!=='map')setFullMap(false);if(v==='map')restoreCamera(activeDetailedMapId||'world')}}>{v==='map'?'Mapa':v==='explore'?'Explorar':v==='chronology'?'Cronologia':'Verbete'}</button>)}</nav>
        {/* Body */}
        <div className="atlas-body p-3.5 sm:p-5 overflow-y-auto custom-scrollbar flex-1 flex flex-col gap-5">
          {/* Primary Viewport: Map First (left) + Structured Verbete (right) */}
          {view==='chronology'&&<WorldChronologyPanel/>}
          <div className={view==='chronology'?'hidden':'grid grid-cols-1 xl:grid-cols-12 gap-4 items-start'}>
            {/* Left: Map Canvas FIRST, then Controls Toolbar below */}
            <div className={`atlas-map-shell flex flex-col gap-3 ${fullMap?'xl:col-span-12':'xl:col-span-8'} ${view!=='map'?'atlas-mobile-hidden':''}`}>
              {/* 1. Interactive Map Canvas — Skeleton Geometry Locked Across Loads */}
              <div
                className={`atlas-map-stage ${fullMap?'atlas-expanded-stage':''} relative rounded-2xl border border-amber-500/30 bg-[#09070f] overflow-hidden shadow-[0_12px_40px_rgba(0,0,0,0.85)] w-full`}
                style={{ aspectRatio: `${ATLAS_MAP_WIDTH} / ${ATLAS_MAP_HEIGHT}` }}
              >
                {/* Floating Top Return & Title Bar inside Detailed Map (outside scroll layer, zero layout shift) */}
                {activeDetailedMap && (
                  <div className="pointer-events-none absolute top-2.5 inset-x-2.5 z-20 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={returnToWorldMap}
                      className="pointer-events-auto px-3 py-1.5 rounded-xl bg-black/90 hover:bg-amber-500/25 border border-amber-400/50 text-amber-200 text-xs font-bold flex items-center gap-1.5 shadow-lg transition-colors cursor-pointer"
                    >
                      <ArrowLeft size={14} />
                      <span>Voltar ao Mapa-Múndi</span>
                    </button>

                    <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/85 border border-white/15 text-[11px] text-amber-100/90 font-semibold shadow-lg">
                      <MapIcon size={12} className="text-amber-300 shrink-0" />
                      <span className="truncate">{activeDetailedMap.title}</span>
                    </div>
                  </div>
                )}

                {/* In-Frame Cartographic Shimmer Skeleton (preserves full stage dimensions while decoding) */}
                {(!isMereenRevision && !isCurrentImageDecoded && !FAILED_ATLAS_IMAGES.has(currentStageImageUrl) && cameraPhase !== 'diving') && (
                  <div
                    role="status" aria-live="polite"
                    className="pointer-events-none absolute inset-0 z-10 overflow-hidden bg-[#0c0913] flex items-center justify-center"
                  >
                    <div
                      className="absolute inset-0 opacity-60"
                      style={{
                        background:
                          'radial-gradient(circle at 50% 48%, rgba(245, 158, 11, 0.12), rgba(139, 92, 246, 0.06) 45%, transparent 72%)',
                      }}
                    />
                    <div
                      className="absolute inset-y-0 w-1/2 animate-atlas-shimmer opacity-40"
                      style={{
                        background:
                          'linear-gradient(90deg, transparent, rgba(245, 158, 11, 0.14), rgba(255, 255, 255, 0.08), transparent)',
                      }}
                    />
                    <div className="relative flex items-center gap-2 px-3.5 py-2 rounded-xl border border-amber-400/25 bg-black/75 text-amber-200/85 text-xs font-semibold shadow-lg">
                      <Compass size={15} className="text-amber-300 animate-spin" />
                      <span>Carregando cartografia...</span>
                    </div>
                  </div>
                )}

                {!isMereenRevision&&FAILED_ATLAS_IMAGES.has(currentStageImageUrl)&&<div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-[#0b0816]"><p role="alert">Não foi possível carregar o mapa.</p><button type="button" className="atlas-link" onClick={()=>{FAILED_ATLAS_IMAGES.delete(currentStageImageUrl);ensureImageDecoded(currentStageImageUrl);setDecodedVersion(v=>v+1)}}>Tentar novamente</button></div>}
                {/* Scrollable Zoom Viewport */}
                <div ref={viewportRef} className="atlas-viewport absolute inset-0 overflow-auto custom-scrollbar flex bg-[#09070f]" onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerUp} onPointerLeave={e=>{if(!e.currentTarget.hasPointerCapture(e.pointerId))pointerUp(e)}} onScroll={e=>{const v=e.currentTarget;if(v.clientWidth)cameraByMap.current.set(activeDetailedMapId||'world',{zoom:mapZoom,left:v.scrollLeft,top:v.scrollTop})}} onClickCapture={e=>{if(suppressClick.current){e.stopPropagation();e.preventDefault()}}} onWheel={e=>{if(e.ctrlKey||e.metaKey)changeZoom(mapZoom-e.deltaY*.005)}}>
                  {activeDetailedMap ? (
                    <div
                      className="relative shrink-0 will-change-transform"
                      style={{
                        aspectRatio: `${detailedGeometry?.width || 1448} / ${detailedGeometry?.height || 1086}`,
                        margin: mapZoom>1?'0':'auto',
                        ...(mapZoom > 1
                          ? { width: `${mapZoom * 100}%` }
                          : { height: '100%', width: 'auto', maxWidth: '100%' }),
                        transformOrigin: '50% 50%',
                        transform:
                          cameraPhase === 'settling'
                            ? detailEnterActive
                              ? 'scale3d(1, 1, 1)'
                              : 'scale3d(1.12, 1.12, 1)'
                            : 'scale3d(1, 1, 1)',
                        opacity:
                          cameraPhase === 'settling'
                            ? detailEnterActive
                              ? 1
                              : 0
                            : 1,
                        transition:
                          cameraPhase === 'settling'
                            ? 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1), opacity 220ms ease-out'
                            : undefined,
                      }}
                    >
                      {isMereenRevision?<MereenRegionalMap showBasins={topoBasins} topographic={mereenMapMode==='topographic'} showRelief={topoRelief} showHydro={topoHydro} showVegetation={topoVegetation} showTransport={topoTransport} showTrade={mereenTrade} showProposals={mereenProposals} artistic={mereenMapMode==='artistic'} zoom={mapZoom} showRegions={showRegions} showPlaces={mereenPlaces} showNames={mereenNames} occupation={mereenOccupation} onPlace={id=>{setActiveZoneId('3');selectPlace(id)}} onAri={()=>selectArticle('4')}/>:<>
                      <img
                        src={activeDetailedMap.imageUrl}
                        alt={activeDetailedMap.title}
                        decoding="async"
                        onError={()=>{FAILED_ATLAS_IMAGES.add(activeDetailedMap.imageUrl);setDecodedVersion(v=>v+1)}}
                        onLoad={() => {
                          if (!DECODED_ATLAS_IMAGES.has(activeDetailedMap.imageUrl)) {
                            DECODED_ATLAS_IMAGES.add(activeDetailedMap.imageUrl);
                            setDecodedVersion((v) => v + 1);
                          }
                        }}
                        className={`w-full h-full block select-none contrast-[1.03] transition-opacity duration-200 ${
                          isCurrentImageDecoded ? 'opacity-100' : 'opacity-0'
                        }`}
                        draggable={false}
                      />

                      {/* Áreas territoriais, não círculos sobre os cartuchos. */}
                      {showRegions && detailedGeometry && (
                        <svg
                          viewBox={`0 0 ${detailedGeometry.width} ${detailedGeometry.height}`}
                          preserveAspectRatio="none"
                          className="absolute inset-0 w-full h-full select-none"
                          role="group"
                          aria-label={`Regiões interativas: ${activeDetailedMap.title}`}
                        >
                          {detailedGeometry.regions.map(({ zoneId, path }) => {
                            const zone = zonesById.get(zoneId);
                            if (!zone) return null;
                            const selected = activeZoneId === zoneId;
                            const hovered = hoveredZoneId === zoneId;
                            return (
                              <path
                                key={zoneId}
                                d={path}
                                fill={zoneColor(zone)}
                                fillRule="evenodd"
                                fillOpacity={
                                  showRegionalContours
                                    ? showCircuit&&!selected&&!hovered?0.15:selected
                                      ? 0.18
                                      : hovered
                                        ? 0.1
                                        : 0
                                    : hovered
                                      ? 0.06
                                      : 0
                                }
                                pointerEvents="fill"
                                className="cursor-pointer transition-[fill-opacity] duration-150 focus-visible:outline-none"
                                role="button"
                                tabIndex={0}
                                aria-label={`${zone.code} ${zone.name}`}
                                aria-pressed={selected}
                                onMouseEnter={() => handleZoneHover(zoneId)}
                                onMouseLeave={() => handleZoneHover(null)}
                                onFocus={() => handleZoneHover(zoneId)}
                                onBlur={() => handleZoneHover(null)}
                                onClick={(event) => {
                                  event.stopPropagation();
                                  setActiveZoneId(zoneId);
                                }}
                                onKeyDown={(event) => onZoneKeyDown(event, zoneId)}
                              >
                                <title>{`${zone.code} · ${zone.name}`}</title>
                              </path>
                            );
                          })}
                          {/* Estados em destaque por último; contornos nunca capturam cliques. */}
                          {showRegionalContours && (
                            <g pointerEvents="none" fill="none" strokeLinejoin="round" strokeLinecap="round">
                              {sortedDetailedRegions.map(({ zoneId, path }) => {
                                const zone = zonesById.get(zoneId);
                                if (!zone) return null;
                                const selected = activeZoneId === zoneId;
                                const hovered = hoveredZoneId === zoneId;
                                const filter = selected
                                  ? `drop-shadow(0 0 6px ${zone.color})`
                                  : undefined;
                                return (
                                  <g key={zoneId} style={filter ? { filter } : undefined}>
                                    <path
                                      d={path}
                                      stroke="#241B14"
                                      strokeOpacity={selected ? 0.85 : hovered ? 0.78 : 0.28}
                                      strokeWidth={selected ? 3.6 : hovered ? 3.0 : 1.8}
                                      vectorEffect="non-scaling-stroke"
                                    />
                                    <path
                                      d={path}
                                      stroke={zoneColor(zone)}
                                      strokeOpacity={selected ? 1 : hovered ? 0.92 : 0.38}
                                      strokeWidth={selected ? 2.3 : hovered ? 1.8 : 1.0}
                                      vectorEffect="non-scaling-stroke"
                                    />
                                  </g>
                                );
                              })}
                            </g>
                          )}
                        </svg>
                      )}
                      </>}
                    </div>
                  ) : (
                    <div
                      className="relative shrink-0 will-change-transform"
                      style={{
                        aspectRatio: `${ATLAS_MAP_WIDTH} / ${ATLAS_MAP_HEIGHT}`,
                        width: mapZoom > 1 ? `${mapZoom * 100}%` : '100%',
                        margin: mapZoom>1?'0':'auto',
                        transformOrigin: cameraPhase === 'diving' ? zoomOrigin : '50% 50%',
                        transform:
                          cameraPhase === 'diving'
                            ? 'scale3d(2.15, 2.15, 1)'
                            : cameraPhase === 'settling' && !detailEnterActive
                              ? 'scale3d(0.95, 0.95, 1)'
                              : 'scale3d(1, 1, 1)',
                        opacity:
                          cameraPhase === 'diving'
                            ? 0.25
                            : cameraPhase === 'settling'
                              ? detailEnterActive
                                ? 1
                                : 0
                              : 1,
                        transition:
                          cameraPhase === 'diving'
                            ? 'transform 240ms cubic-bezier(0.32, 0, 0.2, 1), opacity 220ms ease-in'
                            : cameraPhase === 'settling'
                              ? 'transform 240ms cubic-bezier(0.16, 1, 0.3, 1), opacity 200ms ease-out'
                              : undefined,
                      }}
                    >
                      <img
                        src={activeMapImageUrl}
                        alt={
                          mapMode === 'clean'
                            ? 'Mapa Ilustrado limpo sem legendas do Atlas Geocultural e Linguístico de Mereen'
                            : 'Mapa Ilustrado completo do Atlas Geocultural e Linguístico de Mereen'
                        }
                        decoding="async"
                        onError={()=>{FAILED_ATLAS_IMAGES.add(activeMapImageUrl);setDecodedVersion(v=>v+1)}}
                        onLoad={() => {
                          if (!DECODED_ATLAS_IMAGES.has(activeMapImageUrl)) {
                            DECODED_ATLAS_IMAGES.add(activeMapImageUrl);
                            setDecodedVersion((v) => v + 1);
                          }
                        }}
                        className={`w-full h-full block select-none contrast-[1.03] transition-opacity duration-200 ${
                          isCurrentImageDecoded ? 'opacity-100' : 'opacity-0'
                        }`}
                        draggable={false}
                      />

                      {/* Camada vetorial separada da arte original. Coordenadas nativas 1672 × 941. */}
                      <svg
                        viewBox={`0 0 ${ATLAS_MAP_WIDTH} ${ATLAS_MAP_HEIGHT}`}
                        className="absolute inset-0 w-full h-full select-none"
                        role="group"
                        aria-label="Zonas interativas do atlas de Mereen"
                      >
                        <defs>
                          {macrorregions.map((macro) => (
                            <clipPath key={macro.id} id={`${svgId}-macro-${macro.id}`}>
                              <path d={ATLAS_ZONE_PATHS[macro.id]} clipRule="evenodd" />
                            </clipPath>
                          ))}
                        </defs>

                        {/* 1. Regiões principais: destaque nítido sem filtros pesados no hover. */}
                        {showMacros && macrorregions.map((zone) => {
                          const selected = activeZoneId === zone.id;
                          const hovered = hoveredZoneId === zone.id;
                          const parent =
                            activeZone.macrorregionId === zone.id && activeZoneId !== zone.id;

                          const strokeOpacity = selected
                            ? 1
                            : hovered
                              ? 0.9
                              : parent
                                ? 0.38
                                : 0.24;

                          const haloOpacity = selected
                            ? 0.85
                            : hovered
                              ? 0.72
                              : parent
                                ? 0.42
                                : 0.28;

                          const neonFilter = selected
                            ? `drop-shadow(0 0 6px ${zone.color})`
                            : undefined;

                          return (
                            <g
                              key={`macro-${zone.id}`}
                              className="cursor-pointer outline-none"
                              onMouseEnter={() => handleZoneHover(zone.id)}
                              onMouseLeave={() => handleZoneHover(null)}
                              onClick={() => selectMapZone(zone.id)}
                              
                            >
                              <title>{`${zone.code} · ${zone.name}${getDetailedMapForZone(zone.id) ? '' : ''}`}</title>
                              <path
                                d={ATLAS_ZONE_PATHS[zone.id]}
                                fillRule="evenodd"
                                fill={zoneColor(zone)}
                                fillOpacity={
                                  showContours
                                    ? showCircuit&&!selected&&!hovered?0.15:selected
                                      ? 0.14
                                      : hovered
                                        ? 0.09
                                        : 0
                                    : hovered
                                      ? 0.06
                                      : 0
                                }
                                stroke="none"
                                pointerEvents="fill"
                                className="transition-[fill-opacity] duration-150"
                              />
                              {showContours && (
                                <g
                                  pointerEvents="none"
                                  fill="none"
                                  strokeLinejoin="round"
                                  strokeLinecap="round"
                                  style={neonFilter ? { filter: neonFilter } : undefined}
                                >
                                  <path
                                    d={ATLAS_ZONE_PATHS[zone.id]}
                                    stroke="#241B14"
                                    strokeOpacity={haloOpacity}
                                    strokeWidth={selected ? 3.8 : hovered ? 3.0 : 2.0}
                                    vectorEffect="non-scaling-stroke"
                                  />
                                  <path
                                    d={ATLAS_ZONE_PATHS[zone.id]}
                                    stroke={zoneColor(zone)}
                                    strokeOpacity={strokeOpacity}
                                    strokeWidth={selected ? 2.4 : hovered ? 1.85 : 1.05}
                                    vectorEffect="non-scaling-stroke"
                                  />
                                </g>
                              )}
                            </g>
                          );
                        })}

                        {/* 2. Micro-regiões / subdivisões: recortadas pela região-mãe. */}
                        {showRegions && clickablePolygons.map((zone) => {
                          const selected = activeZoneId === zone.id;
                          const hovered = hoveredZoneId === zone.id;
                          const siblingOfActive =
                            activeZone.macrorregionId === zone.macrorregionId &&
                            !selected &&
                            !hovered;
                          const hasKnowledge = knowsZoneLanguage(zone);

                          const showSubBorder =
                            showContours && (selected || hovered || siblingOfActive);

                          const neonFilter = selected
                            ? `drop-shadow(0 0 6px ${zone.color})`
                            : undefined;

                          return (
                            <g
                              key={`zone-${zone.id}`}
                              clipPath={`url(#${svgId}-macro-${zone.macrorregionId})`}
                              className="cursor-pointer outline-none"
                              role="button"
                              tabIndex={0}
                              aria-label={`${zone.code} ${zone.name}`}
                              aria-pressed={selected}
                              onFocus={() => handleZoneHover(zone.id)}
                              onBlur={() => handleZoneHover(null)}
                              onMouseEnter={() => handleZoneHover(zone.id)}
                              onMouseLeave={() => handleZoneHover(null)}
                              onClick={() => selectMapZone(zone.id)}
                              
                              onKeyDown={(event) => onZoneKeyDown(event, zone.id)}
                            >
                              <title>{`${zone.code} · ${zone.name}`}</title>
                              <path
                                d={ATLAS_ZONE_PATHS[zone.id]}
                                fill={zoneColor(zone)}
                                fillOpacity={
                                  showContours
                                    ? selected
                                      ? 0.18
                                      : hovered
                                        ? 0.11
                                        : 0
                                    : hovered
                                      ? 0.06
                                      : 0
                                }
                                stroke="none"
                                pointerEvents="fill"
                                className="transition-[fill-opacity] duration-150"
                              />
                              {showSubBorder && (
                                <g
                                  pointerEvents="none"
                                  fill="none"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  style={neonFilter ? { filter: neonFilter } : undefined}
                                >
                                  <path
                                    d={ATLAS_ZONE_PATHS[zone.id]}
                                    stroke="#241B14"
                                    strokeOpacity={selected ? 0.85 : hovered ? 0.78 : 0.28}
                                    strokeWidth={selected ? 3.6 : hovered ? 3.0 : 1.8}
                                    vectorEffect="non-scaling-stroke"
                                  />
                                  <path
                                    d={ATLAS_ZONE_PATHS[zone.id]}
                                    stroke={zoneColor(zone)}
                                    strokeOpacity={selected ? 1 : hovered ? 0.92 : 0.24}
                                    strokeWidth={selected ? 2.3 : hovered ? 1.8 : 1.0}
                                    strokeDasharray={selected ? undefined : '5 3'}
                                    vectorEffect="non-scaling-stroke"
                                  />
                                </g>
                              )}
                              {showLanguages && hasKnowledge && (
                                <circle
                                  cx={zone.pin.x}
                                  cy={zone.pin.y}
                                  r={18}
                                  fill="none"
                                  stroke="#F2DCA5"
                                  strokeOpacity={0.8}
                                  strokeWidth={1.2}
                                  strokeDasharray="2 3"
                                  vectorEffect="non-scaling-stroke"
                                  pointerEvents="none"
                                />
                              )}
                            </g>
                          );
                        })}

                        {/* 3. Medalhões: hotspots clicáveis (2x clique no número abre mapa detalhado) */}
                        {showMacros && macrorregions.map((macro) => {
                          const selected = activeZoneId === macro.id;
                          const hovered = hoveredZoneId === macro.id;
                          const known = knowsZoneLanguage(macro);
                          const showRing = showContours && (selected || hovered || known);
                          const hasDetailedMap = Boolean(getDetailedMapForZone(macro.id));
                          const emblemFilter = selected
                            ? `drop-shadow(0 0 6px ${macro.color})`
                            : undefined;
                          return (
                            <g
                              key={`emblem-${macro.id}`}
                              className="cursor-pointer outline-none"
                              role="button"
                              tabIndex={0}
                              aria-label={`${macro.code} ${macro.name}`}
                              aria-pressed={selected}
                              onFocus={() => handleZoneHover(macro.id)}
                              onBlur={() => handleZoneHover(null)}
                              onMouseEnter={() => handleZoneHover(macro.id)}
                              onMouseLeave={() => handleZoneHover(null)}
                              onClick={(event) => {
                                event.stopPropagation();
                                selectMapZone(macro.id);
                              }}
                              
                              onKeyDown={(event) => onZoneKeyDown(event, macro.id)}
                            >
                              <circle
                                cx={macro.pin.x}
                                cy={macro.pin.y}
                                r={36}
                                fill="transparent"
                                pointerEvents="all"
                              />
                              {showRing && (
                                <circle
                                  cx={macro.pin.x}
                                  cy={macro.pin.y}
                                  r={39}
                                  fill="none"
                                  stroke={selected || hovered ? macro.color : '#F2DCA5'}
                                  strokeOpacity={selected ? 1 : hovered ? 0.9 : 0.7}
                                  strokeWidth={selected ? 2.2 : hovered ? 1.8 : 1.3}
                                  strokeDasharray={selected || hovered ? undefined : '2 3'}
                                  vectorEffect="non-scaling-stroke"
                                  pointerEvents="none"
                                  style={emblemFilter ? { filter: emblemFilter } : undefined}
                                />
                              )}
                              <title>{`${macro.code} · ${macro.name} — ${macro.subtitle}${hasDetailedMap ? '' : ''}`}</title>
                            </g>
                          );
                        })}
                        {showLanguages&&<g pointerEvents="none">{macrorregions.map(z=><text key={'language-'+z.id} x={z.pin.x} y={z.pin.y+55} fill="#fff4d6" stroke="#18121b" strokeWidth={3} paintOrder="stroke" fontSize={18} textAnchor="middle">{z.languageRoot||'Iakaré'}</text>)}</g>}
                      </svg>
                    </div>
                  )}
                </div>

                {/* Live Hover / Selection HUD overlay on map (pinned outside scroll layer) */}
                <div className="pointer-events-none absolute bottom-2.5 inset-x-2.5 z-20 flex items-center justify-between gap-2">
                  <div className="px-3 py-1.5 rounded-xl bg-black/88 border border-amber-400/35 text-xs text-white shadow-lg flex items-center gap-2 max-w-full">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: (hoveredZone || activeZone).color }}
                    />
                    <span className="font-mono font-bold text-amber-300 shrink-0 tabular-nums">
                      {(hoveredZone || activeZone).code}
                    </span>
                    <span className="font-semibold truncate">
                      {(hoveredZone || activeZone).name}
                    </span>
                    <span className="hidden sm:inline text-white/55 truncate">
                      — {(hoveredZone || activeZone).subtitle}
                    </span>
                    {!activeDetailedMap && getDetailedMapForZone((hoveredZone || activeZone).id) && (
                      <span className="hidden md:inline text-[10px] text-amber-300/80 font-medium whitespace-nowrap shrink-0">
                        · Explorar mapa regional
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* 2. Controls Bar BELOW the Map (Search, Map Mode, Contours, Zoom + Mapas Detalhados) */}
              <div className="rounded-xl border border-white/10 bg-white/[0.025] p-2.5 flex flex-col gap-2">
                {activeDetailedMap ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={returnToWorldMap}
                          className="px-2.5 py-1.5 rounded-lg border border-white/15 bg-black/45 hover:bg-white/10 text-[11px] font-bold text-white flex items-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <ArrowLeft size={12} />
                          <span>Mapa-Múndi</span>
                        </button>

                        {activeDetailedMap.hotspots.map((hotspot) => {
                          const isSelected = activeZoneId === hotspot.zoneId;
                          return (
                            <button
                              key={`sub-pill-${hotspot.zoneId}`}
                              type="button"
                              onClick={() => setActiveZoneId(hotspot.zoneId)}
                              className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors ${
                                isSelected
                                  ? 'bg-amber-500/25 border-amber-400/70 text-amber-200'
                                  : 'bg-white/[0.03] border-white/10 text-white/70 hover:text-white hover:bg-white/10'
                              }`}
                            >
                              {hotspot.label}
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() => setMapZoom((z) => zoomClamp(z + (z>=5?-4:.5)))}
                        className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          mapZoom > 1
                            ? 'bg-amber-500/20 border-amber-400/45 text-amber-200'
                            : 'bg-white/[0.03] border-white/10 text-white/70 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        {mapZoom > 1 ? <ZoomOut size={13} /> : <ZoomIn size={13} />}
                        <span className="font-mono tabular-nums">
                          {mapZoom.toFixed(1)}×
                        </span>
                      </button>
                    </div>

                    <button
                      type="button"
                      aria-pressed={showRegionalContours}
                      onClick={() => setShowRegionalContours((prev) => !prev)}
                      className={`self-start px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors ${
                        showRegionalContours
                          ? 'bg-amber-500/15 border-amber-400/40 text-amber-200'
                          : 'bg-white/[0.03] border-white/10 text-white/55 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      {showRegionalContours ? 'Contornos: ativos' : 'Contornos: ocultos'}
                    </button>

                    {/* Seletor rápido entre os 5 mapas regionais detalhados */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-white/10">
                      <span className="text-[10px] uppercase font-bold text-white/40 tracking-wider mr-1">
                        Mapas Regionais:
                      </span>
                      {ATLAS_DETAILED_MAPS.map((dm) => {
                        const isCur = dm.id === activeDetailedMap.id;
                        return (
                          <button
                            key={`switch-${dm.id}`}
                            type="button"
                            
                            onClick={() => switchDetailedMapDirect(dm)}
                            className={`px-2 py-1 rounded-md border text-[10px] font-semibold cursor-pointer transition-colors ${
                              isCur
                                ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                                : 'bg-black/35 border-white/10 text-white/55 hover:text-white hover:border-white/25'
                            }`}
                          >
                            {dm.shortLabel}
                          </button>
                        );
                      })}
                    </div>
                  </>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Search */}
                    <div className="relative flex-1 min-w-[200px]">
                      <Search
                        size={13}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none"
                      />
                      <input
                        type="text"
                        value={zoneQuery}
                        onChange={(e) => setZoneQuery(e.target.value)}
                        placeholder="Buscar território, povo, ofício..."
                        className="w-full bg-black/50 border border-white/10 focus:border-amber-400/50 rounded-lg pl-8 pr-7 py-1.5 text-xs text-white placeholder:text-white/30 outline-none"
                      />
                      {zoneQuery && (
                        <button
                          type="button"
                          onClick={() => setZoneQuery('')}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-white/40 hover:text-white cursor-pointer"
                          title="Limpar busca"
                        >
                          <X size={12} />
                        </button>
                      )}
                    </div>

                    {/* Map Base Toggle: Mapa completo / Mapa limpo */}
                    <div
                      role="group"
                      aria-label="Estilo do mapa"
                      className="inline-flex items-center rounded-lg border border-white/10 bg-black/40 p-0.5 shrink-0"
                    >
                      <button
                        type="button"
                        aria-pressed={mapMode === 'complete'}
                        onMouseEnter={() => ensureImageDecoded(ATLAS_MAP_BORDERLESS_IMAGE_URL)}
                        onClick={() => handleSelectMapMode('complete')}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          mapMode === 'complete'
                            ? 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
                            : 'text-white/60 hover:text-white border border-transparent'
                        }`}
                        title="Mapa com legendas numéricas das regiões"
                      >
                        Mapa completo
                      </button>
                      <button
                        type="button"
                        aria-pressed={mapMode === 'clean'}
                        onMouseEnter={() => ensureImageDecoded(ATLAS_MAP_CLEAN_IMAGE_URL)}
                        onClick={() => handleSelectMapMode('clean')}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          mapMode === 'clean'
                            ? 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
                            : 'text-white/60 hover:text-white border border-transparent'
                        }`}
                        title="Mapa limpo sem legendas (desativa contornos automaticamente)"
                      >
                        Mapa limpo
                      </button>
                    </div>

                    {/* Contornos Toggle */}
                    <button
                      type="button"
                      aria-pressed={showContours}
                      onClick={() => setShowContours((prev) => !prev)}
                      className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        showContours
                          ? 'bg-amber-500/15 border-amber-400/40 text-amber-200'
                          : 'bg-white/[0.03] border-white/10 text-white/55 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      {showContours ? 'Contornos: ativos' : 'Contornos: ocultos'}
                    </button>

                    {/* Detailed Map Quick Open for selected region */}
                    {detailedMapForActiveZone && (
                      <button
                        type="button"
                        
                        onClick={() => openDetailedMapForZone(activeZone.id)}
                        className="px-2.5 py-1.5 rounded-lg border border-amber-400/50 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 text-[11px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        title="Explorar mapa regional"
                      >
                        <MapIcon size={13} />
                        <span>Mapa Detalhado</span>
                      </button>
                    )}

                    {/* Zoom Toggle */}
                    <button
                      type="button"
                      onClick={() => setMapZoom((z) => zoomClamp(z + (z>=5?-4:.5)))}
                      className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        mapZoom > 1
                          ? 'bg-amber-500/20 border-amber-400/45 text-amber-200'
                          : 'bg-white/[0.03] border-white/10 text-white/70 hover:text-white hover:bg-white/10'
                      }`}
                      title={
                        mapZoom > 1
                          ? 'Reduzir zoom do mapa'
                          : 'Ampliar mapa'
                      }
                    >
                      {mapZoom > 1 ? <ZoomOut size={13} /> : <ZoomIn size={13} />}
                      <span className="font-mono tabular-nums">
                        {mapZoom.toFixed(1)}×
                      </span>
                    </button>
                  </div>
                )}

                <div className="atlas-toolbar"><button type="button" onClick={()=>changeZoom(mapZoom-.25)} aria-label="Reduzir zoom"><ZoomOut size={16}/></button><input type="range" min={1} max={5} step={.05} value={mapZoom} onChange={e=>changeZoom(Number(e.target.value))} aria-label="Zoom cartográfico"/><button type="button" onClick={()=>changeZoom(mapZoom+.25)} aria-label="Ampliar zoom"><ZoomIn size={16}/></button><button type="button" onClick={()=>{changeZoom(1);viewportRef.current?.scrollTo(0,0)}}>Enquadrar</button><button type="button" aria-pressed={fullMap} onClick={()=>{setView('map');setFullMap(v=>!v)}}>{fullMap?'Restaurar':'Expandir'} mapa</button><span className="atlas-meta">{mapKmPerUnit(activeDetailedMapId||'world')===null?'Escala ainda não registrada':`${mapKmPerUnit(activeDetailedMapId||'world')} km/unidade nativa · registro editorial`}</span></div>
                {activeDetailedMapId==='mereen_arikaue'&&<section className="atlas-map-summary" style={{display:'block'}}><div className="atlas-toolbar"><button type="button" aria-pressed={mereenMapMode==='thematic'} onClick={()=>setMereenMapMode('thematic')}>Territorial V2</button><button type="button" aria-pressed={mereenMapMode==='artistic'} onClick={()=>setMereenMapMode('artistic')}>Carta artística</button><button type="button" aria-pressed={mereenMapMode==='topographic'} onClick={()=>setMereenMapMode('topographic')}>Topografia V2</button><button type="button" aria-pressed={mereenMapMode==='legacy'} onClick={()=>setMereenMapMode('legacy')}>Mapa geocultural original</button></div>{isMereenRevision&&<><p>43 âncoras editoriais em contornos preservados. Ocupação aprovada como base; limites indicativos. Ari-Ka-Uè preservada. A carta artística mantém sua base vetorial; a topografia V2 é uma camada experimental separada.</p><div className="atlas-layer-panel"><label><input type="checkbox" checked={showRegions} onChange={e=>setShowRegions(e.target.checked)}/> Regiões</label><label><input type="checkbox" checked={mereenPlaces} onChange={e=>setMereenPlaces(e.target.checked)}/> Lugares</label><label><input type="checkbox" checked={mereenNames} onChange={e=>setMereenNames(e.target.checked)}/> Nomes</label><label><input type="checkbox" checked={mereenTrade} onChange={e=>setMereenTrade(e.target.checked)}/> Circuitos propostos</label><label><input type="checkbox" checked={mereenProposals} onChange={e=>setMereenProposals(e.target.checked)}/> Posições em consulta</label><label>Ocupação <select value={mereenOccupation} onChange={e=>setMereenOccupation(e.target.value as 'todos'|MereenOccupation)}><option value="todos">Todos</option><option value="ativa">Ativa</option><option value="reocupada">Reocupada</option><option value="ruina">Ruína</option><option value="abandonada">Abandonada</option><option value="referencia">Ponto de interesse</option></select></label></div>{mereenMapMode==='topographic'&&<><div className="atlas-layer-panel"><label><input type="checkbox" checked={topoRelief} onChange={e=>setTopoRelief(e.target.checked)}/> Relevo</label><label><input type="checkbox" checked={topoHydro} onChange={e=>setTopoHydro(e.target.checked)}/> Hidrografia</label><label><input type="checkbox" checked={topoBasins} onChange={e=>setTopoBasins(e.target.checked)}/> Bacias</label><label><input type="checkbox" checked={topoVegetation} onChange={e=>setTopoVegetation(e.target.checked)}/> Vegetação</label><label><input type="checkbox" checked={topoTransport} onChange={e=>setTopoTransport(e.target.checked)}/> Transporte</label></div><p className="atlas-meta">Topografia editorial: elevação física modelada, biomas e bacias calculadas; sem altimetria medida. Estrada marrom, trilha pontilhada, travessia azul, porto quadrado. Contornos originais preservados.</p><div className="atlas-layer-panel" aria-label="Legenda topográfica"><span>Relevo 1–7: 0–99, 100–299, 300–599, 600–999, 1.000–1.799, 1.800–2.999, 3.000+ m modelados</span><span>Azul escuro: drenagem hipotética</span><span>Vegetação: tundra cinza, árido ocre, floresta verde, estepe oliva, bosque verde claro, campos bege, alpino claro e litoral amarelo</span></div></>}<MereenMapLegend/>{mereenTrade&&<p className="atlas-meta">Linhas tracejadas: ligações econômicas esquemáticas, não estradas ou navegação comprovada. Azul marítimo · laranja terrestre · violeta misto.</p>}{mereenProposals&&<p className="atlas-meta">? indica posição experimental, não incorporada às 43 âncoras de base.</p>}<p className="atlas-meta">Amplie para ver todos os nomes. Toque nos pontos para consultar a ficha. Camadas linguísticas estão no mapa original.</p></>}</section>}
                <details><summary className="text-sm text-amber-200 cursor-pointer py-2">Camadas cartográficas</summary><div className="atlas-layer-panel">{[{name:'Macrorregiões',value:showMacros,set:setShowMacros},{name:'Regiões',value:showRegions,set:setShowRegions},{name:'Circuitos geoculturais',value:showCircuit,set:setShowCircuit},{name:'Idiomas e familiaridade',value:showLanguages,set:setShowLanguages}].map(l=><label key={l.name}><input type="checkbox" checked={l.value} onChange={e=>l.set(e.target.checked)}/>{l.name}</label>)}</div><p className="atlas-meta">Cidades e rotas: disponíveis nos verbetes; posições V1 de Mereen são propostas, não coordenadas homologadas. A arte original conserva suas legendas impressas.</p></details>
                {/* Live Search Results */}
                {!activeDetailedMap && matchingZones.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/10 max-h-24 overflow-y-auto custom-scrollbar">
                    {matchingZones.slice(0, 12).map((z) => (
                      <button
                        key={`match-${z.id}`}
                        type="button"
                        onClick={() => selectArticle(z.id)}
                        className="px-2.5 py-1 rounded-lg bg-amber-500/12 hover:bg-amber-500/25 border border-amber-400/35 text-[11px] text-amber-100 flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <span className="font-mono text-amber-300 font-bold tabular-nums">
                          {z.code}
                        </span>
                        <span>{z.name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {!fullMap&&<div className={`xl:col-span-4 min-w-0 atlas-side-panel ${view==='map'?'atlas-mobile-hidden':''}`}>
              <div className={view==='explore'?'':'hidden'}><AtlasDirectory query={zoneQuery} setQuery={setZoneQuery} activeId={activeZoneId} onSelect={selectArticle} onPlace={selectPlace}/></div>
              <div className={view==='explore'?'hidden':''}>
                {placeId&&placeById.has(placeId)?<PlaceArticle place={placeById.get(placeId)!} onSelect={selectArticle} onBack={()=>setPlaceId(null)}/>:<TerritoryArticle territory={activeTerritory} selectedLanguages={selectedLanguages} onToggleLanguage={onToggleLanguage} readonly={readonly} onSelect={selectArticle} onPlace={selectPlace} onMap={locateTerritory} onExplore={()=>openDetailedMapForZone(activeZone.id)} hasDetail={!!detailedMapForActiveZone}/>}
              </div>
            </div>}
          </div>
          <section className={`atlas-map-summary ${view==='map'?'':'atlas-mobile-hidden'}`}>
            <p>{levelLabel[activeTerritory.level]} · {activeZone.code}</p><h3>{activeZone.name}</h3><p>{activeTerritory.geography}</p>
            <div className="atlas-actions"><button type="button" onClick={()=>{saveCamera();setFullMap(false);setView('article')}}>Consultar verbete</button>{detailedMapForActiveZone&&<button type="button" onClick={()=>openDetailedMapForZone(activeZone.id)}>Explorar região</button>}</div>
          </section>
        </div>
      </div>
    </div>,
    document.body
  );
};
