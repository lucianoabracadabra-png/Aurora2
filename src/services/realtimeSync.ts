import { CharacterData, BodyHealth, InitiativePrompt, RollBucketEntry, CampaignWorkspaceState } from '../types';
import { supabase } from './storageApi';
import { parseCampaignNotesEnvelope } from '../utils/campaignWorkspace';

export interface SheetSyncMessage {
  username: string;
  name?: string;
  color?: string;
  character: CharacterData;
  updatedAt: string;
}

export interface DeleteSheetSyncMessage {
  username: string;
}

export interface AccountRenamedSyncMessage {
  oldUsername: string;
  newUsername: string;
  newName: string;
}

export interface BattleSyncMessage {
  currentTick: number;
  previousTick: number;
  minTimespan: number;
  entities: any[];
  initiativePrompt?: InitiativePrompt | null;
  updatedAt: string;
}

export interface EntityHealthSyncMessage {
  entityId: string;
  health: BodyHealth;
  updatedAt: string;
  updater?: string;
}

type BattleListener = (battle: BattleSyncMessage) => void;
type EntityHealthListener = (msg: EntityHealthSyncMessage) => void;
type SheetListener = (sheet: SheetSyncMessage) => void;
type DeleteSheetListener = (data: DeleteSheetSyncMessage) => void;
type PeerCountListener = (count: number) => void;
type InitiativePromptListener = (prompt: InitiativePrompt | null) => void;
type RollAddedListener = (entry: RollBucketEntry) => void;
type RollConfigListener = (visibleSheetKeys: string[] | null) => void;
type CampaignWorkspaceListener = (workspace: CampaignWorkspaceState) => void;
type AccountRenamedListener = (msg: AccountRenamedSyncMessage) => void;

class RealtimeSyncService {
  private isInitialized = false;
  private peerCount = 0;

  // Supabase Realtime Channel
  private supabaseChannel: any = null;

  // Listeners
  private battleListeners = new Set<BattleListener>();
  private entityHealthListeners = new Set<EntityHealthListener>();
  private sheetListeners = new Set<SheetListener>();
  private deleteSheetListeners = new Set<DeleteSheetListener>();
  private peerCountListeners = new Set<PeerCountListener>();
  private initiativePromptListeners = new Set<InitiativePromptListener>();
  private rollAddedListeners = new Set<RollAddedListener>();
  private rollConfigListeners = new Set<RollConfigListener>();
  private campaignWorkspaceListeners = new Set<CampaignWorkspaceListener>();
  private accountRenamedListeners = new Set<AccountRenamedListener>();

  // Local BroadcastChannel for instant multi-tab sync on same machine
  private localChannel: BroadcastChannel | null = null;

