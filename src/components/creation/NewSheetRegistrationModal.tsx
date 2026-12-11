import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertCircle,
  CheckCircle2,
  Eraser,
  Eye,
  EyeOff,
  Loader2,
  Send,
  Sparkles,
  UserPlus,
  X,
} from 'lucide-react';
import { GalaxyAuroraBackground } from '../GalaxyAuroraBackground';
import { StorageApi } from '../../services/storageApi';
import { CharacterData } from '../../types';
import { createCreationWizardCharacterData } from '../../utils/creationAtlasContext';
import { useModalLayer } from '../../utils/modalStack';
import { useDialogFocus } from '../../utils/useDialogFocus';

const COLOR_PRESETS = [
  { label: 'Violeta', value: '#a855f7' },
  { label: 'Ciano', value: '#06b6d4' },
  { label: 'Esmeralda', value: '#10b981' },
  { label: 'Âmbar', value: '#f59e0b' },
  { label: 'Rosa', value: '#f43f5e' },
  { label: 'Índigo', value: '#6366f1' },
];

export interface RegisteredSheetResult {
  session: {
    role: 'player';
    username: string;
    name: string;
    color?: string;
  };
  characterData: CharacterData;
  revision?: string;
}

interface NewSheetRegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRegistrationComplete: (result: RegisteredSheetResult) => void;
}

