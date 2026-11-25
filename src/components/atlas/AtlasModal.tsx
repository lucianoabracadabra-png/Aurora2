import React, { useEffect, useState } from 'react';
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
  ATLAS_MAP_HEIGHT,
  ATLAS_MAP_IMAGE_URL,
  ATLAS_MAP_WIDTH,
  ATLAS_ZONES,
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
  const [zoneQuery, setZoneQuery] = useState<string>('');
  const [mapZoom, setMapZoom] = useState<1 | 1.6>(1);

  useEffect(() => {
    if (isOpen && initialZoneId) {
      setActiveZoneId(initialZoneId);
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

  // Layer ordering inside SVG: macrorregions underneath -> subregions -> numbered emblems on top
  const macrorregionPolygons = ATLAS_ZONES.filter(
    (z) => z.kind === 'macrorregiao' && !['1', '4', '10'].includes(z.id)
  );
  const clickablePolygons = ATLAS_ZONES.filter(
    (z) => z.kind !== 'macrorregiao' || ['1', '4', '10'].includes(z.id)
  );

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
        className="bg-[#07050f] border border-amber-500/30 rounded-2xl sm:rounded-[2rem] w-full max-w-6xl max-h-[94dvh] flex flex-col shadow-[0_24px_80px_rgba(0,0,0,0.95)] overflow-hidden animate-in zoom-in-95 duration-200"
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
                  Um dialeto indica circuito de familiaridade, não etnia nem Estado único.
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
                        className="w-2.5 h-2.5 rounded-full shrink-0"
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
            <div className="xl:col-span-7 flex flex-col gap-2.5">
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
                    src={ATLAS_MAP_IMAGE_URL}
                    alt="Mapa Ilustrado do Atlas Geocultural e Linguístico de Mereen"
                    className="w-full h-auto block select-none contrast-[1.03]"
                    draggable={false}
                  />

                  {/* Clickable SVG Zone Overlay matched 1:1 to 1672x941 PNG */}
                  <svg
                    viewBox={`0 0 ${ATLAS_MAP_WIDTH} ${ATLAS_MAP_HEIGHT}`}
                    className="absolute inset-0 w-full h-full select-none"
                    role="img"
                    aria-label="Zonas interativas clicáveis do mapa de Mereen"
                  >
                    {/* Background macrorregions (subtle clickable outlines) */}
                    {macrorregionPolygons.map((zone) => {
                      const isSelected = activeZone.id === zone.id;
                      const isHovered = hoveredZoneId === zone.id;
                      const isParentOfActive =
                        activeZone.macrorregionId === zone.macrorregionId;

                      return (
                        <polygon
                          key={`macro-poly-${zone.id}`}
                          points={zone.polygon}
                          fill={zone.color}
                          fillOpacity={isSelected ? 0.2 : isHovered ? 0.14 : 0.01}
                          stroke={zone.color}
                          strokeOpacity={isSelected ? 0.85 : isHovered ? 0.65 : isParentOfActive ? 0.35 : 0}
                          strokeWidth={isSelected ? 4 : 2.5}
                          strokeDasharray="10 6"
                          strokeLinejoin="round"
                          className="cursor-pointer transition-all duration-150"
                          onMouseEnter={() => setHoveredZoneId(zone.id)}
                          onMouseLeave={() => setHoveredZoneId(null)}
                          onClick={() => setActiveZoneId(zone.id)}
                        />
                      );
                    })}

                    {/* Specific Dialects & Special Islands / Continents */}
                    {clickablePolygons.map((zone) => {
                      const isSelected = activeZone.id === zone.id;
                      const isHovered = hoveredZoneId === zone.id;
                      const hasKnowledge = knowsZoneLanguage(zone);

                      return (
                        <g
                          key={`zone-${zone.id}`}
                          className="cursor-pointer"
                          onMouseEnter={() => setHoveredZoneId(zone.id)}
                          onMouseLeave={() => setHoveredZoneId(null)}
                          onClick={() => setActiveZoneId(zone.id)}
                        >
                          <polygon
                            points={zone.polygon}
                            fill={zone.color}
                            fillOpacity={isSelected ? 0.34 : isHovered ? 0.24 : 0.03}
                            stroke={zone.color}
                            strokeOpacity={
                              isSelected ? 0.95 : isHovered ? 0.85 : hasKnowledge ? 0.42 : 0.14
                            }
                            strokeWidth={isSelected ? 4.5 : isHovered ? 3.5 : 1.5}
                            strokeLinejoin="round"
                            style={
                              isSelected || isHovered
                                ? { filter: `drop-shadow(0 0 12px ${zone.glow})` }
                                : undefined
                            }
                          />

                          {/* Pin highlight ring centered on the region's number/landmark */}
                          {(isSelected || isHovered || hasKnowledge) && (
                            <circle
                              cx={zone.pin.x}
                              cy={zone.pin.y}
                              r={isSelected ? 34 : isHovered ? 29 : 22}
                              fill="none"
                              stroke={zone.color}
                              strokeWidth={isSelected ? 4 : 2.5}
                              strokeDasharray={isSelected ? undefined : '6 4'}
                              style={
                                isSelected
                                  ? { filter: `drop-shadow(0 0 10px ${zone.glow})` }
                                  : undefined
                              }
                            />
                          )}
                        </g>
                      );
                    })}

                    {/* Dedicated top-layer circular hotspots on the 1..10 main numbered emblems */}
                    {macrorregions.map((macro) => {
                      const isSelected = activeZone.id === macro.id;
                      const isHovered = hoveredZoneId === macro.id;
                      return (
                        <g
                          key={`emblem-${macro.id}`}
                          className="cursor-pointer"
                          onMouseEnter={() => setHoveredZoneId(macro.id)}
                          onMouseLeave={() => setHoveredZoneId(null)}
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveZoneId(macro.id);
                          }}
                        >
                          <circle
                            cx={macro.pin.x}
                            cy={macro.pin.y}
                            r={34}
                            fill={macro.color}
                            fillOpacity={isSelected ? 0.28 : isHovered ? 0.22 : 0.01}
                            stroke={macro.color}
                            strokeOpacity={isSelected ? 1 : isHovered ? 0.9 : 0.28}
                            strokeWidth={isSelected ? 4 : 2}
                          />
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
                            ? 'bg-violet-500/25 border-violet-400/60 text-white shadow-sm'
                            : 'bg-white/[0.02] border-white/10 text-white/65 hover:text-white hover:bg-white/[0.06]'
                        }`}
                      >
                        <span className="font-mono text-[10px] text-amber-300 font-bold">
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
            <div className="xl:col-span-5 rounded-2xl border border-white/10 bg-white/[0.025] p-4 sm:p-5 flex flex-col gap-3.5 max-h-[66dvh] xl:max-h-[600px] overflow-y-auto custom-scrollbar">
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
