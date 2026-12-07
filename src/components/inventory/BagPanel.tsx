import React from 'react';
import {Sword,Shield,ShieldCheck,Target,Sparkles,Package,Plus,Minus,Trash2,Dices,Check,Backpack,Search,X,Coins,FlaskConical,Wrench,ArrowRightLeft,Info,Scale,Edit3,ArrowUpDown,Grid,List,History,Archive,MapPin,Hammer,Shuffle,Image as ImageIcon,Table2} from 'lucide-react';
import type {GeneralItem,WeaponItem,ArmorItem,ProjectileItem,AccessoryItem} from '../../types';
import {type AnyItem,EQUIPMENT_SLOTS,cleanItemTitle,getItemRarity,getItemSlots,inferMechanicalWeight,MECHANICAL_WEIGHT_LABELS,getItemCustomValues} from '../../utils/inventoryCatalog';
import {ItemVisual,ItemShowcaseBanner} from './ItemVisuals';
import {CosmicSlider} from '../ui/CosmicControls';
import {SectionVaultBar} from '../ui/SectionVaultBar';
import type {BagPreferences} from '../../utils/inventorySelectors';
type Props={activeCategoryFilter:BagPreferences['category'];
setActiveCategoryFilter:(v:BagPreferences['category'])=>void;
searchQuery:string;
setSearchQuery:(v:string)=>void;
bagViewMode:BagPreferences['mode'];
setBagViewMode:(v:BagPreferences['mode'])=>void;
sortOption:BagPreferences['sort'];
setSortOption:(v:BagPreferences['sort'])=>void;
selectedItem:AnyItem|null;
setSelectedItem:(v:AnyItem|null)=>void;
setHoveredTooltip:(v:null)=>void;
setIsWarehouseModalOpen:(v:boolean)=>void;
setStorageDialogItem:(v:AnyItem)=>void;
setStorageLocationInput:(v:string)=>void;
bagLongPressTriggeredIdRef:React.MutableRefObject<string|null>;
generalItems:GeneralItem[];
weapons:WeaponItem[];
armors:ArmorItem[];
projectiles:ProjectileItem[];
accessories:AccessoryItem[];
allItems:AnyItem[];
warehouseItems:AnyItem[];
formatWeight:(g:number)=>string;
bagItems:AnyItem[];
bagSlotsArray:unknown[];
toggleEquipAuto:(item:AnyItem)=>void;
openCreateItemModal:()=>void;
clearBagLongPress:()=>void;
startBagLongPress:(item:AnyItem,e:React.PointerEvent)=>void;
moveBagLongPress:(e:React.PointerEvent)=>void;
handleItemMouseMove:(item:AnyItem,e:React.MouseEvent)=>void;
handleMouseLeave:()=>void;
storedWeightG:number;
readonly:boolean;};
export function BagPanel({activeCategoryFilter,setActiveCategoryFilter,searchQuery,setSearchQuery,bagViewMode,setBagViewMode,sortOption,setSortOption,selectedItem,setSelectedItem,setHoveredTooltip,setIsWarehouseModalOpen,setStorageDialogItem,setStorageLocationInput,bagLongPressTriggeredIdRef,generalItems,weapons,armors,projectiles,accessories,allItems,warehouseItems,formatWeight,bagItems,bagSlotsArray,toggleEquipAuto,openCreateItemModal,clearBagLongPress,startBagLongPress,moveBagLongPress,handleItemMouseMove,handleMouseLeave,storedWeightG,readonly}:Props){return (
      <div id="inv-mochila" className="cosmic-section-e scroll-mt-6 snap-start bg-[#050508]/40 backdrop-blur-xl border border-white/10 rounded-[2rem] p-5 sm:p-6 shadow-[0_8px_32px_rgba(0,0,0,0.3)] flex flex-col gap-5 transition-all duration-300">
        {/* Cabeçalho da Mochila (Título, Carga e + Novo Item na mesma linha) */}
        <div className="flex items-center justify-between gap-2 sm:gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2 min-w-0">
            <Backpack size={18} className="text-amber-400 shrink-0 drop-shadow-[0_0_8px_rgba(245,158,11,0.6)]" />
            <h3 className="cosmic-dialog-title text-xs sm:text-sm font-bold text-slate-100 uppercase tracking-wider truncate">
              Mochila
              <span className="hidden sm:inline"> do Aventureiro</span>
            </h3>
          </div>

          <div className="bg-black/50 border border-white/10 rounded-xl px-2.5 sm:px-3 py-1 sm:py-1.5 flex flex-col items-end shrink-0">
            <span className="text-[9px] uppercase font-bold text-white/40 whitespace-nowrap">
              Carga na Mochila
            </span>
            <span className="text-xs font-mono font-bold text-sky-300 whitespace-nowrap">
              {formatWeight(storedWeightG)}
            </span>
          </div>

          {!readonly && (
            <button
              type="button"
              onClick={openCreateItemModal}
              className="flex items-center gap-1 sm:gap-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-xl px-2.5 sm:px-3.5 py-2 text-[11px] sm:text-xs font-bold transition-all shadow-[0_0_15px_rgba(245,158,11,0.15)] cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Plus size={14} />
              <span>Novo Item</span>
            </button>
          )}
        </div>

        {/* Filtros, Ordenação e Barra de Busca da Mochila */}
        <div className="flex flex-col gap-3">
          {/* LINHA 1: Tags de Categorias com Ícones Apenas (Expandindo ao Selecionar) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 scrollbar-none border-b border-white/5">
            {[
              { id: 'all' as const, label: 'Todos', count: allItems.filter(i => !i.stored).length, icon: Package, activeCls: 'bg-amber-500/20 text-amber-300 border-amber-500/40' },
              { id: 'weapons' as const, label: 'Armas', count: weapons.filter(i => !i.stored).length, icon: Sword, activeCls: 'bg-amber-500/20 text-amber-300 border-amber-500/40' },
              { id: 'armors' as const, label: 'Armaduras', count: armors.filter(i => !i.stored).length, icon: Shield, activeCls: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40' },
              { id: 'projectiles' as const, label: 'Projéteis', count: projectiles.filter(i => !i.stored).length, icon: Target, activeCls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' },
              { id: 'accessories' as const, label: 'Acessórios', count: accessories.filter(i => !i.stored).length, icon: Sparkles, activeCls: 'bg-violet-500/20 text-violet-300 border-violet-500/40' },
              { id: 'supplies' as const, label: 'Suprimentos', count: generalItems.filter(i => !i.stored && i.itemType !== 'misc' && i.itemType !== 'tool' && i.itemType !== 'valuable').length, icon: FlaskConical, activeCls: 'bg-sky-500/20 text-sky-300 border-sky-500/40' },
              { id: 'misc' as const, label: 'Misc', count: generalItems.filter(i => !i.stored && (i.itemType === 'misc' || i.itemType === 'tool' || i.itemType === 'valuable')).length, icon: Wrench, activeCls: 'bg-amber-500/20 text-amber-300 border-amber-500/40' }
            ].map(tab => {
              const isSelected = activeCategoryFilter === tab.id;
              const IconComp = tab.icon;

              if (isSelected) {
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveCategoryFilter(tab.id)}
                    className={`h-8 px-3.5 rounded-xl text-xs font-bold transition-[width,background-color,border-color,color] duration-150 select-none flex items-center justify-center gap-1.5 shrink-0 border shadow-sm cursor-pointer ${tab.activeCls}`}
                  >
                    <IconComp size={14} />
                    <span>{tab.label}</span>
                    <span className="text-[10px] font-mono opacity-70">({tab.count})</span>
                  </button>
                );
              }

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveCategoryFilter(tab.id)}
                  title={`${tab.label} (${tab.count})`}
                  className="h-8 w-8 sm:w-9 rounded-xl text-xs font-bold transition-[width,background-color,border-color,color] duration-150 select-none flex items-center justify-center shrink-0 text-white/50 hover:text-white hover:bg-white/5 border border-transparent cursor-pointer"
                >
                  <IconComp size={15} />
                </button>
              );
            })}
          </div>

          {/* LINHA 2: Barra de Ferramentas (Busca, Ordenação e Grade/Lista) */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            {/* Campo de Busca */}
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
              <input
                type="text"
                placeholder="Buscar item pelo nome, descrição ou notas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl pl-8 pr-7 py-2 text-xs text-slate-200 placeholder-white/30 focus:outline-none focus:border-amber-500/50"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
                >
                  <X size={12} />
                </button>
              )}
            </div>

            {/* Controles da Direita: Ordenação e Alternador Grade/Lista */}
            <div className="flex items-center gap-2 justify-end">
              {/* Seletor de Ordenação */}
              <div className="flex items-center gap-1.5 bg-black/40 border border-white/10 rounded-xl px-3 py-1.5 text-xs">
                <ArrowUpDown size={12} className="text-white/40" />
                <span className="text-[10px] text-white/40 uppercase font-semibold">Ordem:</span>
                <select
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value as any)}
                  className="bg-transparent border-none text-white/80 text-xs focus:outline-none cursor-pointer"
                >
                  <option value="default">Padrão</option>
                  <option value="rarity">Raridade</option>
                  <option value="weight">Peso</option>
                  <option value="name">Nome (A-Z)</option>
                </select>
              </div>

              {/* Alternador de Modo de Visualização (Grade / Lista) */}
              <div className="flex items-center bg-black/40 border border-white/10 rounded-xl p-1">
                <button
                  onClick={() => setBagViewMode('grid')}
                  className={`p-1.5 rounded-lg transition-colors ${
                    bagViewMode === 'grid' ? 'bg-amber-500/20 text-amber-300' : 'text-white/40 hover:text-white'
                  }`}
                  title="Modo Grade (WoW Caixinhas)" aria-pressed={bagViewMode==='grid'} aria-label="Modo grade"
                >
                  <Grid size={15} />
                </button>
                <button
                  onClick={() => setBagViewMode('list')}
                  className={`p-1.5 rounded-lg transition-colors ${
                    bagViewMode === 'list' ? 'bg-amber-500/20 text-amber-300' : 'text-white/40 hover:text-white'
                  }`}
                  title="Modo Lista Compacta" aria-pressed={bagViewMode==='list'} aria-label="Modo lista"
                >
                  <List size={15} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* GRADE DE CAIXINHAS DE ITENS (GRID DE SLOTS WOW OU MODO LISTA) */}
        {bagViewMode === 'grid' ? (
          <div className="bg-[#05030c] border border-white/5 rounded-2xl p-4 sm:p-5">
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2.5 sm:gap-3">
              {bagSlotsArray.map((_, index) => {
                const item = bagItems[index];

                if (!item) {
                  return (
                    <div
                      key={`empty_slot_${index}`}
                      className="aspect-square rounded-2xl bg-[#090714]/60 border border-white/5 flex items-center justify-center shadow-inner"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-white/5" />
                    </div>
                  );
                }

                const rarity = getItemRarity(item);
                const isSelected = selectedItem?.id === item.id;

                return (
                  <button
                    key={`${item.category}_${item.id}`}
                    onPointerDown={(e) => startBagLongPress(item, e)}
                    onPointerMove={moveBagLongPress}
                    onPointerUp={clearBagLongPress}
                    onPointerCancel={clearBagLongPress}
                    onPointerLeave={clearBagLongPress}
                    onClick={() => {
                      if (bagLongPressTriggeredIdRef.current === item.id) {
                        bagLongPressTriggeredIdRef.current = null;
                        return;
                      }
                      setHoveredTooltip(null);
                      setSelectedItem(item);
                    }}
                    onDoubleClick={(e) => {
                      e.preventDefault();
                      clearBagLongPress();
                      setSelectedItem(null);
                      toggleEquipAuto(item);
                    }}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      clearBagLongPress();
                      toggleEquipAuto(item);
                    }}
                    onMouseMove={(e) => handleItemMouseMove(item, e)}
                    onMouseLeave={handleMouseLeave}
                    className={`aspect-square rounded-2xl border-2 transition-all duration-150 flex flex-col items-center justify-center relative overflow-hidden select-none cursor-pointer group ${
                      item.imageUrl ? 'p-0' : 'p-1'
                    } ${
                      rarity.glow
                    } ${
                      isSelected ? 'ring-2 ring-amber-400 scale-105' : 'hover:scale-105'
                    } bg-[#0c0819]`}
                    style={{
                      borderColor: rarity.color
                    }}
                    aria-label={`Inspecionar ${cleanItemTitle(item.name)}`} title={`${cleanItemTitle(item.name)} • Clique duplo para ${item.equipped ? 'desequipar' : 'equipar'} • Segure para editar`}
                  >
                    {/* Ícone Expressivo ou Imagem */}
                    <ItemVisual item={item} size={22} fillContainer />

                    {/* Tag Indicando se Está Equipado */}
                    {item.equipped && (
                      <div className="absolute top-1.5 left-1.5 z-10 w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,1)]" />
                    )}

                    {/* Contador de Quantidade (x7, x5) */}
                    {'quantity' in item && typeof item.quantity === 'number' && item.quantity > 1 && (
                      <span className="absolute bottom-1 right-1 z-10 text-[10px] font-mono font-bold text-sky-300 bg-black/80 px-1 rounded border border-sky-400/40 leading-none">
                        {item.quantity}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* MODO LISTA COMPACTA */
          <div className="flex flex-col gap-2">
            {bagItems.length === 0 ? (
              <div className="cosmic-state cosmic-section-c bg-black/30 border border-white/5 rounded-2xl p-8 text-center text-white/40 text-xs">
                Nenhum item encontrado nesta categoria.
              </div>
            ) : (
              bagItems.map(item => {
                const rarity = getItemRarity(item);
                const isSelected = selectedItem?.id === item.id;

                return (
                  <div
                    key={`list_${item.category}_${item.id}`}
                    onPointerDown={(e) => startBagLongPress(item, e)}
                    onPointerMove={moveBagLongPress}
                    onPointerUp={clearBagLongPress}
                    onPointerCancel={clearBagLongPress}
                    onPointerLeave={clearBagLongPress}
                    onClick={() => {
                      if (bagLongPressTriggeredIdRef.current === item.id) {
                        bagLongPressTriggeredIdRef.current = null;
                        return;
                      }
                      setHoveredTooltip(null);
                      setSelectedItem(item);
                    }}
                    onDoubleClick={(e) => {
                      e.preventDefault();
                      clearBagLongPress();
                      setSelectedItem(null);
                      toggleEquipAuto(item);
                    }}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      clearBagLongPress();
                      toggleEquipAuto(item);
                    }}
                    onMouseMove={(e) => handleItemMouseMove(item, e)}
                    onMouseLeave={handleMouseLeave}
                    aria-label={`Inspecionar ${cleanItemTitle(item.name)}`} title={`${cleanItemTitle(item.name)} • Clique duplo para ${item.equipped ? 'desequipar' : 'equipar'} • Segure para editar`}
                    className={`p-3 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer transition-all select-none ${
                      isSelected 
                        ? 'bg-amber-500/15 border-amber-400 shadow-md' 
                        : 'bg-black/30 border-white/5 hover:border-white/20 hover:bg-black/50'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center bg-black/60 border ${rarity.border} shrink-0 overflow-hidden`}>
                        <ItemVisual item={item} size={20} fillContainer />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-bold truncate ${rarity.text}`}>{cleanItemTitle(item.name)}</span>
                          {item.equipped && (
                            <span className="text-[10px] font-bold text-amber-300 bg-amber-500/20 px-1.5 py-0.5 rounded border border-amber-500/30">
                              Equipado
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-white/50 font-mono">
                          {formatWeight(item.weight || 0)}
                          {'quantity' in item && typeof item.quantity === 'number' && item.quantity > 1 && ` • Qtd: ${item.quantity}`}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {/* Botão Baú de Armazenar no modo lista */}
                      <button
                        type="button"
                        disabled={readonly}
                        onClick={(e) => {
                          e.stopPropagation();
                          setStorageLocationInput(item.storageLocation || 'Carroça');
                          setStorageDialogItem(item);
                        }}
                        className={`p-2 rounded-xl border transition-all cursor-pointer ${
                          item.stored
                            ? 'bg-amber-500/25 hover:bg-amber-500/35 text-amber-200 border-amber-400/60 shadow-[0_0_8px_rgba(245,158,11,0.25)]'
                            : 'bg-white/5 hover:bg-amber-500/20 text-white/50 hover:text-amber-300 border-white/10 hover:border-amber-500/40'
                        }`}
                        title={item.stored ? `Armazenado em "${item.storageLocation || 'Armazém'}". Clique para retirar ou alterar local` : "Guardar no Armazém (Baú)"}
                      >
                        <Archive size={14} />
                      </button>

                      <button
                        disabled={readonly}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleEquipAuto(item);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                          item.equipped
                            ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 hover:bg-rose-500/30'
                            : 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30'
                        }`}
                      >
                        {item.equipped ? 'Desequipar' : 'Equipar'}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* BOTÃO ARMAZÉM: ABAIXO DAS CAIXAS DO INVENTÁRIO (ESTÉTICA UNIFICADA)       */}
        {/* ========================================================================= */}
        <SectionVaultBar
          id="inv-armazem"
          theme="amber"
          icon={<Archive size={16} />}
          title="Armazém & Depósito"
          meta={`${warehouseItems.length} ${warehouseItems.length === 1 ? 'item' : 'itens'}`}
          onClick={() => setIsWarehouseModalOpen(true)}
          titleAttr="Abrir Armazém & Depósito para gerenciar itens guardados"
        />

      </div>
);}
