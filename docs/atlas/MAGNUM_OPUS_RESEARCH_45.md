# Magnum Opus — Varredura 45

13/12/2026. Lote manual de vinte rodadas. Retomada efetiva: [Varredura 44](MAGNUM_OPUS_RESEARCH_44.md).

## Mechanica: a quarta coluna da planilha histórica não é a SF do código

Li a [aba EXP](https://docs.google.com/spreadsheets/d/13-XfdV9IxuQaEaM6gfUDl0A_LHl2jlsX1-WcWhvZYtA/edit#gid=1223464124), linhas 29–38, e a aba CALC do [arquivo de testes legado](https://docs.google.com/spreadsheets/d/1DJegj83WWXz70AP3Eo3sa7uVuCfJhW9dauNJk95yRQ8/edit#gid=1750593316), comparando com [expCalculations.ts](https://github.com/lucianoabracadabra-png/Aurora2/blob/4bbad5e8a33b4c9d100b7ef00e8846f1267b304a/src/utils/expCalculations.ts#L17-L35). Fe/F1/F2 coincidem em atributos e perícias nos níveis 1–7 confrontados; F3 histórico diverge de SF: degrau 3 de perícia 38 vs 35; total por perícia até 3 = 17+26+38=81 na planilha e 17+23+35=75 no código. Acrescentei a divergência na seção de progressão de [Regras de sistema](https://app.notion.com/p/28eda6a3ee2b80feb682eb5e42d2b54c) e confirmei por releitura, sem recalcular ficha de jogador ou adotar novos valores.

Próximo ponto: verificar se os custos de Domínios, Personalidade, Fluxo e Patrono são herdados da mesma planilha ou apenas coincidem em parte.

Sem alterações em código, main, produção ou agenda.
