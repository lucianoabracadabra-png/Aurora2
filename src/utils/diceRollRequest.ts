import type {ModifierCondition} from '../types';
import type {HeadquartersRollContext} from './headquartersRoll';

export interface ProjectEvaluationRollContext {
  projectId: string;
  projectName: string;
  evaluationId: string;
  evaluationTitle: string;
  suggestedDifficulty?: number;
  characterName?: string;
  characterUsername?: string;
  facilityId?: string;
  stationSlot?: number;
}

export type DiceRollRequest = (
  | {
      type: 'attribute';
      name: string;
      value: number;
      theme: 'rose' | 'cyan' | 'emerald' | 'violet' | 'amber' | 'blue' | 'orange';
      gmBonus?: number;
      gmCondition?: ModifierCondition;
      gmReason?: string;
    }
  | {
      type: 'skill' | 'personality' | 'domain' | 'spiritus';
      name: string;
      dots: number;
      theme: 'rose' | 'cyan' | 'emerald' | 'violet' | 'amber' | 'blue' | 'orange';
      gmBonus?: number;
      gmCondition?: ModifierCondition;
      gmReason?: string;
    }
  | {
      type: 'damage';
      name: string;
      actionName?: string;
      formula: string;
      damageType: string;
      ap?: number;
      precision?: number;
      theme?: 'rose' | 'cyan' | 'emerald' | 'violet' | 'amber' | 'blue' | 'orange';
    }) & { headquarters?: HeadquartersRollContext; projectEvaluation?: ProjectEvaluationRollContext };

export type RollModifier='normal'|'vantagem'|'desvantagem';


