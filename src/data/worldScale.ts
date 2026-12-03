// Shared seven-point measurement scale; null represents unknown/not applicable.
export type SystemTier=1|2|3|4|5|6|7;
export const SYSTEM_TIER_MAX=7;
export const SYSTEM_TIER_LABELS:Record<SystemTier,string>={1:'mínimo',2:'elementar',3:'regular',4:'elevado',5:'grande',6:'excepcional',7:'quase místico'};
export function isSystemTier(value:unknown):value is SystemTier{return typeof value==='number'&&Number.isInteger(value)&&value>=1&&value<=SYSTEM_TIER_MAX}
