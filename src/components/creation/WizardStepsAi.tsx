import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  Loader2,
  Package,
  RefreshCw,
  Scale,
  Shield,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { Ability, CharacterData, Trait } from '../../types';
import { BentoBox } from '../BentoBox';
import { Traits } from '../Traits';
import { Abilities } from '../Abilities';
import {
  SuggestedAbilityItem,
  SuggestedKitItem,
  SuggestedTraitItem,
  suggestCreationAbilities,
  suggestCreationKits,
  suggestCreationTraits,
} from '../../utils/creationAtlasContext';

// ============================================================================
// ETAPA 8 — VANTAGENS & DESVANTAGENS (BentoBox REAL + MODAL EXTRA ANEXO IA)
// ============================================================================
export const WizardStepTraitsAi: React.FC<{
  data: CharacterData;
  addTrait: (trait: Omit<Trait, 'id'>) => void;
  updateTrait: (trait: Trait) => void;
  removeTrait: (id: string) => void;
  cachedReading: string;
  cachedSuggestions: SuggestedTraitItem[];
  onCacheResults: (reading: string, items: SuggestedTraitItem[]) => void;
}> = ({
  data,
  addTrait,
  updateTrait,
  removeTrait,
  cachedReading,
  cachedSuggestions,
  onCacheResults,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSuggestions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await suggestCreationTraits(data);
      onCacheResults(res.characterReading || '', res.traits || []);
    } catch (err: any) {
      setError(err?.message || 'Falha ao consultar sugestões da IA.');
    } finally {
      setLoading(false);
    }
  }, [data, onCacheResults]);

  useEffect(() => {
    if (cachedSuggestions.length === 0 && !loading && !error) {
      void loadSuggestions();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const findExistingTrait = (s: SuggestedTraitItem) =>
    data.traits.find(
      (t) => t.name.trim().toLowerCase() === s.name.trim().toLowerCase() && t.type === s.type
    );

  const toggleSuggestedTrait = (s: SuggestedTraitItem) => {
    const existing = findExistingTrait(s);
    if (existing) {
      removeTrait(existing.id);
    } else {
      addTrait({
        name: s.name,
        type: s.type,
        value: s.value,
        description: s.description,
      });
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)] gap-5 items-start">
      {/* Card Real da Ficha: Vantagens & Desvantagens */}
      <BentoBox
        title="Vantagens & Desvantagens"
        titleClassName="text-violet-400"
        icon={<Scale size={15} className="text-violet-400 drop-shadow-[0_0_8px_rgba(167,139,250,0.5)]" />}
      >
        <Traits
          data={data.traits}
          add={addTrait}
          update={updateTrait}
          remove={removeTrait}
          readonly={false}
        />
      </BentoBox>

      {/* Modal Extra Anexo: Sugestões IA (Merits & Flaws + Atlas) */}
      <aside className="rounded-[2rem] bg-[#06040f]/95 border border-violet-500/35 shadow-[0_20px_60px_rgba(0,0,0,0.85),0_0_28px_rgba(167,139,250,0.14)] overflow-hidden flex flex-col">
        <div className="px-5 py-4 border-b border-white/10 bg-white/[0.02] flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-violet-500/15 border border-violet-400/35 flex items-center justify-center text-violet-300 shrink-0">
              <Sparkles size={15} />
            </div>
            <div className="min-w-0">
              <h3 className="text-[11px] font-bold uppercase tracking-widest text-violet-200 truncate">
                Anexo IA · Merits &amp; Flaws + Atlas
              </h3>
              <p className="text-[11px] text-white/50 truncate">
                Sugestões opcionais baseadas na ficha
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void loadSuggestions()}
            disabled={loading}
            className="px-2.5 py-1.5 rounded-xl bg-violet-500/20 hover:bg-violet-500/30 border border-violet-400/40 text-violet-200 text-[11px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 shrink-0"
          >
            {loading ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} />}
            <span>{cachedSuggestions.length > 0 ? 'Regenerar' : 'Sugerir'}</span>
          </button>
        </div>

        <div className="p-4 flex flex-col gap-3 max-h-[62vh] overflow-y-auto custom-scrollbar">
          {cachedReading && (
            <div className="rounded-xl border border-cyan-500/25 bg-cyan-500/8 px-3 py-2.5 text-[11px] text-cyan-100 leading-relaxed">
              <strong className="text-cyan-300">Leitura do Arquivista: </strong>
              {cachedReading}
            </div>
          )}

          {loading && (
            <div className="rounded-2xl border border-white/10 bg-black/40 p-6 flex items-center justify-center gap-2.5 text-xs text-violet-200">
              <Loader2 size={16} className="animate-spin text-violet-400" />
              <span>Consultando Atlas e cruzando atributos...</span>
            </div>
          )}

          {error && !loading && (
            <div className="rounded-2xl border border-rose-500/40 bg-rose-500/12 p-3.5 flex flex-col gap-2.5 text-xs text-rose-200">
              <div className="flex items-start gap-2">
                <AlertCircle size={15} className="text-rose-400 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={() => void loadSuggestions()}
                className="self-end px-3 py-1.5 rounded-lg bg-rose-500/25 hover:bg-rose-500/35 text-rose-100 font-bold cursor-pointer"
              >
                Tentar Novamente
              </button>
            </div>
          )}

          {!loading && cachedSuggestions.length > 0 && (
            <div className="flex flex-col gap-2.5">
              {cachedSuggestions.map((item) => {
                const added = Boolean(findExistingTrait(item));
                const isAdv = item.type === 'advantage';
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleSuggestedTrait(item)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col gap-1.5 ${
                      added
                        ? isAdv
                          ? 'bg-emerald-500/15 border-emerald-400/60 shadow-[0_0_16px_rgba(16,185,129,0.18)]'
                          : 'bg-rose-500/15 border-rose-400/60 shadow-[0_0_16px_rgba(244,63,94,0.18)]'
                        : 'bg-black/45 border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className={`text-[11px] font-mono font-bold ${
                            isAdv ? 'text-emerald-300' : 'text-rose-300'
                          }`}
                        >
                          {isAdv ? `+${item.value}` : `-${item.value}`}
                        </span>
                        <span className="text-xs font-bold text-white truncate">
                          {item.name}
                        </span>
                      </div>
                      <span
                        className={`text-[10px] font-bold flex items-center gap-1 shrink-0 ${
                          added
                            ? isAdv
                              ? 'text-emerald-300'
                              : 'text-rose-300'
                            : 'text-white/55'
                        }`}
                      >
                        {added ? (
                          <>
                            <Check size={12} />
                            <span>Na Ficha</span>
                          </>
                        ) : (
                          <span>+ Adicionar</span>
                        )}
                      </span>
                    </div>

                    {item.description && (
                      <p className="text-[11px] text-white/75 leading-relaxed">{item.description}</p>
                    )}
                    {item.rationale && (
                      <p className="text-[10px] text-amber-200/75 leading-snug pt-1 border-t border-white/8">
                        {item.rationale}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};

// ============================================================================
// ETAPA 9 — HABILIDADES ESPECIAIS (BentoBox REAL + MODAL EXTRA ANEXO IA)
// ============================================================================
export const WizardStepAbilitiesAi: React.FC<{
  data: CharacterData;
  addAbility: (ability: Omit<Ability, 'id'>, id?: string) => void;
  updateAbility: (ability: Ability) => void;
  removeAbility: (id: string) => void;
  toggleAbilitySelect: (id: string) => void;
  cachedReading: string;
  cachedSuggestions: SuggestedAbilityItem[];
  onCacheResults: (reading: string, items: SuggestedAbilityItem[]) => void;
}> = ({
  data,
  addAbility,
  updateAbility,
  removeAbility,
  toggleAbilitySelect,
  cachedReading,
  cachedSuggestions,
  onCacheResults,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSuggestions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await suggestCreationAbilities(data);
      onCacheResults(res.fictionalReading || '', (res.abilities || []).slice(0, 5));
    } catch (err: any) {
      setError(err?.message || 'Falha ao gerar habilidades especiais.');
    } finally {
      setLoading(false);
    }
  }, [data, onCacheResults]);

  useEffect(() => {
    if (cachedSuggestions.length === 0 && !loading && !error) {
      void loadSuggestions();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const findExistingAbility = (s: SuggestedAbilityItem) =>
    data.abilities.find((a) => a.name.trim().toLowerCase() === s.name.trim().toLowerCase());

  const toggleSuggestedAbility = (s: SuggestedAbilityItem) => {
    const existing = findExistingAbility(s);
    if (existing) {
      removeAbility(existing.id);
    } else {
      addAbility({
        name: s.name,
        cost: s.cost,
        mechanic: s.mechanic,
        description: s.description,
        tags: s.tags || [],
      });
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] gap-5 items-start">
      {/* Card Real da Ficha: Habilidades Especiais */}
      <BentoBox
        title="Habilidades Especiais"
        titleClassName="text-fuchsia-400"
        icon={<Wand2 size={15} className="text-fuchsia-400 drop-shadow-[0_0_8px_rgba(232,121,249,0.5)]" />}
      >
        <Abilities
          data={data.abilities}
          add={addAbility}
          update={updateAbility}
          remove={removeAbility}
          toggleSelect={toggleAbilitySelect}
          readonly={false}
          characterData={data}
        />
      </BentoBox>

      {/* Modal Extra Anexo: Até 5 Sugestões do Personagem Fictício */}
      <aside className="rounded-[2rem] bg-[#06040f]/95 border border-fuchsia-500/35 shadow-[0_20px_60px_rgba(0,0,0,0.85),0_0_28px_rgba(217,70,239,0.14)] overflow-hidden flex flex-col">
        <div className="px-5 py-4 border-b border-white/10 bg-white/[0.02] flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-fuchsia-500/15 border border-fuchsia-400/35 flex items-center justify-center text-fuchsia-300 shrink-0">
              <Sparkles size={15} />
            </div>
            <div className="min-w-0">
              <h3 className="text-[11px] font-bold uppercase tracking-widest text-fuchsia-200 truncate">
                Anexo IA · Habilidades Fictícias (até 5)
              </h3>
              <p className="text-[11px] text-white/50 truncate">
                Atributos, perícias, fluxo, ideais, história e Atlas
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void loadSuggestions()}
            disabled={loading}
            className="px-2.5 py-1.5 rounded-xl bg-fuchsia-500/20 hover:bg-fuchsia-500/30 border border-fuchsia-400/40 text-fuchsia-200 text-[11px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 shrink-0"
          >
            {loading ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} />}
            <span>{cachedSuggestions.length > 0 ? 'Regenerar' : 'Forjar Até 5'}</span>
          </button>
        </div>

        <div className="p-4 flex flex-col gap-3 max-h-[62vh] overflow-y-auto custom-scrollbar">
          {cachedReading && (
            <div className="rounded-xl border border-violet-500/25 bg-violet-500/10 px-3 py-2.5 text-[11px] text-violet-100 leading-relaxed">
              <strong className="text-violet-300">Personagem Lido: </strong>
              {cachedReading}
            </div>
          )}

          {loading && (
            <div className="rounded-2xl border border-white/10 bg-black/40 p-6 flex items-center justify-center gap-2.5 text-xs text-fuchsia-200">
              <Loader2 size={16} className="animate-spin text-fuchsia-400" />
              <span>Interpretando personagem completo e Atlas...</span>
            </div>
          )}

          {error && !loading && (
            <div className="rounded-2xl border border-rose-500/40 bg-rose-500/12 p-3.5 flex flex-col gap-2.5 text-xs text-rose-200">
              <div className="flex items-start gap-2">
                <AlertCircle size={15} className="text-rose-400 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={() => void loadSuggestions()}
                className="self-end px-3 py-1.5 rounded-lg bg-rose-500/25 hover:bg-rose-500/35 text-rose-100 font-bold cursor-pointer"
              >
                Tentar Novamente
              </button>
            </div>
          )}

          {!loading && cachedSuggestions.length > 0 && (
            <div className="flex flex-col gap-2.5">
              {cachedSuggestions.map((ab) => {
                const added = Boolean(findExistingAbility(ab));
                return (
                  <div
                    key={ab.id}
                    onClick={() => toggleSuggestedAbility(ab)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col gap-1.5 ${
                      added
                        ? 'bg-fuchsia-500/15 border-fuchsia-400/60 shadow-[0_0_20px_rgba(217,70,239,0.2)]'
                        : 'bg-black/45 border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h4 className="text-xs font-extrabold text-white">{ab.name}</h4>
                        <div className="text-[10px] text-amber-300/90 font-mono mt-0.5 flex flex-wrap items-center gap-x-1.5">
                          <span>{ab.cost}</span>
                          {ab.tags && ab.tags.length > 0 && (
                            <>
                              <span className="text-white/30">·</span>
                              <span className="text-violet-300/85 font-sans">
                                {ab.tags.join(' · ')}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <span
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-bold flex items-center gap-1 shrink-0 ${
                          added
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                            : 'bg-white/8 text-white/75 border border-white/15'
                        }`}
                      >
                        {added ? (
                          <>
                            <Check size={11} />
                            <span>Adicionada</span>
                          </>
                        ) : (
                          <span>+ Adicionar</span>
                        )}
                      </span>
                    </div>

                    {ab.mechanic && (
                      <p className="text-[11px] text-cyan-200/90 leading-relaxed">
                        <strong className="text-cyan-300">Mecânica: </strong>
                        {ab.mechanic}
                      </p>
                    )}
                    {ab.description && (
                      <p className="text-[11px] text-white/65 leading-relaxed">{ab.description}</p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};

// ============================================================================
// ETAPA 10 — KITS INICIAIS COMUNS (5 KITS · SEMPRE 3★ COMUM / 0 PA)
// ============================================================================
export const WizardStepKitsFinal: React.FC<{
  data: CharacterData;
  cachedConcept: string;
  cachedKits: SuggestedKitItem[];
  onCacheKits: (concept: string, kits: SuggestedKitItem[]) => void;
  selectedKitIds: string[];
  onToggleKitId: (id: string) => void;
  skipKits: boolean;
  onSetSkipKits: (skip: boolean) => void;
  generationError: string | null;
  isGeneratingItems: boolean;
}> = ({
  data,
  cachedConcept,
  cachedKits,
  onCacheKits,
  selectedKitIds,
  onToggleKitId,
  skipKits,
  onSetSkipKits,
  generationError,
  isGeneratingItems,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadKits = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await suggestCreationKits(data);
      onCacheKits(res.fictionalConcept || '', (res.kits || []).slice(0, 5));
    } catch (err: any) {
      setError(err?.message || 'Falha ao gerar kits iniciais.');
    } finally {
      setLoading(false);
    }
  }, [data, onCacheKits]);

  useEffect(() => {
    if (cachedKits.length === 0 && !loading && !error) {
      void loadKits();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedKits = cachedKits.filter((k) => selectedKitIds.includes(k.id));

  return (
    <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_350px] gap-5 items-start">
      {/* Painel Principal: 5 Kits Comuns (3★ / 0 PA) */}
      <BentoBox
        title="Kits Iniciais · Comum (3★ / 0 PA)"
        titleClassName="text-amber-400"
        icon={<Package size={15} className="text-amber-400 drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]" />}
        rightContent={
          <button
            type="button"
            onClick={() => void loadKits()}
            disabled={loading || isGeneratingItems}
            className="px-2.5 py-1.5 rounded-xl bg-amber-500/18 hover:bg-amber-500/28 border border-amber-400/40 text-amber-200 text-[11px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            {loading ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} />}
            <span>{cachedKits.length > 0 ? 'Gerar 5 Novos Kits' : 'Gerar 5 Kits'}</span>
          </button>
        }
      >
        <div className="flex flex-col gap-3.5">
          {loading && (
            <div className="rounded-2xl border border-white/10 bg-black/40 p-7 flex items-center justify-center gap-3 text-xs text-amber-200">
              <Loader2 size={18} className="animate-spin text-amber-400" />
              <span>Montando 5 kits de qualidade Comum (3★ · 0 PA)...</span>
            </div>
          )}

          {error && !loading && (
            <div className="rounded-2xl border border-rose-500/40 bg-rose-500/12 p-4 flex items-center justify-between gap-3 text-xs text-rose-200">
              <div className="flex items-center gap-2.5">
                <AlertCircle size={16} className="text-rose-400 shrink-0" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={() => void loadKits()}
                className="px-3 py-1.5 rounded-lg bg-rose-500/25 hover:bg-rose-500/35 text-rose-100 font-bold shrink-0 cursor-pointer"
              >
                Tentar Novamente
              </button>
            </div>
          )}

          {!loading && cachedKits.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {cachedKits.map((kit) => {
                const isSelected = !skipKits && selectedKitIds.includes(kit.id);
                return (
                  <button
                    key={kit.id}
                    type="button"
                    disabled={isGeneratingItems}
                    onClick={() => {
                      if (skipKits) onSetSkipKits(false);
                      onToggleKitId(kit.id);
                    }}
                    className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                      isSelected
                        ? 'bg-gradient-to-b from-amber-500/18 to-black/60 border-amber-400/70 shadow-[0_0_24px_rgba(245,158,11,0.25)]'
                        : 'bg-black/45 border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-sm font-extrabold text-white leading-snug">
                          {kit.title}
                        </h4>
                        <Shield
                          size={15}
                          className={isSelected ? 'text-amber-300 shrink-0' : 'text-white/25 shrink-0'}
                        />
                      </div>

                      {kit.tags && kit.tags.length > 0 && (
                        <div className="text-[11px] text-amber-300/85 font-medium">
                          {kit.tags.join(' · ')}
                        </div>
                      )}

                      <p className="text-xs text-white/70 leading-relaxed">{kit.summary}</p>
                    </div>

                    <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] font-bold">
                      <span className={isSelected ? 'text-amber-300' : 'text-white/50'}>
                        {isSelected ? 'Kit Selecionado' : 'Selecionar Kit'}
                      </span>
                      {isSelected && <Check size={14} className="text-amber-300" />}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </BentoBox>

      {/* Modal Extra Anexo: Resumo do Personagem Fictício & Forja PA */}
      <aside className="rounded-[2rem] bg-[#06040f]/95 border border-amber-500/35 shadow-[0_20px_60px_rgba(0,0,0,0.85),0_0_28px_rgba(245,158,11,0.12)] overflow-hidden flex flex-col lg:sticky lg:top-2">
        <div className="px-5 py-4 border-b border-white/10 bg-white/[0.02] flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-400/35 flex items-center justify-center text-amber-300 shrink-0">
            <Sparkles size={15} />
          </div>
          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-amber-200">
              Anexo · Forja PA (3★ Comum)
            </h3>
            <p className="text-[11px] text-white/50">Sempre qualidade Comum · 0 PA</p>
          </div>
        </div>

        <div className="p-4 flex flex-col gap-3.5 text-xs">
          {cachedConcept && (
            <div className="rounded-xl border border-amber-400/25 bg-amber-500/8 px-3 py-2.5 text-[11px] text-amber-100 leading-relaxed">
              <strong className="text-amber-300">Arquétipo Tático Lido: </strong>
              {cachedConcept}
            </div>
          )}

          {generationError && (
            <div className="rounded-xl border border-rose-500/45 bg-rose-500/12 p-3 text-[11px] text-rose-200 flex items-start gap-2">
              <AlertCircle size={15} className="text-rose-400 shrink-0 mt-0.5" />
              <span>{generationError}</span>
            </div>
          )}

          {isGeneratingItems && (
            <div className="rounded-xl border border-cyan-400/40 bg-cyan-500/10 p-3.5 flex items-center gap-2.5 text-[11px] text-cyan-100 animate-pulse">
              <Loader2 size={16} className="animate-spin text-cyan-300 shrink-0" />
              <span>Forjando armas, proteções e suprimentos Comuns (3★ · 0 PA) na mochila...</span>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-white/50">
              {skipKits
                ? 'Sem kit selecionado'
                : `Kits prontos para forja (${selectedKits.length})`}
            </span>

            {!skipKits && selectedKits.length === 0 && (
              <p className="text-[11px] text-white/45 italic">
                Selecione ao menos um kit ao lado para gerar os itens automaticamente ao concluir.
              </p>
            )}

            {!skipKits &&
              selectedKits.map((k) => (
                <div
                  key={k.id}
                  className="px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-400/35 text-amber-100 font-semibold text-[11px] flex items-center justify-between gap-2"
                >
                  <span className="truncate">{k.title}</span>
                  <Check size={13} className="text-amber-300 shrink-0" />
                </div>
              ))}
          </div>

          <button
            type="button"
            disabled={isGeneratingItems}
            onClick={() => onSetSkipKits(!skipKits)}
            className={`w-full px-3.5 py-2.5 rounded-xl border text-[11px] font-semibold transition-colors cursor-pointer ${
              skipKits
                ? 'bg-violet-500/20 border-violet-400/60 text-violet-200'
                : 'bg-white/5 border-white/10 text-white/65 hover:text-white'
            }`}
          >
            {skipKits ? '✓ Começar sem kit inicial' : 'Prefiro começar sem kit inicial'}
          </button>
        </div>
      </aside>
    </div>
  );
};
