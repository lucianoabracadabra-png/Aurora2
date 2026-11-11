# 📜 Sistema de Regras de Criação e Balanceamento de Itens (PA & Raridades)
## Sistema Arcana RPG

---

## 1. Visão Geral e Filosofia de Design

No universo de **Arcana**, o poder bruto de qualquer item manufaturado, aprimorado ou mágico é rigorosamente calibrado por meio de **Pontos de Aprimoramento (PA)**. 

### Princípios Fundamentais:
1. **Unidade de Medida (PA)**: O nível de poder do item é definido pelo seu orçamento de PA, diretamente atrelado ao seu nível e ranking de estrelas (**1★ Comum** até **9★ Primordial**).
2. **Regra do Saldo Zero (Chassi Base de Armas)**: A ação principal de qualquer arma padrão sempre começa com saldo líquido de **exatos 0 PA**. Qualquer vantagem mecânica do chassi é compensada por uma desvantagem correspondente. Ações secundárias devem ter saldo menor ou igual a **0 PA**.
3. **Regra do Chassi de Armaduras**: A armadura base (seu peso e sua cobertura anatômica) não consome PA; ela é paga pelo personagem na forma de esforço e tempo de **Fôlego** decorrente do peso vestido. Os PA do item são investidos unicamente para elevar a fração de redução de dano (`/N`), a resistência estrutural, durabilidade e cobertura adicional.
4. **Transparência e Previsibilidade**: O sistema permite tanto a criação manual por Mestres e jogadores quanto a geração consistente e matematicamente precisa por **Inteligências Artificiais (Aurora, Gemini e Groq)**.

---

## 2. Matriz de Níveis, Raridades e Orçamentos de PA

O nível do artefato define a quantidade de PA disponíveis para customização e os **tetos máximos** que o item pode conceder isoladamente.

| Nível / Estrelas | Raridade Canônica | Orçamento (PA) | Teto Red. AP | Teto Precisão | Teto Passo de Dado | Teto Dano Fixo | Notas de Liberação |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **1★** | **Comum** | **0 PA** | 0 | 0 | 0 | 0 | Chassi base puro (mundano padrão) |
| **2★** | **Incomum** | **2 PA** | 0 | 0 | 0 | +1 | Primeiros retoques de qualidade superior |
| **3★** | **Raro** | **5 PA** | 0 | +1 | +1 | +1 | Forja especializada ou encantamento menor |
| **4★** | **Épico** | **9 PA** | -1 AP | +1 | +1 | +1 | Mestria reconhecida, armamento de elite |
| **5★** | **Lendário** | **14 PA** | -1 AP | +2 | +2 | +2 | Relíquia de grandes heróis ou reinos |
| **6★** | **Mítico** | **20 PA** | -2 AP | +2 | +2 | +2 | Objeto de lendas vivas |
| **7★** | **Divino** | **28 PA** | -2 AP | +3 | +2 | +2 | **Dano Agravado Liberado** |
| **8★** | **Transcendente** | **38 PA** | -3 AP | +3 | +3 | +3 | Dobra leis naturais da matéria |
| **9★** | **Primordial** | **50 PA** | -3 AP | +3 | +3 | +3 | Ápice insuperável da criação cosmológica |

> ⚠️ **Atenção aos Tetos por Nível**: Mesmo que você tenha PA sobrando, o item **não pode exceder o teto do seu nível** na respectiva propriedade.

---

## 3. Limites Absolutos Globais

Estes limites englobam a **soma total** do item com as perícias, atributos e habilidades ativas do personagem utilizador. Nenhum combo de item + personagem pode violar estas barreiras:

* **Precisão Fixa Máxima**: **+5** (sem considerar bônus circunstanciais de acertos críticos).
* **Cobertura Máxima**: **5** (ou 100% de cobertura anatômica protegida).
* **Alcance Máximo**: **4** (para armas de combate corporal/haste).
* **Redução Máxima de AP**: **-3 AP** sobre o custo original de AP base.
* **AP Mínimo para Ataque**: **2 AP** (o piso intransponível de velocidade física humana).

---

## 4. Parâmetros Base de Armas & A Regra do Saldo Zero

### 4.1. Referência Zero Padrão
O padrão universal de comparação para armas de combate corporal é o golpe amplo (**Swing**) de uma espada equilibrada:

* **Dano**: `d6`
* **Tipo**: Cortante (`cor`)
* **Custo de Ação**: `5 AP`
* **Precisão**: `0`
* **Alcance**: `2`
* **Multiplicador de Força**: `x1` (Versátil/Leve)
* **Saldo Líquido**: **0 PA**

