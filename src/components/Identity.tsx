import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Identity as IdentityType } from '../types';
import {
  Check,
  Globe2,
  X,
  Camera,
  ZoomIn,
  ZoomOut,
  Search,
  Upload,
  RotateCcw,
  ScrollText,
  BookOpen,
  Compass,
  Map as MapIcon,
  AlertCircle,
  Loader2,
  ShieldCheck,
  MapPin,
  Info,
  Hammer,
  Users,
  Sparkles,
  Crop,
} from 'lucide-react';
import { Modal } from './ui/Modal';
import { AutoGrowTextarea } from './ui/AutoGrowTextarea';
import { ImageCropModal } from './ui/ImageCropModal';
import {
  ACCEPTED_INPUT_ACCEPT,
  detectAnimatedOrVideoFile,
  isWebmMedia,
  sanitizeAvatarUrl,
  uploadCharacterPortraitToSupabase,
} from '../utils/imageUpload';
import {
  ATLAS_CIRCUIT_NOTES,
  ATLAS_LANGUAGE_FAMILIES,
  ATLAS_MAP_HEIGHT,
  ATLAS_MAP_IMAGE_URL,
  ATLAS_MAP_WIDTH,
  ATLAS_ZONES,
  AtlasMapZone,
  LANGUAGE_TOOLTIPS,
  LanguageTooltipInfo,
} from '../data/atlasMereenData';

const defaultPortrait = '/assets/images/character_portrait_1789770891084.jpg';

type Props = {
  data: IdentityType;
  update: (field: keyof IdentityType, value: string | string[]) => void;
  readonly?: boolean;
};

