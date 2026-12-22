import {
  Campaign,
  CampaignCharacter,
  CampaignWorkspaceState,
  ExpBudget,
  ExpDistributionEntry,
} from '../types';

export const CAMPAIGN_WORKSPACE_MARKER = '\n\n---AURORA_CAMPAIGNS_V1---\n';
export const DEFAULT_MAIN_CAMPAIGN_ID = 'main';
export const DEFAULT_MAIN_CAMPAIGN_NAME = 'Magnum Opus - O Bruxo';
export const DEFAULT_MAIN_CAMPAIGN_SUBTITLE = 'Campanha Principal';

export function cleanCharacterHandle(value: string | undefined | null): string {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]/g, '');
}

export function createDefaultMainCampaign(knownUsernames: string[] = []): Campaign {
  const now = new Date().toISOString();
  const normalizedMembers = Array.from(
    new Set(knownUsernames.map(cleanCharacterHandle).filter(Boolean))
  );
  return {
    id: DEFAULT_MAIN_CAMPAIGN_ID,
    name: DEFAULT_MAIN_CAMPAIGN_NAME,
    subtitle: DEFAULT_MAIN_CAMPAIGN_SUBTITLE,
    color: '#a855f7',
    isMain: true,
    characterUsernames: normalizedMembers,
    createdAt: now,
    updatedAt: now,
  };
}

export function createDefaultCampaignWorkspace(knownUsernames: string[] = []): CampaignWorkspaceState {
  const now = new Date().toISOString();
  return {
    campaigns: [createDefaultMainCampaign(knownUsernames)],
    expHistory: [],
    updatedAt: now,
  };
}

function normalizeExpBudget(raw: any): ExpBudget {
  const initial = Number(raw?.initial);
  const campaign = Number(raw?.campaign);
  return {
    initial: Number.isFinite(initial) ? initial : 1100,
    campaign: Number.isFinite(campaign) ? campaign : 0,
  };
}

function normalizeExpHistoryEntry(entry: any): ExpDistributionEntry | null {
  if (!entry || typeof entry !== 'object') return null;
  const id = typeof entry.id === 'string' && entry.id.trim() ? entry.id.trim() : '';
  if (!id) return null;

  const targets = Array.isArray(entry.targets)
    ? entry.targets
        .map((t: any) => {
          const username = cleanCharacterHandle(t?.username);
          if (!username) return null;
          return {
            username,
            name: typeof t?.name === 'string' && t.name.trim() ? t.name.trim() : username,
            previousBudget: normalizeExpBudget(t?.previousBudget),
            newBudget: normalizeExpBudget(t?.newBudget),
            delta: Number.isFinite(Number(t?.delta)) ? Number(t.delta) : 0,
          };
        })
        .filter(Boolean)
    : [];

  return {
    id,
    timestamp:
      typeof entry.timestamp === 'string' && entry.timestamp.trim()
        ? entry.timestamp
        : new Date().toISOString(),
    scope: entry.scope === 'campaign' ? 'campaign' : 'character',
    campaignId: typeof entry.campaignId === 'string' ? entry.campaignId : undefined,
    campaignName: typeof entry.campaignName === 'string' ? entry.campaignName : undefined,
    bucket: entry.bucket === 'initial' ? 'initial' : 'campaign',
    mode: entry.mode === 'set' ? 'set' : 'delta',
    amount: Number.isFinite(Number(entry.amount)) ? Number(entry.amount) : 0,
    reason: typeof entry.reason === 'string' ? entry.reason : '',
    grantedBy: typeof entry.grantedBy === 'string' && entry.grantedBy.trim() ? entry.grantedBy : 'Game Master',
    targets: targets as ExpDistributionEntry['targets'],
    reverted: Boolean(entry.reverted),
    revertedAt: typeof entry.revertedAt === 'string' ? entry.revertedAt : undefined,
  };
}

export function normalizeCampaignWorkspace(
  raw: any,
  knownUsernames: string[] = []
): CampaignWorkspaceState {
  const now = new Date().toISOString();
  if (!raw || typeof raw !== 'object') {
    return createDefaultCampaignWorkspace(knownUsernames);
  }

  const rawCampaigns = Array.isArray(raw.campaigns) ? raw.campaigns : [];
  const campaigns: Campaign[] = [];
  const seenIds = new Set<string>();

  for (const item of rawCampaigns) {
    if (!item || typeof item !== 'object') continue;
    const rawId = cleanCharacterHandle(item.id) || `camp_${campaigns.length + 1}`;
    if (seenIds.has(rawId)) continue;
    seenIds.add(rawId);

    const members: string[] = Array.isArray(item.characterUsernames)
      ? Array.from(new Set<string>(item.characterUsernames.map(cleanCharacterHandle).filter(Boolean)))
      : [];

    campaigns.push({
      id: rawId,
      name:
        typeof item.name === 'string' && item.name.trim()
          ? item.name.trim()
          : rawId === DEFAULT_MAIN_CAMPAIGN_ID
          ? DEFAULT_MAIN_CAMPAIGN_NAME
          : 'Campanha sem nome',
      subtitle: typeof item.subtitle === 'string' ? item.subtitle.trim() : undefined,
      color: typeof item.color === 'string' && item.color.trim() ? item.color.trim() : '#a855f7',
      isMain: Boolean(item.isMain || rawId === DEFAULT_MAIN_CAMPAIGN_ID),
      characterUsernames: members,
      createdAt: typeof item.createdAt === 'string' ? item.createdAt : now,
      updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : now,
    });
  }

  if (campaigns.length === 0) {
    campaigns.push(createDefaultMainCampaign(knownUsernames));
  } else if (!campaigns.some((c) => c.isMain)) {
    campaigns[0] = { ...campaigns[0], isMain: true };
  }

  // Ensure main campaign stays first
  campaigns.sort((a, b) => (a.isMain === b.isMain ? 0 : a.isMain ? -1 : 1));

  const expHistory = Array.isArray(raw.expHistory)
    ? raw.expHistory
        .map(normalizeExpHistoryEntry)
        .filter((e: ExpDistributionEntry | null): e is ExpDistributionEntry => Boolean(e))
        .slice(0, 200)
    : [];

  return {
    ...(raw.headquarters && typeof raw.headquarters === 'object' && !Array.isArray(raw.headquarters)
      ? {headquarters: Object.fromEntries(Object.entries(raw.headquarters).filter(([key]) => /^[a-z0-9_-]+$/.test(key)))} : {}),
    ...(raw.clocks && typeof raw.clocks === 'object' && !Array.isArray(raw.clocks)
      ? {clocks: Object.fromEntries(Object.entries(raw.clocks).filter(([key]) => /^[a-z0-9_-]+$/.test(key)))} : {}),
    campaigns,
    expHistory,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : now,
  };
}