  init() {
    if (this.isInitialized || typeof window === 'undefined') return;
    this.isInitialized = true;

    // 1. Local BroadcastChannel for instant multi-tab sync
    try {
      this.localChannel = new BroadcastChannel('aurora_rpg_local_sync');
      this.localChannel.onmessage = (event) => {
        const { type, data } = event.data || {};
        if (type === 'BATTLE') {
          this.battleListeners.forEach((fn) => fn(data));
        } else if (type === 'ENTITY_HEALTH') {
          this.entityHealthListeners.forEach((fn) => fn(data));
        } else if (type === 'SHEET') {
          this.sheetListeners.forEach((fn) => fn(data));
        } else if (type === 'DELETE_SHEET') {
          this.deleteSheetListeners.forEach((fn) => fn(data));
        } else if (type === 'INITIATIVE_PROMPT') {
          this.initiativePromptListeners.forEach((fn) => fn(data ?? null));
        } else if (type === 'ROLL_ADDED') {
          if (data) this.rollAddedListeners.forEach((fn) => fn(data));
        } else if (type === 'ROLL_CONFIG') {
          this.rollConfigListeners.forEach((fn) => fn(data ?? null));
        } else if (type === 'CAMPAIGN_WORKSPACE') {
          if (data) this.campaignWorkspaceListeners.forEach((fn) => fn(data));
        } else if (type === 'ACCOUNT_RENAMED') {
          if (data) this.accountRenamedListeners.forEach((fn) => fn(data));
        }
      };
    } catch {}

    // 2. Supabase Realtime Channel (WebSocket Pub/Sub + Presence)
    try {
      const clientPresenceKey = `client_${Math.random().toString(36).slice(2, 10)}`;
      this.supabaseChannel = supabase.channel('arcana_room', {
        config: {
          broadcast: { self: false },
          presence: { key: clientPresenceKey },
        },
      });

      this.supabaseChannel
        .on('broadcast', { event: 'battle_update' }, ({ payload }: any) => {
          if (payload) this.battleListeners.forEach((fn) => fn(payload));
        })
        .on('broadcast', { event: 'entity_health_update' }, ({ payload }: any) => {
          if (payload) this.entityHealthListeners.forEach((fn) => fn(payload));
        })
        .on('broadcast', { event: 'sheet_update' }, ({ payload }: any) => {
          if (payload) this.sheetListeners.forEach((fn) => fn(payload));
        })
        .on('broadcast', { event: 'delete_sheet' }, ({ payload }: any) => {
          if (payload) this.deleteSheetListeners.forEach((fn) => fn(payload));
        })
        .on('broadcast', { event: 'initiative_prompt' }, ({ payload }: any) => {
          this.initiativePromptListeners.forEach((fn) => fn(payload?.prompt ?? null));
        })
        .on('broadcast', { event: 'roll_added' }, ({ payload }: any) => {
          if (payload?.entry) this.rollAddedListeners.forEach((fn) => fn(payload.entry));
        })
        .on('broadcast', { event: 'roll_config_update' }, ({ payload }: any) => {
          this.rollConfigListeners.forEach((fn) => fn(payload?.visibleSheetKeys ?? null));
        })
        .on('broadcast', { event: 'campaign_workspace_update' }, ({ payload }: any) => {
          if (payload?.workspace) {
            this.campaignWorkspaceListeners.forEach((fn) => fn(payload.workspace));
          }
        })
        .on('broadcast', { event: 'account_renamed' }, ({ payload }: any) => {
          if (payload) {
            this.accountRenamedListeners.forEach((fn) => fn(payload));
          }
        })
        .on('presence', { event: 'sync' }, () => {
          try {
            const state = this.supabaseChannel?.presenceState?.() || {};
            const keys = Object.keys(state).filter((k) => k !== clientPresenceKey);
            this.peerCount = keys.length;
            this.notifyPeerCount();
          } catch {}
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'battle' }, (payload: any) => {
          if (payload?.new?.data) {
            this.battleListeners.forEach((fn) => fn(payload.new.data));
          }
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'characters' }, (payload: any) => {
          if (payload?.new) {
            const c = payload.new;
            this.sheetListeners.forEach((fn) =>
              fn({
                username: c.username,
                name: c.name,
                color: c.color,
                character: c.character,
                updatedAt: c.updated_at,
              })
            );
          }
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'gamemaster' }, (payload: any) => {
          const notes = payload?.new?.campaign_notes;
          if (typeof notes === 'string') {
            const parsed = parseCampaignNotesEnvelope(notes, payload?.new?.connected_characters || []);
            if (parsed.hasStoredWorkspace) {
              this.campaignWorkspaceListeners.forEach((fn) => fn(parsed.workspace));
            }
          }
        })
        .subscribe(async (status: string) => {
          console.log('[Supabase:Realtime] Channel status:', status);
          if (status === 'SUBSCRIBED') {
            try {
              await this.supabaseChannel?.track?.({ online_at: new Date().toISOString() });
            } catch {}
          }
        });
    } catch (err) {
      console.warn('[RealtimeSync] Supabase Realtime init error:', err);
    }
  }

  broadcastBattle(battle: BattleSyncMessage) {
    try {
      this.localChannel?.postMessage({ type: 'BATTLE', data: battle });
    } catch {}

    try {
      if (this.supabaseChannel) {
        this.supabaseChannel.send({
          type: 'broadcast',
          event: 'battle_update',
          payload: battle,
        });
      }
    } catch {}
  }

  broadcastEntityHealth(msg: EntityHealthSyncMessage) {
    try {
      this.localChannel?.postMessage({ type: 'ENTITY_HEALTH', data: msg });
    } catch {}

    try {
      if (this.supabaseChannel) {
        this.supabaseChannel.send({
          type: 'broadcast',
          event: 'entity_health_update',
          payload: msg,
        });
      }
    } catch {}
  }

  broadcastSheet(sheet: SheetSyncMessage) {
    try {
      this.localChannel?.postMessage({ type: 'SHEET', data: sheet });
    } catch {}

    try {
      if (this.supabaseChannel) {
        this.supabaseChannel.send({
          type: 'broadcast',
          event: 'sheet_update',
          payload: sheet,
        });
      }
    } catch {}
  }

  broadcastDeleteSheet(username: string) {
    try {
      this.localChannel?.postMessage({ type: 'DELETE_SHEET', data: { username } });
    } catch {}

    try {
      if (this.supabaseChannel) {
        this.supabaseChannel.send({
          type: 'broadcast',
          event: 'delete_sheet',
          payload: { username },
        });
      }
    } catch {}
  }

  broadcastInitiativePrompt(prompt: InitiativePrompt | null) {
    try {
      this.localChannel?.postMessage({ type: 'INITIATIVE_PROMPT', data: prompt });
    } catch {}

    try {
      if (this.supabaseChannel) {
        this.supabaseChannel.send({
          type: 'broadcast',
          event: 'initiative_prompt',
          payload: { prompt },
        });
      }
    } catch {}
  }

