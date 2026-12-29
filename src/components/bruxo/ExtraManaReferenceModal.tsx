import React, { useMemo, useState } from 'react';
import { BookOpen, ChevronDown, RotateCcw, Search } from 'lucide-react';
import { Modal } from '../ui/Modal';
import {
  EXTRA_MANA_ATTR_OPTIONS,
  EXTRA_MANA_ENTRIES,
  EXTRA_MANA_MANUAL_DAMAGE_EXAMPLES,
  EXTRA_MANA_READING_GUIDE,
  EXTRA_MANA_TABLE_BADGE,
  EXTRA_MANA_TEST_CRITERIA,
  EXTRA_MANA_USE_CATEGORIES,
  filterExtraManaEntries,
  type ExtraManaAttrCode,
  type ExtraManaTablePool,
  type ExtraManaUseCategory,
} from '../../data/extraManaTable';

interface ExtraManaReferenceModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultPoolFilter?: ExtraManaTablePool | 'Todas';
  defaultUseFilter?: ExtraManaUseCategory | 'Todos';
}

const POOL_OPTIONS: Array<ExtraManaTablePool | 'Todas'> = [
  'Todas',
  'Vigor',
  'Foco',
  'Graça',
  'Alma',
];

const COST_OPTIONS: Array<'Todos' | 1 | 2 | 3> = ['Todos', 1, 2, 3];

