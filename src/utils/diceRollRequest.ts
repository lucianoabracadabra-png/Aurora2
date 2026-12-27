import type {ModifierCondition} from '../types';
import type {HeadquartersRollContext} from './headquartersRoll';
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
      /** Quando o dano vem da Calculadora de Magias já com Mana descontada ou investida */
      prepaidManaGrowth?: {
        amount: number;
        pool?: string;
        alreadyDeducted?: boolean;
        baseFormula?: string;
        baseStage?: number;
        finalStage?: number;
      };
    }
  | {
      type: 'generic';
      name: string;
      initialFormula?: string;
      theme?: 'rose' | 'cyan' | 'emerald' | 'violet' | 'amber' | 'blue' | 'orange';
    }) & { headquarters?: HeadquartersRollContext };

export type RollModifier='normal'|'vantagem'|'desvantagem';

