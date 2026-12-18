import React, {useState} from 'react';
import {Users} from 'lucide-react';
import type {CampaignCharacter} from '../types';
import {MiniCharacterSheetModal} from './battle/MiniCharacterSheetModal';
import {extractCombatProfile} from '../utils/combatTrackerHelpers';
import {sheetAccent} from '../utils/sheetAccent';
import {Modal} from './ui/Modal';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  peers: CampaignCharacter[];
}

export function CampaignPeerModal({isOpen,onClose,peers}:Props) {
  const [selected,setSelected] = useState('');
  const peer = peers.find(p=>p.id === selected) || peers[0];
  if (!peer) return <Modal isOpen={isOpen} onClose={onClose} title="Grupo" icon={<Users size={18}/>}>
    <p className="text-sm text-slate-300">Nenhum outro personagem nesta campanha.</p>
  </Modal>;
  return <MiniCharacterSheetModal isOpen={isOpen} onClose={onClose}
    characterData={peer.data} characterName={peer.data.identity.name || peer.name}
    characterAvatar={peer.data.identity.avatarUrl || peer.avatarUrl}
    combatProfile={extractCombatProfile(peer.data)} playerEntity={null}
    selector={peers.length > 1 && <div aria-label="Personagens do grupo" role="group"
      className="flex gap-2 overflow-x-auto pb-1">
      {peers.map(p=><button type="button" aria-pressed={p.id===peer.id} key={p.id}
        onClick={event=>{setSelected(p.id);event.currentTarget.scrollIntoView({block:'nearest',inline:'nearest'})}}
        style={sheetAccent(p.color)}
        className="min-h-11 px-3 shrink-0 rounded-full border border-white/10 text-sm cursor-pointer text-slate-300 aria-pressed:bg-[var(--sheet-fill)] aria-pressed:border-[var(--sheet-edge)] aria-pressed:text-white">
        {p.data.identity.name || p.name}
      </button>)}
    </div>}/>
}