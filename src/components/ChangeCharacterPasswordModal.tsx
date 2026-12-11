import React, { useEffect, useState } from 'react';
import { Key, Loader2, ShieldCheck, AlertCircle } from 'lucide-react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';

interface ChangeCharacterPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  characterUsername: string;
  characterName: string;
  onConfirmChangePassword: (
    username: string,
    gmPassword: string,
    newPassword: string
  ) => Promise<string | void>;
}

export const ChangeCharacterPasswordModal: React.FC<ChangeCharacterPasswordModalProps> = ({
  isOpen,
  onClose,
  characterUsername,
  characterName,
  onConfirmChangePassword,
}) => {
  const [gmPassword, setGmPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setGmPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setError(null);
      setSuccessMessage(null);
      setIsSubmitting(false);
    } else {
      setError(null);
      setSuccessMessage(null);
    }
  }, [isOpen, characterUsername]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);
    setSuccessMessage(null);

    if (!gmPassword) {
      setError('Informe a senha do Game Master para autorizar.');
      return;
    }
    const trimmedNew = newPassword.trim();
    if (trimmedNew.length < 3) {
      setError('A nova senha deve ter pelo menos 3 caracteres.');
      return;
    }
    if (trimmedNew !== confirmPassword.trim()) {
      setError('A confirmação da nova senha não confere.');
      return;
    }

    try {
      setIsSubmitting(true);
      const message = await onConfirmChangePassword(characterUsername, gmPassword, trimmedNew);
      setSuccessMessage(
        message || `Senha da ficha @${characterUsername} atualizada com sucesso.`
      );
      setGmPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setError(err?.message || 'Não foi possível atualizar a senha da ficha.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayLabel =
    characterName && characterName !== characterUsername
      ? `@${characterUsername} (${characterName})`
      : `@${characterUsername}`;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      theme="amber"
      maxWidth="md"
      icon={<Key size={18} />}
      title="Alterar Senha da Ficha"
      subtitle={displayLabel}
    >
      <div className="flex flex-col gap-3.5">
        <div className="bg-amber-500/10 border border-amber-400/25 rounded-xl p-3 text-xs text-amber-100/85 leading-relaxed">
          Defina uma nova senha de acesso para a ficha{' '}
          <strong className="text-white font-mono">@{characterUsername}</strong>{' '}
          usando a credencial do Game Master.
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
            <label className="block text-xs font-semibold text-white/80 mb-1">
              Senha do Game Master
            </label>
            <input
              type="password"
              required
              autoFocus
              placeholder="Digite a senha do GM..."
              value={gmPassword}
              onChange={(e) => setGmPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-black/50 border border-white/15 focus:border-amber-400 rounded-xl text-white text-xs outline-none transition-colors placeholder:text-white/30"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-white/80 mb-1">
                Nova Senha da Ficha
              </label>
              <input
                type="password"
                required
                minLength={3}
                placeholder="Mín. 3 caracteres"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-black/50 border border-white/15 focus:border-amber-400 rounded-xl text-white text-xs outline-none transition-colors placeholder:text-white/30"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/80 mb-1">
                Confirmar Nova Senha
              </label>
              <input
                type="password"
                required
                minLength={3}
                placeholder="Repita a nova senha"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-black/50 border border-white/15 focus:border-amber-400 rounded-xl text-white text-xs outline-none transition-colors placeholder:text-white/30"
              />
            </div>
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
              icon={isSubmitting ? <Loader2 size={14} className="animate-spin" /> : <Key size={14} />}
            >
              {isSubmitting ? 'Salvando...' : 'Atualizar Senha'}
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
};
