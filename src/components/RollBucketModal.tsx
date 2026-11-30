import React, { useEffect, useMemo, useState } from 'react';
import { Dices, Crown, Zap, SlidersHorizontal, Check } from 'lucide-react';
import { Modal } from './ui/Modal';
import { RollBucketEntry } from '../types';

export interface RollBucketSheetTag {
  key: string;
  label: string;
  color?: string;
}

interface RollBucketModalProps {
  isOpen: boolean;
  onClose: () => void;
  rolls: RollBucketEntry[];
  availableSheets: RollBucketSheetTag[];
  isGmView?: boolean;
  visibleSheetKeys: string[] | null;
  onUpdateVisibleSheetKeys?: (next: string[] | null) => void;
}

const OUTCOME_TONE_CLASSES: Record<NonNullable<RollBucketEntry['outcomeTone']>, string> = {
  emerald: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/35',
  rose: 'text-rose-300 bg-rose-500/15 border-rose-500/35',
  amber: 'text-amber-300 bg-amber-500/15 border-amber-500/35',
  cyan: 'text-cyan-300 bg-cyan-500/15 border-cyan-500/35',
  violet: 'text-violet-300 bg-violet-500/15 border-violet-500/35',
  slate: 'text-slate-200 bg-white/10 border-white/15',
};

const KIND_LABELS: Record<RollBucketEntry['rollKind'], string> = {
  attribute: 'Atributo',
  skill: 'Perícia',
  personality: 'Personalidade',
  domain: 'Domínio',
  spiritus: 'Spiritus',
  damage: 'Dano',
  initiative: 'Iniciativa',
  attack: 'Ataque',
};

function formatTime(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  } catch {
    return '';
  }
}