### 4.2. Modificador de Estocada (Thrust)
O golpe perfurante de estocada compensa naturalmente velocidade por precisão:
* Aumenta em **+1 AP** o custo do ataque (*Fraqueza mecânica* que devolve virtualmente 4 PA de orçamento de chassi).
* Concede **+1 de Precisão** (*Vantagem mecânica* que consome os PA compensados).
* **Resultado**: Mantém o chassi em **exatos 0 PA**.

### 4.3. Classes de Peso e Empunhadura

| Peso da Arma | Multiplicador de Força | Mãos Necessárias | Modificador de AP Base | Saldo Chassi |
| :--- | :---: | :---: | :---: | :---: |
| **Leve** | **x1** | 1 Mão | Base (ex: 5 AP) | 0 PA |
| **Médio** | **x1,5** | 1 Mão | **+1 AP** (ex: 6 AP) | 0 PA |
| **Pesado** | **x2** | 2 Mãos | **+2 AP** (ex: 7 AP) | 0 PA |

---

## 5. Tabela de Aprimoramentos Positivos (Custos em PA)

Ao forjar ou encantar um item, o criador gasta os PA do orçamento da raridade selecionando melhorias:

### 5.1. Aprimoramentos de Peso Leve (1 a 2 PA)
* **Alcance +1 nível**: `2 PA`
* **Dano Fixo +1**: `2 PA` (respeitando o teto de dano fixo do nível)
* **Durabilidade +1** ou **Resistência +1**: `1 PA`
* **Traço Narrativo ou de Manobra**: `1 a 2 PA` (ex: facilidade de ocultar, gancho para desarmar, reflexo anti-ofuscante)

### 5.2. Aprimoramentos de Peso Médio (3 PA)
* **Passo de Dado +1**: `3 PA` por degrau de avanço:
  $$\text{d4} \longrightarrow \text{d6} \longrightarrow \text{d8} \longrightarrow \text{d10} \longrightarrow \text{d12}$$
* **Precisão +1**: `3 PA` (respeitando o teto do nível)
* **Cobertura de Armadura +1**: `3 PA`
* **Infusão Elemental**: `3 PA` (aplica 1 marca elemental ou efeito de sangramento no alvo por acerto bem-sucedido)

### 5.3. Aprimoramentos de Peso Pesado (4 a 15 PA)
* **Redução de Custo de AP**:
  * **-1 AP**: `4 PA`
  * **-2 AP**: `9 PA`
  * **-3 AP**: `15 PA`
* **Aumento de Multiplicador de Força sem o AP extra**:
  * Elevar para **x1,5** sem aumentar o AP: `4 PA`
  * Elevar para **x2** sem aumentar o AP: `9 PA`
* **Elevação de Severidade de Dano**:
  * De **Simples** para **Letal**: `4 PA`
  * De **Letal** para **Agravado**: `6 PA` *(Exige Nível 7★ Divino ou superior)*

---

## 6. Sistema de Proteção de Armaduras

As armaduras mundanas começam em **Sem Proteção** fracionária. Investe-se PA para adquirir frações de absorção de dano (`/N`), onde o dano sofrido é dividido pelo número indicador antes de subtrair a resistência estrutural:

### Custos das Frações de Absorção (`/N`):

| Fração de Proteção | Redução Proporcionada | Custo por Coluna de Tipo (Cortante, Perfurante ou Contundente) | Custo para a Armadura Inteira (Todos os tipos de dano) |
| :---: | :---: | :---: | :---: |
| **/5** | Divide dano por 5 | `3 PA` | `5 PA` |
| **/4** | Divide dano por 4 | `4 PA` | `8 PA` |
| **/3** | Divide dano por 3 | `6 PA` | `12 PA` |
| **/2** | Divide dano por 2 | `11 PA` | `22 PA` |

> **Nota sobre Armaduras**: O peso e cobertura anatômica (elmo, peitoral, perneiras) são pagos em custo de **Fôlego** na ficha do personagem. Os PA são reservados para a fração `/N`, bônus de cobertura, resistência estrutural e durabilidade máxima.

---

## 7. Fraquezas e Retorno de PA

Um criador pode optar por introduzir falhas, restrições ou desvantagens deliberadas na peça para **recuperar PA** e poder comprar melhorias adicionais.

### Regras Mandatórias:
1. **Teto de 50% de Retorno**: O total de PA recuperados via fraquezas não pode exceder **50% dos PA originais do nível do artefato** (arredondado para baixo).
   * Exemplo: Em um item Nível 4★ (9 PA base), o limite de devolução por fraquezas é de $\lfloor 9 \times 0,5 \rfloor = 4\text{ PA}$.
