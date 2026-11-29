// Gerado a partir da tabela oficial de Crescimento de Dados (Níveis 1-100)
export interface DiceGrowthOption {
  dice: string;
  count: number;
  sides: number;
  mean: number;
  probabilityOfMax: number;
}

export interface DiceGrowthLevel {
  level: number;
  max: number;
  options: DiceGrowthOption[];
}

export const DICE_GROWTH_RULES = {
  "basis": "maximum",
  "allowedSides": [
    6,
    8,
    10,
    12,
    20
  ],
  "initialDice": "1d4",
  "excludedDiceInOriginal": [
    "3d8",
    "5d8",
    "13d6"
  ],
  "sourceLevels": 24
} as const;

export const DICE_GROWTH_LEVELS: readonly DiceGrowthLevel[] = [
  {
    "level": 1,
    "max": 4,
    "options": [
      {
        "dice": "1d4",
        "count": 1,
        "sides": 4,
        "mean": 2.5,
        "probabilityOfMax": 0.25
      }
    ]
  },
  {
    "level": 2,
    "max": 6,
    "options": [
      {
        "dice": "1d6",
        "count": 1,
        "sides": 6,
        "mean": 3.5,
        "probabilityOfMax": 0.166666666667
      }
    ]
  },
  {
    "level": 3,
    "max": 8,
    "options": [
      {
        "dice": "1d8",
        "count": 1,
        "sides": 8,
        "mean": 4.5,
        "probabilityOfMax": 0.125
      }
    ]
  },
  {
    "level": 4,
    "max": 10,
    "options": [
      {
        "dice": "1d10",
        "count": 1,
        "sides": 10,
        "mean": 5.5,
        "probabilityOfMax": 0.1
      }
    ]
  },
  {
    "level": 5,
    "max": 12,
    "options": [
      {
        "dice": "2d6",
        "count": 2,
        "sides": 6,
        "mean": 7,
        "probabilityOfMax": 0.0277777777778
      },
      {
        "dice": "1d12",
        "count": 1,
        "sides": 12,
        "mean": 6.5,
        "probabilityOfMax": 0.0833333333333
      }
    ]
  },
  {
    "level": 6,
    "max": 16,
    "options": [
      {
        "dice": "2d8",
        "count": 2,
        "sides": 8,
        "mean": 9,
        "probabilityOfMax": 0.015625
      }
    ]
  },
  {
    "level": 7,
    "max": 18,
    "options": [
      {
        "dice": "3d6",
        "count": 3,
        "sides": 6,
        "mean": 10.5,
        "probabilityOfMax": 0.00462962962963
      }
    ]
  },
  {
    "level": 8,
    "max": 20,
    "options": [
      {
        "dice": "2d10",
        "count": 2,
        "sides": 10,
        "mean": 11,
        "probabilityOfMax": 0.01
      },
      {
        "dice": "1d20",
        "count": 1,
        "sides": 20,
        "mean": 10.5,
        "probabilityOfMax": 0.05
      }
    ]
  },
  {
    "level": 9,
    "max": 24,
    "options": [
      {
        "dice": "4d6",
        "count": 4,
        "sides": 6,
        "mean": 14,
        "probabilityOfMax": 0.000771604938272
      },
      {
        "dice": "2d12",
        "count": 2,
        "sides": 12,
        "mean": 13,
        "probabilityOfMax": 0.00694444444444
      }
    ]
  },
  {
    "level": 10,
    "max": 30,
    "options": [
      {
        "dice": "5d6",
        "count": 5,
        "sides": 6,
        "mean": 17.5,
        "probabilityOfMax": 0.000128600823045
      },
      {
        "dice": "3d10",
        "count": 3,
        "sides": 10,
        "mean": 16.5,
        "probabilityOfMax": 0.001
      }
    ]
  },
  {
    "level": 11,
    "max": 32,
    "options": [
      {
        "dice": "4d8",
        "count": 4,
        "sides": 8,
        "mean": 18,
        "probabilityOfMax": 0.000244140625
      }
    ]
  },
  {
    "level": 12,
    "max": 36,
    "options": [
      {
        "dice": "6d6",
        "count": 6,
        "sides": 6,
        "mean": 21,
        "probabilityOfMax": 0.0000214334705075
      },
      {
        "dice": "3d12",
        "count": 3,
        "sides": 12,
        "mean": 19.5,
        "probabilityOfMax": 0.000578703703704
      }
    ]
  },
  {
    "level": 13,
    "max": 40,
    "options": [
      {
        "dice": "4d10",
        "count": 4,
        "sides": 10,
        "mean": 22,
        "probabilityOfMax": 0.0001
      },
      {
        "dice": "2d20",
        "count": 2,
        "sides": 20,
        "mean": 21,
        "probabilityOfMax": 0.0025
      }
    ]
  },
  {
    "level": 14,
    "max": 42,
    "options": [
      {
        "dice": "7d6",
        "count": 7,
        "sides": 6,
        "mean": 24.5,
        "probabilityOfMax": 0.00000357224508459
      }
    ]
  },
  {
    "level": 15,
    "max": 48,
    "options": [
      {
        "dice": "8d6",
        "count": 8,
        "sides": 6,
        "mean": 28,
        "probabilityOfMax": 5.95374180765e-7
      },
      {
        "dice": "6d8",
        "count": 6,
        "sides": 8,
        "mean": 27,
        "probabilityOfMax": 0.00000381469726562
      },
      {
        "dice": "4d12",
        "count": 4,
        "sides": 12,
        "mean": 26,
        "probabilityOfMax": 0.000048225308642
      }
    ]
  },
  {
    "level": 16,
    "max": 50,
    "options": [
      {
        "dice": "5d10",
        "count": 5,
        "sides": 10,
        "mean": 27.5,
        "probabilityOfMax": 0.00001
      }
    ]
  },
  {
    "level": 17,
    "max": 54,
    "options": [
      {
        "dice": "9d6",
        "count": 9,
        "sides": 6,
        "mean": 31.5,
        "probabilityOfMax": 9.92290301275e-8
      }
    ]
  },
  {
    "level": 18,
    "max": 56,
    "options": [
      {
        "dice": "7d8",
        "count": 7,
        "sides": 8,
        "mean": 31.5,
        "probabilityOfMax": 4.76837158203e-7
      }
    ]
  },
  {
    "level": 19,
    "max": 60,
    "options": [
      {
        "dice": "10d6",
        "count": 10,
        "sides": 6,
        "mean": 35,
        "probabilityOfMax": 1.65381716879e-8
      },
      {
        "dice": "6d10",
        "count": 6,
        "sides": 10,
        "mean": 33,
        "probabilityOfMax": 0.000001
      },
      {
        "dice": "5d12",
        "count": 5,
        "sides": 12,
        "mean": 32.5,
        "probabilityOfMax": 0.00000401877572016
      },
      {
        "dice": "3d20",
        "count": 3,
        "sides": 20,
        "mean": 31.5,
        "probabilityOfMax": 0.000125
      }
    ]
  },
  {
    "level": 20,
    "max": 64,
    "options": [
      {
        "dice": "8d8",
        "count": 8,
        "sides": 8,
        "mean": 36,
        "probabilityOfMax": 5.96046447754e-8
      }
    ]
  },
  {
    "level": 21,
    "max": 66,
    "options": [
      {
        "dice": "11d6",
        "count": 11,
        "sides": 6,
        "mean": 38.5,
        "probabilityOfMax": 2.75636194799e-9
      }
    ]
  },
  {
    "level": 22,
    "max": 70,
    "options": [
      {
        "dice": "7d10",
        "count": 7,
        "sides": 10,
        "mean": 38.5,
        "probabilityOfMax": 1e-7
      }
    ]
  },
  {
    "level": 23,
    "max": 72,
    "options": [
      {
        "dice": "12d6",
        "count": 12,
        "sides": 6,
        "mean": 42,
        "probabilityOfMax": 4.59393657998e-10
      },
      {
        "dice": "9d8",
        "count": 9,
        "sides": 8,
        "mean": 40.5,
        "probabilityOfMax": 7.45058059692e-9
      },
      {
        "dice": "6d12",
        "count": 6,
        "sides": 12,
        "mean": 39,
        "probabilityOfMax": 3.3489797668e-7
      }
    ]
  },
  {
    "level": 24,
    "max": 80,
    "options": [
      {
        "dice": "10d8",
        "count": 10,
        "sides": 8,
        "mean": 45,
        "probabilityOfMax": 9.31322574615e-10
      },
      {
        "dice": "8d10",
        "count": 8,
        "sides": 10,
        "mean": 44,
        "probabilityOfMax": 1e-8
      },
      {
        "dice": "4d20",
        "count": 4,
        "sides": 20,
        "mean": 42,
        "probabilityOfMax": 0.00000625
      }
    ]
  },
  {
    "level": 25,
    "max": 84,
    "options": [
      {
        "dice": "14d6",
        "count": 14,
        "sides": 6,
        "mean": 49,
        "probabilityOfMax": 1.27609349444e-11
      },
      {
        "dice": "7d12",
        "count": 7,
        "sides": 12,
        "mean": 45.5,
        "probabilityOfMax": 2.79081647234e-8
      }
    ]
  },
  {
    "level": 26,
    "max": 88,
    "options": [
      {
        "dice": "11d8",
        "count": 11,
        "sides": 8,
        "mean": 49.5,
        "probabilityOfMax": 1.16415321827e-10
      }
    ]
  },
  {
    "level": 27,
    "max": 90,
    "options": [
      {
        "dice": "15d6",
        "count": 15,
        "sides": 6,
        "mean": 52.5,
        "probabilityOfMax": 2.12682249073e-12
      },
      {
        "dice": "9d10",
        "count": 9,
        "sides": 10,
        "mean": 49.5,
        "probabilityOfMax": 1e-9
      }
    ]
  },
  {
    "level": 28,
    "max": 96,
    "options": [
      {
        "dice": "16d6",
        "count": 16,
        "sides": 6,
        "mean": 56,
        "probabilityOfMax": 3.54470415122e-13
      },
      {
        "dice": "12d8",
        "count": 12,
        "sides": 8,
        "mean": 54,
        "probabilityOfMax": 1.45519152284e-11
      },
      {
        "dice": "8d12",
        "count": 8,
        "sides": 12,
        "mean": 52,
        "probabilityOfMax": 2.32568039361e-9
      }
    ]
  },
  {
    "level": 29,
    "max": 100,
    "options": [
      {
        "dice": "10d10",
        "count": 10,
        "sides": 10,
        "mean": 55,
        "probabilityOfMax": 1e-10
      },
      {
        "dice": "5d20",
        "count": 5,
        "sides": 20,
        "mean": 52.5,
        "probabilityOfMax": 3.125e-7
      }
    ]
  },
  {
    "level": 30,
    "max": 102,
    "options": [
      {
        "dice": "17d6",
        "count": 17,
        "sides": 6,
        "mean": 59.5,
        "probabilityOfMax": 5.90784025203e-14
      }
    ]
  },
  {
    "level": 31,
    "max": 104,
    "options": [
      {
        "dice": "13d8",
        "count": 13,
        "sides": 8,
        "mean": 58.5,
        "probabilityOfMax": 1.81898940355e-12
      }
    ]
  },
  {
    "level": 32,
    "max": 108,
    "options": [
      {
        "dice": "18d6",
        "count": 18,
        "sides": 6,
        "mean": 63,
        "probabilityOfMax": 9.84640042005e-15
      },
      {
        "dice": "9d12",
        "count": 9,
        "sides": 12,
        "mean": 58.5,
        "probabilityOfMax": 1.93806699468e-10
      }
    ]
  },
  {
    "level": 33,
    "max": 110,
    "options": [
      {
        "dice": "11d10",
        "count": 11,
        "sides": 10,
        "mean": 60.5,
        "probabilityOfMax": 1e-11
      }
    ]
  },
  {
    "level": 34,
    "max": 112,
    "options": [
      {
        "dice": "14d8",
        "count": 14,
        "sides": 8,
        "mean": 63,
        "probabilityOfMax": 2.27373675443e-13
      }
    ]
  },
  {
    "level": 35,
    "max": 114,
    "options": [
      {
        "dice": "19d6",
        "count": 19,
        "sides": 6,
        "mean": 66.5,
        "probabilityOfMax": 1.64106673667e-15
      }
    ]
  },
  {
    "level": 36,
    "max": 120,
    "options": [
      {
        "dice": "20d6",
        "count": 20,
        "sides": 6,
        "mean": 70,
        "probabilityOfMax": 2.73511122779e-16
      },
      {
        "dice": "15d8",
        "count": 15,
        "sides": 8,
        "mean": 67.5,
        "probabilityOfMax": 2.84217094304e-14
      },
      {
        "dice": "12d10",
        "count": 12,
        "sides": 10,
        "mean": 66,
        "probabilityOfMax": 1e-12
      },
      {
        "dice": "10d12",
        "count": 10,
        "sides": 12,
        "mean": 65,
        "probabilityOfMax": 1.6150558289e-11
      },
      {
        "dice": "6d20",
        "count": 6,
        "sides": 20,
        "mean": 63,
        "probabilityOfMax": 1.5625e-8
      }
    ]
  },
  {
    "level": 37,
    "max": 126,
    "options": [
      {
        "dice": "21d6",
        "count": 21,
        "sides": 6,
        "mean": 73.5,
        "probabilityOfMax": 4.55851871299e-17
      }
    ]
  },
  {
    "level": 38,
    "max": 128,
    "options": [
      {
        "dice": "16d8",
        "count": 16,
        "sides": 8,
        "mean": 72,
        "probabilityOfMax": 3.5527136788e-15
      }
    ]
  },
  {
    "level": 39,
    "max": 130,
    "options": [
      {
        "dice": "13d10",
        "count": 13,
        "sides": 10,
        "mean": 71.5,
        "probabilityOfMax": 1e-13
      }
    ]
  },
  {
    "level": 40,
    "max": 132,
    "options": [
      {
        "dice": "22d6",
        "count": 22,
        "sides": 6,
        "mean": 77,
        "probabilityOfMax": 7.59753118831e-18
      },
      {
        "dice": "11d12",
        "count": 11,
        "sides": 12,
        "mean": 71.5,
        "probabilityOfMax": 1.34587985742e-12
      }
    ]
  },
  {
    "level": 41,
    "max": 136,
    "options": [
      {
        "dice": "17d8",
        "count": 17,
        "sides": 8,
        "mean": 76.5,
        "probabilityOfMax": 4.4408920985e-16
      }
    ]
  },
  {
    "level": 42,
    "max": 138,
    "options": [
      {
        "dice": "23d6",
        "count": 23,
        "sides": 6,
        "mean": 80.5,
        "probabilityOfMax": 1.26625519805e-18
      }
    ]
  },
  {
    "level": 43,
    "max": 140,
    "options": [
      {
        "dice": "14d10",
        "count": 14,
        "sides": 10,
        "mean": 77,
        "probabilityOfMax": 1e-14
      },
      {
        "dice": "7d20",
        "count": 7,
        "sides": 20,
        "mean": 73.5,
        "probabilityOfMax": 7.8125e-10
      }
    ]
  },
  {
    "level": 44,
    "max": 144,
    "options": [
      {
        "dice": "24d6",
        "count": 24,
        "sides": 6,
        "mean": 84,
        "probabilityOfMax": 2.11042533009e-19
      },
      {
        "dice": "18d8",
        "count": 18,
        "sides": 8,
        "mean": 81,
        "probabilityOfMax": 5.55111512313e-17
      },
      {
        "dice": "12d12",
        "count": 12,
        "sides": 12,
        "mean": 78,
        "probabilityOfMax": 1.12156654785e-13
      }
    ]
  },
  {
    "level": 45,
    "max": 150,
    "options": [
      {
        "dice": "25d6",
        "count": 25,
        "sides": 6,
        "mean": 87.5,
        "probabilityOfMax": 3.51737555014e-20
      },
      {
        "dice": "15d10",
        "count": 15,
        "sides": 10,
        "mean": 82.5,
        "probabilityOfMax": 1e-15
      }
    ]
  },
  {
    "level": 46,
    "max": 152,
    "options": [
      {
        "dice": "19d8",
        "count": 19,
        "sides": 8,
        "mean": 85.5,
        "probabilityOfMax": 6.93889390391e-18
      }
    ]
  },
  {
    "level": 47,
    "max": 156,
    "options": [
      {
        "dice": "26d6",
        "count": 26,
        "sides": 6,
        "mean": 91,
        "probabilityOfMax": 5.86229258357e-21
      },
      {
        "dice": "13d12",
        "count": 13,
        "sides": 12,
        "mean": 84.5,
        "probabilityOfMax": 9.34638789872e-15
      }
    ]
  },
  {
    "level": 48,
    "max": 160,
    "options": [
      {
        "dice": "20d8",
        "count": 20,
        "sides": 8,
        "mean": 90,
        "probabilityOfMax": 8.67361737988e-19
      },
      {
        "dice": "16d10",
        "count": 16,
        "sides": 10,
        "mean": 88,
        "probabilityOfMax": 1e-16
      },
      {
        "dice": "8d20",
        "count": 8,
        "sides": 20,
        "mean": 84,
        "probabilityOfMax": 3.90625e-11
      }
    ]
  },
  {
    "level": 49,
    "max": 162,
    "options": [
      {
        "dice": "27d6",
        "count": 27,
        "sides": 6,
        "mean": 94.5,
        "probabilityOfMax": 9.77048763929e-22
      }
    ]
  },
  {
    "level": 50,
    "max": 168,
    "options": [
      {
        "dice": "28d6",
        "count": 28,
        "sides": 6,
        "mean": 98,
        "probabilityOfMax": 1.62841460655e-22
      },
      {
        "dice": "21d8",
        "count": 21,
        "sides": 8,
        "mean": 94.5,
        "probabilityOfMax": 1.08420217249e-19
      },
      {
        "dice": "14d12",
        "count": 14,
        "sides": 12,
        "mean": 91,
        "probabilityOfMax": 7.78865658226e-16
      }
    ]
  },
  {
    "level": 51,
    "max": 170,
    "options": [
      {
        "dice": "17d10",
        "count": 17,
        "sides": 10,
        "mean": 93.5,
        "probabilityOfMax": 1e-17
      }
    ]
  },
  {
    "level": 52,
    "max": 174,
    "options": [
      {
        "dice": "29d6",
        "count": 29,
        "sides": 6,
        "mean": 101.5,
        "probabilityOfMax": 2.71402434425e-23
      }
    ]
  },
  {
    "level": 53,
    "max": 176,
    "options": [
      {
        "dice": "22d8",
        "count": 22,
        "sides": 8,
        "mean": 99,
        "probabilityOfMax": 1.35525271561e-20
      }
    ]
  },
  {
    "level": 54,
    "max": 180,
    "options": [
      {
        "dice": "30d6",
        "count": 30,
        "sides": 6,
        "mean": 105,
        "probabilityOfMax": 4.52337390708e-24
      },
      {
        "dice": "18d10",
        "count": 18,
        "sides": 10,
        "mean": 99,
        "probabilityOfMax": 1e-18
      },
      {
        "dice": "15d12",
        "count": 15,
        "sides": 12,
        "mean": 97.5,
        "probabilityOfMax": 6.49054715189e-17
      },
      {
        "dice": "9d20",
        "count": 9,
        "sides": 20,
        "mean": 94.5,
        "probabilityOfMax": 1.953125e-12
      }
    ]
  },
  {
    "level": 55,
    "max": 184,
    "options": [
      {
        "dice": "23d8",
        "count": 23,
        "sides": 8,
        "mean": 103.5,
        "probabilityOfMax": 1.69406589451e-21
      }
    ]
  },
  {
    "level": 56,
    "max": 186,
    "options": [
      {
        "dice": "31d6",
        "count": 31,
        "sides": 6,
        "mean": 108.5,
        "probabilityOfMax": 7.53895651179e-25
      }
    ]
  },
  {
    "level": 57,
    "max": 190,
    "options": [
      {
        "dice": "19d10",
        "count": 19,
        "sides": 10,
        "mean": 104.5,
        "probabilityOfMax": 1e-19
      }
    ]
  },
  {
    "level": 58,
    "max": 192,
    "options": [
      {
        "dice": "32d6",
        "count": 32,
        "sides": 6,
        "mean": 112,
        "probabilityOfMax": 1.25649275197e-25
      },
      {
        "dice": "24d8",
        "count": 24,
        "sides": 8,
        "mean": 108,
        "probabilityOfMax": 2.11758236814e-22
      },
      {
        "dice": "16d12",
        "count": 16,
        "sides": 12,
        "mean": 104,
        "probabilityOfMax": 5.40878929324e-18
      }
    ]
  },
  {
    "level": 59,
    "max": 198,
    "options": [
      {
        "dice": "33d6",
        "count": 33,
        "sides": 6,
        "mean": 115.5,
        "probabilityOfMax": 2.09415458661e-26
      }
    ]
  },
  {
    "level": 60,
    "max": 200,
    "options": [
      {
        "dice": "25d8",
        "count": 25,
        "sides": 8,
        "mean": 112.5,
        "probabilityOfMax": 2.64697796017e-23
      },
      {
        "dice": "20d10",
        "count": 20,
        "sides": 10,
        "mean": 110,
        "probabilityOfMax": 1e-20
      },
      {
        "dice": "10d20",
        "count": 10,
        "sides": 20,
        "mean": 105,
        "probabilityOfMax": 9.765625e-14
      }
    ]
  },
  {
    "level": 61,
    "max": 204,
    "options": [
      {
        "dice": "34d6",
        "count": 34,
        "sides": 6,
        "mean": 119,
        "probabilityOfMax": 3.49025764435e-27
      },
      {
        "dice": "17d12",
        "count": 17,
        "sides": 12,
        "mean": 110.5,
        "probabilityOfMax": 4.50732441103e-19
      }
    ]
  },
  {
    "level": 62,
    "max": 208,
    "options": [
      {
        "dice": "26d8",
        "count": 26,
        "sides": 8,
        "mean": 117,
        "probabilityOfMax": 3.30872245021e-24
      }
    ]
  },
  {
    "level": 63,
    "max": 210,
    "options": [
      {
        "dice": "35d6",
        "count": 35,
        "sides": 6,
        "mean": 122.5,
        "probabilityOfMax": 5.81709607392e-28
      },
      {
        "dice": "21d10",
        "count": 21,
        "sides": 10,
        "mean": 115.5,
        "probabilityOfMax": 1e-21
      }
    ]
  },
  {
    "level": 64,
    "max": 216,
    "options": [
      {
        "dice": "36d6",
        "count": 36,
        "sides": 6,
        "mean": 126,
        "probabilityOfMax": 9.69516012319e-29
      },
      {
        "dice": "27d8",
        "count": 27,
        "sides": 8,
        "mean": 121.5,
        "probabilityOfMax": 4.13590306277e-25
      },
      {
        "dice": "18d12",
        "count": 18,
        "sides": 12,
        "mean": 117,
        "probabilityOfMax": 3.75610367586e-20
      }
    ]
  },
  {
    "level": 65,
    "max": 220,
    "options": [
      {
        "dice": "22d10",
        "count": 22,
        "sides": 10,
        "mean": 121,
        "probabilityOfMax": 1e-22
      },
      {
        "dice": "11d20",
        "count": 11,
        "sides": 20,
        "mean": 115.5,
        "probabilityOfMax": 4.8828125e-15
      }
    ]
  },
  {
    "level": 66,
    "max": 222,
    "options": [
      {
        "dice": "37d6",
        "count": 37,
        "sides": 6,
        "mean": 129.5,
        "probabilityOfMax": 1.61586002053e-29
      }
    ]
  },
  {
    "level": 67,
    "max": 224,
    "options": [
      {
        "dice": "28d8",
        "count": 28,
        "sides": 8,
        "mean": 126,
        "probabilityOfMax": 5.16987882846e-26
      }
    ]
  },
  {
    "level": 68,
    "max": 228,
    "options": [
      {
        "dice": "38d6",
        "count": 38,
        "sides": 6,
        "mean": 133,
        "probabilityOfMax": 2.69310003422e-30
      },
      {
        "dice": "19d12",
        "count": 19,
        "sides": 12,
        "mean": 123.5,
        "probabilityOfMax": 3.13008639655e-21
      }
    ]
  },
  {
    "level": 69,
    "max": 230,
    "options": [
      {
        "dice": "23d10",
        "count": 23,
        "sides": 10,
        "mean": 126.5,
        "probabilityOfMax": 1e-23
      }
    ]
  },
  {
    "level": 70,
    "max": 232,
    "options": [
      {
        "dice": "29d8",
        "count": 29,
        "sides": 8,
        "mean": 130.5,
        "probabilityOfMax": 6.46234853557e-27
      }
    ]
  },
  {
    "level": 71,
    "max": 234,
    "options": [
      {
        "dice": "39d6",
        "count": 39,
        "sides": 6,
        "mean": 136.5,
        "probabilityOfMax": 4.48850005703e-31
      }
    ]
  },
  {
    "level": 72,
    "max": 240,
    "options": [
      {
        "dice": "40d6",
        "count": 40,
        "sides": 6,
        "mean": 140,
        "probabilityOfMax": 7.48083342839e-32
      },
      {
        "dice": "30d8",
        "count": 30,
        "sides": 8,
        "mean": 135,
        "probabilityOfMax": 8.07793566946e-28
      },
      {
        "dice": "24d10",
        "count": 24,
        "sides": 10,
        "mean": 132,
        "probabilityOfMax": 1e-24
      },
      {
        "dice": "20d12",
        "count": 20,
        "sides": 12,
        "mean": 130,
        "probabilityOfMax": 2.60840533046e-22
      },
      {
        "dice": "12d20",
        "count": 12,
        "sides": 20,
        "mean": 126,
        "probabilityOfMax": 2.44140625e-16
      }
    ]
  },
  {
    "level": 73,
    "max": 246,
    "options": [
      {
        "dice": "41d6",
        "count": 41,
        "sides": 6,
        "mean": 143.5,
        "probabilityOfMax": 1.2468055714e-32
      }
    ]
  },
  {
    "level": 74,
    "max": 248,
    "options": [
      {
        "dice": "31d8",
        "count": 31,
        "sides": 8,
        "mean": 139.5,
        "probabilityOfMax": 1.00974195868e-28
      }
    ]
  },
  {
    "level": 75,
    "max": 250,
    "options": [
      {
        "dice": "25d10",
        "count": 25,
        "sides": 10,
        "mean": 137.5,
        "probabilityOfMax": 1e-25
      }
    ]
  },
  {
    "level": 76,
    "max": 252,
    "options": [
      {
        "dice": "42d6",
        "count": 42,
        "sides": 6,
        "mean": 147,
        "probabilityOfMax": 2.07800928566e-33
      },
      {
        "dice": "21d12",
        "count": 21,
        "sides": 12,
        "mean": 136.5,
        "probabilityOfMax": 2.17367110872e-23
      }
    ]
  },
  {
    "level": 77,
    "max": 256,
    "options": [
      {
        "dice": "32d8",
        "count": 32,
        "sides": 8,
        "mean": 144,
        "probabilityOfMax": 1.26217744835e-29
      }
    ]
  },
  {
    "level": 78,
    "max": 258,
    "options": [
      {
        "dice": "43d6",
        "count": 43,
        "sides": 6,
        "mean": 150.5,
        "probabilityOfMax": 3.46334880944e-34
      }
    ]
  },
  {
    "level": 79,
    "max": 260,
    "options": [
      {
        "dice": "26d10",
        "count": 26,
        "sides": 10,
        "mean": 143,
        "probabilityOfMax": 1e-26
      },
      {
        "dice": "13d20",
        "count": 13,
        "sides": 20,
        "mean": 136.5,
        "probabilityOfMax": 1.220703125e-17
      }
    ]
  },
  {
    "level": 80,
    "max": 264,
    "options": [
      {
        "dice": "44d6",
        "count": 44,
        "sides": 6,
        "mean": 154,
        "probabilityOfMax": 5.77224801573e-35
      },
      {
        "dice": "33d8",
        "count": 33,
        "sides": 8,
        "mean": 148.5,
        "probabilityOfMax": 1.57772181044e-30
      },
      {
        "dice": "22d12",
        "count": 22,
        "sides": 12,
        "mean": 143,
        "probabilityOfMax": 1.8113925906e-24
      }
    ]
  },
  {
    "level": 81,
    "max": 270,
    "options": [
      {
        "dice": "45d6",
        "count": 45,
        "sides": 6,
        "mean": 157.5,
        "probabilityOfMax": 9.62041335955e-36
      },
      {
        "dice": "27d10",
        "count": 27,
        "sides": 10,
        "mean": 148.5,
        "probabilityOfMax": 1e-27
      }
    ]
  },
  {
    "level": 82,
    "max": 272,
    "options": [
      {
        "dice": "34d8",
        "count": 34,
        "sides": 8,
        "mean": 153,
        "probabilityOfMax": 1.97215226305e-31
      }
    ]
  },
  {
    "level": 83,
    "max": 276,
    "options": [
      {
        "dice": "46d6",
        "count": 46,
        "sides": 6,
        "mean": 161,
        "probabilityOfMax": 1.60340222659e-36
      },
      {
        "dice": "23d12",
        "count": 23,
        "sides": 12,
        "mean": 149.5,
        "probabilityOfMax": 1.5094938255e-25
      }
    ]
  },
  {
    "level": 84,
    "max": 280,
    "options": [
      {
        "dice": "35d8",
        "count": 35,
        "sides": 8,
        "mean": 157.5,
        "probabilityOfMax": 2.46519032882e-32
      },
      {
        "dice": "28d10",
        "count": 28,
        "sides": 10,
        "mean": 154,
        "probabilityOfMax": 1e-28
      },
      {
        "dice": "14d20",
        "count": 14,
        "sides": 20,
        "mean": 147,
        "probabilityOfMax": 6.103515625e-19
      }
    ]
  },
  {
    "level": 85,
    "max": 282,
    "options": [
      {
        "dice": "47d6",
        "count": 47,
        "sides": 6,
        "mean": 164.5,
        "probabilityOfMax": 2.67233704432e-37
      }
    ]
  },
  {
    "level": 86,
    "max": 288,
    "options": [
      {
        "dice": "48d6",
        "count": 48,
        "sides": 6,
        "mean": 168,
        "probabilityOfMax": 4.45389507387e-38
      },
      {
        "dice": "36d8",
        "count": 36,
        "sides": 8,
        "mean": 162,
        "probabilityOfMax": 3.08148791102e-33
      },
      {
        "dice": "24d12",
        "count": 24,
        "sides": 12,
        "mean": 156,
        "probabilityOfMax": 1.25791152125e-26
      }
    ]
  },
  {
    "level": 87,
    "max": 290,
    "options": [
      {
        "dice": "29d10",
        "count": 29,
        "sides": 10,
        "mean": 159.5,
        "probabilityOfMax": 1e-29
      }
    ]
  },
  {
    "level": 88,
    "max": 294,
    "options": [
      {
        "dice": "49d6",
        "count": 49,
        "sides": 6,
        "mean": 171.5,
        "probabilityOfMax": 7.42315845645e-39
      }
    ]
  },
  {
    "level": 89,
    "max": 296,
    "options": [
      {
        "dice": "37d8",
        "count": 37,
        "sides": 8,
        "mean": 166.5,
        "probabilityOfMax": 3.85185988877e-34
      }
    ]
  },
  {
    "level": 90,
    "max": 300,
    "options": [
      {
        "dice": "50d6",
        "count": 50,
        "sides": 6,
        "mean": 175,
        "probabilityOfMax": 1.23719307607e-39
      },
      {
        "dice": "30d10",
        "count": 30,
        "sides": 10,
        "mean": 165,
        "probabilityOfMax": 1e-30
      },
      {
        "dice": "25d12",
        "count": 25,
        "sides": 12,
        "mean": 162.5,
        "probabilityOfMax": 1.04825960104e-27
      },
      {
        "dice": "15d20",
        "count": 15,
        "sides": 20,
        "mean": 157.5,
        "probabilityOfMax": 3.0517578125e-20
      }
    ]
  },
  {
    "level": 91,
    "max": 304,
    "options": [
      {
        "dice": "38d8",
        "count": 38,
        "sides": 8,
        "mean": 171,
        "probabilityOfMax": 4.81482486097e-35
      }
    ]
  },
  {
    "level": 92,
    "max": 306,
    "options": [
      {
        "dice": "51d6",
        "count": 51,
        "sides": 6,
        "mean": 178.5,
        "probabilityOfMax": 2.06198846012e-40
      }
    ]
  },
  {
    "level": 93,
    "max": 310,
    "options": [
      {
        "dice": "31d10",
        "count": 31,
        "sides": 10,
        "mean": 170.5,
        "probabilityOfMax": 1e-31
      }
    ]
  },
  {
    "level": 94,
    "max": 312,
    "options": [
      {
        "dice": "52d6",
        "count": 52,
        "sides": 6,
        "mean": 182,
        "probabilityOfMax": 3.43664743354e-41
      },
      {
        "dice": "39d8",
        "count": 39,
        "sides": 8,
        "mean": 175.5,
        "probabilityOfMax": 6.01853107621e-36
      },
      {
        "dice": "26d12",
        "count": 26,
        "sides": 12,
        "mean": 169,
        "probabilityOfMax": 8.73549667533e-29
      }
    ]
  },
  {
    "level": 95,
    "max": 318,
    "options": [
      {
        "dice": "53d6",
        "count": 53,
        "sides": 6,
        "mean": 185.5,
        "probabilityOfMax": 5.72774572257e-42
      }
    ]
  },
  {
    "level": 96,
    "max": 320,
    "options": [
      {
        "dice": "40d8",
        "count": 40,
        "sides": 8,
        "mean": 180,
        "probabilityOfMax": 7.52316384526e-37
      },
      {
        "dice": "32d10",
        "count": 32,
        "sides": 10,
        "mean": 176,
        "probabilityOfMax": 1e-32
      },
      {
        "dice": "16d20",
        "count": 16,
        "sides": 20,
        "mean": 168,
        "probabilityOfMax": 1.52587890625e-21
      }
    ]
  },
  {
    "level": 97,
    "max": 324,
    "options": [
      {
        "dice": "54d6",
        "count": 54,
        "sides": 6,
        "mean": 189,
        "probabilityOfMax": 9.54624287094e-43
      },
      {
        "dice": "27d12",
        "count": 27,
        "sides": 12,
        "mean": 175.5,
        "probabilityOfMax": 7.27958056278e-30
      }
    ]
  },
  {
    "level": 98,
    "max": 328,
    "options": [
      {
        "dice": "41d8",
        "count": 41,
        "sides": 8,
        "mean": 184.5,
        "probabilityOfMax": 9.40395480658e-38
      }
    ]
  },
  {
    "level": 99,
    "max": 330,
    "options": [
      {
        "dice": "55d6",
        "count": 55,
        "sides": 6,
        "mean": 192.5,
        "probabilityOfMax": 1.59104047849e-43
      },
      {
        "dice": "33d10",
        "count": 33,
        "sides": 10,
        "mean": 181.5,
        "probabilityOfMax": 1e-33
      }
    ]
  },
  {
    "level": 100,
    "max": 336,
    "options": [
      {
        "dice": "56d6",
        "count": 56,
        "sides": 6,
        "mean": 196,
        "probabilityOfMax": 2.65173413082e-44
      },
      {
        "dice": "42d8",
        "count": 42,
        "sides": 8,
        "mean": 189,
        "probabilityOfMax": 1.17549435082e-38
      },
      {
        "dice": "28d12",
        "count": 28,
        "sides": 12,
        "mean": 182,
        "probabilityOfMax": 6.06631713565e-31
      }
    ]
  }
];

