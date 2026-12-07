import {searchCatalogRows,catalogPage} from '../../utils/catalogSearch';
import {CatalogRecordList} from './CatalogRecordList';
import {FeedbackState} from '../ui/FeedbackState';
import React, { useMemo, useRef, useState } from 'react';
import { Search, Table2, X } from 'lucide-react';
import { Modal } from '../ui/Modal';
import {
  EXCEL_SHEETS,
  type CatalogPresetAction,
  type ExcelColumnDef,
} from '../../data/arsenalSpreadsheetData';

export interface ItemsCatalogModalProps {
  isOpen: boolean;
  onClose: () => void;
  readonly?: boolean;
  onUseCatalogEntry: (action: CatalogPresetAction) => void;
}

const LONG_TEXT_COL_PATTERN =
  /(traç|funç|efeit|observa|descriç|regra|traduç|status|compat|enquadr|domíni|modelo|subdiv|assunt|uso)/i;

function isLongTextColumn(col: ExcelColumnDef): boolean {
  return LONG_TEXT_COL_PATTERN.test(col.label);
}

export const ItemsCatalogModal: React.FC<ItemsCatalogModalProps> = ({
  isOpen,
  onClose,
  readonly = false,
  onUseCatalogEntry,
}) => {
  const [activeSheetId, setActiveSheetId] = useState<string>(EXCEL_SHEETS[0]?.id || 'cac_resumo');
  const [searchQuery, setSearchQuery] = useState('');
  const [view,setView]=useState<'records'|'table'>(()=>typeof matchMedia==='function'&&matchMedia('(max-width: 639px)').matches?'records':'table');
  const [requestedPage,setRequestedPage]=useState(0);
  const tableContainerRef = useRef<HTMLDivElement>(null);

  const activeSheet = useMemo(
    () => EXCEL_SHEETS.find((s) => s.id === activeSheetId) || EXCEL_SHEETS[0],
    [activeSheetId]
  );

  const hasActionColumn = useMemo(
    () => !readonly && activeSheet.rows.some((r) => Boolean(r.presetAction)),
    [activeSheet, readonly]
  );

  const matches=useMemo(()=>searchCatalogRows(activeSheet.rows,searchQuery),[activeSheet,searchQuery]);
  const pagination=catalogPage(matches,requestedPage);
  const filteredRows=pagination.rows;
  const resetScroll=()=>{if(tableContainerRef.current){tableContainerRef.current.scrollTop=0;tableContainerRef.current.scrollLeft=0}};
  const movePage=(page:number)=>{setRequestedPage(page);resetScroll()};

  const handleSelectSheet = (sheetId: string) => {
    setActiveSheetId(sheetId);setRequestedPage(0);
    if (tableContainerRef.current) {
      tableContainerRef.current.scrollTop = 0;
      tableContainerRef.current.scrollLeft = 0;
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      placement="center"
      maxWidth="5xl"
      zIndexClass="z-[90]"
      theme="amber"
      title="Catálogo de Itens"
      subtitle="Banco referencial completo organizado por folhas da planilha"
      icon={<Table2 size={16} />}
    >
      <div className="flex flex-col gap-3 text-xs">
        {/* Tags de seleção das folhas do Excel */}
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-black/55 border border-white/10">
          {EXCEL_SHEETS.map((sheet) => {
            const isActive = sheet.id === activeSheet.id;
            return (
              <button
                key={sheet.id}
                type="button"
                aria-pressed={isActive} onClick={() => handleSelectSheet(sheet.id)}
                className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-amber-500/25 border-amber-400/70 text-amber-200 shadow-[0_0_10px_rgba(245,158,11,0.2)]'
                    : 'bg-white/[0.03] border-white/10 text-white/60 hover:text-white hover:border-white/25 hover:bg-white/[0.06]'
                }`}
              >
                {sheet.label}
              </button>
            );
          })}
        </div>

        {/* Barra de busca + contexto da folha */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="text-[11px] text-white/55 font-medium">
            Folha ativa:{' '}
            <span className="text-amber-300 font-bold uppercase tracking-wider">
              {activeSheet.label}
            </span>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={13}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              aria-label="Pesquisar no catálogo" onChange={(e) => {setSearchQuery(e.target.value);setRequestedPage(0);resetScroll()}}
              placeholder={`Filtrar em ${activeSheet.label}...`}
              className="w-full min-h-[34px] bg-black/60 border border-white/15 rounded-xl pl-8 pr-8 py-1.5 text-xs text-slate-200 placeholder:text-white/35 focus:outline-none focus:border-amber-400/60"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {setSearchQuery('');setRequestedPage(0);resetScroll()}}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded text-white/45 hover:text-white cursor-pointer"
                title="Limpar filtro"
              >
                <X size={13} />
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 items-center justify-between"><span role="status" className="text-xs text-white/60">{pagination.total} registros · página {pagination.page+1}/{pagination.pages}</span><div role="group" aria-label="Visualização do catálogo" className="flex gap-1">{(['records','table'] as const).map(mode=><button key={mode} type="button" aria-pressed={view===mode} onClick={()=>{setView(mode);resetScroll()}} className={'min-h-[44px] px-3 rounded-lg border '+(view===mode?'border-amber-400/50 text-amber-200 bg-amber-500/15':'border-white/10 text-white/60')}>{mode==='records'?'Registros':'Tabela'}</button>)}</div></div>
        {pagination.total===0?<FeedbackState kind="empty" title="Nenhum registro encontrado" onRetry={()=>{setSearchQuery('');setRequestedPage(0)}} retryLabel="Limpar busca"/>:view==='records'?<CatalogRecordList sheet={activeSheet} rows={filteredRows} readonly={readonly} onUse={onUseCatalogEntry}/>:<>
        {/* Grade estilo Excel / Database alinhada */}
        <div
          ref={tableContainerRef}
          className="border border-white/15 rounded-xl bg-[#070510] max-h-[56dvh] overflow-auto custom-scrollbar shadow-inner"
        >
          <table className="w-full border-collapse text-left">
            <thead className="sticky top-0 z-20 bg-[#141026] shadow-[0_1px_0_rgba(245,158,11,0.28)]">
              <tr>
                {hasActionColumn && (
                  <th
                    scope="col"
                    className="sticky left-0 z-30 bg-[#141026] px-2.5 py-2 text-[10px] font-black uppercase tracking-wider text-amber-300/90 border-r border-white/15 text-center whitespace-nowrap w-[68px]"
                  >
                    Ação
                  </th>
                )}
                {activeSheet.columns.map((col, colIdx) => {
                  const isFirstSticky = colIdx === 0 && col.sticky;
                  const alignCls =
                    col.align === 'right'
                      ? 'text-right'
                      : col.align === 'center'
                        ? 'text-center'
                        : 'text-left';
                  return (
                    <th
                      key={col.key}
                      scope="col"
                      className={`px-2.5 py-2 text-[10px] font-black uppercase tracking-wider text-amber-200/90 border-r border-white/10 last:border-r-0 whitespace-nowrap ${alignCls} ${
                        isFirstSticky
                          ? `sm:sticky ${hasActionColumn ? 'sm:left-[68px]' : 'sm:left-0'} sm:z-30 bg-[#141026] sm:shadow-[2px_0_6px_rgba(0,0,0,0.45)]`
                          : ''
                      }`}
                    >
                      {col.label}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {filteredRows.map((row) => (
                <tr
                  key={row.id}
                  className="even:bg-white/[0.02] odd:bg-transparent hover:bg-amber-500/[0.09] transition-colors group"
                >
                  {hasActionColumn && (
                    <td className="sticky left-0 z-10 bg-[#0b0816] group-hover:bg-[#1a1326] px-2 py-1.5 border-r border-white/10 text-center whitespace-nowrap">
                      {row.presetAction ? (
                        <button
                          type="button"
                          onClick={() => onUseCatalogEntry(row.presetAction!)}
                          className="px-2 py-1 rounded-md bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/50 text-amber-200 text-[10px] font-bold cursor-pointer transition-colors"
                        >
                          Usar
                        </button>
                      ) : (
                        <span className="text-white/20 text-[10px]">—</span>
                      )}
                    </td>
                  )}
                  {activeSheet.columns.map((col, colIdx) => {
                    const val = row.cells[colIdx] || '';
                    const isEmpty = !val;
                    const isFirstSticky = colIdx === 0 && col.sticky;
                    const isLong = isLongTextColumn(col);
                    const alignCls =
                      col.align === 'right'
                        ? 'text-right'
                        : col.align === 'center'
                          ? 'text-center'
                          : 'text-left';

                    return (
                      <td
                        key={`${row.id}_${col.key}`}
                        className={`px-2.5 py-1.5 text-[11px] border-r border-white/[0.06] last:border-r-0 align-top ${alignCls} ${
                          col.mono ? 'font-mono tabular-nums' : ''
                        } ${
                          isLong
                            ? 'min-w-[160px] max-w-[300px] whitespace-normal break-words leading-snug'
                            : 'whitespace-nowrap'
                        } ${
                          colIdx === 0
                            ? 'font-semibold text-slate-100'
                            : isEmpty
                              ? 'text-white/20'
                              : col.mono
                                ? 'text-sky-200/90'
                                : 'text-white/75'
                        } ${
                          isFirstSticky
                            ? `sm:sticky ${hasActionColumn ? 'sm:left-[68px]' : 'sm:left-0'} sm:z-10 sm:bg-[#0b0816] sm:group-hover:bg-[#1a1326] sm:shadow-[2px_0_6px_rgba(0,0,0,0.45)]`
                            : ''
                        }`}
                      >
                        {isEmpty ? '—' : val}
                      </td>
                    );
                  })}
                </tr>
              ))}
              {filteredRows.length === 0 && (
                <tr>
                  <td
                    colSpan={activeSheet.columns.length + (hasActionColumn ? 1 : 0)}
                    className="px-4 py-8 text-center text-white/45 italic"
                  >
                    Nenhum registro encontrado nesta folha para o filtro atual.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div></>}
        {pagination.pages>1&&<nav aria-label="Paginação do catálogo" className="flex items-center justify-between gap-2"><button type="button" disabled={pagination.page===0} onClick={()=>movePage(pagination.page-1)} className="min-h-[44px] px-3 rounded-lg border border-white/15 disabled:opacity-30">Anterior</button><span>{pagination.page+1} / {pagination.pages}</span><button type="button" disabled={pagination.page===pagination.pages-1} onClick={()=>movePage(pagination.page+1)} className="min-h-[44px] px-3 rounded-lg border border-white/15 disabled:opacity-30">Próxima</button></nav>}
      </div>
    </Modal>
  );
};
