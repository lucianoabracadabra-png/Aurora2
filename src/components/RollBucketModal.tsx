import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, Crown, Settings2, Zap } from 'lucide-react';
import { DiceRollerModal, type DiceRollerIdentity } from './DiceRollerModal';
import type { Attributes, SpiritusData, FocusConfig, GmModifier, ModifierCondition, RollBucketEntry } from '../types';
import type { DiceRollRequest } from '../utils/diceRollRequest';
import { buildRollHistory, shortRollerName, toggleSharedRollVisibility, type RollBucketSheetTag } from '../utils/rollBucketTools';
export type { RollBucketSheetTag } from '../utils/rollBucketTools';

interface HistoryProps {
  rolls: RollBucketEntry[];
  availableSheets: RollBucketSheetTag[];
  isGmView?: boolean;
  visibleSheetKeys: string[] | null;
  onUpdateVisibleSheetKeys?: (next: string[] | null) => void;
}
interface RollBucketModalProps extends HistoryProps {
  isOpen: boolean;
  onClose: () => void;
  attributes?: Attributes;
  spiritus?: SpiritusData;
  focusConfig?: FocusConfig;
  gmModifiers?: Record<string, GmModifier>;
  rollerIdentity?: DiceRollerIdentity;
}

const OUTCOME_TONE_CLASSES: Record<NonNullable<RollBucketEntry['outcomeTone']>, string> = {
  emerald: 'text-emerald-300',
  rose: 'text-rose-300',
  amber: 'text-amber-300',
  cyan: 'text-cyan-300',
  violet: 'text-violet-300',
  slate: 'text-slate-200',
};
const KIND_LABELS: Record<RollBucketEntry['rollKind'], string> = {
  attribute: 'Atributo', skill: 'Perícia', personality: 'Personalidade', domain: 'Domínio',
  spiritus: 'Spiritus', damage: 'Dano', initiative: 'Iniciativa', attack: 'Ataque', generic: 'Genérico',
};
const CONDITIONS: Record<ModifierCondition, string> = {
  normal: 'Normal', vantagem: 'Vantagem', desvantagem: 'Desvantagem',
};
const field = 'cosmic-field w-full min-w-0 bg-[#171421] border border-white/15 text-white text-sm px-3 py-2.5 min-h-[42px] focus:outline-none focus:border-amber-400';
const surface = 'rounded-2xl border border-white/10 bg-black/25';

function formatTime(iso: string, full = false): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return full ? date.toLocaleString('pt-BR') : date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function DiceFaces({ faces, explode }: { faces: RollBucketEntry['diceFaces']; explode: boolean }) {
  if (!faces?.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-1.5" aria-label="Faces dos dados">
      {faces.map((die, index) => {
        const explosive = !die.isDiscarded && (die.isExplosion || (explode && die.val === 10));
        const label = die.dieType || (typeof die.sides === 'number' ? `d${die.sides}` : undefined);
        const natMax = Boolean(die.isNaturalMax);
        const natMin = Boolean(die.isNaturalMin);
        return (
          <span
            key={index}
            title={
              die.isDiscarded
                ? 'Descartado'
                : explosive
                ? 'Explosão'
                : label
                ? `${label}: ${die.val}`
                : 'Dado'
            }
            className={`inline-flex min-w-[30px] min-h-[30px] items-center justify-center gap-1 rounded-lg border px-1.5 py-1 font-mono text-sm font-semibold tabular-nums ${die.isDiscarded
              ? 'line-through opacity-50 border-rose-500/25 text-rose-300'
              : explosive ? 'bg-amber-500/15 border-amber-400/40 text-amber-300'
              : natMax ? 'bg-emerald-500/15 border-emerald-400/45 text-emerald-200'
              : natMin ? 'bg-rose-500/10 border-rose-400/35 text-rose-200'
              : 'bg-white/5 border-white/10 text-white/85'}`}
          >
            {label && <span className="text-[9px] uppercase text-white/45 font-sans">{label}</span>}
            <span>{die.val}</span>
            {explosive && <Zap size={10} aria-label="Explosão" />}
          </span>
        );
      })}
    </div>
  );
}

function compactOutcome(entry: RollBucketEntry): string {
  if (typeof entry.netSuccesses === 'number') return `${entry.netSuccesses} suc.`;
  if (entry.rollKind === 'attribute') {
    if (entry.outcomeLabel.startsWith('Sucesso')) return 'Sucesso';
    if (entry.outcomeLabel.startsWith('Falha')) return 'Falha';
    if (typeof entry.totalValue === 'number') return String(entry.totalValue);
  }
  return entry.outcomeLabel;
}

