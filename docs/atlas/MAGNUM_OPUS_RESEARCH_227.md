# Magnum Opus — Varredura 227

14/12/2026 · 13h BRT · rodada agendada. Retomada: [226](MAGNUM_OPUS_RESEARCH_226.md).

## Mechanica — descanso parcial não é uma medida de tempo

A [consolidação V1 do sistema](https://chatgpt.com/c/6ae60e40-31c0-83e9-96d0-863a9b139404?messageId=31b099df-5033-40a4-a21f-4eec3c531bd9) lista descanso parcial no problema de Fôlego e o deixa sem definição. Outro [inventário de recuperação](https://chatgpt.com/c/6ae3b9ee-1f78-83e9-916d-c829b857f9f9?messageId=97c0acd4-3182-4921-b454-5d7d4ab76034) distingue descanso curto, prolongado, tratamento e sequelas como lacunas. Ambos são sínteses do assistente; a busca dirigida não recuperou homologação autoral para equivalência entre intensidade, duração, Fôlego e recuperação de ferimentos.

No [modal da revisão fixada](https://github.com/lucianoabracadabra-png/Aurora2/blob/4bbad5e8a33b4c9d100b7ef00e8846f1267b304a/src/components/RestModal.tsx#L416-L474), parcial é escala de intensidade, não horas. A [simulação de ferimentos](https://github.com/lucianoabracadabra-png/Aurora2/blob/4bbad5e8a33b4c9d100b7ef00e8846f1267b304a/src/components/RestModal.tsx#L190-L275) aplica o orçamento às caixas simples antes de letais e agravadas. Com apenas uma caixa agravada e nenhum dano mais leve, 1 ou 2 pontos produzem a mesma regressão para letal, mas consomem respectivamente 1 ou 2; 4 removem a caixa. A ordem das passagens também impede que uma caixa recém-rebaixada a letal volte à etapa de tratamento letal nessa mesma simulação. Leitura estática, não execução nem prescrição de cura de mesa. O apoio proposto de QG permanece uma camada distinta.

## Escrita e retomada

Registrei a divergência no [Registro de Decisões, Versões e Pendências](https://app.notion.com/p/427da6a3ee2b81bfb91dc7b8f3c1908f), na seção de conflitos, e reli o trecho e as propriedades. Preservei como questões futuras e separadas duração/condições de repouso e custo de regressão de lesões. Próxima rodada pode sair deste núcleo para evitar repetição, voltando quando houver decisão autoral ou playtest documentado. Sem mudança de regra, código, produção ou agenda.
