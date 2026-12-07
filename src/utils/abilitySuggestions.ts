export type AbilityFields={name:string;cost:string;mechanic:string;description:string};
/** Preserve manual changes made during the request. Ignore malformed provider fields. */
export function mergeSuggestedAbilityFields<T extends AbilityFields>(current:T,original:AbilityFields,suggestion:Partial<AbilityFields>):T{
 const next={...current};
 for(const key of ['name','cost','mechanic','description'] as const){const value=suggestion[key];if(current[key]===original[key]&&typeof value==='string'&&value.trim())next[key]=value}
 return next;
}