2. **Eixos Diferentes**: A fraqueza deve obrigatoriamente estar em um **eixo mecânico diferente** dos aprimoramentos comprados. Não é permitido reduzir o dano de um item em 1 passo para comprar dano fixo no mesmo perfil.

### Tabela de Fraquezas Mecânicas:
* **Reduzir Dado em 1 passo** (ex: d8 para d6): `+3 PA` recuperados
* **Reduzir Precisão em -1**: `+3 PA` recuperados
* **Reduzir Alcance em -1**: `+2 PA` recuperados
* **Adicionar Ponto Cego** (+2 AP de custo ao atacar alvos adjacentes colados): `+2 PA` recuperados
* **Aumentar Custo da Ação (+1 AP)**: `+4 PA` recuperados

---

## 8. Magia, Ressonância & Danos Especiais

* **Ressonância Elemental**: Se uma armadura for forjada em harmonia elemental com um domínio (ex: Fogo, Água, Terra, Ar), sua proteção melhora **1 degrau** contra aquele elemento específico (ex: `/4` torna-se `/3`) pelo custo de compra de apenas **uma coluna de tipo** correspondente.
* **Ânima**: Itens abençoados pelo domínio de Ânima copiam a ressonância de qualquer pacote elemental ativo, oferecendo **metade do bônus de redução**, arredondado para baixo.
* **Dano Mágico vs. Armaduras Mundanas**: Se um ataque portar propriedades estritamente mágicas ou encantadas, as armaduras mundanas sofrem **penalidade de 1 degrau na sua fração de proteção** (exemplo: uma armadura mundana com `/5` passa a ter efeito de *Sem Proteção* contra o ataque mágico).

---

## 9. Receita de Criação Passo a Passo

Para criar qualquer item equilibrado, siga a sequência canônica de 5 passos:

```
[1. ESCOLHA DO CHASSI BASE]
   └── Definir arma/armadura, peso, empunhadura, tipo e alcance.
   └── Ação principal DEVE somar 0 PA líquido.

[2. SELEÇÃO DA RARIDADE / NÍVEL]
   └── Escolha de 1★ a 9★ -> Anote o Orçamento de PA e os Tetos do nível.

[3. COMPRA DE APRIMORAMENTOS]
   └── Gaste os PA disponíveis respeitando estritamente os tetos e limites globais.

[4. INSERÇÃO DE FRAQUEZAS (OPCIONAL)]
   └── Se desejar PA extras, aplique fraquezas em eixos distintos (máx 50% do PA base).

[5. FINALIZAÇÃO DA PEÇA]
   └── Para armas: consolide AP final, Dano, Precisão, Alcance e Traços.
   └── Para armaduras: calcule tempo de Fôlego, Fração /N, Resistência e Durabilidade.
```

---

## 10. Exemplos Práticos Resolvidos

### Exemplo 1: Espada Longa da Alvorada
* **Raridade**: **3★ Rara** (Orçamento: **5 PA** | Tetos: Precisão +1, Passo de Dado +1, Dano Fixo +1, Red. AP 0)
* **Chassi Base**:
  * Swing: Dano d6 cortante, 5 AP, Precisão 0, Alcance 2, 1 Mão (Saldo: 0 PA)
  * Thrust: Dano d6 perfurante, 6 AP (+1 AP), Precisão +1 (Saldo: 0 PA)
* **Investimento de PA**:
  * Passo de Dado +1 no Swing (d6 $\rightarrow$ **d8**): `3 PA`
  * Dano Fixo +1: `2 PA`
  * Total de PA gastos: `5 PA` de 5 PA disponíveis. Saldo restante: `0 PA`.
* **Ficha Final do Item**:
  * **Nome**: Espada Longa da Alvorada (3★ Raro)
  * **Swing**: Dano `1d8+1` Cortante | 5 AP | Precisão 0 | Alcance 2
  * **Thrust**: Dano `1d6+1` Perfurante | 6 AP | Precisão +1 | Alcance 2

---

### Exemplo 2: Machado de Batalha do Destruidor
* **Raridade**: **4★ Épico** (Orçamento: **9 PA** | Tetos: Red. AP -1, Precisão +1, Passo de Dado +1, Dano Fixo +1)
* **Chassi Base (Pesado, 2 Mãos)**:
  * Multiplicador Força x2, Custo Base: 7 AP (5 + 2 AP por ser Pesado), Dano d6, Alcance 2. (Saldo: 0 PA)
