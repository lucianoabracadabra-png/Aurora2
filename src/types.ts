export type Identity = {
  name: string;
  playerName?: string;
  avatarUrl?: string;
  archetype?: string;
  height: string;
  weight: string;
  hair: string;
  eyes: string;
  skin: string;
  age: string;
  ideals: string;
  origin: string;
  originZoneId?: string;
  languages: string[];
  background?: string;
};

export type Alignment = {
  social: number; // 0 = Individualismo, 100 = Altruísmo
  rational: number; // 0 = Emoção, 100 = Lógica
  moral: number; // 0 = Resultados, 100 = Princípios
  order: number; // 0 = Autonomia, 100 = Hierarquia
  belief: number; // 0 = Ceticismo, 100 = Fé
  change: number; // 0 = Transformação, 100 = Preservação
  altruism?: number;
  logic?: number;
  integrity?: number;
};

export type Personality = {
  courage: number;
  conviction: number;
  serenity: number;
};

export type Attributes = {
  physical: { strength: number; dexterity: number; agility: number; constitution: number };
  mental: { intelligence: number; perception: number; reasoning: number; wisdom: number };
  social: { empathy: number; manipulation: number; expression: number; resilience: number };
};

export type Skills = {
  physical: {
    melee: number;
    athletics: number;
    brawl: number;
    combat: number;
    driving: number;
    stealth: number;
    marksmanship: number;
    alertness: number;
  };
  mental: {
    academics: number;
    intuition: number;
    investigation: number;
    mechanisms: number;
    medicine: number;
    occultism: number;
    security: number;
    survival: number;
  };
  social: {
    taming: number;
    etiquette: number;
    intimidation: number;
    leadership: number;
    performance: number;
    persuasion: number;
    sagacity: number;
    traditions: number;
  };
};

export type Domains = {
  water: number;
  air: number;
  anima: number;
  fire: number;
  earth: number;
};

export type Ability = {
  id: string;
  name: string;
  description: string;
  mechanic: string;
  cost: string;
  tags?: string[];
  selected?: boolean;
  inTraining?: boolean;
};

export type Trait = {
  id: string;
  name: string;
  type: 'advantage' | 'disadvantage';
  description: string;
  value: number;
};

export type CustomSkill = {
  id: string;
  name: string;
  value: number;
};

export type CustomSkills = {
  treinamentos: CustomSkill[];
  ciencias: CustomSkill[];
  artes: CustomSkill[];
};

export type ManaSpent = {
  physical: number;
  mental: number;
  social: number;
};

export type NaturezaSpent = {
  water: number;
  air: number;
  anima: number;
  fire: number;
  earth: number;
};

export type DamageType = 'none' | 'simple' | 'lethal' | 'aggravated';

export type BodyHealth = {
  head: DamageType[];
  torso: DamageType[];
  leftArm: DamageType[];
  rightArm: DamageType[];
  leftLeg: DamageType[];
  rightLeg: DamageType[];
};

export type EquipmentSlot = 
  // 1 Armadura (Armor)
  | 'head' // 1.1 Cabeça (Head)
  | 'shoulders' // 1.2 Ombros (Shoulders)
  | 'chest' // 1.3 Torso / Peitoral (Chest)
  | 'wrist' // 1.4 Pulsos / Braçadeiras (Wrist)
  | 'hands' // 1.5 Mãos / Luvas (Hands)
  | 'waist' // 1.6 Cintura / Cinto (Waist)
  | 'legs' // 1.7 Pernas / Calças (Legs)
  | 'feet' // 1.8 Pés / Botas (Feet)
  // 2 Não-Armadura / Utilitários (Non-armor)
  | 'neck' // 2.1 Pescoço / Colar (Neck)
  | 'back' // 2.2 Costas / Manto (Back)
  | 'finger' // 2.3 Dedo / Anel (Finger)
  | 'trinket' // 2.4 Berloque / Amuleto (Trinket)
  // 3 Armas (Weapons)
  | 'main_hand' // 3.1 Mão Primária (Uma Mão / Duas Mãos)
  | 'off_hand' // 3.2 Mão Secundária (Uma Mão / Duas Mãos)
  // 4 Acesso Rápido / ETC (4 slots dedicados)
  | 'etc_1'
  | 'etc_2'
  | 'etc_3'
  | 'etc_4'
  // Compatibilidade com dados legados
  | 'torso'
  | 'arm_left'
  | 'arm_right'
  | 'hands_main'
  | 'hands_off'
  | 'hands_gloves'
  | 'leg_left'
  | 'leg_right'
  | 'neck_back';

