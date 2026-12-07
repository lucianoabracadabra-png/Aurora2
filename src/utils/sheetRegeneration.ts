import type {CharacterData} from '../types';
  // Cálculos automáticos de Regen de Mana e HP para exibição nas respectivas caixas da ficha
export function manaRegeneration(data:CharacterData):number{
    const p = data.personality || { courage: 0, conviction: 0, serenity: 0 };
    const pSum = (p.courage || 0) + (p.conviction || 0) + (p.serenity || 0);
    const d = data.domains || { water: 0, air: 0, anima: 0, fire: 0, earth: 0 };
    const dSum = (d.water || 0) + (d.air || 0) + (d.anima || 0) + (d.fire || 0) + (d.earth || 0);
    const sp = data.spiritus || { fluxo: 2, patrono: 3, rachadura: [] };
    const rachaduras = (sp.rachadura || []).filter(Boolean).length;
    const activeFluxo = Math.max(0, (sp.fluxo ?? 2) - rachaduras);
    return pSum + dSum + activeFluxo;
}

export function healthRegeneration(data:CharacterData):number{
    const p = data.personality || { courage: 0, conviction: 0, serenity: 0 };
    const pSum = (p.courage || 0) + (p.conviction || 0) + (p.serenity || 0);
    const constBase = data.attributes?.physical?.constitution ?? 0;
    const gmBonus = data.gmModifiers?.['Constituição']?.bonus ?? 0;
    const constVal = constBase + gmBonus;
    const sp = data.spiritus || { fluxo: 2, patrono: 3, rachadura: [] };
    const rachaduras = (sp.rachadura || []).filter(Boolean).length;
    const activePatrono = Math.max(0, (sp.patrono ?? 3) - rachaduras);
    return pSum + constVal + activePatrono;
}

