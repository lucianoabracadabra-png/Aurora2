# Magnum Opus — Varredura 497

01/01/2027 · 12h BRT (15h UTC). Mundus/Nexus — comparação da rede histórica de serviços de Mereen, especializações de Keipu/Borsat e implicações para investigação econômica. Retomada [496](MAGNUM_OPUS_RESEARCH_496.md), head fddc1c9abb905f79a598ca309a136c8cabeaba12; 497 ausente 404 antes e imediatamente antes do commit. Fila pós-327 lida. Não interferir em cosmologia/geografia atualmente discutidas, nem transformar ocupação editorial em capacidade comprovada.

## Arqueólogo e verificação de fontes
- [Material organizando](https://app.notion.com/p/243da6a3ee2b8032baa9fe6f0deb1f15), tabela completa espelho de CIDADES; 38 linhas (36 localidades, 2 postos), 18 colunas Cidade, Riqueza, Variedade, Tamanho, Alinhamento, Porto, Ferraria, Boticário, Joalheria, Bugigangas, Artefatos, Coliseu, Estábulo, Escriba, Igreja, Grupo político, Geografia e arquitetura, Extras. Cotejo por JS de todas as 38 linhas e 17 valores por linha com [mereenHistoricalData.ts, main 366421b1586d0a20dc88b1509ae43acfa06863ff](https://github.com/lucianoabracadabra-png/Aurora2/blob/366421b1586d0a20dc88b1509ae43acfa06863ff/src/data/mereenHistoricalData.ts): todos correspondem, nome histórico sem diferenciar maiúsculas/minúsculas, tratamento de vazio como null e asterisco escapado. Comparação por ID de 38 históricos com [mereenCanonicalRegister.v1.json](https://github.com/lucianoabracadabra-png/Aurora2/blob/atlas-consolidation-cycle-07/src/data/mereenCanonicalRegister.v1.json) (09/12/2026, 99 entidades geográficas no total), coincidência em nome original, sourceRow, quatro métricas, dez serviços, grupo político, geografia, extra, indicador cidade-estado. São representação e cópias de fonte, não confirmações independentes. Não revalidar coordenadas ou estados atuais pela tabela antiga.
- Leitura direta da planilha [CIDADES A1:R44](https://docs.google.com/spreadsheets/d/1e7jgXzQQsQr74-N0vlpxzKWZSONt2kuffG4YSIbwQO0/edit#gid=80605478) e cópia 1L-jg1_LnoDsCXZQ7K7VFSG_BdCGQQ5IxNI5JnCAZ38U bloqueada por limite compartilhado de Sheets; não alegar leitura direta nesta rodada. Espelho Notion e derivados Git permitem a comparação, não uma nova confirmação do original. [S.A.M.](https://docs.google.com/document/d/1gaLDMrKPD1uZVwVyzzkDbR_fTTGjiuSzBlGPOrFJmPE/edit) exportação textual, perguntas 59/60/61, festival de Bristol e códigos monetários já documentados. Farmacopéia/Calendário não alterados. [Pasta Magnum Opus](https://drive.google.com/drive/folders/14V3OtJfPf_WWB0oKoS87EqSbZDpaySwD) metadados; recuperado arquivo bzzzzz.txt (13tHCIXbcbPFOJlKRMnwEmgUaMncSj7hW, 662 linhas/57333 chars) que é idêntico às duas cópias OLD RECAP 1jBQygCCEWNvpCm1c7yzQaRE-LYWzbV-q e 1PQc0jK42QoUm16EPeIinICr_7U9uQzgd, não testemunho independente. new 111.txt 12UoGcMo_RlwDCq5HiLlGIJyG2jKODCgU e new 111 (2).txt 11QMnJfhIaKNSPjTpC3GFK3KqWsyck8MI são textos de projeto com 18621 chars e as mesmas ocorrências l103, 271, 515 etc.; sem atribuir novo período ou importar cosmologia antiga. Demais arquivos de finalidade não confirmada não investigados. Conversas 2021–22 l11047–11071 (Parsir/União Sol Ardente), l37540–37599 (Blake, John, Abravanel) e recaps de Delphi cotejados apenas em trechos pertinentes; relações já documentadas em 369, 392, 414, 437, 458 etc.; nenhum novo segredo ou antecedente privado publicado.

## Guia e Artífice — inventário histórico comparativo
380 células de serviço, 185 numéricas 1–5, 172 traços, 20 vazias (PA Cima e PA Baixo), 3 asteriscos em Porto (Iakaré, Taipó, Papatuk). 32 códigos 5. Não converter categorias de ausência/indeterminação em 0, nem traduzir código 1–5 em perícia, volume, reputação ou capacidade de serviço 1–7.

| Serviço | Códigos 1–5 | Traços | Vazias | Asteriscos | Código 5 (nomes editoriais, históricos) |
| --- | ---: | ---: | ---: | ---: | --- |
| Porto | 19 | 14 | 2 | 3 | Kirin, Lasos |
| Ferraria | 29 | 7 | 2 | 0 | Syndria, Kirin, Naseth |
| Boticário | 24 | 12 | 2 | 0 | Keipu, As'Mohan, Iakaré, Syndria, Kirin, Kana |
| Joalheria | 14 | 22 | 2 | 0 | As'Mohan, Iakaré, Kirin, Elasim |
| Bugigangas | 8 | 28 | 2 | 0 | Syndria |
| Artefatos | 20 | 16 | 2 | 0 | As'Mohan, Papatuk |
| Coliseu | 6 | 30 | 2 | 0 | Basin, Lasos |
| Estábulo | 18 | 18 | 2 | 0 | Basin, Borsat |
| Escriba | 25 | 11 | 2 | 0 | As'Mohan, Iakaré, Torin, Vermon, Kana |
| Igreja | 22 | 14 | 2 | 0 | As'Mohan, Delphi, Iakaré, Torin, Kana |

Cruzar classificações cartográficas **do cadastro de 09/12/2026**, não revisão autoral posterior de Iakaré, nem evidência de sobrevivência de um serviço específico.

| Ocupação nessa versão | Registros | Células numéricas | Códigos 5 |
| --- | ---: | ---: | ---: |
| Ativa | 11 | 67 | 22 |
| Reocupada | 6 | 32 | 4 |
| Ruína | 12 (inclui 2 postos) | 40 | 1 |
| Abandonada | 8 | 40 | 1 |
| Não definida | 1 (Iakaré) | 6 | 4 |

Naseth e Kana têm 9 categorias numéricas cada, Syndria 8, As'Mohan/Delphi/Pansar/Vermon/Lasos 7 cada. Não tratar contagem como índice de variedade, riqueza ou quantidade de estabelecimentos; Pansar abandonada apesar de 7. A tradição pode sobreviver ao edifício ou desaparecer sem ele; não inferir migração ou perda institucional específica.

**Keipu**: único código 5 entre ruínas da amostra (Boticário); riqueza/variedade/tamanho 1. Terras de Vermon: Keipu5, Vermon4, Semona2, Eudora1, Elami traço. Vermon é única ativa entre cinco no cadastro de dezembro. Não equiparar especialização a extração de planta, remanescente medicinal, saúde contemporânea ou migração dos boticários. **Borsat**: único código5 entre abandonadas (Estábulo); riqueza/variedade1, tamanho2, Criadagem. Só Borsat e Basin têm Estábulo5 nos 38. Bacia de Moth: Borsat5, Elasim4, Naseth4, Kotor1, Marrakati/Lamorra/Tuscam/Parsir traço. Elasim reocupada, Naseth ativa, Borsat abandonada. Não concluir espécie, pastagem, fornecedor, geração de rebanho, propriedade da Casa Trevisan ou fluxo mercantil. Pesquisa seguinte pode testar sobrevivência física, operadores, conhecimento, insumos, rotas e demanda separadamente; não recalibrar oferta/pressão.

## Curador
Seis páginas existentes enriquecidas em seções pertinentes: [Conciliação de Mereen](https://app.notion.com/p/428da6a3ee2b815d96fbcb89e10f11ce) tabela comparativa; [Território — oferta](https://app.notion.com/p/441da6a3ee2b81268e1dde229d35c4f2) distinção histórica/operacional; [Keipu](https://app.notion.com/p/431da6a3ee2b8120b162c6a6f1b0c260) e [Borsat](https://app.notion.com/p/431da6a3ee2b810db5facfa96a045187) comparação especializada; [Terras de Vermon](https://app.notion.com/p/431da6a3ee2b81ce9e49ea42e4d6ffdc) e [Bacia de Moth](https://app.notion.com/p/431da6a3ee2b8123883ecf087e852ec9) contraponto regional. 6/6 relidas, propriedades idênticas, corpo anterior intacto após normalização de espaços. Não alterar dados, regras, pressão, preços, código, produção, agendamento, novos bancos/verbete ou cânone. Sem delegação.

## Continuidade
498 Mechanica fora das auditorias V5: recuperar da fonte Material organizando o [documento Lista de talentos](https://docs.google.com/document/d/1gH2--sEjrpIsFBQv-tJ-KblUNPlJosNF/edit), explicitamente sugestões a corrigir, verificar precedência e algum subconjunto não auditado; se já esgotado, usar cenário histórico de laços e progressão. 499 Mundus/Nexus: ponto cultural/registro primário distinto ou retomar a pista de The Dark quando pertinente. Pendências agrupáveis: significado original de traço/asterisco, efetiva sobrevivência de serviços e operadores, comparação de alterações contemporâneas do Atlas com autorização. Não requer decisão imediata.