function normalizeKey(raw?: string | null): string {
  return String(raw || '')
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export const RollBucketModal: React.FC<RollBucketModalProps> = ({
  isOpen,
  onClose,
  rolls,
  availableSheets,
  isGmView = false,
  visibleSheetKeys,
  onUpdateVisibleSheetKeys,
}) => {
  const [showGmConfig, setShowGmConfig] = useState(false);

  const allowedSheets = useMemo(() => {
    if (visibleSheetKeys === null) return availableSheets;
    const allowedSet = new Set(visibleSheetKeys.map((k) => normalizeKey(k)));
    return availableSheets.filter((s) => allowedSet.has(normalizeKey(s.key)));
  }, [availableSheets, visibleSheetKeys]);

  const [enabledTagKeys, setEnabledTagKeys] = useState<string[]>(() =>
    allowedSheets.map((s) => s.key)
  );

  // Sincroniza tags ativas quando a lista de fichas permitidas muda
  useEffect(() => {
    setEnabledTagKeys((prev) => {
      const allowedKeys = allowedSheets.map((s) => s.key);
      if (allowedKeys.length === 0) return [];
      const prevSet = new Set(prev.map(normalizeKey));
      const kept = allowedKeys.filter((k) => prevSet.has(normalizeKey(k)));
      return kept.length > 0 ? kept : allowedKeys;
    });
  }, [allowedSheets]);

  const sheetLookupMap = useMemo(() => {
    const map = new Map<string, string>();
    availableSheets.forEach((s) => {
      map.set(normalizeKey(s.key), s.key);
      map.set(normalizeKey(s.label), s.key);
    });
    return map;
  }, [availableSheets]);

  const resolveEntrySheetKey = (entry: RollBucketEntry): string | null => {
    if (entry.isGm) return '__gm__';
    const byUsername = sheetLookupMap.get(normalizeKey(entry.rollerUsername));
    if (byUsername) return byUsername;
    const byName = sheetLookupMap.get(normalizeKey(entry.rollerName));
    if (byName) return byName;
    return entry.rollerUsername ? normalizeKey(entry.rollerUsername) : null;
  };

  const allowedKeySet = useMemo(
    () => new Set(allowedSheets.map((s) => normalizeKey(s.key))),
    [allowedSheets]
  );
  const enabledKeySet = useMemo(
    () => new Set(enabledTagKeys.map((k) => normalizeKey(k))),
    [enabledTagKeys]
  );

  const filteredRolls = useMemo(() => {
    return rolls.filter((entry) => {
      const key = resolveEntrySheetKey(entry);
      if (!key) {
        return visibleSheetKeys === null && enabledTagKeys.length === allowedSheets.length;
      }
      const normKey = normalizeKey(key);
      if (visibleSheetKeys !== null && !allowedKeySet.has(normKey)) {
        return false;
      }
      if (enabledKeySet.size === 0) return false;
      return enabledKeySet.has(normKey);
    });
  }, [rolls, visibleSheetKeys, allowedKeySet, enabledKeySet, enabledTagKeys.length, allowedSheets.length]);

  const handleToggleFilterTag = (key: string) => {
    setEnabledTagKeys((prev) => {
      const norm = normalizeKey(key);
      const exists = prev.some((k) => normalizeKey(k) === norm);
      if (exists) {
        return prev.filter((k) => normalizeKey(k) !== norm);
      }
      return [...prev, key];
    });
  };

  const handleToggleGmSheetVisibility = (key: string) => {
    if (!onUpdateVisibleSheetKeys) return;
    const norm = normalizeKey(key);
    const currentKeys =
      visibleSheetKeys === null
        ? availableSheets.map((s) => s.key)
        : visibleSheetKeys;
    const exists = currentKeys.some((k) => normalizeKey(k) === norm);
    const next = exists
      ? currentKeys.filter((k) => normalizeKey(k) !== norm)
      : [...currentKeys, key];

    if (next.length === availableSheets.length) {
      onUpdateVisibleSheetKeys(null);
    } else {
      onUpdateVisibleSheetKeys(next);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      theme="amber"
      placement="center"
      maxWidth="xl"
      zIndexClass="z-[85]"
      title="Balde de Rolagem"
      subtitle={`Registro compartilhado da mesa · ${filteredRolls.length} rolagem(ns)`}
      icon={<Dices size={16} />}
      footer={
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs uppercase tracking-wider cursor-pointer transition-colors"
          >
            Fechar
          </button>
        </div>
      }
    >
      <div className="flex flex-col gap-3 text-xs">
        {/* Seleção única por tags das fichas (liga / desliga) + configuração do GM */}
        <div className="flex flex-col gap-2 pb-2.5 border-b border-white/10">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-white/50">
              Fichas Visíveis
            </span>
            {isGmView && onUpdateVisibleSheetKeys && (
              <button
                type="button"
                onClick={() => setShowGmConfig((v) => !v)}
                className={`min-h-[32px] px-2.5 py-1 rounded-lg border text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-colors ${
                  showGmConfig
                    ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                    : 'bg-white/[0.04] hover:bg-white/10 border-white/15 text-white/70'
                }`}
              >
                <SlidersHorizontal size={12} />
                <span>{showGmConfig ? 'Concluir GM' : 'Configurar'}</span>
              </button>
            )}
          </div>

          {allowedSheets.length > 0 ? (
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por ficha">
              {allowedSheets.map((sheet) => {
                const isOn = enabledKeySet.has(normalizeKey(sheet.key));
                return (
                  <button
                    key={sheet.key}
                    type="button"
                    aria-pressed={isOn}
                    onClick={() => handleToggleFilterTag(sheet.key)}
                    className={`min-h-[36px] px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                      isOn
                        ? 'bg-amber-500/18 border-amber-400/60 text-amber-100 shadow-[0_0_10px_rgba(245,158,11,0.18)]'
                        : 'bg-black/45 border-white/10 text-white/40 hover:text-white/75'
                    }`}
                  >
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 border border-white/30 transition-opacity ${
                        isOn ? 'opacity-100' : 'opacity-35'
                      }`}
                      style={{ backgroundColor: sheet.color || '#a855f7' }}
                    />
                    <span className="truncate max-w-[140px]">{sheet.label}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-[11px] text-white/45">
              Nenhuma ficha habilitada para exibição no momento.
            </p>
          )}

          {/* Painel do Mestre para habilitar/desabilitar quais fichas aparecem no Balde */}
          {isGmView && showGmConfig && onUpdateVisibleSheetKeys && (
            <div className="mt-1 p-2.5 rounded-xl bg-amber-500/[0.06] border border-amber-500/25 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                  <Crown size={12} />
                  <span>Visibilidade das Fichas (GM)</span>
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateVisibleSheetKeys(null)}
                  className="text-[10px] font-semibold text-amber-200/80 hover:text-amber-100 underline cursor-pointer"
                >
                  Mostrar todas
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {availableSheets.map((sheet) => {
                  const isVisible =
                    visibleSheetKeys === null ||
                    visibleSheetKeys.some((k) => normalizeKey(k) === normalizeKey(sheet.key));
                  return (
                    <button
                      key={`gm_cfg_${sheet.key}`}
                      type="button"
                      aria-pressed={isVisible}
                      onClick={() => handleToggleGmSheetVisibility(sheet.key)}
                      className={`min-h-[34px] px-2.5 py-1 rounded-lg border text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                        isVisible
                          ? 'bg-emerald-500/18 border-emerald-400/55 text-emerald-200'
                          : 'bg-black/50 border-white/10 text-white/40 hover:text-white/75'
                      }`}
                    >
                      <Check size={11} className={isVisible ? 'opacity-100' : 'opacity-20'} />
                      <span>{sheet.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Lista simples de rolagens */}
        {filteredRolls.length === 0 ? (
          <div className="py-10 px-4 text-center flex flex-col items-center justify-center gap-2 text-white/45">
            <Dices size={28} className="text-amber-400/40" />
            <p className="cosmic-state text-xs font-medium text-white/65">Nenhuma rolagem para as fichas selecionadas.</p>
          </div>
        ) : (
          <div className="divide-y divide-white/10">
            {filteredRolls.map((entry) => {
              const toneClass =
                OUTCOME_TONE_CLASSES[entry.outcomeTone || 'slate'] || OUTCOME_TONE_CLASSES.slate;
              const condText =
                entry.condition && entry.condition !== 'normal'
                  ? entry.condition === 'vantagem'
                    ? 'Vantagem'
                    : 'Desvantagem'
                  : null;
              const modText =
                typeof entry.modifier === 'number' && entry.modifier !== 0
                  ? `Mod ${entry.modifier > 0 ? `+${entry.modifier}` : entry.modifier}`
                  : null;

              return (
                <div key={entry.id} className="py-3 first:pt-1 last:pb-1 flex flex-col gap-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex flex-col gap-0.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/25"
                          style={{ backgroundColor: entry.rollerColor || '#a855f7' }}
                        />
                        <span className="font-bold text-white truncate max-w-[160px]">
                          {entry.rollerName}
                        </span>
                        {entry.isGm && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                            <Crown size={10} />
                            Mestre
                          </span>
                        )}
                        <span className="text-[10px] font-mono text-white/40 tabular-nums">
                          · {formatTime(entry.createdAt)}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
                        <span className="text-white/50 font-semibold uppercase tracking-wider text-[10px]">
                          {KIND_LABELS[entry.rollKind] || 'Teste'}
                        </span>
                        <span className="text-white/30">·</span>
                        <span className="font-bold text-amber-200">{entry.testTitle}</span>
                        {entry.formula && (
                          <>
                            <span className="text-white/30">·</span>
                            <span className="font-mono text-white/65">{entry.formula}</span>
                          </>
                        )}
                        {condText && (
                          <>
                            <span className="text-white/30">·</span>
                            <span
                              className={
                                entry.condition === 'vantagem'
                                  ? 'text-emerald-300 font-semibold'
                                  : 'text-rose-300 font-semibold'
                              }
                            >
                              {condText}
                            </span>
                          </>
                        )}
                        {modText && (
                          <>
                            <span className="text-white/30">·</span>
                            <span className="font-mono text-cyan-300">{modText}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-lg border font-mono font-bold text-[11px] tabular-nums whitespace-nowrap shrink-0 ${toneClass}`}
                    >
                      {entry.outcomeLabel}
                    </span>
                  </div>

                  {/* Faces individuais + detalhes extras */}
                  {(entry.diceFaces && entry.diceFaces.length > 0) || entry.details ? (
                    <div className="flex flex-wrap items-center gap-1.5 pl-4">
                      {entry.diceFaces?.map((die, idx) => (
                        <span
                          key={idx}
                          className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md border font-mono text-[11px] font-bold tabular-nums ${
                            die.isDiscarded
                              ? 'line-through opacity-40 border-rose-500/30 bg-rose-950/30 text-rose-300'
                              : die.val === 10 || die.isExplosion
                              ? 'bg-amber-500/15 border-amber-400/50 text-amber-300'
                              : 'bg-white/[0.04] border-white/10 text-white/85'
                          }`}
                        >
                          {die.val}
                          {!die.isDiscarded && die.val === 10 && (
                            <Zap size={9} className="text-amber-300" />
                          )}
                        </span>
                      ))}
                      {entry.details && (
                        <span className="text-[11px] text-white/50 font-mono">
                          {entry.details}
                        </span>
                      )}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Modal>
  );
};
