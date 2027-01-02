# Magnum Opus — Varredura 352

26/12/2026 · 11h BRT (14h UTC). Mechanica/Nexus — Dice Growth, tabela visível, probabilidades, integração PA e gerador aleatório. Retomada do [351](MAGNUM_OPUS_RESEARCH_351.md), head fdcc578a7109024688013f64f4a3383f54e4db15, 352 ausente (404), ambos reconfirmados. Pesquisa preservada de 24/12 12h UTC revisitada e ampliada com código atual. Sem alterar trabalho contemporâneo do autor em economia/QG/calendários/campanha.

## Precedência e dados conferidos

[Autor, 29/11](https://chatgpt.com/c/6b0c2ff2-7d90-83e8-921b-233ba804d986?messageId=c6d540bc-6d0c-4314-a0df-c56e4ba52b8b): progressão transversal de dados variados, matemática decidida. [Correção do mesmo dia](https://chatgpt.com/c/6b0c2ff2-7d90-83e8-921b-233ba804d986?messageId=f53edec5-ef75-4934-8543-aee0164e5937): considerar só números em preto, 24=4d6 ou 2d12, exclui 3d8, solicita 100 níveis JSON. Mensagens textuais retornadas; imagem omitida. Não atribuir a recomendação da IA por progressão linear ao autor.

[MO Planilha do Mestre anterior](https://docs.google.com/spreadsheets/d/15I5rg0reVohaqoNKZ-xrdEWYllFOAzqNRSGzCLuV-is/edit#gid=266070243) A1:H40 e [MO25](https://docs.google.com/spreadsheets/d/160WR4dgiR0amotDKhm4AHVg5pQ6yAoE0LEduOUiPqNw/edit#gid=266070243) A1:G40: leitura formattedValue, userEnteredValue e effectiveFormat da cor do texto/fundo. 29 tetos explícitos A2:A30, sem novo teto A31:A40; nota anterior já conferiu A31:A993. Coluna D4 retirada na MO25: 4 fica sem combinação visível; versão anterior 1d4. Teto 24 anterior 6d4/4d6/3d8/2d12, MO25 4d6/2d12 (C10 vazio). Teto 40 anterior 10d4/5d8/4d10/2d20, MO25 4d10/2d20 (C14 vazio). STP diverge do número de variantes em 24,40,48,84; significado não determinado.

| Nível | Teto | Opções visíveis MO25 | STP |
|---:|---:|---|---:|
| 1 | 4 | 1d4 (anterior; ausente na MO25) | — |
| 2 | 6 | 1d6 | — |
| 3 | 8 | 1d8 | — |
| 4 | 10 | 1d10 | — |
| 5 | 12 | 2d6 / 1d12 | 2 |
| 6 | 16 | 2d8 | — |
| 7 | 18 | 3d6 | — |
| 8 | 20 | 2d10 / 1d20 | 2 |
| 9 | 24 | 4d6 / 2d12 | 3 |
| 10 | 30 | 5d6 / 3d10 | 2 |
| 11 | 32 | 4d8 | — |
| 12 | 36 | 6d6 / 3d12 | 2 |
| 13 | 40 | 4d10 / 2d20 | 3 |
| 14 | 42 | 7d6 | — |
| 15 | 48 | 8d6 / 6d8 / 4d12 | 2 |
| 16 | 50 | 5d10 | — |
| 17 | 54 | 9d6 | — |
| 18 | 56 | 7d8 | — |
| 19 | 60 | 10d6 / 6d10 / 5d12 / 3d20 | 4 |
| 20 | 64 | 8d8 | — |
| 21 | 66 | 11d6 | — |
| 22 | 70 | 7d10 | — |
| 23 | 72 | 12d6 / 9d8 / 6d12 | 3 |
| 24 | 80 | 10d8 / 8d10 / 4d20 | 3 |
| 25 | 84 | 14d6 / 7d12 | — |
| 26 | 88 | 11d8 | — |
| 27 | 90 | 15d6 / 9d10 | 2 |
| 28 | 96 | 16d6 / 12d8 / 8d12 | 3 |
| 29 | 100 | 10d10 / 5d20 | 2 |

[JSON compacto de 100 níveis](https://chatgpt.com/library?file_id=libfile_19e3b7d699688191b2bb3725434ed9fd&account_id=personal) relido integralmente, linhas 1–775 em três janelas. Comparação automatizada: 28/28 linhas 2–29 coincidem com MO25 inclusive ordem; 1d4 provém da planilha anterior. 71 níveis (30–100) são expansão gerada por divisores 6,8,10,12,20, sem homologação individual localizada, teto final 336 (56d6/42d8/28d12). A geração de um arquivo a pedido não equivale à aprovação de cada opção.

[GRADING](https://docs.google.com/spreadsheets/d/160WR4dgiR0amotDKhm4AHVg5pQ6yAoE0LEduOUiPqNw/edit#gid=863341762) A1:A10 nas duas versões: Comum 1★, Especial 2★, Incomum 3★, Raro 4★, Épico 5★, Heróico 6★, Ancestral 7★, Mitológico 8★, Lendário 9★, Divino 10★. Não usar como escala DG, nem substituir 3★ comum V2 ou raridades de projeto/economia contemporânea.

## Artífice — consequências matemáticas, não regras

n dados uniformes independentes de d faces: média n(d+1)/2, desvio padrão sqrt(n(d²−1)/12). No teto 24, 4d6 vs 2d12: médias 14/13; dp 3,416/4,882; P(≥18) 15,90%/19,44%; máximo 0,0772%/0,6944%. Mesma potência máxima não significa mesmo perfil probabilístico.

Convolução de distribuições 8d6 e 5d10 (degraus 15→16, médias 28→27,5; teto 48→50):

| Limiar bruto | 8d6 | 5d10 |
|---:|---:|---:|
| ≥20 | 96,11% | 89,00% |
| ≥24 | 82,11% | 72,79% |
| ≥28 | 54,05% | 50,00% |
| ≥32 | 23,77% | 27,21% |
| ≥36 | 6,07% | 11,00% |
| ≥40 | 0,74% | 3,00% |

Em 52/99 transições do JSON existe alguma média seguinte menor que alguma anterior; em 14 todas são menores: 30→31,37→38,38→39,42→43,52→53,56→57,59→60,66→67,73→74,74→75,78→79,88→89,92→93,95→96. Não é defeito intrínseco se objetivo for teto, mas não prometer melhoria estocástica. A seleção de variante (manual, atributo do efeito, automática) permanece decisão autoral.

## Aurora2 — evidência estática, commit main bf9457e8242d49ab65a6c2637bbce0407395f455

- [Asset JSON](https://github.com/lucianoabracadabra-png/Aurora2/blob/bf9457e8242d49ab65a6c2637bbce0407395f455/public/assets/aistudio/bruxo_dice_growth_100_7a79f82c.json) versão proposal-100-levels; [TypeScript](https://github.com/lucianoabracadabra-png/Aurora2/blob/bf9457e8242d49ab65a6c2637bbce0407395f455/src/data/diceGrowth.ts) comentário chama tabela oficial. Comparação estruturada de níveis e opções: ambos 100/100 idênticos ao compacto. Ambos conservam sourceLevels 24, não 29. Metadado/proveniência desatualizado, não nova homologação.
- [Conversão e busca](https://github.com/lucianoabracadabra-png/Aurora2/blob/bf9457e8242d49ab65a6c2637bbce0407395f455/src/data/diceGrowth.ts#L1848-L1893): preserva parte fixa, regex aceita dado homogêneo e fixo inteiro; fórmula não prevista aproxima pelo teto mais próximo (empates mantêm primeiro/menor), fórmula inválida cai em 1d4+0. Avanço clamp 0–99 e escolhe primeira variante. Exemplo 3d8+2 (não selecionado na MO25) aproxima teto24, avança a 5d6+2, sem provar que 3d8 seja autorizado. Exemplo troca 2d12↔4d6 no mesmo patamar: não equivale a crescimento. [Editor](https://github.com/lucianoabracadabra-png/Aurora2/blob/bf9457e8242d49ab65a6c2637bbce0407395f455/src/components/inventory/DiceGrowthModal.tsx#L66-L94) e [variantes](https://github.com/lucianoabracadabra-png/Aurora2/blob/bf9457e8242d49ab65a6c2637bbce0407395f455/src/components/inventory/DiceGrowthModal.tsx#L315-L345) permitem seleção individual e preservação de fórmula quando variante presente; [WeaponCombatEditor](https://github.com/lucianoabracadabra-png/Aurora2/blob/bf9457e8242d49ab65a6c2637bbce0407395f455/src/components/inventory/WeaponCombatEditor.tsx#L124-L156) aciona stepper. CreateItemFormBody l478,559,943,991 e EditItemFormBody l420,529 indicam alvo de edição swing/thrust/proj. Não execução validada.
- [Cálculo PA arma](https://github.com/lucianoabracadabra-png/Aurora2/blob/bf9457e8242d49ab65a6c2637bbce0407395f455/src/utils/itemPaBuilder.ts#L117-L145) diferenças growthLevelIndex e delta fixo separado. [Custos marginais](https://github.com/lucianoabracadabra-png/Aurora2/blob/bf9457e8242d49ab65a6c2637bbce0407395f455/src/utils/itemRarities.ts#L319-L320) 3,4,5 e créditos −2,−1; [sumMarginalCost](https://github.com/lucianoabracadabra-png/Aurora2/blob/bf9457e8242d49ab65a6c2637bbce0407395f455/src/utils/itemRarities.ts#L369-L375) repete último custo após a lista. Mudança de variante no mesmo nível = 0 PA de DG, embora distribuição diferente; não regra aprovada.
- **Divergência verificável no gerador:** [DICE_STEPS](https://github.com/lucianoabracadabra-png/Aurora2/blob/bf9457e8242d49ab65a6c2637bbce0407395f455/src/utils/itemPaBuilder.ts#L13) contém somente 1d4,1d6,1d8,1d10,1d12; [parseDamageFormula](https://github.com/lucianoabracadabra-png/Aurora2/blob/bf9457e8242d49ab65a6c2637bbce0407395f455/src/utils/itemPaBuilder.ts#L44-L64) retorna dieIndex=1 para fórmula composta e growthLevelIndex real. [stepFormulaDie](https://github.com/lucianoabracadabra-png/Aurora2/blob/bf9457e8242d49ab65a6c2637bbce0407395f455/src/utils/itemPaBuilder.ts#L78-L80) usa DG. [Randomizador](https://github.com/lucianoabracadabra-png/Aurora2/blob/bf9457e8242d49ab65a6c2637bbce0407395f455/src/utils/itemPaBuilder.ts#L373-L383) usa diferença dieIndex, não growthLevelIndex, no limite e custo. 2d6→2d8→3d6, níveis 5→6→7, todos dieIndex=1: primeira escolha 3 PA, segunda é considerada 3 mas auditoria de 2 estágios 3+4=7. Se restarem 3 e essa opção for escolhida, saldo pode exceder em 1; loop encerra quando remaining≤0 (l336–338), retorna cálculo final (l431–434), não corrige nesse trecho. Para base 1d12, índice legacy4 bloqueia candidato mesmo existindo DG6. Defeitos l307–317 também usam índice antigo, porém custo de auditoria usa growthLevelIndex. Proposta técnica futura: unificar índice do gerador com o da auditoria, validar incremento marginal e limite, casos de teste compostos; não alterado nem executado. 
- [BattleTrackerEnvironment l493–547](https://github.com/lucianoabracadabra-png/Aurora2/blob/bf9457e8242d49ab65a6c2637bbce0407395f455/src/components/BattleTrackerEnvironment.tsx#L493-L547) rola fórmula de dano em separado; não evidencia chamada automática de DG para seis acertos. Não confundir editor manual da arma com aplicação efetiva após defesa. Sem modificação no Aurora2.

## Escrita e releitura

- [Regras de sistema](https://app.notion.com/p/28eda6a3ee2b80feb682eb5e42d2b54c): seção transversal com fonte, escala, probabilidades e metadado.
- [Combate](https://app.notion.com/p/427da6a3ee2b81268104f87909e7cfec): vínculo de seis acertos com progressão, sem homologar escolha.
- [Forja](https://app.notion.com/p/427da6a3ee2b8159b224f060f7450e91): distinção qualidade/DG, cálculo de PA e divergência do gerador.
- [Registro de decisões](https://app.notion.com/p/427da6a3ee2b81bfb91dc7b8f3c1908f): separação da origem, extensão e implementação.

Quatro páginas relidas e verificadas por igualdade do conteúdo integral após inserção e propriedades intactas. Sem novos bancos, propriedades, alterações de regra/PA, código, produção ou agenda. Nenhuma delegação nesta rodada.

## Continuidade

Pendente: seleção de variante, tratamento de fórmulas não contempladas, custo por distribuição, aprovação da extensão e verificação de integração automatizada de seis acertos. A discrepância do gerador é técnica, correção depende de autorização específica; não intervir na economia/QG em desenvolvimento. Próxima rodada Mundus, priorizar Nairóbi/Kane ou nomes territoriais e fontes legadas (fila preservada de 25/12 01h ou 24/12 22h UTC).
