import React from 'react';
import {buildInventoryItem,commitInventoryItem,convertEditingItemCategory,normalizeEditedItem} from '../../utils/inventoryItemDraft';
import { 
  Sword, 
  Shield, 
  ShieldCheck, 
  Target, 
  Sparkles, 
  Package, 
  Plus, 
  Minus, 
  Trash2, 
  Dices, 
  Check, 
  Backpack, 
  Search, 
  X, 
  Coins, 
  FlaskConical, 
  Wrench, 
  ArrowRightLeft,
  Info,
  Scale,
  Edit3,
  ArrowUpDown,
  Grid,
  List,
  History,
  Archive,
  MapPin,
  Hammer,
  Shuffle,
  Image as ImageIcon,
  Table2,
} from 'lucide-react';
import { 
  Inventory, 
  WeaponItem, 
  ArmorItem, 
  ProjectileItem, 
  AccessoryItem, 
  GeneralItem, 
  Currency,
  CurrencyTransaction,
  EquipmentSlot,
  MechanicalWeight,
  ItemCustomValue,
} from '../../types';
import { 
  resolveItemRarity, 
  ITEM_RARITIES, 
  ITEM_RARITY_LIST, 
  ItemRarityDefinition,
  resolveItemRarityByPA,
  getItemCraftingBudget,
  getMaxDrawbackPAReturn,
  GLOBAL_ABSOLUTE_LIMITS
} from '../../utils/itemRarities';
import { NumericInput } from '../ui/NumericInput';
import { CosmicCheckbox, CosmicSlider } from '../ui/CosmicControls';
import { AutoGrowTextarea } from '../ui/AutoGrowTextarea';
import { isWebmMedia, sanitizeAvatarUrl } from '../../utils/imageUpload';
import {
  AnyItem,
  SlotGroup,
  SlotDefinition,
  EQUIPMENT_SLOTS,
  EquipmentCategoryKey,
  EquipmentCategoryConfig,
  EQUIPMENT_CATEGORIES,
  normalizeSlot,
  inferItemSlot,
  getItemSlots,
  MECHANICAL_WEIGHT_LABELS,
  cleanItemTitle,
  suggestMechanicalWeight,
  inferMechanicalWeight,
  getSuggestedSlotsForCategory,
  getSelectableSlotsList,
  getItemRarity,
  normalizeCurrency,
  getItemCustomValues,
  sanitizeCustomValues,
  ARSENAL_V2_MATERIALS_EXTRAS,
  ArsenalMaterialExtra,
} from '../../utils/inventoryCatalog';
import { ItemCustomValuesEditor } from './ItemCustomValuesEditor';
import { DamageTypeSwitch, WeaponCombatEditor } from './WeaponCombatEditor';
import {MATERIAL_GROUP_ORDER,isMaterialExtraActive,toggleMaterialExtraText,hasAccessoryUtilProp,toggleAccessoryUtilProp} from '../../utils/inventoryFormExtras';
import type {InventoryFormState} from '../../hooks/useInventoryFormState';
type Props={forms:Pick<InventoryFormState,"setShowPaQuickTable"|"materialSearchQuery"|"setMaterialSearchQuery"|"materialCategoryFilter"|"setMaterialCategoryFilter"|"setEditingItem"|"editActiveTab"|"showAllEditSlots"|"setShowAllEditSlots"|"setDiceGrowthTarget">;editingItem:AnyItem;savedStorageLocations:string[];openItemImageModal:(target:'create'|'edit',currentUrl?:string)=>void;};
export function EditItemFormBody({forms,editingItem,savedStorageLocations,openItemImageModal}:Props){
 const {setShowPaQuickTable,materialSearchQuery,setMaterialSearchQuery,materialCategoryFilter,setMaterialCategoryFilter,setEditingItem,editActiveTab,showAllEditSlots,setShowAllEditSlots,setDiceGrowthTarget}=forms;
 return <>
                {/* ========================================================= */}
                {/* ABA BASE (NOME, CATEGORIA, IMAGEM, DESTINO & SLOTS)       */}
                {/* ========================================================= */}
                {editActiveTab === 'base' && (
                <div
                  id="edit-stage-1"
                  className="shrink-0 flex flex-col gap-3.5"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-200">
                      Base do Item
                    </span>
                    <span className="text-[10px] text-white/40 font-mono">
                      Categoria, Nome & Destino
                    </span>
                  </div>

                  {/* Nome + Categoria */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2 flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-white/65">Nome do Item *</label>
                      <input
                        type="text"
                        required
                        value={editingItem.name}
                        onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                        className="bg-black/50 border border-white/10 rounded-xl p-2.5 text-slate-200 focus:outline-none focus:border-amber-500/50"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-white/65">Categoria</label>
                      <select
                        value={editingItem.category}
                        onChange={(e) => setEditingItem(convertEditingItemCategory(editingItem, e.target.value as AnyItem['category']))}
                        className="bg-black/50 border border-white/10 rounded-xl p-2.5 text-slate-200 focus:outline-none cursor-pointer"
                      >
                        <option value="weapon">Arma</option>
                        <option value="armor">Armadura / Escudo</option>
                        <option value="projectile">Projétil</option>
                        <option value="accessory">Acessório</option>
                        <option value="general">Geral / Misc</option>
                      </select>
                    </div>
                  </div>

                  {/* Imagem Opcional */}
                  <div className="flex items-center justify-between gap-3 bg-black/35 border border-white/10 rounded-xl p-2.5">
                    <div className="flex items-center gap-3 min-w-0">
                      {editingItem.imageUrl && sanitizeAvatarUrl(editingItem.imageUrl) ? (
                        <div className="h-10 w-auto max-w-[96px] rounded-lg overflow-hidden border border-amber-500/40 bg-black/60 shrink-0 inline-block">
                          {isWebmMedia(editingItem.imageUrl) ? (
                            <video
                              src={sanitizeAvatarUrl(editingItem.imageUrl)!}
                              autoPlay
                              loop
                              muted
                              playsInline
                              className="block h-full w-auto max-w-full"
                            />
                          ) : (
                            <img
                              src={sanitizeAvatarUrl(editingItem.imageUrl)!}
                              alt={cleanItemTitle(editingItem.name)}
                              referrerPolicy="no-referrer"
                              className="block h-full w-auto max-w-full"
                            />
                          )}
                        </div>
                      ) : (
                        <div className="w-10 h-10 rounded-lg border border-white/10 bg-white/[0.03] flex items-center justify-center text-white/40 shrink-0">
                          <ImageIcon size={16} />
                        </div>
                      )}
                      <div className="flex flex-col min-w-0">
                        <span className="text-[11px] font-bold text-white/80">Imagem do Item (Opcional)</span>
                        <span className="text-[10px] text-white/45 truncate">
                          {editingItem.imageUrl ? 'Imagem ativa — clique para trocar ou remover.' : 'Nenhuma imagem definida. Adicione por link ou upload.'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {editingItem.imageUrl && (
                        <button
                          type="button"
                          onClick={() => setEditingItem({ ...editingItem, imageUrl: undefined })}
                          className="px-2.5 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-rose-300 text-[10px] font-bold transition-colors cursor-pointer"
                          title="Remover imagem"
                        >
                          Remover
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openItemImageModal('edit', editingItem.imageUrl)}
                        className="px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-[10px] font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <ImageIcon size={12} />
                        <span>{editingItem.imageUrl ? 'Alterar' : 'Configurar Imagem'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Destino (Mochila / Equipado / Armazenado - estritamente excludentes) & Slots por Categoria */}
                  <div className="flex flex-col gap-2.5 bg-black/35 border border-white/10 rounded-xl p-3">
                    <label className="text-[10px] font-bold text-white/70 uppercase tracking-wider">
                      Localização / Destino do Item
                    </label>

                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingItem({
                          ...editingItem,
                          stored: false,
                          equipped: false,
                          storageLocation: undefined,
                        })}
                        className={`py-2 px-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          !editingItem.stored && !editingItem.equipped
                            ? 'bg-sky-500/20 border-sky-400 text-sky-200 shadow-sm'
                            : 'bg-white/[0.03] border-white/10 text-white/60 hover:text-white'
                        }`}
                      >
                        <Backpack size={13} />
                        <span>Mochila</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setEditingItem({
                          ...editingItem,
                          stored: false,
                          equipped: true,
                          storageLocation: undefined,
                        })}
                        className={`py-2 px-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          !editingItem.stored && editingItem.equipped
                            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 shadow-sm'
                            : 'bg-white/[0.03] border-white/10 text-white/60 hover:text-white'
                        }`}
                      >
                        <Check size={13} />
                        <span>Equipado</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setEditingItem({
                          ...editingItem,
                          stored: true,
                          equipped: false,
                          storageLocation: editingItem.storageLocation || 'Carroça',
                        })}
                        className={`py-2 px-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          editingItem.stored
                            ? 'bg-amber-500/20 border-amber-400 text-amber-200 shadow-sm'
                            : 'bg-white/[0.03] border-white/10 text-white/60 hover:text-white'
                        }`}
                      >
                        <Archive size={13} />
                        <span>Armazém</span>
                      </button>
                    </div>

                    {editingItem.stored ? (
                      <div className="flex flex-col gap-2 pt-2 border-t border-white/10">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1">
                          <MapPin size={11} />
                          <span>Onde está armazenado? (Isento da carga pessoal)</span>
                        </label>
                        <input
                          type="text"
                          value={editingItem.storageLocation || ''}
                          onChange={(e) => setEditingItem({ ...editingItem, storageLocation: e.target.value })}
                          placeholder="Ex: Carroça, Estalagem, Cofre..."
                          className="bg-black/60 border border-amber-500/30 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                        />
                        <div className="flex flex-wrap gap-1.5">
                          {savedStorageLocations.map(loc => (
                            <button
                              key={loc}
                              type="button"
                              onClick={() => setEditingItem({ ...editingItem, storageLocation: loc })}
                              className={`px-2 py-0.5 rounded-lg text-[10px] border transition-colors cursor-pointer ${
                                (editingItem.storageLocation || '').toLowerCase() === loc.toLowerCase()
                                  ? 'bg-amber-500/25 border-amber-400 text-amber-200 font-bold'
                                  : 'bg-white/5 border-white/10 text-white/60 hover:text-white'
                              }`}
                            >
                              {loc}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-1.5 pt-2 border-t border-white/10">
                        <div className="flex items-center justify-between gap-2">
                          <label className="text-[10px] font-bold text-white/55 uppercase">
                            Local de Uso
                          </label>
                          <button
                            type="button"
                            onClick={() => setShowAllEditSlots(v => !v)}
                            className="px-2.5 py-1 rounded-lg bg-amber-500/12 hover:bg-amber-500/25 border border-amber-500/35 text-[10px] font-bold text-amber-300 transition-colors cursor-pointer"
                          >
                            {showAllEditSlots ? 'Padrão' : 'Todos'}
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {(() => {
                            const activeSlots = getItemSlots(editingItem);
                            const allowedSlots = getSuggestedSlotsForCategory(editingItem.category);
                            const visibleSlots = getSelectableSlotsList(allowedSlots, activeSlots, showAllEditSlots);

                            return visibleSlots.map(s => {
                              const isEtc = s.id === 'etc_1';
                              const isActive = isEtc
                                ? activeSlots.some(id => id.startsWith('etc_'))
                                : activeSlots.includes(s.id);
                              return (
                                <button
                                  key={s.id}
                                  type="button"
                                  onClick={() => {
                                    const nextSlots = isActive
                                      ? (() => {
                                          const filtered = isEtc
                                            ? activeSlots.filter(id => !id.startsWith('etc_'))
                                            : activeSlots.filter(id => id !== s.id);
                                          return filtered.length > 0 ? filtered : activeSlots;
                                        })()
                                      : [...activeSlots, s.id];
                                    setEditingItem({
                                      ...editingItem,
                                      slot: nextSlots[0],
                                      slots: nextSlots
                                    });
                                  }}
                                  className={`px-2 py-1 rounded-lg border text-[10px] font-semibold transition-all cursor-pointer ${
                                    isActive
                                      ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                                      : 'bg-black/40 border-white/10 text-white/55 hover:text-white hover:border-white/25'
                                  }`}
                                >
                                  {s.label}
                                </button>
                              );
                            });
                          })()}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                )}

                {/* ========================================================= */}
                {/* ABA STATS & VALORES (ATRIBUTOS DA CATEGORIA + PESO)       */}
                {/* ========================================================= */}
                {editActiveTab === 'stats' && (
                <div
                  id="edit-stage-2"
                  className="shrink-0 flex flex-col gap-3.5"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-200">
                      Stats & Valores
                    </span>
                    <span className="text-[10px] text-white/40 font-mono">
                      Atributos mecânicos, Peso & Porte
                    </span>
                  </div>

                  {editingItem.category === 'weapon' && (
                    <WeaponCombatEditor
                      swingDmg={editingItem.swing.damage}
                      swingType={editingItem.swing.type}
                      swingAP={editingItem.swing.ap}
                      swingPre={editingItem.swing.precision}
                      onChangeSwingDmg={(damage) =>
                        setEditingItem({ ...editingItem, swing: { ...editingItem.swing, damage } })
                      }
                      onChangeSwingType={(type) =>
                        setEditingItem({ ...editingItem, swing: { ...editingItem.swing, type } })
                      }
                      onChangeSwingAP={(ap) =>
                        setEditingItem({ ...editingItem, swing: { ...editingItem.swing, ap } })
                      }
                      onChangeSwingPre={(precision) =>
                        setEditingItem({ ...editingItem, swing: { ...editingItem.swing, precision } })
                      }
                      thrustDmg={editingItem.thrust.damage}
                      thrustType={editingItem.thrust.type}
                      thrustAP={editingItem.thrust.ap}
                      thrustPre={editingItem.thrust.precision}
                      onChangeThrustDmg={(damage) =>
                        setEditingItem({ ...editingItem, thrust: { ...editingItem.thrust, damage } })
                      }
                      onChangeThrustType={(type) =>
                        setEditingItem({ ...editingItem, thrust: { ...editingItem.thrust, type } })
                      }
                      onChangeThrustAP={(ap) =>
                        setEditingItem({ ...editingItem, thrust: { ...editingItem.thrust, ap } })
                      }
                      onChangeThrustPre={(precision) =>
                        setEditingItem({ ...editingItem, thrust: { ...editingItem.thrust, precision } })
                      }
                      reach={editingItem.reach ?? ''}
                      onChangeReach={(reach) => setEditingItem({ ...editingItem, reach })}
                      resistance={editingItem.resistance ?? 10}
                      onChangeResistance={(resistance) =>
                        setEditingItem({ ...editingItem, resistance })
                      }
                      durabilityMax={editingItem.durabilityMax ?? 10}
                      onChangeDurabilityMax={(max) =>
                        setEditingItem({
                          ...editingItem,
                          durabilityMax: max,
                          durabilityCurrent: Math.min(editingItem.durabilityCurrent ?? max, max),
                        })
                      }
                      durabilityCurrent={editingItem.durabilityCurrent ?? (editingItem.durabilityMax ?? 10)}
                      onChangeDurabilityCurrent={(durabilityCurrent) =>
                        setEditingItem({ ...editingItem, durabilityCurrent })
                      }
                      onOpenDiceGrowth={(field) => setDiceGrowthTarget({ mode: 'edit', field })}
                    />
                  )}

                  {editingItem.category === 'armor' && (
                    <div className="flex flex-col gap-2.5 p-3 rounded-xl bg-cyan-500/[0.04] border border-cyan-500/20">
                      <span className="font-bold text-cyan-300 text-[11px] uppercase tracking-wider">Proteção da Armadura</span>
                      <div className="grid grid-cols-3 gap-2">
                        <div className="flex flex-col items-center gap-1">
                          <input
                            type="text"
                            value={editingItem.slashing ?? ''}
                            onChange={(e) => setEditingItem({ ...editingItem, slashing: e.target.value })}
                            className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-cyan-300 font-mono text-xs focus:outline-none"
                          />
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Corte (/N)</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                          <input
                            type="text"
                            value={editingItem.bludgeoning ?? ''}
                            onChange={(e) => setEditingItem({ ...editingItem, bludgeoning: e.target.value })}
                            className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-cyan-300 font-mono text-xs focus:outline-none"
                          />
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Esmag. (/N)</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                          <input
                            type="text"
                            value={editingItem.piercing ?? ''}
                            onChange={(e) => setEditingItem({ ...editingItem, piercing: e.target.value })}
                            className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-cyan-300 font-mono text-xs focus:outline-none"
                          />
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Perf. (/N)</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1.5 border-t border-white/10">
                        <div className="flex flex-col items-center gap-1">
                          <input
                            type="text"
                            value={editingItem.coverage ?? ''}
                            onChange={(e) => setEditingItem({ ...editingItem, coverage: e.target.value })}
                            className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-amber-300 font-mono text-xs focus:outline-none"
                          />
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Cobertura</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                          <input
                            type="text"
                            value={editingItem.resistance ?? ''}
                            onChange={(e) => setEditingItem({ ...editingItem, resistance: e.target.value })}
                            className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-emerald-300 font-mono text-xs focus:outline-none"
                          />
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Resistência</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                          <NumericInput
                            min={0}
                            max={editingItem.durabilityMax}
                            value={editingItem.durabilityCurrent}
                            onChange={(val) => setEditingItem({ ...editingItem, durabilityCurrent: val })}
                            className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-cyan-300 font-mono text-xs focus:outline-none"
                          />
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Durab. Atual</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                          <NumericInput
                            min={0}
                            value={editingItem.durabilityMax}
                            onChange={(max) => {
                              setEditingItem({
                                ...editingItem,
                                durabilityMax: max,
                                durabilityCurrent: Math.min(editingItem.durabilityCurrent, max)
                              });
                            }}
                            className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-slate-200 font-mono text-xs focus:outline-none"
                          />
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Durab. Máx.</span>
                        </div>
                      </div>

                      <div className="pt-1.5 border-t border-white/5 flex flex-col gap-1">
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="text-white/55 uppercase font-semibold">Ajuste Rápido de Durabilidade</span>
                          <span className="font-mono font-bold text-cyan-300">
                            {editingItem.durabilityCurrent} / {editingItem.durabilityMax}
                          </span>
                        </div>
                        <CosmicSlider
                          theme="durability"
                          min={0}
                          max={Math.max(1, editingItem.durabilityMax)}
                          value={editingItem.durabilityCurrent}
                          onChange={(val) => setEditingItem({ ...editingItem, durabilityCurrent: val })}
                          ariaLabel="Durabilidade da Armadura"
                        />
                      </div>
                    </div>
                  )}

                  {editingItem.category === 'projectile' && (
                    <div className="flex flex-col gap-2.5 p-3 rounded-xl bg-emerald-500/[0.04] border border-emerald-500/20">
                      <span className="font-bold text-emerald-300 text-[11px] uppercase tracking-wider">Atributos de Munição / Projétil</span>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <div className="flex flex-col items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setDiceGrowthTarget({ mode: 'edit', field: 'proj' })}
                            className="w-full min-h-[34px] bg-transparent hover:bg-white/10 border border-transparent rounded-lg p-1.5 text-center text-amber-300 hover:text-amber-200 font-mono font-bold text-xs cursor-pointer transition-colors"
                            title="Abrir Crescimento de Dado"
                          >
                            {editingItem.damage}
                          </button>
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Dano</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                          <NumericInput
                            min={0}
                            value={editingItem.ap}
                            onChange={(val) => setEditingItem({ ...editingItem, ap: val })}
                            className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-cyan-300 font-mono text-xs focus:outline-none"
                          />
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">AP</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                          <NumericInput
                            allowNegative
                            value={editingItem.precision}
                            onChange={(val) => setEditingItem({ ...editingItem, precision: val })}
                            className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-emerald-300 font-mono text-xs focus:outline-none"
                          />
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Precisão</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                          <NumericInput
                            min={1}
                            value={editingItem.quantity}
                            onChange={(val) => setEditingItem({ ...editingItem, quantity: Math.max(1, val) })}
                            className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-sky-300 font-mono text-xs focus:outline-none"
                          />
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Qtd.</span>
                        </div>
                      </div>
                      <DamageTypeSwitch
                        value={editingItem.type}
                        onChange={(nextType) => setEditingItem({ ...editingItem, type: nextType })}
                        showLabel
                        ariaLabel="Tipo de dano do projétil"
                      />
                    </div>
                  )}

                  {editingItem.category === 'general' && (
                    <div className="flex flex-col gap-2.5 p-3 rounded-xl bg-sky-500/[0.04] border border-sky-500/20">
                      <span className="font-bold text-sky-300 text-[11px] uppercase tracking-wider">Propriedades de Item Geral / Miscelânea</span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-white/60">Classificação (Misc / Suprimentos)</label>
                          <select
                            value={editingItem.itemType || 'misc'}
                            onChange={(e) => setEditingItem({ ...editingItem, itemType: e.target.value as GeneralItem['itemType'] })}
                            className="bg-black/60 border border-white/10 rounded-xl p-2 text-slate-200 focus:outline-none cursor-pointer"
                          >
                            <option value="misc">Miscelânea</option>
                            <option value="tool">Ferramenta / Kit</option>
                            <option value="supply">Suprimento</option>
                            <option value="consumable">Consumível / Poção</option>
                            <option value="valuable">Valioso / Tesouro</option>
                          </select>
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-white/60">Quantidade</label>
                          <NumericInput
                            min={1}
                            value={editingItem.quantity}
                            onChange={(val) => setEditingItem({ ...editingItem, quantity: Math.max(1, val) })}
                            className="bg-black/60 border border-white/10 rounded-xl p-2 text-slate-200 font-mono focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {editingItem.category === 'accessory' && (
                    <div className="flex flex-col gap-2.5 p-3 rounded-xl bg-sky-500/[0.04] border border-sky-500/20">
                      <span className="font-bold text-violet-300 text-[11px] uppercase tracking-wider">Dados do Acessório</span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] text-white/60">Subtítulo / Tipo</label>
                          <input
                            type="text"
                            value={editingItem.typeAndDesc ?? ''}
                            onChange={(e) => setEditingItem({ ...editingItem, typeAndDesc: e.target.value })}
                            placeholder="Ex: Anel, Amuleto, Relíquia..."
                            className="bg-black/60 border border-white/10 rounded-xl p-2 text-white text-xs focus:outline-none"
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] text-white/60">Efeito Estrutural / Utilidade</label>
                          <input
                            type="text"
                            value={editingItem.effect ?? ''}
                            onChange={(e) => setEditingItem({ ...editingItem, effect: e.target.value })}
                            placeholder="Ex: +1 Precisão condicional..."
                            className="bg-black/60 border border-white/10 rounded-xl p-2 text-white text-xs focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Valores Customizados */}
                  <ItemCustomValuesEditor
                    values={getItemCustomValues(editingItem)}
                    onChange={(nextValues) => setEditingItem({ ...editingItem, customValues: nextValues })}
                  />

                  {/* Peso & Porte ao final da Etapa 2 */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2.5 border-t border-white/10">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2">
                        <label className="text-[11px] font-bold text-white/65">Peso (gramas)</label>
                        <div className="flex gap-1">
                          {[250, 500, 1500, 3000].map(w => (
                            <button
                              key={w}
                              type="button"
                              onClick={() => setEditingItem({
                                ...editingItem,
                                weight: w,
                                mechanicalWeight: suggestMechanicalWeight(w, editingItem.category)
                              })}
                              className="text-[9px] font-mono text-white/45 hover:text-amber-300 bg-white/5 px-1.5 py-0.5 rounded cursor-pointer"
                            >
                              {w >= 1000 ? `${w / 1000}kg` : `${w}g`}
                            </button>
                          ))}
                        </div>
                      </div>
                      <NumericInput
                        min={0}
                        value={editingItem.weight || 0}
                        onChange={(val) => setEditingItem({
                          ...editingItem,
                          weight: val,
                          mechanicalWeight: suggestMechanicalWeight(val, editingItem.category)
                        })}
                        className="bg-black/50 border border-white/10 rounded-xl p-2 text-slate-200 font-mono focus:outline-none"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2">
                        <label className="text-[11px] font-bold text-white/65">Porte (Carga)</label>
                        <span className="text-[9px] text-white/45 font-mono">
                          Sugerido: {MECHANICAL_WEIGHT_LABELS[suggestMechanicalWeight(editingItem.weight || 0, editingItem.category)]}
                        </span>
                      </div>
                      <select
                        value={inferMechanicalWeight(editingItem)}
                        onChange={(e) => setEditingItem({ ...editingItem, mechanicalWeight: e.target.value as MechanicalWeight })}
                        className="bg-black/50 border border-white/10 rounded-xl p-2 text-slate-200 focus:outline-none cursor-pointer"
                      >
                        <option value="leve">Leve</option>
                        <option value="medio">Médio</option>
                        <option value="pesado">Pesado</option>
                      </select>
                    </div>
                  </div>
                </div>
                )}

                {/* ========================================================= */}
                {/* ABA QUALIDADE (ESTRELAS 1★ a 9★)                          */}
                {/* ========================================================= */}
                {editActiveTab === 'quality' && (() => {
                  const editingRarity = getItemRarity(editingItem);
                  const budgetInfo = getItemCraftingBudget(editingRarity.stars);
                  return (
                    <div
                      id="edit-stage-3"
                      className="shrink-0 flex flex-col gap-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/20 pb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                            Qualidade (Estrelas)
                          </span>
                          <span
                            className="text-[10px] font-bold uppercase tracking-wider"
                            style={{ color: editingRarity.color }}
                          >
                            {editingRarity.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-bold text-amber-200/80">
                            Orçamento Base: {budgetInfo.pa > 0 ? `+${budgetInfo.pa}` : budgetInfo.pa} PA
                          </span>
                          <button
                            type="button"
                            onClick={() => setShowPaQuickTable(true)}
                            className="px-2 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer transition-colors"
                            title="Consultar Tabela de PA da Forja"
                          >
                            <Hammer size={11} />
                            <span>Tabela PA</span>
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 sm:grid-cols-9 gap-1.5">
                        {ITEM_RARITY_LIST.map((r) => {
                          const isSelected = editingRarity.stars === r.stars;
                          return (
                            <button
                              key={r.stars}
                              type="button"
                              onClick={() => {
                                const nextItem: any = {
                                  ...editingItem,
                                  stars: r.stars,
                                  rarity: r.name
                                };
                                if ('rarityStars' in nextItem) {
                                  nextItem.rarityStars = r.stars;
                                }
                                setEditingItem(nextItem);
                              }}
                              className={`py-1.5 px-1 rounded-xl border flex flex-col items-center justify-center transition-all cursor-pointer ${
                                isSelected
                                  ? `${r.bgGlow} ${r.border} ${r.text} shadow-sm ring-1 ring-amber-400/60`
                                  : 'bg-white/[0.02] border-white/10 text-white/50 hover:text-white hover:bg-white/5'
                              }`}
                              title={`${r.starSymbol} ${r.name} — ${r.description}`}
                            >
                              <span className="font-mono font-bold text-xs leading-tight">{r.starSymbol}</span>
                              <span className="text-[9px] truncate max-w-full opacity-75 leading-tight mt-0.5">
                                {r.name.split('/')[0].trim()}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <p className="text-[10px] text-white/50 italic leading-snug">
                        {editingRarity.description}
                      </p>
                    </div>
                  );
                })()}

                {/* ========================================================= */}
                {/* ABA MAGIA & DESCRIÇÃO                                     */}
                {/* ========================================================= */}
                {editActiveTab === 'notes' && (
                <div
                  id="edit-stage-4"
                  className="shrink-0 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-violet-200">
                      Extras & Encantamentos
                    </span>
                    <span className="text-[10px] text-white/40 font-mono">
                      Materiais V2, Magia & Notas
                    </span>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-bold text-white/60">
                      {editingItem.category === 'accessory'
                        ? 'Efeito Estrutural / Extras (Opcional)'
                        : 'Propriedades Mecânicas / Extras (Opcional)'}
                    </label>
                    <input
                      type="text"
                      value={
                        editingItem.category === 'accessory'
                          ? editingItem.effect ?? ''
                          : (editingItem as any).extras ?? ''
                      }
                      onChange={(e) => {
                        if (editingItem.category === 'accessory') {
                          setEditingItem({ ...editingItem, effect: e.target.value });
                        } else {
                          setEditingItem({ ...editingItem, extras: e.target.value } as any);
                        }
                      }}
                      placeholder="Ex: Bloqueio 2 AP, +1 Precisão condicional..."
                      className="bg-black/50 border border-white/10 rounded-xl p-2.5 text-slate-200 focus:outline-none"
                    />
                  </div>

                  {/* Seleção de tags liga/desliga agrupadas e ordenadas por PA */}
                  <div className="flex flex-col gap-2.5 bg-black/40 border border-white/10 rounded-xl p-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                        Materiais & Encantamentos
                      </span>
                      <div className="flex flex-wrap items-center gap-1">
                        {(['all', 'Material', 'Aprimoramento', 'Encantamento'] as const).map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setMaterialCategoryFilter(cat)}
                            className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold cursor-pointer border transition-colors ${
                              materialCategoryFilter === cat
                                ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                                : 'bg-white/[0.03] border-white/10 text-white/55 hover:text-white'
                            }`}
                          >
                            {cat === 'all' ? 'Todos' : cat}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="relative">
                      <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-white/40" />
                      <input
                        type="text"
                        value={materialSearchQuery}
                        onChange={(e) => setMaterialSearchQuery(e.target.value)}
                        placeholder="Filtrar material ou encantamento (ex: Mitral, Flamejante)..."
                        className="w-full min-h-[32px] bg-black/60 border border-white/15 rounded-lg pl-7 pr-2 py-1 text-[11px] text-slate-200 placeholder:text-white/35 focus:outline-none focus:border-amber-400/50"
                      />
                    </div>
                    <div className="max-h-48 overflow-y-auto custom-scrollbar pr-1 flex flex-col gap-2.5">
                      {MATERIAL_GROUP_ORDER.filter(
                        (group) => materialCategoryFilter === 'all' || materialCategoryFilter === group
                      ).map((group) => {
                        const q = materialSearchQuery.trim().toLowerCase();
                        const items = ARSENAL_V2_MATERIALS_EXTRAS.filter((m) => {
                          if (m.category !== group) return false;
                          if (!q) return true;
                          return (
                            m.name.toLowerCase().includes(q) ||
                            m.bruxoRule.toLowerCase().includes(q) ||
                            m.originEffect.toLowerCase().includes(q)
                          );
                        }).sort(
                          (a, b) =>
                            (a.paCost ?? 999) - (b.paCost ?? 999) ||
                            a.name.localeCompare(b.name, 'pt-BR')
                        );
                        if (items.length === 0) return null;

                        const activeStyle =
                          group === 'Encantamento'
                            ? 'bg-violet-500/25 border-violet-400 text-violet-100 shadow-[0_0_10px_rgba(167,139,250,0.22)]'
                            : group === 'Material'
                            ? 'bg-cyan-500/25 border-cyan-400 text-cyan-100 shadow-[0_0_10px_rgba(34,211,238,0.22)]'
                            : 'bg-amber-500/25 border-amber-400 text-amber-100 shadow-[0_0_10px_rgba(245,158,11,0.22)]';
                        const groupTitleColor =
                          group === 'Encantamento'
                            ? 'text-violet-300/85'
                            : group === 'Material'
                            ? 'text-cyan-300/85'
                            : 'text-amber-300/85';

                        return (
                          <div key={`edit_grp_${group}`} className="flex flex-col gap-1.5">
                            <span className={`text-[9px] font-black uppercase tracking-widest ${groupTitleColor}`}>
                              {group}
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {items.map((m) => {
                                const curExtras =
                                  editingItem.category === 'accessory'
                                    ? editingItem.effect ?? ''
                                    : (editingItem as any).extras ?? '';
                                const curMagic = editingItem.magicalEffect ?? '';
                                const isActive = isMaterialExtraActive(m, curExtras, curMagic);
                                return (
                                  <button
                                    key={m.id}
                                    type="button"
                                    aria-pressed={isActive}
                                    onClick={() => {
                                      if (m.category === 'Encantamento') {
                                        setEditingItem({
                                          ...editingItem,
                                          magicalEffect: toggleMaterialExtraText(m, editingItem.magicalEffect ?? ''),
                                        });
                                      } else if (editingItem.category === 'accessory') {
                                        setEditingItem({
                                          ...editingItem,
                                          effect: toggleMaterialExtraText(m, editingItem.effect ?? ''),
                                        });
                                      } else {
                                        setEditingItem({
                                          ...editingItem,
                                          extras: toggleMaterialExtraText(m, (editingItem as any).extras ?? ''),
                                        } as any);
                                      }
                                    }}
                                    title={`${m.category} (${m.paCost} PA) · ${m.originEffect} — ${m.bruxoRule}`}
                                    className={`px-2.5 py-1 rounded-lg border text-[10px] font-semibold cursor-pointer transition-all flex items-center gap-1.5 ${
                                      isActive
                                        ? activeStyle
                                        : 'bg-black/45 hover:bg-white/[0.06] border-white/10 text-white/60 hover:text-white'
                                    }`}
                                  >
                                    <span>{m.name}</span>
                                    <span className="text-[9px] font-mono opacity-60">{m.paCost}PA</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5 bg-violet-500/[0.06] border border-violet-500/25 rounded-xl p-3">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-violet-300 flex items-center gap-1.5">
                      <Sparkles size={13} className="text-violet-400" />
                      <span>Efeito Mágico / Encantamento</span>
                    </label>
                    <AutoGrowTextarea
                      minRows={2}
                      value={editingItem.magicalEffect ?? ''}
                      onChange={(e) => setEditingItem({ ...editingItem, magicalEffect: e.target.value })}
                      placeholder="Ex: Runas elementais, cargas arcanas, encantamentos..."
                      className="bg-black/60 border border-violet-500/25 rounded-xl p-2.5 text-slate-100 placeholder:text-white/30 focus:outline-none focus:border-violet-400"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-bold text-white/60">Descrição / Notas</label>
                    <AutoGrowTextarea
                      minRows={2}
                      value={editingItem.description ?? ''}
                      onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                      placeholder="História, aparência ou anotações livres..."
                      className="bg-black/50 border border-white/10 rounded-xl p-2.5 text-slate-200 focus:outline-none"
                    />
                  </div>
                </div>
                )}
 </>;
}
