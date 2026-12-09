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


# Magnum Opus — Varredura 05 (rodada manual)

09/12/2026. Rodada de conciliação global do Atlas geocultural. A execução automática anterior recuperou o checkpoint, mas não confirmou novas edições. Esta rodada reutilizou dez páginas antigas, criou treze novas fichas e preservou três regiões já vinculadas.

## Entregas

- 132 páginas ativas, 122 IDs Atlas únicos, 10 legadas sem ID. Mereen: 89 IDs, inalterados nesta rodada. As 26 identidades geoculturais externas a Mereen estão mapeadas no cadastro de extensão [Atlas geocultural](https://github.com/lucianoabracadabra-png/Aurora2/blob/atlas-consolidation-cycle-07/src/data/atlasGeoculturalRegister.v1.json). As cinco zonas geoculturais de Mereen não foram confundidas com as sete regiões operacionais.
- 10 páginas conciliadas: [Ailaor](https://app.notion.com/p/17d888b97eb54b1186fd5e1df97ffb75); [Kuzde](https://app.notion.com/p/957066c0273a45e2bbc64b0cd3db9cfb); [Ari-Ka-Uè](https://app.notion.com/p/669ce5efdff1439fa3aa29cfc6dac6b5); [Ra'Kama](https://app.notion.com/p/c57c75acb34c4971b235ef9b5729c5c1); [Mei-Huon](https://app.notion.com/p/9f9c4af81d534d768e6bd6dc310d3353); [Tantumá](https://app.notion.com/p/c5ff70f6499c4e278b91315e68f41e52); [Ma'isha](https://app.notion.com/p/558968f90ade4084be55a7384ec41c1c); [Tobokata](https://app.notion.com/p/b42e25a2e7b641258aef7946f56626b2); [Abudonga](https://app.notion.com/p/c818ddb933504b3e83ec2bba496007cf); [Zimun](https://app.notion.com/p/8acc5b79bfdc4be5ad0fc5a077a70769).
- 13 novas: [Orieth](https://app.notion.com/p/431da6a3ee2b814da804dcf05601f227); [Iseon](https://app.notion.com/p/431da6a3ee2b815abdabe6d3586dded3); [Choson](https://app.notion.com/p/431da6a3ee2b8125823af0624229fb61); [Ra'Kama e Mei-Huon](https://app.notion.com/p/431da6a3ee2b8123bfcdf3b543439c7b); [Mayantun](https://app.notion.com/p/431da6a3ee2b816c9135f6028f04facf); [Anaské](https://app.notion.com/p/431da6a3ee2b816f8b69de544bbce602); [Aztanak](https://app.notion.com/p/431da6a3ee2b81b682a7d0009261c418); [Tupaguá](https://app.notion.com/p/431da6a3ee2b814886c2d14e3815dd66); [Nairóbi](https://app.notion.com/p/431da6a3ee2b81a48cfef353b08b045d); [Iluilu](https://app.notion.com/p/431da6a3ee2b81349b0efb1d561664cb); [Tobata](https://app.notion.com/p/431da6a3ee2b8133853bd0e6f470d917); [Dongi Continental](https://app.notion.com/p/431da6a3ee2b81a68b2cd31f6e3586cf); [Terras Setentrionais](https://app.notion.com/p/431da6a3ee2b817a8f4be4cdc62ee7d3).
- 3 já existentes, não duplicadas: Ofoá, Igbô, Bag’Batè.
- 231 comparações de propriedades antes da limpeza de vínculos legados: uma exceção, Ailaor com duas referências a páginas já excluídas. Arquivadas as quatro referências de Ailaor e Mereen a páginas previamente excluídas; tentativa de limpar propriedades, conferência final: 0 páginas com vínculos legados remanescentes. Não houve exclusão de páginas.

## Conciliação intelectual

- Kuzde: antigo texto bipartido entre Orieth e Iseon, fonte atual inclui Choson. Não é império único.
- Ari-Ka-Uè: preservar identidade insular e povo Iakaré; distinguir língua contemporânea da língua originária extinta. Não fundir com cidade perdida Iakaré.
- Ra’Kama e Mei-Huon: duas regiões do mesmo conjunto geocultural, preservando autonomia e identidades existentes; não Estado único.
- Tantumá: quatro ilhas independentes, relações elementais ligadas a paisagem e ofícios, não etnia ou crença obrigatória.
- Ma’isha: antiga descrição de arquipélago e capital confrontada com registro atual de continente e circuitos de cooperação; Iluilu é ilha/região multilíngue e não capital soberana automaticamente.
- Tobokata: distinguir macrorregião geográfica, família linguística Botokata, portos livres e entrepostos comerciais.
- Abudonga: Dongi Continental e Terras Setentrionais; Dongi-Aba não é capital universal.
- Zimun: diáspora de Amuth e tradição própria, distinta de Bagi arcaico.
- Ailaor: identidade insular histórica e faixa ártica documentada; não redesenhar contornos.

## Fontes e limites

Dez verbetes legados (2024), conteúdo textual recuperado; src/data/atlasMereenData.ts (blob de79a25f3ca4e8b2071367954582666cf36dac49) e cadastro atlasTerritories.ts como fontes geoculturais atuais. O conteúdo atual foi inserido antes do original, não substituído. Os 13 novos verbetes têm geografia, sociedade, cotidiano, saberes, línguas, contatos e ressalvas. A referência às inspirações reais foi mantida como material editorial. Não foram criadas novas propriedades, geometrias, valores econômicos ou merges. A integração runtime do cadastro novo não foi feita. Verificação de propriedades, não equivalência byte a byte dos corpos. Restam dez páginas legadas predominantemente visuais, o conteúdo interno dos demais personagens, grupos e criaturas, anexos e conciliação de identidades.

## Diretriz vigente

A operação Magnum Opus — Consolidação Intelectual é contínua e não termina quando Mereen estiver documentada. Toda fonte pertinente ao Bruxo deve enriquecer as respectivas páginas do Notion; quando pertinente ao Aurora2, também Git. Rodadas manuais complementam as recorrentes, sem alterar agenda. Priorizar fontes ainda não examinadas, manter checkpoint e separar cânone de rascunho. Não liberar geometria antes da conclusão documental. As instruções anteriores de encerrar após Mereen ou executar apenas sob solicitação são históricas e estão superadas.
