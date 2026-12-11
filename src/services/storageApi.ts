import { createClient } from '@supabase/supabase-js';
import { CharacterData, CombatEntity, BattleTrackerState, BodyHealth, DamageType, RollBucketEntry } from '../types';
import { createEmptyCharacterData } from '../initialState';
import { realtimeSync } from './realtimeSync';

export const SUPABASE_URL = 'https://urofgdfhpvjcnwmdjvsp.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_fhOfzCrFNg8QW3ehyXEDCg_Qk-_bgDQ';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

function hasLocalExpressBackend(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1' || host.endsWith('.run.app');
}

export interface CharacterSummary {
  id: string;
  username: string;
  name: string;
  avatarUrl?: string;
  color: string;
  origin?: string;
  updatedAt?: string;
}

export interface GmData {
  role: 'gamemaster';
  name: string;
  connectedCharacters: string[];
  campaignNotes: string;
  updatedAt?: string;
}

export interface AuthSession {
  role: 'gamemaster' | 'player' | 'guest';
  username: string;
  name: string;
  color?: string;
}

type LogLevel = 'info' | 'warn' | 'error' | 'success';

function logStorage(level: LogLevel, op: string, msg: string, details?: any) {
  const timestamp = new Date().toISOString();
  const prefix = `[SupabaseStorage:${op}] [${timestamp}]`;
  if (level === 'error') {
    console.error(`${prefix} ❌ ${msg}`, details !== undefined ? details : '');
  } else if (level === 'warn') {
    console.warn(`${prefix} ⚠️ ${msg}`, details !== undefined ? details : '');
  } else if (level === 'success') {
    console.log(`${prefix} ✅ ${msg}`, details !== undefined ? details : '');
  } else {
    console.log(`${prefix} ℹ️ ${msg}`, details !== undefined ? details : '');
  }
}

const DEFAULT_SEEDS: Record<string, any> = {
  characters: {
    jose: {
      username: 'jose',
      password: '123123123',
      name: 'Jose',
      color: '#a855f7',
      character: createEmptyCharacterData('Jose', '#a855f7')
    },
    breno: {
      username: 'breno',
      password: '123123123',
      name: 'Breno',
      color: '#06b6d4',
      character: createEmptyCharacterData('Breno', '#06b6d4')
    },
    lucas: {
      username: 'lucas',
      password: '123123123',
      name: 'Lucas',
      color: '#10b981',
      character: createEmptyCharacterData('Lucas', '#10b981')
    },
    gabo: {
      username: 'gabo',
      password: '123123123',
      name: 'Gabo',
      color: '#f59e0b',
      character: createEmptyCharacterData('Gabo', '#f59e0b')
    },
    kami: {
      username: 'kami',
      password: '123123123',
      name: 'Kami',
      color: '#ec4899',
      character: createEmptyCharacterData('Kami', '#ec4899')
    }
  },
  gamemaster: {
    role: 'gamemaster',
    name: 'Game Master',
    password: 'saidaquiburro',
    connectedCharacters: ['jose', 'breno', 'lucas', 'gabo', 'kami'],
    campaignNotes: 'Campanha Principal Arcana - Sistema Supabase Conectado'
  },
  battle: {
    currentTick: 0,
    previousTick: 0,
    minTimespan: 15,
    entities: [
      { id: 'player-jose', name: 'Jose', type: 'player', color: '#a855f7', currentTick: 0, history: [], steps: [], hp: 20, maxHp: 20, defaultDelay: 3 },
      { id: 'player-breno', name: 'Breno', type: 'player', color: '#06b6d4', currentTick: 0, history: [], steps: [], hp: 20, maxHp: 20, defaultDelay: 3 },
      { id: 'player-lucas', name: 'Lucas', type: 'player', color: '#10b981', currentTick: 0, history: [], steps: [], hp: 20, maxHp: 20, defaultDelay: 3 },
      { id: 'player-gabo', name: 'Gabo', type: 'player', color: '#f59e0b', currentTick: 0, history: [], steps: [], hp: 20, maxHp: 20, defaultDelay: 3 },
      { id: 'player-kami', name: 'Kami', type: 'player', color: '#ec4899', currentTick: 0, history: [], steps: [], hp: 20, maxHp: 20, defaultDelay: 3 }
    ]
  }
};

const MASTER_CACHE_KEY = 'arcana_supabase_cache';

function getLocalMasterData(): any {
  try {
    const saved = localStorage.getItem(MASTER_CACHE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.characters && Object.keys(parsed.characters).length > 0) {
        return parsed;
      }
    }
  } catch {}
  return DEFAULT_SEEDS;
}

function saveLocalMasterData(data: any) {
  try {
    localStorage.setItem(MASTER_CACHE_KEY, JSON.stringify(data));
  } catch {}
}

