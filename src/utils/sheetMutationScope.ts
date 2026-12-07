export type SheetMutationScope={actor:string|null;character:string;allowed:boolean;generation:symbol};
export function canApplySheetMutation(expected:SheetMutationScope,current:SheetMutationScope|null,liveActor:string|null,liveCharacter:string):boolean{
 return Boolean(current&&expected.allowed&&current.allowed&&expected.actor&&expected.actor===current.actor&&expected.character===current.character&&expected.generation===current.generation&&expected.actor===liveActor&&expected.character===liveCharacter);
}
