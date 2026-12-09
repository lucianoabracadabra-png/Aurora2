# Protocolo de varredura contínua — Mereen

Data inicial: 09/12/2026. Escopo inicial: 50 entidades do cadastro V1, mais localidades de Mereen documentalmente identificadas na varredura; não confundir Corpus e Spiritus, povos, organizações e acidentes geográficos. Fonte de identidade: ID Atlas. Preservar nomes antigos e estados históricos. Wiki não publica hipóteses; esboços e decisões pendentes ficam no arquivo editorial. Campos desconhecidos ficam vazios.

## Checkpoint
- Lote 01: 25 primeiras entidades do cadastro V1, Keipu até Kotor, documentadas em docs/atlas/mereen-wiki-batch-01.json; 25 escritas e 25 leituras de retorno confirmadas. 13 com evidência específica adicional, demais com dados da tabela e conciliação. Não é varredura exaustiva.
- Lote 02: Taipó, Semona, Vermon, Syndria, Kirin, Elasim, Parsir, Naseth, Kana, Lasos, Papatuk, Vigia Alta, Porta Baixa, Khal Doren, Marfél, Vulcão de Moth, Floresta de Pedra, Grande Rachadura, Montanha de Kanta, Confluência de Évora, Travessa, Ermida das Raízes, Évora, Comonare, Jardins de Aran. Pendente de primeira varredura.
- Rodadas subsequentes: aprofundar fontes e cruzamentos de todos os lotes em grupos de até 25, ampliar catálogo se aparecer entidade realmente distinta. Não duplicar entradas, não repetir dossiês já registrados; inserir ou atualizar seção identificada com informação nova.
- Pendências globais: leitura integral do corpus acessível de campanhas/recaps, anotações, BUILD MATERIAL, Populírio e Grupos DB, Drive e arquivos da biblioteca, conversas autorais e documentos de geografia/idiomas; procurar grafias alternativas e nomes indiretos. Registrar cada fonte pesquisada, data/revisão, escopo, resultado, conflitos e cobertura restante. Paginar bancos e resultados. Descartar duplicatas como fonte independente.
- Critério de encerramento: todos os registros do catálogo têm dossiê individual, fontes acessíveis relevantes inventariadas e examinadas (inclusive sem ocorrências), conflitos resolvidos por decisão autoral ou separados no arquivo editorial, lacunas sem evidência explicitadas, verificação de Notion e Git concluída e nenhuma fonte identificada pendente. Se houver fontes inacessíveis, reportar limitação, sem alegar exaustividade. Não inventar fatos para preencher ausência de fonte. Não criar propriedades indiscriminadas; não modificar níveis sistêmicos até calibrá-los. Não fazer merge sem autorização.

## Procedimento por rodada
1. Ler este checkpoint e o manifesto de correspondência Notion/Git. Identificar até 25 fichas ainda não cobertas ou com fontes pendentes.
2. Buscar nomes e aliases, ler documentos e fontes relacionadas; verificar datas e distinguir publicação, edição e época diegética.
3. Redigir dossiês com geografia, sociedade, história, instituições, estruturas, economia, relações, fontes e lacunas; manter notas de desenvolvimento fora do conteúdo narrativo.
4. Gravar versão correspondente no Git, atualizar páginas existentes do Notion e verificar leitura; registrar contagem e falhas. Não repetir seção já existente.
5. Atualizar checkpoint com lista de concluídos, pendentes e fontes. Só marcar término quando os critérios estiverem satisfeitos. Se automação estiver ativa, desativá-la ao terminar ou se bloqueio exigir intervenção do usuário; informar bloqueio claramente.

