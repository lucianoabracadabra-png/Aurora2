import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import {
  processAuroraChat,
  processForgeAbility,
  processSuggestAbilityFields,
} from './api/_auroraEngine.js';
import {
  processSuggestCreationTraits,
  processSuggestCreationAbilities,
  processSuggestCreationKits,
  processGenerateCreationKitItems,
} from './api/_creationEngine.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(__dirname, 'data');
const CHARACTERS_DIR = path.resolve(DATA_DIR, 'characters');
const GM_FILE = path.resolve(DATA_DIR, 'gamemaster.json');
const BATTLE_FILE = path.resolve(DATA_DIR, 'battle_tracker.json');
const ROLL_BUCKET_FILE = path.resolve(DATA_DIR, 'roll_bucket.json');
const CAMPAIGNS_FILE = path.resolve(DATA_DIR, 'campaigns.json');

// Ensure data directories exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(CHARACTERS_DIR)) {
  fs.mkdirSync(CHARACTERS_DIR, { recursive: true });
}

// Seed default battle tracker file if missing
function ensureBattleFile() {
  if (!fs.existsSync(BATTLE_FILE)) {
    const defaultBattle = {
      currentTick: 0,
      previousTick: 0,
      minTimespan: 15,
      entities: [
        {
          id: 'player-jose',
          name: 'Jose',
          type: 'player',
          initiative: 5,
          currentTick: 0,
          color: '#a855f7',
          hp: 20,
          maxHp: 20,
          status: [],
          history: [],
          steps: []
        },
        {
          id: 'player-breno',
          name: 'Breno',
          type: 'player',
          initiative: 4,
          currentTick: 0,
          color: '#06b6d4',
          hp: 20,
          maxHp: 20,
          status: [],
          history: [],
          steps: []
        },
        {
          id: 'player-lucas',
          name: 'Lucas',
          type: 'player',
          initiative: 3,
          currentTick: 0,
          color: '#10b981',
          hp: 20,
          maxHp: 20,
          status: [],
          history: [],
          steps: []
        },
        {
          id: 'player-gabo',
          name: 'Gabo',
          type: 'player',
          initiative: 2,
          currentTick: 0,
          color: '#f59e0b',
          hp: 20,
          maxHp: 20,
          status: [],
          history: [],
          steps: []
        },
        {
          id: 'player-kami',
          name: 'Kami',
          type: 'player',
          initiative: 1,
          currentTick: 0,
          color: '#ec4899',
          hp: 20,
          maxHp: 20,
          status: [],
          history: [],
          steps: []
        }
      ],
      updatedAt: new Date().toISOString()
    };
    fs.writeFileSync(BATTLE_FILE, JSON.stringify(defaultBattle, null, 2), 'utf-8');
    console.log('[Server] Created battle_tracker.json with initial configuration');
  }
}

function sanitizeUsername(input: string): string {
  if (!input) return '';
  return input.toLowerCase().trim().replace(/[^a-z0-9_-]/g, '');
}

// Seed default GM file if missing
function ensureGmFile() {
  if (!fs.existsSync(GM_FILE)) {
    const defaultGm = {
      role: 'gamemaster',
      name: 'Game Master',
      password: 'saidaquiburro',
      connectedCharacters: ['jose', 'breno', 'lucas', 'gabo', 'kami'],
      campaignNotes: 'Campanha Principal Aurora - Sistema File-System Database-less',
      updatedAt: new Date().toISOString()
    };
    fs.writeFileSync(GM_FILE, JSON.stringify(defaultGm, null, 2), 'utf-8');
    console.log('[Server] Created gamemaster.json with initial configuration');
  }
}

