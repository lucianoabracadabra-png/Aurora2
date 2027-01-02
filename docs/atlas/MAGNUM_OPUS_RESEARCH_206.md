# Magnum Opus — Varredura 206

13/12/2026 · 16:00 BRT · rodada agendada. Retomada: [205](MAGNUM_OPUS_RESEARCH_205.md).

## Mechanica e Nexus — deslocamento nos dois níveis de jogo

A aba [CALC TRAVEL SPEED, no Mundo antigo](https://docs.google.com/spreadsheets/d/1e7jgXzQQsQr74-N0vlpxzKWZSONt2kuffG4YSIbwQO0/edit#gid=1252727460), A1:J16, guarda uma calculadora legada de marcha e viagem. Li valores e fórmulas: F14 soma os coeficientes marcados em G (incluindo DEFAULT 1) e F15 multiplica o total pela velocidade de entrada em F1. As correções são somadas, não multiplicadas entre si. Exemplo de auditoria sem mexer na planilha: entrada 10, carregado –0,2 e estrada ruim –0,5 resultariam em 3 na unidade de entrada. A fórmula não tem piso: se montanhas, clima ruim e carregado forem marcados juntos, os coeficientes excedem o total inicial e a saída fica negativa. Não adotar valores, unidade ou combinações como regra de mesa.

A [referência de combate](https://app.notion.com/p/427da6a3ee2b81268104f87909e7cfec) mede o tempo tático em AP; o [compêndio do Aurora2](https://github.com/lucianoabracadabra-png/Aurora2/blob/atlas-consolidation-cycle-07/src/data/auroraRulesCompendium.ts) explicita que metros por AP permanecem pendentes. A [travessia do Deserto de Cristal](https://app.notion.com/p/431da6a3ee2b81628f37c7d902cef3ea) fornece a sequência de terreno e uma viagem de semanas, não distância, velocidade de Barney ou conversão. Alcance de uma ação, deslocamento por AP e tempo de viagem devem ser mantidos em campos distintos. Sem teste em execução: releitura documental e cálculo independente.

## Escrita e continuidade

Atualizei e reli a lista de pendências na referência de Combate, com propriedades preservadas: a planilha serve de referência histórica de viagem, não de tabela de deslocamento tático. Sugestão a preservar para futuro playtest: declarar quais modificadores podem coexistir e testar limite inferior antes de usar a planilha como calculadora. Não homologuei isso nem alterei código, main, produção ou agenda. Próxima pista: recuperar um exemplo autoral que dê distância e tempo para a mesma viagem e verificar a unidade original.
