import React, { useEffect, useId, useRef, useState } from 'react';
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
  const lastZoneTapRef = useRef<{ zoneId: string; ts: number } | null>(null);
  const { zIndex, isTopLayer } = useModalLayer(isOpen, 80);

  const activeMapImageUrl =
    mapMode === 'clean' ? ATLAS_MAP_CLEAN_IMAGE_URL : ATLAS_MAP_BORDERLESS_IMAGE_URL;

  const handleSelectMapMode = (mode: 'complete' | 'clean') => {
    setMapMode(mode);
    if (mode === 'clean') {
      setShowContours(false);
    } else if (mapMode === 'clean') {
      setShowContours(true);
    }
  };

  useEffect(() => {
    if (isOpen && initialZoneId) {
      setActiveZoneId(initialZoneId);
      setHoveredZoneId(null);
      setActiveDetailedMapId(null);
      setMapZoom(1);
    }
  }, [isOpen, initialZoneId]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isTopLayer()) {
        e.stopPropagation();
        if (activeDetailedMapId) {
          setActiveDetailedMapId(null);
          setMapZoom(1);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isTopLayer, activeDetailedMapId, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  const activeZone: AtlasMapZone =
    ATLAS_ZONES.find((z) => z.id === activeZoneId) || ATLAS_ZONES[0];

  const activeDetailedMap: AtlasDetailedMap | null = activeDetailedMapId
    ? ATLAS_DETAILED_MAPS.find((m) => m.id === activeDetailedMapId) || null
    : null;

  const detailedGeometry = activeDetailedMap ? ATLAS_REGIONAL_GEOMETRY[activeDetailedMap.id] : undefined;
  const detailedMapForActiveZone = getDetailedMapForZone(activeZone.id);

  const hoveredZone: AtlasMapZone | null = hoveredZoneId
    ? ATLAS_ZONES.find((z) => z.id === hoveredZoneId) || null
    : null;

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

  const macrorregions = ATLAS_ZONES.filter((z) => z.isMacrorregionBadge);
  const clickablePolygons = ATLAS_ZONES.filter((z) => !z.isMacrorregionBadge);

  const circuitGroups = (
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
  });

  const openDetailedMapForZone = (zoneId: string) => {
    const detail = getDetailedMapForZone(zoneId);
    setActiveZoneId(zoneId);
    setHoveredZoneId(null);
    if (detail) {
      setActiveDetailedMapId(detail.id);
      setMapZoom(1);
    }
  };

  const activateZone = (zoneId: string) => {
    setActiveZoneId(zoneId);
    if (activeDetailedMapId) {
      const detail = getDetailedMapForZone(zoneId);
      setActiveDetailedMapId(detail ? detail.id : null);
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
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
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
        <div className="px-4 py-3 sm:px-6 sm:py-3.5 border-b border-white/10 bg-gradient-to-r from-amber-500/10 via-violet-500/5 to-transparent flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-amber-300 shrink-0">
              <Compass size={18} />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-sm sm:text-base text-white truncate">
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
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer shrink-0"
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
              {/* 1. Interactive Map Canvas */}
              <div className="relative rounded-2xl border border-amber-500/30 bg-[#0d0a12] overflow-auto custom-scrollbar shadow-[0_12px_40px_rgba(0,0,0,0.85)]">
                {activeDetailedMap ? (
                  <>
                    {/* Sticky Top Return & Title Bar inside Detailed Map */}
                    <div className="sticky top-2.5 left-2.5 right-2.5 z-20 px-2.5 pt-2.5 flex items-center justify-between gap-2 pointer-events-none">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveDetailedMapId(null);
                          setMapZoom(1);
                        }}
                        className="pointer-events-auto px-3 py-1.5 rounded-xl bg-black/85 hover:bg-amber-500/25 border border-amber-400/50 text-amber-200 text-xs font-bold flex items-center gap-1.5 shadow-lg backdrop-blur-md transition-colors cursor-pointer"
                      >
                        <ArrowLeft size={14} />
                        <span>Voltar ao Mapa-Múndi</span>
                      </button>

                      <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/80 border border-white/15 text-[11px] text-amber-100/90 font-semibold backdrop-blur-md shadow-lg">
                        <MapIcon size={12} className="text-amber-300 shrink-0" />
                        <span className="truncate">{activeDetailedMap.title}</span>
                      </div>
                    </div>

                    <div
                      className="relative transition-all duration-200 -mt-10"
                      style={{ width: mapZoom > 1 ? `${mapZoom * 100}%` : '100%' }}
                    >
                      <img
                        src={activeDetailedMap.imageUrl}
                        alt={activeDetailedMap.title}
                        className="w-full h-auto block select-none contrast-[1.03]"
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
                            const zone = ATLAS_ZONES.find((z) => z.id === zoneId);
                            if (!zone) return null;
                            const selected = activeZoneId === zoneId;
                            const hovered = hoveredZoneId === zoneId;
                            return (
                              <path key={zoneId} d={path} fill={zone.color} fillRule="evenodd"
                                fillOpacity={showRegionalContours ? selected ? 0.18 : hovered ? 0.1 : 0 : hovered ? 0.06 : 0}
                                pointerEvents="fill"
                                className="cursor-pointer transition-[fill-opacity] duration-150 focus-visible:outline-none"
                                role="button" tabIndex={0}
                                aria-label={`${zone.code} ${zone.name}`} aria-pressed={selected}
                                onMouseEnter={() => setHoveredZoneId(zoneId)}
                                onMouseLeave={() => setHoveredZoneId(null)}
                                onFocus={() => setHoveredZoneId(zoneId)}
                                onBlur={() => setHoveredZoneId(null)}
                                onClick={(event) => { event.stopPropagation(); setActiveZoneId(zoneId); }}
                                onKeyDown={(event) => onZoneKeyDown(event, zoneId)}
                              >
                                <title>{`${zone.code} · ${zone.name}`}</title>
                              </path>
                            );
                          })}
                          {/* Estados em destaque por último; contornos nunca capturam cliques. */}
                          {showRegionalContours && (
                            <g pointerEvents="none" fill="none" strokeLinejoin="round" strokeLinecap="round">
                              {[...detailedGeometry.regions].sort((a, b) => {
                                const priority = (id: string) => id === activeZoneId ? 2 : id === hoveredZoneId ? 1 : 0;
                                return priority(a.zoneId) - priority(b.zoneId);
                              }).map(({ zoneId, path }) => {
                                const zone = ATLAS_ZONES.find((z) => z.id === zoneId);
                                if (!zone) return null;
                                const selected = activeZoneId === zoneId;
                                const hovered = hoveredZoneId === zoneId;
                                const filter = selected
                                  ? `drop-shadow(0 0 5px ${zone.color}) drop-shadow(0 0 14px ${zone.color})`
                                  : hovered ? `drop-shadow(0 0 4px ${zone.color})` : undefined;
                                return (
                                  <g key={zoneId} style={filter ? { filter } : undefined}>
                                    <path d={path} stroke="#241B14"
                                      strokeOpacity={selected ? 0.85 : hovered ? 0.72 : 0.28}
                                      strokeWidth={selected ? 3.6 : hovered ? 2.8 : 1.8}
                                      vectorEffect="non-scaling-stroke" />
                                    <path d={path} stroke={zone.color}
                                      strokeOpacity={selected ? 1 : hovered ? 0.85 : 0.38}
                                      strokeWidth={selected ? 2.3 : hovered ? 1.6 : 1.0}
                                      vectorEffect="non-scaling-stroke" />
                                  </g>
                                );
                              })}
                            </g>
                          )}
                        </svg>
                      )}
                    </div>
                  </>
                ) : (
                  <div
                    className="relative transition-all duration-200"
                    style={{ width: mapZoom > 1 ? `${mapZoom * 100}%` : '100%' }}
                  >
                    <img
                      src={activeMapImageUrl}
                      alt={
                        mapMode === 'clean'
                          ? 'Mapa Ilustrado limpo sem legendas do Atlas Geocultural e Linguístico de Mereen'
                          : 'Mapa Ilustrado completo do Atlas Geocultural e Linguístico de Mereen'
                      }
                      className="w-full h-auto block select-none contrast-[1.03]"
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

                    {/* 1. Regiões principais: neon da cor adequada ao selecionar; apagadinhas em repouso. */}
                    {macrorregions.map((zone) => {
                      const selected = activeZoneId === zone.id;
                      const hovered = hoveredZoneId === zone.id;
                      const parent =
                        activeZone.macrorregionId === zone.id && activeZoneId !== zone.id;

                      const strokeOpacity = selected
                        ? 1
                        : hovered
                          ? 0.78
                          : parent
                            ? 0.38
                            : 0.24;

                      const haloOpacity = selected
                        ? 0.85
                        : hovered
                          ? 0.65
                          : parent
                            ? 0.42
                            : 0.28;

                      const neonFilter = selected
                        ? `drop-shadow(0 0 5px ${zone.color}) drop-shadow(0 0 14px ${zone.color})`
                        : hovered
                          ? `drop-shadow(0 0 4px ${zone.color})`
                          : undefined;

                      return (
                        <g
                          key={`macro-${zone.id}`}
                          className="cursor-pointer outline-none"
                          onMouseEnter={() => setHoveredZoneId(zone.id)}
                          onMouseLeave={() => setHoveredZoneId(null)}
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
                                    ? 0.08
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
                                strokeWidth={selected ? 3.8 : hovered ? 2.8 : 2.0}
                                vectorEffect="non-scaling-stroke"
                              />
                              <path
                                d={ATLAS_ZONE_PATHS[zone.id]}
                                stroke={zone.color}
                                strokeOpacity={strokeOpacity}
                                strokeWidth={selected ? 2.4 : hovered ? 1.6 : 1.05}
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
                        ? `drop-shadow(0 0 5px ${zone.color}) drop-shadow(0 0 14px ${zone.color})`
                        : hovered
                          ? `drop-shadow(0 0 4px ${zone.color})`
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
                          onFocus={() => setHoveredZoneId(zone.id)}
                          onBlur={() => setHoveredZoneId(null)}
                          onMouseEnter={() => setHoveredZoneId(zone.id)}
                          onMouseLeave={() => setHoveredZoneId(null)}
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
                                    ? 0.1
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
                                strokeOpacity={selected ? 0.85 : hovered ? 0.72 : 0.28}
                                strokeWidth={selected ? 3.6 : hovered ? 2.8 : 1.8}
                                vectorEffect="non-scaling-stroke"
                              />
                              <path
                                d={ATLAS_ZONE_PATHS[zone.id]}
                                stroke={zone.color}
                                strokeOpacity={selected ? 1 : hovered ? 0.85 : 0.24}
                                strokeWidth={selected ? 2.3 : hovered ? 1.6 : 1.0}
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
                        ? `drop-shadow(0 0 6px ${macro.color}) drop-shadow(0 0 12px ${macro.color})`
                        : undefined;
                      return (
                        <g
                          key={`emblem-${macro.id}`}
                          className="cursor-pointer outline-none"
                          role="button"
                          tabIndex={0}
                          aria-label={`${macro.code} ${macro.name}`}
                          aria-pressed={selected}
                          onFocus={() => setHoveredZoneId(macro.id)}
                          onBlur={() => setHoveredZoneId(null)}
                          onMouseEnter={() => setHoveredZoneId(macro.id)}
                          onMouseLeave={() => setHoveredZoneId(null)}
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
                              strokeOpacity={selected ? 1 : hovered ? 0.85 : 0.7}
                              strokeWidth={selected ? 2.2 : 1.3}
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

                {/* Live Hover / Selection HUD overlay on map */}
                <div className="pointer-events-none sticky bottom-2.5 left-2.5 right-2.5 p-2 flex items-center justify-between gap-2">
                  <div className="px-3 py-1.5 rounded-xl bg-black/80 backdrop-blur-md border border-amber-400/35 text-xs text-white shadow-lg flex items-center gap-2 max-w-full">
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
                          onClick={() => {
                            setActiveDetailedMapId(null);
                            setMapZoom(1);
                          }}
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
                        className={`self-start px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors ${showRegionalContours
                          ? 'bg-amber-500/15 border-amber-400/40 text-amber-200'
                          : 'bg-white/[0.03] border-white/10 text-white/55 hover:text-white hover:bg-white/10'}`}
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
                            onClick={() => {
                              setActiveDetailedMapId(dm.id);
                              setActiveZoneId(dm.macroIds[0] || dm.zoneIds[0]);
                              setMapZoom(1);
                            }}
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
            <div className="xl:col-span-4 rounded-2xl border border-white/10 bg-white/[0.025] p-4 sm:p-5 flex flex-col gap-3.5 max-h-[68dvh] xl:max-h-[630px] overflow-y-auto custom-scrollbar">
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
                      className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition-all flex items-center gap-1.5 ${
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
                        className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition-all flex items-center gap-1 ${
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
                              className={`w-full text-left px-3 py-1.5 rounded-xl border text-xs transition-all cursor-pointer flex items-center justify-between gap-2 ${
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
                                      className={`px-2.5 py-1 rounded-lg border text-[11px] transition-all cursor-pointer flex items-center gap-1.5 ${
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