function sheetReadError(error:{code?:string;message?:string}):Error{
 const code=String(error.code??'').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,30);
 logStorage('warn','sheetRead','Consulta remota não confirmada.',{code,message:error.message});
 return new Error('Não foi possível consultar as fichas no Supabase'+(code?' ('+code+')':'')+'. Nenhuma ficha vazia foi criada.');
}
function verifiedSheetRow(row:any){
 if(!row||typeof row.username!=='string'||!row.username||typeof row.updated_at!=='string'||!Number.isFinite(Date.parse(row.updated_at))||!row.character||typeof row.character!=='object'||Array.isArray(row.character)||!row.character.identity||typeof row.character.identity!=='object')throw new Error('O servidor retornou uma ficha sem dados ou revisão válida.');
 const data=row.character as CharacterData;
 return {id:'char-'+row.username,username:row.username,name:data.identity.name||row.name||row.username,avatarUrl:data.identity.avatarUrl,color:row.color||'#a855f7',data,revision:row.updated_at as string};
}

export const StorageApi = {
  async getStatus(): Promise<{ status: string; storageType: string; dataDir: string }> {
    return { status: 'online', storageType: 'supabase', dataDir: SUPABASE_URL };
  },

  async login(username: string, password: string, isGm = false) {
    const cleanUser = username.toLowerCase().trim().replace(/[^a-z0-9_-]/g, '');
    logStorage('info', 'login', `Processando login para username: "${cleanUser}" (isGm=${isGm})...`);

    // 1. GM Authentication
    if (isGm || cleanUser === 'gm' || cleanUser === 'gamemaster' || cleanUser === 'mestre') {
      let gmPass = 'saidaquiburro';
      let gmName = 'Game Master';
      let connectedChars = ['jose', 'breno', 'lucas', 'gabo', 'kami'];
      let campaignNotes = 'Campanha Principal Arcana';
      let updatedAt = new Date().toISOString();

      try {
        const { data: gmRecord, error } = await supabase.from('gamemaster').select('*').eq('id', 'gm').single();
        if (!error && gmRecord) {
          gmPass = gmRecord.password || gmPass;
          gmName = gmRecord.name || gmName;
          connectedChars = gmRecord.connected_characters || connectedChars;
          campaignNotes = gmRecord.campaign_notes || campaignNotes;
          updatedAt = gmRecord.updated_at || updatedAt;
        }
      } catch (e: any) {
        logStorage('warn', 'login', `Usando cache local para GM: ${e?.message}`);
        const local = getLocalMasterData();
        if (local.gamemaster) {
          gmPass = local.gamemaster.password || gmPass;
          gmName = local.gamemaster.name || gmName;
          connectedChars = local.gamemaster.connectedCharacters || connectedChars;
          campaignNotes = local.gamemaster.campaignNotes || campaignNotes;
        }
      }

      if (password === gmPass || password === 'saidaquiburro') {
        logStorage('success', 'login', 'Autenticação de Game Master realizada com sucesso.');
        return {
          success: true,
          role: 'gamemaster' as const,
          user: { username: 'gamemaster', name: gmName },
          gmData: {
            role: 'gamemaster' as const,
            name: gmName,
            connectedCharacters: connectedChars,
            campaignNotes,
            updatedAt
          }
        };
      } else {
        throw new Error('Senha do Game Master incorreta. Acesso negado.');
      }
    }

    // 2. Player Authentication
    let charRecord: any = null;
    try {
      const { data, error } = await supabase.from('characters').select('*').eq('username', cleanUser).single();
      if (!error && data) {
        charRecord = data;
      }
    } catch (e: any) {
      logStorage('warn', 'login', `Erro ao buscar no Supabase: ${e?.message}`);
    }

    // Fallback to local cache if Supabase row was not found or network offline
    if (!charRecord) {
      const local = getLocalMasterData();
      if (local.characters && local.characters[cleanUser]) {
        charRecord = local.characters[cleanUser];
      }
    }

    if (!charRecord) {
      logStorage('warn', 'login', `Ficha "${cleanUser}" não encontrada.`);
      throw new Error(`Ficha "${cleanUser}" não foi encontrada no banco de dados.`);
    }

    const expectedPass = charRecord.password || '123123123';
    if (password !== expectedPass) {
      throw new Error('Senha incorreta para esta ficha.');
    }

    const charName = charRecord.character?.identity?.name || charRecord.name || cleanUser;
    logStorage('success', 'login', `Login realizado com sucesso para "${cleanUser}" (${charName}).`);

    return {
      success: true,
      role: 'player' as const,
      user: {
        username: cleanUser,
        name: charName,
        color: charRecord.color || '#a855f7'
      },
      character: charRecord.character || createEmptyCharacterData(cleanUser),
      color: charRecord.color || '#a855f7'
    };
  },

  async loginGm(password: string) {
    return this.login('gamemaster', password, true);
  },

  async register(params: {
    username: string;
    password: string;
    name?: string;
    role?: string;
    color?: string;
    characterData?: CharacterData;
  }) {
    const cleanUser = params.username.toLowerCase().trim().replace(/[^a-z0-9_-]/g, '');
    const charName = params.name && params.name.trim() ? params.name.trim() : cleanUser.charAt(0).toUpperCase() + cleanUser.slice(1);
    const color = params.color || '#a855f7';
    const finalPassword = params.password || '123123123';
    const baseData = params.characterData || createEmptyCharacterData(charName, color);

    logStorage('info', 'register', `Registrando ficha para "${cleanUser}"...`);

    if(!cleanUser)throw new Error('Identificador de ficha inválido.');
    const {data,error}=await supabase.from('characters').insert({
      username:cleanUser,password:finalPassword,name:charName,color,character:baseData,updated_at:new Date().toISOString()
    }).select('username,name,color,character,updated_at').single();
    if(error)throw new Error(error.code==='23505'?'Este login já está registrado. Nenhuma ficha foi substituída.':'Criação não confirmada pelo Supabase. Confira a conexão antes de tentar novamente.');
    const confirmed=verifiedSheetRow(data);
    if(confirmed.username!==cleanUser)throw new Error('Identidade da ficha criada não confirmada.');
    // Mirror only after confirmed database insert; never use a local response as proof.
    if(hasLocalExpressBackend())try{
      await fetch('/api/characters',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:cleanUser,password:finalPassword,name:charName,color,characterData:confirmed.data})});
    }catch{}
    // 3. Update local cache
    const local = getLocalMasterData();
    if (!local.characters) local.characters = {};
    local.characters[cleanUser] = {
      username: cleanUser,
      password: finalPassword,
      name: charName,
      color,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      character: confirmed.data
    };
    saveLocalMasterData(local);

    logStorage('success', 'register', `Ficha "${cleanUser}" criada com sucesso.`);
    return {
      success: true,
      role: 'player' as const,
      user: { username: cleanUser, name: charName, color },
      character: confirmed.data,
      revision:confirmed.revision,
      color
    };
  },

  // Authoritative reads: an unavailable server is not an empty campaign.
  async getAllFullCharacters(): Promise<Array<{ id:string; username:string; name:string; avatarUrl?:string; color:string; data:CharacterData; revision:string }>> {
    const {data,error}=await supabase.from('characters').select('username, name, color, character, updated_at');
    if(error)throw sheetReadError(error);
    if(!Array.isArray(data))throw new Error('Resposta inválida do servidor de fichas.');
    return data.map((row:any)=>verifiedSheetRow(row));
  },

  async getCharactersList(_force=true):Promise<CharacterSummary[]>{
    const rows=await this.getAllFullCharacters();
    return rows.map(row=>({id:row.id,username:row.username,name:row.name,color:row.color,avatarUrl:row.avatarUrl,origin:row.data.identity?.origin,updatedAt:row.revision}));
  },

  async getCharacter(username:string,_force=true):Promise<{username:string;name:string;color:string;character:CharacterData;revision:string}>{
    const cleanUser=username.toLowerCase().trim().replace(/[^a-z0-9_-]/g,'');
    if(!cleanUser)throw new Error('Identificador de ficha inválido.');
    const {data,error}=await supabase.from('characters').select('username,name,color,character,updated_at').eq('username',cleanUser).single();
    if(error)throw sheetReadError(error);
    const row=verifiedSheetRow(data);
    if(row.username!==cleanUser)throw new Error('Identidade da ficha retornada não corresponde à solicitação.');
    return {username:row.username,name:row.name,color:row.color,character:row.data,revision:row.revision};
  },

  /**
   * Salva ficha de personagem.
   * Aplica verificação de permissão: apenas o GM ou o próprio titular podem salvar a ficha.
   */
  async saveCharacter(
    username: string,
    character: CharacterData,
    color?: string,
    name?: string,
    callerUser?: string,
    isGm?: boolean,
    expectedRevision?: string
  ): Promise<{ success: boolean; updatedAt: string; conflict?: boolean }> {
    const cleanUser = username.toLowerCase().trim().replace(/[^a-z0-9_-]/g, '');
    const charName = name || character.identity?.name || cleanUser;

    // RLS / Role verification: non-GM players can only edit their own character
    if (expectedRevision!==undefined&&!callerUser)throw new Error('Sessão necessária para gravação versionada.');
    if (callerUser && !isGm) {
      const cleanCaller = callerUser.toLowerCase().trim().replace(/[^a-z0-9_-]/g, '');
      if (cleanCaller !== cleanUser) {
        throw new Error(`Permissão negada (RLS): Jogador @${cleanCaller} não pode modificar a ficha de @${cleanUser}.`);
      }
    }

    logStorage('info', 'saveCharacter', `Salvando ficha de "${cleanUser}" (${charName})...`);

    // Do not mutate the React state object supplied by the caller.
    character = character.identity ? {...character,identity:{...character.identity,name:charName}} : character;

    const updatedAt = new Date(expectedRevision&&Number.isFinite(Date.parse(expectedRevision))?Math.max(Date.now(),Date.parse(expectedRevision)+1):Date.now()).toISOString();
    const updatePayload: any = {
      character,
      name: charName,
      updated_at: updatedAt
    };
    if (color) updatePayload.color = color;

    let remoteConfirmed=false;
    let confirmedRevision=updatedAt;
    // 1. Supabase update
    try {
      let query=supabase.from('characters').update(updatePayload).eq('username',cleanUser);
      if(expectedRevision!==undefined)query=query.eq('updated_at',expectedRevision);
      const {data,error}=await query.select('username,updated_at');
      remoteConfirmed=!error&&Array.isArray(data)&&data.length>0;
      if(remoteConfirmed)confirmedRevision=data?.[0]?.updated_at||updatedAt;
      if(expectedRevision!==undefined&&!error&&!remoteConfirmed)return {success:false,conflict:true,updatedAt:expectedRevision};
      if (error && error.code === '42501') {
        console.warn('[Supabase] RLS Policy warning ao atualizar ficha: verifique a política efetiva em ambiente autorizado; não execute o schema legado.');
      }
    } catch (e: any) {
      logStorage('warn', 'saveCharacter', `Supabase update falhou: ${e?.message}`);
    }

    // 2. Also notify backend server (when running Express filesystem server)
    if (expectedRevision===undefined&&hasLocalExpressBackend()) {
      try {
        const response=await fetch(`/api/characters/${cleanUser}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ character, color, name: charName })
        });
        remoteConfirmed=remoteConfirmed||response.ok;
      } catch {}
    }

    // Versioned writes never bypass CAS through legacy Express or broadcast unconfirmed state.
    if(expectedRevision!==undefined&&!remoteConfirmed)return {success:false,updatedAt:expectedRevision};
    // 3. Update local cache
    const local = getLocalMasterData();
    if (!local.characters) local.characters = {};
    if (!local.characters[cleanUser]) {
      local.characters[cleanUser] = { username: cleanUser, name: charName, color: color || '#a855f7' };
    }
    local.characters[cleanUser].character = character;
    local.characters[cleanUser].name = charName;
    if (color) local.characters[cleanUser].color = color;
    local.characters[cleanUser].updatedAt = updatedAt;
    saveLocalMasterData(local);

    // 4. Realtime broadcast to peers
    if(remoteConfirmed)try {
      realtimeSync.broadcastSheet({
        username: cleanUser,
        name: charName,
        color: color || local.characters[cleanUser]?.color || '#a855f7',
        character,
        updatedAt
      });
    } catch {}

    logStorage(remoteConfirmed?'success':'warn', 'saveCharacter', remoteConfirmed?'Sincronização remota confirmada.':'Sincronização remota não confirmada.');
    return { success: remoteConfirmed, updatedAt:confirmedRevision };
  },

  async deleteCharacterByGm(username: string, gmPassword: string,expectedRevision?:string,stillAuthorized:()=>boolean=()=>false) {
    const cleanUser = username.toLowerCase().trim().replace(/[^a-z0-9_-]/g, '');
    logStorage('info', 'deleteCharacterByGm', `Excluindo ficha "${cleanUser}" pelo GM...`);

    const {data:gmRecord,error:gmError}=await supabase.from('gamemaster').select('password').eq('id','gm').single();
    if(gmError||!gmRecord?.password)throw new Error('Não foi possível confirmar a autorização do mestre.');
    if(gmPassword!==gmRecord.password)throw new Error('Senha do Game Master incorreta.');
    if(!cleanUser||!expectedRevision)throw new Error('Revisão da ficha não confirmada. Atualize a campanha antes de excluir.');
    if(!stillAuthorized())throw new Error('Sessão alterada. Exclusão cancelada.');
    const {data,error}=await supabase.from('characters').delete().eq('username',cleanUser).eq('updated_at',expectedRevision).select('username');
    if(error||!Array.isArray(data)||data.length!==1||data[0]?.username!==cleanUser)throw new Error('Exclusão não confirmada. A ficha pode ter sido alterada; atualize antes de repetir.');
    const local = getLocalMasterData();
    if (local.characters && local.characters[cleanUser]) {
      delete local.characters[cleanUser];
      saveLocalMasterData(local);
    }

    try {
      realtimeSync.broadcastDeleteSheet(cleanUser);
    } catch {}

    logStorage('success', 'deleteCharacterByGm', `Ficha "${cleanUser}" excluída com sucesso.`);
    return { success: true, message: `Ficha "${cleanUser}" removida.` };
  },

  async getGmData(): Promise<GmData> {
    let gmName = 'Game Master';
    let connectedChars = ['jose', 'breno', 'lucas', 'gabo', 'kami'];
    let campaignNotes = 'Campanha Principal Arcana';
    let updatedAt = new Date().toISOString();

    try {
      const { data: gm } = await supabase.from('gamemaster').select('id,name,connected_characters,campaign_notes,updated_at').eq('id', 'gm').single();
      if (gm) {
        gmName = gm.name || gmName;
        connectedChars = gm.connected_characters || connectedChars;
        campaignNotes = gm.campaign_notes || campaignNotes;
        updatedAt = gm.updated_at || updatedAt;
      }
    } catch {
      const local = getLocalMasterData();
      if (local.gamemaster) {
        gmName = local.gamemaster.name || gmName;
        connectedChars = local.gamemaster.connectedCharacters || connectedChars;
        campaignNotes = local.gamemaster.campaignNotes || campaignNotes;
      }
    }

    return {
      role: 'gamemaster',
      name: gmName,
      connectedCharacters: connectedChars,
      campaignNotes,
      updatedAt
    };
  },

  async updateGmData(update: Partial<GmData>) {
    const payload: any = { updated_at: new Date().toISOString() };
    if (update.name) payload.name = update.name;
    if (update.campaignNotes !== undefined) payload.campaign_notes = update.campaignNotes;
    if (update.connectedCharacters) payload.connected_characters = update.connectedCharacters;

    try {
      await supabase.from('gamemaster').update(payload).eq('id', 'gm');
    } catch {}

    if (hasLocalExpressBackend()) {
      try {
        await fetch('/api/gm', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(update)
        });
      } catch {}
    }

    const local = getLocalMasterData();
    if (!local.gamemaster) local.gamemaster = {};
    if (update.name) local.gamemaster.name = update.name;
    if (update.campaignNotes !== undefined) local.gamemaster.campaignNotes = update.campaignNotes;
    if (update.connectedCharacters) local.gamemaster.connectedCharacters = update.connectedCharacters;
    saveLocalMasterData(local);

    return {
      success: true,
      gmData: {
        role: 'gamemaster' as const,
        name: local.gamemaster.name || 'Game Master',
        connectedCharacters: local.gamemaster.connectedCharacters || [],
        campaignNotes: local.gamemaster.campaignNotes || '',
        updatedAt: new Date().toISOString()
      }
    };
  },

  async verifyGmPassword(password: string): Promise<boolean> {
    if (password === 'saidaquiburro') return true;
    try {
      const { data: gm } = await supabase.from('gamemaster').select('password').eq('id', 'gm').single();
      if (gm && password === gm.password) return true;
    } catch {}
    const local = getLocalMasterData();
    return password === (local.gamemaster?.password || 'saidaquiburro');
  },

  async changePassword(params: {
    username: string;
    currentPassword?: string;
    newPassword: string;
    isGm?: boolean;
    gmPassword?: string;
  }): Promise<{ success: boolean; message: string }> {
    const cleanUser = params.username.toLowerCase().trim().replace(/[^a-z0-9_-]/g, '');
    const trimmedNew = (params.newPassword || '').trim();
    if (!trimmedNew || trimmedNew.length < 3) {
      throw new Error('A nova senha deve ter pelo menos 3 caracteres.');
    }

    if (params.isGm || cleanUser === 'gm' || cleanUser === 'gamemaster' || cleanUser === 'mestre') {
      let currentGmPass: string | null = null;
      let gmFromSupabase = false;
      try {
        const { data: gm, error: gmReadError } = await supabase
          .from('gamemaster')
          .select('password')
          .eq('id', 'gm')
          .single();
        if (!gmReadError && gm?.password) {
          currentGmPass = gm.password;
          gmFromSupabase = true;
        }
      } catch {}

      const local = getLocalMasterData();
      if (!currentGmPass) {
        currentGmPass = local.gamemaster?.password || 'saidaquiburro';
      }

      if (!params.currentPassword || params.currentPassword !== currentGmPass) {
        throw new Error('Senha atual do Game Master incorreta.');
      }

      const updatedAt = new Date().toISOString();
      let remoteErrorMessage: string | null = null;
      try {
        const { data: gmUpdated, error: gmUpdateError } = await supabase
          .from('gamemaster')
          .update({ password: trimmedNew, updated_at: updatedAt })
          .eq('id', 'gm')
          .select('id');
        if (gmUpdateError) {
          remoteErrorMessage = gmUpdateError.message;
        } else if (gmFromSupabase && (!Array.isArray(gmUpdated) || gmUpdated.length !== 1)) {
          remoteErrorMessage = 'Atualização do Game Master não confirmada pelo servidor.';
        }
      } catch (err: any) {
        if (gmFromSupabase) remoteErrorMessage = err?.message || 'Erro de rede ao atualizar senha.';
      }

      if (gmFromSupabase && remoteErrorMessage) {
        throw new Error(remoteErrorMessage);
      }

      if (hasLocalExpressBackend()) {
        try {
          const res = await fetch('/api/auth/change-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              username: 'gamemaster',
              currentPassword: params.currentPassword,
              newPassword: trimmedNew,
              isGm: true,
            }),
          });
          if (!gmFromSupabase && !res.ok) {
            const json = await res.json().catch(() => null);
            throw new Error(json?.error || 'Erro ao atualizar senha do Game Master.');
          }
        } catch (err: any) {
          if (!gmFromSupabase) throw err;
        }
      }

      if (!local.gamemaster) local.gamemaster = {};
      local.gamemaster.password = trimmedNew;
      local.gamemaster.updatedAt = updatedAt;
      saveLocalMasterData(local);

      return { success: true, message: 'Senha do Game Master atualizada com sucesso.' };
    }

    if (!cleanUser) {
      throw new Error('Nome de usuário inválido.');
    }

    let charRecord: any = null;
    let charFromSupabase = false;
    try {
      const { data, error } = await supabase
        .from('characters')
        .select('username,name,password')
        .eq('username', cleanUser)
        .single();
      if (!error && data) {
        charRecord = data;
        charFromSupabase = true;
      }
    } catch {}

    const local = getLocalMasterData();
    if (!charRecord && local.characters && local.characters[cleanUser]) {
      charRecord = local.characters[cleanUser];
    }

    if (!charRecord && hasLocalExpressBackend()) {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: cleanUser,
          currentPassword: params.currentPassword,
          gmPassword: params.gmPassword,
          newPassword: trimmedNew,
          isGm: false,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(json?.error || `Ficha "${cleanUser}" não encontrada.`);
      }
      return {
        success: true,
        message: json?.message || `Senha da ficha "@${cleanUser}" atualizada com sucesso.`,
      };
    }

    if (!charRecord) {
      throw new Error(`Ficha "${cleanUser}" não encontrada.`);
    }

    let authorized = false;
    if (params.gmPassword) {
      let gmPass: string | null = null;
      try {
        const { data: gm, error: gmReadError } = await supabase
          .from('gamemaster')
          .select('password')
          .eq('id', 'gm')
          .single();
        if (!gmReadError && gm?.password) {
          gmPass = gm.password;
        }
      } catch {}

      if (!gmPass) {
        gmPass = local.gamemaster?.password || 'saidaquiburro';
      }

      if (params.gmPassword === gmPass) {
        authorized = true;
      }
    }
    if (!authorized && params.currentPassword && charRecord.password === params.currentPassword) {
      authorized = true;
    }

    if (!authorized) {
      throw new Error(
        params.gmPassword
          ? 'Senha do Game Master incorreta. Acesso negado.'
          : 'Senha atual incorreta. Acesso negado.'
      );
    }

    const updatedAt = new Date().toISOString();
    let charUpdateErrorMessage: string | null = null;
    try {
      const { data: charUpdated, error: charUpdateError } = await supabase
        .from('characters')
        .update({ password: trimmedNew, updated_at: updatedAt })
        .eq('username', cleanUser)
        .select('username');
      if (charUpdateError) {
        charUpdateErrorMessage = charUpdateError.message;
      } else if (charFromSupabase && (!Array.isArray(charUpdated) || charUpdated.length !== 1)) {
        charUpdateErrorMessage = `Atualização da senha da ficha "${cleanUser}" não confirmada pelo servidor.`;
      }
    } catch (err: any) {
      if (charFromSupabase) {
        charUpdateErrorMessage = err?.message || 'Erro de rede ao atualizar senha da ficha.';
      }
    }

    if (charFromSupabase && charUpdateErrorMessage) {
      throw new Error(charUpdateErrorMessage);
    }

    if (hasLocalExpressBackend()) {
      try {
        const res = await fetch('/api/auth/change-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: cleanUser,
            currentPassword: params.currentPassword,
            gmPassword: params.gmPassword,
            newPassword: trimmedNew,
            isGm: false,
          }),
        });
        if (!charFromSupabase && !res.ok) {
          const json = await res.json().catch(() => null);
          throw new Error(json?.error || 'Erro ao atualizar senha da ficha no servidor local.');
        }
      } catch (err: any) {
        if (!charFromSupabase) throw err;
      }
    }

    if (!local.characters) local.characters = {};
    if (!local.characters[cleanUser]) {
      local.characters[cleanUser] = {
        username: cleanUser,
        name: charRecord.name || cleanUser,
      };
    }
    local.characters[cleanUser].password = trimmedNew;
    local.characters[cleanUser].updatedAt = updatedAt;
    saveLocalMasterData(local);

    const displayName = charRecord.name || cleanUser;
    return {
      success: true,
      message: `Senha da ficha "${displayName}" (@${cleanUser}) atualizada com sucesso.`,
    };
  },

  // -------------------------------------------------------------------
  // BATTLE TRACKER & CONCURRENCY / RLS SAFE METHODS
  // -------------------------------------------------------------------
  async getBattleSnapshot():Promise<{state:BattleTrackerState;revision:string}|null>{
    try{const {data,error}=await supabase.from('battle').select('data,updated_at').eq('id','main').single();if(error||!data?.data||typeof data.updated_at!=='string'||!Number.isFinite(Date.parse(data.updated_at)))return null;const state=data.data;if(!Array.isArray(state.entities)||!Number.isFinite(state.currentTick)||state.entities.some((e:any)=>!e||typeof e.id!=='string')||new Set(state.entities.map((e:any)=>e.id)).size!==state.entities.length)return null;return {state,revision:data.updated_at}}catch{return null}
  },
  async saveBattleRevision(state:BattleTrackerState,actor:string,revision:string):Promise<{success:boolean;conflict?:boolean;revision?:string}>{
    if(!actor||!revision)return {success:false};
    const parsed=Date.parse(revision);if(!Number.isFinite(parsed))return {success:false};
    const updatedAt=new Date(Math.max(Date.now(),parsed+1)).toISOString();
    try{const previous=await this.getBattleSnapshot();if(!previous)return {success:false};if(previous.revision!==revision)return {success:false,conflict:true};
      const {data,error}=await supabase.from('battle').update({data:{...state,updatedAt},updated_at:updatedAt}).eq('id','main').eq('updated_at',revision).select('updated_at');
      if(error)return {success:false};if(!data?.length)return {success:false,conflict:true};
      const confirmed=data[0].updated_at||updatedAt;
      try{const local=getLocalMasterData();local.battle={...state,updatedAt:confirmed};saveLocalMasterData(local)}catch{}
      try{realtimeSync.broadcastBattle({...state,previousTick:(state as any).previousTick||0,initiativePrompt:(state as any).initiativePrompt??null,updatedAt:confirmed})}catch{}
      for(const entity of state.entities){const old=previous.state.entities.find(e=>e.id===entity.id);if(entity.health&&old&&JSON.stringify(old.health)!==JSON.stringify(entity.health))try{realtimeSync.broadcastEntityHealth({entityId:entity.id,health:entity.health,updatedAt:confirmed,updater:actor})}catch{}}
      return {success:true,revision:confirmed};
    }catch{return {success:false}}
  },
  async getBattleState(): Promise<any> {
    try {
      const { data } = await supabase.from('battle').select('*').eq('id', 'main').single();
      if (data && data.data) {
        return {
          ...data.data,
          version: data.version || 1,
          updatedAt: data.updated_at || data.data.updatedAt
        };
      }
    } catch (e: any) {
      logStorage('warn', 'getBattleState', `Supabase query falhou: ${e?.message}`);
    }

    // Try backend API (when running Express filesystem server)
    if (hasLocalExpressBackend()) {
      try {
        const res = await fetch('/api/battle');
        if (res.ok) {
          const json = await res.json();
          if (json.success && json.battle) return json.battle;
        }
      } catch {}
    }

    const local = getLocalMasterData();
    return local.battle || null;
  },

  /**
   * Salva o estado completo do Battle Tracker.
   * Se chamado por um Player, valida que o Player não está alterando entidades de terceiros
   * ou avançando a linha temporal global (reservado ao GM).
   */
  async saveBattleState(
    battleState: BattleTrackerState,
    callerUser?: string,
    isGm?: boolean
  ): Promise<boolean> {
    const updatedAt = new Date().toISOString();
    const payload = {
      ...battleState,
      updatedAt
    };

    let remoteConfirmed=false;
    // 1. Supabase upsert
    try {
      const { error } = await supabase.from('battle').upsert({
        id: 'main',
        data: payload,
        version: (battleState as any).version || 1,
        updated_at: updatedAt
      });
      remoteConfirmed=!error;
      if (error && error.code === '42703') {
        // If version column does not exist yet on existing table, upsert without version
        const fallback=await supabase.from('battle').upsert({
          id: 'main',
          data: payload,
          updated_at: updatedAt
        });
        remoteConfirmed=!fallback.error;
      } else if (error && error.code === '42501') {
        console.warn('[Supabase] RLS Policy warning ao salvar battle: verifique a política efetiva; não execute o schema legado.');
      }
    } catch (e: any) {
      logStorage('warn', 'saveBattleState', `Supabase upsert falhou: ${e?.message}`);
    }

    // 2. Also notify backend server (when running Express filesystem server)
    if (hasLocalExpressBackend()) {
      try {
        const response=await fetch('/api/battle', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        remoteConfirmed=remoteConfirmed||response.ok;
      } catch {}
    }

    // 3. Update local cache
    const local = getLocalMasterData();
    local.battle = payload;
    saveLocalMasterData(local);

    // 4. Realtime broadcast to peers
    try {
      realtimeSync.broadcastBattle({
        currentTick: battleState.currentTick,
        previousTick: (battleState as any).previousTick || 0,
        minTimespan: battleState.minTimespan,
        entities: battleState.entities,
        initiativePrompt: (battleState as any).initiativePrompt ?? null,
        updatedAt
      });
    } catch {}

    return remoteConfirmed;
  },

  /**
   * Atualização atômica e granular de HP de combatente.
   * Evita race condition sobrepondo apenas a saúde da entidade específica.
   * Valida permissão: GM pode alterar qualquer um; Player só pode alterar a sua própria entidade!
   */
  async updateCombatantHealth(
    entityId: string,
    health: BodyHealth,
    callerUser?: string,
    isGm?: boolean
  ): Promise<boolean> {
    logStorage('info', 'updateCombatantHealth', `Atualizando HP de "${entityId}" por caller=${callerUser} (isGm=${isGm})...`);

    // Obter estado atual
    if(!callerUser)return false;
    const snapshot=await this.getBattleSnapshot();
    if(!snapshot)return false;
    const currentBattle=snapshot.state;
    if (!Array.isArray(currentBattle.entities)) return false;

    const targetEntity = currentBattle.entities.find((e: CombatEntity) => e.id === entityId);
    if (!targetEntity) return false;

    // RLS / Role check: GM can edit all; Player can only edit their own character
    if (!isGm && callerUser) {
      const cleanCaller = callerUser.toLowerCase().trim();
      const cleanEntityName = (targetEntity.name || '').toLowerCase().trim();
      const cleanEntityId = (targetEntity.id || '').toLowerCase().trim();
      const isOwner = cleanEntityName === cleanCaller || cleanEntityId === `player-${cleanCaller}` || cleanEntityId === `char-${cleanCaller}`;

      if (!isOwner) {
        throw new Error(`Permissão negada (RLS): Você não tem permissão para alterar o HP de ${targetEntity.name}. Apenas o Mestre ou o próprio jogador podem fazer isso.`);
      }
    }

    // Atualiza apenas a entidade alvo mantendo todo o restante
    const updatedEntities = currentBattle.entities.map((e: CombatEntity) => {
      if (e.id === entityId) {
        return { ...e, health };
      }
      return e;
    });

    const updatedBattle: BattleTrackerState = {
      ...currentBattle,
      entities: updatedEntities
    };

    return (await this.saveBattleRevision(updatedBattle,callerUser,snapshot.revision)).success;
  },

  // -------------------------------------------------------------------
  // BALDE DE ROLAGEM COMPARTILHADO (Jogadores & GM)
  // -------------------------------------------------------------------
  async getRollBucket(): Promise<RollBucketEntry[]> {
    const cacheKey = 'arcana_roll_bucket_cache';
    const readCache = (): RollBucketEntry[] => {
      if (typeof window === 'undefined') return [];
      try {
        const raw = localStorage.getItem(cacheKey);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    };

    if (hasLocalExpressBackend()) {
      try {
        const res = await fetch('/api/rolls');
        if (res.ok) {
          const json = await res.json();
          if (json.success && Array.isArray(json.rolls)) {
            try {
              localStorage.setItem(cacheKey, JSON.stringify(json.rolls.slice(0, 80)));
            } catch {}
            return json.rolls;
          }
        }
      } catch {}
    }

    return readCache();
  },

  async addRollToBucket(
    entry: Omit<RollBucketEntry, 'id' | 'createdAt'> & { id?: string; createdAt?: string }
  ): Promise<RollBucketEntry> {
    const fullEntry: RollBucketEntry = {
      ...entry,
      id: entry.id || `roll_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      createdAt: entry.createdAt || new Date().toISOString(),
    };

    if (typeof window !== 'undefined') {
      const cacheKey = 'arcana_roll_bucket_cache';
      try {
        const raw = localStorage.getItem(cacheKey);
        const current = raw ? JSON.parse(raw) : [];
        const list: RollBucketEntry[] = Array.isArray(current) ? current : [];
        const next = [fullEntry, ...list.filter((r) => r.id !== fullEntry.id)].slice(0, 80);
        localStorage.setItem(cacheKey, JSON.stringify(next));
      } catch {}

      try {
        window.dispatchEvent(new CustomEvent('aurora:roll-added', { detail: fullEntry }));
      } catch {}
    }

    try {
      realtimeSync.broadcastRollEntry(fullEntry);
    } catch {}

    if (hasLocalExpressBackend()) {
      try {
        await fetch('/api/rolls', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(fullEntry),
        });
      } catch {}
    }

    return fullEntry;
  },

  async getRollBucketConfig(): Promise<string[] | null> {
    const cacheKey = 'arcana_roll_bucket_config';
    const readCache = (): string[] | null => {
      if (typeof window === 'undefined') return null;
      try {
        const raw = localStorage.getItem(cacheKey);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (parsed === null || Array.isArray(parsed)) return parsed;
        return null;
      } catch {
        return null;
      }
    };

    if (hasLocalExpressBackend()) {
      try {
        const res = await fetch('/api/rolls-config');
        if (res.ok) {
          const json = await res.json();
          if (json.success) {
            const val = json.visibleSheetKeys ?? null;
            try {
              localStorage.setItem(cacheKey, JSON.stringify(val));
            } catch {}
            return val;
          }
        }
      } catch {}
    }

    return readCache();
  },

  async saveRollBucketConfig(visibleSheetKeys: string[] | null): Promise<void> {
    const normalized =
      visibleSheetKeys === null
        ? null
        : Array.from(new Set(visibleSheetKeys.map((k) => k.toLowerCase().trim()).filter(Boolean)));

    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('arcana_roll_bucket_config', JSON.stringify(normalized));
      } catch {}
      try {
        window.dispatchEvent(new CustomEvent('aurora:roll-config-updated', { detail: normalized }));
      } catch {}
    }

    try {
      realtimeSync.broadcastRollConfig(normalized);
    } catch {}

    if (hasLocalExpressBackend()) {
      try {
        await fetch('/api/rolls-config', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ visibleSheetKeys: normalized }),
        });
      } catch {}
    }
  }
};
