import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import {abilityDrafts,abilityFingerprint,currentAbility,canEditAbility,emptyAbilityFields,type AbilityFormDraft} from '../utils/abilityDraft';
import {downloadFormDraft} from '../utils/formDraftJournal';
import {FormDraftNotice} from './ui/FormDraftNotice';
import {useRequestSlot} from '../hooks/useRequestSlot';
import {mergeSuggestedAbilityFields} from '../utils/abilitySuggestions';
import {readLocal} from '../services/sessionPolicy';
import { Ability, CharacterData } from '../types';
import { 
  Plus, 
  X, 
  Eye,
  EyeOff, 
  Zap, 
  Trash2, 
  Sparkles, 
  Wand2, 
  RefreshCw, 
  Check, 
  Copy, 
  Flame,
  Info,
  Pencil,
  Loader2,
  BookOpen,
  Tag
} from 'lucide-react';
import { Modal } from './ui/Modal';
import { CosmicCheckbox } from './ui/CosmicControls';
import { ConfirmModal } from './ui/ConfirmModal';
import { AutoGrowTextarea } from './ui/AutoGrowTextarea';
import { SectionVaultBar } from './ui/SectionVaultBar';

const ABILITY_TAG_PRESETS = [
  'Ofensiva',
  'Defensiva',
  'Suporte',
  'Utilitária',
  'Elemental',
  'Espiritual'
] as const;

export interface ForgedVariant {
  name: string;
  cost: string;
  mechanic: string;
  description: string;
}

export interface ForgedAbilityResult {
  name: string;
  cost: string;
  mechanic: string;
  description: string;
  category?: string;
  powerLevel?: string;
  synergy?: string;
  variants?: ForgedVariant[];
}

type Props = {
  data: Ability[];
  add: (ability: Omit<Ability, 'id'>,id?:string) => void;
  update?: (ability: Ability,expected?:string) => void;
  remove: (id: string,expected?:string) => void;
  preferenceScope?:string;
  toggleSelect: (id: string) => void;
  readonly?: boolean;
  characterData?: CharacterData;
  isGamemaster?: boolean;
};

const ARCHETYPE_CHIPS = [
  { label: 'Lâmina Espectral', prompt: 'Golpe mágico com lâmina de energia astral que ignora armadura e atinge a mente' },
  { label: 'Barreira Temporal', prompt: 'Cúpula protetora que desacelera projéteis e adiciona ticks aos atacantes' },
  { label: 'Fogo das Cinzas', prompt: 'Chamas escuras que causam queimadura contínua a cada tick e drenam vigor' },
  { label: 'Cura do Fluxo', prompt: 'Canalização de água espiritual que fecha ferimentos e restaura vitalidade' },
  { label: 'Vendaval & Salto', prompt: 'Rajada de ar nos pés para deslocamento instantâneo e esquiva reflexa' },
  { label: 'Pele de Rocha', prompt: 'Endurece a derme com minerais cristalinos concedendo armadura contra dano letal' },
  { label: 'Ilusão Hipnótica', prompt: 'Ondas mentais que confundem a percepção dos inimigos fazendo-os errar alvos' },
  { label: 'Dreno de Vida', prompt: 'Nigromancia que suga 1 ferimento do alvo e transfere vitalidade ao conjurador' },
  { label: 'Voz do Comando', prompt: 'Imposição de vontade com mana social que paralisa o inimigo por 1 ação' }
];

const ARCANE_MESSAGES = [
  'Tecendo a trama da mana ancestral...',
  'Consultando o equilíbrio de dados d6 e ticks...',
  'Harmonizando custos de mana física e mental...',
  'Invocando a tradição arcana dos patronos...',
  'Estruturando mecânicas de combate e lore...'
];