// Default base character template - Empty Character Sheet
function createBaseCharacter(name: string, role?: string, color?: string) {
  return {
    identity: {
      name: name || '',
      avatarUrl: '',
      archetype: '',
      height: '',
      weight: '',
      hair: '',
      eyes: '',
      skin: '',
      age: '',
      ideals: '',
      origin: role || '',
      languages: [],
      background: ''
    },
    alignment: { altruism: 1, logic: 1, integrity: 1 },
    personality: { courage: 1, conviction: 1, serenity: 1 },
    attributes: {
      physical: { strength: 1, dexterity: 1, agility: 1, constitution: 1 },
      mental: { intelligence: 1, perception: 1, reasoning: 1, wisdom: 1 },
      social: { empathy: 1, manipulation: 1, expression: 1, resilience: 1 }
    },
    skills: {
      physical: { melee: 1, athletics: 1, brawl: 1, combat: 1, driving: 1, stealth: 1, marksmanship: 1, alertness: 1 },
      mental: { academics: 1, intuition: 1, investigation: 1, mechanisms: 1, medicine: 1, occultism: 1, security: 1, survival: 1 },
      social: { taming: 1, etiquette: 1, intimidation: 1, leadership: 1, performance: 1, persuasion: 1, sagacity: 1, traditions: 1 }
    },
    customSkills: { treinamentos: [], ciencias: [], artes: [] },
    domains: { water: 1, air: 1, anima: 1, fire: 1, earth: 1 },
    abilities: [],
    traits: [],
    manaSpent: { physical: 0, mental: 0, social: 0 },
    naturezaSpent: { water: 0, air: 0, anima: 0, fire: 0, earth: 0 },
    health: {
      head: Array(8).fill('none'),
      torso: Array(20).fill('none'),
      leftArm: Array(12).fill('none'),
      rightArm: Array(12).fill('none'),
      leftLeg: Array(16).fill('none'),
      rightLeg: Array(16).fill('none')
    },
    inventory: {
      equippedSlots: {},
      weapons: [],
      armors: [],
      projectiles: [],
      accessories: [],
      generalItems: [],
      currency: {
        gold: 1,
        silver: 1,
        copper: 1,
        gems: '',
        history: []
      }
    },
    flowAndPatron: {
      fluxo: { level: 1, hp: 1, name: '', notes: '' },
      patrono: { level: 1, hp: 1, name: '', notes: '' }
    }
  };
}

// Seed initial default characters if not present
function ensureDefaultCharacters() {
  const seeds = [
    { username: 'jose', name: 'Jose', role: 'Aventureiro', color: '#a855f7', password: '123123123' },
    { username: 'breno', name: 'Breno', role: 'Aventureiro', color: '#06b6d4', password: '123123123' },
    { username: 'lucas', name: 'Lucas', role: 'Aventureiro', color: '#10b981', password: '123123123' },
    { username: 'gabo', name: 'Gabo', role: 'Aventureiro', color: '#f59e0b', password: '123123123' },
    { username: 'kami', name: 'Kami', role: 'Aventureiro', color: '#ec4899', password: '123123123' },
  ];

  seeds.forEach((seed) => {
    const filePath = path.join(CHARACTERS_DIR, `${seed.username}.json`);
    if (!fs.existsSync(filePath)) {
      const payload = {
        username: seed.username,
        password: seed.password,
        name: seed.name,
        color: seed.color,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        character: createBaseCharacter(seed.name, seed.role, seed.color)
      };
      fs.writeFileSync(filePath, JSON.stringify(payload, null, 2), 'utf-8');
      console.log(`[Server] Seeded character: ${seed.username}.json`);
    }
  });
}

ensureGmFile();
ensureDefaultCharacters();
ensureBattleFile();

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://urofgdfhpvjcnwmdjvsp.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || 'sb_publishable_fhOfzCrFNg8QW3ehyXEDCg_Qk-_bgDQ';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// Helper to push character to Supabase asynchronously without blocking local operations
async function syncCharacterToSupabase(charRecord: any) {
  try {
    const { error } = await supabase.from('characters').upsert({
      username: charRecord.username,
      name: charRecord.name || charRecord.character?.identity?.name || charRecord.username,
      color: charRecord.color || '#a855f7',
      character: charRecord.character || {},
      password: charRecord.password || '123123123',
      updated_at: charRecord.updatedAt || new Date().toISOString()
    });
    if (error) {
      console.warn(`[Supabase:syncCharacter] Sync warning for ${charRecord.username}:`, error.message);
    } else {
      console.log(`[Supabase:syncCharacter] Successfully synced ${charRecord.username} to Supabase.`);
    }
  } catch (err: any) {
    console.warn(`[Supabase:syncCharacter] Network error for ${charRecord.username}:`, err.message);
  }
}

// Helper to push battle state to Supabase
async function syncBattleToSupabase(battleData: any) {
  try {
    const { error } = await supabase.from('battle').upsert({
      id: 'main',
      data: battleData,
      updated_at: battleData.updatedAt || new Date().toISOString()
    });
    if (error) {
      console.warn('[Supabase:syncBattle] Sync warning:', error.message);
    } else {
      console.log('[Supabase:syncBattle] Successfully synced battle state to Supabase.');
    }
  } catch (err: any) {
    console.warn('[Supabase:syncBattle] Network error:', err.message);
  }
}

