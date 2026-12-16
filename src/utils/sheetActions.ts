import {abilityFingerprint,currentAbility} from './abilityDraft';
import type {CharacterData,Identity as IdentityType,Alignment as AlignmentType,Personality as PersonalityType,Attributes as AttributesType,Skills as SkillsType,Domains as DomainsType,Ability,Trait,Inventory,GmModifier,CharacterNote,BodyHealth,SheetNotification} from '../types';
import {initialCharacterData} from '../initialState';
/** All interactive sheet edits are dispatched through the scoped mutation boundary. */
export function createSheetActions(apply:(updater:(prev:CharacterData)=>CharacterData)=>void,allowGmModifier:boolean){
  const handleApplyRest = (updates: {
    manaSpent: { physical: number; mental: number; social: number };
    health: BodyHealth;
  }) => {
    apply((prev) => ({
      ...prev,
      manaSpent: updates.manaSpent,
      health: updates.health,
    }));
  };

  const handleSaveGmModifier = (name: string, modifier: GmModifier | null) => {
    if(!allowGmModifier)return;
    apply((prev) => {
      const nextModifiers = { ...(prev.gmModifiers || {}) };
      if (!modifier) {
        delete nextModifiers[name];
      } else {
        nextModifiers[name] = modifier;
      }
      return {
        ...prev,
        gmModifiers: nextModifiers,
      };
    });
  };

  const handleUpdateNotes = (notes: CharacterNote[]) => {
    apply((prev) => ({
      ...prev,
      notes,
    }));
  };

  const handleUpdateNotifications = (notifications: SheetNotification[]) => {
    apply((prev) => ({
      ...prev,
      notifications,
    }));
  };

  const updateInventory = (updater: (prev: Inventory) => Inventory) => {
    apply(prev=>{const before=prev.inventory||initialCharacterData.inventory;const next=updater(before);return next===before?prev:{...prev,inventory:next}});
  };

  const updateIdentity = (field: keyof IdentityType, value: string | string[]) => {
    apply((prev) => ({ ...prev, identity: { ...prev.identity, [field]: value } }));
  };

  const updateAlignment = (field: keyof AlignmentType, value: number) => {
    apply((prev) => ({ ...prev, alignment: { ...prev.alignment, [field]: value } }));
  };

  const updatePersonality = (field: keyof PersonalityType, value: number) => {
    apply((prev) => ({ ...prev, personality: { ...prev.personality, [field]: value } }));
  };

  const updateAttributes = (category: keyof AttributesType, field: string, value: number) => {
    apply((prev) => ({
      ...prev,
      attributes: {
        ...prev.attributes,
        [category]: {
          ...prev.attributes[category],
          [field]: value,
        },
      },
    }));
  };

  const updateSkills = (category: keyof SkillsType, field: string, value: number) => {
    apply((prev) => ({
      ...prev,
      skills: {
        ...prev.skills,
        [category]: {
          ...prev.skills[category],
          [field]: value,
        },
      },
    }));
  };

  const updateDomains = (field: keyof DomainsType, value: number) => {
    apply((prev) => ({ ...prev, domains: { ...prev.domains, [field]: value } }));
  };

  const addAbility = (ability: Omit<Ability, 'id'>,id=crypto.randomUUID()) => {
    const newAbility = { ...ability, id };
    apply(prev=>prev.abilities.some(a=>a.id===id)?prev:{...prev,abilities:[...prev.abilities,newAbility]});
  };

  const updateAbility = (updatedAbility:Ability,expected?:string) => {
    apply(prev=>{const current=currentAbility(prev.abilities,updatedAbility.id);return !current||(expected!==undefined&&abilityFingerprint(current)!==expected)?prev:{...prev,abilities:prev.abilities.map(a=>a.id===updatedAbility.id?updatedAbility:a)}});
  };

  const removeAbility = (id:string,expected?:string) => {
    apply(prev=>{const current=currentAbility(prev.abilities,id);return !current||(expected!==undefined&&abilityFingerprint(current)!==expected)?prev:{...prev,abilities:prev.abilities.filter(a=>a.id!==id)}});
  };

  const toggleAbilitySelect = (id: string) => {
    apply((prev) => ({
      ...prev,
      abilities: prev.abilities.map((a) =>
        a.id === id ? { ...a, selected: !(a.selected ?? true) } : a
      ),
    }));
  };

  const addTrait = (trait: Omit<Trait, 'id'>) => {
    const newTrait = { ...trait, id: Math.random().toString(36).substring(7) };
    apply((prev) => ({ ...prev, traits: [...prev.traits, newTrait] }));
  };

  const updateTrait = (updatedTrait: Trait) => {
    apply((prev) => ({
      ...prev,
      traits: prev.traits.map((t) => (t.id === updatedTrait.id ? updatedTrait : t))
    }));
  };

  const removeTrait = (id: string) => {
    apply((prev) => ({ ...prev, traits: prev.traits.filter((t) => t.id !== id) }));
  };

  const addCustomSkill = (category: 'treinamentos' | 'ciencias' | 'artes', name: string) => {
    const newSkill = { id: Math.random().toString(36).substring(7), name, value: 0 };
    apply((prev) => ({
      ...prev,
      customSkills: {
        ...prev.customSkills,
        [category]: [...prev.customSkills[category], newSkill],
      }
    }));
  };

  const updateCustomSkill = (category: 'treinamentos' | 'ciencias' | 'artes', id: string, value: number) => {
    apply((prev) => ({
      ...prev,
      customSkills: {
        ...prev.customSkills,
        [category]: prev.customSkills[category].map(skill => skill.id === id ? { ...skill, value } : skill),
      }
    }));
  };

  const removeCustomSkill = (category: 'treinamentos' | 'ciencias' | 'artes', id: string) => {
    apply((prev) => ({
      ...prev,
      customSkills: {
        ...prev.customSkills,
        [category]: prev.customSkills[category].filter(skill => skill.id !== id),
      }
    }));
  };

  const updateSpiritusFluxo = (val: number) => {
    apply((prev) => ({
      ...prev,
      spiritus: {
        ...(prev.spiritus || initialCharacterData.spiritus),
        fluxo: val
      }
    }));
  };

  const updateSpiritusPatrono = (val: number) => {
    apply((prev) => ({
      ...prev,
      spiritus: {
        ...(prev.spiritus || initialCharacterData.spiritus),
        patrono: val
      }
    }));
  };

  const updateSpiritusRachadura = (index: number, val: boolean) => {
    apply((prev) => {
      const spiritus = prev.spiritus || initialCharacterData.spiritus;
      const rachadura = [...(spiritus.rachadura || Array(10).fill(false))];
      if(!Number.isInteger(index)||index<0||index>=rachadura.length||rachadura[index]===val)return prev;
      rachadura[index] = val;
      return {
        ...prev,
        spiritus: {
          ...spiritus,
          rachadura
        }
      };
    });
  };

return {handleApplyRest,handleSaveGmModifier,handleUpdateNotes,handleUpdateNotifications,updateInventory,updateIdentity,updateAlignment,updatePersonality,updateAttributes,updateSkills,updateDomains,addAbility,updateAbility,removeAbility,toggleAbilitySelect,addTrait,updateTrait,removeTrait,addCustomSkill,updateCustomSkill,removeCustomSkill,updateSpiritusFluxo,updateSpiritusPatrono,updateSpiritusRachadura};
}