function formatBytes(bytes: number): string {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const InlineInput = ({ 
  label, 
  value, 
  onChange, 
  fullWidth = false, 
  readonly = false,
  placeholder = "Vazio"
}: { 
  label: string; 
  value: string; 
  onChange: (v: string) => void; 
  fullWidth?: boolean; 
  readonly?: boolean;
  placeholder?: string;
}) => (
  <div className={`flex flex-col gap-1 ${fullWidth ? 'col-span-full' : ''} group`}>
    <span className="text-[10px] tracking-widest text-violet-400/60 uppercase font-medium group-focus-within:text-violet-400 transition-all drop-shadow-[0_0_8px_rgba(167,139,250,0)] group-focus-within:drop-shadow-[0_0_8px_rgba(167,139,250,0.5)]">
      {label}
    </span>
    {readonly ? (
      <div className="text-slate-200 text-sm py-1 border-b border-transparent min-w-0">
        {value || <span className="text-white/30 italic">{placeholder}</span>}
      </div>
    ) : (
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="bg-transparent border-b border-white/10 focus:border-violet-400 outline-none text-slate-200 text-sm py-1 transition-all w-full focus:shadow-[0_1px_8px_-2px_rgba(167,139,250,0.5)] min-w-0 placeholder:text-white/25 placeholder:italic"
      />
    )}
  </div>
);

const AtlasModal = ({
  isOpen,
  onClose,
  selectedLanguages,
  onToggleLanguage,
  readonly = false,
  initialZoneId = '3',
}: {
  isOpen: boolean;
  onClose: () => void;
  selectedLanguages: string[];
  onToggleLanguage: (lang: string) => void;
  readonly?: boolean;
  initialZoneId?: string;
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

interface TooltipAnchorState {
  info: LanguageTooltipInfo;
  rect: { top: number; bottom: number; left: number; width: number };
}

const LanguageFloatingTooltip = ({ anchor }: { anchor: TooltipAnchorState | null }) => {
  if (!anchor || typeof document === 'undefined' || typeof window === 'undefined') return null;
  const { info, rect } = anchor;

  const tooltipWidth = Math.min(340, window.innerWidth - 24);
  const centerX = rect.left + rect.width / 2;
  const clampedLeft = Math.max(
    12,
    Math.min(window.innerWidth - tooltipWidth - 12, centerX - tooltipWidth / 2)
  );
  const showBelow = rect.top < 250;
  const topPosition = showBelow ? rect.bottom + 8 : Math.max(12, rect.top - 8);

  return createPortal(
    <div
      role="tooltip"
      style={{
        left: `${clampedLeft}px`,
        top: `${topPosition}px`,
        width: `${tooltipWidth}px`,
        transform: showBelow ? 'translateY(0)' : 'translateY(-100%)',
      }}
      className="fixed z-[80] pointer-events-none rounded-2xl border border-violet-400/35 bg-[#090617]/96 backdrop-blur-xl p-3.5 shadow-[0_18px_48px_rgba(0,0,0,0.92)] text-left animate-in fade-in duration-100"
    >
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: info.accentColor }}
          />
          <span className="font-bold text-sm text-white truncate">{info.name}</span>
        </div>
        <span className="text-[10px] font-mono text-amber-300 shrink-0">
          {info.kind === 'tronco' ? 'Tronco' : info.root}
        </span>
      </div>

      <div className="flex flex-col gap-1.5 mt-2 text-[11px] leading-snug">
        <div>
          <span className="text-amber-300/90 font-semibold">Onde é presente: </span>
          <span className="text-slate-200">{info.wherePresent}</span>
        </div>
        <div>
          <span className="text-violet-300/90 font-semibold">Usabilidade: </span>
          <span className="text-slate-200">{info.usability}</span>
        </div>
        <div>
          <span className="text-emerald-300/90 font-semibold">Ofícios: </span>
          <span className="text-slate-300">{info.trades}</span>
        </div>
        <div className="text-[10px] text-white/55 pt-1 border-t border-white/5">
          {info.caveat}
        </div>
      </div>
    </div>,
    document.body
  );
};

const LanguageSelector = ({
  selectedLanguages: rawLanguages = [],
  onChange,
  readonly = false,
}: {
  selectedLanguages?: string[];
  onChange: (languages: string[]) => void;
  readonly?: boolean;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isAtlasOpen, setIsAtlasOpen] = useState(false);
  const [atlasInitialZone, setAtlasInitialZone] = useState<string>('3');
  const [tooltipAnchor, setTooltipAnchor] = useState<TooltipAnchorState | null>(null);
  const [pinnedInfo, setPinnedInfo] = useState<LanguageTooltipInfo | null>(
    LANGUAGE_TOOLTIPS['Piogriessini']
  );

  const selectedLanguages = Array.isArray(rawLanguages) ? rawLanguages : [];

  const toggleLanguage = (lang: string) => {
    if (readonly) return;
    if (selectedLanguages.includes(lang)) {
      onChange(selectedLanguages.filter((l) => l !== lang));
    } else {
      onChange([...selectedLanguages, lang]);
    }
  };

  const handleHoverLanguage = useCallback(
    (name: string, el: HTMLElement | null) => {
      const info = LANGUAGE_TOOLTIPS[name];
      if (!info) return;
      setPinnedInfo(info);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      setTooltipAnchor({
        info,
        rect: {
          top: rect.top,
          bottom: rect.bottom,
          left: rect.left,
          width: rect.width,
        },
      });
    },
    []
  );

  const handleLeaveLanguage = useCallback(() => {
    setTooltipAnchor(null);
  }, []);

  const openAtlasAtZone = (zoneId: string) => {
    setTooltipAnchor(null);
    setAtlasInitialZone(zoneId);
    setIsOpen(false);
    setIsAtlasOpen(true);
  };

  return (
    <div className="w-full col-span-full mt-1">
      <div className="flex items-center gap-2">
        <button
          id="identity-languages-button"
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsOpen(true);
          }}
          className="language-selector-container flex-1 py-2 px-3.5 rounded-xl border border-white/10 bg-white/[0.02] hover:bg-violet-500/10 hover:border-violet-500/30 text-white/80 hover:text-white transition-all flex items-center justify-between group cursor-pointer"
          title="Clique para abrir o painel de idiomas"
        >
          <div className="flex items-center gap-2">
            <Globe2 size={14} className="text-violet-400 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-semibold tracking-wide text-white/90">Idiomas</span>
          </div>
          <span className="text-[11px] font-mono font-bold text-violet-300 bg-violet-500/15 px-2.5 py-0.5 rounded-full border border-violet-500/30 group-hover:border-violet-500/50">
            {selectedLanguages.length}
          </span>
        </button>

        <button
          id="identity-atlas-button"
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setAtlasInitialZone('3');
            setIsAtlasOpen(true);
          }}
          className="language-selector-container py-2 px-3.5 rounded-xl border border-amber-500/25 bg-amber-500/[0.06] hover:bg-amber-500/15 hover:border-amber-400/50 text-amber-200 hover:text-white transition-all flex items-center gap-1.5 group cursor-pointer shrink-0 shadow-[0_0_12px_rgba(245,158,11,0.1)]"
          title="Abrir Atlas Geocultural & Linguístico de Mereen"
        >
          <MapIcon size={14} className="text-amber-300 group-hover:scale-110 transition-transform" />
          <span className="text-xs font-bold tracking-wide">Atlas</span>
        </button>
      </div>

      <AtlasModal
        isOpen={isAtlasOpen}
        onClose={() => setIsAtlasOpen(false)}
        selectedLanguages={selectedLanguages}
        onToggleLanguage={toggleLanguage}
        readonly={readonly}
        initialZoneId={atlasInitialZone}
      />

      {isOpen && <LanguageFloatingTooltip anchor={tooltipAnchor} />}

      {isOpen && typeof document !== 'undefined' && createPortal(
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-md" 
          onClick={(e) => {
            e.stopPropagation();
            setTooltipAnchor(null);
            setIsOpen(false);
          }}
          onMouseDown={(e) => {
            e.stopPropagation();
            if (e.target === e.currentTarget) {
              setTooltipAnchor(null);
              setIsOpen(false);
            }
          }}
        >
          <div 
            className="bg-[#05050a] border border-white/15 rounded-2xl sm:rounded-[2rem] w-full max-w-3xl max-h-[88dvh] flex flex-col shadow-[0_20px_60px_rgba(0,0,0,0.92)] overflow-hidden" 
            onClick={e => e.stopPropagation()}
            onMouseDown={e => e.stopPropagation()}
          >
            <div className="p-5 sm:p-6 border-b border-white/10 bg-gradient-to-r from-violet-500/12 to-transparent relative flex items-start justify-between gap-4 shrink-0">
              <div>
                <h3 className="font-bold text-base sm:text-lg text-white flex items-center gap-2.5">
                  <Globe2 size={22} className="text-violet-400" />
                  Painel de Idiomas
                </h3>
                <p className="text-xs text-white/50 mt-1 tracking-wide">
                  {readonly
                    ? 'Passe o mouse ou toque para ver onde cada idioma é falado e sua utilidade.'
                    : 'Selecione os troncos/dialetos do personagem. Passe o mouse para ver região e usabilidade.'}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    openAtlasAtZone(pinnedInfo?.mapZoneId || '3');
                  }}
                  className="px-3 py-1.5 rounded-xl border border-amber-500/35 bg-amber-500/12 hover:bg-amber-500/20 text-amber-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <MapIcon size={14} />
                  <span>Abrir Atlas</span>
                </button>
                <button 
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setTooltipAnchor(null);
                    setIsOpen(false);
                  }}
                  className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
            
            <div
              className="p-4 sm:p-6 overflow-y-auto flex-1 custom-scrollbar"
              onScroll={() => setTooltipAnchor(null)}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {ATLAS_LANGUAGE_FAMILIES.map(family => {
                   const isRootSelected = selectedLanguages.includes(family.root);
                   const rootTooltip = LANGUAGE_TOOLTIPS[family.root];
                   return (
                     <div key={family.root} className="bg-white/[0.025] border border-white/10 rounded-2xl p-4 flex flex-col gap-3 transition-colors hover:bg-white/[0.04]">
                       <div className="flex items-center justify-between gap-2">
                         <button
                           type="button"
                           onMouseEnter={(e) => handleHoverLanguage(family.root, e.currentTarget)}
                           onMouseLeave={handleLeaveLanguage}
                           onFocus={(e) => handleHoverLanguage(family.root, e.currentTarget)}
                           onBlur={handleLeaveLanguage}
                           onClick={() => {
                             if (rootTooltip) setPinnedInfo(rootTooltip);
                             if (!readonly) toggleLanguage(family.root);
                           }}
                           className={`flex-1 flex items-center justify-between p-2 -m-2 rounded-xl transition-colors text-left ${readonly ? 'cursor-help' : 'cursor-pointer hover:bg-white/5'}`}
                         >
                           <span className="flex items-center gap-2 min-w-0">
                             <span
                               className="w-2 h-2 rounded-full shrink-0"
                               style={{ backgroundColor: rootTooltip?.accentColor || '#a78bfa' }}
                             />
                             <span className={`font-bold text-sm tracking-wide truncate ${isRootSelected ? 'text-violet-300 drop-shadow-[0_0_8px_currentColor]' : 'text-slate-200'}`}>
                               {family.root}
                             </span>
                           </span>
                           <div className={`w-4 h-4 rounded-md border flex items-center justify-center transition-all flex-shrink-0 ${isRootSelected ? 'bg-violet-500 border-violet-400 shadow-[0_0_8px_rgba(139,92,246,0.6)]' : 'border-white/20 bg-black/20'} ${readonly && !isRootSelected ? 'opacity-30' : ''}`}>
                             {isRootSelected && <Check size={12} className="text-white" />}
                           </div>
                         </button>
                       </div>
                       
                       <div className="flex flex-wrap gap-1.5 pt-3 border-t border-white/10">
                          {family.dialects.map(dialect => {
                            const isSelected = selectedLanguages.includes(dialect);
                            const tip = LANGUAGE_TOOLTIPS[dialect];
                            return (
                              <button
                                key={dialect}
                                type="button"
                                onMouseEnter={(e) => handleHoverLanguage(dialect, e.currentTarget)}
                                onMouseLeave={handleLeaveLanguage}
                                onFocus={(e) => handleHoverLanguage(dialect, e.currentTarget)}
                                onBlur={handleLeaveLanguage}
                                onClick={() => {
                                  if (tip) setPinnedInfo(tip);
                                  if (!readonly) toggleLanguage(dialect);
                                }}
                                className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1.5 rounded-lg border transition-all flex items-center gap-1.5 ${
                                  isSelected 
                                    ? 'bg-violet-500/22 text-violet-200 border-violet-400/55 shadow-[0_0_10px_rgba(139,92,246,0.2)]'
                                    : 'bg-white/[0.025] text-slate-300 border-white/10 hover:bg-white/10 hover:text-white'
                                } ${readonly ? 'cursor-help' : 'cursor-pointer'} ${readonly && !isSelected ? 'opacity-65' : ''}`}
                              >
                                {isSelected && <Check size={11} className="text-violet-300" />}
                                <span>{dialect}</span>
                              </button>
                            );
                          })}
                       </div>
                     </div>
                   );
                })}
              </div>

              {/* Special linguistic note reminder (outside 24 dialects) */}
              <div className="mt-4 px-3.5 py-2.5 rounded-xl bg-white/[0.02] border border-white/10 text-[11px] text-white/55 flex items-start gap-2">
                <Sparkles size={13} className="text-amber-300 shrink-0 mt-0.5" />
                <span>
                  Casos especiais: <strong className="text-white/80">Falares dos Laores</strong> (Ailaor),{' '}
                  <strong className="text-white/80">Língua Contemporânea Iakaré</strong> (Ari-Ka-Uè) e{' '}
                  <strong className="text-white/80">Tradição Amuthina</strong> (Zimun) — explore cada um no Atlas.
                </span>
              </div>
            </div>

            {/* Bottom Contextual Inspector Bar (works great on touch + direct Atlas jump) */}
            {pinnedInfo && (
              <div className="px-4 sm:px-6 py-3 border-t border-white/10 bg-[#080614] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shrink-0">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: pinnedInfo.accentColor }}
                    />
                    <span>{pinnedInfo.name}</span>
                    <span className="text-[11px] font-mono font-normal text-amber-300">
                      {pinnedInfo.regionName}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 mt-0.5 line-clamp-2">
                    {pinnedInfo.usability}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => openAtlasAtZone(pinnedInfo.mapZoneId)}
                  className="px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 self-start sm:self-center"
                >
                  <MapPin size={13} />
                  <span>Ver no Atlas</span>
                </button>
              </div>
            )}
            
            <div className="px-4 sm:px-6 py-3.5 border-t border-white/10 bg-white/[0.015] shrink-0">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setTooltipAnchor(null);
                  setIsOpen(false);
                }}
                className="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs uppercase tracking-widest transition-colors shadow-[0_0_20px_rgba(139,92,246,0.3)] cursor-pointer"
              >
                Fechar Painel
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export const Identity: React.FC<Props & { expanded?: boolean }> = ({ data, update, readonly = false, expanded = true }) => {
  const [showLightbox, setShowLightbox] = useState(false);
  const [isBackgroundModalOpen, setIsBackgroundModalOpen] = useState(false);
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [avatarUrlInput, setAvatarUrlInput] = useState('');
  const [imgError, setImgError] = useState(false);
  const [isUploadingPortrait, setIsUploadingPortrait] = useState(false);
  const [uploadStatusText, setUploadStatusText] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadStatsBadge, setUploadStatsBadge] = useState<string | null>(null);
  const [pendingCropFile, setPendingCropFile] = useState<File | null>(null);
  const [cropPreviewUrl, setCropPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    setImgError(false);
  }, [data.avatarUrl]);

  const sanitizedCurrentUrl = data.avatarUrl ? sanitizeAvatarUrl(data.avatarUrl) : null;
  const imageSrc = !imgError && sanitizedCurrentUrl ? sanitizedCurrentUrl : defaultPortrait;
  const isVideoPortrait = isWebmMedia(imageSrc);

  const uploadPortraitDirectly = async (file: File) => {
    setUploadError(null);
    setUploadStatsBadge(null);
    setIsUploadingPortrait(true);
    setUploadStatusText('Analisando imagem...');

    const res = await uploadCharacterPortraitToSupabase(
      file,
      data.name || 'personagem',
      (status) => setUploadStatusText(status)
    );

    setIsUploadingPortrait(false);
    setUploadStatusText('');

    if (!res.success || !res.publicUrl) {
      setUploadError(res.error || 'Falha no envio da imagem.');
      return;
    }

    setAvatarUrlInput(res.publicUrl);
    update('avatarUrl', res.publicUrl);
    if (res.wasCompressed) {
      setUploadStatsBadge(
        `Comprimido de ${formatBytes(res.originalBytes)} → ${formatBytes(res.finalBytes)}`
      );
    } else {
      setUploadStatsBadge(`Enviado (${formatBytes(res.finalBytes)})`);
    }
  };

  const handlePortraitFileSelect = async (file: File | undefined | null) => {
    if (!file) return;
    setUploadError(null);
    setUploadStatsBadge(null);
    const kind = await detectAnimatedOrVideoFile(file);
    if (kind.isVideo) {
      await uploadPortraitDirectly(file);
      return;
    }
    setCropPreviewUrl(null);
    setPendingCropFile(file);
  };

  return (
    <div className="relative transition-all duration-500 ease-in-out">

      <div className="flex flex-col sm:flex-row gap-4 sm:gap-5 items-center sm:items-start transition-all duration-500 ease-in-out">
        {/* Retrato 16:9 Vertical com transição suave de escala */}
        <div className="identity-image-container flex flex-col items-center shrink-0 transition-all duration-500 ease-in-out">
          <div 
            id="character-portrait-card"
            className={`relative aspect-[9/16] rounded-2xl overflow-hidden border border-white/10 bg-black/60 shadow-[0_12px_32px_rgba(0,0,0,0.7)] group/portrait cursor-pointer select-none transition-all duration-500 ease-in-out hover:border-violet-400/40 hover:shadow-[0_12px_32px_rgba(139,92,246,0.25)] ${
              expanded 
                ? 'w-36 sm:w-40 md:w-44' 
                : 'w-14 sm:w-16'
            }`}
            onClick={(e) => {
              e.stopPropagation();
              setShowLightbox(true);
            }}
            title={readonly ? "Clique para ver em tela cheia (16:9 vertical)" : "Retrato do Personagem (16:9 vertical)"}
          >
            {isVideoPortrait ? (
              <video
                src={imageSrc}
                autoPlay
                loop
                muted
                playsInline
                onError={() => setImgError(true)}
                className="w-full h-full object-cover transition-transform duration-500 group-hover/portrait:scale-105"
              />
            ) : (
              <img 
                src={imageSrc} 
                alt={data.name || 'Retrato do Personagem'} 
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover transition-transform duration-500 group-hover/portrait:scale-105" 
              />
            )}
            
            {/* Degradê superior e inferior */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/30 pointer-events-none" />

            {/* Ícone de zoom para abrir lightbox */}
            <div className="absolute top-2 right-2 p-1.5 rounded-md bg-black/50 backdrop-blur-md border border-white/10 text-white/70 opacity-0 group-hover/portrait:opacity-100 transition-opacity">
              <ZoomIn size={12} />
            </div>

            {/* Nome do personagem no rodapé do retrato (apenas expandido) */}
            {expanded && (
              <div className="absolute bottom-2.5 inset-x-2 text-center pointer-events-none transition-opacity duration-300">
                <span className="text-[10px] uppercase font-bold tracking-widest text-violet-200 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] truncate block">
                  {data.name || 'Personagem'}
                </span>
              </div>
            )}

            {/* Botão de edição sobre a imagem quando não readonly e expandido */}
            {!readonly && expanded && (
              <div 
                className="absolute inset-0 bg-black/60 backdrop-blur-[2px] opacity-0 group-hover/portrait:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-2 cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  setAvatarUrlInput(data.avatarUrl || '');
                  setIsAvatarModalOpen(true);
                }}
              >
                <div className="p-2.5 rounded-full bg-violet-500/90 text-white shadow-[0_0_15px_rgba(139,92,246,0.6)]">
                  <Camera size={18} />
                </div>
                <span className="text-[10px] text-white font-semibold uppercase tracking-wider text-center">
                  Trocar Foto
                </span>
              </div>
            )}
          </div>

          {/* Ações da imagem no modo edição com animação de expansão */}
          {!readonly && (
            <div className={`grid transition-all duration-500 ease-in-out ${expanded ? 'grid-rows-[1fr] opacity-100 mt-2' : 'grid-rows-[0fr] opacity-0 pointer-events-none'}`}>
              <div className="overflow-hidden flex items-center gap-1.5 w-full justify-center">
                <button
                  id="btn-url-portrait"
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setAvatarUrlInput(data.avatarUrl || '');
                    setUploadError(null);
                    setUploadStatsBadge(null);
                    setIsAvatarModalOpen(true);
                  }}
                  className="text-[10px] py-1 px-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white transition-colors flex items-center gap-1 cursor-pointer"
                  title="Enviar imagem ou colar URL"
                >
                  <Upload size={10} />
                  <span>Trocar Foto</span>
                </button>

                {data.avatarUrl && data.avatarUrl !== defaultPortrait && (
                  <button
                    id="btn-reset-portrait"
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      update('avatarUrl', defaultPortrait);
                    }}
                    className="text-[10px] p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 hover:text-rose-300 border border-white/10 text-white/50 transition-colors cursor-pointer"
                    title="Restaurar imagem padrão"
                  >
                    <RotateCcw size={11} />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Campos de Identidade com transição suave */}
        <div className="flex-1 min-w-0 w-full flex flex-col gap-2.5 transition-all duration-500 ease-in-out">
          {/* Linha principal: Sempre visível (Nome e Arquétipo) */}
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InlineInput label="Nome" value={data.name} onChange={(v) => update('name', v)} readonly={readonly} placeholder="Nome" />
            <InlineInput label="Arquétipo" value={data.archetype || ''} onChange={(v) => update('archetype', v)} readonly={readonly} placeholder="Arquétipo" />
          </div>

          {/* Campos intermediários expansíveis: Altura, Peso, Cabelo, Olhos, Pele, Idade */}
          <div className={`grid transition-all duration-500 ease-in-out ${
            expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
          }`}>
            <div className="overflow-hidden grid grid-cols-2 gap-x-4 gap-y-3 pt-1">
              <InlineInput label="Altura" value={data.height} onChange={(v) => update('height', v)} readonly={readonly} />
              <InlineInput label="Peso" value={data.weight} onChange={(v) => update('weight', v)} readonly={readonly} />
              <InlineInput label="Cabelo" value={data.hair} onChange={(v) => update('hair', v)} readonly={readonly} />
              <InlineInput label="Olhos" value={data.eyes} onChange={(v) => update('eyes', v)} readonly={readonly} />
              <InlineInput label="Pele" value={data.skin} onChange={(v) => update('skin', v)} readonly={readonly} />
              <InlineInput label="Idade" value={data.age} onChange={(v) => update('age', v)} readonly={readonly} />
            </div>
          </div>

          {/* Ideais: Sempre visível */}
          <div className="w-full">
            <InlineInput fullWidth label="Ideais" value={data.ideals} onChange={(v) => update('ideals', v)} readonly={readonly} />
          </div>

          {/* Origem: Apenas no modo expandido */}
          <div className={`grid transition-all duration-500 ease-in-out ${
            expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
          }`}>
            <div className="overflow-hidden w-full pt-1">
              <InlineInput fullWidth label="Origem" value={data.origin} onChange={(v) => update('origin', v)} readonly={readonly} />
            </div>
          </div>

          {/* Seletor de Idiomas: Sempre visível */}
          <div className="w-full">
            <LanguageSelector selectedLanguages={data.languages || []} onChange={(v) => update('languages', v)} readonly={readonly} />
          </div>
        </div>
      </div>

      {/* Background / História do Personagem - Apenas no formato expandido (~180 caracteres e modal dedicado) */}
      {(() => {
        const bgRaw = data.background || '';
        const isLong = bgRaw.length > 180;
        const previewText = isLong ? `${bgRaw.slice(0, 180).trim()}...` : bgRaw;

        return (
          <div 
            className={`grid transition-all duration-500 ease-in-out ${
              expanded ? 'grid-rows-[1fr] opacity-100 mt-4 pt-4 border-t border-white/5' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="overflow-hidden flex flex-col gap-2 w-full">
              <div className="flex items-center justify-between">
                <span className="text-[10px] tracking-widest text-violet-400/80 uppercase font-bold flex items-center gap-1.5 drop-shadow-[0_0_8px_rgba(167,139,250,0.3)]">
                  <ScrollText size={13} className="text-violet-400" />
                  Background & História
                </span>
              </div>

              <div 
                onClick={() => setIsBackgroundModalOpen(true)}
                className="text-slate-200 text-sm py-2.5 px-3.5 bg-white/[0.015] hover:bg-white/[0.035] border border-white/10 hover:border-violet-500/40 rounded-2xl cursor-pointer transition-all flex flex-col gap-1.5 group/bg select-none shadow-xs"
                title="Clique para abrir a história em detalhes"
              >
                {previewText.trim() ? (
                  <p className="text-slate-300 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap break-words [overflow-wrap:anywhere] font-normal">
                    {previewText}
                  </p>
                ) : (
                  <span className="text-white/30 italic text-xs py-1">
                    {readonly 
                      ? 'Nenhum background registrado para este personagem.' 
                      : 'Nenhum background registrado. Clique aqui para escrever a história do personagem...'}
                  </span>
                )}

                {isLong && (
                  <span className="text-[10px] uppercase font-bold tracking-wider text-violet-400 group-hover/bg:text-violet-300 transition-colors flex items-center gap-1 mt-0.5">
                    <span>Continuar lendo</span>
                    <span>→</span>
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Modal Dedicado de Leitura e Edição Longa de Background */}
      {isBackgroundModalOpen && typeof document !== 'undefined' && createPortal(
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
          onClick={(e) => {
            e.stopPropagation();
            setIsBackgroundModalOpen(false);
          }}
        >
          <div 
            className="bg-[#070512] border border-violet-500/25 rounded-3xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-[0_20px_70px_rgba(0,0,0,0.95)] overflow-hidden animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-5 sm:p-6 border-b border-white/10 bg-gradient-to-r from-violet-950/40 via-purple-900/10 to-transparent flex items-center justify-between relative shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-violet-500/15 border border-violet-500/30 flex items-center justify-center text-violet-300 shadow-[0_0_15px_rgba(139,92,246,0.25)]">
                  <BookOpen size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-base sm:text-lg text-white flex items-center gap-2">
                    Background & História
                  </h3>
                  <span className="text-xs text-white/50 tracking-wide block font-medium">
                    {data.name || 'Personagem'} {data.origin ? `• ${data.origin}` : ''}
                  </span>
                </div>
              </div>

              <button 
                type="button"
                onClick={() => setIsBackgroundModalOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
                title="Fechar"
              >
                <X size={18} />
              </button>
            </div>

            {/* Content Body: Ambiente de texto longo apropriado para historinhas */}
            <div className="p-5 sm:p-7 overflow-y-auto flex-1 custom-scrollbar flex flex-col">
              {readonly ? (
                <div className="text-slate-100 text-sm sm:text-base leading-relaxed whitespace-pre-wrap break-words [overflow-wrap:anywhere] font-sans selection:bg-violet-500/30">
                  {data.background?.trim() ? (
                    data.background
                  ) : (
                    <span className="text-white/30 italic">Nenhum background registrado para este personagem.</span>
                  )}
                </div>
              ) : (
                <AutoGrowTextarea
                  minRows={14}
                  value={data.background || ''}
                  onChange={(e) => update('background', e.target.value)}
                  placeholder={`Era uma vez nas terras místicas...\n\nEscreva aqui a crônica, antecedentes, traumas, motivações, vínculos, juramentos e os segredos do seu personagem com liberdade para parágrafos longos...`}
                  className="w-full min-h-[340px] sm:min-h-[420px] bg-transparent border-none outline-none text-slate-100 text-sm sm:text-base leading-relaxed placeholder:text-white/20 placeholder:italic font-sans whitespace-pre-wrap break-words [overflow-wrap:anywhere]"
                  autoFocus
                />
              )}
            </div>

            {/* Footer */}
            <div className="p-4 sm:p-5 border-t border-white/10 bg-black/40 flex items-center justify-between gap-3 shrink-0">
              <span className="text-[11px] text-white/40 tracking-wide hidden sm:inline">
                {readonly ? 'Ambiente de leitura de crônica.' : 'Edição em tempo real • Quebras de linha e parágrafos preservados.'}
              </span>
              <button
                type="button"
                onClick={() => setIsBackgroundModalOpen(false)}
                className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-xs tracking-wider uppercase transition-all shadow-[0_0_15px_rgba(139,92,246,0.35)] cursor-pointer ml-auto"
              >
                {readonly ? 'Fechar' : 'Concluir Edição'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Lightbox / Visualização em tela cheia do retrato */}
      {showLightbox && typeof document !== 'undefined' && createPortal(
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
          onClick={(e) => {
            e.stopPropagation();
            setShowLightbox(false);
          }}
        >
          <div 
            className="relative flex flex-col items-center max-h-[92vh] max-w-sm w-full animate-in fade-in zoom-in-95 duration-200 ease-out"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              id="close-portrait-lightbox"
              onClick={() => setShowLightbox(false)}
              className="absolute -top-11 right-0 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              title="Fechar"
            >
              <X size={18} />
            </button>

            <div className="relative aspect-[9/16] w-full rounded-2xl overflow-hidden border border-violet-500/30 shadow-[0_0_50px_rgba(139,92,246,0.3)] bg-black">
              {isVideoPortrait ? (
                <video
                  src={imageSrc}
                  autoPlay
                  loop
                  muted
                  playsInline
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <img 
                  src={imageSrc} 
                  alt={data.name || 'Retrato'} 
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover" 
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none" />
              <div className="absolute bottom-4 inset-x-4 text-center">
                <h4 className="text-sm uppercase font-bold tracking-widest text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                  {data.name || 'Personagem'}
                </h4>
                {data.archetype && (
                  <p className="text-[11px] text-fuchsia-300 tracking-wider font-semibold">
                    {data.archetype}
                  </p>
                )}
                {data.origin && (
                  <p className="text-[10px] text-white/60 tracking-wider mt-0.5">
                    {data.origin}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Modal para Trocar Foto / Upload Supabase / URL do Retrato */}
      <Modal
        isOpen={isAvatarModalOpen}
        onClose={() => {
          if (!isUploadingPortrait) setIsAvatarModalOpen(false);
        }}
        title="Retrato do Personagem"
        subtitle="Envie uma imagem (até 10 MB; maiores são comprimidas para < 1 MB) ou cole a URL"
        icon={<Camera size={18} />}
        theme="violet"
        maxWidth="md"
        footer={
          <div className="flex items-center justify-between w-full gap-2">
            <button
              type="button"
              disabled={isUploadingPortrait}
              onClick={() => {
                update('avatarUrl', defaultPortrait);
                setIsAvatarModalOpen(false);
              }}
              className="px-3 py-2 text-xs font-semibold rounded-xl text-white/60 hover:text-white hover:bg-white/5 border border-white/10 transition-colors cursor-pointer disabled:opacity-40"
            >
              Usar Padrão
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isUploadingPortrait}
                onClick={() => setIsAvatarModalOpen(false)}
                className="px-3.5 py-2 text-xs font-semibold rounded-xl text-white/60 hover:text-white transition-colors cursor-pointer disabled:opacity-40"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isUploadingPortrait}
                onClick={() => {
                  const trimmed = avatarUrlInput.trim();
                  if (trimmed) {
                    const clean = sanitizeAvatarUrl(trimmed);
                    if (!clean) {
                      setUploadError('URL inválida. Utilize apenas endereços seguros https:// ou caminhos de assets válidos.');
                      return;
                    }
                    update('avatarUrl', clean);
                  }
                  setIsAvatarModalOpen(false);
                }}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-violet-600 hover:bg-violet-500 text-white shadow-[0_0_15px_rgba(167,139,250,0.3)] transition-all cursor-pointer disabled:opacity-40"
              >
                Salvar Foto
              </button>
            </div>
          </div>
        }
      >
        <div className="flex flex-col gap-4">
          {/* Upload direto para Supabase Storage */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-semibold tracking-wider uppercase text-violet-300/80 flex items-center gap-1.5">
                <ShieldCheck size={13} className="text-emerald-400" />
                <span>Upload Seguro (Supabase Storage)</span>
              </label>
              <span className="text-[10px] font-mono text-white/40">
                JPG · JPEG · PNG · APNG · GIF · WEBP · JFIF · WEBM
              </span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept={ACCEPTED_INPUT_ACCEPT}
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = '';
                handlePortraitFileSelect(f);
              }}
            />

            <button
              type="button"
              disabled={isUploadingPortrait}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (!isUploadingPortrait) {
                  handlePortraitFileSelect(e.dataTransfer.files?.[0]);
                }
              }}
              className="w-full py-5 px-4 rounded-2xl border border-dashed border-violet-400/40 bg-violet-500/[0.06] hover:bg-violet-500/10 hover:border-violet-400/70 transition-all flex flex-col items-center justify-center gap-2 text-center cursor-pointer disabled:opacity-60 disabled:cursor-wait"
            >
              {isUploadingPortrait ? (
                <>
                  <Loader2 size={22} className="text-violet-300 animate-spin" />
                  <span className="text-xs font-semibold text-violet-200">{uploadStatusText || 'Processando...'}</span>
                </>
              ) : (
                <>
                  <Upload size={20} className="text-violet-300" />
                  <span className="text-xs font-bold text-white">Clique ou arraste um arquivo aqui</span>
                  <span className="text-[10px] text-white/50">
                    Limite: 10 MB · Imagens acima de 10 MB são reduzidas automaticamente para &le; 1 MB
                  </span>
                </>
              )}
            </button>

            {uploadError && (
              <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-200 text-xs flex items-start gap-2">
                <AlertCircle size={15} className="text-rose-400 shrink-0 mt-0.5" />
                <span>{uploadError}</span>
              </div>
            )}

            {uploadStatsBadge && (
              <div className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-200 text-xs flex items-center gap-2">
                <Check size={14} className="text-emerald-400 shrink-0" />
                <span>{uploadStatsBadge}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-white/25">
            <div className="h-px flex-1 bg-white/10" />
            <span>ou cole uma URL externa</span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-semibold tracking-wider uppercase text-violet-300/80">
              URL da Imagem
            </label>
            <input
              type="url"
              value={avatarUrlInput}
              onChange={(e) => {
                setUploadError(null);
                setAvatarUrlInput(e.target.value);
              }}
              placeholder="https://exemplo.com/minha-imagem.jpg"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 focus:border-violet-400 focus:outline-none text-sm text-white placeholder:text-white/20 transition-all"
            />
          </div>

          {avatarUrlInput.trim() && sanitizeAvatarUrl(avatarUrlInput.trim()) && (
            <div className="flex flex-col items-center gap-2 pt-1">
              <span className="text-[10px] uppercase font-bold tracking-wider text-white/40">Pré-visualização</span>
              <div className="w-24 aspect-[9/16] rounded-xl overflow-hidden border border-white/10 bg-black/40">
                {isWebmMedia(avatarUrlInput.trim()) ? (
                  <video
                    src={sanitizeAvatarUrl(avatarUrlInput.trim())!}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img
                    src={sanitizeAvatarUrl(avatarUrlInput.trim())!}
                    alt="Pré-visualização"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                )}
              </div>
              {!isWebmMedia(avatarUrlInput.trim()) && (
                <button
                  type="button"
                  disabled={isUploadingPortrait}
                  onClick={() => {
                    setPendingCropFile(null);
                    setCropPreviewUrl(sanitizeAvatarUrl(avatarUrlInput.trim())!);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-violet-500/15 hover:bg-violet-500/25 border border-violet-500/35 text-violet-200 text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-40"
                >
                  <Crop size={13} />
                  <span>Cortar / Dimensionar Imagem</span>
                </button>
              )}
            </div>
          )}
        </div>
      </Modal>

      <ImageCropModal
        isOpen={Boolean(pendingCropFile || cropPreviewUrl)}
        file={pendingCropFile}
        sourceUrl={cropPreviewUrl}
        defaultAspect="9:16"
        theme="violet"
        title="Cortar & Dimensionar Retrato"
        onCancel={() => {
          setPendingCropFile(null);
          setCropPreviewUrl(null);
        }}
        onConfirmCropped={(croppedFile) => {
          setPendingCropFile(null);
          setCropPreviewUrl(null);
          void uploadPortraitDirectly(croppedFile);
        }}
        onSkipCropOriginal={
          pendingCropFile
            ? (originalFile) => {
                setPendingCropFile(null);
                setCropPreviewUrl(null);
                void uploadPortraitDirectly(originalFile);
              }
            : undefined
        }
      />
    </div>
  );
};
