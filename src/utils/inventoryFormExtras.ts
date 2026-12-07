import type {ArsenalMaterialExtra} from './inventoryCatalog';
export const MATERIAL_GROUP_ORDER = ['Material', 'Aprimoramento', 'Encantamento'] as const;

export function isMaterialExtraActive(
  mod: ArsenalMaterialExtra,
  extrasValue: string,
  magicalValue: string
): boolean {
  const isEnchant = mod.category === 'Encantamento';
  const raw = isEnchant ? magicalValue : extrasValue;
  const sep = isEnchant ? '|' : '·';
  const targetName = mod.name.toLowerCase();
  return String(raw || '')
    .split(sep)
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
    .some((seg) => seg === targetName || seg.startsWith(`${targetName}:`));
}

export function toggleMaterialExtraText(mod: ArsenalMaterialExtra, currentRaw: string): string {
  const isEnchant = mod.category === 'Encantamento';
  const sep = isEnchant ? '|' : '·';
  const joinSep = isEnchant ? ' | ' : ' · ';
  const targetName = mod.name.toLowerCase();
  const segments = String(currentRaw || '')
    .split(sep)
    .map((s) => s.trim())
    .filter(Boolean);
  const exists = segments.some((seg) => {
    const lower = seg.toLowerCase();
    return lower === targetName || lower.startsWith(`${targetName}:`);
  });

  if (exists) {
    return segments
      .filter((seg) => {
        const lower = seg.toLowerCase();
        return lower !== targetName && !lower.startsWith(`${targetName}:`);
      })
      .join(joinSep);
  }

  return [...segments, `${mod.name}: ${mod.bruxoRule}`].join(joinSep);
}

export function hasAccessoryUtilProp(propText: string, extrasRaw: string): boolean {
  return String(extrasRaw || '')
    .split(' + ')
    .map((s) => s.trim())
    .filter(Boolean)
    .includes(propText);
}

export function toggleAccessoryUtilProp(
  propText: string,
  extrasRaw: string
): { nextText: string; added: boolean } {
  const parts = String(extrasRaw || '')
    .split(' + ')
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.includes(propText)) {
    return { nextText: parts.filter((p) => p !== propText).join(' + '), added: false };
  }
  return { nextText: [...parts, propText].join(' + '), added: true };
}