Links: [Atlas DB](https://app.notion.com/p/77c1445a1a014fbda9322c85bc9b0eef); [Ciclo 07](https://app.notion.com/p/431da6a3ee2b81cca456c488650ea8b2); [Índice de localidades](https://app.notion.com/p/431da6a3ee2b81f8a130f9c2fb15a0a5).


## Atualização de 09/12/2026 — lote 02 e Atlas plano

- Lote 02: Taipó a Jardins de Aran, 25/25 dossiês escritos e leitura de retorno confirmada. Arquivo docs/atlas/mereen-wiki-batch-02.json. Total 50/50 fichas iniciais com primeira varredura. Não equivale a pesquisa exaustiva.
- Automação Varredura de Mereen desativada a pedido do autor; executar próximas rodadas apenas mediante solicitação.
- Atlas DB é catálogo plano: 78 páginas ativas, 57 vínculos de subitem migrados para relação Território e conferidos, zero subitens ativos. Quatro referências legadas apontavam a páginas já na lixeira, preservadas no backup. Nenhuma página apagada. Propriedades de subitem anteriores ocultas e deixadas vazias para os registros ativos. Cadastro V1 ganhou atlasType específico, sem alterar kind de compatibilidade. 18 classificações revisadas; 50 tipos conferidos sem divergência. Views atualizadas para Território e todas as formações.
- Próxima rodada: inventariar e cadastrar entidades novas explicitamente documentadas (O Pôr do Sol, Burgo da Ferradura, Cidade da Rachadura, Pântano de Semona, Montanha Vermelha, Baía de Lasos, bacia entre Portel e Lasos, referência à tribo Coaline e pedra da cobra), confrontar homônimos e duplicatas. Investigar fontes ainda não examinadas e aprofundar as 50 fichas. Não presumir equivalências cartográficas, nem criar coordenadas inventadas.
- Sem merge, mudanças na geometria ou valores econômicos. Registro de paridade atualizado em docs/atlas/notion-mereen-sync-manifest.json. O backup docs/atlas/notion-flat-migration-backup.json preserva a organização antiga.


## Varredura 03 — expansão documental

- 16 novas entradas com fontes e sem coordenadas; 66 lugares, 74 IDs, 94 páginas ativas. 11 fichas preexistentes aprofundadas, incluindo localização relativa de Khal Doren. Paridade conferida em 16 novas fichas e presença dos 11 complementos. Nenhuma geometria alterada.
- [Relatório de cobertura e pendências](https://github.com/lucianoabracadabra-png/Aurora2/blob/atlas-consolidation-cycle-07/docs/atlas/MEREEN_RESEARCH_03.md), [índice de personagens/grupos](https://github.com/lucianoabracadabra-png/Aurora2/blob/atlas-consolidation-cycle-07/docs/atlas/mereen-populirio-reference-index.json).
- Próxima varredura: ler conteúdo interno dos grupos e personagens, recaps/arquivos antigos remanescentes, anexos BUILD MATERIAL, arquivos de biblioteca e fontes novas. Conciliar Cidade da Rachadura/Khal Doren, Montanha Vermelha/Kanta, castelo de Raddin e castelo Mariann. Registrar nomes e relações hidrográficas verificáveis. A geometria fica bloqueada até a conclusão documental.


## Varredura 04 — Populírio, Bestiário e outros planos

- 25 novas fichas verificadas: 15 de Mereen e 10 de outros territórios/planos/referência histórica. 119 páginas Atlas DB, 99 IDs (89 Mereen + 10 externos), 20 legadas. 81 lugares de Mereen, 7 regiões e continente. 275 verificações de propriedades, zero divergências; 12 complementos com presença verificada. 43 âncoras inalteradas.
- [Relatório de fontes e cobertura](https://github.com/lucianoabracadabra-png/Aurora2/blob/atlas-consolidation-cycle-07/docs/atlas/MEREEN_RESEARCH_04.md), [lote de 25](https://github.com/lucianoabracadabra-png/Aurora2/blob/atlas-consolidation-cycle-07/docs/atlas/atlas-documentary-batch-04.json), [extensões documentais](https://github.com/lucianoabracadabra-png/Aurora2/blob/atlas-consolidation-cycle-07/src/data/atlasDocumentaryExtensions.v1.json).
- Leitura dos 21 grupos selecionados, fichas individuais e arquivos de origem, 142 propriedades de criaturas, biografia de Elias e documentos de campanha; não significa leitura de todos os corpos. Continuar por lotes de 25 fontes ainda não examinadas e registrar cobertura negativa. Priorizar grupos, personagens e Bestiário restantes, anexos, material indireto e 20 páginas legadas. Resolver identidade de Khal Doren/Cidade da Rachadura, Montanha Vermelha/Kanta, Raddin e castelos, ilha/vila Papatuk, referências de outros planos. Não liberar geometria.
