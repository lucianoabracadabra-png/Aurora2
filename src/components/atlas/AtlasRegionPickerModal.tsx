import React, { useMemo, useState } from 'react';
import { Compass, MapPin, Search, Check, Sparkles } from 'lucide-react';
import { Modal } from '../ui/Modal';
import {
  territories,
  macroTerritories,
  childrenOf,
  territoryById,
  atlasMatches,
  territorySearchText,
  type Territory,
} from '../../data/atlasTerritories';
import { ATLAS_CIRCUITS } from '../../data/atlasMereenData';

interface AtlasRegionPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedZoneId?: string;
  accentColor?: string;
  currentOriginText?: string;
  onSelectRegion: (payload: {
    originText: string;
    originZoneId: string;
    suggestedLanguages?: string[];
  }) => void;
  onOpenAtlasAt?: (zoneId: string) => void;
}

export function resolveOriginZoneId(origin?: string, originZoneId?: string): string | undefined {
  if (originZoneId && territoryById.has(originZoneId)) return originZoneId;
  const raw = (origin || '').trim();
  if (!raw) return undefined;
  const codeMatch = raw.match(/\b(10|[1-9])(?:\.([1-9]))?\b/);
  if (codeMatch) {
    const candidateId = codeMatch[2] ? `${codeMatch[1]}.${codeMatch[2]}` : codeMatch[1];
    if (territoryById.has(candidateId)) return candidateId;
  }
  const normalized = raw.toLowerCase();
  const exact = territories.find((t) => t.name.toLowerCase() === normalized);
  if (exact) return exact.id;
  const partial = territories.find((t) => normalized.includes(t.name.toLowerCase()));
  return partial?.id;
}

