import React from 'react';
import {Sword,Shield,ShieldCheck,Target,Sparkles,Package,Plus,Minus,Trash2,Dices,Check,Backpack,Search,X,Coins,FlaskConical,Wrench,ArrowRightLeft,Info,Scale,Edit3,ArrowUpDown,Grid,List,History,Archive,MapPin,Hammer,Shuffle,Image as ImageIcon,Table2} from 'lucide-react';
import type {GeneralItem,WeaponItem,ArmorItem,ProjectileItem,AccessoryItem} from '../../types';
import {type AnyItem,EQUIPMENT_SLOTS,cleanItemTitle,getItemRarity,getItemSlots,inferMechanicalWeight,MECHANICAL_WEIGHT_LABELS,getItemCustomValues} from '../../utils/inventoryCatalog';
import {ItemVisual,ItemShowcaseBanner} from './ItemVisuals';
import {CosmicSlider} from '../ui/CosmicControls';
import {SectionVaultBar} from '../ui/SectionVaultBar';
type Props={item:AnyItem;
isFloatingPreview:boolean;
readonly:boolean;
onRollDamage:(name:string,actionName:string,formula:string,damageType:string,ap?:number,precision?:number)=>void;
adjustWeaponDurability:(id:string,delta:number)=>void;
setWeaponDurabilityValue:(id:string,value:number)=>void;
adjustArmorDurability:(id:string,delta:number)=>void;
setArmorDurabilityValue:(id:string,value:number)=>void;
adjustQuantity:(item:AnyItem,delta:number)=>void;
formatWeight:(g:number)=>string;
retrieveItemFromStorage:(item:AnyItem)=>void;
toggleEquipAuto:(item:AnyItem)=>void;
setStorageLocationInput:(v:string)=>void;
setStorageDialogItem:(item:AnyItem)=>void;
openEditItemModal:(item:AnyItem)=>void;
requestDeleteItem:(item:AnyItem)=>void;};
export function ItemDetailsCard({item,isFloatingPreview,readonly,onRollDamage,adjustWeaponDurability,setWeaponDurabilityValue,adjustArmorDurability,setArmorDurabilityValue,adjustQuantity,formatWeight,retrieveItemFromStorage,toggleEquipAuto,setStorageLocationInput,setStorageDialogItem,openEditItemModal,requestDeleteItem}:Props){
    const rarity = getItemRarity(item);
    const displayTitle = cleanItemTitle(item.name);
    const assignedSlots = getItemSlots(item);
    const slotLabels = Array.from(
      new Set(assignedSlots.map(sId => EQUIPMENT_SLOTS.find(s => s.id === sId)?.label || sId))
    ).join(' + ');
    const qty = 'quantity' in item && typeof item.quantity === 'number' ? item.quantity : 1;
    const totalItemWeight = (item.weight || 0) * qty;
    const mechWeight = inferMechanicalWeight(item);
    const mechWeightColor =
      mechWeight === 'leve'
        ? 'text-emerald-300'
        : mechWeight === 'medio'
          ? 'text-amber-300'
          : 'text-rose-300';

    const formatArmorDivisor = (val: string | number) => {
      if (typeof val === 'number') {
        return val >= 2 && val <= 5 ? `/${val}` : String(val);
      }
      return val;
    };

    const getDurabilityColors = (cur: number, max: number) => {
      const safeMax = Math.max(1, max);
      const pct = (cur / safeMax) * 100;
      if (pct <= 30) {
        return { bar: 'bg-rose-500', text: 'text-rose-400' };
      }
      if (pct <= 60) {
        return { bar: 'bg-orange-400', text: 'text-orange-300' };
      }
      return { bar: 'bg-emerald-400', text: 'text-emerald-300' };
    };

    return (
      <div className="flex flex-col gap-2.5 text-xs text-left">
        {/* Barra luminosa no topo acompanhando a cor da raridade do item */}
        <div
          className="w-full h-1 rounded-full mb-1"
          style={{
            backgroundColor: rarity.color,
            boxShadow: rarity.stars <= 2 ? 'none' : `0 0 10px ${rarity.color}`
          }}
        />

        {/* Topo do Card: Qualidade, Status e Nome */}
        <div className="border-b border-white/10 pb-2.5">
          <div className="flex items-center justify-between gap-2 text-[10px]">
            <span
              className="font-bold uppercase tracking-wider"
              style={{ color: rarity.color }}
            >
              {rarity.label}
            </span>

            {item.stored ? (
              <span className="font-bold text-amber-300 flex items-center gap-1">
                <Archive size={11} className="text-amber-400" />
                <span>Armazém: {item.storageLocation || 'Carroça'}</span>
              </span>
            ) : item.equipped ? (
              <span className="font-bold text-emerald-300 flex items-center gap-1">
                <Check size={11} className="text-emerald-400" />
                <span>Equipado</span>
              </span>
            ) : (
              <span className="text-white/55">
                Na Mochila
              </span>
            )}
          </div>

          <h3
            className="text-base font-bold mt-1 leading-snug drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
            style={{ color: rarity.color }}
          >
            {displayTitle}
          </h3>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/60 mt-1">
            <span className="flex items-center gap-1.5">
              <span className="text-white/40 uppercase text-[10px]">Local:</span>
              <strong className="text-amber-300 font-semibold">{slotLabels || 'Mochila'}</strong>
            </span>
            {'size' in item && item.size && (
              <span className="uppercase font-mono text-[10px] text-white/65">
                Tam: {item.size}
              </span>
            )}
          </div>
        </div>

        {item.imageUrl && (
          <ItemShowcaseBanner
            url={item.imageUrl}
            alt={displayTitle}
            borderColor={rarity.color}
            compact={isFloatingPreview}
          />
        )}

        {/* ESTATÍSTICAS DE ARMAS (GRID SIMÉTRICA ESTOCADA / BALANÇO) */}
        {item.category === 'weapon' && (
          <div className="flex flex-col gap-2 bg-amber-500/10 p-3 rounded-2xl border border-amber-500/25">
            {/* Linha 1: Estocada e Balanço lado a lado */}
            <div className="grid grid-cols-2 gap-2">
              {/* Bloco Estocada */}
              <div className="bg-black/55 p-2.5 rounded-xl border border-white/10 flex flex-col justify-between gap-1.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] text-amber-300 uppercase font-bold tracking-wider">Estocada</span>
                  <span className="text-[9px] font-mono uppercase text-white/50">{item.thrust.type}</span>
                </div>
                <div className="text-center py-0.5">
                  <span className="font-mono font-extrabold text-white text-lg leading-none tracking-tight">
                    {item.thrust.damage || '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[10px] font-mono border-t border-white/10 pt-1">
                  <span className="text-cyan-300 font-bold">AP {item.thrust.ap}</span>
                  <span className="text-emerald-300 font-bold">
                    Prec {item.thrust.precision >= 0 ? `+${item.thrust.precision}` : item.thrust.precision}
                  </span>
                </div>
                {!isFloatingPreview && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRollDamage(displayTitle, 'Estocada', item.thrust.damage, item.thrust.type, item.thrust.ap, item.thrust.precision);
                    }}
                    className="w-full py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 text-amber-300 border border-amber-500/40 font-bold flex items-center justify-center gap-1 transition-all cursor-pointer text-[10px]"
                    title="Rolar dano de estocada"
                  >
                    <Dices size={11} />
                    <span>Rolar</span>
                  </button>
                )}
              </div>

              {/* Bloco Balanço */}
              <div className="bg-black/55 p-2.5 rounded-xl border border-white/10 flex flex-col justify-between gap-1.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] text-amber-300 uppercase font-bold tracking-wider">Balanço</span>
                  <span className="text-[9px] font-mono uppercase text-white/50">{item.swing.type}</span>
                </div>
                <div className="text-center py-0.5">
                  <span className="font-mono font-extrabold text-white text-lg leading-none tracking-tight">
                    {item.swing.damage || '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[10px] font-mono border-t border-white/10 pt-1">
                  <span className="text-cyan-300 font-bold">AP {item.swing.ap}</span>
                  <span className="text-emerald-300 font-bold">
                    Prec {item.swing.precision >= 0 ? `+${item.swing.precision}` : item.swing.precision}
                  </span>
                </div>
                {!isFloatingPreview && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRollDamage(displayTitle, 'Balanço', item.swing.damage, item.swing.type, item.swing.ap, item.swing.precision);
                    }}
                    className="w-full py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 text-amber-300 border border-amber-500/40 font-bold flex items-center justify-center gap-1 transition-all cursor-pointer text-[10px]"
                    title="Rolar dano de balanço"
                  >
                    <Dices size={11} />
                    <span>Rolar</span>
                  </button>
                )}
              </div>
            </div>

            {/* Linha 2: Alcance e Resistência + Durabilidade na mesma linha */}
            <div className="bg-black/50 px-3 py-2 rounded-xl border border-white/10 flex items-center justify-between text-center">
              <span className="text-[10px] text-white/60 uppercase font-semibold">Alcance</span>
              <span className="text-xs font-mono font-bold text-amber-300">
                {item.reach && item.reach.trim() ? item.reach : '—'}
              </span>
            </div>

            {(() => {
              const maxD = item.durabilityMax ?? 10;
              const curD = item.durabilityCurrent ?? maxD;
              const durColors = getDurabilityColors(curD, maxD);
              return (
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-black/50 p-2 rounded-xl border border-white/10 flex flex-col items-center justify-center text-center">
                    <span className="text-[10px] text-white/60 uppercase font-semibold">Resistência</span>
                    <span className="text-sm font-mono font-bold text-emerald-300 mt-0.5">{item.resistance ?? 10}</span>
                  </div>

                  <div className="bg-black/50 p-2 rounded-xl border border-white/10 flex flex-col justify-between gap-1.5">
                    <div className="flex items-center justify-between gap-1 text-[10px]">
                      <span className="text-white/60 uppercase font-semibold">Durab.</span>
                      <div className="flex items-center gap-1.5">
                        <span className={`font-mono font-bold ${durColors.text}`}>
                          {curD}/{maxD}
                        </span>
                        {!isFloatingPreview && !readonly && (
                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); adjustWeaponDurability(item.id, -1); }}
                              disabled={curD <= 0}
                              className="p-0.5 px-1 rounded bg-white/5 hover:bg-white/15 text-slate-300 disabled:opacity-30 cursor-pointer"
                              title="Diminuir Durabilidade"
                            >
                              <Minus size={10} />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); adjustWeaponDurability(item.id, 1); }}
                              disabled={curD >= maxD}
                              className="p-0.5 px-1 rounded bg-white/5 hover:bg-white/15 text-slate-300 disabled:opacity-30 cursor-pointer"
                              title="Reparar Durabilidade"
                            >
                              <Plus size={10} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                    {!isFloatingPreview && !readonly ? (
                      <div onClick={(e) => e.stopPropagation()}>
                        <CosmicSlider
                          theme="durability"
                          min={0}
                          max={Math.max(1, maxD)}
                          value={curD}
                          onChange={(val) => setWeaponDurabilityValue(item.id, val)}
                          ariaLabel="Durabilidade da Arma"
                        />
                      </div>
                    ) : (
                      <div className="w-full h-1.5 bg-black/70 rounded-full overflow-hidden border border-white/10">
                        <div
                          className={`h-full transition-all ${durColors.bar}`}
                          style={{ width: `${Math.min(100, Math.max(0, (curD / Math.max(1, maxD)) * 100))}%` }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* ESTATÍSTICAS DE ARMADURAS */}
        {item.category === 'armor' && (
          <div className="flex flex-col gap-2 bg-cyan-500/10 p-3 rounded-2xl border border-cyan-500/25">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-black/50 p-2.5 rounded-xl border border-white/10 flex flex-col items-center justify-center">
                <span className="text-[10px] text-white/50 uppercase font-semibold">Corte</span>
                <span className="font-mono font-bold text-cyan-300 text-sm mt-0.5">{formatArmorDivisor(item.slashing)}</span>
              </div>
              <div className="bg-black/50 p-2.5 rounded-xl border border-white/10 flex flex-col items-center justify-center">
                <span className="text-[10px] text-white/50 uppercase font-semibold">Esmag.</span>
                <span className="font-mono font-bold text-cyan-300 text-sm mt-0.5">{formatArmorDivisor(item.bludgeoning)}</span>
              </div>
              <div className="bg-black/50 p-2.5 rounded-xl border border-white/10 flex flex-col items-center justify-center">
                <span className="text-[10px] text-white/50 uppercase font-semibold">Perf.</span>
                <span className="font-mono font-bold text-cyan-300 text-sm mt-0.5">{formatArmorDivisor(item.piercing)}</span>
              </div>
            </div>

            <div className="bg-black/50 px-3 py-2 rounded-xl border border-white/10 flex items-center justify-between text-center">
              <span className="text-[10px] text-white/60 uppercase font-semibold">Cobertura</span>
              <span className="text-sm font-mono font-bold text-amber-300">{item.coverage ?? '—'}</span>
            </div>

            {(() => {
              const maxD = Math.max(1, item.durabilityMax ?? 8);
              const curD = item.durabilityCurrent ?? maxD;
              const durColors = getDurabilityColors(curD, maxD);
              return (
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-black/50 p-2 rounded-xl border border-white/10 flex flex-col items-center justify-center text-center">
                    <span className="text-[10px] text-white/60 uppercase font-semibold">Resistência</span>
                    <span className="text-sm font-mono font-bold text-emerald-300 mt-0.5">{item.resistance ?? '—'}</span>
                  </div>

                  <div className="bg-black/50 p-2 rounded-xl border border-white/10 flex flex-col justify-between gap-1.5">
                    <div className="flex items-center justify-between gap-1 text-[10px]">
                      <span className="text-white/60 uppercase font-semibold">Durab.</span>
                      <div className="flex items-center gap-1.5">
                        <span className={`font-mono font-bold ${durColors.text}`}>
                          {curD}/{maxD}
                        </span>
                        {!isFloatingPreview && !readonly && (
                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); adjustArmorDurability(item.id, -1); }}
                              disabled={curD <= 0}
                              className="p-0.5 px-1 rounded bg-white/5 hover:bg-white/15 text-slate-300 disabled:opacity-30 cursor-pointer"
                              title="Diminuir Durabilidade"
                            >
                              <Minus size={10} />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); adjustArmorDurability(item.id, 1); }}
                              disabled={curD >= maxD}
                              className="p-0.5 px-1 rounded bg-white/5 hover:bg-white/15 text-slate-300 disabled:opacity-30 cursor-pointer"
                              title="Reparar Durabilidade"
                            >
                              <Plus size={10} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                    {!isFloatingPreview && !readonly ? (
                      <div onClick={(e) => e.stopPropagation()}>
                        <CosmicSlider
                          theme="durability"
                          min={0}
                          max={maxD}
                          value={curD}
                          onChange={(val) => setArmorDurabilityValue(item.id, val)}
                          ariaLabel="Durabilidade da Armadura"
                        />
                      </div>
                    ) : (
                      <div className="w-full h-1.5 bg-black/70 rounded-full overflow-hidden border border-white/10">
                        <div
                          className={`h-full transition-all ${durColors.bar}`}
                          style={{ width: `${Math.min(100, Math.max(0, (curD / maxD) * 100))}%` }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* ESTATÍSTICAS DE PROJÉTEIS */}
        {item.category === 'projectile' && (
          <div className="flex items-center justify-between bg-emerald-500/10 p-2.5 rounded-xl border border-emerald-500/25">
            <div>
              <span className="text-emerald-300 font-bold uppercase text-[10px]">Dano: </span>
              <span className="font-mono font-bold text-white text-xs">{item.damage}</span>
              <span className="text-white/50 uppercase ml-1">({item.type})</span>
              <div className="text-[10px] text-white/60">AP {item.ap} · Prec. {item.precision >= 0 ? `+${item.precision}` : item.precision}</div>
            </div>
            {!isFloatingPreview && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onRollDamage(displayTitle, 'Disparo', item.damage, item.type, item.ap, item.precision);
                }}
                className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/40 text-emerald-300 border border-emerald-500/40 font-bold flex items-center gap-1 transition-all cursor-pointer"
                title="Disparar Projétil"
              >
                <Dices size={12} />
                <span>Disparar</span>
              </button>
            )}
          </div>
        )}

        {/* ESTATÍSTICAS DE ITENS GERAIS / CONSUMÍVEIS */}
        {item.category === 'general' && (
          <div className="flex flex-col gap-2 bg-sky-500/10 p-2.5 rounded-xl border border-sky-500/25">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-white/60">Em estoque:</span>
              <div className="flex items-center gap-1.5 bg-black/40 px-2 py-1 rounded-lg border border-white/10">
                <button
                  onClick={(e) => { e.stopPropagation(); adjustQuantity(item, -1); }}
                  disabled={item.quantity <= 0}
                  className="w-5 h-5 rounded flex items-center justify-center bg-white/5 hover:bg-white/20 text-white disabled:opacity-30 cursor-pointer"
                  title="Consumir 1 unidade"
                >
                  <Minus size={10} />
                </button>
                <span className="font-mono font-bold text-sky-400 px-1">{item.quantity}</span>
                <button
                  onClick={(e) => { e.stopPropagation(); adjustQuantity(item, 1); }}
                  className="w-5 h-5 rounded flex items-center justify-center bg-white/5 hover:bg-white/20 text-white cursor-pointer"
                  title="Adicionar 1 unidade"
                >
                  <Plus size={10} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ACESSÓRIOS (somente renderiza se houver subtítulo ou efeito preenchido) */}
        {item.category === 'accessory' && ((item.typeAndDesc && item.typeAndDesc.trim() !== '') || (item.effect && item.effect.trim() !== '')) && (
          <div className="flex flex-col gap-1.5 bg-violet-500/10 p-2.5 rounded-xl border border-violet-500/25">
            {item.typeAndDesc && item.typeAndDesc.trim() !== '' && (
              <div className="text-[11px] font-semibold text-violet-300">{item.typeAndDesc}</div>
            )}
            {item.effect && item.effect.trim() !== '' && (
              <p className="text-[11px] text-slate-300 italic bg-black/30 p-2 rounded-lg border border-white/5">
                {item.effect}
              </p>
            )}
          </div>
        )}

        {/* PROPRIEDADES MECÂNICAS / EXTRAS */}
        {'extras' in item && item.extras && item.extras.trim() !== '' && (
          <div className="text-[11px] text-cyan-200/85 bg-cyan-950/25 p-2.5 rounded-xl border border-cyan-500/20">
            <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-300 block mb-0.5">Propriedades</span>
            <span>{item.extras}</span>
          </div>
        )}

        {/* EFEITO MÁGICO / ENCANTAMENTO */}
        {'magicalEffect' in item && item.magicalEffect && item.magicalEffect.trim() !== '' && (
          <div className="bg-violet-500/15 p-2.5 rounded-xl border border-violet-400/35 flex flex-col gap-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-violet-300 flex items-center gap-1.5">
              <Sparkles size={12} className="text-violet-400" />
              <span>Efeito Mágico</span>
            </span>
            <p className="text-[11px] text-violet-100 leading-relaxed">{item.magicalEffect}</p>
          </div>
        )}

        {/* DESCRIÇÃO E HISTÓRIA DO ITEM */}
        {'description' in item && item.description && item.description.trim() !== '' && (
          <div className="text-[11px] text-amber-200/80 italic bg-[#0f0a1c] p-2.5 rounded-xl border border-amber-500/20 whitespace-pre-wrap">
            &ldquo;{item.description}&rdquo;
          </div>
        )}

        {/* VALORES CUSTOMIZADOS AUTOMÁTICOS (Lidos do JSON ou inseridos no item) */}
        {(() => {
          const itemCustomVals = getItemCustomValues(item);
          if (itemCustomVals.length === 0) return null;
          return (
            <div className="bg-sky-500/[0.06] border border-sky-400/20 rounded-xl p-2.5 flex flex-col gap-1.5">
              <span className="text-[9px] font-bold uppercase tracking-widest text-sky-300/80">
                Atributos Customizados
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {itemCustomVals.map((entry, idx) => (
                  <div
                    key={entry.id || `${entry.name}-${idx}`}
                    className="flex items-center justify-between gap-2 bg-black/50 px-2.5 py-1.5 rounded-lg border border-white/10 min-w-0"
                  >
                    <span className="text-[10px] text-white/60 uppercase font-semibold truncate">
                      {entry.name}
                    </span>
                    <span className="text-xs font-mono tabular-nums font-bold text-sky-200 shrink-0">
                      {entry.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}

        {/* PESO NARRATIVO + PORTE (NO FINAL DE TODAS AS INFORMAÇÕES) */}
        <div className="grid grid-cols-2 gap-2">
          <div className="flex items-center justify-between bg-black/50 px-3 py-2 rounded-xl border border-white/10">
            <div className="flex items-center gap-1.5 text-white/55 text-[10px] uppercase font-semibold">
              <Scale size={12} className="text-amber-400/80" />
              <span>Peso</span>
            </div>
            <div className="text-right font-mono font-bold text-white text-xs">
              {formatWeight(item.weight || 0)}
              {qty > 1 && (
                <span className="block text-[9px] text-sky-400 font-normal">
                  {qty}x = {formatWeight(totalItemWeight)}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between bg-black/50 px-3 py-2 rounded-xl border border-white/10">
            <span className="text-[10px] text-white/55 uppercase font-semibold">Porte</span>
            <span className={`font-mono font-bold text-xs ${mechWeightColor}`}>
              {MECHANICAL_WEIGHT_LABELS[mechWeight]}
            </span>
          </div>
        </div>

        {/* BARRA DE AÇÕES (EQUIPAR / DESEQUIPAR / ARMAZENAR / EDITAR / EXCLUIR) */}
        {!isFloatingPreview && !readonly && (
          <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2 mt-1">
            {item.stored ? (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  retrieveItemFromStorage(item);
                }}
                className="flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 select-none bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-500/40 cursor-pointer"
                title="Retirar item do armazém e mover para a mochila do personagem"
              >
                <Backpack size={13} />
                <span>Mover para Mochila</span>
              </button>
            ) : (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleEquipAuto(item);
                }}
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 select-none cursor-pointer ${
                  item.equipped
                    ? 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40'
                    : 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40'
                }`}
              >
                {item.equipped ? (
                  <>
                    <X size={13} />
                    <span>Desequipar</span>
                  </>
                ) : (
                  <>
                    <Check size={13} />
                    <span>Equipar</span>
                  </>
                )}
              </button>
            )}

            {!readonly && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setStorageLocationInput(item.storageLocation || 'Carroça');
                    setStorageDialogItem(item);
                  }}
                  className={`p-2 rounded-xl border transition-all cursor-pointer ${
                    item.stored
                      ? 'bg-amber-500/25 hover:bg-amber-500/35 text-amber-200 border-amber-400/60 shadow-[0_0_10px_rgba(245,158,11,0.3)]'
                      : 'bg-white/5 hover:bg-amber-500/20 text-slate-300 hover:text-amber-300 border-white/10 hover:border-amber-500/40'
                  }`}
                  title={item.stored ? `Guardado em "${item.storageLocation || 'Armazém'}". Clique para alterar local ou retirar` : 'Guardar no Armazém'}
                >
                  <Archive size={14} />
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    openEditItemModal(item);
                  }}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 border border-white/10 transition-all cursor-pointer"
                  title="Editar Propriedades do Item"
                >
                  <Edit3 size={14} />
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    requestDeleteItem(item);
                  }}
                  className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 transition-all cursor-pointer"
                  title="Excluir Item do Personagem"
                >
                  <Trash2 size={14} />
                </button>
              </>
            )}
          </div>
        )}

        {isFloatingPreview && (
          <div className="pt-1.5 border-t border-white/10 text-[10px] text-white/40 italic text-center">
            Clique para inspecionar · Duplo clique para equipar
          </div>
        )}
      </div>
    );
}
