import React, { useId, useMemo, useState } from 'react';
import { ArrowUp, Calculator, ChevronDown, Plus, Search } from 'lucide-react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import type { CharacterData, FocusLevel, FocusDistributionType, FocusConfig } from '../types';
import {
  FOCUS_LABELS,
  FOCUS_PRESETS,
  ATRIBUTOS_COST_TABLE,
  PERICIAS_COST_TABLE,
  getDetailedSheetExpBreakdown,
  getSheetLevelUpStatus,
} from '../utils/expCalculations';
import { getExpPointGroups, normalizeExpSearch, type ExpPointCategory } from '../utils/expPresentation';

interface FocusExpModalProps {
  isOpen: boolean;
  onClose: () => void;
  characterData: CharacterData;
  onUpdateFocusConfig: (newConfig: FocusConfig) => void;
  onUpdateExpBudget?: (newBudget: { initial: number; campaign: number }) => void;
  onOpenAddExp?: () => void;
  readonly?: boolean;
  expReadonly?: boolean;
  isLevelUp?: boolean;
  onToggleLevelUp?: () => void;
}

const TABS = [
  { id: 'summary', label: 'Resumo' },
  { id: 'points', label: 'Pontos' },
  { id: 'costs', label: 'Custos' },
] as const;
type Tab = typeof TABS[number]['id'];
const FOCUSES: FocusLevel[] = ['FE', 'F1', 'F2', 'SF'];
const AXES = [
  { id: 'physical', label: 'Físico' },
  { id: 'mental', label: 'Mental' },
  { id: 'social', label: 'Social' },
] as const;
const COST_OPTIONS = [
  { id: 'attributes', label: 'Atributos', max: 15 },
  { id: 'skills', label: 'Perícias', max: 7 },
  { id: 'domains', label: 'Domínios', max: 5, focus: 'F1' },
  { id: 'personality', label: 'Personalidade', max: 5, focus: 'F2' },
  { id: 'spiritus', label: 'Spiritus', max: 10, focus: 'F1' },
] as const;
type CostKind = typeof COST_OPTIONS[number]['id'];

const surface = 'rounded-2xl border border-white/10 bg-black/25';
const selectClass = 'cosmic-field w-full min-w-0 border border-white/15 bg-[#161321] px-3 py-2.5 text-sm text-white focus:outline-none focus:border-violet-400';
const fmt = (value: number) => value.toLocaleString('pt-BR');

const FocusBadge = ({ focus }: { focus: FocusLevel }) => (
  <span title={FOCUS_LABELS[focus].name} className={`inline-flex shrink-0 items-center rounded-md border px-1.5 py-0.5 text-[11px] font-semibold font-mono ${FOCUS_LABELS[focus].badgeBg}`}>
    {focus}
  </span>
);

const BudgetStat = ({ label, value, color = 'text-white' }: { label: string; value: number; color?: string }) => (
  <div className="min-w-0 flex flex-col gap-1">
    <span className="text-xs text-white/65">{label}</span>
    <strong className={`text-lg font-semibold font-mono tabular-nums break-words ${color}`}>{fmt(value)}</strong>
  </div>
);

