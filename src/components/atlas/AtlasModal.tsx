import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  Check,
  Compass,
  Hammer,
  Map as MapIcon,
  MapPin,
  Search,
  Users,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  ATLAS_CIRCUITS,
  ATLAS_DETAILED_MAPS,
  ATLAS_MAP_BORDERLESS_IMAGE_URL,
  ATLAS_MAP_CLEAN_IMAGE_URL,
  ATLAS_MAP_HEIGHT,
  ATLAS_MAP_WIDTH,
  ATLAS_ZONES,
  ATLAS_ZONE_PATHS,
  AtlasCircuitId,
  AtlasDetailedMap,
  AtlasMapZone,
  getDetailedMapForZone,
} from '../../data/atlasMereenData';
import { useModalLayer } from '../../utils/modalStack';
import { ATLAS_REGIONAL_GEOMETRY } from '../../data/atlasRegionalGeometry';

const DECODED_ATLAS_IMAGES = new Set<string>();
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
    const finalize = () => {
      DECODED_ATLAS_IMAGES.add(url);
      INFLIGHT_ATLAS_PRELOADS.delete(url);
      resolve();
    };
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(finalize, finalize);
      } else {
        finalize();
      }
    };
    img.onerror = () => {
      INFLIGHT_ATLAS_PRELOADS.delete(url);
      resolve();
    };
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
  const [mapZoom, setMapZoom] = useState<1 | 1.6>(1);
  const [cameraPhase, setCameraPhase] = useState<'idle' | 'diving' | 'settling'>('idle');
  const [zoomOrigin, setZoomOrigin] = useState<string>('50% 50%');
  const [detailEnterActive, setDetailEnterActive] = useState<boolean>(true);
  const [decodedVersion, setDecodedVersion] = useState<number>(0);

  const lastZoneTapRef = useRef<{ zoneId: string; ts: number } | null>(null);
  const diveTimerRef = useRef<number | null>(null);
  const settleTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const { zIndex, isTopLayer } = useModalLayer(isOpen, 80);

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
      return;
    }
    if (initialZoneId) {
      setActiveZoneId(initialZoneId);
      setHoveredZoneId(null);
      setActiveDetailedMapId(null);
      setMapZoom(1);
      setCameraPhase('idle');
      setDetailEnterActive(true);
    }

    // Eagerly decode primary World Map layers, then gently warm all 5 regional maps in background
    ensureImageDecoded(ATLAS_MAP_BORDERLESS_IMAGE_URL);
    ensureImageDecoded(ATLAS_MAP_CLEAN_IMAGE_URL);

    const warmupTimers: number[] = [];
    ATLAS_DETAILED_MAPS.forEach((dm, idx) => {
      const tid = window.setTimeout(() => {
        ensureImageDecoded(dm.imageUrl);
      }, 180 + idx * 140);
      warmupTimers.push(tid);
    });

    return () => {
      warmupTimers.forEach((tid) => window.clearTimeout(tid));
      clearTransitionTimers();
    };
  }, [isOpen, initialZoneId, ensureImageDecoded, clearTransitionTimers]);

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

  const circuitGroups = useMemo(
    () =>
      (
        Object.entries(ATLAS_CIRCUITS) as [
          AtlasCircuitId,
          (typeof ATLAS_CIRCUITS)[AtlasCircuitId]
        ][]
      ).map(([circuitId, circuit]) => {
        const regions = macrorregions
          .filter((r) => r.circuitId === circuitId)
          .map((region) => ({
            region,
            microRegions: clickablePolygons.filter(
              (sub) => sub.macrorregionId === region.macrorregionId
            ),
          }));
        const microTotal = regions.reduce((acc, item) => acc + item.microRegions.length, 0);
        return { circuitId, circuit, regions, microTotal };
      }),
    [macrorregions, clickablePolygons]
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
    setActiveDetailedMapId(null);
    setHoveredZoneId(null);
    setMapZoom(1);
    setZoomOrigin('50% 50%');
    triggerSettleTransition();
  }, [clearTransitionTimers, triggerSettleTransition]);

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

  const normalizedZoneQuery = zoneQuery.trim().toLowerCase();
  const matchingZones = normalizedZoneQuery
    ? ATLAS_ZONES.filter(
        (z) =>
          z.name.toLowerCase().includes(normalizedZoneQuery) ||
          z.subtitle.toLowerCase().includes(normalizedZoneQuery) ||
          z.code.toLowerCase().includes(normalizedZoneQuery) ||
          (z.languageRoot && z.languageRoot.toLowerCase().includes(normalizedZoneQuery)) ||
          z.dialects.some((d) => d.toLowerCase().includes(normalizedZoneQuery))
      )
    : [];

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
    setActiveDetailedMapId(dm.id);
    setActiveZoneId(dm.macroIds[0] || dm.zoneIds[0]);
    setHoveredZoneId(null);
    setMapZoom(1);
    setZoomOrigin('50% 50%');
    triggerSettleTransition();
  };

  const openDetailedMapForZone = (zoneId: string) => {
    const detail = getDetailedMapForZone(zoneId);
    setActiveZoneId(zoneId);
    setHoveredZoneId(null);
    if (!detail) return;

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
      setMapZoom(1);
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
      setMapZoom(1);
      triggerSettleTransition();
    }, 240);
  };

  const activateZone = (zoneId: string) => {
    setActiveZoneId(zoneId);
    const detail = getDetailedMapForZone(zoneId);
    if (detail) ensureImageDecoded(detail.imageUrl);
    if (activeDetailedMapId) {
      setActiveDetailedMapId(detail ? detail.id : null);
    }
  };

  const handleZoneHover = (zoneId: string | null) => {
    setHoveredZoneId(zoneId);
    if (zoneId) {
      const detail = getDetailedMapForZone(zoneId);
      if (detail) ensureImageDecoded(detail.imageUrl);
    }
  };

  const handleZoneClickWithDoubleCheck = (zoneId: string, clickDetail?: number) => {
    const now = Date.now();
    const prevTap = lastZoneTapRef.current;
    const isRapidDouble =
      (clickDetail !== undefined && clickDetail >= 2) ||
      Boolean(prevTap && prevTap.zoneId === zoneId && now - prevTap.ts < 450);

    if (isRapidDouble && !activeDetailedMapId && getDetailedMapForZone(zoneId)) {
      lastZoneTapRef.current = null;
      openDetailedMapForZone(zoneId);
      return;
    }

    lastZoneTapRef.current = { zoneId, ts: now };
    activateZone(zoneId);
  };

  const onZoneKeyDown = (event: React.KeyboardEvent<SVGElement>, zoneId: string) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      activateZone(zoneId);
    }
  };

  const knowsZoneLanguage = (zone: AtlasMapZone) => {
    if (zone.languageRoot && selectedLanguages.includes(zone.languageRoot)) return true;
    return zone.dialects.some((d) => selectedLanguages.includes(d));
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200 cosmic-overlay cosmic-legacy-dialog"
      style={{ zIndex }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget && isTopLayer()) {
          onClose();
        }
      }}
    >
      <div
        className="bg-[#07050f] border border-amber-500/30 rounded-2xl sm:rounded-[2rem] w-full max-w-[1440px] max-h-[94dvh] flex flex-col shadow-[0_24px_80px_rgba(0,0,0,0.95)] overflow-hidden animate-in zoom-in-95 duration-200"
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
                Atlas Geocultural e Linguístico de Mereen
              </h3>
              <p className="text-[11px] text-white/55 truncate">
                Clique em qualquer região do mapa ou navegue pelos agrupamentos abaixo para consultar povos, ofícios e dialetos.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="cosmic-close w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer shrink-0"
            title="Fechar Atlas"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-3.5 sm:p-5 overflow-y-auto custom-scrollbar flex-1 flex flex-col gap-5">
          {/* Primary Viewport: Map First (left) + Structured Verbete (right) */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
            {/* Left: Map Canvas FIRST, then Controls Toolbar below */}
            <div className="xl:col-span-8 flex flex-col gap-3">
              {/* 1. Interactive Map Canvas — Skeleton Geometry Locked Across Loads */}
              <div
                className="relative rounded-2xl border border-amber-500/30 bg-[#09070f] overflow-hidden shadow-[0_12px_40px_rgba(0,0,0,0.85)] w-full"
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
                {(!isCurrentImageDecoded && cameraPhase !== 'diving') && (
                  <div
                    aria-hidden="true"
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
                      <span role="status">Carregando cartografia...</span>
                    </div>
                  </div>
                )}

                {/* Scrollable Zoom Viewport */}
                <div className="absolute inset-0 overflow-auto custom-scrollbar flex bg-[#09070f]">
                  {activeDetailedMap ? (
                    <div
                      className="relative shrink-0 will-change-transform"
                      style={{
                        aspectRatio: `${detailedGeometry?.width || 1448} / ${detailedGeometry?.height || 1086}`,
                        margin: 'auto',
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
                      <img
                        src={activeDetailedMap.imageUrl}
                        alt={activeDetailedMap.title}
                        decoding="async"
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
                      {detailedGeometry && (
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
                                fill={zone.color}
                                fillRule="evenodd"
                                fillOpacity={
                                  showRegionalContours
                                    ? selected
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
                                      stroke={zone.color}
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
                    </div>
                  ) : (
                    <div
                      className="relative shrink-0 will-change-transform"
                      style={{
                        aspectRatio: `${ATLAS_MAP_WIDTH} / ${ATLAS_MAP_HEIGHT}`,
                        width: mapZoom > 1 ? `${mapZoom * 100}%` : '100%',
                        margin: 'auto',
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
                        {macrorregions.map((zone) => {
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
                              onClick={(e) => handleZoneClickWithDoubleCheck(zone.id, e.detail)}
                              onDoubleClick={(e) => {
                                e.stopPropagation();
                                openDetailedMapForZone(zone.id);
                              }}
                            >
                              <title>{`${zone.code} · ${zone.name}${getDetailedMapForZone(zone.id) ? ' (duplo clique para mapa detalhado)' : ''}`}</title>
                              <path
                                d={ATLAS_ZONE_PATHS[zone.id]}
                                fillRule="evenodd"
                                fill={zone.color}
                                fillOpacity={
                                  showContours
                                    ? selected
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
                                    stroke={zone.color}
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
                        {clickablePolygons.map((zone) => {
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
                              onClick={(e) => handleZoneClickWithDoubleCheck(zone.id, e.detail)}
                              onDoubleClick={(e) => {
                                e.stopPropagation();
                                openDetailedMapForZone(zone.id);
                              }}
                              onKeyDown={(event) => onZoneKeyDown(event, zone.id)}
                            >
                              <title>{`${zone.code} · ${zone.name}`}</title>
                              <path
                                d={ATLAS_ZONE_PATHS[zone.id]}
                                fill={zone.color}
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
                                    stroke={zone.color}
                                    strokeOpacity={selected ? 1 : hovered ? 0.92 : 0.24}
                                    strokeWidth={selected ? 2.3 : hovered ? 1.8 : 1.0}
                                    strokeDasharray={selected ? undefined : '5 3'}
                                    vectorEffect="non-scaling-stroke"
                                  />
                                </g>
                              )}
                              {showContours && hasKnowledge && (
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
                        {macrorregions.map((macro) => {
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
                                handleZoneClickWithDoubleCheck(macro.id, event.detail);
                              }}
                              onDoubleClick={(event) => {
                                event.stopPropagation();
                                openDetailedMapForZone(macro.id);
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
                              <title>{`${macro.code} · ${macro.name} — ${macro.subtitle}${hasDetailedMap ? ' (duplo clique para mapa detalhado)' : ''}`}</title>
                            </g>
                          );
                        })}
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
                        · 2× clique abre mapa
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
                        onClick={() => setMapZoom((z) => (z === 1 ? 1.6 : 1))}
                        className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          mapZoom > 1
                            ? 'bg-amber-500/20 border-amber-400/45 text-amber-200'
                            : 'bg-white/[0.03] border-white/10 text-white/70 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        {mapZoom > 1 ? <ZoomOut size={13} /> : <ZoomIn size={13} />}
                        <span className="font-mono tabular-nums">
                          {mapZoom === 1 ? '1x' : '1.6x'}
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
                            onMouseEnter={() => ensureImageDecoded(dm.imageUrl)}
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
                        placeholder="Buscar região, povo ou dialeto..."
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
                        onMouseEnter={() => ensureImageDecoded(detailedMapForActiveZone.imageUrl)}
                        onClick={() => openDetailedMapForZone(activeZone.id)}
                        className="px-2.5 py-1.5 rounded-lg border border-amber-400/50 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 text-[11px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        title="Abrir mapa detalhado das subdivisões desta região (ou dê 2 cliques no número)"
                      >
                        <MapIcon size={13} />
                        <span>Mapa Detalhado</span>
                      </button>
                    )}

                    {/* Zoom Toggle */}
                    <button
                      type="button"
                      onClick={() => setMapZoom((z) => (z === 1 ? 1.6 : 1))}
                      className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        mapZoom > 1
                          ? 'bg-amber-500/20 border-amber-400/45 text-amber-200'
                          : 'bg-white/[0.03] border-white/10 text-white/70 hover:text-white hover:bg-white/10'
                      }`}
                      title={
                        mapZoom > 1
                          ? 'Reduzir zoom do mapa'
                          : 'Ampliar mapa para explorar micro-regiões'
                      }
                    >
                      {mapZoom > 1 ? <ZoomOut size={13} /> : <ZoomIn size={13} />}
                      <span className="font-mono tabular-nums">
                        {mapZoom === 1 ? '1x' : '1.6x'}
                      </span>
                    </button>
                  </div>
                )}

                {/* Live Search Results */}
                {!activeDetailedMap && matchingZones.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/10 max-h-24 overflow-y-auto custom-scrollbar">
                    {matchingZones.slice(0, 12).map((z) => (
                      <button
                        key={`match-${z.id}`}
                        type="button"
                        onClick={() => {
                          setActiveZoneId(z.id);
                          setZoneQuery('');
                        }}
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

            {/* Right: Rich Structured Verbete Panel */}
            <div className="xl:col-span-4 rounded-2xl border border-white/10 bg-white/[0.025] p-4 sm:p-5 flex flex-col gap-3.5 max-h-[68dvh] xl:h-[580px] xl:max-h-[630px] overflow-y-auto custom-scrollbar">
              {/* Verbete Header */}
              <div className="border-b border-white/10 pb-3 flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 text-[11px] text-amber-300/90 font-medium">
                      <span className="font-mono font-bold tabular-nums">
                        {activeZone.code}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {activeZone.kind === 'macrorregiao'
                          ? 'Região'
                          : activeZone.kind === 'especial'
                            ? 'Situação Linguística Especial'
                            : 'Micro-região & Dialeto'}
                      </span>
                    </div>
                    <h4 className="text-lg font-bold text-white mt-0.5 leading-tight">
                      {activeZone.name}
                    </h4>
                    <p className="text-xs text-white/60 mt-0.5">{activeZone.subtitle}</p>
                  </div>
                </div>

                <div className="text-[11px] text-white/50 flex items-center gap-1.5">
                  <MapPin size={12} className="text-amber-400 shrink-0" />
                  <span>{activeZone.circuitLabel}</span>
                </div>
              </div>

              {/* Interactive Language Root & Dialects Section */}
              <div className="flex flex-col gap-2 pb-3 border-b border-white/10">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-white/60">
                    Línguas & Dialetos Presentes{' '}
                    {readonly ? '' : '(clique para marcar na ficha)'}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {activeZone.languageRoot ? (
                    <button
                      type="button"
                      disabled={readonly}
                      onClick={() => onToggleLanguage(activeZone.languageRoot!)}
                      className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition-colors flex items-center gap-1.5 ${
                        selectedLanguages.includes(activeZone.languageRoot)
                          ? 'bg-violet-500/25 border-violet-400/60 text-violet-100'
                          : 'bg-white/[0.03] border-white/10 text-white/75 hover:bg-white/10'
                      } ${readonly ? 'cursor-default' : 'cursor-pointer'}`}
                    >
                      {selectedLanguages.includes(activeZone.languageRoot) && (
                        <Check size={12} />
                      )}
                      <span>Tronco: {activeZone.languageRoot}</span>
                    </button>
                  ) : (
                    <span className="text-[11px] text-emerald-300/90 font-medium">
                      Língua Contemporânea Iakaré (fora dos 24 dialetos)
                    </span>
                  )}

                  {activeZone.dialects.map((dialect) => {
                    const isKnown = selectedLanguages.includes(dialect);
                    return (
                      <button
                        key={dialect}
                        type="button"
                        disabled={readonly}
                        onClick={() => onToggleLanguage(dialect)}
                        className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition-colors flex items-center gap-1 ${
                          isKnown
                            ? 'bg-violet-500/25 border-violet-400/60 text-violet-100'
                            : 'bg-white/[0.02] border-white/10 text-slate-300 hover:bg-white/10'
                        } ${readonly ? 'cursor-default' : 'cursor-pointer'}`}
                      >
                        {isKnown && <Check size={11} />}
                        <span>{dialect}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Structured Atlas Details */}
              <div className="flex flex-col gap-3 text-xs leading-relaxed text-slate-200">
                <div>
                  <span className="text-[11px] font-semibold text-amber-300/85 block mb-0.5">
                    Território e Povoamento
                  </span>
                  <p className="text-slate-300">{activeZone.territorio}</p>
                </div>

                <div className="pt-2 border-t border-white/5">
                  <span className="text-[11px] font-semibold text-violet-300/85 flex items-center gap-1.5 mb-0.5">
                    <Users size={11} />
                    Povos Comparáveis (Referência Editorial)
                  </span>
                  <p className="text-slate-300">{activeZone.culturalParallels}</p>
                </div>

                <div className="pt-2 border-t border-white/5">
                  <span className="text-[11px] font-semibold text-cyan-300/85 block mb-0.5">
                    Organização Social
                  </span>
                  <p className="text-slate-300">{activeZone.organizacaoSocial}</p>
                </div>

                <div className="pt-2 border-t border-white/5">
                  <span className="text-[11px] font-semibold text-emerald-300/85 block mb-0.5">
                    Vida Cotidiana e Costumes
                  </span>
                  <p className="text-slate-300">{activeZone.vidaCotidiana}</p>
                </div>

                <div className="pt-2 border-t border-white/5">
                  <span className="text-[11px] font-semibold text-amber-300/85 flex items-center gap-1.5 mb-1">
                    <Hammer size={11} />
                    Saberes e Cultura Material
                  </span>
                  <div className="text-slate-200 font-medium">
                    {activeZone.saberes.join(' · ')}
                  </div>
                </div>

                <div className="pt-2 border-t border-white/5">
                  <span className="text-[11px] font-semibold text-white/65 block mb-0.5">
                    Lugares e Contatos
                  </span>
                  <p className="text-slate-300">{activeZone.lugaresContatos}</p>
                </div>

                <div className="p-3 rounded-xl bg-amber-500/[0.07] border border-amber-500/20 text-[11px] text-amber-100/90 leading-relaxed">
                  <span className="font-bold text-amber-300 block mb-0.5">
                    Nota de Delimitação
                  </span>
                  {activeZone.notaDelimitacao}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Full-Width Hierarchy: Circuitos (Macro), Regiões e Micro-regiões + Critério Editorial */}
          <div className="pt-4 border-t border-white/10 flex flex-col gap-3.5">
            <div className="flex flex-col lg:flex-row lg:items-baseline lg:justify-between gap-1.5">
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <h4 className="text-sm font-bold text-white">
                  Circuitos, Regiões e Micro-regiões
                </h4>
                <span className="text-[11px] text-amber-200/80 font-medium">
                  7 Troncos · 24 Dialetos · 10 Regiões
                </span>
              </div>
              <p className="text-[11px] text-white/50">
                Critério de leitura: as quatro cores indicam familiaridade geocultural e comercial, não troncos linguísticos, soberanias ou alianças obrigatórias.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {circuitGroups.map(({ circuitId, circuit, regions, microTotal }) => {
                const isCircuitActive = activeZone.circuitId === circuitId;
                return (
                  <div
                    key={circuitId}
                    className={`rounded-2xl border p-3.5 flex flex-col gap-3 transition-colors ${
                      isCircuitActive
                        ? 'bg-white/[0.035] border-white/20'
                        : 'bg-white/[0.015] border-white/10'
                    }`}
                  >
                    {/* Macro-agrupamento: Circuito */}
                    <div className="flex items-start justify-between gap-3 pb-2.5 border-b border-white/10">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span
                          className="w-3 h-3 rounded-sm mt-1 shrink-0"
                          style={{
                            backgroundColor: circuit.color,
                            boxShadow: isCircuitActive
                              ? `0 0 10px ${circuit.color}`
                              : undefined,
                          }}
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white">
                            Circuito {circuit.name}
                          </div>
                          <div className="text-[11px] text-white/55 truncate">
                            {circuit.scope}
                          </div>
                        </div>
                      </div>
                      <span className="text-[11px] text-white/45 font-mono tabular-nums whitespace-nowrap shrink-0">
                        {regions.length} regiões · {microTotal} micro
                      </span>
                    </div>

                    {/* Regiões e suas Micro-regiões */}
                    <div className="flex flex-col gap-2.5">
                      {regions.map(({ region, microRegions }) => {
                        const isRegionSelected = activeZoneId === region.id;
                        const isRegionParent =
                          activeZone.macrorregionId === region.macrorregionId &&
                          !isRegionSelected;

                        return (
                          <div key={region.id} className="flex flex-col gap-1.5">
                            <button
                              type="button"
                              onClick={(e) => handleZoneClickWithDoubleCheck(region.id, e.detail)}
                              onDoubleClick={() => openDetailedMapForZone(region.id)}
                              className={`w-full text-left px-3 py-1.5 rounded-xl border text-xs transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                                isRegionSelected
                                  ? 'text-white font-semibold'
                                  : isRegionParent
                                    ? 'bg-white/[0.05] border-white/20 text-white/90 font-medium'
                                    : 'bg-white/[0.02] border-white/10 text-white/75 hover:text-white hover:bg-white/[0.06]'
                              }`}
                              style={
                                isRegionSelected
                                  ? {
                                      backgroundColor: `${region.color}24`,
                                      borderColor: region.color,
                                      boxShadow: `0 0 14px ${region.color}40`,
                                    }
                                  : undefined
                              }
                            >
                              <span className="flex items-center gap-2 min-w-0">
                                <span
                                  className="font-mono font-bold tabular-nums shrink-0"
                                  style={{ color: region.color }}
                                >
                                  {region.code}
                                </span>
                                <span className="truncate">{region.name}</span>
                              </span>
                              <span className="text-[10px] text-white/45 truncate hidden sm:inline">
                                {region.subtitle.split('·')[0].trim()}
                              </span>
                            </button>

                            {microRegions.length > 0 && (
                              <div className="pl-3 flex flex-wrap gap-1.5">
                                {microRegions.map((sub) => {
                                  const isSubSelected = activeZoneId === sub.id;
                                  return (
                                    <button
                                      key={sub.id}
                                      type="button"
                                      onClick={(e) => handleZoneClickWithDoubleCheck(sub.id, e.detail)}
                                      onDoubleClick={() => openDetailedMapForZone(sub.id)}
                                      className={`px-2.5 py-1 rounded-lg border text-[11px] transition-colors cursor-pointer flex items-center gap-1.5 ${
                                        isSubSelected
                                          ? 'text-white font-semibold'
                                          : 'bg-black/30 border-white/10 text-white/65 hover:text-white hover:bg-white/[0.06]'
                                      }`}
                                      style={
                                        isSubSelected
                                          ? {
                                              backgroundColor: `${sub.color}28`,
                                              borderColor: sub.color,
                                              boxShadow: `0 0 12px ${sub.color}45`,
                                            }
                                          : undefined
                                      }
                                    >
                                      <span
                                        className="font-mono text-[10px] font-bold tabular-nums"
                                        style={{ color: sub.color }}
                                      >
                                        {sub.code}
                                      </span>
                                      <span>{sub.name}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
