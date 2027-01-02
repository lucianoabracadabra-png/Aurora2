# Magnum Opus — Varredura 363

26/12/2026 22h BRT (27/12 01h UTC). Mechanica/Nexus. Retomada de [362](MAGNUM_OPUS_RESEARCH_362.md), branch head a392638b842fac2f027623eeafdddcee5e20a53b, 363 ausente (404) antes da operação e antes da escrita. Fila de 23/12 18h consolidada. Sem interferir na sessão ao vivo, QG/economia, Canônica, Ehim Erim ou alterações em andamento. Sem delegação.

## Perícia 0: decisão demonstrada em mesa, não ausência de teste

[Sessão III motor B, l851–870](https://drive.google.com/file/d/1ssVkhWh2HouxEwGI0MXIglFWVgyi_Gwi/view) e [motor A, l523–534](https://drive.google.com/file/d/1WxXhBh0cdK8gqEKiwBq7amOOy-EmU9-W/view), 00:45:26–00:46:14, dois motores do mesmo áudio, não testemunhos independentes. Mestre explicita que nível 0 em teste pessoal admissível conserva o pior de dois d10, nível 1 usa um d10, atributo somado. A l670–710, 00:58:38–01:00:38, confirma perícia por d10 + atributo e atributo puro com face ≤ atributo, d4 fácil/d20 difícil, domínio elemental como perícia. A cena não autoriza toda atividade sem treinamento, acumulação de vantagem/desvantagem, críticos de atributo puro ou limiar universal. Teste institucional P0 indisponível em [QG V1](https://app.notion.com/p/429da6a3ee2b812eb824fea8bd05689f) não foi revogado, trata de outro tipo de ficha.

[Individual 02/06/2021 l1604–1622](https://drive.google.com/file/d/1nNrW1gATC9cpXQBgB006KJ_nrpzzYfOJ/view): proposta de três graus de dependência de treinamento, exemplos computação nível zero vs improvisar Lábia/Sedução. Não homologar lista de restrições, nem atribuir equivalência com foco, custo ou âmbito da regra atual.

### Matemática

A3, D10, d10 uniformes, sucesso face≥7, 1 inicial cancela; 10 mantido abre cadeia, extra 1 não cancela. Em uma parada inicial retida, sucesso positivo ocorre se a face inicial for ≥7. 
| Condição | P(≥1 líquido) | P(−1) | P(10 inicial mantido) | P(≥2 líquido) |
|---|---:|---:|---:|---:|
| P0, menor de dois | 16% | 19% | 1% | 0,4% |
| P1, normal | 40% | 10% | 10% | 4% |
| P1, maior de dois | 64% | 1% | 19% | 7,6% |

P(min≥7)=.4²; P(min=1)=1−.9²; P(min=10)=.1². Máximo usa complementos inversos; P(≥2)=P(10 retido)×.4 (próximo dado tem face≥7; caso contrário não pode explodir). Erro crítico não pode ser compensado por explosão em uma única face retida. Números condicionais ao alvo/atributo, não calibragem canônica.

## Código — dois caminhos e configuração manual

Head main bf9457e8242d49ab65a6c2637bbce0407395f455. [DiceRollerModal l212–228](https://github.com/lucianoabracadabra-png/Aurora2/blob/bf9457e8242d49ab65a6c2637bbce0407395f455/src/components/DiceRollerModal.tsx#L212-L228): inicia desvantagem e pool mínimo 1 para P0; condição GM não normal tem prioridade. [SkillRollConfig l34–60](https://github.com/lucianoabracadabra-png/Aurora2/blob/bf9457e8242d49ab65a6c2637bbce0407395f455/src/components/dice/SkillRollConfig.tsx#L34-L60) mostra auto-desvantagem para P0 pessoal, condição selecionável e quantidade 1–100. [Modal l407–458](https://github.com/lucianoabracadabra-png/Aurora2/blob/bf9457e8242d49ab65a6c2637bbce0407395f455/src/components/DiceRollerModal.tsx#L407-L458): guarda institucional unavailableReason, usa condição selecionada e rollSkillDice, countSkillSuccesses, registra histórico. [diceRollOperations l11–29](https://github.com/lucianoabracadabra-png/Aurora2/blob/bf9457e8242d49ab65a6c2637bbce0407395f455/src/utils/diceRollOperations.ts#L11-L29) aceita baseCount≥1, joga extra quando não normal, descarta maior/menor antes de explosões, desconta 1 inicial. [diceEngine l199–279](https://github.com/lucianoabracadabra-png/Aurora2/blob/bf9457e8242d49ab65a6c2637bbce0407395f455/src/utils/diceEngine.ts#L199-L279) tem outra função: aplica −1 a P0 apenas quando rawAdvantage=0, senão usa modificador recebido; limita pool 1–7, total 20, extras 50. Testes escritos em [dice-roll-operations.test.ts l5–8](https://github.com/lucianoabracadabra-png/Aurora2/blob/bf9457e8242d49ab65a6c2637bbce0407395f455/tests/dice-roll-operations.test.ts#L5-L8) cobrem seleção/explosão, não composição P0 e modificadores GM. Nenhum teste executado, nenhum defeito de execução afirmado. A dúvida autoral é se vantagem circunstancial deve cancelar penalidade (normal), substituí-la (vantagem), ou compor-se por outro procedimento. Esses caminhos podem alterar chance de 16% a 40%/64%, respectivamente. Não mudar código.

## Social — escolhas de método e resistência

[14/12/2021 grupo l2284–2311](https://drive.google.com/file/d/1TC2Ldec1rSccQq7Fi_NIGxY2BnvBtSpZ/view) autor esclarece HUD de apoio, Intuição/Raciocínio contra interferência, Liderança/Empatia motivação, Lábia/Manipulação engano; Barganha por emoção/Empatia ou lógica/Expressão. Não determinar base +3 geral, nem misturar resistência ativa e dificuldade passiva. A matriz [autoral 31/10/2026](https://chatgpt.com/c/6ae60e40-31c0-83e9-96d0-863a9b139404?messageId=850e43d3-03a1-461f-875a-82ad8b1f8f32) define Resiliência como resistência a horror/coação/controle mental, Intuição como leitura de intenções. Em [27/01/2022 l7897–7917](https://drive.google.com/file/d/1TC2Ldec1rSccQq7Fi_NIGxY2BnvBtSpZ/view) Kane espera criatura terminar refeição antes de duelo, mestre pede Intimidação, 10,7,4 +10,8 em cadeia; criatura treme, mantém mira, relaxa ligeiramente. A menção a 20% descreve atitude, não redução mecânica de moral. Sem D/atributo/acertos líquidos, nem submissão automática. 

Sessão III A l501–519 (00:44:21–00:45:18): Persuasão/Sagacidade mencionadas, mudança recente de ficha, mestre admite Investigação com consequência de parecer policial. Nome coincide com app documentado em Estrutura, reforça uso em mesa mas não homologa substituições exatas ou migração de EXP. [normalizeCharacterData l71–108](https://github.com/lucianoabracadabra-png/Aurora2/blob/bf9457e8242d49ab65a6c2637bbce0407395f455/src/utils/normalizeCharacterData.ts#L71-L108) fallback Persuasão=max(Lábia,Barganha) quando nova chave ausente, não a fórmula geral de conversão semântica. Busca conversas Persuasão Sagacidade sem decisão autoral localizada; não afirmar inexistência. 

## Alterações verificadas

- [Regras de sistema](https://app.notion.com/p/28eda6a3ee2b80feb682eb5e42d2b54c): regra P0 pessoal, exemplo quantitativo, confirmação de atributo puro, distinção código/regra, método social e cena de Intimidação.
- [Estrutura das fichas](https://app.notion.com/p/28eda6a3ee2b80a3ac67fa045662cba5): evidencia de uso contemporâneo Persuasão/Sagacidade e Investigação, sem renomear perícias.
- [Registro de Decisões, Versões e Pendências](https://app.notion.com/p/427da6a3ee2b81bfb91dc7b8f3c1908f): interação P0 e circunstâncias, risco de interpretar prioridade como homologação.

Releitura dos três corpos completos coincide com inserções esperadas depois de normalização de negritos/espaços, propriedades iguais. Sem alteração de valores, regras disputadas, fichas, código, produção, estrutura ou agendamento. 

Próxima rodada: Mundus/Nexus; retomar 24/12 11h escribas de Onteori (não publicar segredos Bigorna); 23/12 17h Verona/Mariann ou 24/12 20h eventos antigos/torneio sem editar calendários. Sessão em andamento e investigações autorais ativas devem permanecer intocadas.
