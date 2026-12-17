import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ChevronDown, Crown, Dices, Settings2, Zap } from 'lucide-react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { useRollAnimation } from '../hooks/useRollAnimation';
import type { ModifierCondition, RollBucketEntry } from '../types';
import {
  ATTRIBUTE_DICE, buildRollHistory, makeGenericRoll, shortRollerName, toggleSharedRollVisibility,
  type GenericRollInput, type GenericRollResult, type RollBucketSheetTag,
} from '../utils/rollBucketTools';

export type { RollBucketSheetTag } from '../utils/rollBucketTools';

interface RollBucketModalProps {
  isOpen: boolean;
  onClose: () => void;
  rolls: RollBucketEntry[];
  availableSheets: RollBucketSheetTag[];
  isGmView?: boolean;
  visibleSheetKeys: string[] | null;
  onUpdateVisibleSheetKeys?: (next: string[] | null) => void;
  onRoll?: (result: GenericRollResult) => void | Promise<unknown>;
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
  spiritus: 'Spiritus', damage: 'Dano', initiative: 'Iniciativa', attack: 'Ataque',
};
const CONDITIONS: Record<ModifierCondition, string> = {
  normal: 'Normal', vantagem: 'Vantagem', desvantagem: 'Desvantagem',
};
const TABS = ['Rolar', 'Histórico'] as const;
type Tab = typeof TABS[number];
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
        return (
          <span
            key={index}
            title={die.isDiscarded ? 'Descartado' : explosive ? 'Explosão' : 'Dado'}
            className={`inline-flex min-w-[30px] min-h-[30px] items-center justify-center gap-0.5 rounded-lg border px-1.5 py-1 font-mono text-sm font-semibold tabular-nums ${die.isDiscarded
              ? 'line-through opacity-50 border-rose-500/25 text-rose-300'
              : explosive ? 'bg-amber-500/15 border-amber-400/40 text-amber-300'
              : 'bg-white/5 border-white/10 text-white/85'}`}
          >
            {die.val}{explosive && <Zap size={10} aria-label="Explosão" />}
          </span>
        );
      })}
    </div>
  );
}

function compactOutcome(entry: GenericRollResult): string {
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
          {entry.isGm && <span className="text-amber-300">Mestre</span>}
          <span>{formatTime(entry.createdAt, true)}</span>
          <span>{KIND_LABELS[entry.rollKind]}</span>
          {entry.condition && entry.condition !== 'normal' && <span>{CONDITIONS[entry.condition]}</span>}
          {typeof entry.modifier === 'number' && entry.modifier !== 0 && <span>Mod {entry.modifier > 0 ? '+' : ''}{entry.modifier}</span>}
          {typeof entry.targetValue === 'number' && <span>{entry.rollKind === 'attribute' ? 'Alvo' : 'Dif'} {entry.targetValue}</span>}
        </div>
        <div className={`font-semibold ${tone}`}>{entry.outcomeLabel}</div>
        <DiceFaces faces={entry.diceFaces} explode={!['attribute', 'damage'].includes(entry.rollKind)} />
        {entry.details && <span className="text-white/55 break-words">{entry.details}</span>}
      </div>
    </details>
  );
}

