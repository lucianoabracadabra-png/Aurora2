import React from 'react';
import type {ExcelSheetData,ExcelRow,CatalogPresetAction} from '../../data/arsenalSpreadsheetData';
export function CatalogRecordList({sheet,rows,readonly,onUse}:{sheet:ExcelSheetData;rows:ExcelRow[];readonly:boolean;onUse:(action:CatalogPresetAction)=>void}){
 return <div className="flex flex-col gap-2 min-w-0" aria-label="Registros do catálogo">
 {rows.map(row=><details key={row.id} className="rounded-xl border border-white/10 bg-black/25 min-w-0">
 <summary className="min-h-[44px] p-3 cursor-pointer text-amber-100 font-semibold break-words">{row.cells[0]||'Registro sem título'}{row.cells[1]&&<span className="block text-[11px] text-white/55 font-normal">{row.cells[1]}</span>}</summary>
 <dl className="px-3 pb-3 grid grid-cols-1 sm:grid-cols-2 gap-2">{sheet.columns.map((col,index)=><div key={col.key} className="min-w-0 border-t border-white/10 pt-2"><dt className="text-[10px] text-white/50">{col.label}</dt><dd className="break-words whitespace-pre-wrap text-xs text-slate-100">{row.cells[index]||'—'}</dd></div>)}</dl>
 {!readonly&&row.presetAction&&<button type="button" className="min-h-[44px] mx-3 mb-3 px-4 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-200" onClick={()=>onUse(row.presetAction!)}>Usar {row.cells[0]}</button>}
 </details>)}
 </div>
}
