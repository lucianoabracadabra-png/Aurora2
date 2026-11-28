import React from 'react';
import { Plus, SlidersHorizontal, Trash2 } from 'lucide-react';
import { ItemCustomValue } from '../../types';
import { CUSTOM_VALUE_PRESETS } from '../../utils/inventoryCatalog';

interface ItemCustomValuesEditorProps {
  values: ItemCustomValue[];
  onChange: (next: ItemCustomValue[]) => void;
}

export const ItemCustomValuesEditor: React.FC<ItemCustomValuesEditorProps> = ({
  values,
  onChange,
}) => {
  const safeList = Array.isArray(values) ? values : [];

  const handleAddEmpty = () => {
    onChange([
      ...safeList,
      {
        id: `cv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: '',
        value: '',
      },
    ]);
  };

  const handleAddPreset = (name: string, defaultValue: string) => {
    const alreadyExists = safeList.some(
      (entry) => entry.name.trim().toLowerCase() === name.toLowerCase()
    );
    if (alreadyExists) return;
    onChange([
      ...safeList,
      {
        id: `cv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name,
        value: defaultValue,
      },
    ]);
  };

  const handleUpdateRow = (index: number, field: 'name' | 'value', nextVal: string) => {
    onChange(
      safeList.map((entry, idx) =>
        idx === index ? { ...entry, [field]: nextVal } : entry
      )
    );
  };

  const handleRemoveRow = (index: number) => {
    onChange(safeList.filter((_, idx) => idx !== index));
  };

  return (
    <div className="flex flex-col gap-2.5 bg-sky-500/[0.04] border border-sky-500/20 rounded-xl p-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <SlidersHorizontal size={13} className="text-sky-400 shrink-0" />
          <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300 truncate">
            Valores Customizados
          </span>
        </div>
        <button
          type="button"
          onClick={handleAddEmpty}
          className="px-2.5 py-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/40 text-sky-200 text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
        >
          <Plus size={12} />
          <span>Adicionar valor</span>
        </button>
      </div>

      {/* Sugestões rápidas (ex: montarias, utilitários e veículos) */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[9px] uppercase tracking-wider text-white/40 font-semibold mr-0.5">
          Sugestões:
        </span>
        {CUSTOM_VALUE_PRESETS.map((preset) => {
          const exists = safeList.some(
            (entry) => entry.name.trim().toLowerCase() === preset.name.toLowerCase()
          );
          return (
            <button
              key={preset.name}
              type="button"
              disabled={exists}
              onClick={() => handleAddPreset(preset.name, preset.defaultValue)}
              className={`px-2 py-0.5 rounded-md border text-[10px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                exists
                  ? 'bg-white/[0.02] border-white/5 text-white/25 cursor-default'
                  : 'bg-black/40 hover:bg-sky-500/20 border-white/10 hover:border-sky-400/40 text-white/65 hover:text-sky-200'
              }`}
              title={
                exists
                  ? `${preset.name} já adicionado`
                  : `Adicionar ${preset.name}: ${preset.defaultValue}`
              }
            >
              + {preset.name}
            </button>
          );
        })}
      </div>

      {safeList.length > 0 ? (
        <div className="flex flex-col gap-1.5">
          {safeList.map((row, idx) => (
            <div
              key={row.id || `custom_row_${idx}`}
              className="grid grid-cols-[1fr_1fr_auto] gap-2 items-center bg-black/50 border border-white/10 rounded-xl p-1.5"
            >
              <input
                type="text"
                value={row.name}
                onChange={(e) => handleUpdateRow(idx, 'name', e.target.value)}
                placeholder="Nome (ex: Movimento)"
                className="min-w-0 bg-black/60 border border-white/10 focus:border-sky-400/60 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-white/30 focus:outline-none"
              />
              <input
                type="text"
                value={row.value}
                onChange={(e) => handleUpdateRow(idx, 'value', e.target.value)}
                placeholder="Valor (ex: 12 ou 4/6)"
                className="min-w-0 bg-black/60 border border-white/10 focus:border-sky-400/60 rounded-lg px-2.5 py-1.5 text-xs font-mono tabular-nums text-sky-200 placeholder:text-white/30 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handleRemoveRow(idx)}
                className="w-7 h-7 rounded-lg bg-white/5 hover:bg-rose-500/20 text-white/40 hover:text-rose-300 border border-white/10 hover:border-rose-500/35 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                title="Remover valor"
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-[10px] text-white/40 italic leading-snug">
          Adicione atributos numéricos ou de estado extras (ex: Movimento, Cansaço, Carga) para leitura automática nos cartões e JSON do item.
        </p>
      )}
    </div>
  );
};