export function parseCampaignNotesEnvelope(
  rawNotes: string | undefined | null,
  knownUsernames: string[] = []
): {
  notesText: string;
  workspace: CampaignWorkspaceState;
  hasStoredWorkspace: boolean;
} {
  const source = typeof rawNotes === 'string' ? rawNotes : '';
  const markerIdx = source.indexOf(CAMPAIGN_WORKSPACE_MARKER);
  if (markerIdx === -1) {
    return {
      notesText: source,
      workspace: createDefaultCampaignWorkspace(knownUsernames),
      hasStoredWorkspace: false,
    };
  }

  const notesText = source.slice(0, markerIdx);
  const jsonPart = source.slice(markerIdx + CAMPAIGN_WORKSPACE_MARKER.length).trim();

  try {
    const parsed = JSON.parse(jsonPart);
    return {
      notesText,
      workspace: normalizeCampaignWorkspace(parsed, knownUsernames),
      hasStoredWorkspace: true,
    };
  } catch {
    return {
      notesText,
      workspace: createDefaultCampaignWorkspace(knownUsernames),
      hasStoredWorkspace: false,
    };
  }
}

export function serializeCampaignNotesEnvelope(
  notesText: string,
  workspace: CampaignWorkspaceState
): string {
  const cleanNotes = typeof notesText === 'string' ? notesText : '';
  const normalized = normalizeCampaignWorkspace(workspace);
  return `${cleanNotes}${CAMPAIGN_WORKSPACE_MARKER}${JSON.stringify(normalized)}`;
}

export function getMainCampaign(campaigns: Campaign[]): Campaign | undefined {
  return campaigns.find((c) => c.isMain) || campaigns[0];
}

export function getCharacterCampaigns(
  username: string | undefined | null,
  campaigns: Campaign[]
): Campaign[] {
  const handle = cleanCharacterHandle(username);
  if (!handle) return [];
  return campaigns.filter((c) => c.characterUsernames.includes(handle));
}

export function getUnassignedCharacters(
  characters: CampaignCharacter[],
  campaigns: Campaign[]
): CampaignCharacter[] {
  const assigned = new Set<string>();
  campaigns.forEach((c) => {
    c.characterUsernames.forEach((u) => assigned.add(cleanCharacterHandle(u)));
  });
  return characters.filter((char) => {
    const handle = cleanCharacterHandle(char.username || char.id.replace(/^char-/, ''));
    return handle && !assigned.has(handle);
  });
}

export function getCharactersForCampaign(
  campaignId: string,
  characters: CampaignCharacter[],
  campaigns: Campaign[]
): CampaignCharacter[] {
  if (campaignId === '__unassigned__') {
    return getUnassignedCharacters(characters, campaigns);
  }
  const campaign = campaigns.find((c) => c.id === campaignId);
  if (!campaign) return [];
  const memberSet = new Set(campaign.characterUsernames.map(cleanCharacterHandle));
  return characters.filter((char) => {
    const handle = cleanCharacterHandle(char.username || char.id.replace(/^char-/, ''));
    return memberSet.has(handle);
  });
}

export function getCampaignPeersForCharacter(
  username: string | undefined | null,
  characters: CampaignCharacter[],
  campaigns: Campaign[]
): {
  sharedCampaigns: Campaign[];
  peers: CampaignCharacter[];
} {
  const handle = cleanCharacterHandle(username);
  if (!handle) {
    return { sharedCampaigns: [], peers: [] };
  }
  const sharedCampaigns = getCharacterCampaigns(handle, campaigns);
  if (sharedCampaigns.length === 0) {
    return { sharedCampaigns: [], peers: [] };
  }
  const peerHandles = new Set<string>();
  sharedCampaigns.forEach((camp) => {
    camp.characterUsernames.forEach((member) => {
      const clean = cleanCharacterHandle(member);
      if (clean && clean !== handle) {
        peerHandles.add(clean);
      }
    });
  });

  const peers = characters.filter((char) => {
    const charHandle = cleanCharacterHandle(char.username || char.id.replace(/^char-/, ''));
    return peerHandles.has(charHandle);
  });

  return { sharedCampaigns, peers };
}

