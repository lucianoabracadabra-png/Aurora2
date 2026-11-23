# 📜 Diretrizes para Geração de Equipamentos & Orçamento de PA — Bruxo V2.0
## Sistema Arcana RPG

---

## 1. Princípios Fundamentais

1. **Qualidade (Estrelas) ≠ Categoria ≠ Preço ≠ Poder Mágico**: As estrelas representam exclusivamente o orçamento mecânico de Pontos de Aprimoramento (**PA**) em relação ao perfil-base comum.
2. **Ponto Zero = 3★ Comum (0 PA)**: Todo arquétipo próprio possui uma ficha-base **3★ Comum** equilibrada com **0 PA**; nunca derive automaticamente todas as armas de uma espada. Variações meramente estéticas não custam PA.
3. **Ataques Independentes**: Cada modo de ataque (`Swing`, `Thrust`, `Disparo`, `Bloqueio`, etc.) tem dano, tipo, Precisão, AP total e instante de impacto próprios. Melhorias em um perfil não se estendem gratuitamente ao outro.
4. **Velocidade ≠ Redução de AP**: Velocidade determina iniciativa (`floor(velocidade/3) + 2*sucessos_prontidão`) e reações, nunca reduz o AP dos ataques. Defesa (`esquiva` / `bloqueio`) exige no mínimo **2 AP** e não pode ser iniciada durante um ataque em andamento.
5. **Compensações Reais**: Defeitos só concedem crédito quando limitam o uso real do item. Acima de 3★, créditos são limitados a $\min(50\%\text{ soma dos custos positivos},\; 50\%\text{ orçamento das estrelas})$.

---

## 2. Escala de Qualidade & Orçamento de PA (1★ a 9★)

| Estrelas | Rótulo Canônico | Orçamento (PA) | Referência |
| :---: | :---: | :---: | :--- |
| **1★** | **Lixo / Sucata** | **-4 PA** | Defeituoso / precário abaixo do comum |
| **2★** | **Ruim / Precário** | **-2 PA** | Fabricação falha ou desgastada |
| **3★** | **Comum** | **0 PA** | **Ponto Zero de referência (perfil-base)** |
| **4★** | **Bom** | **+4 PA** | Fabricação aprimorada |
| **5★** | **Superior** | **+9 PA** | Equipamento superior |
| **6★** | **Excelente** | **+15 PA** | Excelente qualidade artesanal |
| **7★** | **Obra-prima** | **+22 PA** | Obra-prima forjada com maestria |
| **8★** | **Lendário** | **+30 PA** | Relíquia lendária (libera Indestrutibilidade Física) |
| **9★** | **Mítico** | **+40 PA** | Ápice mítico |

---

## 3. Mecânicas Confirmadas & Limites

* **AP Mínimo Absoluto**: `1 AP` para ataques; `2 AP` para `esquiva` e `bloqueio`.
* **Limite de Reduções de AP por Perfil**: Máximo `3` reduções regulares (`[4, 5, 6]` marginais -> acumulado `4, 9, 15`).
* **Precisão vs. Cobertura**:
  $$\text{Precisão Total} = \text{Precisão do Perfil} + \text{Bônus de Acertos} + \text{Modificadores}$$
  * Bônus por Acertos: `1–3 acertos: +0`, `4 acertos: +1`, `5 acertos: +2`, `6 acertos: +3`, `7+: 3 + (acertos - 6)`.
  * Limiar de Abertura: $\text{Precisão Total} \ge \text{Cobertura (0 a 5)}$ (igualdade conta; placas fechadas = `5`).
* **Proteção de Armadura (`/N`)**: Absorção $=\lfloor \text{dano bruto} / N \rfloor$. Melhor `/2`, pior `/5` (ou `0` sem proteção).
* **Desgaste de Escudo**: Dano do impacto $>$ Resistência do escudo consome `1` de Durabilidade.

---

## 4. Tabelas Marginais de PA (V2.0)