function HistoryRow({ entry }: { entry: RollBucketEntry }) {
  const tone = OUTCOME_TONE_CLASSES[entry.outcomeTone || 'slate'] || OUTCOME_TONE_CLASSES.slate;
  const title = entry.testTitle || KIND_LABELS[entry.rollKind] || 'Teste';
  return (
    <details className="group border-b border-white/[0.08] last:border-b-0">
      <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer px-3 py-2.5 flex gap-2 items-center hover:bg-white/[0.025] focus-visible:outline-2 focus-visible:outline-amber-300">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 min-w-0 text-[11px] text-white/50">
            <span className="size-2 rounded-full shrink-0" style={{ backgroundColor: entry.rollerColor || (entry.isGm ? '#f59e0b' : '#a855f7') }} />
            <span title={entry.rollerName} className="text-white/70 truncate">{shortRollerName(entry.rollerName, entry.isGm)}</span>
            <span className="shrink-0 font-mono tabular-nums">{formatTime(entry.createdAt)}</span>
          </div>
          <div className="flex items-baseline flex-wrap gap-x-2 min-w-0 mt-0.5">
            <span className="font-semibold text-sm text-white/90 break-words min-w-0">{title}</span>
            {entry.formula && <span className="font-mono text-[11px] text-white/50">{entry.formula}</span>}
          </div>
        </div>
        <span title={entry.outcomeLabel} className={`max-w-[42%] text-right text-xs font-mono font-semibold tabular-nums break-words ${tone}`}>{compactOutcome(entry)}</span>
        <ChevronDown size={13} className="text-white/35 shrink-0 group-open:rotate-180 transition-transform" />
      </summary>
      <div className="px-3 pb-3 pl-3 flex flex-col gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-white/60">
          <span className="text-white/80 break-words">{entry.rollerName || 'Sem identificação'}</span>
          {entry.isGm && entry.rollerName !== 'Mestre' && <span className="text-amber-300">Mestre</span>}
          <span>{formatTime(entry.createdAt, true)}</span>
          <span className={entry.persistence==='confirmed'?'text-emerald-300':'text-amber-300'}>{entry.persistence==='confirmed'?'Salvo no Supabase':'Sem confirmação no Supabase'}</span>
          <span>{KIND_LABELS[entry.rollKind]}</span>
          {entry.condition && entry.condition !== 'normal' && <span>{CONDITIONS[entry.condition]}</span>}
          {typeof entry.modifier === 'number' && entry.modifier !== 0 && <span>Mod {entry.modifier > 0 ? '+' : ''}{entry.modifier}</span>}
          {typeof entry.targetValue === 'number' && <span>{entry.rollKind === 'attribute' ? 'Alvo' : 'Dif'} {entry.targetValue}</span>}
        </div>
        {(entry.manaAdvantageSpent || entry.manaDamageGrowthSpent) && (
          <div className="flex flex-wrap gap-1.5 text-[11px] font-mono">
            {entry.manaAdvantageSpent && (
              <span className="px-2 py-0.5 rounded border border-cyan-400/35 bg-cyan-500/10 text-cyan-200">
                Vantagem (+Mana): {entry.manaAdvantageSpent.amount} ({entry.manaAdvantageSpent.pool})
              </span>
            )}
            {entry.manaDamageGrowthSpent && (
              <span className="px-2 py-0.5 rounded border border-amber-400/35 bg-amber-500/10 text-amber-200">
                Dano (+Mana Growth): {entry.manaDamageGrowthSpent.amount} ({entry.manaDamageGrowthSpent.pool})
                {entry.manaDamageGrowthSpent.baseFormula && entry.manaDamageGrowthSpent.finalFormula
                  ? ` · ${entry.manaDamageGrowthSpent.baseFormula} → ${entry.manaDamageGrowthSpent.finalFormula}`
                  : ''}
              </span>
            )}
          </div>
        )}
        <div className={`font-semibold ${tone}`}>{entry.outcomeLabel}</div>
        {entry.dieGroups && entry.dieGroups.length > 0 && (
          <div className="flex flex-wrap gap-1.5 text-[11px] font-mono text-white/65">
            {entry.dieGroups.map((g) => (
              <span key={g.dieType || g.sides} className="px-2 py-0.5 rounded bg-white/5 border border-white/10">
                {g.count}{g.dieType || `d${g.sides}`}: {g.subtotal}
              </span>
            ))}
          </div>
        )}
        <DiceFaces faces={entry.diceFaces} explode={!['attribute', 'damage', 'generic'].includes(entry.rollKind)} />
        {entry.details && <span className="text-white/55 break-words">{entry.details}</span>}
      </div>
    </details>
  );
}

