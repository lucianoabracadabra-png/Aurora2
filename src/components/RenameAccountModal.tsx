import React, { useEffect, useState } from 'react';
import { UserCog, Loader2, ShieldCheck, AlertCircle, AtSign, User } from 'lucide-react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';

interface RenameAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  characterUsername: string;
  characterName: string;
  onConfirmRename: (params: {
    oldUsername: string;
    newUsername: string;
    newName: string;
    gmPassword: string;
  }) => Promise<string | void>;
}

export const RenameAccountModal: React.FC<RenameAccountModalProps> = ({
  isOpen,
  onClose,
  characterUsername,
  characterName,
  onConfirmRename,
}) => {
  const [newName, setNewName] = useState(characterName || '');
  const [newUsername, setNewUsername] = useState(characterUsername || '');
  const [gmPassword, setGmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setNewName(characterName || '');
      setNewUsername(characterUsername || '');
      setGmPassword('');
      setError(null);
      setSuccessMessage(null);
      setIsSubmitting(false);
    }
  }, [isOpen, characterUsername, characterName]);

  const cleanTargetHandle = newUsername
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]/g, '');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);
    setSuccessMessage(null);

    if (!newName.trim()) {
      setError('Informe o nome do personagem.');
      return;
    }
    if (!cleanTargetHandle || cleanTargetHandle.length < 2) {
      setError('O login deve ter pelo menos 2 caracteres (letras, números, _ ou -).');
      return;
    }
    if (!gmPassword) {
      setError('Informe a senha do Game Master para autorizar a alteração.');
      return;
    }

    try {
      setIsSubmitting(true);
      const msg = await onConfirmRename({
        oldUsername: characterUsername,
        newUsername: cleanTargetHandle,
        newName: newName.trim(),
        gmPassword,
      });
      setSuccessMessage(
        msg ||
          (cleanTargetHandle !== characterUsername
            ? `Conta atualizada para ${newName.trim()} (@${cleanTargetHandle}).`
            : `Nome da conta atualizado para ${newName.trim()}.`)
      );
      setGmPassword('');
    } catch (err: any) {
      setError(err?.message || 'Não foi possível atualizar nome/login da conta.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      theme="amber"
      maxWidth="md"
      icon={<UserCog size={18} />}
      title="Renomear Conta & Login"
      subtitle={`Conta atual: ${characterName || characterUsername} (@${characterUsername})`}
    >
      <div className="flex flex-col gap-3.5">
        <div className="bg-amber-500/10 border border-amber-400/25 rounded-xl p-3 text-xs text-amber-100/85 leading-relaxed">
          Altere o <strong className="text-white">nome exibido</strong> e/ou o{' '}
          <strong className="text-white font-mono">login de acesso</strong> desta conta. Campanhas e vínculos serão atualizados automaticamente.
        </div>

        {successMessage && (
          <div className="bg-emerald-500/20 border border-emerald-500/40 rounded-xl p-2.5 text-xs text-emerald-200 font-medium flex items-center gap-2">
            <ShieldCheck size={16} className="text-emerald-400 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {error && (
          <div className="bg-rose-500/20 border border-rose-500/45 rounded-xl p-2.5 text-xs text-rose-200 font-medium flex items-center gap-2">
            <AlertCircle size={16} className="text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div>
            <label className="block text-xs font-semibold text-white/80 mb-1 flex items-center gap-1.5">
              <User size={13} className="text-amber-300" />
              <span>Nome do Personagem</span>
            </label>
            <input
              type="text"
              required
              autoFocus
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Nome exibido na ficha e cards..."
              className="w-full px-3.5 py-2.5 bg-black/50 border border-white/15 focus:border-amber-400 rounded-xl text-white text-xs outline-none transition-colors placeholder:text-white/30"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/80 mb-1 flex items-center gap-1.5">
              <AtSign size={13} className="text-amber-300" />
              <span>Login da Conta</span>
            </label>
            <input
              type="text"
              required
              value={newUsername}
              onChange={(e) =>
                setNewUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))
              }
              placeholder="ex: kaelen"
              className="w-full px-3.5 py-2.5 bg-black/50 border border-white/15 focus:border-amber-400 rounded-xl text-amber-200 font-mono text-xs outline-none transition-colors placeholder:text-white/30"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/80 mb-1">
              Senha do Game Master (Autorização)
            </label>
            <input
              type="password"
              required
              value={gmPassword}
              onChange={(e) => setGmPassword(e.target.value)}
              placeholder="Digite a senha do GM..."
              className="w-full px-3.5 py-2.5 bg-black/50 border border-white/15 focus:border-amber-400 rounded-xl text-white text-xs outline-none transition-colors placeholder:text-white/30"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10 mt-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isSubmitting}
              onClick={onClose}
            >
              {successMessage ? 'Fechar' : 'Cancelar'}
            </Button>
            <Button
              type="submit"
              theme="amber"
              size="sm"
              disabled={isSubmitting}
              icon={
                isSubmitting ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <UserCog size={14} />
                )
              }
            >
              {isSubmitting ? 'Salvando...' : 'Salvar Alterações'}
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
};
