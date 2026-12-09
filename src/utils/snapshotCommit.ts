import type {CharacterData} from '../types';
/** Full-sheet operations must not replace edits made since their input snapshot. */
export function sameSheetSnapshot(a:CharacterData,b:CharacterData){return JSON.stringify(a)===JSON.stringify(b)}
export function applySheetSnapshot(current:CharacterData,base:CharacterData,next:CharacterData):CharacterData{
 return sameSheetSnapshot(current,base)?next:current;
}