export const Abilities: React.FC<Props> = ({ 
  data, 
  add, 
  update,
  remove, 
  toggleSelect,
  readonly = false,
  characterData,
  isGamemaster = false,
  preferenceScope
}) => {
  const [isManagerOpen, setIsManagerOpen] = useState(false);
  const [isAddingOpen, setIsAddingOpen] = useState(false);
  const [editingAbilityId, setEditingAbilityId] = useState<string | null>(null);
  const [newAbility, setNewAbility] = useState<{
    name: string;
    description: string;
    mechanic: string;
    cost: string;
    inTraining: boolean;
    tags: string[];
  }>({ name: '', description: '', mechanic: '', cost: '', inTraining: false, tags: [] });
  const [customTagInput, setCustomTagInput] = useState('');
  const formRef=useRef<{id:string;base:string|null;baseline:string}|null>(null);
  const [draftStatus,setDraftStatus]=useState({count:0,durable:true,unreadable:0});
  const [formError,setFormError]=useState('');
  const [discardOpen,setDiscardOpen]=useState(false);
  const [pendingAbility,setPendingAbility]=useState<{item:Ability;slot:string|null}|null>(null);
  const [deleteError,setDeleteError]=useState('');
  const [managerTagFilter, setManagerTagFilter] = useState<string>('all');
  const [selectedAbility, setSelectedAbility] = useState<Ability | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSuggestingFields, setIsSuggestingFields] = useState(false);
  const [confirmDeleteAbility, setConfirmDeleteAbility] = useState<Ability | null>(null);

  // Helper para verificar se a habilidade está em treinamento (checkbox ou legado '*')
  const checkIsTraining = (a?: Ability | null) => {
    if (!a) return false;
    return a.inTraining === true || a.name.trim().startsWith('*');
  };

  // AI Forge States (Apenas para o Game Master)
  const [isAiForgeOpen, setIsAiForgeOpen] = useState(false);
  const [forgePrompt, setForgePrompt] = useState('');
  const [forgeCategory, setForgeCategory] = useState<string>('any');
  const [forgeCostPreference, setForgeCostPreference] = useState<string>('any');
  const [forgePowerLevel, setForgePowerLevel] = useState<string>('Equilibrado');
  const [isForging, setIsForging] = useState(false);
  const [arcaneMsgIndex, setArcaneMsgIndex] = useState(0);
  const [forgedResult, setForgedResult] = useState<ForgedAbilityResult | null>(null);
  const [activeVariantTab, setActiveVariantTab] = useState<'main' | 0 | 1>('main');
  const [copiedSuccess, setCopiedSuccess] = useState(false);
  const [refiningAbility, setRefiningAbility] = useState<Ability | null>(null);

  const [suggestError,setSuggestError]=useState('');
  const [forgeError,setForgeError]=useState('');
  const suggestSlot=useRequestSlot(JSON.stringify([isAddingOpen,editingAbilityId,readonly]));
  const forgeSlot=useRequestSlot(JSON.stringify([isAiForgeOpen,refiningAbility?.id,readonly]));
  const copiedTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  useEffect(()=>()=>{if(copiedTimer.current)clearTimeout(copiedTimer.current)},[]);
  useEffect(()=>{setIsSuggestingFields(false);setSuggestError('')},[isAddingOpen,editingAbilityId,readonly]);
  useEffect(()=>{setIsForging(false);setForgeError('');setForgedResult(null)},[isAiForgeOpen,refiningAbility?.id,readonly]);

  // Cycling arcane messages during AI call
  useEffect(() => {
    let timer: any;
    if (isForging) {
      timer = setInterval(() => {
        setArcaneMsgIndex((prev) => (prev + 1) % ARCANE_MESSAGES.length);
      }, 1600);
    }
    return () => clearInterval(timer);
  }, [isForging]);

  const resetAbilityForm = () => {
    formRef.current=null;setFormError('');suggestSlot.cancel();
    setNewAbility({ name: '', description: '', mechanic: '', cost: '', inTraining: false, tags: [] });
    setCustomTagInput('');
  };

  const handleToggleAbilityTag = (tag: string) => {
    const normalized = tag.trim();
    if (!normalized) return;
    setNewAbility((prev) => {
      const exists = prev.tags.some((t) => t.toLowerCase() === normalized.toLowerCase());
      return {
        ...prev,
        tags: exists
          ? prev.tags.filter((t) => t.toLowerCase() !== normalized.toLowerCase())
          : [...prev.tags, normalized]
      };
    });
  };

  const handleAddCustomTag = () => {
    const clean = customTagInput.trim();
    if (!clean) return;
    setNewAbility((prev) => {
      const exists = prev.tags.some((t) => t.toLowerCase() === clean.toLowerCase());
      if (exists) return prev;
      return { ...prev, tags: [...prev.tags, clean] };
    });
    setCustomTagInput('');
  };

  const saveDraft=()=>{
    const form=formRef.current;if(!form)return;
    const draft:AbilityFormDraft={id:form.id,base:form.base,fields:newAbility,customTag:customTagInput};
    abilityDrafts.write(preferenceScope,editingAbilityId,draft);
    setDraftStatus(abilityDrafts.status(preferenceScope,editingAbilityId));
  };
  useLayoutEffect(()=>{
    const form=formRef.current;if(!isAddingOpen||readonly||!form)return;
    const json=JSON.stringify([newAbility,customTagInput]);
    if(form.baseline!==json){saveDraft();form.baseline=json}
  },[isAddingOpen,editingAbilityId,newAbility,customTagInput,readonly,preferenceScope]);

  const openAbilityForm=(ability?:Ability,seed?:typeof newAbility)=>{
    if(readonly)return;
    suggestSlot.cancel();const id=ability?.id??null;
    const live=id?currentAbility(data,id):null;
    if(id&&!live)return;
    const initial=live?{name:live.name,cost:live.cost||'',mechanic:live.mechanic||'',description:live.description||'',inTraining:checkIsTraining(live),tags:[...(live.tags||[])]}:emptyAbilityFields();
    const draft=abilityDrafts.read(preferenceScope,id);
    const fields=draft?.fields??seed??initial,customTag=draft?.customTag??'';
    const base=draft?draft.base:live?abilityFingerprint(live):null;
    formRef.current={id:draft?.id??live?.id??crypto.randomUUID(),base,baseline:JSON.stringify(draft?[fields,customTag]:[initial,''])};
    setEditingAbilityId(id);setNewAbility(fields);setCustomTagInput(customTag);setDraftStatus(abilityDrafts.status(preferenceScope,id));
    setFormError(live&&base!==abilityFingerprint(live)?'A habilidade mudou desde o rascunho. Exporte ou descarte o rascunho antes de editar a versão atual.':'');
    setIsAddingOpen(true);
  };

  const handleSave=()=>{
    const form=formRef.current;if(readonly||!newAbility.name.trim()||pendingAbility||!form)return;
    const sanitizedTags=Array.from(new Set(newAbility.tags.map(t=>t.trim()).filter(Boolean)));
    const existing=editingAbilityId?currentAbility(data,editingAbilityId):null;
    if(editingAbilityId&&(!update||!existing||!form.base||!canEditAbility(data,editingAbilityId,form.base))){setFormError('A habilidade mudou ou foi removida. Rascunho preservado.');return}
    const item:Ability={...(existing??{}),...newAbility,id:form.id,name:newAbility.name.trim(),tags:sanitizedTags,selected:existing?existing.selected:true};
    saveDraft();setPendingAbility({item,slot:editingAbilityId});
    if(existing&&update)update(item,form.base!);
    else{const {id,...payload}=item;add(payload,id)}
  };
  useEffect(()=>{
    if(!pendingAbility)return;
    const current=currentAbility(data,pendingAbility.item.id);
    setPendingAbility(null);
    if(!current||abilityFingerprint(current)!==abilityFingerprint(pendingAbility.item)){setFormError('Alteração não confirmada na ficha. Rascunho preservado.');return}
    abilityDrafts.clear(preferenceScope,pendingAbility.slot);
    setIsAddingOpen(false);setEditingAbilityId(null);resetAbilityForm();
  },[pendingAbility,data,preferenceScope]);

  // Sugerir com IA: analisa os campos preenchidos e completa os faltantes diretamente nos inputs
  const handleSuggestFields = async () => {
    if(readonly||!isAddingOpen)return;
    const controller=suggestSlot.begin(),original=structuredClone(newAbility);
    setSuggestError('');setIsSuggestingFields(true);
    try {
      const savedProvider = readLocal('arcana_aurora_provider');
      const provider = savedProvider === 'groq' ? 'groq' : 'gemini';
      const geminiKey = readLocal('arcana_aurora_gemini_key') || '';
      const groqKey = readLocal('arcana_aurora_groq_key') || '';
      const effectiveKey = provider === 'groq' ? groqKey : geminiKey;

      const res = await fetch('/api/aurora/suggest-ability-fields', {
        signal:controller.signal,method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentFields: newAbility,
          characterContext: getCharacterContextString(),
          provider,
          apiKey: effectiveKey
        })
      });

      if(!res.ok)throw new Error('Sugestão indisponível ('+res.status+').');
      const json=await res.json();
      if(!json.success||!json.ability)throw new Error('A IA não retornou uma sugestão válida.');
      if(suggestSlot.isCurrent(controller))setNewAbility(current=>mergeSuggestedAbilityFields(current,original,json.ability));
    }catch(err){if(suggestSlot.isCurrent(controller))setSuggestError(err instanceof Error?err.message:'Falha ao sugerir campos.')}
    finally{if(suggestSlot.isCurrent(controller))setIsSuggestingFields(false)}
  };

  const handleStartEdit=(ability:Ability,e?:React.MouseEvent)=>{e?.stopPropagation();openAbilityForm(ability)};

  // Build character context summary for the AI
  const getCharacterContextString = () => {
    if (!characterData) return '';
    const ident = characterData.identity;
    const domains = characterData.domains || ({} as any);
    const attrs = characterData.attributes || ({} as any);

    return `Personagem: ${ident?.name || 'Aventureiro'} (${ident?.origin || 'Arcana'})
Atributos Físicos: Força ${attrs.physical?.strength || 0}, Destreza ${attrs.physical?.dexterity || 0}, Agilidade ${attrs.physical?.agility || 0}, Constituição ${attrs.physical?.constitution || 0}
Atributos Mentais: Inteligência ${attrs.mental?.intelligence || 0}, Percepção ${attrs.mental?.perception || 0}, Raciocínio ${attrs.mental?.reasoning || 0}, Sabedoria ${attrs.mental?.wisdom || 0}
Atributos Sociais: Empatia ${attrs.social?.empathy || 0}, Manipulação ${attrs.social?.manipulation || 0}, Expressão ${attrs.social?.expression || 0}, Resiliência ${attrs.social?.resilience || 0}
Domínios Elementais: Fogo (${domains.fire || 0}), Água (${domains.water || 0}), Terra (${domains.earth || 0}), Ar (${domains.air || 0}), Ânima (${domains.anima || 0})
Fluxo: ${characterData.spiritus?.fluxo || 0}, Patrono: ${characterData.spiritus?.patrono || 0}`;
  };

  // Call AI Forge endpoint
  const handleForgeAbility = async (customPrompt?: string, actionOverride?: string) => {
    if(readonly||!isAiForgeOpen)return;
    const controller=forgeSlot.begin();setForgeError('');setForgedResult(null);
    const finalPrompt = customPrompt !== undefined ? customPrompt : forgePrompt;
    const finalAction = actionOverride || (refiningAbility ? 'refine' : 'create');

    setIsForging(true);
    setArcaneMsgIndex(0);

    const savedProvider = readLocal('arcana_aurora_provider');
    const provider = savedProvider === 'groq' ? 'groq' : 'gemini';
    const geminiKey = readLocal('arcana_aurora_gemini_key') || '';
    const groqKey = readLocal('arcana_aurora_groq_key') || '';
    const effectiveKey = provider === 'groq' ? groqKey : geminiKey;

    try {
      const res = await fetch('/api/aurora/forge-ability', {
        signal:controller.signal,method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: finalPrompt || (refiningAbility ? refiningAbility.name : 'Poder elemental balanceado'),
          action: finalAction,
          characterContext: getCharacterContextString(),
          currentAbility: refiningAbility,
          categoryPreference: forgeCategory,
          costPreference: forgeCostPreference,
          powerLevel: forgePowerLevel,
          provider,
          apiKey: effectiveKey
        })
      });

      if (!res.ok) {
        throw new Error(`Erro na forja arcana (${res.status})`);
      }

      const json = await res.json();
      if(!forgeSlot.isCurrent(controller))return;
      if (json.success && json.ability) {
        setForgedResult(json.ability);
        setActiveVariantTab('main');
      } else {
        throw new Error(json.error || 'Falha ao forjar habilidade');
      }
    } catch (err: any) {
      if(forgeSlot.isCurrent(controller))setForgeError(err instanceof Error?err.message:'Falha ao forjar habilidade.');
    } finally {
      if(forgeSlot.isCurrent(controller))setIsForging(false);
    }
  };

  // Get active variant or main ability
  const currentDisplayedAbility = () => {
    if (!forgedResult) return null;
    if (activeVariantTab === 'main') {
      return {
        name: forgedResult.name,
        cost: forgedResult.cost,
        mechanic: forgedResult.mechanic,
        description: forgedResult.description
      };
    }
    const variant = forgedResult.variants?.[activeVariantTab];
    if (variant) {
      return {
        name: variant.name || `${forgedResult.name} (Variante)`,
        cost: variant.cost || forgedResult.cost,
        mechanic: variant.mechanic || forgedResult.mechanic,
        description: variant.description || forgedResult.description
      };
    }
    return {
      name: forgedResult.name,
      cost: forgedResult.cost,
      mechanic: forgedResult.mechanic,
      description: forgedResult.description
    };
  };

  // Apply forged ability directly to sheet
  const handleApplyForgedAbility = () => {
    if(readonly||isForging)return;
    const disp = currentDisplayedAbility();
    if (!disp) return;

    if (refiningAbility && update) {
      const live=data.find(a=>a.id===refiningAbility.id);
      if(!live||JSON.stringify(live)!==JSON.stringify(refiningAbility)){setForgeError('A habilidade foi alterada durante a forja. Reabra a edição para não sobrescrever mudanças.');return}
      update({
        ...live,
        name: disp.name,
        cost: disp.cost,
        mechanic: disp.mechanic,
        description: disp.description,
        tags: refiningAbility.tags?.length ? refiningAbility.tags : (forgedResult?.category ? [forgedResult.category] : [])
      },abilityFingerprint(live));
      setSelectedAbility({
        ...refiningAbility,
        name: disp.name,
        cost: disp.cost,
        mechanic: disp.mechanic,
        description: disp.description,
        tags: refiningAbility.tags?.length ? refiningAbility.tags : (forgedResult?.category ? [forgedResult.category] : [])
      });
    } else {
      add({
        name: disp.name,
        cost: disp.cost,
        mechanic: disp.mechanic,
        description: disp.description,
        tags: forgedResult?.category ? [forgedResult.category] : [],
        selected: true
      });
    }

    setIsAiForgeOpen(false);
    setRefiningAbility(null);
  };

  // Copy forged ability to manual form for manual fine-tuning
  const handleCopyToManualForm=()=>{
    if(readonly||isForging)return;
    const disp=currentDisplayedAbility();if(!disp)return;
    if(abilityDrafts.read(preferenceScope,null)){setForgeError('Já existe um rascunho de criação. Abra a nova habilidade e exporte ou descarte o rascunho antes de copiar.');return}
    openAbilityForm(undefined,{...disp,inTraining:false,tags:forgedResult?.category?[forgedResult.category]:[]});
    setIsAiForgeOpen(false);setRefiningAbility(null);
  };

  // Filter abilities that should appear on the profile card (selected !== false)
  const profileAbilities = data.filter(a => a.selected !== false);
  const trainingCount = data.filter(a => checkIsTraining(a)).length;
  const availableManagerTags = Array.from(
    new Set([
      ...ABILITY_TAG_PRESETS,
      ...data.flatMap((a) => (Array.isArray(a.tags) ? a.tags : [])).filter(Boolean)
    ])
  );

  const filteredManagerAbilities = data.filter(a => {
    if (managerTagFilter !== 'all') {
      const abilityTags = Array.isArray(a.tags) ? a.tags : [];
      if (!abilityTags.some((t) => t.toLowerCase() === managerTagFilter.toLowerCase())) {
        return false;
      }
    }
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      a.name.toLowerCase().includes(term) ||
      (a.mechanic && a.mechanic.toLowerCase().includes(term)) ||
      (a.cost && a.cost.toLowerCase().includes(term)) ||
      (a.description && a.description.toLowerCase().includes(term)) ||
      (Array.isArray(a.tags) && a.tags.some((t) => t.toLowerCase().includes(term)))
    );
  });

  return (
    <div className="flex flex-col gap-3.5">
      {/* Top Action Bar (apenas criação / forja rápida quando editável) */}
      {!readonly && (
        <div className="flex flex-wrap items-center justify-end gap-2">
          {isGamemaster && (
            <button
              type="button"
              onClick={() => {
                setRefiningAbility(null);
                setForgePrompt('');
                setIsAiForgeOpen(true);
              }}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-violet-600/40 via-fuchsia-600/40 to-pink-600/30 hover:from-violet-600/60 hover:to-pink-600/50 border border-fuchsia-400/50 hover:border-fuchsia-400 text-fuchsia-200 font-bold text-[10px] uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer shadow-[0_0_15px_rgba(232,121,249,0.2)] active:scale-95"
              title="Criar habilidades especiais personalizadas com IA inteligente (Game Master)"
            >
              <Sparkles size={12} className="text-fuchsia-300" />
              <span>Forjar com IA</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              openAbilityForm();
            }}
            className="px-3 py-1.5 rounded-xl bg-fuchsia-600/20 hover:bg-fuchsia-600/35 border border-fuchsia-500/40 text-fuchsia-200 font-bold text-[10px] uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer shadow-[0_0_12px_rgba(232,121,249,0.15)] active:scale-95"
          >
            <Plus size={13} />
            <span>Nova Habilidade</span>
          </button>
        </div>
      )}

      {/* Main Profile View: Displays selected abilities */}
      {profileAbilities.length > 0 ? (
        <div className="flex flex-col gap-3">
          {profileAbilities.map((ability) => {
            const isTraining = checkIsTraining(ability);
            const abilityTags = Array.isArray(ability.tags) ? ability.tags.filter(Boolean) : [];
            return (
              <div 
                key={ability.id} 
                onClick={() => {
                  if (!readonly) {
                    handleStartEdit(ability);
                  } else {
                    setSelectedAbility(ability);
                  }
                }}
                title={!readonly ? 'Clique para editar esta habilidade' : 'Clique para ver detalhes'}
                className={`relative rounded-2xl p-4 flex flex-col gap-1.5 transition-all duration-300 cursor-pointer group shadow-sm ${
                  isTraining
                    ? 'bg-neutral-900/40 border border-neutral-700/50 hover:border-neutral-500/60 shadow-[0_0_12px_rgba(0,0,0,0.4)]'
                    : 'bg-white/[0.015] border border-fuchsia-500/20 hover:border-fuchsia-500/50 hover:shadow-[0_0_15px_rgba(232,121,249,0.1)]'
                }`}
              >
                {!readonly && (
                  <button
                    type="button"
                    onClick={(e) => { 
                      e.stopPropagation(); 
                      toggleSelect(ability.id); 
                    }}
                    className="absolute top-3.5 right-3.5 text-white/30 hover:text-rose-400 transition-colors cursor-pointer p-1"
                    title="Ocultar do perfil"
                  >
                    <EyeOff size={14} />
                  </button>
                )}
                <h4 className={`font-medium text-sm pr-8 tracking-wide transition-colors flex flex-wrap items-center gap-2 ${
                  isTraining
                    ? 'text-neutral-300 group-hover:text-neutral-100'
                    : 'text-fuchsia-400 drop-shadow-[0_0_8px_rgba(232,121,249,0.4)] group-hover:text-fuchsia-300'
                }`}>
                  <span>{ability.name}</span>
                  {isTraining && (
                    <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 font-semibold">
                      · Em Treinamento
                    </span>
                  )}
                </h4>
                {(ability.cost || abilityTags.length > 0) && (
                  <div className={`text-[10px] font-bold tracking-widest uppercase flex flex-wrap items-center gap-x-2 gap-y-0.5 ${
                    isTraining ? 'text-neutral-400 font-mono' : 'text-fuchsia-300/90'
                  }`}>
                    {ability.cost && <span>Custo: {ability.cost}</span>}
                    {ability.cost && abilityTags.length > 0 && (
                      <span className="text-white/25" aria-hidden="true">·</span>
                    )}
                    {abilityTags.length > 0 && (
                      <span className="text-violet-300/80 font-semibold">
                        {abilityTags.join(' · ')}
                      </span>
                    )}
                  </div>
                )}
                {ability.mechanic && (
                  <p className={`text-xs mt-1 leading-relaxed ${isTraining ? 'text-neutral-400' : 'text-white/70'}`}>
                    <span className="text-white/40 uppercase tracking-widest text-[10px] mr-2 font-semibold">Mecânica:</span> 
                    {ability.mechanic}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div 
          onClick={() => setIsManagerOpen(true)}
          className="p-8 border border-white/10 border-dashed rounded-2xl bg-white/[0.01] flex flex-col items-center justify-center gap-2.5 text-center cursor-pointer hover:bg-white/[0.03] hover:border-fuchsia-500/30 transition-all group"
        >
          <Zap size={24} className="text-fuchsia-400/40 group-hover:text-fuchsia-400 transition-colors" />
          <p className="text-xs text-white/60 font-medium">
            Nenhuma habilidade selecionada para exibição no perfil.
          </p>
          <span className="text-[10px] uppercase font-bold tracking-wider text-fuchsia-300 bg-fuchsia-500/15 px-3 py-1 rounded-lg border border-fuchsia-500/30">
            Abrir Grimório para selecionar ou criar
          </span>
        </div>
      )}

      {/* Barra Inferior do Grimório (estética unificada com Armazém & Depósito) */}
      <SectionVaultBar
        id="hab-grimorio"
        theme="fuchsia"
        icon={<BookOpen size={16} />}
        title="Grimório"
        meta={
          <>
            <span>{profileAbilities.length} de {data.length}</span>
            {trainingCount > 0 && (
              <span className="text-white/45" title="Habilidades em treinamento">
                {' '}· {trainingCount} em treino
              </span>
            )}
          </>
        }
        onClick={() => setIsManagerOpen(true)}
        titleAttr="Abrir Grimório para gerenciar habilidades"
      />

    {/* Special Ability Detail Modal */}
    {selectedAbility && (
      <Modal
        isOpen={!!selectedAbility}
        onClose={() => setSelectedAbility(null)}
        title={selectedAbility.name}
        subtitle={
          checkIsTraining(selectedAbility)
            ? `Habilidade em Treinamento${selectedAbility.cost ? ` • Custo: ${selectedAbility.cost}` : ''}`
            : (selectedAbility.cost ? `Custo: ${selectedAbility.cost}` : undefined)
        }
        icon={<Zap size={20} className={checkIsTraining(selectedAbility) ? 'text-neutral-400' : 'text-fuchsia-400'} />}
        theme={checkIsTraining(selectedAbility) ? 'violet' : 'amber'}
        maxWidth="md"
        footer={
            !readonly ? (
              <div className="flex items-center justify-between w-full">
                <button
                  type="button"
                  onClick={() => {
                    setRefiningAbility(selectedAbility);
                    setForgePrompt(`Aprimorar e balancear: ${selectedAbility.name}`);
                    setIsAiForgeOpen(true);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-violet-600/30 to-fuchsia-600/30 hover:from-violet-600/50 hover:to-fuchsia-600/50 border border-fuchsia-400/40 text-fuchsia-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm transition-all"
                  title="Aprimorar formulação de regras e balancear custos com IA"
                >
                  <Sparkles size={13} className="text-fuchsia-300" />
                  <span>Aprimorar com IA</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedAbility(null)}
                  className="px-3.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/75 text-xs font-semibold cursor-pointer transition-colors"
                >
                  Fechar
                </button>
              </div>
            ) : undefined
          }
        >
          <div className="flex flex-col gap-4">
            {Array.isArray(selectedAbility.tags) && selectedAbility.tags.length > 0 && (
              <div className="text-[11px] uppercase tracking-wider font-semibold text-violet-300/85">
                {selectedAbility.tags.join(' · ')}
              </div>
            )}
            {selectedAbility.mechanic && (
              <div className="flex flex-col gap-1.5 p-3.5 rounded-xl bg-white/[0.02] border border-white/5">
                <span className="text-[10px] text-amber-400/80 uppercase tracking-widest font-bold">Mecânica de Jogo</span>
                <p className="text-sm text-white/90 leading-relaxed">{selectedAbility.mechanic}</p>
              </div>
            )}
            {selectedAbility.description && (
              <div className="flex flex-col gap-1.5 p-3.5 rounded-xl bg-white/[0.02] border border-white/5">
                <span className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Detalhes & Lore</span>
                <p className="text-sm text-white/70 font-light leading-relaxed whitespace-pre-wrap">{selectedAbility.description}</p>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* ========================================================================= */}
      {/* FORJA ARCANA DE HABILIDADES COM IA MODAL                                    */}
      {/* ========================================================================= */}
      <Modal
        isOpen={isAiForgeOpen&&!readonly}
        onClose={() => {
          setIsAiForgeOpen(false);
          setRefiningAbility(null);
        }}
        title={refiningAbility ? `Aprimorar: ${refiningAbility.name}` : "Forja Arcana de Habilidades (IA)"}
        subtitle="Crie poderes balanceados com custos em Mana ou Natureza, mecânica de dados e variantes táticas"
        icon={<Sparkles size={20} className="text-fuchsia-400" />}
        theme="violet"
        maxWidth="2xl"
      >
        <div className="flex flex-col gap-4 text-xs">
          {/* Context Banner */}
          {characterData && (
            <div className="bg-fuchsia-950/20 border border-fuchsia-500/25 rounded-xl p-2.5 px-3 flex items-center justify-between text-[11px] text-fuchsia-200/80">
              <span className="flex items-center gap-1.5">
                <Wand2 size={13} className="text-fuchsia-400 shrink-0" />
                <span>Sintonizado com: <strong>{characterData.identity?.name || 'Aventureiro'}</strong> ({characterData.identity?.origin || 'Arcana'})</span>
              </span>
              <span className="text-[10px] text-white/40 font-mono">IA Grounded no Sistema Arcana</span>
            </div>
          )}

          {/* Quick Concept Archetype Chips */}
          <div className="flex flex-col gap-1.5">
            <span className="text-[10px] uppercase font-bold text-white/50 tracking-wider">
              Inspirações Rápidas de Arquétipo:
            </span>
            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
              {ARCHETYPE_CHIPS.map((chip, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setForgePrompt(chip.prompt);
                    handleForgeAbility(chip.prompt);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white/[0.03] hover:bg-fuchsia-500/20 border border-white/10 hover:border-fuchsia-400/40 text-[11px] text-white/70 hover:text-white transition-all cursor-pointer whitespace-nowrap active:scale-95"
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          {/* Input Concept Field */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-semibold text-white/80 flex items-center justify-between">
              <span>Conceito, Tema ou Ideia da Habilidade:</span>
              <span className="text-[10px] text-white/40 font-normal">Ex: golpe psíquico, névoa congelante, escudo sônico...</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={forgePrompt}
                onChange={(e) => setForgePrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleForgeAbility();
                  }
                }}
                placeholder="Descreva o poder desejado ou clique em um arquétipo acima..."
                className="flex-1 bg-black/60 border border-white/15 focus:border-fuchsia-400 rounded-xl px-3.5 py-2 text-white placeholder:text-white/25 text-xs outline-none transition-all shadow-inner"
              />
              <button
                type="button"
                disabled={isForging}
                onClick={() => handleForgeAbility()}
                className="px-4 py-2 bg-gradient-to-r from-fuchsia-600 to-violet-600 hover:from-fuchsia-500 hover:to-violet-500 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-[0_0_15px_rgba(232,121,249,0.35)] shrink-0 disabled:opacity-50 active:scale-95"
              >
                {isForging ? (
                  <RefreshCw size={13} className="animate-spin" />
                ) : (
                  <Sparkles size={13} />
                )}
                <span>{refiningAbility ? 'Aprimorar' : 'Forjar'}</span>
              </button>
            </div>
          </div>

          {/* Optional Filters / Tuning */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 bg-black/40 p-2.5 rounded-xl border border-white/5 text-[11px]">
            <div>
              <span className="text-white/40 block mb-1 uppercase text-[9px] font-bold">Categoria:</span>
              <select
                value={forgeCategory}
                onChange={(e) => setForgeCategory(e.target.value)}
                className="w-full bg-[#0a0618] border border-white/10 rounded-lg px-2 py-1 text-white text-xs focus:outline-none focus:border-fuchsia-400 cursor-pointer"
              >
                <option value="any">Automático / Qualquer</option>
                <option value="Ofensiva">Ofensiva (Dano / Ataque)</option>
                <option value="Defensiva">Defensiva (Escudos / Bloqueio)</option>
                <option value="Suporte">Suporte & Buffs</option>
                <option value="Utilitária">Utilitária & Exploração</option>
                <option value="Elemental">Elemental (Domínios)</option>
                <option value="Espiritual">Espiritual (Fluxo/Patrono)</option>
              </select>
            </div>

            <div>
              <span className="text-white/40 block mb-1 uppercase text-[9px] font-bold">Tipo de Custo:</span>
              <select
                value={forgeCostPreference}
                onChange={(e) => setForgeCostPreference(e.target.value)}
                className="w-full bg-[#0a0618] border border-white/10 rounded-lg px-2 py-1 text-white text-xs focus:outline-none focus:border-fuchsia-400 cursor-pointer"
              >
                <option value="any">Balanceado Automático</option>
                <option value="mana_mental">Mana Mental (Foco)</option>
                <option value="mana_fisica">Mana Físico (Vigor)</option>
                <option value="mana_social">Mana Social (Presença)</option>
                <option value="natureza">Natureza Elemental</option>
              </select>
            </div>

            <div>
              <span className="text-white/40 block mb-1 uppercase text-[9px] font-bold">Nível de Poder:</span>
              <select
                value={forgePowerLevel}
                onChange={(e) => setForgePowerLevel(e.target.value)}
                className="w-full bg-[#0a0618] border border-white/10 rounded-lg px-2 py-1 text-white text-xs focus:outline-none focus:border-fuchsia-400 cursor-pointer"
              >
                <option value="Iniciante">Iniciante (Baixo Custo)</option>
                <option value="Equilibrado">Equilibrado (Padrão)</option>
                <option value="Heroico">Heroico (Alto Custo / Devastador)</option>
              </select>
            </div>
          </div>

          {forgeError&&<p role="alert" className="text-rose-300">{forgeError}</p>}
          {/* Loading Arcane State */}
          {isForging && (
            <div className="py-8 px-4 flex flex-col items-center justify-center gap-3 bg-fuchsia-950/15 border border-fuchsia-500/20 rounded-2xl animate-pulse">
              <div className="relative">
                <Sparkles size={28} className="text-fuchsia-400 animate-spin" />
                <div className="absolute inset-0 blur-md bg-fuchsia-500/50 animate-ping" />
              </div>
              <p className="text-fuchsia-300 font-medium text-xs text-center">
                {ARCANE_MESSAGES[arcaneMsgIndex]}
              </p>
              <span className="text-[10px] text-white/40 font-mono">Grounding nas regras matemáticas do Arcana...</span>
            </div>
          )}

          {/* Forged Result Preview & Variant Tabs */}
          {!isForging && forgedResult && (
            <div className="flex flex-col gap-3 animate-in fade-in zoom-in-95 duration-200">
              {/* Variant Switcher Pills */}
              <div className="flex items-center gap-1.5 p-1 bg-black/60 border border-white/10 rounded-xl overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setActiveVariantTab('main')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                    activeVariantTab === 'main'
                      ? 'bg-fuchsia-600 text-white shadow-[0_0_10px_rgba(232,121,249,0.4)]'
                      : 'text-white/50 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Sparkles size={11} />
                  <span>Versão Principal</span>
                </button>

                {forgedResult.variants?.[0] && (
                  <button
                    type="button"
                    onClick={() => setActiveVariantTab(0)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                      activeVariantTab === 0
                        ? 'bg-cyan-600 text-white shadow-[0_0_10px_rgba(6,182,212,0.4)]'
                        : 'text-white/50 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Zap size={11} />
                    <span>Variante Rápida</span>
                  </button>
                )}

                {forgedResult.variants?.[1] && (
                  <button
                    type="button"
                    onClick={() => setActiveVariantTab(1)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                      activeVariantTab === 1
                        ? 'bg-amber-600 text-white shadow-[0_0_10px_rgba(245,158,11,0.4)]'
                        : 'text-white/50 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Flame size={11} />
                    <span>Variante Potencializada</span>
                  </button>
                )}
              </div>

              {/* Displayed Ability Card */}
              {(() => {
                const disp = currentDisplayedAbility();
                if (!disp) return null;

                return (
                  <div className="bg-gradient-to-b from-white/[0.04] to-transparent border border-fuchsia-500/40 rounded-2xl p-4 flex flex-col gap-3 shadow-[0_0_20px_rgba(232,121,249,0.15)] relative overflow-hidden">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-base font-bold text-fuchsia-300 drop-shadow-[0_0_8px_rgba(232,121,249,0.5)]">
                            {disp.name}
                          </h4>
                          {forgedResult.category && (
                            <span className="text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30 font-bold">
                              {forgedResult.category}
                            </span>
                          )}
                        </div>
                        {disp.cost && (
                          <div className="mt-1 flex items-center gap-2">
                            <span className="text-[11px] font-mono font-bold text-amber-300 bg-amber-500/10 border border-amber-400/30 px-2 py-0.5 rounded">
                              Custo: {disp.cost}
                            </span>
                            {forgedResult.powerLevel && (
                              <span className="text-[10px] text-white/50">
                                Nível: {forgedResult.powerLevel}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const textToCopy = `${disp.name}\nCusto: ${disp.cost}\nMecânica: ${disp.mechanic}\nDescrição: ${disp.description}`;
                          void navigator.clipboard.writeText(textToCopy).then(()=>{setCopiedSuccess(true);if(copiedTimer.current)clearTimeout(copiedTimer.current);copiedTimer.current=setTimeout(()=>setCopiedSuccess(false),2000)}).catch(()=>setForgeError('Não foi possível copiar o texto.'));
                        }}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/40 hover:text-white transition-all cursor-pointer"
                        title="Copiar texto da habilidade"
                      >
                        {copiedSuccess ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                      </button>
                    </div>

                    {/* Mechanics */}
                    <div className="p-3 rounded-xl bg-black/50 border border-white/10 flex flex-col gap-1">
                      <span className="text-[10px] uppercase font-bold text-cyan-400/90 tracking-wider flex items-center gap-1">
                        <Zap size={11} />
                        Mecânica & Teste de Jogo
                      </span>
                      <p className="text-xs text-white/90 leading-relaxed font-sans">
                        {disp.mechanic}
                      </p>
                    </div>

                    {/* Description & Lore */}
                    <div className="p-3 rounded-xl bg-black/40 border border-white/5 flex flex-col gap-1">
                      <span className="text-[10px] uppercase font-bold text-white/40 tracking-wider">
                        Manifestação & Narrativa
                      </span>
                      <p className="text-xs text-white/70 font-light leading-relaxed whitespace-pre-wrap">
                        {disp.description}
                      </p>
                    </div>

                    {/* Synergy Note */}
                    {forgedResult.synergy && (
                      <div className="p-2 px-3 rounded-lg bg-violet-950/30 border border-violet-500/20 text-[11px] text-violet-300 flex items-center gap-2">
                        <Info size={13} className="text-violet-400 shrink-0" />
                        <span><strong>Sinergia:</strong> {forgedResult.synergy}</span>
                      </div>
                    )}

                    {/* Action Buttons for applying or editing */}
                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10 mt-1">
                      <button
                        type="button"
                        onClick={handleCopyToManualForm}
                        className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white text-xs font-semibold transition-all cursor-pointer"
                      >
                        Ajustar Manualmente
                      </button>
                      <button
                        type="button"
                        onClick={handleApplyForgedAbility}
                        className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-[0_0_15px_rgba(16,185,129,0.35)] flex items-center gap-1.5 cursor-pointer transition-all active:scale-95"
                      >
                        <Check size={14} />
                        <span>{refiningAbility ? 'Atualizar Habilidade' : 'Adicionar à Ficha'}</span>
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      </Modal>

      {/* Grimório Selector & Manager Panel Modal */}
      <Modal
        isOpen={isManagerOpen}
        onClose={() => setIsManagerOpen(false)}
        title="Grimório de Habilidades"
        subtitle="Clique no ícone de olho para exibir ou ocultar habilidades no perfil"
        icon={<BookOpen size={20} />}
        theme="violet"
        maxWidth="2xl"
        footer={
          <div className="flex items-center justify-between w-full gap-2">
            <span className="text-[11px] text-white/45 font-mono tabular-nums">
              {profileAbilities.length} de {data.length} no perfil
              {trainingCount > 0 ? ` · ${trainingCount} em treinamento` : ''}
            </span>
            {!readonly && (
              <button
                type="button"
                onClick={() => {
                  openAbilityForm();
                }}
                className="px-4 py-2 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer shadow-[0_0_14px_rgba(232,121,249,0.3)] active:scale-95"
              >
                <Plus size={14} />
                <span>Nova Habilidade</span>
              </button>
            )}
          </div>
        }
      >
        <div className="flex flex-col gap-4">
          {/* Header Controls, Search & Tag Filter */}
          <div className="flex flex-col gap-2.5 bg-black/40 p-3 rounded-2xl border border-white/5">
            <div className="flex flex-col sm:flex-row gap-2.5 items-center justify-between">
              <input
                type="text"
                placeholder="Buscar habilidade por nome, tag, mecânica ou custo..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full sm:flex-1 bg-black/60 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-fuchsia-500/50"
              />

              {!readonly && isGamemaster && (
                <button
                  type="button"
                  onClick={() => {
                    setRefiningAbility(null);
                    setForgePrompt('');
                    setIsAiForgeOpen(true);
                  }}
                  className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-gradient-to-r from-violet-600/40 to-fuchsia-600/40 hover:from-violet-600/60 hover:to-fuchsia-600/60 border border-fuchsia-400/40 text-fuchsia-200 font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm active:scale-95 shrink-0"
                  title="Forjar habilidade completa com IA (Game Master)"
                >
                  <Sparkles size={13} className="text-fuchsia-300" />
                  <span>Forjar com IA</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setManagerTagFilter('all')}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                  managerTagFilter === 'all'
                    ? 'bg-fuchsia-500/20 border-fuchsia-400/50 text-fuchsia-200'
                    : 'bg-white/[0.02] border-white/10 text-white/50 hover:text-white'
                }`}
              >
                Todas
              </button>
              {availableManagerTags.map((tag) => {
                const isActiveTag = managerTagFilter.toLowerCase() === tag.toLowerCase();
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setManagerTagFilter(isActiveTag ? 'all' : tag)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                      isActiveTag
                        ? 'bg-violet-500/25 border-violet-400/60 text-violet-200'
                        : 'bg-white/[0.02] border-white/10 text-white/50 hover:text-white'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* List of ALL Abilities in Manager Panel with Toggle Click Selection */}
          <div className="flex flex-col gap-3 max-h-[50vh] overflow-y-auto pr-1 custom-scrollbar">
            {filteredManagerAbilities.length > 0 ? (
              filteredManagerAbilities.map((ability) => {
                const isSelected = ability.selected !== false;
                const isTraining = checkIsTraining(ability);
                const abilityTags = Array.isArray(ability.tags) ? ability.tags.filter(Boolean) : [];

                return (
                  <div
                    key={ability.id}
                    onClick={() => toggleSelect(ability.id)}
                    className={`relative p-4 rounded-2xl border transition-all duration-200 cursor-pointer select-none flex items-start justify-between gap-3 ${
                      isSelected
                        ? isTraining
                          ? 'bg-neutral-900/50 border-neutral-600/70 shadow-[0_0_12px_rgba(0,0,0,0.5)]'
                          : 'bg-fuchsia-950/20 border-fuchsia-400/60 shadow-[0_0_15px_rgba(232,121,249,0.15)]'
                        : 'bg-white/[0.01] border-white/10 hover:border-white/25 text-white/50 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <div className="flex flex-col gap-1 flex-1 pr-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className={`font-bold text-sm tracking-wide ${
                          isSelected
                            ? isTraining
                              ? 'text-neutral-300'
                              : 'text-fuchsia-300 drop-shadow-[0_0_6px_rgba(232,121,249,0.4)]'
                            : 'text-white/70'
                        }`}>
                          {ability.name}
                        </h4>
                        {isTraining && (
                          <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 font-semibold">
                            · Em Treinamento
                          </span>
                        )}
                      </div>

                      {(ability.cost || abilityTags.length > 0) && (
                        <div className="text-[10px] font-mono font-semibold text-fuchsia-300/85 flex flex-wrap items-center gap-x-2">
                          {ability.cost && <span>{ability.cost}</span>}
                          {ability.cost && abilityTags.length > 0 && (
                            <span className="text-white/25" aria-hidden="true">·</span>
                          )}
                          {abilityTags.length > 0 && (
                            <span className="text-violet-300/85 uppercase tracking-wider">
                              {abilityTags.join(' · ')}
                            </span>
                          )}
                        </div>
                      )}

                      {ability.mechanic && (
                        <p className="text-xs text-white/65 leading-relaxed">
                          <span className="text-white/30 uppercase text-[9px] mr-1 font-semibold">Mecânica:</span>
                          {ability.mechanic}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {/* Selection Toggle Icon Button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSelect(ability.id);
                        }}
                        className={`w-8 h-8 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-fuchsia-500/20 border-fuchsia-400/50 text-fuchsia-300 hover:bg-fuchsia-500/30 shadow-[0_0_10px_rgba(232,121,249,0.2)]'
                            : 'bg-white/5 border-white/10 text-white/35 hover:text-white/80 hover:border-white/25'
                        }`}
                        title={isSelected ? 'Visível no perfil (clique para ocultar)' : 'Oculta do perfil (clique para exibir)'}
                      >
                        {isSelected ? <Eye size={15} /> : <EyeOff size={15} />}
                      </button>

                      {/* Edit Button in Edit Mode */}
                      {!readonly && (
                        <button
                          type="button"
                          onClick={(e) => handleStartEdit(ability, e)}
                          className="w-8 h-8 rounded-xl bg-white/5 hover:bg-fuchsia-500/20 text-white/40 hover:text-fuchsia-300 flex items-center justify-center transition-colors cursor-pointer"
                          title="Editar habilidade"
                        >
                          <Pencil size={13} />
                        </button>
                      )}

                      {/* Remove Button in Edit Mode */}
                      {!readonly && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setConfirmDeleteAbility(ability);
                          }}
                          className="w-8 h-8 rounded-xl bg-white/5 hover:bg-rose-500/20 text-white/30 hover:text-rose-400 flex items-center justify-center transition-colors cursor-pointer"
                          title="Excluir habilidade definitivamente"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="py-8 text-center text-white/40 text-xs">
                Nenhuma habilidade encontrada{searchTerm ? ` para "${searchTerm}"` : ''}.
              </div>
            )}
          </div>
        </div>
      </Modal>

      {/* Pop-up Dedicado para Criar ou Editar Habilidade Especial */}
      <Modal
        isOpen={isAddingOpen && !readonly}
        onClose={() => {
          setIsAddingOpen(false);
          setEditingAbilityId(null);
          resetAbilityForm();
        }}
        title={editingAbilityId ? `Editar: ${newAbility.name || 'Habilidade Especial'}` : 'Nova Habilidade Especial'}
        subtitle="Edite nome, custo, tags, mecânica de regras, narrativa ou estado de treinamento"
        icon={<Pencil size={18} className="text-fuchsia-400" />}
        theme="violet"
        maxWidth="lg"
        footer={
          <div className="flex items-center justify-between w-full gap-2">
            <div className="flex items-center gap-2">
              {editingAbilityId && (() => {
                const targetAbility = data.find((a) => a.id === editingAbilityId);
                if (!targetAbility) return null;
                return (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAddingOpen(false);
                        setConfirmDeleteAbility(targetAbility);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Trash2 size={13} />
                      <span>Excluir</span>
                    </button>
                    {isGamemaster && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddingOpen(false);
                          setRefiningAbility(targetAbility);
                          setForgePrompt(`Aprimorar e balancear: ${targetAbility.name}`);
                          setIsAiForgeOpen(true);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-violet-600/30 to-fuchsia-600/30 hover:from-violet-600/50 hover:to-fuchsia-600/50 border border-fuchsia-400/40 text-fuchsia-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all"
                      >
                        <Sparkles size={13} className="text-fuchsia-300" />
                        <span className="hidden sm:inline">Aprimorar com IA</span>
                      </button>
                    )}
                  </>
                );
              })()}
            </div>
            <div className="flex items-center gap-2 ml-auto">
              <button type="button" onClick={()=>setDiscardOpen(true)} className="text-xs underline text-amber-300">Descartar rascunho</button>
              <button
                type="button"
                onClick={() => {
                  setIsAddingOpen(false);
                  setEditingAbilityId(null);
                  resetAbilityForm();
                }}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white/70 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={readonly||!newAbility.name.trim()||Boolean(pendingAbility)}
                onClick={handleSave}
                className="px-5 py-2 bg-fuchsia-600 hover:bg-fuchsia-500 disabled:opacity-40 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-[0_0_12px_rgba(232,121,249,0.3)]"
              >
                Salvar
              </button>
            </div>
          </div>
        }
      >
        <div className="flex flex-col gap-3.5">
          <FormDraftNotice status={draftStatus} onExport={()=>downloadFormDraft(abilityDrafts.versions(preferenceScope,editingAbilityId),'aurora-habilidade-rascunhos.json')}/>
          {formError&&<p role="alert" className="text-rose-300">{formError}</p>}
          {suggestError&&<p role="alert" className="text-rose-300">{suggestError}</p>}
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider font-bold text-white/50">
              Dados da Habilidade
            </span>
            <button
              type="button"
              disabled={isSuggestingFields}
              onClick={handleSuggestFields}
              className="px-2.5 py-1 rounded-lg bg-fuchsia-500/20 hover:bg-fuchsia-500/30 border border-fuchsia-400/40 text-fuchsia-200 text-[11px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
              title="Completar os campos faltantes automaticamente com a IA"
            >
              {isSuggestingFields ? (
                <Loader2 size={11} className="animate-spin text-fuchsia-300" />
              ) : (
                <Wand2 size={11} className="text-fuchsia-300" />
              )}
              <span>{isSuggestingFields ? 'Sugerindo...' : 'Sugerir com IA'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/45 font-semibold">Nome</label>
              <input
                type="text"
                placeholder="Nome da habilidade"
                value={newAbility.name}
                onChange={(e) => setNewAbility({ ...newAbility, name: e.target.value })}
                className="bg-black/60 border border-white/15 rounded-xl px-3 py-2.5 text-white text-xs focus:outline-none focus:border-fuchsia-500 transition-colors placeholder:text-white/25"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/45 font-semibold">Custo</label>
              <input
                type="text"
                placeholder="Ex: 2 Mana Física, 3 Ticks"
                value={newAbility.cost}
                onChange={(e) => setNewAbility({ ...newAbility, cost: e.target.value })}
                className="bg-black/60 border border-white/15 rounded-xl px-3 py-2.5 text-white text-xs focus:outline-none focus:border-fuchsia-500 transition-colors placeholder:text-white/25"
              />
            </div>
          </div>

          {/* Tags da Habilidade */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] uppercase tracking-wider text-white/45 font-semibold flex items-center gap-1.5">
              <Tag size={11} className="text-fuchsia-400" />
              <span>Tags</span>
            </label>
            <div className="flex flex-wrap gap-1.5">
              {Array.from(new Set([...ABILITY_TAG_PRESETS, ...newAbility.tags])).map((tag) => {
                const active = newAbility.tags.some((t) => t.toLowerCase() === tag.toLowerCase());
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleToggleAbilityTag(tag)}
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-all cursor-pointer flex items-center gap-1 ${
                      active
                        ? 'bg-fuchsia-500/25 border-fuchsia-400/60 text-fuchsia-100'
                        : 'bg-white/[0.03] border-white/10 text-white/60 hover:text-white hover:bg-white/[0.06]'
                    }`}
                  >
                    {active && <Check size={10} />}
                    <span>{tag}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2 mt-0.5">
              <input
                type="text"
                placeholder="Adicionar tag personalizada (Enter)..."
                value={customTagInput}
                onChange={(e) => setCustomTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomTag();
                  }
                }}
                className="flex-1 bg-black/60 border border-white/10 focus:border-fuchsia-500 rounded-xl px-3 py-1.5 text-white text-xs outline-none placeholder:text-white/25"
              />
              <button
                type="button"
                onClick={handleAddCustomTag}
                disabled={!customTagInput.trim()}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-fuchsia-500/20 border border-white/10 text-xs font-semibold text-white/80 disabled:opacity-40 cursor-pointer transition-colors"
              >
                Adicionar
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] uppercase tracking-wider text-white/45 font-semibold">Mecânica de Jogo</label>
            <AutoGrowTextarea
              minRows={3}
              placeholder="Descreva regras, bônus, alcance, dano e testes..."
              value={newAbility.mechanic}
              onChange={(e) => setNewAbility({ ...newAbility, mechanic: e.target.value })}
              className="bg-black/60 border border-white/15 rounded-xl px-3 py-2.5 text-white text-xs focus:outline-none focus:border-fuchsia-500 transition-colors placeholder:text-white/25"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] uppercase tracking-wider text-white/45 font-semibold">Descrição & Narrativa</label>
            <AutoGrowTextarea
              minRows={4}
              placeholder="Manifestação visual, lore ou detalhes extras..."
              value={newAbility.description}
              onChange={(e) => setNewAbility({ ...newAbility, description: e.target.value })}
              className="bg-black/60 border border-white/15 rounded-xl px-3 py-2.5 text-white/85 text-xs focus:outline-none focus:border-fuchsia-500 transition-colors placeholder:text-white/25 font-light"
            />
          </div>

          <CosmicCheckbox
            theme="fuchsia"
            checked={Boolean(newAbility.inTraining)}
            onChange={(checked) => setNewAbility({ ...newAbility, inTraining: checked })}
            label={
              <span>
                Habilidade em Treinamento{' '}
                <span className="text-white/45 text-[11px] font-normal">
                  (não concluída, exibida em tom neutro)
                </span>
              </span>
            }
          />
        </div>
      </Modal>

      <ConfirmModal isOpen={discardOpen} onClose={()=>setDiscardOpen(false)} onConfirm={()=>{abilityDrafts.clear(preferenceScope,editingAbilityId);setDiscardOpen(false);setIsAddingOpen(false);setEditingAbilityId(null);resetAbilityForm()}} title="Descartar rascunho de habilidade" message="Somente o rascunho local selecionado será descartado; a ficha não será modificada." confirmLabel="Descartar"/>
      <ConfirmModal
        isOpen={!!confirmDeleteAbility}
        onClose={() => {setConfirmDeleteAbility(null);setDeleteError('')}}
        onConfirm={() => {
          if (!confirmDeleteAbility||readonly) return;
          if(abilityDrafts.status(preferenceScope,confirmDeleteAbility.id).count){setDeleteError('Há rascunhos desta habilidade. Abra a edição e exporte ou descarte antes de excluir.');return}
          if(!canEditAbility(data,confirmDeleteAbility.id,abilityFingerprint(confirmDeleteAbility))){setDeleteError('A habilidade mudou. Reabra a confirmação.');return}
          remove(confirmDeleteAbility.id,abilityFingerprint(confirmDeleteAbility));
          if (selectedAbility?.id === confirmDeleteAbility.id) {
            setSelectedAbility(null);
          }
          setConfirmDeleteAbility(null);
        }}
        title="Excluir Habilidade"
        itemName={confirmDeleteAbility?.name}
        message={<>{deleteError&&<p role="alert" className="text-rose-300">{deleteError}</p>}Tem certeza que deseja excluir definitivamente esta habilidade da ficha?</>}
        confirmLabel="Excluir"
      />
    </div>
  );
};
