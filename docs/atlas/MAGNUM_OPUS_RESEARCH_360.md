# Magnum Opus — Varredura 360

26/12/2026 · 19h BRT (22h UTC). Mechanica — talentos, especializações e calculadoras de eficiência. Retomada do [359](MAGNUM_OPUS_RESEARCH_359.md), head 3495117848a815380cd51186bb4e89ab4c417ed8, 360 ausente (404), reconfirmados antes de gravar. Pesquisa de 23/12 22h revisitada nos originais, ampliada a sete HUDs e motor atual. Não competir com trabalhos do autor em Ehim Erim, Canônica, economia/QG, sideseason Niohuru, repositórios ou branches ativos.

## Talentos históricos

[Grupo 13/11/2021 l1118–1138](https://drive.google.com/file/d/1TC2Ldec1rSccQq7Fi_NIGxY2BnvBtSpZ/view), autor discute Especialista = sucesso automático e Perito = crítico explode duplo, bifurcação normalmente após Sábio 6 (6,5), excepcionalmente nível 5 por feitos extraordinários. Exemplos: livro 11 estrelas de Nicolau e roupas 8 estrelas de Raddin. Não comprovam aquisição dos talentos nem identidade do Nicolau com Nicolau Azimuth ou Jacquin, nem equivalência das escalas de estrelas. Update #3 fala “acima do sábio”, mas exemplos 6 cancela um erro crítico, 7 dois, 8 etc. Preservar divergência, não migrar nível 8. 29/11/2021 l1698–1724 jogador reporta distribuição de livros incluindo cópia de estudo 11 estrelas; não identifica exemplar/receptor/efeito com precisão. Não acrescentar à ficha de personagem ou bestiário sem identidade.

[31/10/2026, fonte autoral](https://chatgpt.com/c/6ae3b9ee-1f78-83e9-916d-c829b857f9f9?messageId=e8e4fd28-94bd-404e-aebf-dd4ed1bd5534): especializações correspondem a ciências focadas, treinamentos e dinâmicas, acesso a habilidades e maior eficácia narrativa; vantagem pertinente e 3/2/1/0 segundo foco são propostas, não decisão final. Foco altera EXP, não bônus. Armas Brancas 5 dá conhecimento geral, com certas técnicas condicionadas a habilidade. Graduação P5 Especialista não é o talento de 2021, nem a categoria de foco Especialista. Grau acadêmico, qualidade de item e capacidade de perícia não intercambiáveis.

## Ensaio matemático reproduzível, sem alteração de regra

A3, D10, d10 por perícia, faces 1 iniciais cancelam e 10 inicial abre cadeia de dados; adicional 1 não cancela. Para cada cadeia, P(0)=0,6, P(k≥1)=0,36×0,1^(k−1). Convolução e enumeração dos grupos de faces {1, 2–6, 7–9, 10}, probabilidades 0,1/0,5/0,3/0,1; vantagem usa n+1 iniciais descartando menor antes de explodir. Cauda de cadeia truncada após 20 com massa desprezível. Recalculado nesta rodada; sem executar Aurora2.

| Modelo hipotético | P≥1 | P≥3 | P<0 | Média líquida |
|---|---:|---:|---:|---:|
| P5 base | 77,73% | 30,75% | 7,90% | 1,722 |
| P5 vantagem | 91,57% | 49,43% | 1,85% | 2,531 |
| P5 +1 sucesso antes de cancelamento | 92,10% | 54,98% | 1,91% | 2,722 |
| P5 Perito, duas cadeias por 10 inicial | 78,73% | 35,48% | 7,68% | 1,944 |
| P6 base | 81,45% | 39,65% | 6,87% | 2,067 |
| P6 ignorar primeiro cancelamento | 91,57% | 49,43% | 1,85% | 2,535 |
| P7 base | 84,41% | 47,58% | 5,97% | 2,411 |
| P7 ignorar dois cancelamentos | 96,39% | 62,60% | 0,37% | 3,083 |

P6 mitigar primeiro 1 e P5 vantagem coincidem nesses limiares, mas médias distintas, não mesma distribuição. Sucesso garantido não cancelável ou explosão dupla recursiva requer outro cálculo; não fixar interpretação da proposta. O benefício de Perito incide mais na magnitude do que segurança. Não somar automaticamente talentos, vantagem, modificadores, níveis ou bônus de foco.

## Sete HUDs históricos — cálculo e legendas de três gerações

Fontes de fórmula (HUD I76:L78 salvo indicação):
- [Agin OLD](https://docs.google.com/spreadsheets/d/1khjxxcKZQq589UKeZjXMhxBmjQ6D878CTQyiof2MzEw/edit#gid=2120762016), [Sieg OLD](https://docs.google.com/spreadsheets/d/1bTLy1wldXLuB8_dmmAxjEyJA6zCVVAUtZgIVLaQsOQ8/edit#gid=2053319939), [M'Okta OLD I80:L82](https://docs.google.com/spreadsheets/d/15MckBIzT6P_7cqZeiBaABqNjHvvsy2m0CSXFi7Q1lKQ/edit#gid=152207076) têm a mesma fórmula e legenda A, não três decisões independentes.
- [Agin posterior](https://docs.google.com/spreadsheets/d/1OddIOpignIuhLxYAoeSi139Kv3bVk7x4KoIQ_zcalW0/edit), [Sieg posterior](https://docs.google.com/spreadsheets/d/1Rz9ah8j889rDmJBpnudos_RthUUiPqCjLUBUkOi4D3M/edit#gid=2120762016), [Uzu](https://docs.google.com/spreadsheets/d/1UWpJiLC2o77XnabH1ztUNCr0QjTPG5IHepoKmcK7A4c/edit) mantêm fórmula mas alteram legenda e graduação B.
- [Jany HUD I135:L137](https://docs.google.com/spreadsheets/d/13-XfdV9IxuQaEaM6gfUDl0A_LHl2jlsX1-WcWhvZYtA/edit#gid=1428604144) mantém fórmula e grau B, nova legenda C. I136 menor perícia, I135 acertos. Fórmula de todas: ROUND(IFS(P<=0;0; P=1..3; S/3; P=4..5; S/2; P=6; S; P=7; S×1,5)), sem ramo P8.
- A: P1–2 Iniciado, P3–4 Adepto, P5 Experiente, P6 Mestre, P7 Sábio. B: P≤3 Iniciado, P4–5 Adepto, P6 Mestre, P7 Sábio, P8 Demiurgo. Nenhuma substitui grau atual.
- As fichas posteriores B acertam legenda até P7 e acrescentam 8 ×2 sem fórmula. Jany C volta a divergir fortemente. Grau e multiplicador não transferíveis pela palavra.
- [Sistema histórico](https://app.notion.com/p/616b4dee46aa4ccfb0adb17dfc23ba1f) variante 1–2 ⅓; 3–4 ½; 5×1; 6×2;7×3, menor perícia, até três perícias em preparo. [29/10/2026 definição autoral de bônus ritual](https://chatgpt.com/c/6ae3b9ee-1f78-83e9-916d-c829b857f9f9?messageId=bbb21300-f178-4af9-8352-9f0f1e972713) 1–3 ½; 4–5×1;6×2;7×4; P0/arredondamento não especificado nessa passagem. QG tem apoio próprio, não misturar ou editar.

Exemplo com S=6 (valores hipotéticos calculados):

| P | Fórmula HUD comum | Legenda A antiga | Legenda B posterior | Legenda C Jany | Sistema legado | Bônus ritual 29/10 |
|---:|---:|---:|---:|---:|---:|---:|
|1|2|2|2|3|2|3|
|2|2|2|2|3|2|3|
|3|2|3|2|3|3|3|
|4|3|3|3|6|3|6|
|5|3|6|3|6|6|6|
|6|6|9|6|9|12|12|
|7|9|12|9|12|18|24|
|8|sem ramo|sem ramo|12|12|indefinido|fora de escala|

Valores efetivos formatados não editados: Agin OLD 2 acertos/P3/resultado1/legenda½; Sieg posterior 4/P6/4/×1; Jany 5/P1/2/½ (5/3 arredonda para 2, não fator ½). Nenhuma execução de planilha manipulada nem validação em jogo. Três gerações de legenda sobre uma fórmula antiga explicam como a regra exibida podia divergir do cálculo; não assumir contemporaneidade do cálculo ou coincidência como aprovação.

## Código atual (leitura estática)

Main bf9457e8242d49ab65a6c2637bbce0407395f455. [diceEngine l214–279](https://github.com/lucianoabracadabra-png/Aurora2/blob/bf9457e8242d49ab65a6c2637bbce0407395f455/src/utils/diceEngine.ts#L214-L279) usa pool1..7, vantagem descarte, grossHits−baseOnes e fila de 50 extras como limite técnico. [diceRollOperations l11–30](https://github.com/lucianoabracadabra-png/Aurora2/blob/bf9457e8242d49ab65a6c2637bbce0407395f455/src/utils/diceRollOperations.ts#L11-L30) aplica descarte antes de explosões, conta 1 apenas base, limite 50. [DiceRollerModal l419–457](https://github.com/lucianoabracadabra-png/Aurora2/blob/bf9457e8242d49ab65a6c2637bbce0407395f455/src/components/DiceRollerModal.tsx#L419-L457) passa atributo e modificador numérico ao contador, que afeta faces comparadas ao limiar, não soma sucesso automático. As funções examinadas não oferecem parâmetros de sucesso automático, dupla cadeia ou imunidade parcial histórica; não concluir ausência em todo código. Não interferir no app/branch de combate em outra conversa.

## Alterações e continuidade

[Regras de sistema](https://app.notion.com/p/28eda6a3ee2b80feb682eb5e42d2b54c) recebeu arqueologia das calculadoras e talentos, tabela de probabilidades; [Estrutura de fichas](https://app.notion.com/p/28eda6a3ee2b80a3ac67fa045662cba5) distingue graduação, talento, especialização, qualidade e foco; [Registro de decisões](https://app.notion.com/p/427da6a3ee2b81bfb91dc7b8f3c1908f) registra variantes e comparação com código. Todas relidas, corpos esperados (normalização de menções/negrito/escape) e propriedades preservados. Nenhuma regra, planilha, código, produção, banco, agenda ou ficha modificada; nenhuma delegação.

Pendências agrupáveis: (1) especialização por relevância e regime de vantagem, (2) alternativas históricas de sucesso automático e explosão dupla, (3) mitigação de críticos, (4) arredondamento e abrangência dos bônus rituais, (5) não converter escala acadêmica/estrelas/perícia. Próxima frente Mundus/Nexus: investigar 24/12 20h datas 1664 e campeonato (sem alterar calendários em trabalho), 24/12 19h pedra preta ou 23/12 17h Aboo/Esmeril.