export const FocusExpModal: React.FC<FocusExpModalProps> = ({
  isOpen,
  onClose,
  characterData,
  onUpdateFocusConfig,
  onOpenAddExp,
  readonly = false,
  expReadonly,
  isLevelUp = false,
  onToggleLevelUp,
}) => {
  const [tab, setTab] = useState<Tab>('summary');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | ExpPointCategory>('all');
  const [costKind, setCostKind] = useState<CostKind>('attributes');
  const tabId = useId();
  const status = useMemo(() => getSheetLevelUpStatus(characterData), [characterData]);
  const breakdown = useMemo(() => getDetailedSheetExpBreakdown(characterData), [characterData]);
  const groups = useMemo(() => getExpPointGroups(breakdown, status), [breakdown, status]);
  const currentFocus = status.focusConfig;
  const canEditExp = !(expReadonly ?? readonly);
  const canAddExp = canEditExp && Boolean(onOpenAddExp);
  const canLevelUp = canEditExp && Boolean(onToggleLevelUp);
  const search = normalizeExpSearch(query);
  const visibleGroups = groups
    .filter(group => search || category === 'all' || group.category === category)
    .map(group => ({
      ...group,
      items: group.items.filter(item => !search ||
        normalizeExpSearch(`${group.title} ${item.name} ${item.focus} ${item.ruleNote || ''}`).includes(search)),
    }))
    .filter(group => group.items.length > 0);
  const selectedCost = COST_OPTIONS.find(option => option.id === costKind)!;
  const costTable = costKind === 'attributes' || costKind === 'spiritus'
    ? ATRIBUTOS_COST_TABLE : PERICIAS_COST_TABLE;
  const fixedFocus = 'focus' in selectedCost ? selectedCost.focus : undefined;

  const handleSelectPreset = (distribution: FocusDistributionType) => {
    if (readonly) return;
    const preset = FOCUS_PRESETS.find(option => option.id === distribution);
    if (preset) onUpdateFocusConfig({ distribution, ...preset.validConfigurations[0] });
  };

  const handleChangeGroupFocus = (group: typeof AXES[number]['id'], focus: FocusLevel) => {
    if (readonly || currentFocus[group] === focus) return;
    const current = { ...currentFocus };
    if (current.distribution === 'padrao') {
      const allowed: FocusLevel[] = ['F1', 'F2', 'SF'];
      if (!allowed.includes(focus)) return;
      const others = AXES.map(axis => axis.id).filter(axis => axis !== group);
      const remaining = allowed.filter(value => value !== focus);
      current[group] = focus;
      current[others[0]] = remaining[0];
      current[others[1]] = remaining[1];
    } else if (current.distribution === 'especializada' && focus === 'FE') {
      current.physical = current.mental = current.social = 'SF';
      current[group] = 'FE';
    } else {
      return;
    }
    onUpdateFocusConfig(current);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      onExited={() => { setTab('summary'); setQuery(''); setCategory('all'); }}
      title="Experiência"
      icon={<Calculator size={20} />}
      theme="violet"
      maxWidth="2xl"
      bodyClassName="flex flex-col !overflow-hidden"
      footer={canLevelUp ? (
        <Button
          variant="secondary"
          theme="amber"
          icon={<ArrowUp size={16} />}
          className="w-full"
          onClick={() => { onClose(); onToggleLevelUp?.(); }}
        >
          {isLevelUp ? 'Encerrar edição' : 'Level Up'}
        </Button>
      ) : undefined}
    >
      <div role="tablist" aria-label="Experiência" className="cosmic-segmented grid grid-cols-3 p-1 border border-white/10 bg-black/35 mb-4 shrink-0">
        {TABS.map((item, index) => (
          <button
            key={item.id}
            type="button"
            id={`${tabId}-${item.id}`}
            role="tab"
            aria-selected={tab === item.id}
            aria-controls={`${tabId}-panel`}
            tabIndex={tab === item.id ? 0 : -1}
            onClick={() => setTab(item.id)}
            onKeyDown={event => {
              const next = event.key === 'ArrowRight' ? (index + 1) % TABS.length
                : event.key === 'ArrowLeft' ? (index + TABS.length - 1) % TABS.length
                : event.key === 'Home' ? 0 : event.key === 'End' ? TABS.length - 1 : -1;
              if (next < 0) return;
              event.preventDefault();
              setTab(TABS[next].id);
              document.getElementById(`${tabId}-${TABS[next].id}`)?.focus();
            }}
            className={`min-w-0 px-1 py-2 text-sm font-semibold cursor-pointer focus-visible:outline-2 focus-visible:outline-violet-300 ${tab === item.id ? 'bg-violet-600 text-white' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div
        key={tab}
        id={`${tabId}-panel`}
        role="tabpanel"
        aria-labelledby={`${tabId}-${tab}`}
        className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain custom-scrollbar"
      >
        {tab === 'summary' && (
          <div className="flex flex-col gap-3">
            <section className={`${surface} p-3 sm:p-5`} aria-label="Saldo de experiência">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
                <div className="min-w-0">
                  <div className="text-sm text-white/70">EXP restante</div>
                  <strong className={`mt-1 block font-mono tabular-nums text-3xl font-bold break-words ${status.remainingExp < 0 ? 'text-rose-400' : 'text-emerald-300'}`}>
                    {fmt(status.remainingExp)} <span className="text-sm font-medium">EXP</span>
                  </strong>
                </div>
                {canAddExp && (
                  <Button theme="amber" variant="secondary" size="sm" icon={<Plus size={15} />} aria-label="Adicionar EXP" onClick={onOpenAddExp}>
                    EXP
                  </Button>
                )}
              </div>
              <div className="grid grid-cols-3 gap-x-3 pt-3">
                <BudgetStat label="Criação" value={status.initialExp} />
                <BudgetStat label="Campanha" value={status.campaignExp} color="text-amber-300" />
                <BudgetStat label="Investido" value={status.totalSpent} color="text-cyan-300" />
              </div>
            </section>
            <section className={`${surface} p-3 sm:p-5 flex flex-col gap-3`} aria-label="Focos do personagem">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="font-semibold text-sm">Focos</h4>
                <span className="text-xs text-white/60">{FOCUS_PRESETS.find(preset => preset.id === currentFocus.distribution)?.title}</span>
              </div>
              <div className="grid grid-cols-3 divide-x divide-white/10 text-center">
                {AXES.map(axis => (
                  <div key={axis.id} className="flex flex-col items-center gap-1.5 min-w-0">
                    <span className="text-xs text-white/70">{axis.label}</span>
                    <FocusBadge focus={currentFocus[axis.id]} />
                  </div>
                ))}
              </div>
              {!readonly && (
                <details className="border-t border-white/10 pt-3 group">
                  <summary className="flex items-center justify-between cursor-pointer text-sm text-violet-300 list-none [&::-webkit-details-marker]:hidden">
                    Configurar focos <ChevronDown size={16} className="transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="mt-3 flex flex-col gap-3">
                    <label className="flex flex-col gap-1.5 text-xs text-white/70">
                      Distribuição
                      <select aria-label="Distribuição" className={selectClass} value={currentFocus.distribution} onChange={event => handleSelectPreset(event.target.value as FocusDistributionType)}>
                        {FOCUS_PRESETS.map(preset => <option key={preset.id} value={preset.id}>{preset.title}</option>)}
                      </select>
                    </label>
                    {currentFocus.distribution === 'padrao' && (
                      <div className="grid grid-cols-3 gap-2">
                        {AXES.map(axis => (
                          <label key={axis.id} className="flex flex-col gap-1.5 text-xs text-white/70">
                            {axis.label}
                            <select className={`${selectClass} !px-2`} value={currentFocus[axis.id]} onChange={event => handleChangeGroupFocus(axis.id, event.target.value as FocusLevel)}>
                              {(['F1', 'F2', 'SF'] as const).map(focus => <option key={focus} value={focus}>{focus}</option>)}
                            </select>
                          </label>
                        ))}
                      </div>
                    )}
                    {currentFocus.distribution === 'especializada' && (
                      <label className="flex flex-col gap-1.5 text-xs text-white/70">
                        Eixo exclusivo
                        <select className={selectClass} value={AXES.find(axis => currentFocus[axis.id] === 'FE')?.id ?? ''} onChange={event => handleChangeGroupFocus(event.target.value as typeof AXES[number]['id'], 'FE')}>
                          {AXES.map(axis => <option key={axis.id} value={axis.id}>{axis.label}</option>)}
                        </select>
                      </label>
                    )}
                  </div>
                </details>
              )}
            </section>
          </div>
        )}
        {tab === 'points' && (
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-2">
              <div className="relative flex-1 min-w-0">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/45 pointer-events-none" />
                <input
                  type="search"
                  aria-label="Buscar ponto"
                  placeholder="Buscar atributo, perícia..."
                  value={query}
                  onChange={event => { setQuery(event.target.value); setCategory('all'); }}
                  className="cosmic-field w-full min-w-0 border border-white/15 bg-black/30 py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-violet-400"
                />
              </div>
              <div role="group" aria-label="Categoria de pontos" className="grid grid-cols-2 sm:flex gap-1.5">
                {([{id:'all',label:'Todos'},{id:'attributes',label:'Atributos'},{id:'skills',label:'Perícias'},{id:'fixed',label:'Outros'}] as const).map(option =>
                  <button type="button" key={option.id} aria-pressed={category === option.id} onClick={() => {setQuery('');setCategory(option.id);}}
                    className={`min-h-10 px-2 py-1.5 rounded-xl border text-xs sm:text-sm font-semibold cursor-pointer ${category === option.id ? 'bg-violet-600/25 border-violet-400/60 text-violet-200' : 'bg-white/5 border-white/10 text-white/65 hover:bg-white/10'}`}>{option.label}</button>)}
              </div>
            </div>
            <p className="text-xs text-white/60">Valores em EXP · Verde: cabe no saldo</p>
            <div className={`${surface} overflow-hidden`}>
              <table className="w-full table-fixed text-sm">
                <colgroup><col className="w-[43%]" /><col className="w-[12%]" /><col className="w-[22%]" /><col className="w-[23%]" /></colgroup>
                <thead className="text-[11px] sm:text-xs text-white/60 bg-white/[0.035]">
                  <tr>
                    <th scope="col" className="text-left font-medium px-2.5 py-2.5">Ponto</th>
                    <th scope="col" className="text-center font-medium py-2.5">Nv.</th>
                    <th scope="col" className="text-right font-medium px-1 py-2.5">Investido</th>
                    <th scope="col" className="text-right font-medium px-2.5 py-2.5">+1 nível</th>
                  </tr>
                </thead>
                {visibleGroups.map(group => (
                  <tbody key={group.id} className="border-t border-white/10">
                    <tr className="bg-white/[0.035]">
                      <th scope="rowgroup" colSpan={4} className="py-2 px-2.5 text-left font-semibold text-xs text-white/75">
                        <span className="flex items-center gap-2 flex-wrap">
                          {group.title} {group.focus && <FocusBadge focus={group.focus} />}
                        </span>
                      </th>
                    </tr>
                    {group.items.map(item => (
                      <tr key={item.id} className="border-t border-white/5">
                        <th scope="row" className="px-2.5 py-2.5 text-left font-normal text-white/90 break-words">{item.name}</th>
                        <td className="text-center tabular-nums text-white/65 font-mono">{item.level}</td>
                        <td className="px-1 text-right tabular-nums font-mono text-cyan-300">{fmt(item.cost)}</td>
                        <td className={`px-2.5 text-right font-mono tabular-nums ${item.candidate?.canAfford ? 'text-emerald-300' : 'text-white/65'}`}>
                          {item.candidate?.atMax ? <span className="text-[11px]" title="Nível máximo">Máx.</span>
                            : item.candidate ? fmt(item.candidate.cost) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                ))}
              </table>
              {visibleGroups.length === 0 && <p className="p-4 text-center text-sm text-white/60">Nenhum ponto encontrado.</p>}
            </div>
          </div>
        )}
        {tab === 'costs' && (
          <div className="flex flex-col gap-3">
            <div role="group" aria-label="Categoria de custos" className="flex flex-wrap gap-1.5">
              {COST_OPTIONS.map(option => <button type="button" key={option.id} aria-pressed={costKind === option.id} onClick={() => setCostKind(option.id)}
                className={`flex-1 min-w-fit min-h-10 px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-semibold cursor-pointer ${costKind === option.id ? 'bg-violet-600/25 border-violet-400/60 text-violet-200' : 'bg-white/5 border-white/10 text-white/65 hover:bg-white/10'}`}>{option.label}</button>)}
            </div>
            <div className={`${surface} overflow-hidden`}>
              <div className="px-3 py-2.5 border-b border-white/10 text-xs text-white/65">
                Custo por nível (EXP){fixedFocus && <> · <FocusBadge focus={fixedFocus} /> {FOCUS_LABELS[fixedFocus].name}</>}
              </div>
              <table className="w-full table-fixed text-center text-sm tabular-nums font-mono">
                <thead className="bg-white/[0.035] text-xs">
                  <tr>
                    <th scope="col" className="py-2.5 font-medium text-white/60">Nível</th>
                    {fixedFocus ? <>
                      <th scope="col" className="py-2.5 font-medium text-white/70">Ponto</th>
                      <th scope="col" className="py-2.5 font-medium text-white/70">Acumulado</th>
                    </> : FOCUSES.map(focus => (
                      <th key={focus} scope="col" className="py-2"><FocusBadge focus={focus} /></th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {Array.from({ length: selectedCost.max }, (_, index) => (
                    <tr key={index} className="hover:bg-white/[0.035]">
                      <th scope="row" className="py-2 font-medium text-white/70">{index + 1}</th>
                      {fixedFocus ? <>
                        <td className={FOCUS_LABELS[fixedFocus].color}>{costTable[fixedFocus][index]}</td>
                        <td className="text-cyan-300">{costTable[fixedFocus].slice(0, index + 1).reduce((sum, cost) => sum + cost, 0)}</td>
                      </> : FOCUSES.map(focus => <td key={focus} className={FOCUS_LABELS[focus].color}>{costTable[focus][index]}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!fixedFocus && (
              <div className="grid grid-cols-2 gap-x-2 gap-y-2 text-xs text-white/65">
                {FOCUSES.map(focus => <div key={focus} className="flex items-center gap-1.5"><FocusBadge focus={focus} />{FOCUS_LABELS[focus].name}</div>)}
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};

