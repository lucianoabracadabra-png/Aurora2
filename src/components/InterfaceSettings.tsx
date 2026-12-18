import React from 'react';
import {Settings2} from 'lucide-react';
import {usePreference} from '../utils/interfacePreferences';
import {Modal} from './ui/Modal';

function Option({name,label,hint}:{name:'snap'|'parallax';label:string;hint:string}) {
  const [active,toggle] = usePreference(name);
  return <button type="button" role="switch" aria-label={label} aria-checked={active} onClick={toggle}
    className="cosmic-section-c border flex items-center gap-4 p-4 w-full text-left cursor-pointer">
    <span className="flex-1"><span className="block font-semibold text-sm">{label}</span>
      <span className="block text-xs text-slate-400 mt-1">{hint}</span></span>
    <span className={'rounded-full p-1 w-12 '+(active ? 'bg-violet-600':'bg-slate-600')}>
      <span className={'block size-5 bg-white rounded-full motion-safe:transition-transform '+(active?'translate-x-5':'')}/>
    </span>
  </button>;
}

export function InterfaceSettings({onClose}:{onClose:()=>void}) {
  return <Modal isOpen onClose={onClose} icon={<Settings2 size={18}/>} title="Configurações" subtitle="Neste navegador" maxWidth="sm">
    <div className="space-y-3">
      <Option name="snap" label="Snap" hint="Alinha a rolagem ao início das seções da ficha e do combate."/>
      <Option name="parallax" label="Parallax" hint="Move o fundo com o mouse ou a inclinação do celular."/>
    </div>
  </Modal>;
}