export type MechanicalWeight = 'leve' | 'medio' | 'pesado';

export type ItemCustomValue = {
  id?: string;
  name: string;
  value: string;
};

export type WeaponAttack = {
  damage: string; // ex: '1d10', '1d6', '2d10'
  type: string; // ex: 'per', 'cor', 'esm' (perfurante, cortante, esmagamento)
  ap: number; // penetração de armadura
  precision: number; // precisão / bônus de acerto
};

export type WeaponItem = {
  id: string;
  name: string;
  category: 'weapon';
  equipped: boolean;
  slot?: EquipmentSlot;
  slots?: EquipmentSlot[];
  thrust: WeaponAttack;
  swing: WeaponAttack;
  size: string; // ex: 'g', 'gg'
  weight: number; // peso narrativo em gramas, ex: 3000
  mechanicalWeight?: MechanicalWeight; // peso mecânico para regras de combate
  location: string; // ex: 'Em Mãos', 'Cinto', 'Mochila'
  stored?: boolean; // Se true, o item está no armazém e não pesa no personagem
  storageLocation?: string; // Onde o item está guardado (ex: 'Carroça', 'Estalagem', 'Cofre')
  reach?: string; // Alcance numérico da arma: ex: '0', '1', '2', '25m'
  resistance?: number; // Resistência da arma
  durabilityMax?: number; // Durabilidade máxima da arma
  durabilityCurrent?: number; // Durabilidade atual da arma
  magicalEffect?: string;
  extras?: string;
  description?: string;
  customValues?: ItemCustomValue[];
  stars?: number; // 1 a 9
  rarity?: string;
  imageUrl?: string;
};

export type ArmorItem = {
  id: string;
  name: string;
  category: 'armor';
  equipped: boolean;
  slot?: EquipmentSlot;
  slots?: EquipmentSlot[];
  slashing: number | string; // Cortante (Cor.)
  bludgeoning: number | string; // Esmagamento (Esm.)
  piercing: number | string; // Perfurante (Per.)
  coverage: number | string; // Cobertura (Cob.)
  resistance: number | string; // Resistência (Res.)
  durabilityMax: number; // Durabilidade máxima
  durabilityCurrent: number; // Durabilidade restante
  size: string; // ex: 'gg', 'ggg'
  weight: number; // peso narrativo em gramas
  mechanicalWeight?: MechanicalWeight;
  location: string;
  stored?: boolean;
  storageLocation?: string;
  magicalEffect?: string;
  extras?: string;
  description?: string;
  customValues?: ItemCustomValue[];
  stars?: number; // 1 a 9
  rarity?: string;
  imageUrl?: string;
};

export type ProjectileItem = {
  id: string;
  name: string;
  category: 'projectile';
  equipped: boolean;
  slot?: EquipmentSlot;
  slots?: EquipmentSlot[];
  damage: string;
  type: string;
  ap: number;
  precision: number;
  quantity: number;
  size: string;
  weight: number; // peso narrativo em gramas
  mechanicalWeight?: MechanicalWeight;
  location: string;
  stored?: boolean;
  storageLocation?: string;
  magicalEffect?: string;
  extras?: string;
  description?: string;
  customValues?: ItemCustomValue[];
  stars?: number; // 1 a 9
  rarity?: string;
  imageUrl?: string;
};

export type AccessoryItem = {
  id: string;
  name: string;
  category: 'accessory';
  equipped: boolean;
  slot?: EquipmentSlot;
  slots?: EquipmentSlot[];
  typeAndDesc?: string;
  effect?: string;
  magicalEffect?: string;
  description?: string;
  customValues?: ItemCustomValue[];
  size?: string;
  weight: number; // peso narrativo em gramas
  mechanicalWeight?: MechanicalWeight;
  location: string;
  stored?: boolean;
  storageLocation?: string;
  stars?: number; // 1 a 9
  rarity?: string;
  imageUrl?: string;
};