### 4.1. Armas — Por Perfil de Ação (`Swing`, `Thrust`, `Disparo`)
| Modificação | Custos / Créditos Marginais (por nível) | Limite |
| :--- | :---: | :---: |
| **-1 AP no perfil** | `+4, +5, +6 PA` (acumulado: 4 / 9 / 15) | Máx 3 níveis (AP mín. 1) |
| **+1 Precisão no perfil** | `+3, +4, +5 PA` | Máx 3 níveis |
| **+1 Passo de Dado** (`1d4→1d6→1d8→1d10→1d12`) | `+3, +4, +5 PA` | Máx 3 níveis |
| **+1 Dano Fixo no perfil** | `+2, +3, +4 PA` | Máx 3 níveis |
| **Impacto 1 AP mais cedo** | `+4 PA` *(provisório)* | Máx 1 |
| **Tipo de dano secundário na mesma ação** | `+3 PA` (exige justificativa física) | — |
| **+1 AP no perfil (defeito)** | `-2, -1 PA` | Máx 2 |
| **-1 Precisão no perfil (defeito)** | `-2, -1 PA` | Máx 2 |
| **-1 Passo de Dado (defeito)** | `-2, -1 PA` | Máx 2 |
| **-1 Dano Fixo (defeito)** | `-1 PA` (sem dano negativo) | Máx 1 |

### 4.2. Armas — Propriedades Gerais
* **+1 Alcance**: `+2, +3 PA` (máx 2) | **-1 Alcance**: `-1 PA` (máx 1)
* **+1 Resistência**: `+1 PA` | **-1 Resistência**: `-1 PA` (máx 2)
* **+2 Durabilidade**: `+1 PA` | **-2 Durabilidade**: `-1 PA` (máx 2)
* **Apara / Bloqueio -1 AP**: `+3, +5 PA` (mín 2 AP) | **+1 AP**: `-2 PA` (máx 1)

### 4.3. Armaduras & Escudos
* **Armadura — +1 Cobertura por região (máx 5)**: `+3, +5 PA` | **-1 Cobertura**: `-2 PA` (máx 1)
* **Armadura — Melhoria de Proteção (`/N` por tipo e região)**: `/5 → /4 (+2 PA)`, `/4 → /3 (+3 PA)`, `/3 → /2 (+5 PA)`
* **Armadura — Piora de Proteção**: `/2 → /3 (-3 PA)`, `/3 → /4 (-2 PA)`, `/4 → /5 (-1 PA)`
* **Armadura — Reduzir penalidade de esquiva (-1 AP)**: `+4 PA` | **Aumentar penalidade (+1 AP)**: `-3 PA`
* **Escudo — Bloqueio -1 AP**: `+4, +6 PA` (mín 2 AP) | **Bloqueio +1 AP**: `-2 PA` (máx 2)
* **Integridade (Armadura/Escudo)**: `+1 Resistência (+1 PA)`, `+2 Durabilidade (+1 PA)`

### 4.4. Acessórios, Ferramentas & Artefatos
* **+1 Precisão condicional (1 ação com gatilho)**: `+3 PA`
* **+1 Precisão em todos os ataques**: `+8 PA` (máx 1)
* **+1 Dado de perícia condicional**: `+10 PA` *(experimental)*
* **+1 Dado de perícia permanente**: `+18 PA` *(experimental)*
* **+1 Atributo**: `+20 PA` *(experimental)*
* **Utilidade pontual**: `+1 a +4 PA`
* **Sem desgaste convencional**: `+8 PA`
* **Indestrutibilidade física**: `+24 PA` (8★+ recomendada; não acumula com sem desgaste)

---

## 5. Arquétipos 3★ Comuns de Referência (0 PA)

* **Espada Reta Comum**: Alcance `2` | Swing `1d6` cortante, `6 AP`, Precisão `0` | Thrust `1d4` perfurante, `5 AP`, Precisão `+1`
* **Adaga Comum**: Alcance `0` | Swing `1d4` cortante, `5 AP`, Precisão `+1` | Thrust `1d4` perfurante, `4 AP`, Precisão `+2`
* **Katana Comum (Proposta, 2M)**: Alcance `2` | Swing `1d6` cortante, `6 AP`, Precisão `0` | Thrust `1d4` perfurante, `5 AP`, Precisão `+1`
* **Escudo Pequeno / Médio / Grande**: `Bloqueio 2 AP, Res 7, Dur 6` / `Bloqueio 3 AP, Res 10, Dur 8` / `Bloqueio 4 AP, Res 14, Dur 10`
* **Armadura Acolchoada / Malha / Placas Fechadas**: `/3 cor, /4 per, /3 esm, Cob 2, Esq 0` | `/2 cor, /4 per, /5 esm, Cob 4, Esq 0` | `/2 cor, /2 per, /3 esm, Cob 5 (aberturas), Esq +1 AP`
