import React from 'react';
import type {CharacterData,GmModifier} from '../../types';
import type {SheetMutation} from '../../hooks/useGuardedSheetMutation';
import type {createSheetActions} from '../../utils/sheetActions';
import type {LevelUpCandidate,SheetLevelUpStatus} from '../../utils/expCalculations';
import {SHEET_AXIS_DEFINITIONS} from '../../data/sheetAxisDefinitions';
import {AnimatedSection} from '../AnimatedSection';
import {StatIntersectionBox} from '../StatIntersectionBox';
import {AttributeInput} from '../AttributeInput';
import {DotRating} from '../DotRating';
import {CustomSkillsSection} from '../CustomSkillsSection';
type Theme='rose'|'cyan'|'emerald';
type Props={data:CharacterData;isEditing:boolean;isLevelUp?:boolean;levelUpStatus?:SheetLevelUpStatus;onRequestLevelUp?:(candidate:LevelUpCandidate)=>void;isGmView:boolean;applySheetMutation:SheetMutation;onOpenFocusModal:()=>void;allowDirectStatEdit?:boolean;
 actions:Pick<ReturnType<typeof createSheetActions>,'updateAttributes'|'updateSkills'|'addCustomSkill'|'updateCustomSkill'|'removeCustomSkill'>;
 rollAttribute:(name:string,value:number,theme:Theme)=>void;rollSkill:(name:string,value:number,theme:Theme)=>void;
 setGmModifierTarget:(target:{name:string;type:string})=>void;
 handleOpenModifierDetails:(name:string,type:string)=>void;
 setActiveViewerModifier:(target:{name:string;type:string;modifier:GmModifier})=>void};
const classes={
 rose:{heading:'text-rose-300/90',divider:'via-rose-500/20'},
 cyan:{heading:'text-cyan-300/90',divider:'via-cyan-500/20'},
 emerald:{heading:'text-emerald-300/90',divider:'via-emerald-500/20'}
} as const;
export function SheetFocusSections({data,isEditing,isLevelUp=false,levelUpStatus,onRequestLevelUp,isGmView,applySheetMutation,onOpenFocusModal,allowDirectStatEdit=false,actions,rollAttribute,rollSkill,setGmModifierTarget,handleOpenModifierDetails,setActiveViewerModifier}:Props){
 return <>{Object.values(SHEET_AXIS_DEFINITIONS).map(axis=>{
 const {group,theme,category}=axis,style=classes[theme];
 const attributes=data.attributes[group] as Record<string,number>,skills=data.skills[group] as Record<string,number>;
 return <AnimatedSection key={axis.id} id={axis.id} index={axis.index}>
  <StatIntersectionBox title={axis.title} theme={theme} manaTotal={Object.values(attributes).reduce((a,b)=>a+b,0)}
   manaSpent={data.manaSpent[group]} onManaChange={v=>applySheetMutation(prev=>({...prev,manaSpent:{...prev.manaSpent,[group]:v}}))}
   readonly={!isEditing} focusLevel={data.focusConfig?.[group]} onOpenFocusModal={onOpenFocusModal}>
   <div className="flex flex-col gap-6" tabIndex={0}>
    <div className="flex flex-col gap-3">
     <h3 className={`cosmic-section-b text-[10px] tracking-widest ${style.heading} uppercase font-medium mb-1 text-left`}>Atributos</h3>
     <div className="grid grid-cols-4 gap-3">{axis.attr.map(([key,label])=>{const cand=levelUpStatus?.attributes[group]?.[key];return <AttributeInput key={key} label={label} value={attributes[key]} onChange={v=>actions.updateAttributes(group,key,v)} theme={theme} readonly={!isEditing} allowDirectStatEdit={allowDirectStatEdit} onRoll={isLevelUp?undefined:()=>rollAttribute(label,attributes[key],theme)} gmModifier={data.gmModifiers?.[label]} onConfigureGmModifier={()=>setGmModifierTarget({name:label,type:'attribute'})} onViewModifierDetails={()=>handleOpenModifierDetails(label,'Atributo')} isGmView={isGmView} levelUpMode={isLevelUp} canLevelUp={cand?.canAfford} levelUpCost={cand?.cost} onLevelUp={cand&&onRequestLevelUp?()=>onRequestLevelUp(cand):undefined}/>})}</div>
    </div>
    <div className={`h-px w-full bg-gradient-to-r from-transparent ${style.divider} to-transparent`}/>
    <div className="flex flex-col gap-4">
     <h3 className={`cosmic-section-b text-[10px] tracking-widest ${style.heading} uppercase font-medium text-left`}>Perícias</h3>
     <div className="grid grid-cols-2 gap-3">{axis.skills.map(([key,label])=>{const cand=levelUpStatus?.skills[group]?.[key];return <DotRating key={key} label={label} value={skills[key]} onChange={v=>actions.updateSkills(group,key,v)} theme={theme} readonly={!isEditing} allowDirectStatEdit={allowDirectStatEdit} onRoll={isLevelUp?undefined:()=>rollSkill(label,skills[key],theme)} gmModifier={data.gmModifiers?.[label]} onConfigureGmModifier={()=>setGmModifierTarget({name:label,type:'skill'})} onViewModifierDetails={()=>handleOpenModifierDetails(label,'Perícia')} isGmView={isGmView} levelUpMode={isLevelUp} canLevelUp={cand?.canAfford} levelUpCost={cand?.cost} onLevelUp={cand&&onRequestLevelUp?()=>onRequestLevelUp(cand):undefined}/>})}</div>
    </div>
    <div className={`h-px bg-gradient-to-r from-transparent ${style.divider} to-transparent w-full`}/>
    <CustomSkillsSection title={axis.customTitle} skills={data.customSkills[category]} add={name=>actions.addCustomSkill(category,name)} update={(id,v)=>actions.updateCustomSkill(category,id,v)} remove={id=>actions.removeCustomSkill(category,id)} readonly={!isEditing} allowDirectStatEdit={allowDirectStatEdit} theme={theme} onRoll={isLevelUp?undefined:(name,val)=>rollSkill(name,val,theme)} gmModifiers={data.gmModifiers} onConfigureGmModifier={name=>setGmModifierTarget({name,type:'skill'})} onViewModifierDetails={(name,mod)=>setActiveViewerModifier({name,type:'Perícia',modifier:mod})} isGmView={isGmView} levelUpMode={isLevelUp} levelUpCandidates={levelUpStatus?.customSkills[category]} onLevelUp={onRequestLevelUp}/>
   </div>
  </StatIntersectionBox>
 </AnimatedSection>})}</>;
}
