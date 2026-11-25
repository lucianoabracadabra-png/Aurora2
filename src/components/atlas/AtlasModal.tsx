import React, { useEffect, useId, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  Compass,
  Hammer,
  Info,
  MapPin,
  Search,
  Users,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  ATLAS_CIRCUIT_NOTES,
  ATLAS_MAP_BORDERED_IMAGE_URL,
  ATLAS_MAP_BORDERLESS_IMAGE_URL,
  ATLAS_MAP_HEIGHT,
  ATLAS_MAP_WIDTH,
  ATLAS_ZONES,
  ATLAS_ZONE_PATHS,
  AtlasMapZone,
} from '../../data/atlasMereenData';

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
  const [showCircuits, setShowCircuits] = useState<boolean>(false);
  const [showContours, setShowContours] = useState<boolean>(true);
  const [mapVariant, setMapVariant] = useState<'borderless' | 'bordered'>('borderless');
  const svgId = useId().replace(/:/g, '');
  const [zoneQuery, setZoneQuery] = useState<string>('');
  const [mapZoom, setMapZoom] = useState<1 | 1.6>(1);
  const activeMapImageUrl =
    mapVariant === 'borderless'
      ? ATLAS_MAP_BORDERLESS_IMAGE_URL
      : ATLAS_MAP_BORDERED_IMAGE_URL;

  useEffect(() => {
    if (isOpen && initialZoneId) {
      setActiveZoneId(initialZoneId);
      setHoveredZoneId(null);
    }
  }, [isOpen, initialZoneId]);

  if (!isOpen || typeof document === 'undefined') return null;

  const activeZone: AtlasMapZone =
    ATLAS_ZONES.find((z) => z.id === activeZoneId) || ATLAS_ZONES[0];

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
  const siblingZones = ATLAS_ZONES.filter(
    (z) => z.macrorregionId === activeZone.macrorregionId
  );

  // Áreas-mãe abaixo das subdivisões; medalhões numerados sempre no topo.
  const macrorregionPolygons = macrorregions;
  const clickablePolygons = ATLAS_ZONES.filter((z) => !z.isMacrorregionBadge);
  const activateZone = (zoneId: string) => setActiveZoneId(zoneId);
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
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
      onMouseDown={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="bg-[#07050f] border border-amber-500/30 rounded-2xl sm:rounded-[2rem] w-full max-w-[1440px] max-h-[94dvh] flex flex-col shadow-[0_24px_80px_rgba(0,0,0,0.95)] overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3.5 sm:px-6 sm:py-4 border-b border-white/10 bg-gradient-to-r from-amber-500/12 via-violet-500/8 to-transparent flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-amber-300 shadow-[0_0_16px_rgba(245,158,11,0.22)] shrink-0">
              <Compass size={20} />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-sm sm:text-base text-white truncate">
                Atlas Geocultural e Linguístico de Mereen
              </h3>
              <p className="text-[11px] text-white/55 truncate">
                Clique em qualquer região ou código numerado no mapa para consultar povos, ofícios, costumes e dialetos.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowCircuits((prev) => !prev)}
              className={`px-3 py-1.5 rounded-xl border text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                showCircuits
                  ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                  : 'bg-white/[0.04] border-white/10 text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              <Info size={13} />
              <span className="hidden sm:inline">Circuitos & Critério</span>
              <span className="sm:hidden">Legenda</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
              title="Fechar Atlas"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-3.5 sm:p-5 overflow-y-auto custom-scrollbar flex-1 flex flex-col gap-4">
          {/* Optional Collapsible Circuits & Cartographic Criteria Panel */}
          {showCircuits && (
            <div className="rounded-2xl border border-amber-500/25 bg-amber-950/15 p-3.5 sm:p-4 flex flex-col gap-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
                <span className="font-bold text-amber-200 uppercase tracking-wider text-[11px]">
                  Critério de Leitura · 7 Troncos · 24 Dialetos · 10 Macrorregiões
                </span>
                <span className="text-[11px] text-white/55">
                  As quatro cores indicam familiaridade geocultural e comercial, não troncos linguísticos, soberanias ou alianças obrigatórias.
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {ATLAS_CIRCUIT_NOTES.map((item) => (
                  <div
                    key={item.name}
                    className="rounded-xl bg-black/40 border border-white/10 p-2.5 flex flex-col gap-1"
                  >
                    <div className="flex items-center gap-2 font-semibold text-white/90 text-[11px]">
                      <span
                        className="w-3 h-3 rounded-sm shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span>{item.name}</span>
                    </div>
                    <p className="text-[11px] text-white/60 leading-snug">{item.scope}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Interactive Map Canvas + Quick Macrorregion Strip */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
            {/* Left / Top: Interactive Map */}
            <div className="xl:col-span-8 flex flex-col gap-2.5">
              {/* Barra rápida de busca e zoom do mapa */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none" />
                    <input
                      type="text"
                      value={zoneQuery}
                      onChange={(e) => setZoneQuery(e.target.value)}
                      placeholder="Buscar região, povo ou dialeto..."
                      className="w-full bg-black/50 border border-white/10 focus:border-amber-400/50 rounded-xl pl-8 pr-7 py-1.5 text-xs text-white placeholder:text-white/30 outline-none"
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
                  <button
                    type="button"
                    onClick={() => setMapZoom((z) => (z === 1 ? 1.6 : 1))}
                    className={`px-3 py-1.5 rounded-xl border text-[11px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 ${
                      mapZoom > 1
                        ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                        : 'bg-white/[0.04] border-white/10 text-white/70 hover:text-white hover:bg-white/10'
                    }`}
                    title={mapZoom > 1 ? 'Reduzir zoom do mapa' : 'Ampliar mapa para explorar sub-regiões'}
                  >
                    {mapZoom > 1 ? <ZoomOut size={13} /> : <ZoomIn size={13} />}
                    <span className="font-mono">{mapZoom === 1 ? '1x' : '1.6x'}</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-white/55">
                  <span>Contornos geoculturais · subdivisões sob interação</span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <div
                      role="group"
                      aria-label="Estilo do mapa-base"
                      className="inline-flex items-center rounded-md border border-white/10 bg-white/[0.03] p-0.5"
                    >
                      <button
                        type="button"
                        aria-pressed={mapVariant === 'borderless'}
                        onClick={() => setMapVariant('borderless')}
                        className={`px-2 py-0.5 rounded-[5px] transition-colors cursor-pointer ${
                          mapVariant === 'borderless'
                            ? 'bg-amber-500/20 text-amber-200 border border-amber-400/35'
                            : 'text-white/55 hover:text-white/85 border border-transparent'
                        }`}
                        title="Usar mapa limpo sem fronteiras coloridas pintadas na arte"
                      >
                        Mapa: Sem bordas
                      </button>
                      <button
                        type="button"
                        aria-pressed={mapVariant === 'bordered'}
                        onClick={() => setMapVariant('bordered')}
                        className={`px-2 py-0.5 rounded-[5px] transition-colors cursor-pointer ${
                          mapVariant === 'bordered'
                            ? 'bg-amber-500/20 text-amber-200 border border-amber-400/35'
                            : 'text-white/55 hover:text-white/85 border border-transparent'
                        }`}
                        title="Usar mapa ilustrado original com bordas pintadas"
                      >
                        Com bordas
                      </button>
                    </div>
                    <button
                      type="button"
                      aria-pressed={showContours}
                      onClick={() => setShowContours((prev) => !prev)}
                      className={`px-2 py-1 rounded-md border transition-colors cursor-pointer ${
                        showContours
                          ? 'border-amber-400/35 text-amber-200 bg-amber-500/10'
                          : 'border-white/10 text-white/50 hover:text-white/80'
                      }`}
                    >
                      {showContours ? 'Contornos: ativos' : 'Contornos: ocultos'}
                    </button>
                  </div>
                </div>

                {matchingZones.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto custom-scrollbar">
                    {matchingZones.slice(0, 10).map((z) => (
                      <button
                        key={`match-${z.id}`}
                        type="button"
                        onClick={() => {
                          setActiveZoneId(z.id);
                          setZoneQuery('');
                        }}
                        className="px-2.5 py-1 rounded-lg bg-amber-500/12 hover:bg-amber-500/25 border border-amber-400/35 text-[11px] text-amber-100 flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <span className="font-mono text-amber-300 font-bold">{z.code}</span>
                        <span>{z.name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="relative rounded-2xl border border-amber-500/30 bg-[#0d0a12] overflow-auto custom-scrollbar shadow-[0_12px_40px_rgba(0,0,0,0.85)]">
                <div
                  className="relative transition-all duration-200"
                  style={{ width: mapZoom > 1 ? `${mapZoom * 100}%` : '100%' }}
                >
                  <img
                    src={activeMapImageUrl}
                    alt={
                      mapVariant === 'borderless'
                        ? 'Mapa Ilustrado sem fronteiras coloridas do Atlas Geocultural e Linguístico de Mereen'
                        : 'Mapa Ilustrado com bordas do Atlas Geocultural e Linguístico de Mereen'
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

                    {/* 1. Macrorregiões: contorno cartográfico contínuo, sem brilho neon. */}
                    {macrorregionPolygons.map((zone) => {
                      const selected = activeZoneId === zone.id;
                      const hovered = hoveredZoneId === zone.id;
                      const parent = activeZone.macrorregionId === zone.id;
                      const visible = showContours || selected || hovered || parent;
                      const opacity = selected ? 1 : hovered ? 0.92 : parent ? 0.76 : 0.53;
                      return (
                        <g
                          key={`macro-${zone.id}`}
                          className="cursor-pointer outline-none"
                          onMouseEnter={() => setHoveredZoneId(zone.id)}
                          onMouseLeave={() => setHoveredZoneId(null)}
                          onClick={() => activateZone(zone.id)}
                        >
                          <title>{`${zone.code} · ${zone.name}`}</title>
                          <path
                            d={ATLAS_ZONE_PATHS[zone.id]}
                            fillRule="evenodd"
                            fill={zone.color}
                            fillOpacity={selected ? 0.105 : hovered ? 0.08 : 0}
                            stroke="none"
                            pointerEvents="fill"
                            className="transition-[fill-opacity] duration-150"
                          />
                          {visible && (
                            <g pointerEvents="none" fill="none" strokeLinejoin="round" strokeLinecap="round">
                              <path
                                d={ATLAS_ZONE_PATHS[zone.id]}
                                stroke="#382B20"
                                strokeOpacity={opacity * 0.72}
                                strokeWidth={selected ? 3.6 : 2.7}
                                vectorEffect="non-scaling-stroke"
                              />
                              <path
                                d={ATLAS_ZONE_PATHS[zone.id]}
                                stroke={zone.color}
                                strokeOpacity={opacity}
                                strokeWidth={selected ? 2.1 : 1.35}
                                vectorEffect="non-scaling-stroke"
                              />
                            </g>
                          )}
                        </g>
                      );
                    })}

                    {/* 2. Subdivisões: limites de contato, recortados pela região-mãe.
                        Transparência no repouso para preservar os acidentes geográficos. */}
                    {clickablePolygons.map((zone) => {
                      const selected = activeZoneId === zone.id;
                      const hovered = hoveredZoneId === zone.id;
                      const hasKnowledge = knowsZoneLanguage(zone);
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
                          onClick={() => activateZone(zone.id)}
                          onKeyDown={(event) => onZoneKeyDown(event, zone.id)}
                        >
                          <title>{`${zone.code} · ${zone.name}`}</title>
                          <path
                            d={ATLAS_ZONE_PATHS[zone.id]}
                            fill={zone.color}
                            fillOpacity={selected ? 0.18 : hovered ? 0.12 : 0}
                            stroke="none"
                            pointerEvents="fill"
                            className="transition-[fill-opacity] duration-150"
                          />
                          {(selected || hovered) && (
                            <g pointerEvents="none" fill="none" strokeLinecap="round" strokeLinejoin="round">
                              <path
                                d={ATLAS_ZONE_PATHS[zone.id]}
                                stroke="#382B20"
                                strokeOpacity={0.8}
                                strokeWidth={3.3}
                                vectorEffect="non-scaling-stroke"
                              />
                              <path
                                d={ATLAS_ZONE_PATHS[zone.id]}
                                stroke={zone.color}
                                strokeOpacity={0.98}
                                strokeWidth={selected ? 1.9 : 1.5}
                                strokeDasharray={selected ? undefined : '5 3'}
                                vectorEffect="non-scaling-stroke"
                              />
                            </g>
                          )}
                          {hasKnowledge && (
                            <circle
                              cx={zone.pin.x}
                              cy={zone.pin.y}
                              r={18}
                              fill="none"
                              stroke="#F2DCA5"
                              strokeOpacity={0.9}
                              strokeWidth={1.2}
                              strokeDasharray="2 3"
                              vectorEffect="non-scaling-stroke"
                              pointerEvents="none"
                            />
                          )}
                        </g>
                      );
                    })}

                    {/* 3. Medalhões: hotspots transparentes, sem repintar a numeração. */}
                    {macrorregions.map((macro) => {
                      const selected = activeZoneId === macro.id;
                      const hovered = hoveredZoneId === macro.id;
                      const known = knowsZoneLanguage(macro);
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
                            activateZone(macro.id);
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
                          {(selected || hovered || known) && (
                            <circle
                              cx={macro.pin.x}
                              cy={macro.pin.y}
                              r={39}
                              fill="none"
                              stroke={selected || hovered ? macro.color : '#F2DCA5'}
                              strokeOpacity={selected || hovered ? 1 : 0.85}
                              strokeWidth={selected ? 2 : 1.3}
                              strokeDasharray={selected || hovered ? undefined : '2 3'}
                              vectorEffect="non-scaling-stroke"
                              pointerEvents="none"
                            />
                          )}
                          <title>{`${macro.code} · ${macro.name} — ${macro.subtitle}`}</title>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Live Hover / Selection HUD overlay on map */}
                <div className="pointer-events-none sticky bottom-2.5 left-2.5 right-2.5 p-2 flex items-center justify-between gap-2">
                  <div className="px-3 py-1.5 rounded-xl bg-black/80 backdrop-blur-md border border-amber-400/35 text-xs text-white shadow-lg flex items-center gap-2 max-w-full">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: (hoveredZone || activeZone).color }}
                    />
                    <span className="font-mono font-bold text-amber-300 shrink-0">
                      {(hoveredZone || activeZone).code}
                    </span>
                    <span className="font-semibold truncate">
                      {(hoveredZone || activeZone).name}
                    </span>
                    <span className="hidden sm:inline text-white/55 truncate">
                      — {(hoveredZone || activeZone).subtitle}
                    </span>
                  </div>
                </div>
              </div>

              {/* Macrorregion Index Bar (1..10) for swift direct selection */}
              <div className="flex flex-wrap gap-1.5">
                {macrorregions.map((macro) => {
                  const isMacroGroupActive =
                    activeZone.macrorregionId === macro.macrorregionId;
                  return (
                    <button
                      key={macro.id}
                      type="button"
                      onClick={() => setActiveZoneId(macro.id)}
                      className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-semibold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                        isMacroGroupActive
                          ? 'bg-amber-500/18 text-white border-amber-400/50 shadow-[0_0_12px_rgba(245,158,11,0.2)]'
                          : 'bg-white/[0.03] text-white/65 border-white/10 hover:text-white hover:bg-white/[0.07]'
                      }`}
                    >
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: macro.color }}
                      />
                      <span className="font-mono text-amber-300 font-bold">{macro.code}</span>
                      <span>{macro.name}</span>
                    </button>
                  );
                })}
              </div>

              {/* Sub-region Navigation Tabs for the currently selected Macrorregion */}
              {siblingZones.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-white/10">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-white/45 mr-1">
                    Zonas de {activeZone.macrorregionTitle.split('·')[0].trim()}:
                  </span>
                  {siblingZones.map((sub) => {
                    const isCurrent = sub.id === activeZone.id;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => setActiveZoneId(sub.id)}
                        className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                          isCurrent
                            ? 'bg-white/[0.08] border-white/25 text-white shadow-sm'
                            : 'bg-white/[0.02] border-white/10 text-white/65 hover:text-white hover:bg-white/[0.06]'
                        }`}
                      >
                        <span className="font-mono text-[10px] font-bold" style={{ color: sub.color }}>
                          {sub.code}
                        </span>
                        <span>{sub.name}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right / Bottom: Rich Structured Verbete Panel */}
            <div className="xl:col-span-4 rounded-2xl border border-white/10 bg-white/[0.025] p-4 sm:p-5 flex flex-col gap-3.5 max-h-[66dvh] xl:max-h-[600px] overflow-y-auto custom-scrollbar">
              {/* Verbete Header */}
              <div className="border-b border-white/10 pb-3 flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 text-[11px] text-amber-300/90 font-medium">
                      <span className="font-mono font-bold">{activeZone.code}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {activeZone.kind === 'macrorregiao'
                          ? 'Macrorregião'
                          : activeZone.kind === 'especial'
                            ? 'Situação Linguística Especial'
                            : 'Sub-região & Dialeto'}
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
                  <span className="text-[10px] uppercase tracking-widest font-bold text-white/50">
                    Línguas & Dialetos Presentes {readonly ? '' : '(clique p/ marcar na ficha)'}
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
                  <span className="text-[10px] uppercase tracking-wider font-bold text-amber-300/80 block mb-0.5">
                    Território e Povoamento
                  </span>
                  <p className="text-slate-300">{activeZone.territorio}</p>
                </div>

                <div className="pt-2 border-t border-white/5">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-violet-300/80 flex items-center gap-1.5 mb-0.5">
                    <Users size={11} />
                    Povos Comparáveis (Referência Editorial)
                  </span>
                  <p className="text-slate-300">{activeZone.culturalParallels}</p>
                </div>

                <div className="pt-2 border-t border-white/5">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-cyan-300/80 block mb-0.5">
                    Organização Social
                  </span>
                  <p className="text-slate-300">{activeZone.organizacaoSocial}</p>
                </div>

                <div className="pt-2 border-t border-white/5">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-emerald-300/80 block mb-0.5">
                    Vida Cotidiana e Costumes
                  </span>
                  <p className="text-slate-300">{activeZone.vidaCotidiana}</p>
                </div>

                <div className="pt-2 border-t border-white/5">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-amber-300/80 flex items-center gap-1.5 mb-1">
                    <Hammer size={11} />
                    Saberes e Cultura Material
                  </span>
                  <div className="text-slate-200 font-medium">
                    {activeZone.saberes.join(' · ')}
                  </div>
                </div>

                <div className="pt-2 border-t border-white/5">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-white/55 block mb-0.5">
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
        </div>
      </div>
    </div>,
    document.body
  );
};
