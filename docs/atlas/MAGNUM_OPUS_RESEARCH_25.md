# Magnum Opus — Varredura 25 (10/12/2026)

Checkpoint sucessor do [registro principal](MEREEN_RESEARCH_CHECKPOINT.md#varredura-24--retomada-manual-v3-10122026). O arquivo principal (114876 caracteres na leitura) e o cadastro geocultural (93463 caracteres) não receberam as tentativas de escrita, que retornaram erro interno. Este documento separado preserva a continuidade sem sobrescrever os registros anteriores; não é integração em runtime.

## Cadastro espacial

[Extensões documentais](../../src/data/atlasDocumentaryExtensions.v1.json), commit 7e6b280b729b4486925943695688dbb804f318cf, releitura confirmada: 28 entradas (24+4), IDs únicos na gravação. Novos registros Notion relidos: [Planaltos de Amuth](https://app.notion.com/p/432da6a3ee2b8101b6ffc7f3d0105511) (amuth reutilizado; formação, 7.2), [Geleiras Amuthine](https://app.notion.com/p/432da6a3ee2b81338ae0e34281096f70) (formação, 10), [Fogo de Zimun](https://app.notion.com/p/432da6a3ee2b81759bcddf9acd6ae047) (localidade, 10), [Rota Perdida](https://app.notion.com/p/432da6a3ee2b81968155d94eebaf4add) (rota marítima ao sul de Ma’isha e Abudonga, tipo Atlas nulo por falta de opção apropriada; featureKind maritimeRoute). Geometrias, coordenadas e ocupação atual nulas. Nenhum ID novo para o estreito glacial sem nome de Ailaor.

## Adendos geoculturais documentais (a reconciliar no JSON agregado)

| ID | Referência Notion | Informação |
|---|---|---|
| 10 | [Zimun](https://app.notion.com/p/8acc5b79bfdc4be5ad0fc5a077a70769) | Geleiras, pequeno assentamento termal Fogo de Zimun, Rota Perdida, diáspora tardia; uso geotérmico, isolamento e construção térmica, conservação de alimentos e materiais, mineração/transformação condicional a recursos. Religião específica em aberto. |
| 7.2 | [Bag’Batè](https://app.notion.com/p/431da6a3ee2b811fad5bf633fc35c00a) | Planaltos de Amuth no leste; origem ancestral distinta de eventual partida meridional legada; tradição amuthina descendente da língua histórica do planalto e influenciada por Bagi; itinerário e data desconhecidos. |
| 1 | [Ailaor](https://app.notion.com/p/17d888b97eb54b1186fd5e1df97ffb75) | Estreito glacial com Kuzde, travessia limitada no inverno; navegação no gelo/neblina, vestuário/abrigo térmico, manejo marítimo e orientação por sinais climáticos/astronômicos; peles, fibras, objetos de osso e pedra, pescado. |
| 2.1 | [Orieth](https://app.notion.com/p/431da6a3ee2b814da804dcf05601f227) | Contato boreal sazonal, afinidade Laores/Ylavik sem equivalência; metalurgia, trabalho florestal e navegação de águas frias. |
| 2 | [Kuzde](https://app.notion.com/p/957066c0273a45e2bbc64b0cd3db9cfb) | Estreito glacial não nomeado, sem fronteira política inferida. |

Fontes: Atlas_Geocultural_Mereen.docx/.md (19/11/2026, seções 1 e 10), atlas_geocultural_linguistico_mereen_v2.json/.js (23/11/2026, Laores/Ylavik e Amuthine), Atlas, cadastro geocultural e atlasTerritories.ts. Versões relacionadas não independentes. Nanuk, Siku, Taqqiq, Atka, Rultyn, Aino e Tynen são exemplos nominais, não biografias. Não criar religião, espécie, preço, tier ou mapa por inferência.

## Multibancos

Primeira passagem: quatro novas páginas e seis atualizadas (Zimun, Bag’Batè, Armazém, Farmacopéia, Estrutura de Religiões, Inventário Bestiário). Complemento: oito escritas confirmadas sem warnings: Ailaor, Orieth, Kuzde, [Armazém](https://app.notion.com/p/d6ab1561386347caab52ec108dd20f4e), [Groc](https://app.notion.com/p/e757625442694ff882cece765ce3c2c7), [Hidra](https://app.notion.com/p/432da6a3ee2b81f39600ede8d5262fc3), [The Glacial Stream](https://app.notion.com/p/425da6a3ee2b81ed97b8c741016a160c), [Inventário Populírio](https://app.notion.com/p/425da6a3ee2b81a0bea9dca9713f5fd0). 17 páginas substantivas distintas na rodada (4 novas, 13 atualizadas; Armazém recebeu dois adendos). Groc: carapaça assimila litologia local, precedente comparativo, não prova regeneração nem produção comercial. The Glacial Stream: ideia 53 de Organizações FONTE, sem ligação polar comprovada. Scarlet Lanfei e Yuri Orgov: descrições visuais propostas, sem naturalidade confirmada. Elias homônimo da LISTA NOMES BIG é ficha vazia; sem identidade comprovada. Conceitos Cidade dos Monges/Hidra preservados como premissas autorais com hipóteses separadas.

Limites: consulta dirigida, não leitura integral dos bancos, Drive ou anexos visuais. Sem alterações de regras, banco de produção, main, merge ou automação. Próximo: Varredura 26, fontes ainda não abertas de Bestiário, Populírio, campanhas e religiões, alternância com Kuzde/Tantumá; reconciliar adendos no JSON agregado quando viável. Usar este checkpoint e o Notion Ciclo 07 para retomada.
