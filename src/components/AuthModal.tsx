import {DockBackButton,DockReturnContext} from './ui/DockReturn';
import {DialogLoading} from './ui/LoadingSkeletons';
import {sheetAccent} from '../utils/sheetAccent';
import {createPortal} from 'react-dom';
import {useModalLayer} from '../utils/modalStack';
import {useDialogFocus} from '../utils/useDialogFocus';
import React, { Suspense, useRef, useState } from 'react';
import { 
  User, 
  Crown, 
  UserPlus, 
  Lock, 
  Key, 
  X, 
  Sparkles, 
  HardDrive, 
  FileCode, 
  Loader2, 
  AlertCircle,
  ShieldCheck,
  LogOut
} from 'lucide-react';
import { StorageApi, CharacterSummary, AuthSession } from '../services/storageApi';
import type { RegisteredSheetResult } from './creation/NewSheetRegistrationModal';
import { lazyWithRetry } from '../utils/lazyWithRetry';
const NewSheetRegistrationModal = lazyWithRetry(
  () =>
    import('./creation/NewSheetRegistrationModal').then((m) => ({
      default: m.NewSheetRegistrationModal,
    })),
  '/src/components/creation/NewSheetRegistrationModal.tsx',
  'NewSheetRegistrationModal'
);

interface AuthModalProps {
  isOpen: boolean;
  onClose?: () => void;
  availableCharacters: CharacterSummary[];
  onLoginSuccess: (
    session: { role: 'player' | 'gamemaster'; username: string; name: string; color?: string },
    characterData?: any,
    options?: { startCreationWizard?: boolean; revision?: string }
  ) => void;
  defaultTab?: 'player' | 'gm' | 'register';
  isInitialScreen?: boolean;
  currentSession?: AuthSession | null;
  onLogout?: () => void;
  sheetSettings?: {
    name: string; player: string; login: string; color: string;
    save: (name: string, player: string) => void;
    rename?: () => void;
  };
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  availableCharacters,
  onLoginSuccess,
  defaultTab = 'player',
  isInitialScreen = false,
  currentSession,
  onLogout, sheetSettings,
}) => {
  const [sheetName,setSheetName] = useState(sheetSettings?.name || '');
  const [playerName,setPlayerName] = useState(sheetSettings?.player || '');
  const [tab, setTab] = useState<'player' | 'gm'>(defaultTab === 'gm' ? 'gm' : 'player');
  const [isNewSheetModalOpen, setIsNewSheetModalOpen] = useState(defaultTab === 'register');
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [internalList, setInternalList] = useState<CharacterSummary[]>(availableCharacters);
  const dialogRef=useRef<HTMLDivElement>(null);
  const modalOpen=isOpen&&!isInitialScreen;
  const {zIndex,isTopLayer}=useModalLayer(modalOpen,80);
  useDialogFocus(modalOpen,dialogRef,isTopLayer);
  React.useEffect(()=>{if(!modalOpen)return;const onKey=(e:KeyboardEvent)=>{if(e.key==='Escape'&&isTopLayer()){e.stopPropagation();onClose?.()}};window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey)},[modalOpen,isTopLayer,onClose]);

  React.useEffect(() => {
    if(!isOpen)return;
    let active=true;
    if (availableCharacters.length > 0) {
      setInternalList(availableCharacters);
    } else {
      StorageApi.getCharactersList().then((list) => {
        if (active && list && list.length > 0) setInternalList(list);
      }).catch(err=>{if(active)setError(err instanceof Error?err.message:'Não foi possível carregar a lista de fichas.')});
    }
    return()=>{active=false};
  }, [availableCharacters,isOpen]);

  // Player login state
  const [playerUsername, setPlayerUsername] = useState('');
  const [playerPassword, setPlayerPassword] = useState('');

  // GM login state
  const [gmPassword, setGmPassword] = useState('');

  // Change password state
  const [changeUser, setChangeUser] = useState(
    currentSession?.username && currentSession.username !== 'gamemaster' ? currentSession.username : ''
  );
  const [changeOldPass, setChangeOldPass] = useState('');
  const [changeNewPass, setChangeNewPass] = useState('');
  const [changeConfirmPass, setChangeConfirmPass] = useState('');
  const [changeIsGm, setChangeIsGm] = useState(currentSession?.role === 'gamemaster');
  const [changeSuccessMessage, setChangeSuccessMessage] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  React.useEffect(()=>{if(isOpen){setTab(defaultTab==='gm'?'gm':'player');setIsNewSheetModalOpen(defaultTab==='register');setError(null);setChangeSuccessMessage(null);setIsChangingPassword(false);if(currentSession){setChangeUser(currentSession.username);setChangeIsGm(currentSession.role==='gamemaster')}}else{setPlayerPassword('');setGmPassword('');setIsNewSheetModalOpen(false);setChangeOldPass('');setChangeNewPass('');setChangeConfirmPass('');setIsChangingPassword(false);setChangeSuccessMessage(null)}},[isOpen,defaultTab,currentSession?.username,currentSession?.role]);

  if (!isOpen) return null;

  // Handle Player Login
  const handlePlayerLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!playerUsername.trim()) {
      setError('Por favor, informe seu nome de usuário.');
      return;
    }
    if (!playerPassword) {
      setError('Por favor, informe sua senha.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const res = await StorageApi.login(playerUsername.trim(), playerPassword, false);
      onLoginSuccess(
        {
          role: 'player',
          username: res.user.username,
          name: res.user.name,
          color: res.color,
        },
        res.character
      );
      if (onClose) onClose();
    } catch (err: any) {
      setError(err.message || 'Erro ao realizar login.');
    } finally {
      setLoading(false);
    }
  };

  // Handle GM Login
  const handleGmLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gmPassword) {
      setError('Informe a senha do Game Master.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const res = await StorageApi.loginGm(gmPassword);
      onLoginSuccess({
        role: 'gamemaster',
        username: 'gamemaster',
        name: res.user.name || 'Game Master',
        color: '#f59e0b',
      });
      if (onClose) onClose();
    } catch (err: any) {
      setError(err.message || 'Senha incorreta para a conta do Game Master.');
    } finally {
      setLoading(false);
    }
  };

  const handleNewSheetComplete = (result: RegisteredSheetResult) => {
    setIsNewSheetModalOpen(false);
    onLoginSuccess(result.session, result.characterData, {
      startCreationWizard: true,
      revision: result.revision,
    });
    if (onClose) onClose();
  };

  // Preencher rápido com o login e senha padrão
  const selectQuickUser = (u: string) => {
    setPlayerUsername(u);
    setPlayerPassword('');
    setError(null);
  };

  // Handle Change Password
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setChangeSuccessMessage(null);

    const isTargetGm = changeIsGm || changeUser.trim() === 'gamemaster';

    if (!isTargetGm && !changeUser.trim()) {
      setError('Por favor, informe ou selecione o usuário da ficha.');
      return;
    }
    if (!changeOldPass) {
      setError(
        currentSession?.role === 'gamemaster'
          ? 'Por favor, informe a senha do Game Master.'
          : 'Por favor, informe a senha atual.'
      );
      return;
    }
    const trimmedNew = changeNewPass.trim();
    if (!trimmedNew || trimmedNew.length < 3) {
      setError('A nova senha deve ter pelo menos 3 caracteres.');
      return;
    }
    if (trimmedNew !== changeConfirmPass.trim()) {
      setError('A confirmação da nova senha não confere.');
      return;
    }

    try {
      setLoading(true);
      const res =
        currentSession?.role === 'gamemaster' && !isTargetGm
          ? await StorageApi.changePassword({
              username: changeUser.trim(),
              gmPassword: changeOldPass,
              newPassword: trimmedNew,
              isGm: false,
            })
          : await StorageApi.changePassword({
              username: isTargetGm ? 'gamemaster' : changeUser.trim(),
              currentPassword: changeOldPass,
              newPassword: trimmedNew,
              isGm: isTargetGm,
            });
      setChangeSuccessMessage(res.message || 'Senha alterada com sucesso!');
      setChangeOldPass('');
      setChangeNewPass('');
      setChangeConfirmPass('');
    } catch (err: any) {
      setError(err.message || 'Erro ao alterar senha.');
    } finally {
      setLoading(false);
    }
  };

  const cardContent = (
    <div
      style={sheetAccent(sheetSettings?.color || currentSession?.color)}
      className={`sheet-account bg-[var(--cosmic-modal)]/95 border rounded-3xl w-full p-5 sm:p-6 flex flex-col gap-4 relative max-h-[90dvh] overflow-y-auto overscroll-contain backdrop-blur-xl ${
        isInitialScreen ? 'max-w-md mx-auto' : 'max-w-lg'
      }`}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Glow accent */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-1 bg-gradient-to-r from-transparent via-[var(--sheet-edge)] to-transparent" />

      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="sheet-panel size-10 rounded-2xl border flex items-center justify-center text-[color:var(--sheet-ink)] shrink-0">
            <HardDrive size={18} />
          </div>
          <div>
            <h3 className="text-base font-black text-white flex items-center gap-2">
              <span>{currentSession && !isInitialScreen ? 'Minha ficha' : 'Login'}</span>
            </h3>
          </div>
        </div>
        {!isInitialScreen && onClose && (
          <div className="flex items-center gap-1 shrink-0">
            <DockBackButton onClose={onClose}/>
            <button
              type="button"
              onClick={onClose}
              className="cosmic-close text-white/40 hover:text-white transition-colors cursor-pointer p-1" aria-label="Fechar"
            >
              <X size={18} />
            </button>
          </div>
        )}
      </div>

      {/* If already logged into an account, show account panel with 'Mudar Senha' button */}
      {currentSession && !isInitialScreen ? (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border p-3 flex flex-wrap items-center justify-between gap-2" style={{borderColor:`color-mix(in srgb, ${sheetSettings?.color || currentSession.color || '#a855f7'} 45%, transparent)`,backgroundColor:`color-mix(in srgb, ${sheetSettings?.color || currentSession.color || '#a855f7'} 12%, transparent)`}}>
            <div className="min-w-0">
              <div className="text-sm font-semibold break-words">{sheetSettings?.name || currentSession.name}</div>
              <span className="text-xs font-mono text-white/65 break-all">@{sheetSettings?.login || currentSession.username}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsChangingPassword(!isChangingPassword);
                setError(null);
                setChangeSuccessMessage(null);
                setChangeUser(currentSession.username);
                setChangeIsGm(currentSession.role === 'gamemaster');
              }}
              className="sheet-primary px-3.5 py-2 rounded-xl active:scale-95 text-white font-bold text-xs flex items-center gap-1.5 shadow-[0_0_15px_rgba(168,85,247,0.35)] transition-all cursor-pointer shrink-0"
            >
              <Key size={14} />
              <span>{isChangingPassword ? 'Fechar' : 'Mudar Senha'}</span>
            </button>
          </div>

          {!isChangingPassword && sheetSettings && <form className="flex flex-col gap-3" onSubmit={event => {
            event.preventDefault();
            if (!sheetName.trim()) return;
            sheetSettings.save(sheetName.trim(), playerName.trim());
            onClose?.();
          }}>
            <label className="text-xs text-white/70">Personagem
              <input required value={sheetName} onChange={e => setSheetName(e.target.value)} className="cosmic-field block w-full mt-1 px-3 min-h-11 text-sm text-white bg-black/30 border border-white/15"/>
            </label>
            <label className="text-xs text-white/70">Jogador
              <input value={playerName} onChange={e => setPlayerName(e.target.value)} className="cosmic-field block w-full mt-1 px-3 min-h-11 text-sm text-white bg-black/30 border border-white/15"/>
            </label>
            <button type="submit" disabled={!sheetName.trim() || (sheetName.trim() === sheetSettings.name && playerName.trim() === sheetSettings.player)}
              className="cosmic-dialog-action border min-h-11 cursor-pointer disabled:opacity-40" style={{backgroundColor:`color-mix(in srgb, ${sheetSettings.color} 30%, transparent)`,borderColor:sheetSettings.color}}>Salvar nomes</button>
            {sheetSettings.rename ? <button type="button" onClick={sheetSettings.rename} className="cosmic-dialog-action bg-white/5 text-amber-200 cursor-pointer">Alterar login da ficha</button>
              : <p className="text-xs text-white/55">{currentSession.role === 'gamemaster' ? 'Para alterar o login, ative o modo mestre e aguarde a sincronização.' : 'O mestre pode alterar o login da ficha.'}</p>}
          </form>}
          {isChangingPassword ? (
            <div className="bg-black/50 border border-[var(--sheet-edge)] rounded-2xl p-4 animate-in fade-in flex flex-col gap-3">
              <div className="flex items-center justify-between pb-2 border-b border-white/10">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Key size={14} className="text-cyan-400" />
                  <span>
                    {changeIsGm || changeUser === 'gamemaster'
                      ? `Alterar Senha de ${currentSession.name || currentSession.username}`
                      : `Alterar Senha da Ficha @${changeUser}`}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setIsChangingPassword(false)}
                  className="text-xs text-white/50 hover:text-white cursor-pointer"
                >
                  Cancelar
                </button>
              </div>

              {changeSuccessMessage && (
                <div className="bg-emerald-500/20 border border-emerald-500/50 rounded-xl p-2.5 text-xs text-emerald-300 font-medium flex items-center gap-2">
                  <ShieldCheck size={16} className="text-emerald-400 shrink-0" />
                  <span>{changeSuccessMessage}</span>
                </div>
              )}

              {error && (
                <div className="bg-rose-500/20 border border-rose-500/50 rounded-xl p-2.5 text-xs text-rose-300 font-medium flex items-center gap-2">
                  <AlertCircle size={16} className="text-rose-400 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleChangePassword} className="flex flex-col gap-3">
                {currentSession.role === 'gamemaster' && (
                  <div>
                    <label className="text-xs font-semibold text-white/80 block mb-1">
                      Alvo da Alteração
                    </label>
                    <select
                      value={changeIsGm ? 'gamemaster' : changeUser}
                      onChange={(e) => {
                        const val = e.target.value;
                        setError(null);
                        setChangeSuccessMessage(null);
                        if (val === 'gamemaster') {
                          setChangeIsGm(true);
                          setChangeUser('gamemaster');
                        } else {
                          setChangeIsGm(false);
                          setChangeUser(val);
                        }
                      }}
                      className="w-full px-3 py-2 bg-black/70 border border-white/15 focus:border-amber-400 rounded-xl text-white text-xs outline-none cursor-pointer"
                    >
                      <option value="gamemaster">Minha Conta (Game Master)</option>
                      {internalList.map((char) => (
                        <option key={char.username} value={char.username}>
                          Ficha @{char.username}
                          {char.name && char.name !== char.username ? ` — ${char.name}` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="text-xs font-semibold text-white/80 block mb-1">
                    {currentSession.role === 'gamemaster'
                      ? changeIsGm || changeUser === 'gamemaster'
                        ? 'Senha Atual do Mestre'
                        : 'Senha do Game Master (Autorização)'
                      : 'Senha Atual da Ficha'}
                  </label>
                  <input
                    type="password"
                    required
                    placeholder={
                      currentSession.role === 'gamemaster'
                        ? 'Senha do Game Master'
                        : 'Sua senha atual'
                    }
                    value={changeOldPass}
                    onChange={(e) => setChangeOldPass(e.target.value)}
                    className="w-full px-3 py-2 bg-black/50 border border-white/15 focus:border-[var(--sheet-edge)] rounded-xl text-white text-xs outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-xs font-semibold text-white/80 block mb-1">Nova Senha</label>
                    <input
                      type="password"
                      required
                      placeholder="Nova senha"
                      value={changeNewPass}
                      onChange={(e) => setChangeNewPass(e.target.value)}
                      className="w-full px-3 py-2 bg-black/50 border border-white/15 focus:border-[var(--sheet-edge)] rounded-xl text-white text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-white/80 block mb-1">Confirmar Senha</label>
                    <input
                      type="password"
                      required
                      placeholder="Confirmar"
                      value={changeConfirmPass}
                      onChange={(e) => setChangeConfirmPass(e.target.value)}
                      className="w-full px-3 py-2 bg-black/50 border border-white/15 focus:border-[var(--sheet-edge)] rounded-xl text-white text-xs outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={loading}
              aria-busy={loading || undefined}
                    className="flex-1 py-2.5 rounded-xl sheet-primary text-white font-bold text-xs shadow-md cursor-pointer disabled:opacity-50"
                  >
                    {loading ? <Loader2 size={14} className="animate-spin inline mr-1" /> : <Key size={14} className="inline mr-1" />}
                    <span>Confirmar Nova Senha</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsChangingPassword(false)}
                    className="px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 text-xs font-semibold cursor-pointer"
                  >
                    Voltar
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="flex items-center justify-between pt-2 border-t border-white/10">
              <span className="text-[11px] text-white/50">Sessão</span>
              {onLogout && (
                <button
                  type="button"
                  onClick={() => {
                    onLogout();
                    if (onClose) onClose();
                  }}
                  className="text-xs text-rose-300 hover:text-rose-200 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer font-semibold"
                >
                  <LogOut size={13} />
                  <span>Sair da conta</span>
                </button>
              )}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Tab Switcher - Apenas Jogador e Mestre */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-black/40 border border-white/10 rounded-2xl">
            <button
              type="button"
              onClick={() => { setTab('player'); setError(null); }}
              className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                tab === 'player'
                  ? 'bg-violet-600/90 text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]'
                  : 'text-white/60 hover:text-white hover:bg-white/5'
              }`}
            >
              <User size={14} />
              <span>Jogador</span>
            </button>
            <button
              type="button"
              onClick={() => { setTab('gm'); setError(null); }}
              className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                tab === 'gm'
                  ? 'bg-amber-500 text-black shadow-[0_0_15px_rgba(245,158,11,0.4)] font-black'
                  : 'text-amber-300/70 hover:text-amber-200 hover:bg-white/5'
              }`}
            >
              <Crown size={14} />
              <span>Mestre</span>
            </button>
          </div>

          {error && (
            <div className="bg-rose-500/20 border border-rose-500/50 rounded-xl p-3 text-xs text-rose-300 font-medium flex items-center gap-2 animate-in fade-in">
              <AlertCircle size={16} className="shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

      {/* 1. PLAYER LOGIN TAB */}
      {tab === 'player' && (
        <form onSubmit={handlePlayerLogin} className="flex flex-col gap-3.5">
          {/* Quick-Select available sheets - só preenche o login */}
          {internalList.length > 0 && (
            <div>
              <label className="text-[11px] font-semibold text-white/70 block mb-1.5">
                Fichas salvas (Clique para preencher o login):
              </label>
              <div className="flex flex-wrap gap-1.5">
                {internalList.map((c) => (
                  <button
                    key={c.username}
                    type="button"
                    onClick={() => selectQuickUser(c.username)}
                    title={`Ficha do usuário: ${c.username}`}
                    className={`px-2.5 py-1 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                      playerUsername === c.username
                        ? 'bg-violet-500/30 border-violet-400 text-white shadow-[0_0_10px_rgba(168,85,247,0.3)]'
                        : 'bg-white/5 border-white/10 hover:border-white/20 text-white/70 hover:text-white'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block shrink-0"
                      style={{ backgroundColor: c.color || '#a855f7' }}
                    />
                    <span>{c.username}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="text-xs font-semibold text-white/80 block mb-1">
              Nome de Usuário / Login
            </label>
            <input
              type="text"
              required
              placeholder="Vazio"
              value={playerUsername}
              onChange={(e) => setPlayerUsername(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-black/50 border border-white/15 focus:border-[var(--sheet-edge)] rounded-xl text-white text-xs outline-none transition-colors"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-white/80 block mb-1">
              Senha da Ficha
            </label>
            <input
              type="password"
              required
              placeholder="Digite a senha"
              value={playerPassword}
              onChange={(e) => setPlayerPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-black/50 border border-white/15 focus:border-[var(--sheet-edge)] rounded-xl text-white text-xs outline-none transition-colors"
            />
          </div>

          <div className="pt-1 flex flex-col gap-2">
            <button
              type="submit"
              disabled={loading}
              aria-busy={loading || undefined}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-bold text-xs shadow-lg shadow-violet-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Lock size={15} />}
              <span>Entrar & Carregar Ficha</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setError(null);
                setIsNewSheetModalOpen(true);
              }}
              className="w-full py-2.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-400/35 hover:border-cyan-400/60 text-cyan-200 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-[0_0_20px_rgba(6,182,212,0.12)]"
            >
              <UserPlus size={15} className="text-cyan-300" />
              <span>Nova ficha</span>
            </button>
          </div>
        </form>
      )}

      {/* 2. GAME MASTER LOGIN TAB */}
      {tab === 'gm' && (
        <form onSubmit={handleGmLogin} className="flex flex-col gap-3.5">
          <div className="bg-amber-500/10 border border-amber-400/30 rounded-xl p-3 text-xs text-amber-200/90 leading-relaxed">
            <div className="flex items-center gap-2 font-bold text-amber-300 mb-1">
              <Crown size={15} />
              <span>Conta do Game Master</span>
            </div>
            <p>
              A conta do Mestre conecta todas as fichas dos jogadores da campanha. Como Mestre, você tem visão total, controle da timeline do Battle Tracker e gerenciamento das fichas.
            </p>
          </div>

          <div>
            <label className="text-xs font-semibold text-white/80 block mb-1 flex items-center gap-1.5">
              <Key size={13} className="text-amber-400" />
              <span>Senha</span>
            </label>
            <input
              type="password"
              required
              autoFocus
              placeholder="Digite a senha"
              value={gmPassword}
              onChange={(e) => setGmPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-black/50 border border-amber-400/40 focus:border-amber-400 rounded-xl text-white text-xs outline-none transition-colors"
            />
          </div>

          <div className="pt-1">
            <button
              type="submit"
              disabled={loading}
              aria-busy={loading || undefined}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-black text-xs shadow-lg shadow-amber-500/30 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              {loading ? <Loader2 size={16} className="animate-spin text-black" /> : <ShieldCheck size={16} />}
              <span>Entrar como Game Master</span>
            </button>
          </div>
        </form>
      )}

      </>
    )}
  </div>
  );

  if (isInitialScreen) {
    return (
      <>
        {cardContent}
        {isNewSheetModalOpen && (
          <DockReturnContext.Provider value={null}><Suspense fallback={<DialogLoading title="Criação de ficha" onClose={()=>setIsNewSheetModalOpen(false)}/>}>
            <NewSheetRegistrationModal
              isOpen={isNewSheetModalOpen}
              onClose={() => setIsNewSheetModalOpen(false)}
              onRegistrationComplete={handleNewSheetComplete}
            />
          </Suspense></DockReturnContext.Provider>
        )}
      </>
    );
  }

  return typeof document === "undefined" ? null : (
    <>
      {createPortal(
        <div
          ref={dialogRef} tabIndex={-1} role="dialog"
          aria-modal="true" aria-label="Autenticação e conta" style={{zIndex}}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/85 backdrop-blur-md animate-in fade-in duration-200 cosmic-overlay cosmic-legacy-dialog"
          onClick={e=>{e.stopPropagation();if(e.target===e.currentTarget&&isTopLayer())onClose?.()}}
        >
          {cardContent}
        </div>,document.body
      )}
      {isNewSheetModalOpen && (
        <DockReturnContext.Provider value={null}><Suspense fallback={<DialogLoading title="Criação de ficha" onClose={()=>setIsNewSheetModalOpen(false)}/>}>
          <NewSheetRegistrationModal
            isOpen={isNewSheetModalOpen}
            onClose={() => setIsNewSheetModalOpen(false)}
            onRegistrationComplete={handleNewSheetComplete}
          />
        </Suspense></DockReturnContext.Provider>
      )}
    </>
  );
};