export const RollBucketModal: React.FC<RollBucketModalProps> = ({
  isOpen, onClose, rolls, availableSheets, isGmView = false, visibleSheetKeys, onUpdateVisibleSheetKeys, onRoll,
}) => {
  const [tab, setTab] = useState<Tab>('Rolar');
  const [kind, setKind] = useState<'skill' | 'attribute'>('skill');
  const [count, setCount] = useState('3');
  const [sides, setSides] = useState(8);
  const [modifier, setModifier] = useState('0');
  const [difficulty, setDifficulty] = useState('10');
  const [target, setTarget] = useState('');
  const [condition, setCondition] = useState<ModifierCondition>('normal');
  const [lastResult, setLastResult] = useState<GenericRollResult | null>(null);
  const [preview, setPreview] = useState<number[]>([]);
  const [rolling, setRolling] = useState(false);
  const [error, setError] = useState('');
  const lock = useRef(false);
  const [characterFilter, setCharacterFilter] = useState('');
  const [kindFilter, setKindFilter] = useState<RollBucketEntry['rollKind'] | ''>('');
  const [showGmConfig, setShowGmConfig] = useState(false);
  const id = useId();
  const animation = useRollAnimation(isOpen, undefined);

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

  useEffect(() => {
    if (!isOpen) { lock.current = false; setRolling(false); }
  }, [isOpen]);

  const input: GenericRollInput = kind === 'skill'
    ? { kind, count: count === '' ? NaN : Number(count), modifier: modifier === '' ? 0 : Number(modifier), difficulty: difficulty === '' ? NaN : Number(difficulty), condition }
    : { kind, sides, target: target === '' ? undefined : Number(target), condition };
  const valid = kind === 'skill'
    ? count !== '' && Number.isInteger(Number(count)) && Number(count) >= 1 && Number(count) <= 100 &&
      Number.isInteger(Number(modifier)) && Math.abs(Number(modifier)) <= 100 &&
      difficulty !== '' && Number.isInteger(Number(difficulty)) && Number(difficulty) >= 2 && Number(difficulty) <= 30
    : target === '' || (Number.isInteger(Number(target)) && Number(target) >= 0 && Number(target) <= 100);
  const formula = kind === 'skill' ? `${valid ? Number(count) + (condition === 'normal' ? 0 : 1) : '?'}d10` : `${condition === 'normal' ? 1 : 2}d${sides}`;

  const handleRoll = () => {
    if (!isOpen || !onRoll || lock.current || !valid) return;
    const result = makeGenericRoll(input);
    if (!result) return;
    lock.current = true;
    setRolling(true);
    setError('');
    setLastResult(null);
    const n = input.kind === 'skill' ? input.count + (input.condition === 'normal' ? 0 : 1) : input.condition === 'normal' ? 1 : 2;
    const faceSides = input.kind === 'skill' ? 10 : input.sides;
    const randomPreview = () => setPreview(Array.from({ length: Math.min(n, 12) }, () => Math.floor(Math.random() * faceSides) + 1));
    randomPreview();
    // Store and broadcast the completed roll exactly once, even if the dialog is closed during the animation.
    try {
      Promise.resolve(onRoll(result)).catch(() => setError('Não foi possível registrar a rolagem.'));
    } catch { setError('Não foi possível registrar a rolagem.'); }
    animation.run(14, randomPreview, () => {
      setLastResult(result);
      setPreview([]);
      setRolling(false);
      lock.current = false;
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      onExited={() => { setTab('Rolar'); setShowGmConfig(false); setLastResult(null); setPreview([]); setError(''); }}
      theme="amber"
      placement="center"
      maxWidth="xl"
      title="Balde de Rolagem"
      icon={<Dices size={19} />}
      bodyClassName="flex flex-col !overflow-hidden"
      footer={tab === 'Rolar' ? (
        <Button theme="amber" size="lg" icon={<Dices size={17} />} className="w-full" disabled={!valid || !onRoll} isLoading={rolling} onClick={handleRoll}>
          {rolling ? 'Rolando…' : `Rolar ${formula}`}
        </Button>
      ) : undefined}
    >
      <div role="tablist" aria-label="Balde de rolagem" className="cosmic-segmented grid grid-cols-2 p-1 border border-white/10 bg-black/35 mb-3 shrink-0">
        {TABS.map((option, index) => (
          <button
            type="button" key={option} id={`${id}-tab-${index}`} role="tab"
            aria-selected={tab === option} aria-controls={`${id}-panel`} tabIndex={tab === option ? 0 : -1}
            onClick={() => setTab(option)}
            onKeyDown={event => {
              if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
              event.preventDefault();
              const next = event.key === 'Home' ? 0 : event.key === 'End' ? 1 : 1 - index;
              setTab(TABS[next]);
              document.getElementById(`${id}-tab-${next}`)?.focus();
            }}
            className={`min-w-0 py-2 px-2 text-sm font-semibold cursor-pointer ${tab === option ? 'bg-amber-500 text-black' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}
          >{option}</button>
        ))}
      </div>
      <div key={tab} role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${TABS.indexOf(tab)}`} className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain custom-scrollbar">
        {tab === 'Rolar' ? (
          <div className="flex flex-col gap-3">
            <div role="group" aria-label="Tipo de teste" className="grid grid-cols-2 gap-2">
              {([{ value: 'skill', title: 'Perícia', formula: 'Xd10' }, { value: 'attribute', title: 'Atributo', formula: '1dX' }] as const).map(option => (
                <button key={option.value} type="button" disabled={rolling} aria-pressed={kind === option.value} onClick={() => { setKind(option.value); setLastResult(null); setError(''); }}
                  className={`rounded-xl border py-2.5 px-2 flex flex-col items-center gap-0.5 min-w-0 transition-colors cursor-pointer ${kind === option.value ? 'border-amber-400/60 bg-amber-500/10 text-amber-200' : 'border-white/10 bg-white/[0.025] text-white/65 hover:bg-white/5'}`}>
                  <span className="font-semibold text-sm">{option.title}</span><span className="font-mono text-xs opacity-75">{option.formula}</span>
                </button>
              ))}
            </div>
            <div className={`${surface} p-3 flex flex-col gap-3`}>
              {kind === 'skill' ? (
                <div className="grid grid-cols-3 gap-2">
                  <label className="flex flex-col gap-1 text-xs text-white/65 min-w-0">
                    Dados
                    <input aria-label="Quantidade de dados" className={`${field} font-mono text-center`} type="number" inputMode="numeric" min={1} max={100} value={count} onChange={e => setCount(e.target.value)} disabled={rolling}/>
                  </label>
                  <label className="flex flex-col gap-1 text-xs text-white/65 min-w-0">
                    Modificador
                    <input aria-label="Modificador" className={`${field} font-mono text-center`} type="number" inputMode="text" min={-100} max={100} value={modifier} onChange={e => setModifier(e.target.value)} disabled={rolling}/>
                  </label>
                  <label className="flex flex-col gap-1 text-xs text-white/65 min-w-0">
                    Dificuldade
                    <input aria-label="Dificuldade" className={`${field} font-mono text-center`} type="number" inputMode="numeric" min={2} max={30} value={difficulty} onChange={e => setDifficulty(e.target.value)} disabled={rolling}/>
                  </label>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <span className="text-xs text-white/65">Dado</span>
                  <div role="group" aria-label="Dado de atributo" className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                    {ATTRIBUTE_DICE.map(die => <button key={die} type="button" disabled={rolling} aria-pressed={sides === die}
                      onClick={() => setSides(die)} className={`min-h-[40px] rounded-lg border font-mono text-sm cursor-pointer ${sides === die ? 'bg-amber-500/15 text-amber-200 border-amber-400/50' : 'bg-white/[0.025] text-white/65 border-white/10 hover:bg-white/10'}`}>d{die}</button>)}
                  </div>
                  <label className="flex items-center justify-between gap-2 text-xs text-white/65">
                    Atributo <span className="ml-auto text-white/40">opcional</span>
                    <input aria-label="Valor de atributo opcional" className={`${field} !w-24 font-mono text-center`} type="number" min={0} max={100} inputMode="numeric" placeholder="—" value={target} onChange={e => setTarget(e.target.value)} disabled={rolling}/>
                  </label>
                </div>
              )}
              <label className="flex items-center justify-between gap-3 text-xs text-white/65">
                Condição
                <select aria-label="Condição" disabled={rolling} value={condition} className={`${field} !w-auto max-w-[65%]`} onChange={e => setCondition(e.target.value as ModifierCondition)}>
                  {Object.entries(CONDITIONS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </label>
            </div>
            {!valid && <p role="alert" className="text-xs text-rose-300">Confira os limites dos valores informados.</p>}
            {(rolling || lastResult) && (
              <div aria-live="polite" className={`${surface} p-3 flex flex-col gap-2`}>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs text-white/55">{rolling ? 'Rolando' : lastResult?.formula}</span>
                  {lastResult && <strong className={`text-base font-semibold font-mono text-right ${OUTCOME_TONE_CLASSES[lastResult.outcomeTone || 'slate']}`}>{lastResult.outcomeLabel}</strong>}
                </div>
                {rolling ? (
                  <div className="flex flex-wrap gap-1.5" aria-hidden="true">
                    {preview.map((face, index) => <span key={index} className="size-8 rounded-lg bg-amber-500/10 border border-amber-400/25 text-amber-200 font-mono flex items-center justify-center">{face}</span>)}
                  </div>
                ) : lastResult && <DiceFaces faces={lastResult.diceFaces} explode={lastResult.rollKind === 'skill'}/>}
              </div>
            )}
            {error && <p role="alert" className="text-xs text-rose-300">{error}</p>}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <select className={`${field} flex-1`} aria-label="Filtrar personagem" value={activeCharacter} onChange={e => setCharacterFilter(e.target.value)}>
                <option value="">Todos</option>
                {history.allowedSheets.map(sheet => <option key={sheet.key} value={sheet.key}>{sheet.label}</option>)}
              </select>
              <select className={`${field} flex-1`} aria-label="Filtrar tipo de teste" value={kindFilter} onChange={e => setKindFilter(e.target.value as typeof kindFilter)}>
                <option value="">Qualquer teste</option>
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
        )}
      </div>
    </Modal>
  );
};