export type GeneralItem = {
  id: string;
  name: string;
  category: 'general';
  itemType?: 'consumable' | 'tool' | 'supply' | 'valuable' | 'misc';
  quantity: number;
  weight: number; // peso narrativo em gramas por unidade
  mechanicalWeight?: MechanicalWeight;
  equipped: boolean;
  slot?: EquipmentSlot;
  slots?: EquipmentSlot[];
  location: string;
  stored?: boolean;
  storageLocation?: string;
  magicalEffect?: string;
  description?: string;
  customValues?: ItemCustomValue[];
  stars?: number; // 1 a 9
  rarity?: string;
  imageUrl?: string;
};

export type CurrencyTransaction = {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  coin: 'gold' | 'silver' | 'copper';
  /** Optional audit fields; existing transaction history remains compatible. */
  actorName?: string;
  actorUsername?: string;
  actualCopper?: number;
  requestedCopper?: number;
  reason?: string;
  timestamp: number;
};

export type Currency = {
  gold: number;
  silver: number;
  copper: number;
  gems?: string;
  history?: CurrencyTransaction[];
};

export type Inventory = {
  weapons: WeaponItem[];
  armors: ArmorItem[];
  projectiles: ProjectileItem[];
  accessories: AccessoryItem[];
  generalItems: GeneralItem[];
  currency: Currency;
  /** Per-character custom warehouse destinations, stored with the sheet. */
  storageLocations?: string[];
};

export type FlowPatronData = {
  level: number;
  hp: number; // 0 a 10
  name?: string;
  notes?: string;
};

export type FlowAndPatron = {
  fluxo: FlowPatronData;
  patrono: FlowPatronData;
};

export type SpiritusData = {
  fluxo: number;
  patrono: number;
  rachadura: boolean[];
};

export type CombatEntityType = 'player' | 'ally' | 'enemy' | 'boss' | 'aliado' | 'neutro' | 'inimigo' | 'chefe';

export interface CombatStep {
  fromTick: number;
  toTick: number;
}

export interface CombatEntity {
  id: string;
  name: string;
  type: CombatEntityType;
  color: string;
  currentTick: number;
  /**
   * Histórico dos passos anteriores da entidade (do mais recente para o mais antigo).
   * O 1º passo anterior deve ser exibido com 70% de opacidade.
   * O 2º passo anterior deve ser exibido com 50% de opacidade.
   * O 3º passo anterior deve ser exibido com 20% de opacidade.
   */
  history: number[];
  /** Segmentos completos de movimento (de onde foi até onde está em cada rodada) */
  steps?: CombatStep[];
  hp?: number;
  maxHp?: number;
  notes?: string;
  defaultDelay?: number;
  health?: BodyHealth;
  initiative?: number;
  consecutiveDefenses?: number;
  conditions?: string[];
}

export interface InitiativePrompt {
  requestId: string;
  requestedAt: string;
  requestedBy: string;
  note?: string;
  completedEntityIds: string[];
}

export interface BattleTrackerState {
  currentTick: number;
  minTimespan: number; // Mínimo de 15
  entities: CombatEntity[];
  initiativePrompt?: InitiativePrompt | null;
}

export interface CampaignCharacter {
  id: string;
  username?: string;
  name: string;
  avatarUrl?: string;
  color?: string;
  data: CharacterData;
}

export type FocusLevel = 'FE' | 'F1' | 'F2' | 'SF';
export type FocusDistributionType = 'padrao' | 'especializada' | 'generalista'; // 'padrao' = [F1, F2, SF], 'especializada' = [FE, SF, SF], 'generalista' = [F2, F2, F2]

export type FocusConfig = {
  distribution: FocusDistributionType;
  physical: FocusLevel;
  mental: FocusLevel;
  social: FocusLevel;
};

export type ExpBudget = {
  initial: number; // Banco de EXP Inicial / Criação
  campaign: number; // Banco de EXP de Campanha / Adicional
};

export type ModifierCondition = 'normal' | 'vantagem' | 'desvantagem';