  broadcastRollEntry(entry: RollBucketEntry) {
    try {
      this.localChannel?.postMessage({ type: 'ROLL_ADDED', data: entry });
    } catch {}

    try {
      if (this.supabaseChannel) {
        this.supabaseChannel.send({
          type: 'broadcast',
          event: 'roll_added',
          payload: { entry },
        });
      }
    } catch {}
  }


  broadcastRollConfig(visibleSheetKeys: string[] | null) {
    try {
      this.localChannel?.postMessage({ type: 'ROLL_CONFIG', data: visibleSheetKeys });
    } catch {}

    try {
      if (this.supabaseChannel) {
        this.supabaseChannel.send({
          type: 'broadcast',
          event: 'roll_config_update',
          payload: { visibleSheetKeys },
        });
      }
    } catch {}
  }

  broadcastCampaignWorkspace(workspace: CampaignWorkspaceState) {
    try {
      this.localChannel?.postMessage({ type: 'CAMPAIGN_WORKSPACE', data: workspace });
    } catch {}

    try {
      if (this.supabaseChannel) {
        this.supabaseChannel.send({
          type: 'broadcast',
          event: 'campaign_workspace_update',
          payload: { workspace },
        });
      }
    } catch {}
  }

  broadcastAccountRenamed(msg: AccountRenamedSyncMessage) {
    try {
      this.localChannel?.postMessage({ type: 'ACCOUNT_RENAMED', data: msg });
    } catch {}

    try {
      if (this.supabaseChannel) {
        this.supabaseChannel.send({
          type: 'broadcast',
          event: 'account_renamed',
          payload: msg,
        });
      }
    } catch {}
  }

  onBattleUpdate(fn: BattleListener): () => void {
    this.battleListeners.add(fn);
    return () => this.battleListeners.delete(fn);
  }

  onEntityHealthUpdate(fn: EntityHealthListener): () => void {
    this.entityHealthListeners.add(fn);
    return () => this.entityHealthListeners.delete(fn);
  }

  onSheetUpdate(fn: SheetListener): () => void {
    this.sheetListeners.add(fn);
    return () => this.sheetListeners.delete(fn);
  }

  onDeleteSheet(fn: DeleteSheetListener): () => void {
    this.deleteSheetListeners.add(fn);
    return () => this.deleteSheetListeners.delete(fn);
  }

  onInitiativePrompt(fn: InitiativePromptListener): () => void {
    this.initiativePromptListeners.add(fn);
    return () => this.initiativePromptListeners.delete(fn);
  }

  onRollAdded(fn: RollAddedListener): () => void {
    this.rollAddedListeners.add(fn);
    return () => this.rollAddedListeners.delete(fn);
  }


  onRollConfigUpdate(fn: RollConfigListener): () => void {
    this.rollConfigListeners.add(fn);
    return () => this.rollConfigListeners.delete(fn);
  }

  onCampaignWorkspaceUpdate(fn: CampaignWorkspaceListener): () => void {
    this.campaignWorkspaceListeners.add(fn);
    return () => this.campaignWorkspaceListeners.delete(fn);
  }

  onAccountRenamed(fn: AccountRenamedListener): () => void {
    this.accountRenamedListeners.add(fn);
    return () => this.accountRenamedListeners.delete(fn);
  }

  onPeerCountChange(fn: PeerCountListener): () => void {
    this.peerCountListeners.add(fn);
    fn(this.peerCount);
    return () => this.peerCountListeners.delete(fn);
  }

  private notifyPeerCount() {
    const count = this.peerCount;
    this.peerCountListeners.forEach((fn) => fn(count));
  }

  getConnectedPeersCount(): number {
    return this.peerCount;
  }

  cleanup() {
    if (this.supabaseChannel) {
      try {
        supabase.removeChannel(this.supabaseChannel);
      } catch (err) {
        console.warn('[RealtimeSync] Error removing Supabase channel:', err);
      }
      this.supabaseChannel = null;
    }
    if (this.localChannel) {
      try {
        this.localChannel.close();
      } catch {}
      this.localChannel = null;
    }
    this.peerCount = 0;
    this.battleListeners.clear();
    this.entityHealthListeners.clear();
    this.sheetListeners.clear();
    this.deleteSheetListeners.clear();
    this.initiativePromptListeners.clear();
    this.rollAddedListeners.clear();
    this.rollConfigListeners.clear();
    this.campaignWorkspaceListeners.clear();
    this.accountRenamedListeners.clear();
    this.peerCountListeners.clear();
    this.isInitialized = false;
  }
}

export const realtimeSync = new RealtimeSyncService();
