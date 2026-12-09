import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Archive,
  Backpack,
  Boxes,
  MapPin,
  Plus,
  Search,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { AnyItem, cleanItemTitle, getItemRarity } from '../../utils/inventoryCatalog';
import { ItemIcon, ItemVisual } from './ItemVisuals';
import { useModalLayer } from '../../utils/modalStack';

export interface StorageLocationModalProps {
  item: AnyItem | null;
  storageLocationInput: string;
  setStorageLocationInput: (val: string) => void;
  savedStorageLocations: string[];
  formatWeight: (g: number) => string;
  onClose: () => void;
  onRequestRemoveLocation: (loc: string) => void;
  onRetrieveToBag: (item: AnyItem) => void;
  onSendToStorage: (item: AnyItem, loc: string) => void;
}

export const StorageLocationModal: React.FC<StorageLocationModalProps> = ({
  item,
  storageLocationInput,
  setStorageLocationInput,
  savedStorageLocations,
  formatWeight,
  onClose,
  onRequestRemoveLocation,
  onRetrieveToBag,
  onSendToStorage,
}) => {
  const isOpen = Boolean(item);
  const modalLayer = useModalLayer(isOpen, 85);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && modalLayer.isTopLayer()) {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, modalLayer]);

  if (!item || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[85] bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-200"
      style={{ zIndex: modalLayer.zIndex }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget && modalLayer.isTopLayer()) {
          onClose();
        }
      }}
    >
      <div
        className="bg-[#0b0817] border border-amber-500/40 rounded-3xl p-5 sm:p-6 shadow-2xl max-w-md w-full animate-in zoom-in-95 duration-200 relative text-left"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm uppercase tracking-wider">
            <Archive size={18} />
            <span>Armazenar no Depósito</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-white/40 hover:text-white p-1 rounded-lg cursor-pointer transition-colors"
            title="Fechar"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex items-center gap-3 bg-white/[0.02] border border-white/5 rounded-2xl p-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-black/40 border border-white/10 flex items-center justify-center shrink-0">
            <ItemIcon item={item} size={20} />
          </div>
          <div className="flex flex-col min-w-0">
            <h4 className="text-sm font-bold text-white truncate">{cleanItemTitle(item.name)}</h4>
            <span className="text-[11px] font-mono text-amber-300/80">
              Peso: {formatWeight(item.weight || 0)} (isento da carga transportada)
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <label className="text-[11px] font-bold uppercase tracking-wider text-white/70 flex items-center gap-1.5">
            <MapPin size={12} className="text-amber-400" />
            <span>Onde o item está sendo armazenado?</span>
          </label>

          <input
            type="text"
            value={storageLocationInput}
            onChange={(e) => setStorageLocationInput(e.target.value)}
            placeholder="Ex: Carroça, Estalagem da Rosa, Cofre da Guilda..."
            className="w-full bg-black/50 border border-white/15 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-white/30 focus:outline-none transition-colors"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                onSendToStorage(item, storageLocationInput);
              }
            }}
          />

          {/* Sugestões Rápidas de Locais & Histórico com Remoção */}
          <div className="flex flex-col gap-1.5 pt-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-white/50 font-medium">Locais Salvos / Sugestões:</span>
              <span className="text-[9px] text-white/30 italic">Clique para usar • × para apagar</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 max-h-28 overflow-y-auto custom-scrollbar p-0.5">
              {savedStorageLocations.map((sug) => (
                <div
                  key={sug}
                  className="group flex items-center bg-white/5 hover:bg-amber-500/20 text-white/80 hover:text-amber-200 border border-white/10 hover:border-amber-400/40 rounded-lg text-[10px] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setStorageLocationInput(sug)}
                    className="px-2 py-1 cursor-pointer font-medium"
                  >
                    {sug}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRequestRemoveLocation(sug);
                    }}
                    className="pr-1.5 pl-0.5 py-1 text-white/30 hover:text-rose-400 cursor-pointer transition-colors"
                    title={`Remover "${sug}" dos locais salvos`}
                  >
                    <X size={10} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-4 mt-2 border-t border-white/10">
            {item.stored ? (
              <button
                type="button"
                onClick={() => onRetrieveToBag(item)}
                className="px-3.5 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-500/40 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Backpack size={13} />
                <span>Mover para Mochila</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-2 rounded-xl text-white/50 hover:text-white text-xs cursor-pointer"
              >
                Cancelar
              </button>
            )}

            <button
              type="button"
              onClick={() => onSendToStorage(item, storageLocationInput)}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(245,158,11,0.4)] cursor-pointer ml-auto flex items-center gap-1.5"
            >
              <Archive size={14} />
              <span>{item.stored ? 'Atualizar Local' : 'Confirmar Armazenamento'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export interface WarehouseModalProps {
  isOpen: boolean;
  onClose: () => void;
  readonly: boolean;
  warehouseItems: AnyItem[];
  bagItems: AnyItem[];
  availableLocations: string[];
  formatWeight: (g: number) => string;
  onInspectItem: (item: AnyItem) => void;
  onOpenLocationDialog: (item: AnyItem, defaultLocation: string) => void;
  onRetrieveToBag: (item: AnyItem) => void;
  onEquipFromStorage: (item: AnyItem) => void;
  onRequestDeleteItem: (item: AnyItem) => void;
}

export const WarehouseModal: React.FC<WarehouseModalProps> = ({
  isOpen,
  onClose,
  readonly,
  warehouseItems,
  bagItems,
  availableLocations,
  formatWeight,
  onInspectItem,
  onOpenLocationDialog,
  onRetrieveToBag,
  onEquipFromStorage,
  onRequestDeleteItem,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState<string>('all');
  const [isPickingItemToStore, setIsPickingItemToStore] = useState(false);
  const modalLayer = useModalLayer(isOpen, 80);

  const handleClose = React.useCallback(() => {
    setIsPickingItemToStore(false);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && modalLayer.isTopLayer()) {
        e.stopPropagation();
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handleClose, modalLayer]);

  const filteredWarehouseItems = useMemo(() => {
    let list = warehouseItems;
    if (locationFilter !== 'all') {
      list = list.filter(
        (item) =>
          (item.storageLocation || item.location || '').trim().toLowerCase() ===
          locationFilter.toLowerCase()
      );
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((item) => {
        const matchName = item.name.toLowerCase().includes(q);
        const matchLoc = (item.storageLocation || item.location || '').toLowerCase().includes(q);
        const matchDesc =
          'description' in item &&
          typeof item.description === 'string' &&
          item.description.toLowerCase().includes(q);
        return matchName || matchLoc || matchDesc;
      });
    }
    return list;
  }, [warehouseItems, locationFilter, searchQuery]);

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[80] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
      style={{ zIndex: modalLayer.zIndex }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget && modalLayer.isTopLayer()) {
          handleClose();
        }
      }}
    >
      <div
        className="bg-[#0b0818] border border-amber-500/40 rounded-3xl w-full max-w-3xl h-[88vh] max-h-[820px] flex flex-col shadow-[0_20px_70px_rgba(0,0,0,0.95)] overflow-hidden text-left animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-white/10 bg-gradient-to-r from-amber-950/40 via-yellow-950/20 to-transparent flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.3)] shrink-0">
              <Archive size={22} />
            </div>
            <div>
              <h3 className="font-extrabold text-base sm:text-lg text-white flex items-center gap-2">
                <span>Armazém & Depósito</span>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-200">
                  {warehouseItems.length} {warehouseItems.length === 1 ? 'item' : 'itens'}
                </span>
              </h3>
              <p className="text-xs text-white/50 tracking-wide mt-0.5">
                Itens guardados em carroças, estalagens ou cofres • Isentos da carga pessoal
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 text-white/40 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            title="Fechar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Locais + Guardar item */}
        <div className="px-5 sm:px-6 py-3 border-b border-white/5 bg-black/40 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 shrink-0">
          <div className="w-full md:w-3/4 flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
            <button
              type="button"
              onClick={() => setLocationFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                locationFilter === 'all'
                  ? 'bg-amber-500/25 border border-amber-400 text-amber-200'
                  : 'bg-white/5 border border-white/10 text-white/60 hover:text-white'
              }`}
            >
              Todos ({warehouseItems.length})
            </button>
            {availableLocations
              .filter((loc) =>
                warehouseItems.some((i) => (i.storageLocation || i.location || '').toLowerCase() === loc.toLowerCase())
              )
              .map((loc) => {
                const count = warehouseItems.filter(
                  (i) => (i.storageLocation || i.location || '').toLowerCase() === loc.toLowerCase()
                ).length;
                return (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => setLocationFilter(loc)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                      locationFilter.toLowerCase() === loc.toLowerCase()
                        ? 'bg-amber-500/25 border border-amber-400 text-amber-200'
                        : 'bg-white/5 border border-white/10 text-white/60 hover:text-white'
                    }`}
                  >
                    <MapPin size={11} className="text-amber-400" />
                    <span>{loc}</span>
                    <span className="text-[10px] opacity-70">({count})</span>
                  </button>
                );
              })}
          </div>

          <div className="w-full md:w-1/4 flex items-center justify-end">
            {!readonly && (
              <button
                type="button"
                onClick={() => setIsPickingItemToStore(!isPickingItemToStore)}
                className="w-full md:w-auto px-3.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Plus size={13} />
                <span>Guardar item</span>
              </button>
            )}
          </div>
        </div>

        {/* Subpainel para Escolher Item da Mochila */}
        {isPickingItemToStore && (
          <div className="p-4 bg-amber-950/20 border-b border-amber-500/20 flex flex-col gap-2 shrink-0 animate-in slide-in-from-top-2 duration-150">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                <Backpack size={14} />
                <span>Selecione um item da mochila para guardar no armazém:</span>
              </span>
              <button
                type="button"
                onClick={() => setIsPickingItemToStore(false)}
                className="text-white/40 hover:text-white text-xs cursor-pointer"
              >
                Fechar
              </button>
            </div>

            {bagItems.length === 0 ? (
              <p className="text-xs text-white/40 italic py-2">
                Sua mochila ativa não possui itens disponíveis para guardar.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-40 overflow-y-auto custom-scrollbar p-1">
                {bagItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onOpenLocationDialog(item, locationFilter !== 'all' ? locationFilter : 'Carroça');
                      setIsPickingItemToStore(false);
                    }}
                    className="p-2 rounded-xl bg-black/40 hover:bg-amber-500/20 border border-white/10 hover:border-amber-400 text-left flex items-center justify-between gap-2 transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-6 h-6 rounded-md overflow-hidden flex items-center justify-center bg-black/50 shrink-0">
                        <ItemVisual item={item} size={16} fillContainer />
                      </div>
                      <span className="text-xs text-white truncate font-medium">{cleanItemTitle(item.name)}</span>
                    </div>
                    <span className="text-[10px] font-mono text-white/50 shrink-0">
                      {formatWeight(item.weight || 0)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Busca */}
        <div className="px-5 sm:px-6 py-2.5 border-b border-white/5 bg-black/20 flex items-center justify-between gap-3 shrink-0">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar itens guardados no armazém..."
              className="w-full bg-black/40 border border-white/10 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-amber-400/60"
            />
          </div>
        </div>

        {/* Lista dos Itens Armazenados */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 custom-scrollbar flex flex-col gap-2.5">
          {filteredWarehouseItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3 text-center text-white/40">
              <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/30">
                <Boxes size={28} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white/70">Nenhum item encontrado no armazém</h4>
                <p className="text-xs text-white/40 max-w-sm mt-1">
                  {searchQuery || locationFilter !== 'all'
                    ? 'Tente ajustar os filtros ou a busca acima.'
                    : 'Você pode guardar itens da mochila clicando no pequeno ícone de baú ao lado de editar/excluir.'}
                </p>
              </div>
            </div>
          ) : (
            filteredWarehouseItems.map((item) => {
              const rarity = getItemRarity(item);
              const loc = item.storageLocation || item.location || 'Carroça';

              return (
                <div
                  key={`warehouse_${item.id}`}
                  className="p-3 sm:p-3.5 rounded-2xl bg-black/40 border border-white/10 hover:border-amber-500/40 flex items-center justify-between gap-3 transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center bg-black/60 border ${rarity.border} shrink-0 overflow-hidden cursor-pointer`}
                      onClick={() => onInspectItem(item)}
                      title="Clique para inspecionar o item"
                    >
                      <ItemVisual item={item} size={20} fillContainer />
                    </div>

                    <div className="flex flex-col min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className="text-xs sm:text-sm font-bold truncate cursor-pointer hover:underline"
                          style={{ color: rarity.color }}
                          onClick={() => onInspectItem(item)}
                        >
                          {cleanItemTitle(item.name)}
                        </span>
                        <span className="text-[10px] font-mono text-amber-300/80 flex items-center gap-1 shrink-0">
                          <MapPin size={11} className="text-amber-400" />
                          <span>{loc}</span>
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-[10px] font-mono mt-0.5 truncate">
                        {item.category === 'weapon' && (
                          <span className="text-amber-300/90 truncate">
                            Estocada: {item.thrust.damage} ({item.thrust.type}) · Balanço: {item.swing.damage} ({item.swing.type}) · AP {item.thrust.ap}/{item.swing.ap}
                          </span>
                        )}
                        {item.category === 'armor' && (
                          <span className="text-cyan-300/90 truncate">
                            Corte +{item.slashing} • Esmag +{item.bludgeoning} • Perf +{item.piercing} • Cob {item.coverage}
                          </span>
                        )}
                        {item.category === 'projectile' && (
                          <span className="text-emerald-300/90 truncate">
                            Dano: {item.damage} ({item.type}) • AP {item.ap} • Prec +{item.precision}
                          </span>
                        )}
                        {item.category === 'accessory' && (
                          <span className="text-violet-300/90 truncate">
                            {item.typeAndDesc || item.effect || 'Acessório Místico'}
                          </span>
                        )}
                        {item.category === 'general' && (
                          <span className="text-sky-300/90 truncate">
                            {'quantity' in item && typeof item.quantity === 'number' && item.quantity > 1
                              ? `Qtd: ${item.quantity}`
                              : item.description || ('extras' in item && typeof item.extras === 'string' ? item.extras : '') || 'Suprimento / Utilidade'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenLocationDialog(item, loc)}
                      className="p-2 rounded-xl bg-white/5 hover:bg-amber-500/20 text-white/60 hover:text-amber-300 border border-white/10 transition-colors cursor-pointer"
                      title={`Local de Armazenamento: "${loc}". Clique para alterar`}
                    >
                      <MapPin size={14} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onRetrieveToBag(item)}
                      className="p-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/35 text-sky-300 border border-sky-500/40 transition-colors cursor-pointer"
                      title="Mover de volta para a mochila do personagem"
                    >
                      <Backpack size={14} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onEquipFromStorage(item)}
                      className="p-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 text-amber-300 border border-amber-500/40 transition-colors cursor-pointer"
                      title="Equipar diretamente no personagem (o item atual do slot vai para a mochila)"
                    >
                      <User size={14} />
                    </button>

                    {!readonly && (
                      <button
                        type="button"
                        onClick={() => onRequestDeleteItem(item)}
                        className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 transition-colors cursor-pointer"
                        title="Excluir item permanentemente"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