export const AtlasRegionPickerModal: React.FC<AtlasRegionPickerModalProps> = ({
  isOpen,
  onClose,
  selectedZoneId,
  accentColor,
  currentOriginText,
  onSelectRegion,
  onOpenAtlasAt,
}) => {
  const resolvedInitialId = useMemo(
    () => resolveOriginZoneId(currentOriginText, selectedZoneId) || '',
    [currentOriginText, selectedZoneId]
  );

  const [query, setQuery] = useState('');
  const [pickedId, setPickedId] = useState<string>(resolvedInitialId);
  const [customSuffix, setCustomSuffix] = useState('');

  React.useEffect(() => {
    if (isOpen) {
      setPickedId(resolvedInitialId);
      setQuery('');
      setCustomSuffix('');
    }
  }, [isOpen, resolvedInitialId]);

  const filteredGroups = useMemo(() => {
    const q = query.trim();
    return macroTerritories
      .map((macro) => {
        const kids = childrenOf(macro.id);
        if (!q) {
          return { macro, children: kids, showMacro: true };
        }
        const macroMatches = atlasMatches(territorySearchText(macro), q);
        const matchingKids = kids.filter((k) => atlasMatches(territorySearchText(k), q));
        if (!macroMatches && matchingKids.length === 0) return null;
        return {
          macro,
          children: macroMatches && matchingKids.length === 0 ? kids : matchingKids,
          showMacro: true,
        };
      })
      .filter((g): g is { macro: Territory; children: Territory[]; showMacro: boolean } => Boolean(g));
  }, [query]);

  const activeTerritory = pickedId ? territoryById.get(pickedId) : undefined;

  const handleConfirm = () => {
    if (!activeTerritory) return;
    const baseLabel = `${activeTerritory.code} · ${activeTerritory.name}`;
    const trimmedSuffix = customSuffix.trim();
    const originText = trimmedSuffix ? `${trimmedSuffix} (${baseLabel})` : baseLabel;
    onSelectRegion({
      originText,
      originZoneId: activeTerritory.id,
      suggestedLanguages: [...activeTerritory.languages],
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Escolher Região de Origem"
      subtitle="Selecione um território oficial do Atlas de Mereen & Conjuntos"
      icon={<Compass size={20} />}
      theme="amber"
      accentColor={accentColor}
      maxWidth="3xl"
      className="max-h-[90vh]"
      footer={
        <div className="cosmic-dialog-actions justify-between w-full">
          <div className="text-xs text-white/55 truncate">
            {activeTerritory ? (
              <span className="flex items-center gap-1.5">
                <MapPin size={13} className="text-amber-400 shrink-0" />
                <span className="text-amber-200 font-semibold truncate">
                  {activeTerritory.code} · {activeTerritory.name}
                </span>
              </span>
            ) : (
              <span>Selecione uma região acima</span>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {activeTerritory && onOpenAtlasAt && (
              <button
                type="button"
                onClick={() => onOpenAtlasAt(activeTerritory.id)}
                className="px-3 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Compass size={13} />
                <span>Ver no Mapa</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 text-xs font-semibold cursor-pointer transition-colors"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={!activeTerritory}
              onClick={handleConfirm}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-xs shadow-[0_0_16px_rgba(245,158,11,0.35)] cursor-pointer transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5"
            >
              <Check size={14} className="stroke-[2.75]" />
              <span>Definir Origem</span>
            </button>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-3.5">
        {/* Busca */}
        <div className="relative">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-amber-300/60" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar região, macrorregião, dialeto ou paralelo cultural..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-black/50 border border-white/10 focus:border-amber-400/60 text-xs text-white placeholder:text-white/30 outline-none transition-colors"
          />
        </div>

        {/* Lista de Macrorregiões e Sub-regiões */}
        <div className="flex flex-col gap-3 max-h-[46vh] overflow-y-auto pr-1 custom-scrollbar">
          {filteredGroups.map(({ macro, children }) => {
            const circuit = ATLAS_CIRCUITS[macro.circuitId];
            const isMacroPicked = pickedId === macro.id;
            return (
              <div
                key={macro.id}
                className="rounded-2xl border border-white/10 bg-white/[0.02] p-3 flex flex-col gap-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setPickedId(macro.id)}
                    className={`flex-1 text-left rounded-xl p-2.5 border transition-all cursor-pointer ${
                      isMacroPicked
                        ? 'bg-amber-500/20 border-amber-400/80 shadow-[0_0_15px_rgba(245,158,11,0.25)]'
                        : 'bg-black/30 border-white/5 hover:border-amber-400/40 hover:bg-white/[0.03]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: circuit?.color || '#f59e0b' }}
                        />
                        <span className="font-mono text-[11px] font-bold text-amber-300">
                          {macro.code}
                        </span>
                        <span className="font-bold text-xs sm:text-sm text-white truncate">
                          {macro.name}
                        </span>
                        <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/10 text-white/60">
                          Macrorregião
                        </span>
                      </div>
                      {isMacroPicked && <Check size={14} className="text-amber-300 shrink-0" />}
                    </div>
                    <p className="text-[11px] text-white/60 mt-1 line-clamp-2">
                      {macro.sourceZone.subtitle} — {macro.geography}
                    </p>
                  </button>
                </div>

                {children.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-2 border-l border-white/10">
                    {children.map((sub) => {
                      const isSubPicked = pickedId === sub.id;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => setPickedId(sub.id)}
                          className={`text-left rounded-xl p-2.5 border transition-all cursor-pointer flex flex-col gap-1 ${
                            isSubPicked
                              ? 'bg-amber-500/20 border-amber-400/80 shadow-[0_0_12px_rgba(245,158,11,0.2)]'
                              : 'bg-black/40 border-white/5 hover:border-white/20 hover:bg-white/[0.04]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="font-bold text-xs text-white truncate">
                              <span className="text-amber-300 font-mono mr-1">{sub.code}</span>
                              {sub.name}
                            </span>
                            {isSubPicked && <Check size={13} className="text-amber-300 shrink-0" />}
                          </div>
                          <span className="text-[10px] text-white/50 line-clamp-2">
                            {sub.sourceZone.subtitle}
                          </span>
                          {sub.languages.length > 0 && (
                            <span className="text-[9px] font-mono text-cyan-300/75 truncate">
                              Idiomas: {sub.languages.join(', ')}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          {filteredGroups.length === 0 && (
            <div className="py-8 text-center text-xs text-white/40">
              Nenhuma região encontrada para "{query}".
            </div>
          )}
        </div>

        {/* Detalhe da região selecionada + localidade opcional */}
        {activeTerritory && (
          <div className="rounded-2xl border border-amber-400/30 bg-amber-950/20 p-3.5 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-amber-300 text-xs font-bold">
                <Sparkles size={13} />
                <span>
                  {activeTerritory.code} · {activeTerritory.name}
                </span>
              </div>
              {activeTerritory.languages.length > 0 && (
                <span className="text-[10px] font-mono text-cyan-300/80">
                  Tronco/Dialetos: {activeTerritory.languages.join(' · ')}
                </span>
              )}
            </div>
            <p className="text-[11px] text-white/75 leading-relaxed">
              {activeTerritory.geography} {activeTerritory.culture}
            </p>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider font-bold text-white/50">
                Cidade / Povoado / Detalhe Local (Opcional)
              </label>
              <input
                type="text"
                value={customSuffix}
                onChange={(e) => setCustomSuffix(e.target.value)}
                placeholder={`Ex: Vila costeira de ${activeTerritory.name} (deixe vazio para usar apenas a região)`}
                className="w-full px-3 py-1.5 rounded-xl bg-black/50 border border-white/10 focus:border-amber-400/60 text-xs text-white placeholder:text-white/25 outline-none"
              />
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
