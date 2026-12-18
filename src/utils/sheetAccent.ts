import type {CSSProperties} from 'react';

export function sheetColor(value?: string | null) {
  return value && /^#[0-9a-f]{6}$/i.test(value) ? value : '#a855f7';
}

// Mix with fixed backgrounds to protect contrast at both ends of the picker.
export function sheetAccent(value?: string | null): CSSProperties {
  return {
    '--sheet-color': sheetColor(value),
    '--sheet-ink': 'color-mix(in srgb, var(--sheet-color) 44%, white)',
    '--sheet-edge': 'color-mix(in srgb, var(--sheet-color) 74%, white)',
    '--sheet-soft': 'color-mix(in srgb, var(--sheet-color) 22%, var(--cosmic-modal))',
    '--sheet-fill': 'color-mix(in srgb, var(--sheet-color) 36%, var(--cosmic-modal))',
    '--sheet-glow': 'color-mix(in srgb, var(--sheet-color) 34%, transparent)',
  } as CSSProperties;
}
