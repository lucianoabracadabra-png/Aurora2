import {useEffect,useState,useSyncExternalStore} from 'react';
import {Download,Maximize,Minimize,Smartphone} from 'lucide-react';
import {Modal} from './ui/Modal';
import {getInstallSnapshot,isAppleMobile,promptAuroraInstall,subscribeInstallOffer} from '../utils/pwaInstall';

const readDisplay = () => {
  const fullscreen = Boolean(document.fullscreenElement);
  const installed = Boolean((navigator as Navigator & {standalone?: boolean}).standalone) ||
    window.matchMedia('(display-mode: standalone)').matches ||
    (!fullscreen && window.matchMedia('(display-mode: fullscreen)').matches);
  return {fullscreen,installed,canFullscreen: Boolean(document.fullscreenEnabled && document.documentElement.requestFullscreen)};
};

export function LoginAppActions({helpOpen,onHelpOpenChange,onInteract}: {
  helpOpen: boolean;
  onHelpOpenChange: (open: boolean) => void;
  onInteract: () => void;
}) {
  const install = useSyncExternalStore(subscribeInstallOffer,getInstallSnapshot,getInstallSnapshot);
  const [display,setDisplay] = useState(readDisplay);
  const [message,setMessage] = useState('');
  const apple = isAppleMobile(navigator);
  const touch = navigator.maxTouchPoints > 0 || /Android/i.test(navigator.userAgent);

  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)');
    const fullscreen = window.matchMedia('(display-mode: fullscreen)');
    const update = () => setDisplay(readDisplay());
    document.addEventListener('fullscreenchange',update);
    standalone.addEventListener('change',update);
    fullscreen.addEventListener('change',update);
    update();
    return () => {
      document.removeEventListener('fullscreenchange',update);
      standalone.removeEventListener('change',update);
      fullscreen.removeEventListener('change',update);
    };
  }, []);

  const showInstall = !display.installed && !install.installedHere && (install.canPrompt || touch || apple);
  const showFullscreen = !display.installed && (display.canFullscreen || display.fullscreen);
  const handleInstall = async () => {
    onInteract();
    setMessage('');
    if (!install.canPrompt) {onHelpOpenChange(true);return}
    const result = await promptAuroraInstall();
    if (result === 'unavailable') onHelpOpenChange(true);
  };
  const toggleFullscreen = async () => {
    onInteract();
    setMessage('');
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      setMessage('O navegador não permitiu a tela cheia. Você pode instalar o Aurora na tela inicial.');
    }
  };

  return (
    <>
      {(showInstall || showFullscreen || message) && (
        <div data-login-app-actions className="mt-3 flex max-w-full flex-col items-center gap-2 px-4">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {showInstall && (
              <button type="button" onClick={()=>void handleInstall()}
                className="cosmic-dialog-action inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/12 bg-[#06040f]/45 px-3 text-xs font-semibold text-violet-200/75 hover:text-white focus-visible:outline-2 focus-visible:outline-violet-300 cursor-pointer">
                <Download size={15} aria-hidden="true"/> Instalar aplicativo
              </button>
            )}
            {showFullscreen && (
              <button type="button" onClick={()=>void toggleFullscreen()}
                className="cosmic-dialog-action inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/12 bg-[#06040f]/45 px-3 text-xs font-semibold text-violet-200/75 hover:text-white focus-visible:outline-2 focus-visible:outline-violet-300 cursor-pointer"
                aria-label={display.fullscreen?'Sair da tela cheia':'Tela cheia'}
                aria-pressed={display.fullscreen}>
                {display.fullscreen?<Minimize size={15} aria-hidden="true"/>:<Maximize size={15} aria-hidden="true"/>}
                {display.fullscreen?'Sair da tela cheia':'Tela cheia'}
              </button>
            )}
          </div>
          {message && <p role="status" className="text-center text-xs text-white/65">{message}</p>}
        </div>
      )}
      <Modal isOpen={helpOpen} onClose={()=>onHelpOpenChange(false)} title="Instalar Aurora" maxWidth="sm" theme="violet" icon={<Smartphone size={18}/>}>
        <div className="flex flex-col gap-4 text-sm leading-relaxed text-slate-200">
          {apple ? (
            <ol className="list-decimal space-y-2 pl-5">
              <li>Abra o Aurora no Safari.</li>
              <li>Toque em Compartilhar e escolha Adicionar à Tela de Início.</li>
              <li>Se aparecer, ative Abrir como App da Web e confirme em Adicionar.</li>
            </ol>
          ) : (
            <ol className="list-decimal space-y-2 pl-5">
              <li>Abra o menu do navegador.</li>
              <li>Escolha Instalar app ou Adicionar à tela inicial.</li>
              <li>Confirme e abra o Aurora pelo ícone criado.</li>
            </ol>
          )}
          <p className="text-xs text-white/55">O Aurora continua usando a versão online, com as mesmas campanhas e fichas.</p>
          <button type="button" onClick={()=>onHelpOpenChange(false)} className="cosmic-dialog-action self-end px-4 py-2 cursor-pointer">Entendi</button>
        </div>
      </Modal>
    </>
  );
}