export function RollHistory({ rolls, availableSheets, isGmView = false, visibleSheetKeys, onUpdateVisibleSheetKeys }: HistoryProps) {
  const [characterFilter, setCharacterFilter] = useState('');
  const [kindFilter, setKindFilter] = useState<RollBucketEntry['rollKind'] | ''>('');
  const [showGmConfig, setShowGmConfig] = useState(false);

  const history = useMemo(() => buildRollHistory(rolls, availableSheets, visibleSheetKeys), [rolls, availableSheets, visibleSheetKeys]);
  const activeCharacter = history.allowedSheets.some(sheet => sheet.key === characterFilter) ? characterFilter : '';
  // Reset only if a sheet was actually removed from permitted visibility (not if its roll list is empty).
  useEffect(() => {
    if (characterFilter && !activeCharacter) setCharacterFilter('');
  }, [characterFilter, activeCharacter]);
  const filtered = history.allowedEntries.filter(({ entry, key }) =>
    (!activeCharacter || key === activeCharacter) && (!kindFilter || entry.rollKind === kindFilter));
  const canConfigure = isGmView && Boolean(onUpdateVisibleSheetKeys);
  const allowedKeys = new Set(history.allowedSheets.map(sheet => sheet.key));

  return (
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <select className={`${field} flex-1`} aria-label="Filtrar personagem" value={activeCharacter} onChange={e => setCharacterFilter(e.target.value)}>
                <option value="">Todos</option>
                {history.allowedSheets.map(sheet => <option key={sheet.key} value={sheet.key}>{sheet.label}</option>)}
              </select>
              <select className={`${field} flex-1`} aria-label="Filtrar tipo de teste" value={kindFilter} onChange={e => setKindFilter(e.target.value as typeof kindFilter)}>
                <option value="">Tipo</option>
                {Object.entries(KIND_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
              {canConfigure && <button type="button" title="Visibilidade da mesa" aria-label="Visibilidade da mesa" aria-expanded={showGmConfig} onClick={() => setShowGmConfig(v => !v)}
                className={`cosmic-field size-11 shrink-0 border flex items-center justify-center cursor-pointer ${showGmConfig ? 'bg-amber-500/15 border-amber-400/50 text-amber-300' : 'bg-white/5 border-white/10 text-white/65'}`}><Settings2 size={17}/></button>}
            </div>
            {canConfigure && showGmConfig && (
              <div className={`${surface} p-3 flex flex-col gap-2`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-amber-300"><Crown size={13}/> Visibilidade da mesa</span>
                  <div className="flex gap-2 text-xs">
                    <button type="button" onClick={() => onUpdateVisibleSheetKeys?.(null)} className="text-amber-200 hover:underline cursor-pointer">Todas</button>
                    <button type="button" onClick={() => onUpdateVisibleSheetKeys?.([])} className="text-white/60 hover:underline cursor-pointer">Nenhuma</button>
                  </div>
                </div>
                <div className="max-h-48 overflow-y-auto custom-scrollbar divide-y divide-white/5">
                  {history.sheets.map(sheet => <label key={sheet.key} className="flex items-center gap-2 py-2 text-sm text-white/80 cursor-pointer min-w-0">
                    <input type="checkbox" className="size-4 shrink-0 accent-amber-400" checked={allowedKeys.has(sheet.key)}
                      onChange={() => onUpdateVisibleSheetKeys?.(toggleSharedRollVisibility(visibleSheetKeys, history.sheets, sheet.key))}/>
                    <span className="break-words min-w-0">{sheet.label}</span>
                  </label>)}
                </div>
              </div>
            )}
            {filtered.length ? (
              <div className={`${surface} overflow-hidden`}>
                {filtered.map(({ entry }) => <HistoryRow key={entry.id} entry={entry}/>)}
              </div>
            ) : (
              <div className={`${surface} p-5 text-center text-sm text-white/55`}>
                Nenhuma rolagem para esta seleção.
                {(activeCharacter || kindFilter) && <button type="button" onClick={() => { setCharacterFilter(''); setKindFilter(''); }} className="block mx-auto mt-2 text-amber-300 cursor-pointer">Limpar filtros</button>}
              </div>
            )}
          </div>
  );
}

const FREE_REQUESTS: Record<'skill' | 'attribute' | 'generic', DiceRollRequest> = {
  skill: { type: 'skill', name: 'Perícia livre', dots: 3, theme: 'amber' },
  attribute: { type: 'attribute', name: 'Atributo livre', value: 0, theme: 'amber' },
  generic: { type: 'generic', name: 'Rolador Genérico', theme: 'amber' },
};

/** One roller: the bucket only adds a type switch and the shared history. */
export function RollBucketModal({
  isOpen,
  onClose,
  attributes,
  spiritus,
  focusConfig,
  gmModifiers,
  rollerIdentity,
  initialKind = 'skill',
  ...history
}: RollBucketModalProps & { initialKind?: 'skill' | 'attribute' | 'generic' }) {
  const [kind, setKind] = useState<'skill' | 'attribute' | 'generic'>(initialKind);
  useEffect(() => {
    if (!isOpen) setKind(initialKind);
    else setKind(initialKind);
  }, [isOpen, initialKind]);
  return <DiceRollerModal request={isOpen ? FREE_REQUESTS[kind] : null} onClose={onClose}
    attributes={attributes} spiritus={spiritus} focusConfig={focusConfig} gmModifiers={gmModifiers} rollerIdentity={rollerIdentity}
    freeRoll={{ onChangeKind: setKind, history: <RollHistory {...history}/> }}/>;
}
