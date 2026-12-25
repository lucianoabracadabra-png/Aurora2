# Magnum Opus — Varredura 328

25/12/2026 · 11h BRT. Retomada: [327](MAGNUM_OPUS_RESEARCH_327.md), commit 1aa888fb66d023509ddc16e1618bbea01c4ed322; ausência de 328 verificada antes da operação. Mechanica: testes de bônus, preparações e apoio institucional.

## Evidência e precedência

- [Registro autoral de 29/10/2026](https://chatgpt.com/c/6ae3b9ee-1f78-83e9-916d-c829b857f9f9?messageId=bbb21300-f178-4af9-8352-9f0f1e972713): teste de bônus no contexto de rituais, multiplicador por nível de perícia até 3 = ½, até 5 = 1, 6 = 2, 7 = 4. Dois acertos resultam em 1/2/4/8 de bônus conforme a faixa. Não fixar arredondamento de frações, custos, composição ou teto não explicitado. 
- [Sistema legado](https://app.notion.com/p/616b4dee46aa4ccfb0adb17dfc23ba1f), seção 1.1 e Magias/Preparo/Rituais: 1–2 = ⅓, 3–4 = ½, 5 = 1, 6 = 2, 7 = 3; base na menor perícia envolvida. O preparo histórico somava níveis de até três perícias de um conjurador e tinha custos/tempo por passos. O modelo autoral posterior altera os multiplicadores, não prova que todo procedimento antigo tenha sido revogado ou permaneça vigente. Cooperação de vários personagens não é a mesma coisa.
- [QG V1.0, §7](https://app.notion.com/p/429da6a3ee2b812eb824fea8bd05689f): assistência rolada B = min(3,S); o personagem usa A e P próprios. Estação e fonte funcional pertinentes, tempo, uma assistência; não somar as três modalidades internas (vantagem, fixo, rolado). Exemplo de biblioteca P3/A4/D10 em teste pessoal P2/A3/D10: distribuição do próprio módulo fornece 68,03% para ≥1 sucesso (versus 56,80% sem auxílio), e média ponderada de ~34,08% para ≥2 (versus 20,08%). Valores de auditoria condicionados aos parâmetros, não novas regras.
- Aurora2, main lida em bf9457e8242d49ab65a6c2637bbce0407395f455: [headquartersRoll.ts L40](https://github.com/lucianoabracadabra-png/Aurora2/blob/bf9457e8242d49ab65a6c2637bbce0407395f455/src/utils/headquartersRoll.ts#L40) limita resultado a 0–3; [DiceRollerModal L408–416](https://github.com/lucianoabracadabra-png/Aurora2/blob/bf9457e8242d49ab65a6c2637bbce0407395f455/src/components/DiceRollerModal.tsx#L408-L416) exige estação selecionada e confirma uso antes de rolar suporte; [SkillRollResults L240](https://github.com/lucianoabracadabra-png/Aurora2/blob/bf9457e8242d49ab65a6c2637bbce0407395f455/src/components/dice/SkillRollResults.tsx#L240) exibe bônus. Leitura estática, não prova transferência automática do bônus ao teste pessoal, execução ou implantação.
- [Grupo 26/01/2022 l7633–49](https://drive.google.com/file/d/1TC2Ldec1rSccQq7Fi_NIGxY2BnvBtSpZ/view) preserva exemplo de balanceamento baseado em subgrupos coordenados (quatro personagens total 16 +2+2 =20; dois adversários total 20 +1 =21). É planejamento histórico de dificuldade de encontro, não bônus a cada dado, nem procedimento comprovado de auxílio pessoal. Não transpor para QG ou rituais.

## Integração efetiva e releitura

- [Regras de sistema](https://app.notion.com/p/28eda6a3ee2b80feb682eb5e42d2b54c): seção de testes de bônus e apoio inserida na continuidade do Teste Universal, com tabela de 29/10, contraste legado, limite e link ao QG.
- [QG V1.0](https://app.notion.com/p/429da6a3ee2b812eb824fea8bd05689f): parágrafo de distinção e referência recíproca no §7, antes da auditoria matemática, com links de implementação estática.
- Ambas relidas; comparação do corpo após retirar somente os trechos acrescentados confirma igualdade exata com o texto anterior. Não mudados valores vigentes, propriedades, código, banco de produção, main ou agenda.

## Retomada

Conciliar ajuda entre personagens somente com evidência expressa de escopo e composição. Preservar a ideia histórica de balanceamento estratégico, sem estabelecer fórmula. Alternar para uma investigação de Mundus da fila recuperada, por exemplo Calcivita ou registros de geografia de Malféu, com deduplicação e evidência primária antes de escrever.