export type GmModifier = {
  bonus: number; // -10 a +10 (ou mais)
  condition: ModifierCondition; // 'normal' | 'vantagem' | 'desvantagem'
  reason?: string; // Motivo geral resumido
  reasons?: string[]; // Lista de motivos/declarações para cada ponto de bônus
  conditionReason?: string; // Motivo da Vantagem ou Desvantagem
};

export type GmModifiersMap = Record<string, GmModifier>;

export type CharacterNote = {
  id: string;
  title: string;
  content: string;
  category?: string;
  color?: 'amber' | 'cyan' | 'rose' | 'emerald' | 'violet' | 'slate';
  pinned?: boolean;
  createdAt: number;
  updatedAt: number;
};

export type SheetNotificationCategory =
  | 'exp'
  | 'attributes'
  | 'traits'
  | 'gold'
  | 'items';

export interface SheetNotification {
  id: string;
  category: SheetNotificationCategory;
  title: string;
  message: string;
  detail?: string;
  actor?: string;
  createdAt: number;
  read?: boolean;
}

export type CharacterData = {
  identity: Identity;
  alignment: Alignment;
  personality: Personality;
  attributes: Attributes;
  skills: Skills;
  customSkills: CustomSkills;
  domains: Domains;
  abilities: Ability[];
  traits: Trait[];
  manaSpent: ManaSpent;
  naturezaSpent: NaturezaSpent;
  health: BodyHealth;
  inventory: Inventory;
  spiritus: SpiritusData;
  /** Legacy numeric Spiritus snapshot; canonical field is spiritus. */
  flowAndPatron?: Partial<SpiritusData>;
  focusConfig?: FocusConfig;
  expBudget?: ExpBudget;
  gmModifiers?: GmModifiersMap;
  notes?: CharacterNote[];
  notifications?: SheetNotification[];
  combatSkillKit?: string[];
};

export interface RollBucketEntry {
  /** Only the database response may assert a durable write. */
  persistence?: 'confirmed'|'local';
  id: string;
  createdAt: string;
  rollerName: string;
  rollerUsername?: string;
  rollerColor?: string;
  isGm?: boolean;
  rollKind: 'attribute' | 'skill' | 'personality' | 'domain' | 'spiritus' | 'damage' | 'initiative' | 'attack' | 'generic';
  testTitle: string;
  formula?: string;
  condition?: ModifierCondition;
  modifier?: number;
  diceFaces?: {
    val: number;
    isDiscarded?: boolean;
    isExplosion?: boolean;
    sides?: number;
    dieType?: string;
    isNaturalMin?: boolean;
    isNaturalMax?: boolean;
  }[];
  dieGroups?: { sides: number; dieType?: string; count: number; subtotal: number }[];
  manaAdvantageSpent?: { pool: string; amount: number };
  manaDamageGrowthSpent?: {
    pool: string;
    amount: number;
    baseStage?: number;
    finalStage?: number;
    baseFormula?: string;
    finalFormula?: string;
  };
  totalValue?: number;
  netSuccesses?: number;
  targetValue?: number;
  outcomeLabel: string;
  outcomeTone?: 'emerald' | 'rose' | 'amber' | 'slate' | 'cyan' | 'violet';
  details?: string;
}

export interface Campaign {
  id: string;
  name: string;
  subtitle?: string;
  color?: string;
  isMain?: boolean;
  characterUsernames: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ExpDistributionTargetEntry {
  username: string;
  name: string;
  previousBudget: ExpBudget;
  newBudget: ExpBudget;
  delta: number;
}

export interface ExpDistributionEntry {
  id: string;
  timestamp: string;
  scope: 'campaign' | 'character' | 'session';
  campaignId?: string;
  campaignName?: string;
  bucket: 'campaign' | 'initial';
  mode: 'delta' | 'set';
  amount: number;
  reason: string;
  grantedBy: string;
  targets: ExpDistributionTargetEntry[];
  reverted?: boolean;
  revertedAt?: string;
}

export interface CampaignWorkspaceState {
  /** Shared headquarters snapshots, keyed by immutable campaign ID. Unknown versions are preserved. */
  headquarters?: Record<string, unknown>;
  /** Independent campaign clocks; preserve unknown schemas without rewriting them. */
  clocks?: Record<string, unknown>;
  campaigns: Campaign[];
  expHistory: ExpDistributionEntry[];
  updatedAt: string;
}