export function extractDiceAndFlat(formula: string): { dice: string; flatBonus: number } {
  const clean = String(formula || '1d4').replace(/\s+/g, '').toLowerCase();
  const match = clean.match(/^(\d+d\d+)([+-]\d+)?$/);
  if (!match) return { dice: '1d4', flatBonus: 0 };
  return {
    dice: match[1],
    flatBonus: match[2] ? parseInt(match[2], 10) || 0 : 0,
  };
}

export function applyDiceGrowthSelection(currentFormula: string, nextDice: string): string {
  const { flatBonus } = extractDiceAndFlat(currentFormula);
  if (flatBonus > 0) return `${nextDice}+${flatBonus}`;
  if (flatBonus < 0) return `${nextDice}${flatBonus}`;
  return nextDice;
}

export function findDiceGrowthLevelIndex(formula: string): number {
  const { dice } = extractDiceAndFlat(formula);
  const directIdx = DICE_GROWTH_LEVELS.findIndex((lvl) =>
    lvl.options.some((o) => o.dice.toLowerCase() === dice)
  );
  if (directIdx !== -1) return directIdx;

  // Fallback: match by max value (count * sides)
  const m = dice.match(/^(\d+)d(\d+)$/);
  if (!m) return 0;
  const maxVal = (parseInt(m[1], 10) || 1) * (parseInt(m[2], 10) || 4);
  let bestIdx = 0;
  let bestDiff = Infinity;
  DICE_GROWTH_LEVELS.forEach((lvl, idx) => {
    const diff = Math.abs(lvl.max - maxVal);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIdx = idx;
    }
  });
  return bestIdx;
}

export function stepDiceGrowthFormula(formula: string, delta: number): string {
  const idx = findDiceGrowthLevelIndex(formula);
  const nextIdx = Math.max(0, Math.min(DICE_GROWTH_LEVELS.length - 1, idx + delta));
  const nextDice = DICE_GROWTH_LEVELS[nextIdx].options[0].dice;
  return applyDiceGrowthSelection(formula, nextDice);
}