// Helper to push gamemaster data to Supabase
async function syncGmToSupabase(gmData: any) {
  try {
    // A local roster registration/deletion must not overwrite remote campaign notes or QGs.
    const {data:current,error:readError}=await supabase.from('gamemaster').select('id').eq('id','gm').maybeSingle();
    if(readError)throw readError;
    const payload={name:gmData.name||'Game Master',connected_characters:gmData.connectedCharacters||[],updated_at:new Date().toISOString()};
    const {error}=current ? await supabase.from('gamemaster').update(payload).eq('id','gm')
      : await supabase.from('gamemaster').insert({id:'gm',...payload,password:gmData.password||'saidaquiburro',campaign_notes:gmData.campaignNotes||''});
    if (error) {
      console.warn('[Supabase:syncGm] Sync warning:', error.message);
    } else {
      console.log('[Supabase:syncGm] Successfully synced GM state to Supabase.');
    }
  } catch (err: any) {
    console.warn('[Supabase:syncGm] Network error:', err.message);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  // 1. Health & Status Info
  app.get('/api/status', async (_req, res) => {
    let supabaseStatus = 'connecting';
    try {
      const { error } = await supabase.from('characters').select('username').limit(1);
      supabaseStatus = error ? `rls-or-policy: ${error.message}` : 'connected';
    } catch (e: any) {
      supabaseStatus = `offline: ${e.message}`;
    }

    res.json({
      status: 'online',
      storageType: 'supabase',
      database: 'postgresql',
      supabaseUrl: SUPABASE_URL,
      supabaseStatus,
      timestamp: new Date().toISOString()
    });
  });

  // 2. Authentication: Login
  app.post('/api/auth/login', (req, res) => {
    const { username, password, isGm } = req.body;

    // Check GM login
    if (isGm || username === 'gm' || username === 'gamemaster' || username === 'mestre') {
      try {
        if (!fs.existsSync(GM_FILE)) ensureGmFile();
        const gmRaw = fs.readFileSync(GM_FILE, 'utf-8');
        const gmData = JSON.parse(gmRaw);

        if (password === gmData.password) {
          return res.json({
            success: true,
            role: 'gamemaster',
            user: {
              username: 'gamemaster',
              name: gmData.name || 'Game Master',
            },
            gmData: {
              role: 'gamemaster',
              name: gmData.name,
              connectedCharacters: gmData.connectedCharacters || [],
              campaignNotes: gmData.campaignNotes || '',
              updatedAt: gmData.updatedAt
            }
          });
        } else {
          return res.status(401).json({
            success: false,
            error: 'Senha do Game Master incorreta. Acesso negado.'
          });
        }
      } catch (err: any) {
        return res.status(500).json({ success: false, error: 'Erro ao verificar conta do Mestre: ' + err.message });
      }
    }

    // Player login
    const safeUser = sanitizeUsername(username);
    if (!safeUser) {
      return res.status(400).json({ success: false, error: 'Nome de usuário inválido.' });
    }

    const filePath = path.join(CHARACTERS_DIR, `${safeUser}.json`);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, error: `Ficha para o usuário "${safeUser}" não foi encontrada no disco.` });
    }

    try {
      const fileRaw = fs.readFileSync(filePath, 'utf-8');
      const fileData = JSON.parse(fileRaw);

      if (fileData.password !== password) {
        return res.status(401).json({ success: false, error: 'Senha incorreta para esta ficha.' });
      }

      return res.json({
        success: true,
        role: 'player',
        user: {
          username: fileData.username || safeUser,
          name: fileData.character?.identity?.name || fileData.name || safeUser,
          color: fileData.color || '#a855f7'
        },
        character: fileData.character,
        color: fileData.color
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: 'Erro ao ler arquivo da ficha: ' + err.message });
    }
  });

  // 3. Register / Create new character file (Supports both /api/auth/register and /api/characters)
  const handleRegisterOrCreateCharacter = (req: express.Request, res: express.Response) => {
    const { username, password, name, role, color, characterData } = req.body;
    const rawUser = username || req.params?.username || name;
    const safeUser = sanitizeUsername(rawUser);

    if (!safeUser || safeUser.length < 2) {
      return res.status(400).json({ success: false, error: 'Nome de usuário deve ter pelo menos 2 caracteres alfanuméricos.' });
    }
    const finalPassword = password && password.trim() ? password : '123123123';

    const filePath = path.join(CHARACTERS_DIR, `${safeUser}.json`);
    if (fs.existsSync(filePath)) {
      return res.status(409).json({ success: false, error: `Já existe um arquivo para o usuário "${safeUser}". Escolha outro nome ou faça login.` });
    }

    try {
      const charName = name && name.trim() ? name.trim() : safeUser.charAt(0).toUpperCase() + safeUser.slice(1);
      const initialChar = characterData || createBaseCharacter(charName, role || 'Aventureiro', color || '#a855f7');
      
      const payload = {
        username: safeUser,
        password: finalPassword,
        name: charName,
        color: color || '#a855f7',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        character: initialChar
      };

      fs.writeFileSync(filePath, JSON.stringify(payload, null, 2), 'utf-8');
      syncCharacterToSupabase(payload);

      // Update connectedCharacters in gamemaster.json
      if (fs.existsSync(GM_FILE)) {
        try {
          const gmData = JSON.parse(fs.readFileSync(GM_FILE, 'utf-8'));
          if (!gmData.connectedCharacters) gmData.connectedCharacters = [];
          if (!gmData.connectedCharacters.includes(safeUser)) {
            gmData.connectedCharacters.push(safeUser);
            gmData.updatedAt = new Date().toISOString();
            fs.writeFileSync(GM_FILE, JSON.stringify(gmData, null, 2), 'utf-8');
          }
        } catch (e) {
          console.error('Failed to update GM connectedCharacters on register:', e);
        }
      }

      return res.json({
        success: true,
        role: 'player',
        user: {
          username: safeUser,
          name: charName,
          color: payload.color
        },
        character: payload.character,
        color: payload.color
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: 'Erro ao criar arquivo da ficha: ' + err.message });
    }
  };

  app.post('/api/auth/register', handleRegisterOrCreateCharacter);
  app.post('/api/characters', handleRegisterOrCreateCharacter);
  app.post('/api/characters/:username', handleRegisterOrCreateCharacter);

  // 3.1 Change Password Endpoint (Player or GM)
  app.post('/api/auth/change-password', (req, res) => {
    const { username, currentPassword, newPassword, isGm, gmPassword } = req.body ?? {};
    const trimmedNew = typeof newPassword === 'string' ? newPassword.trim() : '';

    if (!trimmedNew || trimmedNew.length < 3) {
      return res.status(400).json({ success: false, error: 'A nova senha deve ter pelo menos 3 caracteres.' });
    }

    const cleanTarget = typeof username === 'string' ? sanitizeUsername(username) : '';

    // Changing GM password
    if (isGm || cleanTarget === 'gm' || cleanTarget === 'gamemaster' || cleanTarget === 'mestre') {
      try {
        if (!fs.existsSync(GM_FILE)) ensureGmFile();
        const gmData = JSON.parse(fs.readFileSync(GM_FILE, 'utf-8'));

        if (typeof currentPassword !== 'string' || currentPassword !== gmData.password) {
          return res.status(401).json({ success: false, error: 'Senha atual do Game Master incorreta.' });
        }

        gmData.password = trimmedNew;
        gmData.updatedAt = new Date().toISOString();
        fs.writeFileSync(GM_FILE, JSON.stringify(gmData, null, 2), 'utf-8');
        void syncGmToSupabase(gmData);
        console.log('[Server] Game Master password updated successfully');
        return res.json({ success: true, message: 'Senha do Game Master atualizada com sucesso.' });
      } catch (err: any) {
        return res.status(500).json({ success: false, error: 'Erro ao alterar senha do Mestre: ' + err.message });
      }
    }

    // Changing Player character password
    const safeUser = cleanTarget;
    if (!safeUser || safeUser === 'gm' || safeUser === 'gamemaster' || safeUser === 'mestre') {
      return res.status(400).json({ success: false, error: 'Nome de usuário inválido.' });
    }

    const filePath = path.resolve(CHARACTERS_DIR, `${safeUser}.json`);
    if (!filePath.startsWith(CHARACTERS_DIR + path.sep)) {
      return res.status(400).json({ success: false, error: 'Caminho de usuário inválido.' });
    }
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, error: `Ficha "${safeUser}" não foi encontrada no servidor.` });
    }

    try {
      const fileData = JSON.parse(fs.readFileSync(filePath, 'utf-8'));

      // Authorized if matching current character password OR valid GM password provided
      let authorized = false;
      if (typeof gmPassword === 'string' && gmPassword.length > 0) {
        if (!fs.existsSync(GM_FILE)) ensureGmFile();
        const gmData = JSON.parse(fs.readFileSync(GM_FILE, 'utf-8'));
        if (gmPassword === gmData.password) {
          authorized = true;
        }
      }
      if (!authorized && typeof currentPassword === 'string' && currentPassword.length > 0 && fileData.password === currentPassword) {
        authorized = true;
      }

      if (!authorized) {
        return res.status(401).json({
          success: false,
          error: gmPassword
            ? 'Senha do Game Master incorreta. Acesso negado.'
            : 'Senha atual incorreta. Acesso negado.',
        });
      }

      fileData.password = trimmedNew;
      fileData.updatedAt = new Date().toISOString();
      fs.writeFileSync(filePath, JSON.stringify(fileData, null, 2), 'utf-8');
      void syncCharacterToSupabase(fileData);
      console.log(`[Server] Password updated for character: ${safeUser}.json`);

      return res.json({
        success: true,
        message: `Senha da ficha "${fileData.name || safeUser}" atualizada com sucesso.`
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: 'Erro ao alterar senha da ficha: ' + err.message });
    }
  });

  // 4. List all character sheets (from file-system)
  app.get('/api/characters', (_req, res) => {
    try {
      const files = fs.readdirSync(CHARACTERS_DIR).filter(f => f.endsWith('.json'));
      const list = files.map((file) => {
        try {
          const raw = fs.readFileSync(path.join(CHARACTERS_DIR, file), 'utf-8');
          const data = JSON.parse(raw);
          const safeUser = file.replace('.json', '');
          return {
            id: `char-${safeUser}`,
            username: safeUser,
            name: data.character?.identity?.name || data.name || safeUser,
            avatarUrl: data.character?.identity?.avatarUrl || '',
            color: data.color || '#a855f7',
            origin: data.character?.identity?.origin || '',
            updatedAt: data.updatedAt || ''
          };
        } catch {
          const safeUser = file.replace('.json', '');
          return {
            id: `char-${safeUser}`,
            username: safeUser,
            name: safeUser,
            color: '#a855f7'
          };
        }
      });

      return res.json({ success: true, characters: list });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: 'Erro ao listar fichas: ' + err.message });
    }
  });

  // 5. Get a specific character sheet
  app.get('/api/characters/:username', (req, res) => {
    const safeUser = sanitizeUsername(req.params.username);
    const filePath = path.join(CHARACTERS_DIR, `${safeUser}.json`);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, error: 'Ficha não encontrada no disco.' });
    }

    try {
      const raw = fs.readFileSync(filePath, 'utf-8');
      const data = JSON.parse(raw);
      return res.json({
        success: true,
        username: safeUser,
        name: data.character?.identity?.name || data.name || safeUser,
        color: data.color || '#a855f7',
        character: data.character,
        updatedAt: data.updatedAt
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: 'Erro ao carregar ficha: ' + err.message });
    }
  });

  // 6. Save/Update character sheet to its JSON file
  app.put('/api/characters/:username', (req, res) => {
    const safeUser = sanitizeUsername(req.params.username);
    const { character, color, name } = req.body;

    const filePath = path.join(CHARACTERS_DIR, `${safeUser}.json`);
    let existingData: any = {};

    if (fs.existsSync(filePath)) {
      try {
        existingData = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      } catch (e) {
        existingData = {};
      }
    }

    const updatedData = {
      ...existingData,
      username: safeUser,
      password: existingData.password || '123123123',
      name: name || character?.identity?.name || existingData.name || safeUser,
      color: color || existingData.color || '#a855f7',
      character: character || existingData.character,
      updatedAt: new Date().toISOString()
    };

    try {
      fs.writeFileSync(filePath, JSON.stringify(updatedData, null, 2), 'utf-8');
      syncCharacterToSupabase(updatedData);

      // Update connectedCharacters in GM file if needed
      if (fs.existsSync(GM_FILE)) {
        try {
          const gmData = JSON.parse(fs.readFileSync(GM_FILE, 'utf-8'));
          if (!gmData.connectedCharacters) gmData.connectedCharacters = [];
          if (!gmData.connectedCharacters.includes(safeUser)) {
            gmData.connectedCharacters.push(safeUser);
            gmData.updatedAt = new Date().toISOString();
            fs.writeFileSync(GM_FILE, JSON.stringify(gmData, null, 2), 'utf-8');
            syncGmToSupabase(gmData);
          }
        } catch {}
      }

      return res.json({
        success: true,
        message: `Ficha ${safeUser}.json salva no disco com sucesso.`,
        updatedAt: updatedData.updatedAt
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: 'Erro ao salvar ficha: ' + err.message });
    }
  });

  // 7. Delete character sheet (GM permission only, requires GM password "saidaquiburro")
  app.delete('/api/characters/:username', async (req, res) => {
    const safeUser = sanitizeUsername(req.params.username);
    const { gmPassword } = req.body;

    // Verify GM password against gamemaster.json
    try {
      if (!fs.existsSync(GM_FILE)) ensureGmFile();
      const gmData = JSON.parse(fs.readFileSync(GM_FILE, 'utf-8'));

      if (!gmPassword || gmPassword !== gmData.password) {
        return res.status(403).json({
          success: false,
          error: 'Senha do Game Master incorreta. Apenas o Mestre pode apagar arquivos de ficha.'
        });
      }

      const filePath = path.join(CHARACTERS_DIR, `${safeUser}.json`);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        console.log(`[Server] Deleted character file: ${safeUser}.json by GM`);
      }

      // Also delete from Supabase
      try {
        await supabase.from('characters').delete().eq('username', safeUser);
      } catch (e: any) {
        console.warn(`[Supabase] Error deleting ${safeUser}:`, e.message);
      }

      // Remove from GM connected characters
      if (gmData.connectedCharacters) {
        gmData.connectedCharacters = gmData.connectedCharacters.filter((u: string) => u !== safeUser);
        gmData.updatedAt = new Date().toISOString();
        fs.writeFileSync(GM_FILE, JSON.stringify(gmData, null, 2), 'utf-8');
      }

      return res.json({
        success: true,
        message: `Ficha "${safeUser}.json" foi apagada do disco com sucesso.`,
        deletedUser: safeUser
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: 'Erro ao apagar ficha: ' + err.message });
    }
  });

  // 8. GM Data Endpoint (get connected sheets, campaign notes)
  app.get('/api/gm', (_req, res) => {
    try {
      if (!fs.existsSync(GM_FILE)) ensureGmFile();
      const gmData = JSON.parse(fs.readFileSync(GM_FILE, 'utf-8'));

      // Also read current files on disk to ensure all sheets are synchronized
      const diskFiles = fs.readdirSync(CHARACTERS_DIR).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
      const combined = Array.from(new Set([...(gmData.connectedCharacters || []), ...diskFiles]));
      
      // Update GM connected characters with disk reality
      gmData.connectedCharacters = combined;
      fs.writeFileSync(GM_FILE, JSON.stringify(gmData, null, 2), 'utf-8');

      return res.json({
        success: true,
        gmData: {
          role: 'gamemaster',
          name: gmData.name,
          connectedCharacters: combined,
          campaignNotes: gmData.campaignNotes || '',
          updatedAt: gmData.updatedAt
        }
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: 'Erro ao carregar dados do Mestre: ' + err.message });
    }
  });

  // 9. Update GM settings (campaign notes, connected characters order, etc.)
  app.put('/api/gm', (req, res) => {
    try {
      if (!fs.existsSync(GM_FILE)) ensureGmFile();
      const current = JSON.parse(fs.readFileSync(GM_FILE, 'utf-8'));
      const { campaignNotes, connectedCharacters, name } = req.body;

      const updated = {
        ...current,
        name: name || current.name,
        campaignNotes: campaignNotes !== undefined ? campaignNotes : current.campaignNotes,
        connectedCharacters: connectedCharacters || current.connectedCharacters,
        updatedAt: new Date().toISOString()
      };

      fs.writeFileSync(GM_FILE, JSON.stringify(updated, null, 2), 'utf-8');
      return res.json({ success: true, gmData: updated });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: 'Erro ao atualizar dados do Mestre: ' + err.message });
    }
  });

  // 10. Verify GM Password
  app.post('/api/gm/verify', (req, res) => {
    const { password } = req.body;
    try {
      if (!fs.existsSync(GM_FILE)) ensureGmFile();
      const gmData = JSON.parse(fs.readFileSync(GM_FILE, 'utf-8'));
      if (password === gmData.password) {
        return res.json({ success: true });
      } else {
        return res.status(401).json({ success: false, error: 'Senha do Game Master incorreta.' });
      }
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  // 10b. Campaign Workspace Endpoints (grupos de personagem & histórico de EXP)
  app.get('/api/campaigns', (_req, res) => {
    try {
      if (!fs.existsSync(CAMPAIGNS_FILE)) {
        return res.json({ success: true, workspace: null });
      }
      const parsed = JSON.parse(fs.readFileSync(CAMPAIGNS_FILE, 'utf-8'));
      return res.json({ success: true, workspace: parsed });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: 'Erro ao carregar campanhas: ' + err.message });
    }
  });

  app.put('/api/campaigns', (req, res) => {
    try {
      const workspace = req.body?.workspace;
      if (!workspace || typeof workspace !== 'object') {
        return res.status(400).json({ success: false, error: 'Dados de campanhas inválidos.' });
      }
      const payload = { ...workspace, updatedAt: new Date().toISOString() };
      fs.writeFileSync(CAMPAIGNS_FILE, JSON.stringify(payload, null, 2), 'utf-8');
      return res.json({ success: true, workspace: payload });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: 'Erro ao salvar campanhas: ' + err.message });
    }
  });

  // 10c. GM Rename Account (Nome & Login)
  app.post('/api/gm/rename-account', (req, res) => {
    try {
      const { oldUsername, newUsername, newName, gmPassword } = req.body ?? {};
      if (!fs.existsSync(GM_FILE)) ensureGmFile();
      const gmData = JSON.parse(fs.readFileSync(GM_FILE, 'utf-8'));
      if (!gmPassword || gmPassword !== gmData.password) {
        return res.status(401).json({ success: false, error: 'Senha do Game Master incorreta.' });
      }

      const oldSafe = sanitizeUsername(oldUsername);
      const newSafe = sanitizeUsername(newUsername);
      const cleanName = typeof newName === 'string' ? newName.trim() : '';

      if (!oldSafe || !newSafe || newSafe.length < 2 || !cleanName) {
        return res.status(400).json({ success: false, error: 'Parâmetros inválidos para renomear conta.' });
      }

      const oldPath = path.resolve(CHARACTERS_DIR, `${oldSafe}.json`);
      const newPath = path.resolve(CHARACTERS_DIR, `${newSafe}.json`);
      if (!fs.existsSync(oldPath)) {
        return res.status(404).json({ success: false, error: `Ficha "${oldSafe}" não encontrada.` });
      }
      if (newSafe !== oldSafe && fs.existsSync(newPath)) {
        return res.status(409).json({ success: false, error: `O login "${newSafe}" já está em uso.` });
      }

      const charRecord = JSON.parse(fs.readFileSync(oldPath, 'utf-8'));
      const updatedRecord = {
        ...charRecord,
        username: newSafe,
        name: cleanName,
        character: {
          ...(charRecord.character || {}),
          identity: {
            ...(charRecord.character?.identity || {}),
            name: cleanName,
          },
        },
        updatedAt: new Date().toISOString(),
      };

      fs.writeFileSync(newPath, JSON.stringify(updatedRecord, null, 2), 'utf-8');
      if (newSafe !== oldSafe && fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }

      if (Array.isArray(gmData.connectedCharacters)) {
        gmData.connectedCharacters = Array.from(
          new Set(gmData.connectedCharacters.map((u: string) => (sanitizeUsername(u) === oldSafe ? newSafe : sanitizeUsername(u))).filter(Boolean))
        );
        gmData.updatedAt = new Date().toISOString();
        fs.writeFileSync(GM_FILE, JSON.stringify(gmData, null, 2), 'utf-8');
      }

      if (fs.existsSync(CAMPAIGNS_FILE)) {
        try {
          const ws = JSON.parse(fs.readFileSync(CAMPAIGNS_FILE, 'utf-8'));
          if (Array.isArray(ws?.campaigns)) {
            ws.campaigns = ws.campaigns.map((c: any) => ({
              ...c,
              characterUsernames: Array.isArray(c.characterUsernames)
                ? Array.from(new Set(c.characterUsernames.map((u: string) => (sanitizeUsername(u) === oldSafe ? newSafe : sanitizeUsername(u))).filter(Boolean)))
                : [],
            }));
            fs.writeFileSync(CAMPAIGNS_FILE, JSON.stringify(ws, null, 2), 'utf-8');
          }
        } catch {}
      }

      return res.json({
        success: true,
        oldUsername: oldSafe,
        newUsername: newSafe,
        newName: cleanName,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: 'Erro ao renomear conta: ' + err.message });
    }
  });

  // 11. Battle Tracker Endpoints (Shared live timeline for all players & GM)
  app.get('/api/battle', (_req, res) => {
    try {
      if (!fs.existsSync(BATTLE_FILE)) ensureBattleFile();
      const raw = fs.readFileSync(BATTLE_FILE, 'utf-8');
      const battleData = JSON.parse(raw);
      return res.json({ success: true, battle: battleData });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: 'Erro ao carregar Battle Tracker: ' + err.message });
    }
  });

  app.put('/api/battle', (req, res) => {
    try {
      if (!fs.existsSync(BATTLE_FILE)) ensureBattleFile();
      const { currentTick, previousTick, minTimespan, entities, initiativePrompt } = req.body;
      const updatedBattle = {
        currentTick: typeof currentTick === 'number' ? currentTick : 0,
        previousTick: typeof previousTick === 'number' ? previousTick : 0,
        minTimespan: typeof minTimespan === 'number' ? minTimespan : 15,
        entities: Array.isArray(entities) ? entities : [],
        initiativePrompt: initiativePrompt ?? null,
        updatedAt: new Date().toISOString()
      };

      fs.writeFileSync(BATTLE_FILE, JSON.stringify(updatedBattle, null, 2), 'utf-8');
      syncBattleToSupabase(updatedBattle);
      return res.json({ success: true, battle: updatedBattle });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: 'Erro ao salvar Battle Tracker: ' + err.message });
    }
  });

  // 11b. Shared Roll Bucket ("Balde de Rolagem") Endpoints
  const ROLL_BUCKET_CONFIG_FILE = path.join(path.dirname(ROLL_BUCKET_FILE), 'roll_bucket_config.json');

  const readRollBucketFile = (): any[] => {
    try {
      if (!fs.existsSync(ROLL_BUCKET_FILE)) {
        fs.writeFileSync(ROLL_BUCKET_FILE, '[]', 'utf-8');
        return [];
      }
      const parsed = JSON.parse(fs.readFileSync(ROLL_BUCKET_FILE, 'utf-8'));
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const readRollBucketConfig = (): { visibleSheetKeys: string[] | null } => {
    try {
      if (!fs.existsSync(ROLL_BUCKET_CONFIG_FILE)) {
        return { visibleSheetKeys: null };
      }
      const parsed = JSON.parse(fs.readFileSync(ROLL_BUCKET_CONFIG_FILE, 'utf-8'));
      if (parsed && (parsed.visibleSheetKeys === null || Array.isArray(parsed.visibleSheetKeys))) {
        return {
          visibleSheetKeys: Array.isArray(parsed.visibleSheetKeys)
            ? parsed.visibleSheetKeys.map((k: any) => String(k).toLowerCase().trim()).filter(Boolean)
            : null,
        };
      }
      return { visibleSheetKeys: null };
    } catch {
      return { visibleSheetKeys: null };
    }
  };

  app.get('/api/rolls', (_req, res) => {
    try {
      const rolls = readRollBucketFile();
      return res.json({ success: true, rolls });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: 'Erro ao carregar balde de rolagem: ' + err.message });
    }
  });

  app.post('/api/rolls', (req, res) => {
    try {
      const entry = req.body;
      if (!entry || typeof entry !== 'object' || !entry.testTitle) {
        return res.status(400).json({ success: false, error: 'Entrada de rolagem inválida.' });
      }
      const current = readRollBucketFile();
      const id = String(entry.id || `roll_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);
      const normalizedEntry = {
        ...entry,
        id,
        createdAt: entry.createdAt || new Date().toISOString(),
      };
      const next = [normalizedEntry, ...current.filter((r: any) => r?.id !== id)].slice(0, 80);
      fs.writeFileSync(ROLL_BUCKET_FILE, JSON.stringify(next, null, 2), 'utf-8');
      return res.json({ success: true, entry: normalizedEntry, rolls: next });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: 'Erro ao registrar rolagem: ' + err.message });
    }
  });

  app.get('/api/rolls-config', (_req, res) => {
    try {
      const config = readRollBucketConfig();
      return res.json({ success: true, ...config });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: 'Erro ao carregar configuração do balde: ' + err.message });
    }
  });

  app.put('/api/rolls-config', (req, res) => {
    try {
      const raw = req.body?.visibleSheetKeys;
      const visibleSheetKeys =
        raw === null || raw === undefined
          ? null
          : Array.isArray(raw)
          ? raw.map((k: any) => String(k).toLowerCase().trim()).filter(Boolean)
          : null;
      const payload = { visibleSheetKeys, updatedAt: new Date().toISOString() };
      fs.writeFileSync(ROLL_BUCKET_CONFIG_FILE, JSON.stringify(payload, null, 2), 'utf-8');
      return res.json({ success: true, visibleSheetKeys });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: 'Erro ao salvar configuração do balde: ' + err.message });
    }
  });

  // 11. Aurora AI Assistant Chat Endpoint (Gemini & Groq with Tool-Calling)
  app.post('/api/aurora/chat', async (req, res) => {
    const result = await processAuroraChat(req.body);
    return res.status(result.status).json(result.payload);
  });

  // 12. Aurora AI Special Ability Forge (Arcana RPG System Grounded Generation)
  app.post('/api/aurora/forge-ability', async (req, res) => {
    const result = await processForgeAbility(req.body);
    return res.status(result.status).json(result.payload);
  });

  // 13. Sugerir com IA nos campos da habilidade (Preenche campos faltantes da habilidade)
  app.post('/api/aurora/suggest-ability-fields', async (req, res) => {
    const result = await processSuggestAbilityFields(req.body);
    return res.status(result.status).json(result.payload);
  });

  // 14. Wizard Nova Ficha — Sugestões de Traços, Habilidades Especiais, 5 Kits Comuns e Geração de Itens PA
  app.post('/api/creation/suggest-traits', async (req, res) => {
    const result = await processSuggestCreationTraits(req.body);
    return res.status(result.status).json(result.payload);
  });

  app.post('/api/creation/suggest-abilities', async (req, res) => {
    const result = await processSuggestCreationAbilities(req.body);
    return res.status(result.status).json(result.payload);
  });

  app.post('/api/creation/suggest-kits', async (req, res) => {
    const result = await processSuggestCreationKits(req.body);
    return res.status(result.status).json(result.payload);
  });

  app.post('/api/creation/generate-kit-items', async (req, res) => {
    const result = await processGenerateCreationKitItems(req.body);
    return res.status(result.status).json(result.payload);
  });

  // Garante que rotas /api/* desconhecidas retornem JSON 404 ao invés de cair no SPA HTML (HTTP 200)
  app.use('/api', (req, res) => {
    return res.status(404).json({
      success: false,
      error: `Endpoint de API não encontrado: ${req.method} ${req.originalUrl}`,
    });
  });

  // Mount Vite or serve static files
  if (process.env.NODE_ENV === 'production' && fs.existsSync(path.resolve(__dirname, 'dist'))) {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        watch: null
      },
      appType: 'spa'
    });
    app.get('/@vite/client', async (_req, res, next) => {
      try {
        const transformed = await vite.transformRequest('/@vite/client');
        if (!transformed?.code) return next();
        const code = transformed.code.replace(
          'transport.connect(createHMRHandler(handleMessage));',
          '/* HMR WebSocket disabled */'
        );
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        return res.send(code);
      } catch {
        return next();
      }
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Arcana Server] Database-less File-System RPG Companion running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('[Arcana Server] Failed to start:', err);
  process.exit(1);
});

