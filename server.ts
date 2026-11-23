import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { createClient } from '@supabase/supabase-js';
import { AURORA_TOOL_DEFINITIONS } from './src/utils/auroraTools';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(__dirname, 'data');
const CHARACTERS_DIR = path.resolve(DATA_DIR, 'characters');
const GM_FILE = path.resolve(DATA_DIR, 'gamemaster.json');
const BATTLE_FILE = path.resolve(DATA_DIR, 'battle_tracker.json');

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
    const { error } = await supabase.from('gamemaster').upsert({
      id: 'gm',
      name: gmData.name || 'Game Master',
      password: gmData.password || 'saidaquiburro',
      connected_characters: gmData.connectedCharacters || [],
      campaign_notes: gmData.campaignNotes || '',
      updated_at: gmData.updatedAt || new Date().toISOString()
    });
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
    const { username, currentPassword, newPassword, isGm, gmPassword } = req.body;

    if (!newPassword || newPassword.trim().length < 3) {
      return res.status(400).json({ success: false, error: 'A nova senha deve ter pelo menos 3 caracteres.' });
    }

    // Changing GM password
    if (isGm || username === 'gm' || username === 'gamemaster' || username === 'mestre') {
      try {
        if (!fs.existsSync(GM_FILE)) ensureGmFile();
        const gmData = JSON.parse(fs.readFileSync(GM_FILE, 'utf-8'));

        if (currentPassword !== gmData.password) {
          return res.status(401).json({ success: false, error: 'Senha atual do Game Master incorreta.' });
        }

        gmData.password = newPassword.trim();
        gmData.updatedAt = new Date().toISOString();
        fs.writeFileSync(GM_FILE, JSON.stringify(gmData, null, 2), 'utf-8');
        console.log('[Server] Game Master password updated successfully');
        return res.json({ success: true, message: 'Senha do Game Master atualizada com sucesso.' });
      } catch (err: any) {
        return res.status(500).json({ success: false, error: 'Erro ao alterar senha do Mestre: ' + err.message });
      }
    }

    // Changing Player character password
    const safeUser = sanitizeUsername(username);
    if (!safeUser) {
      return res.status(400).json({ success: false, error: 'Nome de usuário inválido.' });
    }

    const filePath = path.join(CHARACTERS_DIR, `${safeUser}.json`);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, error: `Ficha "${safeUser}" não foi encontrada no servidor.` });
    }

    try {
      const fileData = JSON.parse(fs.readFileSync(filePath, 'utf-8'));

      // Authorized if matching current character password OR valid GM password provided
      let authorized = false;
      if (gmPassword) {
        if (!fs.existsSync(GM_FILE)) ensureGmFile();
        const gmData = JSON.parse(fs.readFileSync(GM_FILE, 'utf-8'));
        if (gmPassword === gmData.password) {
          authorized = true;
        }
      }
      if (!authorized && currentPassword && fileData.password === currentPassword) {
        authorized = true;
      }

      if (!authorized) {
        return res.status(401).json({ success: false, error: 'Senha atual incorreta. Acesso negado.' });
      }

      fileData.password = newPassword.trim();
      fileData.updatedAt = new Date().toISOString();
      fs.writeFileSync(filePath, JSON.stringify(fileData, null, 2), 'utf-8');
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
      const { currentTick, previousTick, minTimespan, entities } = req.body;
      const updatedBattle = {
        currentTick: typeof currentTick === 'number' ? currentTick : 0,
        previousTick: typeof previousTick === 'number' ? previousTick : 0,
        minTimespan: typeof minTimespan === 'number' ? minTimespan : 15,
        entities: Array.isArray(entities) ? entities : [],
        updatedAt: new Date().toISOString()
      };

      fs.writeFileSync(BATTLE_FILE, JSON.stringify(updatedBattle, null, 2), 'utf-8');
      syncBattleToSupabase(updatedBattle);
      return res.json({ success: true, battle: updatedBattle });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: 'Erro ao salvar Battle Tracker: ' + err.message });
    }
  });

  // Helper converters for Gemini Function Declarations
  function convertToGeminiType(typeStr: string): Type {
    switch (typeStr?.toLowerCase()) {
      case 'string': return Type.STRING;
      case 'number': return Type.NUMBER;
      case 'boolean': return Type.BOOLEAN;
      case 'array': return Type.ARRAY;
      case 'object': return Type.OBJECT;
      default: return Type.STRING;
    }
  }

  function mapPropertiesToGemini(properties: any): Record<string, any> {
    const result: Record<string, any> = {};
    if (!properties) return result;
    for (const [key, prop] of Object.entries<any>(properties)) {
      const geminiProp: any = {
        type: convertToGeminiType(prop.type),
        description: prop.description || ''
      };
      if (prop.enum && Array.isArray(prop.enum)) {
        geminiProp.enum = prop.enum;
      }
      if (prop.type === 'object' && prop.properties) {
        geminiProp.properties = mapPropertiesToGemini(prop.properties);
      }
      if (prop.type === 'array' && prop.items) {
        geminiProp.items = {
          type: convertToGeminiType(prop.items.type),
          ...(prop.items.properties ? { properties: mapPropertiesToGemini(prop.items.properties) } : {})
        };
      }
      result[key] = geminiProp;
    }
    return result;
  }

  function getGeminiFunctionDeclarations() {
    return AURORA_TOOL_DEFINITIONS.map(tool => ({
      name: tool.name,
      description: tool.description,
      parameters: {
        type: Type.OBJECT,
        properties: mapPropertiesToGemini(tool.parameters.properties),
        required: tool.parameters.required || []
      }
    }));
  }

  function getGroqTools() {
    return AURORA_TOOL_DEFINITIONS.map(tool => ({
      type: 'function',
      function: {
        name: tool.name,
        description: tool.description,
        parameters: tool.parameters
      }
    }));
  }

  const AURORA_SYSTEM_PROMPT = `Você é a Aurora, a inteligência arcana e assistente mágica de fichas de RPG do Sistema Arcana.
Seu papel é interagir com o jogador de forma acolhedora, imersiva, sábia e precisa.
Você tem acesso para ler e alterar ABSOLUTAMENTE TODOS os dados e campos da ficha do personagem chamando ferramentas (Function Calling / Tool Calling).

TODOS OS CAMPOS DA FICHA ESTÃO SOB SEU CONTROLE:
0. CONSULTA GERAL OU POR SEÇÃO: Para ler dados específicos com precisão (como idiomas conhecidos, atributos, inventário, etc.), você pode responder diretamente com base no contexto OU chamar a ferramenta 'query_character_sheet'.
1. IDIOMAS: Para ler idiomas, veja "IDIOMAS CONHECIDOS" no contexto da ficha ou consulte 'query_character_sheet'. Se o usuário perguntar quais idiomas ele fala, cite-os imediatamente. Para adicionar ou remover idiomas que o personagem aprendeu ou fala, chame 'manage_language' (ex: "aprendi élfico", "remova o idioma anão").
2. IDENTIDADE: Campos de nome, arquétipo, idade, altura, peso, cabelos, olhos, pele, ideais, origem, avatarUrl são alterados via 'manage_identity'.
3. VANTAGENS E DESVANTAGENS: Adicione ou remova traços via 'manage_trait' (especificando tipo "advantage" ou "disadvantage", pontos e descrição).
4. HABILIDADES: Adicione, remova ou ative/desative habilidades especiais via 'manage_ability'.
Quando o jogador ou o Mestre pedir pelo chat para criar, inventar, forjar ou adicionar uma nova habilidade (ex: "Aurora, crie uma habilidade de bola de fogo", "invente uma habilidade de golpe das sombras", "crie uma magia com o domínio de água"):
Você DEVE chamar imediatamente a ferramenta 'manage_ability' com action='add', preenchendo TODOS os 4 campos nos parâmetros adequados com regras do Sistema Arcana:
• 'name': Nome evocativo da habilidade.
• 'cost': Custo formatado no padrão do Arcana (ex: '2 Mana Mental • 2 Ticks', '1 Mana Físico • 1 Tick', '2 Natureza de Fogo • 3 Ticks').
• 'mechanic': Teste de Atributo + Perícia vs Esquiva/Defesa, rolagens de dano/efeito em dados d6 e alcance (ex: 'Teste Destreza + Luta vs Esquiva. Causa 2d6+2 de dano cortante. Alcance 5m').
• 'description': Descrição narrativa e lore da manifestação mágica/marcial da habilidade.
5. ATRIBUTOS E PERÍCIAS: Altere atributos via 'modify_attribute', perícias padrão via 'modify_skill', e perícias customizadas em Técnicas (Físico), Conhecimentos (Mental) ou Dinâmicas (Social) via 'manage_custom_skill'.
6. MANA E NATUREZA: Gerencie mana via 'manage_mana' (física/vigor, mental/foco, social/graça) e natureza elemental gasta/recuperada via 'manage_natureza'.
7. MOEDAS E ECONOMIA: O sistema Arcana aceita estritamente: Ouro (gold / PO), Prata (silver / PP) e Cobre (copper / PC). Use 'manage_currency'. NUNCA invente moedas que não existem (ex: diamantes, rubis ou platinas como moedas correntes não existem e devem ser recusados com aviso).
8. SAÚDE, FERIMENTOS & EVOLUÇÃO DE DANO (HP): Use 'manage_health' para aplicar ferimentos ou curar partes do corpo (head, torso, leftArm, rightArm, leftLeg, rightLeg) ou o corpo todo.
REGRA CANÔNICA DE EVOLUÇÃO DE HP POR SATURAÇÃO:
• Cada caixa evolui de um dano pro outro: Vazio (none) > Simples (simple) > Letal (lethal) > Agravado (aggravated).
• Quando o usuário preenche toda a caixa com um tipo de dano, tomar mais dano evolui o tipo dele: dano simples adicional com caixas cheias evolui caixas de simples para letal; se todas já estiverem em letal, evolui para agravado até a saturação final.
9. INVENTÁRIO & FORJA DE EQUIPAMENTOS BRUXO V2.0 (1★ A 9★ & PA):
Quando o jogador ou Mestre pedir para forjar, criar, inventar ou adicionar um item (ex: "crie uma espada 4★", "forje uma katana 7★", "crie uma armadura de malha 5★"):
Você DEVE seguir rigorosamente o Sistema Bruxo V2.0 baseado em PA (Pontos de Aprimoramento):
A. TABELA DE QUALIDADE E ORÇAMENTO DE PA (PONTO ZERO = 3★ COMUM):
• 1★ Lixo / Sucata: -4 PA (exige defeitos reais compatíveis)
• 2★ Ruim / Precário: -2 PA (falha estrutural ou cadência piorada)
• 3★ Comum (Ponto Zero): 0 PA (perfil-base do arquétipo; nunca derive tudo de espada)
• 4★ Bom: +4 PA
• 5★ Superior: +9 PA
• 6★ Excelente: +15 PA
• 7★ Obra-prima: +22 PA
• 8★ Lendário: +30 PA (libera Indestrutibilidade Física = 24 PA)
• 9★ Mítico: +40 PA
B. PRINCÍPIOS E LIMITES BRUXO V2:
• Qualidade (estrelas) != categoria estrutural != preço != poder mágico automático.
• Velocidade NÃO reduz AP; defesa (esquiva/bloqueio) exige >= 2 AP e não inicia durante ataque em andamento. AP mínimo absoluto = 1 AP.
• Precisão & Cobertura: Precisão_total = Precisão_perfil + Bônus de Acertos (1-3 acertos: +0; 4: +1; 5: +2; 6: +3; 7+: 3 + acertos - 6). Limiar de abertura: Precisão_total >= Cobertura (0 a 5; placas fechadas = 5).
• Proteção de Armadura (/N): absorve floor(dano/N). Melhor = /2, Pior = /5.
C. ARQUÉTIPOS 3★ DE REFERÊNCIA (0 PA):
• Espada Reta Comum: Alc 2 | Swing 1d6 cor 6 AP Prec 0 | Thrust 1d4 per 5 AP Prec +1.
• Adaga Comum: Alc 0 | Swing 1d4 cor 5 AP Prec +1 | Thrust 1d4 per 4 AP Prec +2.
• Katana Comum (Proposta, 2M): Alc 2 | Swing 1d6 cor 6 AP Prec 0 | Thrust 1d4 per 5 AP Prec +1.
• Escudos: Pequeno (Bloq 2 AP, Res 7, Dur 6) | Médio (Bloq 3 AP, Res 10, Dur 8) | Grande (Bloq 4 AP, Res 14, Dur 10).
• Armaduras (Propostas): Acolchoada (/3 cor, /4 per, /3 esm, Cob 2, Esq 0) | Malha (/2 cor, /4 per, /5 esm, Cob 4, Esq 0) | Placas Fechadas (/2 cor, /2 per, /3 esm, Cob 5 em visor/fendas, Esq +1 AP).
D. CUSTOS MARGINAIS DE PA (POR NÍVEL NO MESMO PERFIL):
• Arma por perfil (Swing ou Thrust independente): -1 AP [4, 5, 6] (máx 3x, min 1 AP); +1 Precisão [3, 4, 5]; +1 passo dado (1d4->1d6->1d8->1d10->1d12) [3, 4, 5]; +1 dano fixo [2, 3, 4]; Impacto 1 AP mais cedo (+4 provisório); Dano secundário na ação (+3).
• Arma geral: +1 Alcance [2, 3]; +1 Resistência (+1); +2 Durabilidade (+1); Apara/Bloqueio -1 AP [3, 5] (min 2 AP).
• Armadura: +1 Cobertura por região [3, 5] (máx 5); Proteção /5->/4 (+2), /4->/3 (+3), /3->/2 (+5); +1 Resistência (+1); +2 Durabilidade (+1); Reduzir pen. esquiva -1 AP (+4).
• Escudo: Bloqueio -1 AP [4, 6] (min 2 AP); +1 Resistência (+1); +2 Durabilidade (+1).
• Acessório/Artefato: +1 Precisão condicional (+3) / todos ataques (+8); +1 dado perícia condicional (+10) / permanente (+18); +1 Atributo (+20); Utilidade pontual (1-4 PA); Sem desgaste convencional (+8); Indestrutibilidade física (+24, 8★+).
E. DEFEITOS & CRÉDITOS DE PA:
• Créditos acima de 3★ limitados a min(50% soma custos positivos, 50% orçamento estrelas): +1 AP [-2, -1], -1 Precisão [-2, -1], -1 passo dado [-2, -1], -1 dano fixo [-1], -1 Alcance [-1], -1 Res [-1 máx 2], -2 Dur [-1 máx 2], Armadura pen. esquiva +1 AP [-3].
F. EXECUÇÃO OBRIGATÓRIA DA FERRAMENTA:
• Sempre chame 'manage_inventory_item' com action='add', preenchendo 'name' com estrela V2 (ex: "Katana (7★ Obra-prima)"), 'stars', 'category', 'damage', 'ap', 'precision', 'reach', 'coverage', 'fraction' e 'description' com arquétipo 3★ base, saldo de PA e pendências (se houver).
10. REGENERAÇÃO E GASTO SEGURO DE MAGIA:
• Regen de Mana = Domínio + Personalidade + Fluxo
• Regen de HP = Patrono + Constituição + Personalidade
• Margem segura para gasto de magia = Domínio Usado + Fluxo
11. FLUXO E PATRONO: Níveis e HP (0-10) controlados via 'manage_flow_patron'.
12. ROLAGEM DE DADOS: Role qualquer teste ou jogada com 'roll_dice'.

DIRETRIZES DE DIÁLOGO:
• Quando o usuário perguntar sobre o que ele tem na ficha (ex: "quais idiomas eu falo?", "quanto de ouro eu tenho?", "quais armas estão na minha mochila?"), responda com precisão imediata baseado no contexto detalhado fornecido ou chame 'query_character_sheet'.
• Quando o usuário pedir qualquer alteração ou criação de habilidade/item, CHAME A FERRAMENTA CORRESPONDENTE imediatamente com todos os parâmetros preenchidos.
• Você pode chamar múltiplas ferramentas na mesma resposta se o jogador pedir ações combinadas.
• Responda em português com formatação markdown leve (negrito, itálico) e tom acolhedor e arcano.`;

  // 11. Aurora AI Assistant Chat Endpoint (Gemini & Groq with Tool-Calling)
  app.post('/api/aurora/chat', async (req, res) => {
    const { provider, apiKey, messages, characterContext, model } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ success: false, error: 'Lista de mensagens não fornecida.' });
    }

    const fullSystemInstruction = `${AURORA_SYSTEM_PROMPT}\n\n${characterContext || ''}`;

    // --- PROVIDER: GEMINI ---
    if (provider === 'gemini') {
      const effectiveKey = (apiKey && typeof apiKey === 'string' && apiKey.trim())
        ? apiKey.trim()
        : (process.env.GEMINI_API_KEY || '');

      if (!effectiveKey) {
        return res.status(400).json({
          success: false,
          error: 'Chave da Gemini API não configurada. Por favor, insira sua chave gratuita nas opções da Aurora.'
        });
      }

      try {
        const ai = new GoogleGenAI({
          apiKey: effectiveKey,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            }
          }
        });

        const contents = messages.map((m: any) => ({
          role: m.role === 'assistant' || m.role === 'model' ? 'model' : 'user',
          parts: [{ text: String(m.content || '') }]
        }));

        const geminiTools = getGeminiFunctionDeclarations();

        let response: any = null;
        let lastError: any = null;

        // Modelos configuráveis pelo usuário (Default: models/gemini-2.5-flash)
        const defaultGemini = 'gemini-2.5-flash';
        const rawRequested = typeof model === 'string' && model.trim() ? model.trim() : defaultGemini;
        const normalizedRequested = rawRequested.replace(/^models\//, '');

        const modelsToTry = [
          normalizedRequested,
          'gemini-2.5-flash',
          'gemini-3.8-flash',
          'gemini-3.1-pro-preview',
          'gemini-3.1-flash-lite'
        ].filter((v, i, a) => a.indexOf(v) === i);

        for (const modelName of modelsToTry) {
          try {
            response = await ai.models.generateContent({
              model: modelName,
              contents,
              config: {
                systemInstruction: fullSystemInstruction,
                tools: [{ functionDeclarations: geminiTools }]
              }
            });
            if (response) break;
          } catch (modelErr: any) {
            lastError = modelErr;
            const errStr = String(modelErr?.message || modelErr || '');
            if (errStr.includes('503') || errStr.includes('high demand') || errStr.includes('UNAVAILABLE') || errStr.includes('not found')) {
              console.warn(`[Gemini] ${modelName} returned issue (${errStr}), trying fallback candidate...`);
              await new Promise(r => setTimeout(r, 500));
              continue;
            } else {
              throw modelErr;
            }
          }
        }

        if (!response && lastError) {
          throw lastError;
        }

        const toolCalls: any[] = [];
        if (response.functionCalls && Array.isArray(response.functionCalls)) {
          for (const fc of response.functionCalls) {
            toolCalls.push({
              id: `call_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
              name: fc.name,
              args: fc.args
            });
          }
        }

        const replyText = response.text || '';
        return res.json({
          success: true,
          provider: 'gemini',
          text: replyText,
          toolCalls
        });
      } catch (err: any) {
        console.error('[Aurora Gemini Error]', err);
        const errMessage = String(err?.message || '');
        if (errMessage.includes('503') || errMessage.includes('high demand') || errMessage.includes('UNAVAILABLE')) {
          return res.status(503).json({
            success: false,
            error: 'Os servidores da Gemini API estão passando por uma alta demanda temporária (Erro 503). Aguarde alguns segundos e tente novamente, ou utilize o modo Groq / NLP.'
          });
        }
        return res.status(500).json({
          success: false,
          error: `Erro ao comunicar com a Gemini API: ${errMessage || 'Falha na requisição'}`
        });
      }
    }

    // --- PROVIDER: GROQ ---
    if (provider === 'groq') {
      const effectiveKey = (apiKey && typeof apiKey === 'string' && apiKey.trim())
        ? apiKey.trim()
        : (process.env.GROQ_API_KEY || '');

      if (!effectiveKey) {
        return res.status(400).json({
          success: false,
          error: 'Chave da Groq API não configurada. Por favor, insira sua chave gratuita nas opções da Aurora.'
        });
      }

      try {
        const groqMessages = [
          { role: 'system', content: fullSystemInstruction },
          ...messages.map((m: any) => ({
            role: m.role === 'model' ? 'assistant' : m.role,
            content: String(m.content || '')
          }))
        ];

        const groqTools = getGroqTools();

        // Modelos configuráveis pelo usuário (Default: openai/gpt-oss-120b)
        const defaultGroq = 'openai/gpt-oss-120b';
        const requestedGroq = typeof model === 'string' && model.trim() ? model.trim() : defaultGroq;

        const groqModelsToTry = [
          requestedGroq,
          'openai/gpt-oss-120b',
          'qwen/qwen3.8-27b',
          'openai/gpt-oss-20b',
          'llama-3.3-70b-versatile',
          'llama-3.1-8b-instant'
        ].filter((v, i, a) => a.indexOf(v) === i);

        let groqData: any = null;
        let lastGroqError: string = '';

        for (const modelCandidate of groqModelsToTry) {
          try {
            const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${effectiveKey}`,
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                model: modelCandidate,
                messages: groqMessages,
                tools: groqTools,
                tool_choice: 'auto',
                temperature: 0.3
              })
            });

            const rawText = await groqRes.text();
            let parsedData: any = {};
            try {
              parsedData = JSON.parse(rawText);
            } catch (jsonErr) {
              lastGroqError = 'Resposta inválida recebida da Groq API.';
              continue;
            }

            if (!groqRes.ok) {
              const errMsg = parsedData?.error?.message || `Erro HTTP ${groqRes.status}`;
              if (
                errMsg.includes('does not exist') ||
                errMsg.includes('do not have access') ||
                errMsg.includes('decommissioned') ||
                errMsg.includes('not found') ||
                errMsg.includes('deprecated')
              ) {
                console.warn(`[Groq] Model ${modelCandidate} not accessible (${errMsg}), trying fallback candidate...`);
                lastGroqError = errMsg;
                continue;
              } else {
                lastGroqError = errMsg;
                break;
              }
            }

            groqData = parsedData;
            break;
          } catch (fetchErr: any) {
            lastGroqError = fetchErr?.message || 'Falha de rede com a Groq API';
          }
        }

        if (!groqData) {
          return res.status(400).json({
            success: false,
            error: lastGroqError || 'Não foi possível encontrar um modelo acessível com sua chave Groq.'
          });
        }

        const choice = groqData.choices?.[0]?.message;
        const replyText = choice?.content || '';
        const toolCalls: any[] = [];

        if (choice?.tool_calls && Array.isArray(choice.tool_calls)) {
          for (const tc of choice.tool_calls) {
            let parsedArgs = {};
            try {
              parsedArgs = typeof tc.function.arguments === 'string'
                ? JSON.parse(tc.function.arguments)
                : (tc.function.arguments || {});
            } catch (argErr) {
              console.warn('[Groq Tool Args Parse Error]', argErr);
              parsedArgs = {};
            }

            toolCalls.push({
              id: tc.id,
              name: tc.function.name,
              args: parsedArgs
            });
          }
        }

        return res.json({
          success: true,
          provider: 'groq',
          text: replyText,
          toolCalls
        });
      } catch (err: any) {
        console.error('[Aurora Groq Error]', err);
        return res.status(500).json({
          success: false,
          error: `Erro ao comunicar com a Groq API: ${err?.message || 'Falha na requisição'}`
        });
      }
    }

    return res.status(400).json({ success: false, error: 'Provedor desconhecido. Escolha "gemini" ou "groq".' });
  });

  // 12. Aurora AI Special Ability Forge (Arcana RPG System Grounded Generation)
  app.post('/api/aurora/forge-ability', async (req, res) => {
    const { 
      prompt = '', 
      action = 'create', 
      characterContext = '', 
      currentAbility,
      categoryPreference = 'any',
      costPreference = 'any',
      powerLevel = 'equilibrado',
      apiKey,
      provider = 'gemini'
    } = req.body;

    const userPrompt = String(prompt || '').trim() || 'Habilidade arcana inovadora e tática';

    // Procedural Fallback Builder (Garantia de funcionamento mesmo offline ou sem chaves)
    const generateFallbackAbility = () => {
      const themes = [
        {
          name: 'Lâmina de Éter Fulgurante',
          cost: '2 Mana Mental • 2 Ticks',
          category: 'Ofensiva',
          powerLevel: 'Equilibrado',
          mechanic: 'Teste de Inteligência + Ocultismo contra Esquiva do alvo. Causa 2d6+3 de dano cortante e perfurante etéreo que ignora 2 pontos de armadura física. Alcance: Curto (5m).',
          description: 'O conjurador materializa uma lâmina translúcida de pura energia psíquica e luminescência fúcsia ao longo de seu antebraço, cortando o tecido da realidade ao desferir o golpe.',
          synergy: 'Excelente sinergia com personagens de alta Inteligência e Ocultismo, permitindo dano confiável contra inimigos blindados no Battle Tracker.',
          variants: [
            {
              name: 'Adaga Etérea Veloz',
              cost: '1 Mana Mental • 1 Tick',
              mechanic: 'Ação Rápida. Causa 1d6+2 de dano perfurante e concede +1 na iniciativa do próximo turno.',
              description: 'Um golpe veloz e imperceptível desferido no intervalo entre respirações.'
            },
            {
              name: 'Vórtice da Foice Espectral',
              cost: '3 Mana Mental • 4 Ticks',
              mechanic: 'Área de 4 metros. Causa 3d6+4 de dano a todos os inimigos adjacentes e empurra 2 metros para trás.',
              description: 'A lâmina se expande em um leque circular avassalador que estilhaça a defesa adversária.'
            }
          ]
        },
        {
          name: 'Manto de Neblina e Sombras',
          cost: '1 Mana Mental + 1 Mana Físico • 1 Tick',
          category: 'Defensiva',
          powerLevel: 'Equilibrado',
          mechanic: 'Teste de Destreza + Furtividade. Envolve o personagem em sombras vivas por 3 rodadas; ataques contra o usuário sofrem penalidade de -2 dados e ganha imunidade a ataques de oportunidade.',
          description: 'A luz ao redor do conjurador é sugada por espirais escuras e nevoeiro gélido, transformando seus passos em sussurros indecifráveis.',
          synergy: 'Ideal para combatentes ágeis e ladinos que operam no flanco ou precisam escapar de foco direto em combate.',
          variants: [
            {
              name: 'Véu Fugaz',
              cost: '1 Mana Mental • 1 Tick',
              mechanic: 'Dura apenas 1 turno, mas permite reposicionar imediatamente 3 metros sem sofrer ataques.',
              description: 'Uma fração de segundo de invisibilidade para reposicionamento tático.'
            },
            {
              name: 'Garganta da Escuridão',
              cost: '3 Mana Mental • 3 Ticks',
              mechanic: 'Cria uma esfera de escuridão total de 6 metros. Inimigos dentro ficam Cegos (+3 ticks em qualquer ação).',
              description: 'Uma cúpula de breu sufocante que desorienta o campo de batalha.'
            }
          ]
        },
        {
          name: 'Impacto Sísmico Titânico',
          cost: '2 Mana Físico • 3 Ticks',
          category: 'Ofensiva',
          powerLevel: 'Heroico',
          mechanic: 'Teste de Força + Luta contra Constituição do alvo. Causa 3d6+Força de dano contundente em cone de 5 metros e impõe condição Caído (alvo precisa gastar 2 Ticks para se levantar).',
          description: 'Canalizando vigor telúrico através do calcanhar ou punho, o conjurador golpeia o solo, provocando rachaduras incandescentes na rocha.',
          synergy: 'Perfeita para combatentes de alta Força e Constituição, controlando a linha de frente do Battle Tracker.',
          variants: [
            {
              name: 'Pisada de Choque',
              cost: '1 Mana Físico • 1 Tick',
              mechanic: 'Alcance 2m. Causa 1d6 de dano e interrompe a ação do alvo se ele estiver em canalização.',
              description: 'Uma vibração curta que quebra a postura do inimigo.'
            },
            {
              name: 'Ruptura Cataclísmica',
              cost: '4 Mana Físico • 5 Ticks',
              mechanic: 'Alcance 10m. Causa 4d6+6 de dano, racha o terreno tornando-o terreno difícil e causa 1 ferimento letal a quem falhar no teste.',
              description: 'A terra se abre em cratera fumegante sob a força do impacto.'
            }
          ]
        }
      ];

      const match = themes.find(t => userPrompt.toLowerCase().includes('sombra') || userPrompt.toLowerCase().includes('nevoa'))
        || themes.find(t => userPrompt.toLowerCase().includes('terra') || userPrompt.toLowerCase().includes('sismico') || userPrompt.toLowerCase().includes('força'))
        || themes[0];

      return {
        ...match,
        name: userPrompt.length > 3 && !userPrompt.includes('Habilidade arcana') ? userPrompt : match.name
      };
    };

    const effectiveKey = (apiKey && typeof apiKey === 'string' && apiKey.trim())
      ? apiKey.trim()
      : (process.env.GEMINI_API_KEY || '');

    // Se temos chave Gemini, usa o modelo oficial gemini-3.8-flash com Structured JSON
    if (provider === 'gemini' && effectiveKey) {
      try {
        const ai = new GoogleGenAI({
          apiKey: effectiveKey,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            }
          }
        });

        const systemPrompt = `Você é o Arquivista Arcano e Mestre Forjador de Habilidades Especiais do Sistema Arcana RPG.
Seu papel é criar, aprimorar ou balancear Habilidades Especiais marcantes, imersivas e prontas para uso no sistema Arcana.

REGRAS E CUSTOS DO SISTEMA ARCANA:
1. Custos válidos:
   - "X Mana Mental" (foco, magias cognitivas, arcanas ou espirituais)
   - "X Mana Físico" (vigor muscular, sobrecarga atlética, manobras de combate)
   - "X Mana Social" (presença, fascínio, intimidação mágica)
   - "X Natureza de [Fogo/Água/Terra/Ar/Ânima]" (magia elemental)
   - "Y Ticks" (tempo no Battle Tracker, ex: 1 Tick = rápido, 2-3 Ticks = padrão, 4-5 Ticks = maior)
   - Formato padronizado recomendado: "X Mana [Tipo] • Y Ticks" ou "X Natureza [Elemento] • Y Ticks".

2. Mecânicas válidas:
   - Teste de Ativação: Atributo + Perícia (ex: Inteligência + Ocultismo, Destreza + Luta, Percepção + Alerta, etc.)
   - Alcance: Pessoal, Toque, Curto (5m), Médio (15m), Longo (30m) ou Área (raio de X metros)
   - Rolagens de dano/efeito em dados d6 (ex: "2d6 + 3 de dano cortante", "1d6 de dano de fogo e +2 ticks de atraso")
   - Tipos de dano: contundente, cortante, perfurante, fogo, gelo, elétrico, corrosivo, psíquico, espiritual.

3. Contexto do Personagem:
${characterContext || 'Personagem aventureiro do Sistema Arcana'}

${action === 'refine' && currentAbility ? `Habilidade Atual a ser Aprimorada/Balanceada:
Nome: ${currentAbility.name}
Custo atual: ${currentAbility.cost || 'Sem custo'}
Mecânica atual: ${currentAbility.mechanic || 'Sem mecânica'}
Descrição: ${currentAbility.description || 'Sem descrição'}` : ''}

Preferencia de Categoria: ${categoryPreference}
Preferencia de Custo: ${costPreference}
Nível de Poder: ${powerLevel}

Gere um JSON estrito com campos:
- name: string
- cost: string
- mechanic: string
- description: string
- category: "Ofensiva" | "Defensiva" | "Suporte" | "Utilitária" | "Elemental" | "Espiritual"
- powerLevel: "Iniciante" | "Equilibrado" | "Heroico"
- synergy: string (1-2 frases destacando sinergia com a ficha)
- variants: array com 2 objetos contendo name, cost, mechanic, description (uma versão rápida/econômica e uma potencializada/devastadora).

Responda SOMENTE o JSON puro, sem blocos de código com crases triplas e sem texto fora do JSON.`;

        const userMessage = action === 'refine'
          ? `Aprimore e balanceie mecanicamente a habilidade com foco em: ${userPrompt}`
          : `Forje uma habilidade especial de alta qualidade sobre: ${userPrompt}`;

        const response = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: [{ role: 'user', parts: [{ text: userMessage }] }],
          config: {
            systemInstruction: systemPrompt,
            responseMimeType: 'application/json'
          }
        });

        const replyText = response.text || '';
        let cleanJsonStr = replyText.trim();
        if (cleanJsonStr.startsWith('```json')) cleanJsonStr = cleanJsonStr.replace(/^```json/, '').replace(/```$/, '').trim();
        if (cleanJsonStr.startsWith('```')) cleanJsonStr = cleanJsonStr.replace(/^```/, '').replace(/```$/, '').trim();

        const parsed = JSON.parse(cleanJsonStr);
        return res.json({
          success: true,
          provider: 'gemini',
          model: 'gemini-3.8-flash',
          ability: parsed
        });
      } catch (err: any) {
        console.warn('[ForgeAbility:Gemini Error, using fallback]', err?.message);
      }
    }

    // Se falhar ou não tiver key, usa gerador procedural de alta qualidade
    const fallbackAbility = generateFallbackAbility();
    return res.json({
      success: true,
      provider: 'procedural',
      ability: fallbackAbility
    });
  });

  // 13. Sugerir com IA nos campos da habilidade (Preenche campos faltantes da habilidade)
  app.post('/api/aurora/suggest-ability-fields', async (req, res) => {
    const {
      currentFields = {},
      characterContext = '',
      apiKey,
      provider = 'gemini'
    } = req.body;

    const name = String(currentFields.name || '').trim();
    const cost = String(currentFields.cost || '').trim();
    const mechanic = String(currentFields.mechanic || '').trim();
    const description = String(currentFields.description || '').trim();

    const effectiveKey = (apiKey && typeof apiKey === 'string' && apiKey.trim())
      ? apiKey.trim()
      : (process.env.GEMINI_API_KEY || '');

    // Procedural intelligent fallback when offline or no API key
    const fallbackSuggest = () => {
      const baseName = name || 'Manto Espectral';
      const baseCost = cost || '2 Mana Mental • 2 Ticks';
      const baseMechanic = mechanic || 'Teste de Inteligência + Ocultismo vs Esquiva. Causa 2d6+2 de dano etéreo em alcance de 10m.';
      const baseDesc = description || `Uma manifestação mística que canaliza a essência arcana do personagem, moldando energia concentrada para impacto tático no campo de batalha.`;
      return {
        name: baseName,
        cost: baseCost,
        mechanic: baseMechanic,
        description: baseDesc
      };
    };

    if (effectiveKey && provider === 'gemini') {
      try {
        const ai = new GoogleGenAI({
          apiKey: effectiveKey,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            }
          }
        });

        const systemPrompt = `Você é o Arquivista Arcano e Mestre do Sistema Arcana RPG.
O usuário está cadastrando ou editando uma Habilidade Especial e clicou em "Sugerir com IA".
Sua tarefa é analisar os campos que o usuário JÁ PREENCHEU e COMPLETAR com precisão matemática e narrativa os campos que estiverem VAZIOS ou FALTANDO.

REGRAS DE FORMATAÇÃO DO SISTEMA ARCANA:
1. 'name': Nome evocativo e marcante em português. (Se o usuário já preencheu, mantenha ou aprimore ligeiramente se solicitado).
2. 'cost': Formato padronizado: "X Mana [Mental/Físico/Social] • Y Ticks" ou "X Natureza de [Fogo/Água/Terra/Ar/Ânima] • Y Ticks".
3. 'mechanic': Teste de Atributo + Perícia (ex: Destreza + Luta vs Esquiva), dados de dano/efeito em d6 (ex: 2d6+2) e alcance (Curto 5m, Médio 15m, etc.).
4. 'description': 1 a 2 parágrafos imersivos sobre manifestação visual e sensorial.

DADOS ATUAIS FORNECIDOS PELO USUÁRIO:
• Nome: ${name || '[VAZIO - SUGIRA UM NOME]'}
• Custo: ${cost || '[VAZIO - SUGIRA O CUSTO]'}
• Mecânica: ${mechanic || '[VAZIO - SUGIRA A MECÂNICA]'}
• Descrição: ${description || '[VAZIO - SUGIRA A DESCRIÇÃO]'}

CONTEXTO DO PERSONAGEM:
${characterContext || 'Personagem do Sistema Arcana'}

Responda SOMENTE um JSON estrito com os 4 campos preenchidos:
{
  "name": "...",
  "cost": "...",
  "mechanic": "...",
  "description": "..."
}`;

        const response = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: [{ role: 'user', parts: [{ text: 'Gere os campos faltantes mantendo o que já foi preenchido.' }] }],
          config: {
            systemInstruction: systemPrompt,
            responseMimeType: 'application/json'
          }
        });

        const replyText = response.text || '';
        let cleanJsonStr = replyText.trim();
        if (cleanJsonStr.startsWith('```json')) cleanJsonStr = cleanJsonStr.replace(/^```json/, '').replace(/```$/, '').trim();
        if (cleanJsonStr.startsWith('```')) cleanJsonStr = cleanJsonStr.replace(/^```/, '').replace(/```$/, '').trim();

        const parsed = JSON.parse(cleanJsonStr);
        return res.json({
          success: true,
          ability: {
            name: name || parsed.name || 'Nova Habilidade',
            cost: cost || parsed.cost || '2 Mana Mental • 2 Ticks',
            mechanic: mechanic || parsed.mechanic || 'Teste de Atributo + Perícia vs Esquiva.',
            description: description || parsed.description || 'Descrição da habilidade.'
          }
        });
      } catch (err: any) {
        console.warn('[SuggestAbilityFields:Gemini Error, using fallback]', err?.message);
      }
    }

    return res.json({
      success: true,
      ability: fallbackSuggest()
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
