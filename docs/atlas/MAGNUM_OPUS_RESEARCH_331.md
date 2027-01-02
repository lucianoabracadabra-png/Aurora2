# Magnum Opus — Varredura 331

25/12/2026 · 14h BRT. Retomada: [330](MAGNUM_OPUS_RESEARCH_330.md), commit 2eeda1cbbc303bf15f41168d21d76c57cb6033a7. Confirmada ausência de 331 por 404 e head inalterado antes da gravação. Mechanica/Nexus — ferimentos, condições, cuidado e recuperação.

## Evidência e precedência

- [21/10/2026 UTC, manifestação autoral](https://chatgpt.com/c/6ad80f88-1aa0-83e9-b4f2-6de9248f0835?messageId=1a0a20cc-6ded-44cc-9e53-7624b14803c8): riscos 1/2/3. [29/10](https://chatgpt.com/c/6ae3b9ee-1f78-83e9-916d-c829b857f9f9?messageId=bbb21300-f178-4af9-8352-9f0f1e972713) descreve 6 regiões com 8 cabeça/20 torso/16 cada perna/12 cada braço de humano normal, sem redefinir peso dos riscos. [31/10](https://chatgpt.com/c/6ae3b9ee-1f78-83e9-916d-c829b857f9f9?messageId=e8e4fd28-94bd-404e-aebf-dd4ed1bd5534): propõe 1/2/4 ("acho"), excedente não passa a outra região, preenchimento simples penaliza, letal desliga, agravado destrói/mata; regeneração distribuível. Condições ficam para revisão, maioria narrativa. O autor não fechou orçamento ou taxa de cura. A referência de combate de novembro mantém 1/2/3; não é nova comprovação de homologação do peso.
- [Sistema legado](https://app.notion.com/p/616b4dee46aa4ccfb0adb17dfc23ba1f), Curando seus ferimentos: 8 + Constituição riscos/dia, simples automático, letal cuidado inicial, agravado cuidado diário; doenças/venenos incluídos entre agravados. [Saúde 3.5 de 2025](https://app.notion.com/p/28fda6a3ee2b804eaf76d4129f558c44) apresenta Vitalidade genérica, estabilização letal e curativo específico ou magia por ferida agravada; exemplo de proposta, não regra vigente. [Estrutura das fichas](https://app.notion.com/p/28eda6a3ee2b80a3ac67fa045662cba5) define Medicina como diagnosticar/tratar ferimentos e doenças, sem fixar atributo único ou resultado de cura.
- [Recap](https://docs.google.com/document/d/1eFryqjlCasRA-nOQulG7lBM5-Ng3KdkOw902qqCwogs/edit): §15 Agin faz curativos e grupo dorme; §193 limite de Akmeth e médico em Delphi como testemunho, não resultado confirmado; 29/07/2022 §§426/430 Uzu cura face-espírito rachada de Agin com máscara de peiote, tinta de Anima e pó de estrela; 18/11/2022 §§1311–1315 mestre descreve duas etapas no hospital, acomodação e separação dos enfermos. Não há quantidade, efeito de item genérico, regra de dano, receita, custo ou procedimento institucional universal. Diferenciar cuidado narrado, cura espiritual, diagnóstico, lesão e condição persistente.

## Divergência técnica inédita — recuperação manual x automática

Leitura do [RestModal.tsx em main bf9457e](https://github.com/lucianoabracadabra-png/Aurora2/blob/bf9457e8242d49ab65a6c2637bbce0407395f455/src/components/RestModal.tsx), sem execução. L80–97 orçamento HP = ceil((Personalidade + Constituição ajustada pelo bônus GM + Patrono ativo) × intensidade/10). L190–275 automático percorre simples, letal, agravado; ordem de região torso, cabeça, braços, pernas. Comentário indica agravado → simples por 3, porém o ramo para saldo 2 ou 3 converte a letal, desconta 2 e avança. Com exatamente 1 também converte a letal, abatendo 1. L306–386 manual cobra 2 para agravado → letal, 3 para → simples, 4 para → vazio; a transição inicial exige 2. L394–408 confirmação seleciona o resultado de um modo; não valida regra de mesa nem implantação.

Exercício de inspeção com uma única caixa agravada (nenhum outro ferimento, sem teste do app):

| Orçamento | Automático: resultado / gasto | Manual: melhor resultado / gasto |
|---|---|---|
| 1 | letal / 1 | agravado / 0 |
| 2 | letal / 2 | letal / 2 |
| 3 | letal / 2 | simples / 3 |
| 4 | vazio / 4 | vazio / 4 |

Portanto não é só uma disputa entre 1/2/3 e 1/2/4 de riscos: há divergência entre modos sobre o mesmo orçamento, além da distinção entre gravidade e cura. Se autor deseja equivalência, alinhar transições em futura tarefa autorizada (não implementado); se deseja diferença deliberada, definir sua razão e informar o jogador. Não homologar escala, custo, permissões de tratamento ou conversão de repouso.

## Escrita e releitura

- [Combate](https://app.notion.com/p/427da6a3ee2b81268104f87909e7cfec): inserida seção de ferimentos/condições/recuperação dentro de Perfis, tipos e severidade. Preservada escala de referência existente e qualificado seu conflito com a resposta provisória de 31/10.
- [Registro de Decisões](https://app.notion.com/p/427da6a3ee2b81bfb91dc7b8f3c1908f): recuperação histórica, divergência nova manual/automático e pontos para decisão, no bloco de conflitos.
- [Farmacopéia](https://app.notion.com/p/41dda6a3ee2b8069a433e2cddcec66ab): casos narrados inseridos em Instituições e ofícios com link para Combate. Evitado transformar nomes de condições do cenário em doenças reais ou regras.
- Páginas relidas: as três inserções coincidem com o texto salvo salvo rótulos de menções normalizados pelo Notion; excluídas as inserções, corpos e propriedades anteriores coincidem. Nenhuma regra, tabela, código, banco, produção, main, ou agenda alterados. QG conserva seu modelo de apoio e Recuperação; não atribuir à Casa estação ou cura automática. Sem validação de execução.

## Retomada

Mundus: recuperar Papatuk e seus papéis de chefia, xamã e conselho, ou Doskon/Tsumi em Bestiário, conforme verificação de duplicidade/precedência. Mechanica seguinte: matriz autoral 31/10, furtividade/detecção ou precisão e equivalências. Agrupar decisão sobre 3/4 riscos, tratamento e divergência de modo de cura com demais pendências em revisão autoral; não bloquear pesquisa independente.