* **Investimento de PA**:
  * Passo de Dado +1 (d6 $\rightarrow$ **d8**): `3 PA`
  * Redução de Custo de AP (-1 AP: de 7 AP para **6 AP**): `4 PA`
  * Dano Fixo +1: `2 PA`
  * Total de PA gastos: `9 PA` de 9 PA disponíveis.
* **Ficha Final do Item**:
  * **Nome**: Machado de Batalha do Destruidor (4★ Épico)
  * **Swing**: Dano `1d8+1` Cortante (Mult. Força x2) | 6 AP | Precisão 0 | Alcance 2 | Peso: 3500g

---

### Exemplo 3: Peitoral de Placas de Ferro Frio
* **Raridade**: **2★ Incomum** (Orçamento: **2 PA**)
* **Chassi Base**: Armadura Peitoral de Placas, Cobertura 60%, Resistência 12, Durabilidade 25/25.
* **Investimento de PA**:
  * Resistência +2 (1 PA por ponto): `2 PA`
* **Ficha Final do Item**:
  * **Nome**: Peitoral de Ferro Frio (2★ Incomum)
  * **Resistência**: 14 | **Cobertura**: 60% | **Durabilidade**: 25/25 | **Fração**: Sem proteção mundana

---

### Exemplo 4: Adaga Sombria das Serpentes (Uso de Fraquezas)
* **Raridade**: **5★ Lendária** (Orçamento: **14 PA** | Limite máximo de fraqueza: $\lfloor 14 \times 0,5 \rfloor = 7\text{ PA}$)
* **Chassi Base (Leve)**: Dano d4, 4 AP, Precisão 0, Alcance 1.
* **Fraqueza Aplicada**:
  * Ponto Cego (+2 AP contra alvos de alcance 0 colados no peito): `+2 PA recuperados`
  * Novo Orçamento Total: $14 + 2 = 16\text{ PA}$
* **Investimento de PA**:
  * Passo de Dado +2 (d4 $\rightarrow$ d6 $\rightarrow$ **d8**): `6 PA` (2 passos x 3)
  * Redução de Custo de AP (-1 AP): `4 PA`
  * Precisão +2: `6 PA` (2 x 3)
  * Total de PA gastos: `16 PA`.
* **Ficha Final do Item**:
  * **Nome**: Adaga Sombria das Serpentes (5★ Lendário)
  * **Ataque**: Dano `1d8` Perfurante | 3 AP (5 AP no ponto cego) | Precisão +2 | Alcance 1

---

## 11. Instruções para IAs (Aurora, Gemini e Groq)

Ao atender pedidos de criação ou forja de itens no chat (ex: *"Crie um arco raro 3★"*, *"Forje uma lança lendária para mim"*, *"Adicione uma armadura mítica ao meu inventário"*):

1. **Identifique a Raridade Solicitada**:
   * Descubra a quantidade de estrelas (1★ a 9★) e o orçamento exato de PA da tabela.
   * Se nenhuma raridade for informada, assuma **2★ Incomum (2 PA)** ou **3★ Raro (5 PA)** e informe o jogador.
2. **Monte o Chassi a 0 PA**:
   * Defina se a arma é Leve (1 Mão, Mult x1), Média (1 Mão, Mult x1,5, +1 AP) ou Pesada (2 Mãos, Mult x2, +2 AP).
   * Lembre-se que o golpe Swing padrão começa com d6, 5 AP, Precisão 0.
3. **Distribua o Orçamento de PA**:
   * Respeite os **Tetos Máximos do Nível** (não ultrapasse o teto de Precisão, Passo de Dado ou Redução de AP).
   * Se aplicar fraquezas, limite-se a 50% dos PA do nível e não reutilize o mesmo eixo.
4. **Acione a Ferramenta `manage_inventory_item`**:
   * Passe `action: 'add'` e `category: 'weapon' | 'armor' | 'accessory' | 'projectile' | 'general'`.
   * Inclua no parâmetro `description` o detalhamento da matemática de PA, estrelas e o lore evocativo do item.
5. **Apresente o Resumo Didático no Chat**:
   * Mostre o nome com o badge de estrelas (ex: `🗡️ Lança Trovejante (3★ Raro)`).
   * Exiba o extrato de PA: `[Orçamento: 5 PA | Gastos: 3 PA (Passo d8) + 2 PA (Dano +1) = 5 PA]`.
   * Indique os valores finais de Dano, Custo de AP, Precisão e Alcance.
