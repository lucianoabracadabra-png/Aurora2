# Magnum Opus — Varredura 32

Data: 13/12/2026. Mechanica e Nexus. Retomada: [Varredura 31](MAGNUM_OPUS_RESEARCH_31.md). Objetivo: distinguir evolução de ficha por EXP, progressão coletiva e ascensão por feitos, e documentar o efeito potencial da troca de foco no Aurora2.

## Evidência e precedência

- [29/10, focos e eixos](https://chatgpt.com/c/6ae3b9ee-1f78-83e9-916d-c829b857f9f9?messageId=bbb21719-c262-470e-8f60-77a77ab8550e) distingue FE, F1, F2 e SF e as distribuições. [29/10, complementos](https://chatgpt.com/c/6ae3b9ee-1f78-83e9-916d-c829b857f9f9?messageId=bbb214e3-f7fe-4804-9e4f-f41bc17cf316) indica uma tabela de custos ainda a enviar e formula vantagem e quantidades de especializações como ideia. [31/10](https://chatgpt.com/c/6ae3b9ee-1f78-83e9-916d-c829b857f9f9?messageId=e8e4fd28-94bd-404e-aebf-dd4ed1bd5534) confirma custo acumulado por nível, foco por eixo e exclusão dos bônus fixos antes atribuídos pela IA. A alteração de foco é rara e narrativa; a exceção descrita é inverter F1/F2, sem redistribuir Especialista ou Generalista. Não confirma recontabilização de EXP antiga.
- [Ascensões, 01/12, itens 18–19](https://chatgpt.com/c/6b0ed398-85e4-83e9-a4bf-40b38d67bf04?messageId=d8f699ff-fb4c-45dc-a925-3a2efbba1e10): quantidade acumulada de feitos extraordinários, sem impor tiers e valores. Separar de níveis comprados e da EXP coletiva da guilda. A [estrutura legada de ficha](https://app.notion.com/p/28eda6a3ee2b80a3ac67fa045662cba5) foi cotejada e mantida; não é homologação de valores.

## Código lido e teste aritmético

- [Tabela de perícias](https://github.com/lucianoabracadabra-png/Aurora2/blob/4bbad5e8a33b4c9d100b7ef00e8846f1267b304a/src/utils/expCalculations.ts#L25-L35), [cálculo acumulado](https://github.com/lucianoabracadabra-png/Aurora2/blob/4bbad5e8a33b4c9d100b7ef00e8846f1267b304a/src/utils/expCalculations.ts#L132-L147), [saldo e próximo nível](https://github.com/lucianoabracadabra-png/Aurora2/blob/4bbad5e8a33b4c9d100b7ef00e8846f1267b304a/src/utils/expCalculations.ts#L822-L858) e [modal de edição](https://github.com/lucianoabracadabra-png/Aurora2/blob/4bbad5e8a33b4c9d100b7ef00e8846f1267b304a/src/components/FocusExpModal.tsx#L148-L179) foram consultados em leitura estática.
- Os números lidos dão 59 EXP acumulados para perícia 3 em F1 e 67 em F2; em F1, o degrau 3→4 isolado é 39. Em duas perícias de níveis 3 e 1 em eixos F1/F2, o subtotal que a tabela calcula sobe de 74 para 80 ao inverter os focos, uma diferença de 6 sem mudança de níveis. É uma simulação aritmética da tabela e não teste em execução, alteração da ficha ou confirmação de que custos já gastos devam ser revistos.
- Questão autoral: a inversão rara deve precificar só compras futuras ou também recalcular o passado? Até decidir, não utilizar o subtotal reprecificado como débito/crédito automático de campanha.

## Escrita verificada

- [Regras de sistema](https://app.notion.com/p/28eda6a3ee2b80feb682eb5e42d2b54c): incorporadas distinções entre custo e rolagem, entre custo acumulado e degrau, e entre decisão, proposta de especializações e representação no Aurora2. Vínculos a Ascensão e QG.
- [Ascenção](https://app.notion.com/p/47c09f0cedf34ef3a928efc99f19d42a): referência inversa em sua seção vigente, sem fixar conversão ou limiar. Ambas foram relidas; propriedades e conteúdo anterior não relacionado foram preservados.
- Sem novas fichas, regras, preços ou alterações no código, main e produção. Ponto de retomada: comparar tabela histórica de EXP com o código em outra rodada somente se aparecer a matriz original e pesquisar a distinção alvo/rolagem no Teste Universal. A fila de materiais e instituições da 28 segue aberta.
