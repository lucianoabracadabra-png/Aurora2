import React, { useCallback, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Globe2, Map as MapIcon, MapPin, Sparkles, X } from 'lucide-react';
import {
  ATLAS_LANGUAGE_FAMILIES,
  LANGUAGE_TOOLTIPS,
  LanguageTooltipInfo,
} from '../../data/atlasMereenData';
import {LazyAtlasModal} from './LazyAtlasModal';

export interface TooltipAnchorState {
  info: LanguageTooltipInfo;
  rect: { top: number; bottom: number; left: number; width: number };
}

export const LanguageFloatingTooltip: React.FC<{ anchor: TooltipAnchorState | null }> = ({ anchor }) => {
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
      className="fixed z-[120] pointer-events-none rounded-2xl border border-violet-400/35 bg-[#090617]/96 backdrop-blur-xl p-3.5 shadow-[0_18px_48px_rgba(0,0,0,0.92)] text-left animate-in fade-in duration-100"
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

export interface LanguageSelectorProps {
  selectedLanguages?: string[];
  onChange: (languages: string[]) => void;
  readonly?: boolean;
  showAtlasShortcut?: boolean;
  onOpenAtlas?: (zoneId:string)=>void;
  accentColor?: string;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  selectedLanguages: rawLanguages = [],
  onChange,
  readonly = false,
  showAtlasShortcut = true,
  onOpenAtlas,
  accentColor,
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
    setIsOpen(false);
    if(onOpenAtlas){onOpenAtlas(zoneId);return;}
    setAtlasInitialZone(zoneId);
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
          style={accentColor ? { borderColor: `${accentColor}30` } : undefined}
          className="language-selector-container flex-1 py-2 px-3.5 rounded-xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.05] text-white/80 hover:text-white transition-all flex items-center justify-between group cursor-pointer"
          title="Clique para abrir o painel de idiomas"
        >
          <div className="flex items-center gap-2">
            <Globe2
              size={14}
              style={accentColor ? { color: accentColor } : undefined}
              className={`${accentColor ? '' : 'text-violet-400'} group-hover:scale-110 transition-transform`}
            />
            <span className="text-xs font-semibold tracking-wide text-white/90">Idiomas</span>
          </div>
          <span
            style={
              accentColor
                ? {
                    color: accentColor,
                    backgroundColor: `${accentColor}22`,
                    borderColor: `${accentColor}50`,
                  }
                : undefined
            }
            className={`text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${
              accentColor ? '' : 'text-violet-300 bg-violet-500/15 border-violet-500/30 group-hover:border-violet-500/50'
            }`}
          >
            {selectedLanguages.length}
          </span>
        </button>

        {showAtlasShortcut && <button
          id="identity-atlas-button"
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setAtlasInitialZone('3');
            setIsAtlasOpen(true);
          }}
          className="language-selector-container py-2 px-3.5 rounded-xl border border-amber-500/25 bg-amber-500/[0.06] hover:bg-amber-500/15 hover:border-amber-400/50 text-amber-200 hover:text-white transition-all flex items-center gap-1.5 group cursor-pointer shrink-0 shadow-[0_0_12px_rgba(245,158,11,0.1)]"
          title="Abrir Atlas"
        >
          <MapIcon size={14} className="text-amber-300 group-hover:scale-110 transition-transform" />
          <span className="text-xs font-bold tracking-wide">Atlas</span>
        </button>}
      </div>

      <LazyAtlasModal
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
          className="fixed inset-0 z-[75] flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-md"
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
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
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
                {ATLAS_LANGUAGE_FAMILIES.map((family) => {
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
                        {family.dialects.map((dialect) => {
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
