import React from 'react';
import { Shield, Package } from 'lucide-react';
import { BentoBox } from '../BentoBox';
import { ArmorItem, CharacterData } from '../../types';
import {
  getEquippedArmors,
  getEquippedProjectiles,
  getEquippedUtilities,
  summarizeEquippedArmor,
} from '../../utils/combatTrackerHelpers';

interface PlayerEquipmentBoxProps {
  characterData?: CharacterData;
  compact?: boolean;
}

export const PlayerEquipmentBox: React.FC<PlayerEquipmentBoxProps> = ({
  characterData, compact,
}) => {
  const armors = getEquippedArmors(characterData);
  const armorSummary = summarizeEquippedArmor(armors);
  const projectiles = getEquippedProjectiles(characterData);
  const utilities = getEquippedUtilities(characterData);

  const hasAnyEquipment =
    armors.length > 0 || projectiles.length > 0 || utilities.length > 0;

  const contents = <>
        {hasAnyEquipment ? (
          <div className="flex flex-col gap-4">
            {/* Armor Protection Overview */}
            {armors.length > 0 && (
              <div className="flex flex-col gap-2.5">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 rounded-2xl bg-black/45 border border-white/10 text-center">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] text-white/45 uppercase">Cortante</span>
                    <span className="font-mono tabular-nums font-bold text-sm text-white">
                      {armorSummary.slashing}
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5 border-l border-white/10">
                    <span className="text-[10px] text-white/45 uppercase">Esmag.</span>
                    <span className="font-mono tabular-nums font-bold text-sm text-white">
                      {armorSummary.bludgeoning}
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5 border-l border-white/10">
                    <span className="text-[10px] text-white/45 uppercase">Perfur.</span>
                    <span className="font-mono tabular-nums font-bold text-sm text-white">
                      {armorSummary.piercing}
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5 border-l border-white/10">
                    <span className="text-[10px] text-white/45 uppercase">Cobertura</span>
                    <span className="font-mono tabular-nums font-bold text-sm text-cyan-300">
                      {armorSummary.maxCoverage}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  {armors.map((armor: ArmorItem) => {
                    const lowDur =
                      armor.durabilityMax > 0 &&
                      armor.durabilityCurrent / armor.durabilityMax <= 0.35;
                    return (
                      <div
                        key={armor.id}
                        className="px-3 py-2.5 rounded-xl bg-white/[0.025] border border-white/10 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-white truncate">{armor.name}</div>
                          <div className="text-[11px] text-white/50 font-mono tabular-nums truncate">
                            Cob {armor.coverage} · Res {armor.resistance} · Cor {armor.slashing} / Esm{' '}
                            {armor.bludgeoning} / Per {armor.piercing}
                          </div>
                          {Array.isArray(armor.customValues) && armor.customValues.length > 0 && (
                            <div className="text-[11px] text-cyan-300/85 font-mono truncate mt-0.5">
                              {armor.customValues.map((cv) => `${cv.name}: ${cv.value}`).join(' · ')}
                            </div>
                          )}
                        </div>
                        <span
                          className={`font-mono tabular-nums text-[11px] font-bold shrink-0 ${
                            lowDur ? 'text-rose-300' : 'text-white/65'
                          }`}
                        >
                          {armor.durabilityCurrent}/{armor.durabilityMax}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Projectiles / Ammo */}
            {projectiles.length > 0 && (
              <div className="flex flex-col gap-1.5 pt-2 border-t border-white/10">
                <span className="text-[11px] font-semibold text-white/55">
                  Munições & Projéteis Equipados
                </span>
                {projectiles.map((proj) => (
                  <div
                    key={proj.id}
                    className="px-3 py-2 rounded-xl bg-white/[0.02] border border-white/10 flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-medium text-white truncate">{proj.name}</span>
                    <span className="font-mono tabular-nums text-[11px] text-amber-300 shrink-0">
                      ×{proj.quantity} · {proj.damage}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Equipped Accessories, Tools & Misc (including customValues) */}
            {utilities.length > 0 && (
              <div className="flex flex-col gap-1.5 pt-2 border-t border-white/10">
                <span className="text-[11px] font-semibold text-white/55 flex items-center gap-1.5">
                  <Package size={12} className="text-violet-300" />
                  <span>Acessórios, Utilitários & Slots Misc</span>
                </span>
                {utilities.map((item) => {
                  const qty = 'quantity' in item ? item.quantity : undefined;
                  const effectText =
                    item.magicalEffect ||
                    ('effect' in item ? item.effect : undefined) ||
                    ('typeAndDesc' in item ? item.typeAndDesc : undefined);
                  const customVals = Array.isArray(item.customValues)
                    ? item.customValues
                    : [];

                  return (
                    <div
                      key={item.id}
                      className="px-3 py-2 rounded-xl bg-white/[0.02] border border-white/10 flex flex-col gap-0.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-white truncate">{item.name}</span>
                        {typeof qty === 'number' && (
                          <span className="font-mono tabular-nums text-[11px] text-white/60 shrink-0">
                            ×{qty}
                          </span>
                        )}
                      </div>
                      {effectText && (
                        <p className="text-[11px] text-white/55 truncate">{effectText}</p>
                      )}
                      {customVals.length > 0 && (
                        <p className="text-[11px] text-cyan-300/90 font-mono truncate">
                          {customVals.map((cv) => `${cv.name}: ${cv.value}`).join(' · ')}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <p className="text-xs text-white/55">
            Sem equipamentos de proteção ou apoio.
          </p>
        )}
  </>;
  if (compact) return contents;
  return (
    <div id="bt-equipment" className="scroll-mt-20 snap-start">
      <BentoBox
        title="Equipamentos"
        titleClassName="text-cyan-300"
        icon={<Shield size={14} className="text-cyan-400" />}
        rightContent={
          <span className="font-mono tabular-nums text-[11px] text-white/55 whitespace-nowrap">
            Cob {armorSummary.maxCoverage} · Res {armorSummary.totalResistance}
          </span>
        }
      >
        {contents}
      </BentoBox>
    </div>
  );
};