export const ExtraManaReferenceModal: React.FC<ExtraManaReferenceModalProps> = ({
  isOpen,
  onClose,
  defaultPoolFilter = 'Todas',
  defaultUseFilter = 'Todos',
}) => {
  const [search, setSearch] = useState('');
  const [poolFilter, setPoolFilter] = useState<ExtraManaTablePool | 'Todas'>(defaultPoolFilter);
  const [attrFilter, setAttrFilter] = useState<ExtraManaAttrCode | 'Todos'>('Todos');
  const [costFilter, setCostFilter] = useState<1 | 2 | 3 | 'Todos'>('Todos');
  const [useFilter, setUseFilter] = useState<ExtraManaUseCategory | 'Todos'>(defaultUseFilter);
  const [showCriteria, setShowCriteria] = useState(false);

  const filtered = useMemo(
    () =>
      filterExtraManaEntries(EXTRA_MANA_ENTRIES, {
        search,
        pool: poolFilter,
        attrCode: attrFilter,
        cost: costFilter,
        useCategory: useFilter,
      }),
    [search, poolFilter, attrFilter, costFilter, useFilter],
  );

  const hasFilters = Boolean(
    search.trim() ||
      poolFilter !== 'Todas' ||
      attrFilter !== 'Todos' ||
      costFilter !== 'Todos' ||
      useFilter !== 'Todos',
  );

  const handleResetFilters = () => {
    setSearch('');
    setPoolFilter('Todas');
    setAttrFilter('Todos');
    setCostFilter('Todos');
    setUseFilter('Todos');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      theme="amber"
      maxWidth="4xl"
      placement="center"
      title="Conferência de Mana Extra"
      subtitle={`${EXTRA_MANA_TABLE_BADGE} · Somente leitura para arbitragem na mesa`}
      icon={<BookOpen size={18} className="text-amber-300" />}
    >
      <div className="flex flex-col gap-4 text-xs">
        {/* Identificação de status somente leitura */}
        <div className="border-b border-white/10 pb-3 flex flex-wrap items-center justify-between gap-2 text-white/75">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-amber-300">{EXTRA_MANA_TABLE_BADGE}</span>
            <span aria-hidden="true" className="text-white/30">·</span>
            <span className="text-white/65">
              Consulta passiva: não altera fórmula, reservas, ficha ou histórico
            </span>
          </div>
          <span className="font-mono tabular-nums text-white/55">
            {filtered.length} de {EXTRA_MANA_ENTRIES.length} linhas
          </span>
        </div>

        {/* Guia rápido retrátil: Como ler + Critérios + Conferência manual de dano */}
        <details
          open={showCriteria}
          onToggle={(e) => setShowCriteria((e.currentTarget as HTMLDetailsElement).open)}
          className="border border-white/10 bg-black/30 rounded-xl"
        >
          <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer px-3.5 py-2.5 flex items-center justify-between gap-2 text-white/85 font-semibold hover:bg-white/[0.03] rounded-xl">
            <span>Como ler (“2 de Força”), critérios do teste de mesa e conferência manual de dano</span>
            <ChevronDown
              size={14}
              className={`text-white/50 transition-transform ${showCriteria ? 'rotate-180' : ''}`}
            />
          </summary>
          <div className="px-3.5 pb-3.5 pt-1 flex flex-col gap-3 border-t border-white/10 text-white/75 leading-relaxed">
            <div>
              <h4 className="font-semibold text-amber-200 mb-1">Como ler “2 de Força”</h4>
              <p>{EXTRA_MANA_READING_GUIDE}</p>
            </div>
            <div>
              <h4 className="font-semibold text-amber-200 mb-1">
                Critérios sugeridos para o primeiro teste de mesa
              </h4>
              <ul className="list-disc pl-4 space-y-0.5 text-white/70">
                {EXTRA_MANA_TEST_CRITERIA.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-amber-200 mb-1">
                Conferência manual de dano (o app não liga as duas tabelas)
              </h4>
              <ul className="list-disc pl-4 space-y-0.5 text-white/70">
                {EXTRA_MANA_MANUAL_DAMAGE_EXAMPLES.map((ex) => (
                  <li key={ex}>{ex}</li>
                ))}
              </ul>
            </div>
          </div>
        </details>

        {/* Barra de Busca e Filtros */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
          <div className="relative lg:col-span-2">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none"
            />
            <input
              type="search"
              aria-label="Pesquisar na tabela de Mana extra"
              placeholder="Buscar atributo, benefício ou limite..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="cosmic-field w-full min-h-[40px] bg-black/50 border border-white/15 rounded-xl pl-8 pr-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
            />
          </div>

          <select
            aria-label="Filtrar por reserva"
            value={poolFilter}
            onChange={(e) => setPoolFilter(e.target.value as ExtraManaTablePool | 'Todas')}
            className="cosmic-field min-h-[40px] bg-black/50 border border-white/15 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
          >
            {POOL_OPTIONS.map((p) => (
              <option key={p} value={p}>
                Reserva: {p}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrar por atributo"
            value={attrFilter}
            onChange={(e) => setAttrFilter(e.target.value as ExtraManaAttrCode | 'Todos')}
            className="cosmic-field min-h-[40px] bg-black/50 border border-white/15 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
          >
            <option value="Todos">Atributo: Todos</option>
            {EXTRA_MANA_ATTR_OPTIONS.map((a) => (
              <option key={a.code} value={a.code}>
                {a.code} • {a.name}
              </option>
            ))}
          </select>

          <div className="flex gap-1.5">
            <select
              aria-label="Filtrar por uso"
              value={useFilter}
              onChange={(e) => setUseFilter(e.target.value as ExtraManaUseCategory | 'Todos')}
              className="cosmic-field flex-1 min-w-0 min-h-[40px] bg-black/50 border border-white/15 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
            >
              <option value="Todos">Uso: Todos</option>
              {EXTRA_MANA_USE_CATEGORIES.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Filtro rápido por custo (botões segmentados) + limpar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-black/45 border border-white/10" role="group" aria-label="Filtrar por custo sugerido">
            <span className="px-2 text-[11px] text-white/55 font-medium">Custo:</span>
            {COST_OPTIONS.map((c) => {
              const active = costFilter === c;
              return (
                <button
                  key={String(c)}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCostFilter(c)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                    active
                      ? 'bg-amber-500/25 text-amber-200 border border-amber-400/50'
                      : 'text-white/65 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {c === 'Todos' ? 'Todos' : `${c} pt`}
                </button>
              );
            })}
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="min-h-[36px] px-3 py-1.5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-white/80 font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw size={12} />
              <span>Limpar filtros</span>
            </button>
          )}
        </div>

        {/* Estado vazio */}
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-black/30 p-6 text-center text-white/60 flex flex-col items-center gap-2">
            <p>Nenhuma linha corresponde aos filtros atuais.</p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-3 py-1.5 rounded-lg border border-amber-400/40 bg-amber-500/15 text-amber-200 font-semibold cursor-pointer"
            >
              Mostrar todas as entradas
            </button>
          </div>
        ) : (
          <>
            {/* Desktop: Tabela estruturada */}
            <div className="hidden md:block overflow-x-auto rounded-xl border border-white/10 bg-black/35">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-white/10 text-[11px] text-white/55 bg-white/[0.02]">
                    <th className="py-2.5 px-3 font-semibold">Reserva / Atributo</th>
                    <th className="py-2.5 px-2.5 font-semibold text-right">Custo</th>
                    <th className="py-2.5 px-3 font-semibold">Benefício</th>
                    <th className="py-2.5 px-3 font-semibold">Condição e limite</th>
                    <th className="py-2.5 px-3 font-semibold">Uso</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.07]">
                  {filtered.map((row) => (
                    <tr key={row.id} className="hover:bg-white/[0.025] align-top">
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <div className="font-semibold text-white">
                          {row.attrCode} · {row.attrName}
                        </div>
                        <div className="text-[11px] text-white/50">
                          {row.pool} · {row.poolSubtitle}
                        </div>
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono tabular-nums font-bold text-amber-300 whitespace-nowrap">
                        {row.cost}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-white/95 whitespace-nowrap">
                        {row.benefit}
                      </td>
                      <td className="py-2.5 px-3 text-white/75 leading-relaxed">
                        {row.conditionLimit}
                      </td>
                      <td className="py-2.5 px-3 text-[11px] text-white/55 whitespace-nowrap">
                        {row.useCategory}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile: Cartões compactos */}
            <div className="md:hidden flex flex-col divide-y divide-white/10 rounded-xl border border-white/10 bg-black/35">
              {filtered.map((row) => (
                <div key={row.id} className="p-3 flex flex-col gap-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="font-semibold text-white text-sm">{row.benefit}</div>
                    <span className="font-mono tabular-nums text-amber-300 font-bold shrink-0">
                      {row.cost} {row.pool}
                    </span>
                  </div>
                  <div className="text-[11px] text-white/55 flex flex-wrap items-center gap-1.5">
                    <span>{row.attrCode} · {row.attrName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{row.poolSubtitle}</span>
                    <span aria-hidden="true">·</span>
                    <span>{row.useCategory}</span>
                  </div>
                  <p className="text-xs text-white/75 leading-relaxed">{row.conditionLimit}</p>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </Modal>
  );
};

interface ExtraManaLookupButtonProps {
  defaultPoolFilter?: ExtraManaTablePool | 'Todas';
  defaultUseFilter?: ExtraManaUseCategory | 'Todos';
  className?: string;
}

export const ExtraManaLookupButton: React.FC<ExtraManaLookupButtonProps> = ({
  defaultPoolFilter = 'Todas',
  defaultUseFilter = 'Todos',
  className = '',
}) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`min-h-[38px] px-3 py-1.5 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/10 text-white/80 hover:text-amber-200 text-xs font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${className}`}
        title="Abrir tabela de conferência de Mana extra (somente leitura)"
      >
        <BookOpen size={13} className="text-amber-300 shrink-0" />
        <span>Consultar Mana extra</span>
      </button>
      {open && (
        <ExtraManaReferenceModal
          isOpen={open}
          onClose={() => setOpen(false)}
          defaultPoolFilter={defaultPoolFilter}
          defaultUseFilter={defaultUseFilter}
        />
      )}
    </>
  );
};
