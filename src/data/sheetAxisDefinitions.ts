// Canonical UI ordering extracted from App.tsx; keys are validated against CharacterData.
import type {CharacterData} from '../types';
type Group=keyof CharacterData['attributes'];
type AxisDefinition<G extends Group>={id:string;index:number;title:string;theme:'rose'|'cyan'|'emerald';group:G;category:keyof CharacterData['customSkills'];customTitle:string;attr:ReadonlyArray<readonly [keyof CharacterData['attributes'][G],string]>;skills:ReadonlyArray<readonly [keyof CharacterData['skills'][G],string]>};
type AxisDefinitions={ [G in Group]:AxisDefinition<G> };
export const SHEET_AXIS_DEFINITIONS={
  "physical": {
    "id": "fisico",
    "index": 5,
    "title": "Físico",
    "theme": "rose",
    "group": "physical",
    "category": "treinamentos",
    "customTitle": "Técnicas",
    "attr": [
      [
        "strength",
        "Força"
      ],
      [
        "dexterity",
        "Destreza"
      ],
      [
        "agility",
        "Agilidade"
      ],
      [
        "constitution",
        "Constituição"
      ]
    ],
    "skills": [
      [
        "melee",
        "Armas Brancas"
      ],
      [
        "athletics",
        "Atletismo"
      ],
      [
        "brawl",
        "Briga"
      ],
      [
        "combat",
        "Combate"
      ],
      [
        "driving",
        "Condução"
      ],
      [
        "stealth",
        "Furtividade"
      ],
      [
        "marksmanship",
        "Pontaria"
      ],
      [
        "alertness",
        "Prontidão"
      ]
    ]
  },
  "mental": {
    "id": "mental",
    "index": 6,
    "title": "Mental",
    "theme": "cyan",
    "group": "mental",
    "category": "ciencias",
    "customTitle": "Conhecimentos",
    "attr": [
      [
        "intelligence",
        "Inteligência"
      ],
      [
        "perception",
        "Percepção"
      ],
      [
        "reasoning",
        "Raciocínio"
      ],
      [
        "wisdom",
        "Sabedoria"
      ]
    ],
    "skills": [
      [
        "academics",
        "Acadêmicos"
      ],
      [
        "intuition",
        "Intuição"
      ],
      [
        "investigation",
        "Investigação"
      ],
      [
        "mechanisms",
        "Mecanismos"
      ],
      [
        "medicine",
        "Medicina"
      ],
      [
        "occultism",
        "Ocultismo"
      ],
      [
        "security",
        "Segurança"
      ],
      [
        "survival",
        "Sobrevivência"
      ]
    ]
  },
  "social": {
    "id": "social",
    "index": 7,
    "title": "Social",
    "theme": "emerald",
    "group": "social",
    "category": "artes",
    "customTitle": "Dinâmicas",
    "attr": [
      [
        "empathy",
        "Empatia"
      ],
      [
        "manipulation",
        "Manipulação"
      ],
      [
        "expression",
        "Expressão"
      ],
      [
        "resilience",
        "Resiliência"
      ]
    ],
    "skills": [
      [
        "taming",
        "Adestramento"
      ],
      [
        "etiquette",
        "Etiqueta"
      ],
      [
        "intimidation",
        "Intimidação"
      ],
      [
        "leadership",
        "Liderança"
      ],
      [
        "performance",
        "Performance"
      ],
      [
        "persuasion",
        "Persuasão"
      ],
      [
        "sagacity",
        "Sagacidade"
      ],
      [
        "traditions",
        "Tradições"
      ]
    ]
  }
} as const satisfies AxisDefinitions;
