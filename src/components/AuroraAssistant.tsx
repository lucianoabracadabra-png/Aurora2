import {DockReturnContext} from './ui/DockReturn';
import {Modal} from './ui/Modal';
import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import {useRequestSlot} from '../hooks/useRequestSlot';
import {useSheetSnapshotCommit} from '../hooks/useSheetSnapshotCommit';
import { 
  Sparkles, 
  Send, 
  BrainCircuit, Settings2, CircleHelp, 
  RotateCcw, 
  Mic, 
  MicOff, 
  Trash2, 




  Loader2, 
  Eye, 
  EyeOff
} from 'lucide-react';
import { CharacterData } from '../types';
import { parseAndExecuteAurora } from '../utils/auroraParser';
import { executeAuroraTool, buildMinimalCharacterContext, safeJsonParse, ToolExecutionResult } from '../utils/auroraTools';
import { AuroraApiKeyGuideModal, GuideType } from './modals/AuroraApiKeyGuideModal';
import { ConfirmModal } from './ui/ConfirmModal';

export type AuroraProvider = 'gemini' | 'groq' | 'nlp';

interface ChatMessage {
  id: string;
  sender: 'user' | 'aurora';
  text: string;
  timestamp: number;
  provider?: AuroraProvider;
  toolResults?: ToolExecutionResult[];
  isUndoAvailable?: boolean;
  error?: boolean;
}

const modes = {
  gemini:{label:'Gemini',color:'#60a5fa',Icon:Sparkles},
  groq:{label:'Groq',color:'#fbbf24',Icon:Sparkles},
  nlp:{label:'NLP',color:'#67e8f9',Icon:BrainCircuit},
};

interface AuroraAssistantProps {
  entry?: AuroraProvider | 'config';
  characterData: CharacterData;
  onUpdateCharacterData: (updater: (prev: CharacterData) => CharacterData) => void;
  preferenceScope?:string;
  readonly?:boolean;
  accentColor?: string;
  isOpen?: boolean;
  onClose?: () => void;
}

const defaultWelcomeMessages: Record<AuroraProvider, ChatMessage[]> = {
  nlp: [
    {
      id: 'welcome-nlp',
      sender: 'aurora',
      provider: 'nlp',
      text: 'Comandos locais da ficha. Experimente “rolar Força” ou “gaste 4 de foco”.',
      timestamp: Date.now()
    }
  ],
  gemini: [
    {
      id: 'welcome-gemini',
      sender: 'aurora',
      provider: 'gemini',
      text: 'Consulte a ficha ou peça uma alteração ao Gemini.',
      timestamp: Date.now()
    }
  ],
  groq: [
    {
      id: 'welcome-groq',
      sender: 'aurora',
      provider: 'groq',
      text: 'Consulte a ficha ou peça uma alteração ao Groq.',
      timestamp: Date.now()
    }
  ]
};