export const NewSheetRegistrationModal: React.FC<NewSheetRegistrationModalProps> = ({
  isOpen,
  onClose,
  onRegistrationComplete,
}) => {
  const [characterName, setCharacterName] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [accentColor, setAccentColor] = useState('#a855f7');
  const [showPasswords, setShowPasswords] = useState(false);

  const [phase, setPhase] = useState<'form' | 'loading' | 'success'>('form');
  const [error, setError] = useState<string | null>(null);
  const [registeredResult, setRegisteredResult] = useState<RegisteredSheetResult | null>(null);

  const dialogRef = useRef<HTMLDivElement>(null);
  const { zIndex, isTopLayer } = useModalLayer(isOpen, 90);
  useDialogFocus(isOpen, dialogRef, isTopLayer);

  useEffect(() => {
    if (!isOpen) {
      setPhase('form');
      setError(null);
      setRegisteredResult(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isTopLayer() && phase === 'form') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isTopLayer, phase, onClose]);

  useEffect(() => {
    if (phase !== 'success' || !registeredResult) return;
    const timer = window.setTimeout(() => {
      onRegistrationComplete(registeredResult);
    }, 950);
    return () => window.clearTimeout(timer);
  }, [phase, registeredResult, onRegistrationComplete]);

  if (!isOpen || typeof document === 'undefined') return null;

  const cleanUsernamePreview = username
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]/g, '');

  const handleClear = () => {
    setCharacterName('');
    setPlayerName('');
    setUsername('');
    setPassword('');
    setConfirmPassword('');
    setAccentColor('#a855f7');
    setError(null);
  };

  const handleCancel = () => {
    if (phase === 'loading') return;
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedChar = characterName.trim();
    const trimmedPlayer = playerName.trim();
    const cleanUser = cleanUsernamePreview;

    if (!trimmedChar) {
      setError('Informe o nome do personagem.');
      return;
    }
    if (!trimmedPlayer) {
      setError('Informe o nome do jogador.');
      return;
    }
    if (!cleanUser || cleanUser.length < 2) {
      setError('O login deve ter pelo menos 2 caracteres válidos (letras minúsculas, números, _ ou -).');
      return;
    }
    if (!password || password.length < 3) {
      setError('A senha deve ter pelo menos 3 caracteres.');
      return;
    }
    if (password !== confirmPassword) {
      setError('A confirmação de senha não confere com a senha digitada.');
      return;
    }

    setPhase('loading');
    try {
      const initialData = createCreationWizardCharacterData(
        trimmedChar,
        trimmedPlayer,
        accentColor
      );

      const res = await StorageApi.register({
        username: cleanUser,
        password,
        name: trimmedChar,
        role: 'player',
        color: accentColor,
        characterData: initialData,
      });

      const finalData = (res.character || initialData) as CharacterData;
      const result: RegisteredSheetResult = {
        session: {
          role: 'player',
          username: res.user.username,
          name: res.user.name || trimmedChar,
          color: res.color || accentColor,
        },
        characterData: {
          ...finalData,
          identity: {
            ...finalData.identity,
            name: trimmedChar,
            playerName: trimmedPlayer,
          },
        },
        revision: res.revision,
      };

      setRegisteredResult(result);
      setPhase('success');
    } catch (err: any) {
      setError(err?.message || 'Não foi possível criar a nova ficha. Verifique os dados e tente novamente.');
      setPhase('form');
    }
  };

  return createPortal(
    <div
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Criar Nova Ficha"
      style={{ zIndex }}
      className="fixed inset-0 flex items-center justify-center p-4 bg-[#02000c] overflow-y-auto animate-in fade-in duration-200"
    >
      <GalaxyAuroraBackground />
      <div className="fixed top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[30rem] h-[30rem] bg-violet-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-1/5 right-1/4 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      {phase === 'form' && (
        <div
          className="relative z-10 w-full max-w-lg rounded-3xl bg-[#070314]/92 border border-violet-500/35 shadow-[0_0_70px_rgba(168,85,247,0.28)] backdrop-blur-xl p-6 sm:p-7 flex flex-col gap-5 overflow-hidden animate-in zoom-in-95 duration-200"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-56 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent" />

          <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-500/25 to-violet-600/25 border border-cyan-400/40 flex items-center justify-center text-cyan-300 shadow-[0_0_20px_rgba(6,182,212,0.28)] shrink-0">
                <UserPlus size={20} />
              </div>
              <div>
                <h2 className="text-lg font-extrabold tracking-tight text-white">
                  Nova Ficha de Personagem
                </h2>
                <p className="text-xs text-white/55">
                  Cadastro de conta comum para iniciar a criação completa no Grimório
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleCancel}
              className="p-1.5 rounded-full text-white/45 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Cancelar"
              title="Cancelar"
            >
              <X size={18} />
            </button>
          </div>

          {error && (
            <div className="bg-rose-500/15 border border-rose-500/45 rounded-2xl p-3 text-xs text-rose-200 flex items-center gap-2.5 animate-in fade-in">
              <AlertCircle size={16} className="shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-xs font-semibold text-white/85 block mb-1.5">
                  Nome do Personagem
                </label>
                <input
                  type="text"
                  autoFocus
                  required
                  placeholder="Ex: Lyra Vance"
                  value={characterName}
                  onChange={(e) => setCharacterName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-black/55 border border-white/15 focus:border-cyan-400 rounded-xl text-white text-xs outline-none transition-colors"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-white/85 block mb-1.5">
                  Nome do Jogador
                </label>
                <input
                  type="text"
                  required
                  placeholder="Seu nome na mesa"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-black/55 border border-white/15 focus:border-cyan-400 rounded-xl text-white text-xs outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-white/85">
                  Login de Acesso
                </label>
                {username && cleanUsernamePreview !== username && (
                  <span className="text-[11px] font-mono text-cyan-300/80">
                    ID: {cleanUsernamePreview || 'inválido'}
                  </span>
                )}
              </div>
              <input
                type="text"
                required
                placeholder="ex: lyra_vance (letras, números, _ ou -)"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-black/55 border border-white/15 focus:border-cyan-400 rounded-xl text-white text-xs font-mono outline-none transition-colors"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-xs font-semibold text-white/85 block mb-1.5">
                  Senha
                </label>
                <div className="relative">
                  <input
                    type={showPasswords ? 'text' : 'password'}
                    required
                    placeholder="Mínimo 3 caracteres"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 pr-9 bg-black/55 border border-white/15 focus:border-cyan-400 rounded-xl text-white text-xs outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswords((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white cursor-pointer"
                    tabIndex={-1}
                  >
                    {showPasswords ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-white/85 block mb-1.5">
                  Confirmar Senha
                </label>
                <input
                  type={showPasswords ? 'text' : 'password'}
                  required
                  placeholder="Repita a senha"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={`w-full px-3.5 py-2.5 bg-black/55 border rounded-xl text-white text-xs outline-none transition-colors ${
                    confirmPassword && confirmPassword !== password
                      ? 'border-rose-400/70 focus:border-rose-400'
                      : 'border-white/15 focus:border-cyan-400'
                  }`}
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-white/80 block mb-1.5">
                Cor da Ficha
              </label>
              <div className="flex items-center gap-2.5">
                {COLOR_PRESETS.map((p) => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => setAccentColor(p.value)}
                    className={`w-7 h-7 rounded-full transition-transform cursor-pointer ${
                      accentColor === p.value
                        ? 'scale-120 ring-2 ring-white shadow-lg'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: p.value }}
                    title={p.label}
                  />
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/75 hover:text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/75 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Eraser size={14} />
                <span>Limpar</span>
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 via-violet-600 to-fuchsia-600 hover:from-cyan-500 hover:via-violet-500 hover:to-fuchsia-500 text-white text-xs font-bold shadow-lg shadow-violet-600/30 flex items-center gap-2 transition-all cursor-pointer"
              >
                <Send size={14} />
                <span>Enviar</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {(phase === 'loading' || phase === 'success') && (
        <div
          className="relative z-10 w-full max-w-sm rounded-3xl bg-[#070314]/95 border border-violet-500/40 shadow-[0_0_70px_rgba(168,85,247,0.35)] backdrop-blur-xl p-7 flex flex-col items-center text-center gap-4 animate-in zoom-in-95 duration-200"
          onClick={(e) => e.stopPropagation()}
        >
          {phase === 'loading' ? (
            <>
              <div className="w-16 h-16 rounded-2xl bg-violet-500/15 border border-violet-400/35 flex items-center justify-center text-cyan-300 shadow-[0_0_25px_rgba(6,182,212,0.3)]">
                <Loader2 size={30} className="animate-spin" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white">Registrando Nova Ficha...</h3>
                <p className="text-xs text-white/60 leading-relaxed">
                  Criando sua conta de jogador e preparando o assistente sequencial de personagem.
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-400/45 flex items-center justify-center text-emerald-300 shadow-[0_0_30px_rgba(16,185,129,0.35)] animate-in zoom-in-75">
                <CheckCircle2 size={32} />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-extrabold text-emerald-300">
                  Ficha Registrada com Sucesso!
                </h3>
                <p className="text-xs text-white/75 leading-relaxed">
                  Conta <span className="font-mono text-cyan-300">{registeredResult?.session.username}</span> pronta.
                  Abrindo etapas de criação de <strong className="text-white">{registeredResult?.session.name}</strong>...
                </p>
              </div>
              <button
                type="button"
                onClick={() => registeredResult && onRegistrationComplete(registeredResult)}
                className="mt-1 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-black font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-500/25 cursor-pointer"
              >
                <Sparkles size={14} />
                <span>Continuar para Identidade</span>
              </button>
            </>
          )}
        </div>
      )}
    </div>,
    document.body
  );
};
