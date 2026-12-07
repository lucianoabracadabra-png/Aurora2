import React from 'react';
import {calculateItemCreationPA} from '../../utils/itemCreationPA';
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
import {
  ACCESSORY_UTIL_PROPERTIES,
  ArmorStatsDraft,
  DICE_STEPS,
  WeaponStatsDraft,
  computeArmorBuildPA,
  computeWeaponBuildPA,
  parseDamageFormula,
  randomizeAccessoryEffects,
  randomizeArmorBuild,
  randomizeWeaponBuild,
  stepFormulaDie,
  stepFormulaFlat,
  stepReachString,
} from '../../utils/itemPaBuilder';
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
type Props={forms:Pick<InventoryFormState,"setShowPaQuickTable"|"createActiveTab"|"setShowCategoryPicker"|"setShowItemsCatalog"|"presetSearchQuery"|"setPresetSearchQuery"|"materialSearchQuery"|"setMaterialSearchQuery"|"materialCategoryFilter"|"setMaterialCategoryFilter"|"newCategory"|"newGeneralItemType"|"setNewGeneralItemType"|"newItemName"|"setNewItemName"|"setNewItemSlot"|"newItemSlots"|"setNewItemSlots"|"showAllCreateSlots"|"setShowAllCreateSlots"|"newItemWeight"|"setNewItemWeight"|"newItemMechanicalWeight"|"setNewItemMechanicalWeight"|"newItemDestination"|"setNewItemDestination"|"newItemStorageLocation"|"setNewItemStorageLocation"|"newItemQuantity"|"setNewItemQuantity"|"newItemExtras"|"setNewItemExtras"|"newItemMagicalEffect"|"setNewItemMagicalEffect"|"newItemDesc"|"setNewItemDesc"|"newItemImageUrl"|"setNewItemImageUrl"|"newItemStars"|"setNewItemStars"|"newItemPaSpent"|"setNewItemPaSpent"|"ignoreMagicInPA"|"setIgnoreMagicInPA"|"allowDrawbacksInRandomizer"|"setAllowDrawbacksInRandomizer"|"magicPaReserve"|"setMagicPaReserve"|"accessoryManualPa"|"setAccessoryManualPa"|"newItemCustomValues"|"setNewItemCustomValues"|"weaponThrustDmg"|"setWeaponThrustDmg"|"weaponThrustType"|"setWeaponThrustType"|"weaponThrustAP"|"setWeaponThrustAP"|"weaponThrustPre"|"setWeaponThrustPre"|"weaponSwingDmg"|"setWeaponSwingDmg"|"weaponSwingType"|"setWeaponSwingType"|"weaponSwingAP"|"setWeaponSwingAP"|"weaponSwingPre"|"setWeaponSwingPre"|"weaponReach"|"setWeaponReach"|"weaponResistance"|"setWeaponResistance"|"weaponDurability"|"setWeaponDurability"|"armorSlashing"|"setArmorSlashing"|"armorBludgeoning"|"setArmorBludgeoning"|"armorPiercing"|"setArmorPiercing"|"armorCoverage"|"setArmorCoverage"|"armorResistance"|"setArmorResistance"|"armorDurability"|"setArmorDurability"|"projDmg"|"projType"|"setProjType"|"projAP"|"setProjAP"|"projPre"|"setProjPre"|"setDiceGrowthTarget"|"selectedEquipCategoryKey">;savedStorageLocations:string[];openItemImageModal:(target:'create'|'edit',currentUrl?:string)=>void;applyPresetTemplate:(preset:typeof EQUIPMENT_CATEGORIES[0]['presetTemplates'][0],explicitKind?:AnyItem['category'])=>void;paCalcState:ReturnType<typeof calculateItemCreationPA>;handleRandomizeProperties:()=>void;};
export function CreateItemFormBody({forms,savedStorageLocations,openItemImageModal,applyPresetTemplate,paCalcState,handleRandomizeProperties}:Props){
 const {setShowPaQuickTable,createActiveTab,setShowCategoryPicker,setShowItemsCatalog,presetSearchQuery,setPresetSearchQuery,materialSearchQuery,setMaterialSearchQuery,materialCategoryFilter,setMaterialCategoryFilter,newCategory,newGeneralItemType,setNewGeneralItemType,newItemName,setNewItemName,setNewItemSlot,newItemSlots,setNewItemSlots,showAllCreateSlots,setShowAllCreateSlots,newItemWeight,setNewItemWeight,newItemMechanicalWeight,setNewItemMechanicalWeight,newItemDestination,setNewItemDestination,newItemStorageLocation,setNewItemStorageLocation,newItemQuantity,setNewItemQuantity,newItemExtras,setNewItemExtras,newItemMagicalEffect,setNewItemMagicalEffect,newItemDesc,setNewItemDesc,newItemImageUrl,setNewItemImageUrl,newItemStars,setNewItemStars,newItemPaSpent,setNewItemPaSpent,ignoreMagicInPA,setIgnoreMagicInPA,allowDrawbacksInRandomizer,setAllowDrawbacksInRandomizer,magicPaReserve,setMagicPaReserve,accessoryManualPa,setAccessoryManualPa,newItemCustomValues,setNewItemCustomValues,weaponThrustDmg,setWeaponThrustDmg,weaponThrustType,setWeaponThrustType,weaponThrustAP,setWeaponThrustAP,weaponThrustPre,setWeaponThrustPre,weaponSwingDmg,setWeaponSwingDmg,weaponSwingType,setWeaponSwingType,weaponSwingAP,setWeaponSwingAP,weaponSwingPre,setWeaponSwingPre,weaponReach,setWeaponReach,weaponResistance,setWeaponResistance,weaponDurability,setWeaponDurability,armorSlashing,setArmorSlashing,armorBludgeoning,setArmorBludgeoning,armorPiercing,setArmorPiercing,armorCoverage,setArmorCoverage,armorResistance,setArmorResistance,armorDurability,setArmorDurability,projDmg,projType,setProjType,projAP,setProjAP,projPre,setProjPre,setDiceGrowthTarget,selectedEquipCategoryKey}=forms;
 return <>
                {/* ========================================================= */}
                {/* ABA BASE (CATEGORIA, MODELO, NOME, IMAGEM, DESTINO)        */}
                {/* ========================================================= */}
                {createActiveTab === 'base' && (
                <div
                  id="create-stage-1"
                  className="shrink-0 flex flex-col gap-3.5"
                >
                  {/* Catálogo de Itens antes da Categoria */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-white/50">
                      Banco Referencial
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowItemsCatalog(true)}
                      className="px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Table2 size={13} className="text-amber-300" />
                      <span>Catálogo de Itens</span>
                    </button>
                  </div>

                  {/* Categoria do Equipamento: Botão que abre pop-up centralizado */}
                  {(() => {
                    const activeCat =
                      EQUIPMENT_CATEGORIES.find((c) => c.key === selectedEquipCategoryKey) ||
                      EQUIPMENT_CATEGORIES[0];
                    const ActiveCatIcon = activeCat.icon;
                    return (
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2">
                          <label className="text-[11px] font-bold text-white/75 uppercase tracking-wider">
                            Categoria
                          </label>
                          <span className="text-[10px] text-white/40 font-mono">
                            Define slots e atributos base
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setShowCategoryPicker(true)}
                          className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border bg-black/45 hover:bg-white/[0.06] border-white/15 hover:border-amber-400/50 text-white flex items-center justify-between gap-2 transition-all cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <ActiveCatIcon size={15} className="text-amber-400 shrink-0" />
                            <span className="font-bold text-xs truncate">{activeCat.label}</span>
                            <span className="text-[10px] text-white/50 font-mono truncate">
                              · {activeCat.groupLabel}
                            </span>
                          </div>
                          <span className="flex items-center gap-1.5 text-[10px] font-bold text-amber-300 uppercase tracking-wider shrink-0">
                            <Grid size={13} />
                            <span>Trocar Categoria</span>
                          </span>
                        </button>
                      </div>
                    );
                  })()}

                  {/* Modelos Pré-Configurados (Com busca e grade rolável para catálogo V2 completo) */}
                  {(() => {
                    const currentCat = EQUIPMENT_CATEGORIES.find(c => c.key === selectedEquipCategoryKey);
                    if (!currentCat || currentCat.presetTemplates.length === 0) return null;
                    const q = presetSearchQuery.trim().toLowerCase();
                    const filteredPresets = q
                      ? currentCat.presetTemplates.filter((p) =>
                          cleanItemTitle(p.name).toLowerCase().includes(q)
                        )
                      : currentCat.presetTemplates;

                    return (
                      <div className="flex flex-col gap-2 bg-black/40 border border-white/10 rounded-xl p-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] uppercase font-bold text-white/55 tracking-wider">
                              Modelos Pré-Configurados
                            </span>
                          </div>
                          {currentCat.presetTemplates.length > 8 && (
                            <div className="relative w-full sm:w-48">
                              <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-white/40" />
                              <input
                                type="text"
                                value={presetSearchQuery}
                                onChange={(e) => setPresetSearchQuery(e.target.value)}
                                placeholder="Filtrar modelo..."
                                className="w-full min-h-[30px] bg-black/60 border border-white/15 rounded-lg pl-7 pr-2 py-1 text-[11px] text-slate-200 placeholder:text-white/35 focus:outline-none focus:border-amber-400/50"
                              />
                            </div>
                          )}
                        </div>
                        <div className="max-h-36 overflow-y-auto custom-scrollbar pr-1 flex flex-wrap gap-1.5">
                          {filteredPresets.map((p, idx) => (
                            <button
                              key={`${p.name}_${idx}`}
                              type="button"
                              onClick={() => applyPresetTemplate(p)}
                              className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                                cleanItemTitle(newItemName) === cleanItemTitle(p.name)
                                  ? 'bg-amber-500/25 border-amber-400 text-amber-100'
                                  : 'bg-amber-500/10 hover:bg-amber-500/25 border-amber-500/30 text-amber-300'
                              }`}
                            >
                              <span>{cleanItemTitle(p.name)}</span>
                              {(p.stars ?? 3) !== 3 && (
                                <span className="text-[9px] font-mono text-amber-400/75">{p.stars}★</span>
                              )}
                            </button>
                          ))}
                          {filteredPresets.length === 0 && (
                            <span className="text-[11px] text-white/40 italic py-1">
                              Nenhum modelo encontrado.
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Nome + Imagem Opcional */}
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
                    <div className="sm:col-span-3 flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-white/65">Nome do Item *</label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: Espada Longa, Aljava Élfica, Luvas de Couro..."
                        value={newItemName}
                        onChange={(e) => setNewItemName(e.target.value)}
                        className="bg-black/50 border border-white/10 rounded-xl p-2.5 text-slate-200 focus:outline-none focus:border-amber-500/50"
                      />
                    </div>

                    <div className="sm:col-span-2 flex items-center justify-between gap-2 bg-black/40 border border-white/10 rounded-xl px-2.5 py-1.5">
                      <div className="flex items-center gap-2 min-w-0">
                        {newItemImageUrl && sanitizeAvatarUrl(newItemImageUrl) ? (
                          <div className="h-8 w-auto max-w-[72px] rounded-lg overflow-hidden border border-amber-500/40 bg-black/60 shrink-0 inline-block">
                            {isWebmMedia(newItemImageUrl) ? (
                              <video
                                src={sanitizeAvatarUrl(newItemImageUrl)!}
                                autoPlay
                                loop
                                muted
                                playsInline
                                className="block h-full w-auto max-w-full"
                              />
                            ) : (
                              <img
                                src={sanitizeAvatarUrl(newItemImageUrl)!}
                                alt="Prévia do item"
                                referrerPolicy="no-referrer"
                                className="block h-full w-auto max-w-full"
                              />
                            )}
                          </div>
                        ) : (
                          <div className="w-8 h-8 rounded-lg border border-white/10 bg-white/[0.03] flex items-center justify-center text-white/40 shrink-0">
                            <ImageIcon size={15} />
                          </div>
                        )}
                        <span className="text-[10px] text-white/60 truncate">
                          {newItemImageUrl ? 'Imagem ativa' : 'Imagem (opcional)'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {newItemImageUrl && (
                          <button
                            type="button"
                            onClick={() => setNewItemImageUrl('')}
                            className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-rose-300 text-[10px] font-bold cursor-pointer"
                            title="Remover imagem"
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openItemImageModal('create', newItemImageUrl)}
                          className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-[10px] font-bold cursor-pointer"
                        >
                          {newItemImageUrl ? 'Alterar' : 'Imagem'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Destino ao Salvar & Local de Uso (Multi-Slot filtrado por categoria) */}
                  <div className="flex flex-col gap-2.5 bg-black/35 border border-white/10 rounded-xl p-3">
                    <label className="text-[10px] font-bold text-white/70 uppercase tracking-wider">
                      Destino ao Salvar
                    </label>

                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => setNewItemDestination('bag')}
                        className={`py-2 px-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          newItemDestination === 'bag'
                            ? 'bg-sky-500/20 border-sky-400 text-sky-200 shadow-sm'
                            : 'bg-white/[0.03] border-white/10 text-white/60 hover:text-white'
                        }`}
                      >
                        <Backpack size={13} />
                        <span>Mochila</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setNewItemDestination('equipped')}
                        className={`py-2 px-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          newItemDestination === 'equipped'
                            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 shadow-sm'
                            : 'bg-white/[0.03] border-white/10 text-white/60 hover:text-white'
                        }`}
                      >
                        <Check size={13} />
                        <span>Equipar</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setNewItemDestination('stored')}
                        className={`py-2 px-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          newItemDestination === 'stored'
                            ? 'bg-amber-500/20 border-amber-400 text-amber-200 shadow-sm'
                            : 'bg-white/[0.03] border-white/10 text-white/60 hover:text-white'
                        }`}
                      >
                        <Archive size={13} />
                        <span>Armazenar</span>
                      </button>
                    </div>

                    {newItemDestination === 'stored' ? (
                      <div className="flex flex-col gap-2 pt-2 border-t border-white/10">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1">
                          <MapPin size={11} />
                          <span>Onde guardar no Armazém? (Isento da carga pessoal)</span>
                        </label>
                        <input
                          type="text"
                          value={newItemStorageLocation}
                          onChange={(e) => setNewItemStorageLocation(e.target.value)}
                          placeholder="Ex: Carroça, Estalagem, Cofre..."
                          className="bg-black/60 border border-amber-500/30 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                        />
                        <div className="flex flex-wrap gap-1.5">
                          {savedStorageLocations.map(loc => (
                            <button
                              key={loc}
                              type="button"
                              onClick={() => setNewItemStorageLocation(loc)}
                              className={`px-2 py-0.5 rounded-lg text-[10px] border transition-colors cursor-pointer ${
                                newItemStorageLocation.toLowerCase() === loc.toLowerCase()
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
                            onClick={() => setShowAllCreateSlots(v => !v)}
                            className="px-2.5 py-1 rounded-lg bg-amber-500/12 hover:bg-amber-500/25 border border-amber-500/35 text-[10px] font-bold text-amber-300 transition-colors cursor-pointer"
                          >
                            {showAllCreateSlots ? 'Padrão' : 'Todos'}
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {(() => {
                            const currentCat = EQUIPMENT_CATEGORIES.find(c => c.key === selectedEquipCategoryKey);
                            const allowed = currentCat?.allowedSlots || getSuggestedSlotsForCategory(newCategory);
                            const visibleSlots = getSelectableSlotsList(allowed, newItemSlots, showAllCreateSlots);

                            return visibleSlots.map(s => {
                              const isEtc = s.id === 'etc_1';
                              const active = isEtc
                                ? newItemSlots.some(id => id.startsWith('etc_'))
                                : newItemSlots.includes(s.id);
                              return (
                                <button
                                  key={s.id}
                                  type="button"
                                  onClick={() => {
                                    const next = active
                                      ? (() => {
                                          const filtered = isEtc
                                            ? newItemSlots.filter(id => !id.startsWith('etc_'))
                                            : newItemSlots.filter(id => id !== s.id);
                                          return filtered.length > 0 ? filtered : newItemSlots;
                                        })()
                                      : [...newItemSlots, s.id];
                                    setNewItemSlots(next);
                                    setNewItemSlot(next[0]);
                                  }}
                                  className={`px-2 py-1 rounded-lg border text-[10px] font-semibold transition-all cursor-pointer ${
                                    active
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
                {/* ABA STATS & CARGA (ATRIBUTOS DA CATEGORIA + PESO)         */}
                {/* ========================================================= */}
                {createActiveTab === 'stats' && (
                <div className="shrink-0 flex flex-col gap-3.5">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-200">
                      Stats & Carga
                    </span>
                    <span className="text-[10px] text-white/40 font-mono">
                      Atributos mecânicos, Peso & Porte
                    </span>
                  </div>

                  {(() => {
                    const currentCat = EQUIPMENT_CATEGORIES.find(c => c.key === selectedEquipCategoryKey);
                    const kind = currentCat ? currentCat.kind : newCategory;

                    return (
                      <>
                        {kind === 'weapon' && (
                          <WeaponCombatEditor
                            swingDmg={weaponSwingDmg}
                            swingType={weaponSwingType}
                            swingAP={weaponSwingAP}
                            swingPre={weaponSwingPre}
                            onChangeSwingDmg={setWeaponSwingDmg}
                            onChangeSwingType={setWeaponSwingType}
                            onChangeSwingAP={setWeaponSwingAP}
                            onChangeSwingPre={setWeaponSwingPre}
                            thrustDmg={weaponThrustDmg}
                            thrustType={weaponThrustType}
                            thrustAP={weaponThrustAP}
                            thrustPre={weaponThrustPre}
                            onChangeThrustDmg={setWeaponThrustDmg}
                            onChangeThrustType={setWeaponThrustType}
                            onChangeThrustAP={setWeaponThrustAP}
                            onChangeThrustPre={setWeaponThrustPre}
                            reach={weaponReach}
                            onChangeReach={setWeaponReach}
                            resistance={weaponResistance}
                            onChangeResistance={setWeaponResistance}
                            durabilityMax={weaponDurability}
                            onChangeDurabilityMax={setWeaponDurability}
                            onOpenDiceGrowth={(field) => setDiceGrowthTarget({ mode: 'create', field })}
                          />
                        )}

                        {kind === 'armor' && (
                          <div className="flex flex-col gap-2.5 bg-cyan-500/[0.04] border border-cyan-500/20 rounded-xl p-3">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                              Defesas e Proteções (Divisor /N & Cobertura 0–5)
                            </span>
                            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                              <div className="flex flex-col items-center gap-1">
                                <NumericInput
                                  min={2}
                                  max={5}
                                  value={armorSlashing}
                                  onChange={(val) => setArmorSlashing(val)}
                                  className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-cyan-300 text-xs focus:outline-none"
                                />
                                <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">Corte (/N)</span>
                              </div>
                              <div className="flex flex-col items-center gap-1">
                                <NumericInput
                                  min={2}
                                  max={5}
                                  value={armorBludgeoning}
                                  onChange={(val) => setArmorBludgeoning(val)}
                                  className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-cyan-300 text-xs focus:outline-none"
                                />
                                <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">Esmag. (/N)</span>
                              </div>
                              <div className="flex flex-col items-center gap-1">
                                <NumericInput
                                  min={2}
                                  max={5}
                                  value={armorPiercing}
                                  onChange={(val) => setArmorPiercing(val)}
                                  className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-cyan-300 text-xs focus:outline-none"
                                />
                                <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">Perf. (/N)</span>
                              </div>
                              <div className="flex flex-col items-center gap-1">
                                <NumericInput
                                  min={0}
                                  max={5}
                                  value={armorCoverage}
                                  onChange={(val) => setArmorCoverage(val)}
                                  className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-amber-300 text-xs focus:outline-none"
                                />
                                <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">Cob. (0-5)</span>
                              </div>
                              <div className="flex flex-col items-center gap-1">
                                <NumericInput
                                  min={0}
                                  value={armorResistance}
                                  onChange={(val) => setArmorResistance(val)}
                                  className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-emerald-300 text-xs focus:outline-none"
                                />
                                <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">Res.</span>
                              </div>
                              <div className="flex flex-col items-center gap-1">
                                <NumericInput
                                  min={0}
                                  value={armorDurability}
                                  onChange={(val) => setArmorDurability(val)}
                                  className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-slate-300 text-xs focus:outline-none"
                                />
                                <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">Durab.</span>
                              </div>
                            </div>
                          </div>
                        )}

                        {kind === 'projectile' && (
                          <div className="flex flex-col gap-2.5 bg-emerald-500/[0.04] border border-emerald-500/20 rounded-xl p-3">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                              Atributos de Munição / Projétil
                            </span>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                              <div className="flex flex-col items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => setDiceGrowthTarget({ mode: 'create', field: 'proj' })}
                                  className="w-full min-h-[34px] bg-transparent hover:bg-white/10 border border-transparent rounded-lg p-1.5 text-center font-mono font-bold text-amber-300 hover:text-amber-200 text-xs cursor-pointer transition-colors"
                                  title="Abrir Crescimento de Dado"
                                >
                                  {projDmg}
                                </button>
                                <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">Dano</span>
                              </div>
                              <div className="flex flex-col items-center gap-1">
                                <NumericInput
                                  min={0}
                                  value={projAP}
                                  onChange={(val) => setProjAP(val)}
                                  className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-cyan-300 text-xs focus:outline-none"
                                />
                                <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">AP</span>
                              </div>
                              <div className="flex flex-col items-center gap-1">
                                <NumericInput
                                  allowNegative
                                  value={projPre}
                                  onChange={(val) => setProjPre(val)}
                                  className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-emerald-300 text-xs focus:outline-none"
                                />
                                <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">Precisão</span>
                              </div>
                              <div className="flex flex-col items-center gap-1">
                                <NumericInput
                                  min={1}
                                  value={newItemQuantity}
                                  onChange={(val) => setNewItemQuantity(Math.max(1, val))}
                                  className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono font-bold text-sky-300 text-xs focus:outline-none"
                                />
                                <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">Qtd.</span>
                              </div>
                            </div>
                            <DamageTypeSwitch value={projType} onChange={setProjType} showLabel ariaLabel="Tipo de dano do projétil" />
                          </div>
                        )}

                        {kind === 'general' && (
                          <div className="flex flex-col gap-2.5 bg-sky-500/[0.04] border border-sky-500/20 rounded-xl p-3">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
                              Propriedades de Item Geral / Miscelânea
                            </span>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div className="flex flex-col items-center gap-1">
                                <select
                                  value={newGeneralItemType || 'misc'}
                                  onChange={(e) => setNewGeneralItemType(e.target.value as GeneralItem['itemType'])}
                                  className="w-full bg-black/60 border border-white/10 rounded-xl p-2 text-slate-200 text-xs focus:outline-none cursor-pointer"
                                >
                                  <option value="misc">Miscelânea</option>
                                  <option value="tool">Ferramenta / Kit</option>
                                  <option value="supply">Suprimento</option>
                                  <option value="consumable">Consumível / Poção</option>
                                  <option value="valuable">Valioso / Tesouro</option>
                                </select>
                                <label className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Classificação</label>
                              </div>
                              <div className="flex flex-col items-center gap-1">
                                <NumericInput
                                  min={1}
                                  value={newItemQuantity}
                                  onChange={(val) => setNewItemQuantity(Math.max(1, val))}
                                  className="w-full bg-black/60 border border-white/10 rounded-xl p-2 text-center font-mono font-bold text-sky-300 text-xs focus:outline-none"
                                />
                                <label className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Quantidade</label>
                              </div>
                            </div>
                            <div className="flex flex-col gap-1">
                              <span className="text-[9px] text-white/50 uppercase font-semibold">Efeito / Utilidade Física</span>
                              <input
                                type="text"
                                value={newItemExtras}
                                onChange={(e) => setNewItemExtras(e.target.value)}
                                placeholder="Ex: Usos, cargas, regra utilitária..."
                                className="bg-black/60 border border-white/10 rounded-xl p-2 text-slate-200 focus:outline-none"
                              />
                            </div>
                          </div>
                        )}

                        {kind === 'accessory' && (
                          <div className="flex flex-col gap-1.5 bg-sky-500/[0.04] border border-sky-500/20 rounded-xl p-3">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
                              Propriedade Estrutural / Utilidade do Acessório
                            </span>
                            <input
                              type="text"
                              value={newItemExtras}
                              onChange={(e) => setNewItemExtras(e.target.value)}
                              placeholder="Ex: +1 Precisão condicional, foco ritual..."
                              className="bg-black/60 border border-white/10 rounded-xl p-2 text-slate-200 focus:outline-none"
                            />
                          </div>
                        )}

                        {/* Valores Customizados (Atributos extras livres para montarias, kits, itens especiais) */}
                        <ItemCustomValuesEditor
                          values={newItemCustomValues}
                          onChange={setNewItemCustomValues}
                        />

                        {/* Peso & Porte ao final da Etapa 2 (com sugestão automática por gramas/categoria) */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2.5 border-t border-white/10">
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center justify-between gap-2">
                              <label className="text-[11px] font-bold text-white/65">Peso (gramas)</label>
                              <div className="flex gap-1">
                                {[250, 500, 1500, 3000].map(w => (
                                  <button
                                    key={w}
                                    type="button"
                                    onClick={() => {
                                      setNewItemWeight(w);
                                      setNewItemMechanicalWeight(suggestMechanicalWeight(w, kind));
                                    }}
                                    className="text-[9px] font-mono text-white/45 hover:text-amber-300 bg-white/5 px-1.5 py-0.5 rounded cursor-pointer"
                                  >
                                    {w >= 1000 ? `${w / 1000}kg` : `${w}g`}
                                  </button>
                                ))}
                              </div>
                            </div>
                            <NumericInput
                              min={0}
                              value={newItemWeight}
                              onChange={(val) => {
                                setNewItemWeight(val);
                                setNewItemMechanicalWeight(suggestMechanicalWeight(val, kind));
                              }}
                              className="bg-black/50 border border-white/10 rounded-xl p-2 text-slate-200 font-mono focus:outline-none"
                            />
                          </div>

                          <div className="flex flex-col gap-1">
                            <div className="flex items-center justify-between gap-2">
                              <label className="text-[11px] font-bold text-white/65">Porte (Carga)</label>
                              <span className="text-[9px] text-white/45 font-mono">
                                Sugerido: {MECHANICAL_WEIGHT_LABELS[suggestMechanicalWeight(newItemWeight, kind)]}
                              </span>
                            </div>
                            <select
                              value={newItemMechanicalWeight}
                              onChange={(e) => setNewItemMechanicalWeight(e.target.value as MechanicalWeight)}
                              className="bg-black/50 border border-white/10 rounded-xl p-2 text-slate-200 focus:outline-none cursor-pointer"
                            >
                              <option value="leve">Leve</option>
                              <option value="medio">Médio</option>
                              <option value="pesado">Pesado</option>
                            </select>
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>
                )}

                {/* ========================================================= */}
                {/* ABA QUALIDADE & PA (CALCULADORA + TWEAKS +/-)             */}
                {/* ========================================================= */}
                {createActiveTab === 'quality' && (
                <div
                  id="create-stage-3"
                  className="shrink-0 flex flex-col gap-3 relative"
                >

                  {/* Cabeçalho da Calculadora */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/20 pb-2 relative z-10">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                        Qualidade & PA:
                      </span>
                      <span className={`text-xs font-extrabold ${ITEM_RARITIES[newItemStars].text}`}>
                        {ITEM_RARITIES[newItemStars].starSymbol} {ITEM_RARITIES[newItemStars].name}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowPaQuickTable(true)}
                      className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 text-amber-300 border border-amber-500/45 text-[10px] font-mono font-bold transition-all cursor-pointer flex items-center gap-1 shadow-sm"
                      title="Ver Tabela Completa de Regras e Tetos de PA"
                    >
                      <Hammer size={12} />
                      <span>Tabela de PA</span>
                    </button>
                  </div>

                  {/* Seletor de Meta de PA + Qualidade (1★ a 9★) */}
                  <div className="flex flex-col gap-2 bg-black/50 border border-white/10 rounded-xl p-2.5 relative z-10">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] text-white/75 font-semibold">
                        Meta de PA (Ponto Zero = 3★):
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const cur = Number(newItemPaSpent) || 0;
                            const next = Math.max(-10, cur - 1);
                            setNewItemPaSpent(next);
                            setNewItemStars(resolveItemRarityByPA(next).stars);
                          }}
                          className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center cursor-pointer"
                        >
                          -
                        </button>
                        <NumericInput
                          min={-10}
                          max={60}
                          allowNegative
                          value={newItemPaSpent}
                          onChange={(val) => {
                            setNewItemPaSpent(val);
                            setNewItemStars(resolveItemRarityByPA(val).stars);
                          }}
                          className="w-16 bg-black border border-amber-500/40 rounded-lg p-1 text-center font-mono font-bold text-amber-300 text-xs focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const cur = Number(newItemPaSpent) || 0;
                            const next = Math.min(60, cur + 1);
                            setNewItemPaSpent(next);
                            setNewItemStars(resolveItemRarityByPA(next).stars);
                          }}
                          className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Grid de Estrelas 1★ a 9★ */}
                    <div className="grid grid-cols-3 sm:grid-cols-9 gap-1">
                      {ITEM_RARITY_LIST.map((r) => {
                        const isSelected = newItemStars === r.stars;
                        const budget = getItemCraftingBudget(r.stars);
                        return (
                          <button
                            key={r.stars}
                            type="button"
                            onClick={() => {
                              setNewItemStars(r.stars);
                              setNewItemPaSpent(budget.pa);
                            }}
                            className={`p-1.5 rounded-xl border flex flex-col items-center justify-center transition-all cursor-pointer ${
                              isSelected
                                ? `${r.bgGlow} ${r.border} ${r.text} shadow-sm ring-1 ring-amber-400/60`
                                : 'bg-white/[0.02] border-white/5 text-white/45 hover:text-white hover:bg-white/5'
                            }`}
                            title={`${r.starSymbol} ${r.name} (${budget.pa > 0 ? `+${budget.pa}` : budget.pa} PA)`}
                          >
                            <span className="font-mono font-bold text-[11px] leading-tight">{r.starSymbol}</span>
                            <span className="text-[9px] font-mono opacity-75 leading-tight">{budget.pa > 0 ? `+${budget.pa}` : budget.pa}PA</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Aleatorizador Matemático + Opções de PA Mágico / Reduções */}
                  <div className="flex flex-col gap-2 bg-black/50 border border-amber-500/20 rounded-xl p-2.5 relative z-10">
                    <button
                      type="button"
                      onClick={handleRandomizeProperties}
                      className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-500/25 via-amber-500/35 to-yellow-500/25 hover:from-amber-500/35 hover:to-yellow-500/35 border border-amber-400/60 text-amber-200 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.99] shadow-sm"
                    >
                      <Shuffle size={14} className="text-amber-300" />
                      <span>
                        Aleatorizar Propriedades para {(Number(newItemPaSpent) || 0) > 0 ? `+${newItemPaSpent}` : newItemPaSpent} PA
                      </span>
                    </button>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5">
                      <CosmicCheckbox
                        compact
                        theme="violet"
                        checked={ignoreMagicInPA}
                        onChange={setIgnoreMagicInPA}
                        label="Ignorar efeito mágico no PA"
                      />

                      <CosmicCheckbox
                        compact
                        theme="amber"
                        checked={allowDrawbacksInRandomizer}
                        onChange={setAllowDrawbacksInRandomizer}
                        label="Permitir reduções (-PA)"
                      />
                    </div>

                    {!ignoreMagicInPA && (
                      <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/10">
                        <span className="text-[10px] text-violet-300 font-semibold">
                          PA reservado p/ Efeito Mágico:
                        </span>
                        <NumericInput
                          min={0}
                          max={40}
                          value={magicPaReserve}
                          onChange={(val) => setMagicPaReserve(val)}
                          className="w-16 bg-black/70 border border-violet-500/40 rounded-lg p-1 text-center font-mono text-violet-300 text-xs focus:outline-none"
                        />
                      </div>
                    )}
                  </div>

                  {/* Resumo ao Vivo da Matemática V2 */}
                  <div className="grid grid-cols-3 gap-2 bg-black/60 border border-white/10 rounded-xl p-2.5 text-center font-mono relative z-10">
                    <div className="flex flex-col">
                      <span className="text-[9px] text-white/45 uppercase">PA Atual (Build)</span>
                      <strong className="text-xs text-amber-300">
                        {paCalcState.totalNetPA > 0 ? `+${paCalcState.totalNetPA}` : paCalcState.totalNetPA} PA
                      </strong>
                    </div>
                    <div className="flex flex-col border-x border-white/10">
                      <span className="text-[9px] text-white/45 uppercase">Diferença p/ Meta</span>
                      <strong
                        className={`text-xs ${
                          paCalcState.diffFromTarget === 0
                            ? 'text-emerald-300'
                            : paCalcState.diffFromTarget > 0
                              ? 'text-rose-300'
                              : 'text-sky-300'
                        }`}
                      >
                        {paCalcState.diffFromTarget === 0
                          ? 'Exato (0)'
                          : paCalcState.diffFromTarget > 0
                            ? `+${paCalcState.diffFromTarget} PA`
                            : `${paCalcState.diffFromTarget} PA`}
                      </strong>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[9px] text-white/45 uppercase">Qualidade Real</span>
                      <strong className={`text-xs ${ITEM_RARITIES[paCalcState.resolvedQuality.stars].text}`}>
                        {ITEM_RARITIES[paCalcState.resolvedQuality.stars].starSymbol}
                      </strong>
                    </div>
                  </div>

                  {paCalcState.breakdown.overDrawbackLimit && (
                    <div className="text-[10px] text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-xl px-2.5 py-1.5 relative z-10">
                      Atenção V2: Créditos por reduções ({paCalcState.breakdown.creditPA} PA) excedem o teto permitido (-{paCalcState.breakdown.maxAllowedCredit} PA).
                    </div>
                  )}

                  {/* Ajustes Mínimos (Tweaks +/-) */}
                  <div className="flex flex-col gap-2 bg-black/45 border border-white/10 rounded-xl p-2.5 relative z-10">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-white/70">
                        Ajustes Mínimos (Tweaks +/-)
                      </span>
                      <button
                        type="button"
                        onClick={() => applyPresetTemplate(
                          EQUIPMENT_CATEGORIES.find(c => c.key === selectedEquipCategoryKey)?.presetTemplates[0] ||
                          EQUIPMENT_CATEGORIES[0].presetTemplates[0]
                        )}
                        className="text-[10px] text-white/45 hover:text-amber-300 underline cursor-pointer"
                      >
                        Resetar Base 3★
                      </button>
                    </div>

                    {paCalcState.kind === 'weapon' && (
                      <div className="flex flex-col gap-2 text-[10px]">
                        {/* 2 Colunas: Balanço (Esq) | Estocada (Dir) */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {/* Coluna Balanço */}
                          <div className="bg-amber-500/[0.04] p-2.5 rounded-xl border border-amber-500/20 flex flex-col gap-2">
                            <span className="text-[9px] font-black uppercase tracking-widest text-amber-300 border-b border-amber-500/15 pb-1">
                              Balanço
                            </span>
                            <div className="grid grid-cols-2 gap-2">
                              <div className="flex flex-col items-center gap-1 bg-black/40 p-1.5 rounded-lg border border-white/5">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button type="button" onClick={() => setWeaponSwingDmg(d => stepFormulaDie(d, -1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                                  <button
                                    type="button"
                                    onClick={() => setDiceGrowthTarget({ mode: 'create', field: 'swing' })}
                                    className="font-mono font-bold text-amber-300 hover:text-amber-200 bg-transparent border border-transparent hover:bg-white/10 rounded px-1 min-w-[2.4rem] text-center cursor-pointer transition-colors"
                                    title="Abrir Crescimento de Dado"
                                  >
                                    {parseDamageFormula(weaponSwingDmg).dieLabel}
                                  </button>
                                  <button type="button" onClick={() => setWeaponSwingDmg(d => stepFormulaDie(d, 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                                </div>
                                <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Dano</span>
                              </div>
                              <div className="flex flex-col items-center gap-1 bg-black/40 p-1.5 rounded-lg border border-white/5">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button type="button" onClick={() => setWeaponSwingDmg(d => stepFormulaFlat(d, -1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                                  <span className="font-mono font-bold text-amber-300 min-w-[2rem] text-center">{parseDamageFormula(weaponSwingDmg).flatBonus >= 0 ? `+${parseDamageFormula(weaponSwingDmg).flatBonus}` : parseDamageFormula(weaponSwingDmg).flatBonus}</span>
                                  <button type="button" onClick={() => setWeaponSwingDmg(d => stepFormulaFlat(d, 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                                </div>
                                <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Fixo</span>
                              </div>
                              <div className="flex flex-col items-center gap-1 bg-black/40 p-1.5 rounded-lg border border-white/5">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button type="button" onClick={() => setWeaponSwingAP(v => Math.max(1, v - 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                                  <span className="font-mono font-bold text-cyan-300 min-w-[2rem] text-center">{weaponSwingAP}</span>
                                  <button type="button" onClick={() => setWeaponSwingAP(v => Math.min(12, v + 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                                </div>
                                <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">AP</span>
                              </div>
                              <div className="flex flex-col items-center gap-1 bg-black/40 p-1.5 rounded-lg border border-white/5">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button type="button" onClick={() => setWeaponSwingPre(v => Math.max(-3, v - 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                                  <span className="font-mono font-bold text-emerald-300 min-w-[2rem] text-center">{weaponSwingPre >= 0 ? `+${weaponSwingPre}` : weaponSwingPre}</span>
                                  <button type="button" onClick={() => setWeaponSwingPre(v => Math.min(6, v + 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                                </div>
                                <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Precisão</span>
                              </div>
                            </div>
                          </div>

                          {/* Coluna Estocada */}
                          <div className="bg-cyan-500/[0.04] p-2.5 rounded-xl border border-cyan-500/20 flex flex-col gap-2">
                            <span className="text-[9px] font-black uppercase tracking-widest text-cyan-300 border-b border-cyan-500/15 pb-1">
                              Estocada
                            </span>
                            <div className="grid grid-cols-2 gap-2">
                              <div className="flex flex-col items-center gap-1 bg-black/40 p-1.5 rounded-lg border border-white/5">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button type="button" onClick={() => setWeaponThrustDmg(d => stepFormulaDie(d, -1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                                  <button
                                    type="button"
                                    onClick={() => setDiceGrowthTarget({ mode: 'create', field: 'thrust' })}
                                    className="font-mono font-bold text-amber-300 hover:text-amber-200 bg-transparent border border-transparent hover:bg-white/10 rounded px-1 min-w-[2.4rem] text-center cursor-pointer transition-colors"
                                    title="Abrir Crescimento de Dado"
                                  >
                                    {parseDamageFormula(weaponThrustDmg).dieLabel}
                                  </button>
                                  <button type="button" onClick={() => setWeaponThrustDmg(d => stepFormulaDie(d, 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                                </div>
                                <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Dano</span>
                              </div>
                              <div className="flex flex-col items-center gap-1 bg-black/40 p-1.5 rounded-lg border border-white/5">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button type="button" onClick={() => setWeaponThrustDmg(d => stepFormulaFlat(d, -1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                                  <span className="font-mono font-bold text-amber-300 min-w-[2rem] text-center">{parseDamageFormula(weaponThrustDmg).flatBonus >= 0 ? `+${parseDamageFormula(weaponThrustDmg).flatBonus}` : parseDamageFormula(weaponThrustDmg).flatBonus}</span>
                                  <button type="button" onClick={() => setWeaponThrustDmg(d => stepFormulaFlat(d, 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                                </div>
                                <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Fixo</span>
                              </div>
                              <div className="flex flex-col items-center gap-1 bg-black/40 p-1.5 rounded-lg border border-white/5">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button type="button" onClick={() => setWeaponThrustAP(v => Math.max(1, v - 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                                  <span className="font-mono font-bold text-cyan-300 min-w-[2rem] text-center">{weaponThrustAP}</span>
                                  <button type="button" onClick={() => setWeaponThrustAP(v => Math.min(12, v + 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                                </div>
                                <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">AP</span>
                              </div>
                              <div className="flex flex-col items-center gap-1 bg-black/40 p-1.5 rounded-lg border border-white/5">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button type="button" onClick={() => setWeaponThrustPre(v => Math.max(-3, v - 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                                  <span className="font-mono font-bold text-emerald-300 min-w-[2rem] text-center">{weaponThrustPre >= 0 ? `+${weaponThrustPre}` : weaponThrustPre}</span>
                                  <button type="button" onClick={() => setWeaponThrustPre(v => Math.min(6, v + 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                                </div>
                                <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Precisão</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Tweaks Gerais da Arma */}
                        <div className="grid grid-cols-3 gap-2 bg-white/[0.02] p-2 rounded-xl border border-white/5">
                          <div className="flex flex-col items-center gap-1 bg-black/40 p-1.5 rounded-lg border border-white/5">
                            <div className="flex items-center justify-center gap-1.5">
                              <button type="button" onClick={() => setWeaponReach(r => stepReachString(r, -1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                              <span className="font-mono font-bold text-amber-300 min-w-[1.8rem] text-center">{weaponReach}</span>
                              <button type="button" onClick={() => setWeaponReach(r => stepReachString(r, 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                            </div>
                            <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Alcance</span>
                          </div>
                          <div className="flex flex-col items-center gap-1 bg-black/40 p-1.5 rounded-lg border border-white/5">
                            <div className="flex items-center justify-center gap-1.5">
                              <button type="button" onClick={() => setWeaponResistance(v => Math.max(1, v - 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                              <span className="font-mono font-bold text-emerald-300 min-w-[1.8rem] text-center">{weaponResistance}</span>
                              <button type="button" onClick={() => setWeaponResistance(v => v + 1)} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                            </div>
                            <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Resistência</span>
                          </div>
                          <div className="flex flex-col items-center gap-1 bg-black/40 p-1.5 rounded-lg border border-white/5">
                            <div className="flex items-center justify-center gap-1.5">
                              <button type="button" onClick={() => setWeaponDurability(v => Math.max(2, v - 2))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-2</button>
                              <span className="font-mono font-bold text-cyan-300 min-w-[1.8rem] text-center">{weaponDurability}</span>
                              <button type="button" onClick={() => setWeaponDurability(v => v + 2)} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+2</button>
                            </div>
                            <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Durabilidade</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {paCalcState.kind === 'armor' && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[10px]">
                        <div className="flex flex-col items-center gap-1 bg-black/40 p-2 rounded-xl border border-white/5">
                          <div className="flex items-center justify-center gap-1.5">
                            <button type="button" onClick={() => setArmorSlashing(v => Math.min(5, v + 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                            <span className="font-mono font-bold text-cyan-300 min-w-[2rem] text-center">/{armorSlashing}</span>
                            <button type="button" onClick={() => setArmorSlashing(v => Math.max(2, v - 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                          </div>
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Corte</span>
                        </div>
                        <div className="flex flex-col items-center gap-1 bg-black/40 p-2 rounded-xl border border-white/5">
                          <div className="flex items-center justify-center gap-1.5">
                            <button type="button" onClick={() => setArmorBludgeoning(v => Math.min(5, v + 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                            <span className="font-mono font-bold text-cyan-300 min-w-[2rem] text-center">/{armorBludgeoning}</span>
                            <button type="button" onClick={() => setArmorBludgeoning(v => Math.max(2, v - 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                          </div>
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Esmagamento</span>
                        </div>
                        <div className="flex flex-col items-center gap-1 bg-black/40 p-2 rounded-xl border border-white/5">
                          <div className="flex items-center justify-center gap-1.5">
                            <button type="button" onClick={() => setArmorPiercing(v => Math.min(5, v + 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                            <span className="font-mono font-bold text-cyan-300 min-w-[2rem] text-center">/{armorPiercing}</span>
                            <button type="button" onClick={() => setArmorPiercing(v => Math.max(2, v - 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                          </div>
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Perfuração</span>
                        </div>
                        <div className="flex flex-col items-center gap-1 bg-black/40 p-2 rounded-xl border border-white/5">
                          <div className="flex items-center justify-center gap-1.5">
                            <button type="button" onClick={() => setArmorCoverage(v => Math.max(0, v - 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                            <span className="font-mono font-bold text-amber-300 min-w-[2rem] text-center">{armorCoverage}</span>
                            <button type="button" onClick={() => setArmorCoverage(v => Math.min(5, v + 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                          </div>
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Cobertura</span>
                        </div>
                        <div className="flex flex-col items-center gap-1 bg-black/40 p-2 rounded-xl border border-white/5">
                          <div className="flex items-center justify-center gap-1.5">
                            <button type="button" onClick={() => setArmorResistance(v => Math.max(1, v - 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                            <span className="font-mono font-bold text-emerald-300 min-w-[2rem] text-center">{armorResistance}</span>
                            <button type="button" onClick={() => setArmorResistance(v => v + 1)} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                          </div>
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Resistência</span>
                        </div>
                        <div className="flex flex-col items-center gap-1 bg-black/40 p-2 rounded-xl border border-white/5">
                          <div className="flex items-center justify-center gap-1.5">
                            <button type="button" onClick={() => setArmorDurability(v => Math.max(2, v - 2))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-2</button>
                            <span className="font-mono font-bold text-slate-200 min-w-[2rem] text-center">{armorDurability}</span>
                            <button type="button" onClick={() => setArmorDurability(v => v + 2)} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+2</button>
                          </div>
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Durabilidade</span>
                        </div>
                      </div>
                    )}

                    {(paCalcState.kind === 'accessory' || paCalcState.kind === 'general' || paCalcState.kind === 'projectile') && (
                      <div className="flex flex-col gap-2 text-[10px]">
                        <div className="flex flex-wrap gap-1.5">
                          {[...ACCESSORY_UTIL_PROPERTIES]
                            .sort((a, b) => a.pa - b.pa)
                            .map((prop) => {
                              const isActive = hasAccessoryUtilProp(prop.text, newItemExtras);
                              return (
                                <button
                                  key={prop.id}
                                  type="button"
                                  aria-pressed={isActive}
                                  onClick={() => {
                                    const { nextText, added } = toggleAccessoryUtilProp(prop.text, newItemExtras);
                                    setNewItemExtras(nextText);
                                    setAccessoryManualPa((v) => v + (added ? prop.pa : -prop.pa));
                                  }}
                                  className={`px-2.5 py-1 rounded-lg border text-[10px] font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                                    isActive
                                      ? 'bg-amber-500/25 border-amber-400 text-amber-100 shadow-[0_0_10px_rgba(245,158,11,0.2)]'
                                      : 'bg-black/45 hover:bg-white/[0.06] border-white/10 text-white/65 hover:text-white'
                                  }`}
                                >
                                  <span>{prop.label}</span>
                                  <span className="text-[9px] font-mono opacity-65">{prop.pa}PA</span>
                                </button>
                              );
                            })}
                        </div>
                        <div className="flex flex-col items-center gap-1 bg-black/40 p-2 rounded-xl border border-white/5">
                          <div className="flex items-center justify-center gap-2">
                            <button type="button" onClick={() => setAccessoryManualPa(v => Math.max(-10, v - 1))} className="w-6 h-6 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                            <span className="font-mono font-bold text-amber-300 w-10 text-center">{accessoryManualPa > 0 ? `+${accessoryManualPa}` : accessoryManualPa}</span>
                            <button type="button" onClick={() => setAccessoryManualPa(v => Math.min(50, v + 1))} className="w-6 h-6 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                          </div>
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Ajuste Manual de PA do Item</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <p className="text-[10px] text-white/55 italic px-1 leading-relaxed relative z-10">
                    <strong>{ITEM_RARITIES[newItemStars].name}</strong>: "{ITEM_RARITIES[newItemStars].description}"
                  </p>
                </div>
                )}

                {/* ========================================================= */}
                {/* ABA MAGIA & DESCRIÇÃO                                     */}
                {/* ========================================================= */}
                {createActiveTab === 'notes' && (
                <div
                  id="create-stage-4"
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

                  {(paCalcState.kind === 'weapon' || paCalcState.kind === 'armor' || paCalcState.kind === 'projectile') && (
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-white/60">Propriedades Mecânicas / Extras (Opcional)</label>
                      <input
                        type="text"
                        value={newItemExtras}
                        onChange={(e) => setNewItemExtras(e.target.value)}
                        placeholder="Ex: Bloqueio 2 AP, +1 Precisão condicional, perfura cobertura..."
                        className="bg-black/50 border border-white/10 rounded-xl p-2.5 text-slate-200 focus:outline-none"
                      />
                    </div>
                  )}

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
                          <div key={`create_grp_${group}`} className="flex flex-col gap-1.5">
                            <span className={`text-[9px] font-black uppercase tracking-widest ${groupTitleColor}`}>
                              {group}
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {items.map((m) => {
                                const isActive = isMaterialExtraActive(m, newItemExtras, newItemMagicalEffect);
                                return (
                                  <button
                                    key={m.id}
                                    type="button"
                                    aria-pressed={isActive}
                                    onClick={() => {
                                      if (m.category === 'Encantamento') {
                                        setNewItemMagicalEffect((prev) => toggleMaterialExtraText(m, prev));
                                      } else {
                                        setNewItemExtras((prev) => toggleMaterialExtraText(m, prev));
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
                      <span>Efeito Mágico / Encantamento (Opcional)</span>
                    </label>
                    <AutoGrowTextarea
                      minRows={2}
                      value={newItemMagicalEffect}
                      onChange={(e) => setNewItemMagicalEffect(e.target.value)}
                      placeholder="Ex: Runas de fogo (+1d4 ígneo 1x/cena), absorve 1 magia por descanso, brilha perto de mortos-vivos..."
                      className="bg-black/60 border border-violet-500/25 rounded-xl p-2.5 text-slate-100 placeholder:text-white/30 focus:outline-none focus:border-violet-400"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-bold text-white/60">Descrição / Histórico</label>
                    <AutoGrowTextarea
                      minRows={2}
                      value={newItemDesc}
                      onChange={(e) => setNewItemDesc(e.target.value)}
                      placeholder="História, aparência ou anotações do item..."
                      className="bg-black/50 border border-white/10 rounded-xl p-2.5 text-slate-200 focus:outline-none"
                    />
                  </div>
                </div>
                )}
 </>;
}