export const GEMINI_AVAILABLE_MODELS = [
  { id: 'gemini-4-hydrogen', name: 'gemini-4-hydrogen (Padrão)', label: 'Gemini 4 Flash' },
  { id: 'gemini-2.5-flash', name: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash' },
  { id: 'gemini-3.1-flash-lite', name: 'gemini-3.1-flash-lite', label: 'Gemini 3.1 Flash Lite' },
  { id: 'gemini-4-neon', name: 'gemini-4-neon', label: 'Gemini 4 Pro' },
];

export const GROQ_AVAILABLE_MODELS = [
  { id: 'openai/gpt-oss-120b', name: 'openai/gpt-oss-120b (Padrão)', label: 'GPT-OSS 120B' },
  { id: 'qwen/qwen3.8-27b', name: 'qwen/qwen3.8-27b', label: 'Qwen 3.8 27B' },
  { id: 'openai/gpt-oss-20b', name: 'openai/gpt-oss-20b', label: 'GPT-OSS 20B' },
];

export const AuroraAssistant: React.FC<AuroraAssistantProps> = ({
  characterData,
  entry='gemini',
  onUpdateCharacterData,
  preferenceScope,
  readonly=false,
  accentColor = '#a855f7',
  isOpen: controlledIsOpen,
  onClose
}) => {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const isOpen = controlledIsOpen !== undefined ? controlledIsOpen : internalIsOpen;
  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      setInternalIsOpen(false);
    }
  };

  const config = entry === 'config';
  const [section,setSection] = useState<AuroraProvider>('gemini');
  const provider = entry === 'config' ? section : entry;
  const mode = modes[provider];
  const [saved,setSaved] = useState('');

  // Model Selection per provider (first is default)
  const [geminiModel, setGeminiModel] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('arcana_aurora_gemini_model');
      if (saved && saved !== 'models/gemini-3.8-flash' && saved !== 'gemini-3.8-flash') {
        return saved;
      }
      return GEMINI_AVAILABLE_MODELS[0].id;
    } catch {
      return GEMINI_AVAILABLE_MODELS[0].id;
    }
  });

  const [groqModel, setGroqModel] = useState<string>(() => {
    try {
      return localStorage.getItem('arcana_aurora_groq_model') || GROQ_AVAILABLE_MODELS[0].id;
    } catch {
      return GROQ_AVAILABLE_MODELS[0].id;
    }
  });

  // API Keys stored safely in localStorage
  const [geminiKey, setGeminiKey] = useState<string>(() => {
    try {
      return localStorage.getItem('arcana_aurora_gemini_key') || '';
    } catch {
      return '';
    }
  });

  const [groqKey, setGroqKey] = useState<string>(() => {
    try {
      return localStorage.getItem('arcana_aurora_groq_key') || '';
    } catch {
      return '';
    }
  });

  // UI state for key configuration panel and guide modal

  const [showKeySecret, setShowKeySecret] = useState(false);
  const [guideModalType, setGuideModalType] = useState<GuideType | null>(null);
  const [showConfirmClear, setShowConfirmClear] = useState(false);

  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const busyRef=useRef(false);
  const requestSlot=useRequestSlot(String(isOpen));
  const commandRef=useRef<(text:string)=>void>(()=>{});
  const commitSnapshot=useSheetSnapshotCommit(characterData,onUpdateCharacterData,isOpen&&!readonly);
  const chatKey=preferenceScope?'aurora_chats_v3:'+preferenceScope:null;
  useEffect(()=>{if(!isOpen){busyRef.current=false;setIsThinking(false)}},[isOpen]);

  // Undo stack
  const [undoStack, setUndoStack] = useState<{ id: string; prevData: CharacterData; afterData:CharacterData; description: string; provider:AuroraProvider }[]>([]);

  // CHATS ISOLADOS POR PROVEDOR (NLP / Gemini / Groq)
  const [messagesByProvider, setMessagesByProvider] = useState<Record<AuroraProvider, ChatMessage[]>>(() => {
    try {
      const saved = chatKey?localStorage.getItem(chatKey):null;
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return {
            nlp: Array.isArray(parsed.nlp) && parsed.nlp.length > 0 ? parsed.nlp.slice(-80).map((m:ChatMessage)=>({...m,toolResults:undefined,isUndoAvailable:false})) : defaultWelcomeMessages.nlp,
            gemini: Array.isArray(parsed.gemini) && parsed.gemini.length > 0 ? parsed.gemini.slice(-80).map((m:ChatMessage)=>({...m,toolResults:undefined,isUndoAvailable:false})) : defaultWelcomeMessages.gemini,
            groq: Array.isArray(parsed.groq) && parsed.groq.length > 0 ? parsed.groq.slice(-80).map((m:ChatMessage)=>({...m,toolResults:undefined,isUndoAvailable:false})) : defaultWelcomeMessages.groq
          };
        }
      }
    } catch {}
    return defaultWelcomeMessages;
  });

  // Active messages list for current selected tab
  const activeMessages = messagesByProvider[provider] || defaultWelcomeMessages[provider];

  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  // Sync isolated chats to localStorage
  useEffect(() => {
    try {
      if(chatKey){const safe=Object.fromEntries(Object.entries(messagesByProvider).map(([key,messages])=>[key,messages.slice(-80).map(({toolResults,...message})=>({...message,isUndoAvailable:false}))]));localStorage.setItem(chatKey,JSON.stringify(safe))}
    } catch {}
  }, [messagesByProvider,chatKey]);

  const saveSettings=()=>{
    if(provider==='nlp') return;
    const key = (provider==='gemini'?geminiKey:groqKey).trim();
    const prefix='arcana_aurora_'+provider;
    try {
      if(key) localStorage.setItem(prefix+'_key',key);
      else localStorage.removeItem(prefix+'_key');
      localStorage.setItem(prefix+'_model',provider==='gemini'?geminiModel:groqModel);
      setSaved('Preferências salvas neste navegador.');
    } catch { setSaved('O navegador bloqueou o armazenamento.'); }
  };

  // Setup Web Speech API if available
  useEffect(() => {
    if(!isOpen || config)return;
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSpeechSupported(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'pt-BR';

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setInput(transcript);
          commandRef.current(transcript);
        }
        setIsListening(false);
      };

      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
      recognitionRef.current = recognition;
      return()=>{recognition.onresult=null;recognition.onerror=null;recognition.onend=null;try{recognition.abort()}catch{}if(recognitionRef.current===recognition)recognitionRef.current=null;setIsListening(false)};
    }
  }, [isOpen]);

  // Auto-scroll on new messages or tab change
  useEffect(() => {
    if (isOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeMessages, provider, isOpen, isThinking]);

  useEffect(()=>{
    if (!guideModalType) return;
    const dismiss=(e:KeyboardEvent)=>{if(e.key==='Escape')setGuideModalType(null)};
    window.addEventListener('keydown',dismiss);
    return ()=>window.removeEventListener('keydown',dismiss);
  },[guideModalType]);

  const toggleListening = () => {
    if (!speechSupported || !recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch {
        setIsListening(false);
      }
    }
  };

  // Main command executor supporting NLP / Gemini / Groq with isolated chats
  const handleExecuteCommand = async (commandText: string) => {
    const trimmed = commandText.trim();
    if (!trimmed || busyRef.current || !isOpen) return;
    const controller=requestSlot.begin();busyRef.current=true;setIsThinking(true);
    const finish=()=>{if(requestSlot.isCurrent(controller)){busyRef.current=false;setIsThinking(false)}};

    const currentTab = provider;
    const userMsgId = `user-${Date.now()}`;
    const userMsg: ChatMessage = {
      id: userMsgId,
      sender: 'user',
      text: trimmed,
      timestamp: Date.now()
    };

    // Update active tab's isolated message list
    setMessagesByProvider((prev) => ({
      ...prev,
      [currentTab]: [...(prev[currentTab] || []), userMsg]
    }));
    setInput('');

    // --- MODE 1: NLP (OFFLINE & DETERMINISTIC) ---
    if (currentTab === 'nlp') {
      try{
      const result = parseAndExecuteAurora(trimmed, structuredClone(characterData));
      const auroraMsgId = `aurora-${Date.now() + 1}`;
      let isUndoAvailable = false;
      let responseText=result.message;

      if (result.success && result.updatedData && result.undoData) {
        const prevCopy = safeJsonParse(JSON.stringify(result.undoData), result.undoData);
        const nextCopy = safeJsonParse(JSON.stringify(result.updatedData), result.updatedData);

        const applied=await commitSnapshot(prevCopy,nextCopy);
        if(!requestSlot.isCurrent(controller))return;
        if(applied){setUndoStack(prev=>[{id:auroraMsgId,prevData:prevCopy,afterData:nextCopy,description:result.description||'Alteração na ficha',provider:currentTab},...prev].slice(0,20));isUndoAvailable=true}
        else responseText='Alteração não aplicada: a ficha mudou ou está em modo somente leitura. Refaça o comando.';
      }

      const auroraMsg: ChatMessage = {
        id: auroraMsgId,
        sender: 'aurora',
        provider: 'nlp',
        text: responseText,
        timestamp: Date.now() + 1,
        isUndoAvailable
      };

      setMessagesByProvider((prev) => ({
        ...prev,
        nlp: [...(prev.nlp || []), auroraMsg]
      }));
      }catch(err){if(requestSlot.isCurrent(controller))setMessagesByProvider(prev=>({...prev,nlp:[...prev.nlp,{id:'error-'+Date.now(),sender:'aurora',text:err instanceof Error?err.message:'Comando não aplicado.',timestamp:Date.now(),error:true}]}))}finally{finish()}
      return;
    }

    // --- MODE 2 & 3: LLM WITH MULTI-TURN FUNCTION CALLING (GEMINI / GROQ) ---
    try {
      const activeKey = currentTab === 'gemini' ? geminiKey.trim() : groqKey.trim();
      const characterContext = buildMinimalCharacterContext(characterData);

      // History specific to the active isolated tab (omit prior error banners)
      const currentTabHistory = (messagesByProvider[currentTab] || [])
        .filter((m) => !m.error)
        .slice(-8)
        .map((m) => ({
          role: m.sender === 'user' ? 'user' : 'assistant',
          content: m.text
        }));
      currentTabHistory.push({ role: 'user', content: trimmed });

      const auroraMsgId = `aurora-${Date.now() + 1}`;
      const toolResults: ToolExecutionResult[] = [];
      const visibleToolBadges: ToolExecutionResult[] = [];
      let latestSheet = safeJsonParse(JSON.stringify(characterData), characterData);
      let didModifySheet = false;
      const initialUndoSnapshot = safeJsonParse(JSON.stringify(characterData), characterData);
      const actionDescriptions: string[] = [];

      const toolInteractions: any[] = [];
      let resData: any = null;
      const MAX_TOOL_ROUNDS = 4;

      for (let round = 0; round <= MAX_TOOL_ROUNDS; round++) {
        const response = await fetch('/api/aurora/chat', {
          signal:controller.signal,method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            provider: currentTab,
            apiKey: activeKey,
            messages: currentTabHistory,
            characterContext,
            model: currentTab === 'gemini' ? geminiModel : groqModel,
            toolInteractions
          })
        });

        const responseText = await response.text();
        if(!requestSlot.isCurrent(controller))return;
        try {
          resData = JSON.parse(responseText);
        } catch {
          throw new Error(
            `Erro de servidor (HTTP ${response.status}). Verifique os logs da API e as variáveis GEMINI_API_KEY / GROQ_API_KEY.`
          );
        }

        if (!response.ok || !resData.success) {
          throw new Error(resData?.error || `Erro de conexão (${response.status})`);
        }

        const roundCalls = Array.isArray(resData.toolCalls) ? resData.toolCalls : [];
        if (roundCalls.length === 0 || round === MAX_TOOL_ROUNDS) {
          // Execute any trailing calls on final round if model still returned tools
          if (roundCalls.length > 0) {
            for (const tc of roundCalls) {
              const execRes = executeAuroraTool(tc.name, tc.args, latestSheet);
              toolResults.push(execRes);
              if (execRes.updatedData || execRes.diceRoll || !execRes.success) {
                visibleToolBadges.push(execRes);
              }
              if (execRes.success && execRes.updatedData) {
                latestSheet = execRes.updatedData;
                didModifySheet = true;
                if (execRes.description) actionDescriptions.push(execRes.description);
              }
            }
          }
          break;
        }

        const roundResponses: any[] = [];
        for (const tc of roundCalls) {
          const execRes = executeAuroraTool(tc.name, tc.args, latestSheet);
          toolResults.push(execRes);

          const isSilentHelper =
            tc.name === 'query_character_sheet' ||
            tc.name === 'activate_brain_module' ||
            tc.name === 'consult_system_rules';

          if (!isSilentHelper || !execRes.success) {
            visibleToolBadges.push(execRes);
          }

          if (execRes.success && execRes.updatedData) {
            latestSheet = execRes.updatedData;
            didModifySheet = true;
            if (execRes.description) {
              actionDescriptions.push(execRes.description);
            }
          }

          roundResponses.push({
            id: tc.id,
            name: tc.name,
            result: execRes.toolData ?? { success: execRes.success, message: execRes.message }
          });
        }

        toolInteractions.push({
          rawModelContent: resData.rawModelContent || null,
          text: resData.text || '',
          toolCalls: roundCalls,
          toolResponses: roundResponses
        });
      }

      if(!requestSlot.isCurrent(controller))return;
      let isUndoAvailable = false,commitRejected=false;
      if (didModifySheet) {
        const applied=await commitSnapshot(initialUndoSnapshot,latestSheet);
        if(!requestSlot.isCurrent(controller))return;
        if(!applied){commitRejected=true}else{
        setUndoStack((prev) => [
          {
            id: auroraMsgId,
            prevData: initialUndoSnapshot,
            afterData:latestSheet,provider:currentTab,
            description: actionDescriptions.join('; ') || 'Alteração via LLM'
          },
          ...prev
        ].slice(0,20));
        isUndoAvailable = true;}
      }

      // Format response text with visible tool badges (avoid duplicate noise for silent reads/brains)
      let finalText = resData?.text || '';
      const badgesToRender = visibleToolBadges.length > 0 ? visibleToolBadges : (!finalText.trim() ? toolResults : []);
      if (badgesToRender.length > 0) {
        const toolBadgeText = badgesToRender
          .map((tr) => (tr.success ? `✨ ${tr.message}` : `⚠️ ${tr.message}`))
          .join('\n');
        finalText = finalText ? `${finalText}\n\n${toolBadgeText}` : toolBadgeText;
      }

      if (!finalText.trim()) {
        finalText = 'Comando processado com sucesso na ficha.';
      }

      if(commitRejected)finalText='Alteração não aplicada: a ficha foi modificada durante a resposta ou está em modo somente leitura. Refaça o comando com os dados atuais.';
      const auroraMsg: ChatMessage = {
        id: auroraMsgId,
        sender: 'aurora',
        provider: currentTab,
        text: finalText,
        timestamp: Date.now() + 1,
        toolResults:commitRejected?undefined:toolResults.map(({success,message,category,description,diceRoll})=>({success,message,category,description,diceRoll})),
        isUndoAvailable
      };

      setMessagesByProvider((prev) => ({
        ...prev,
        [currentTab]: [...(prev[currentTab] || []), auroraMsg]
      }));
    } catch (err: any) {
      if(!requestSlot.isCurrent(controller))return;
      console.error('[Aurora Assistant Error]', err);
      const errorMsgId = `aurora-err-${Date.now()}`;
      const errorMsg: ChatMessage = {
        id: errorMsgId,
        sender: 'aurora',
        provider: currentTab,
        text: `⚠️ **Aviso da Aurora**: ${err?.message || 'Falha ao processar o comando com a IA.'}\n\nVerifique sua chave de API ou experimente o modo **NLP (Offline)** caso a conexão oscile.`,
        timestamp: Date.now(),
        error: true
      };
      setMessagesByProvider((prev) => ({
        ...prev,
        [currentTab]: [...(prev[currentTab] || []), errorMsg]
      }));
    } finally {
      finish();
    }
  };
  useLayoutEffect(()=>{commandRef.current=text=>{void handleExecuteCommand(text)}});

  const handleUndo=async(msgId?:string)=>{
    const last=undoStack[0];if(!last||busyRef.current||!isOpen||msgId&&msgId!==last.id)return;
    const controller=requestSlot.begin();busyRef.current=true;setIsThinking(true);
    try{
      const applied=await commitSnapshot(last.afterData,last.prevData);
      if(!requestSlot.isCurrent(controller))return;
      if(applied)setUndoStack(prev=>prev.filter(item=>item.id!==last.id));
      const message:ChatMessage={id:'undo-'+Date.now(),sender:'aurora',provider:last.provider,text:applied?'↩️ Alteração desfeita: '+last.description:'Não foi possível desfazer: a ficha mudou desde essa operação ou está em modo somente leitura. Nenhuma alteração foi sobrescrita.',timestamp:Date.now(),error:!applied};
      setMessagesByProvider(prev=>({...prev,[last.provider]:[...prev[last.provider].map(m=>applied&&m.id===last.id?{...m,isUndoAvailable:false}:m),message]}));
    }finally{if(requestSlot.isCurrent(controller)){busyRef.current=false;setIsThinking(false)}}
  };

  const handleClearHistory = () => {
    requestSlot.cancel();busyRef.current=false;setIsThinking(false);
    setMessagesByProvider((prev) => ({
      ...prev,
      [provider]: defaultWelcomeMessages[provider]
    }));
  };

  if (!isOpen) return null;

  return (
    <>
      {!guideModalType && <Modal isOpen={isOpen} onClose={handleClose}
        title={config ? 'Configurar Aurora' : 'Aurora · '+mode.label}
        subtitle={config ? undefined : provider==='nlp' ? 'Comandos locais' : provider==='gemini' ? geminiModel : groqModel}
        icon={config ? <Settings2 size={18}/> : <mode.Icon size={18}/>}
        accentColor={mode.color} maxWidth="lg"
        className={config ? 'aurora-config' : 'aurora-chat'}
        bodyClassName={config ? '' : 'aurora-chat-body'}>
        {config ? <div className="space-y-4">
          <div className="grid grid-cols-3 gap-1">
            {(Object.keys(modes) as AuroraProvider[]).map(id=>{
              const option=modes[id];
              return <button type="button" key={id} aria-pressed={provider===id}
                className="flex gap-1 items-center justify-center rounded-xl min-h-11 text-xs font-semibold border border-white/10 cursor-pointer"
                style={provider===id?{color:option.color,background:option.color+'18',borderColor:option.color+'88'}:undefined}
                onClick={()=>{setSection(id);setShowKeySecret(false);setSaved('')}}>
                <option.Icon size={15}/>{option.label}
              </button>
            })}
          </div>
          {provider==='nlp' ? <p className="text-sm text-slate-300">O NLP interpreta comandos na própria ficha. Não usa chave de API.</p> :
            <div className="space-y-3" key={provider}>
              <label className="block text-sm">Chave pessoal do {mode.label}
                <span className="flex mt-2 border border-white/15 bg-black/30 rounded-xl focus-within:border-white/50">
                  <input autoComplete="off" spellCheck={false} type={showKeySecret?'text':'password'}
                    value={provider==='gemini'?geminiKey:groqKey} placeholder="Usar padrão do servidor"
                    className="flex-1 min-w-0 p-3 outline-none"
                    onChange={e=>{setSaved('');(provider==='gemini'?setGeminiKey:setGroqKey)(e.target.value)}}/>
                  <button type="button" aria-label={showKeySecret?'Ocultar chave':'Mostrar chave'} className="size-11 grid place-items-center cursor-pointer"
                    onClick={()=>setShowKeySecret(!showKeySecret)}>{showKeySecret?<EyeOff size={16}/>:<Eye size={16}/>}</button>
                </span>
              </label>
              <p className="text-xs text-slate-400">A chave fica neste navegador e é enviada ao servidor ao usar {mode.label}. Para removê-la, apague o conteúdo e salve.</p>
              <label className="block text-sm">Modelo
                <select className="mt-2 rounded-xl w-full min-h-11 p-2 bg-[#0b0816] border border-white/15"
                  value={provider==='gemini'?geminiModel:groqModel}
                  onChange={e=>{setSaved('');(provider==='gemini'?setGeminiModel:setGroqModel)(e.target.value)}}>
                  {(provider==='gemini'?GEMINI_AVAILABLE_MODELS:GROQ_AVAILABLE_MODELS).map(m=>
                    <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </label>
              <button type="button" className="w-full min-h-11 rounded-xl font-semibold text-sm cursor-pointer text-slate-950"
                style={{background:mode.color}} onClick={saveSettings}>Salvar</button>
              {saved && <p role="status" className="text-sm">{saved}</p>}
            </div>}
          <button type="button" className="flex items-center gap-2 min-h-11 text-sm cursor-pointer" onClick={()=>setGuideModalType(provider)}>
            <CircleHelp size={16}/>{provider==='nlp'?'Guia de comandos':'Como obter a chave'}
          </button>
        </div> : <>
          <div className="flex items-center gap-2 px-3 border-b border-white/10 text-xs text-slate-300">
            <span className="flex-1 truncate">{characterData.identity.name}</span>
            {undoStack.length>0 && <button type="button" aria-label="Desfazer última alteração" disabled={isThinking}
              className="size-11 grid place-items-center cursor-pointer" onClick={()=>handleUndo()}><RotateCcw size={16}/></button>}
            <button type="button" aria-label="Limpar conversa" className="size-11 grid place-items-center cursor-pointer"
              onClick={()=>setShowConfirmClear(true)}><Trash2 size={16}/></button>
          </div>
          {/* Área de Mensagens (Chat feed isolado para o provedor atual) */}
          <div className="flex-1 min-h-0 overflow-y-auto p-3.5 space-y-3 text-sm">
            {activeMessages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} gap-1`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl p-3 shadow-md backdrop-blur-md transition-all ${
                      isUser
                        ? 'aurora-own-message text-white rounded-br-xs border'
                        : msg.error
                        ? 'bg-rose-950/40 text-rose-200 rounded-bl-xs border border-rose-500/40'
                        : 'bg-white/[0.04] text-white/90 rounded-bl-xs border border-white/10'
                    }`}
                  >
                    {/* Badge do provedor se for mensagem da Aurora */}
                    {!isUser && msg.provider && (
                      <div className="mb-1.5 flex items-center gap-1">
                        <span className={`text-[8px] px-1 py-0.5 rounded font-mono font-medium border ${
                          msg.provider === 'gemini'
                            ? 'bg-blue-500/15 text-blue-300 border-blue-500/25'
                            : msg.provider === 'groq'
                            ? 'bg-amber-500/15 text-amber-300 border-amber-500/25'
                            : 'bg-cyan-500/15 text-cyan-300 border-cyan-500/25'
                        }`}>
                          {msg.provider.toUpperCase()}
                        </span>
                      </div>
                    )}

                    {/* Texto formatado */}
                    <div className="leading-relaxed whitespace-pre-wrap font-sans text-sm">
                      {renderFormattedText(msg.id==='welcome-'+provider ? defaultWelcomeMessages[provider][0].text : msg.text)}
                    </div>

                    {/* Botão de desfazer contextual */}
                    {!isUser && msg.isUndoAvailable && undoStack[0]?.id===msg.id && (
                      <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between gap-2">
                        <span className="text-[9px] text-white/50 font-mono">
                          Ficha atualizada no servidor
                        </span>
                        <button
                          type="button"
                          onClick={() => handleUndo(msg.id)}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-violet-500/20 hover:bg-violet-500/30 text-violet-300 hover:text-white border border-violet-500/30 text-[10px] font-medium transition-colors cursor-pointer"
                        >
                          <RotateCcw size={10} />
                          Desfazer
                        </button>
                      </div>
                    )}
                  </div>

                  <span className="text-[9px] text-white/30 font-mono px-1">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              );
            })}

            {/* Indicador de processamento da IA */}
            {isThinking && (
              <div className="flex flex-col items-start gap-1 animate-in fade-in duration-200">
                <div className="max-w-[85%] rounded-2xl rounded-bl-xs p-3 bg-white/[0.04] border border-white/10 text-white/80 shadow-md flex items-center gap-2.5">
                  <span className="cosmic-spinner text-cyan-400" role="status" aria-label="Carregando" />
                  <span className="text-xs text-white/70 italic">
                    {provider === 'gemini'
                      ? 'Aurora consultando Gemini API e preparando ferramentas...'
                      : 'Aurora processando comando via Groq LPU...'}
                  </span>
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Input de Envio com Microfone */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleExecuteCommand(input);
            }}
            className="p-3 bg-black/40 border-t border-white/10 flex items-center gap-2"
          >
            <div className="relative min-w-0 flex-1 flex items-center">
              <input
                ref={inputRef} aria-label="Mensagem"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isThinking}
                placeholder={
                  isListening
                    ? '🎙️ Ouvindo comando...'
                    : isThinking
                    ? 'Aguarde a resposta da Aurora...'
                    : provider === 'nlp'
                    ? 'Digite um comando'
                    : 'Mensagem para ' + mode.label
                }
                className={`w-full py-2.5 pl-3.5 pr-9 rounded-xl bg-white/[0.04] border ${
                  isListening
                    ? 'border-rose-500 bg-rose-500/10 text-rose-200 animate-pulse'
                    : 'border-white/10 focus:border-cyan-400/50'
                } text-white placeholder-white/30 text-xs outline-none transition-all shadow-inner disabled:opacity-50`}
              />

              {speechSupported && (
                <button
                  type="button"
                  onClick={toggleListening}
                  disabled={isThinking}
                  className={`absolute right-2 p-1 rounded-lg transition-colors cursor-pointer ${
                    isListening
                      ? 'text-rose-400 bg-rose-500/20 animate-pulse'
                      : 'text-white/40 hover:text-cyan-300 hover:bg-white/10'
                  }`}
                  title={isListening ? 'Parar de ouvir' : 'Falar comando por voz'}
                >
                  {isListening ? <MicOff size={15} /> : <Mic size={15} />}
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={!input.trim() || isThinking}
              className={`p-2.5 rounded-xl text-white shadow-lg transition-all cursor-pointer shrink-0 active:scale-95 disabled:opacity-30 disabled:pointer-events-none ${
                provider === 'gemini'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-blue-500/25'
                  : provider === 'groq'
                  ? 'bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 shadow-amber-500/25'
                  : 'bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 shadow-violet-500/25'
              }`}
              title="Executar comando"
            >
              <Send size={15} />
            </button>
          </form>
        </>}
      </Modal>}

      {/* Mini Guia Popup Modal para Chaves Gratuitas (Gemini / Groq / NLP) */}
      <DockReturnContext.Provider value={null}><AuroraApiKeyGuideModal
        type={guideModalType}
        onClose={() => setGuideModalType(null)}
      /></DockReturnContext.Provider>

      <ConfirmModal
        isOpen={showConfirmClear}
        onClose={() => setShowConfirmClear(false)}
        onConfirm={handleClearHistory}
        title="Limpar Histórico"
        itemName={mode.label}
        message="Tem certeza que deseja apagar todas as mensagens desta conversa?"
        confirmLabel="Limpar"
      />
    </>
  );
};

// Formatação segura de negrito, itálico e quebras de linha
function renderFormattedText(text: string) {
  const lines = text.split('\n');
  return lines.map((line, lIdx) => {
    const parts = line.split(/(\*\*.*?\*\*|\*.*?\*|`.*?`)/g);
    return (
      <React.Fragment key={lIdx}>
        {parts.map((part, pIdx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={pIdx} className="font-bold text-white">{part.slice(2, -2)}</strong>;
          }
          if (part.startsWith('*') && part.endsWith('*')) {
            return <em key={pIdx} className="italic text-cyan-200/90">{part.slice(1, -1)}</em>;
          }
          if (part.startsWith('`') && part.endsWith('`')) {
            return <code key={pIdx} className="px-1 py-0.5 rounded bg-black/40 text-cyan-300 font-mono text-[10px]">{part.slice(1, -1)}</code>;
          }
          return part;
        })}
        {lIdx < lines.length - 1 && <br />}
      </React.Fragment>
    );
  });
}

export default AuroraAssistant;

