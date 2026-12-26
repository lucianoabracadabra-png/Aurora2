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


# Magnum Opus — Varredura 06 (manual)

09/12/2026. Investigação da Lista de Personagens e de 17 fichas individuais (8 Papatuk e 9 de Syndria/Lasos); comparação com dossiês anteriores e cadastro V1. A lista original possui colunas Nome, Organização, Título, Local, Cidade e Observação. Não converter referências estéticas de personagens em biografias ou geografia literal.

## Entregas verificadas

- 18 estruturas históricas cadastradas no Notion e Git; 99 lugares e estruturas de Mereen, 107 IDs incluindo continente e sete regiões; total Atlas DB: 150 páginas, 140 IDs únicos, 10 legadas.
- 7 verbetes urbanos receberam índices com links diretos para as respectivas estruturas; 9 personagens receberam vínculos profissionais para as novas fichas (Yu Kanda, Felipe Fernandes, Alana Astley, Darlenne, Joaquim Nabuco, Manoel Macedo, Francisco Cortez, Jon Fournier e James Furnum). Respostas de atualização confirmadas, corpos não relidos nesta rodada.
- 180 comparações de propriedades das 18 novas entradas, zero divergências, zero coordenadas novas. Fonte primária: [Lista de Personagens](https://app.notion.com/p/243da6a3ee2b80679292d5f2550f0f35). Registro detalhado e vínculos: [Lote 06](https://github.com/lucianoabracadabra-png/Aurora2/blob/atlas-consolidation-cycle-07/docs/atlas/atlas-documentary-batch-06.json).

### mereen-syndria

- [Dojo Kaze no Kami](https://app.notion.com/p/431da6a3ee2b8154a3b3c0aaeab3a275) — Dojo de treino marcial. Yu Kanda, Lâmina relâmpago, é associado ao grupo e ao dojo; especialidade registrada em espadadas rápidas. Não confundir a organização com a estrutura física. Registro histórico; funcionamento atual, propriedade legal, endereço, qualidade e instalações não confirmados.
- [Artesanatos Beregue Edetes](https://app.notion.com/p/431da6a3ee2b81cbaa73d176f9b02362) — Estabelecimento de artesanato, ligado ao pintor Felipe Fernandes. Registro histórico; funcionamento atual, propriedade legal, endereço, qualidade e instalações não confirmados.
- [Bugigangas Tic Tac](https://app.notion.com/p/431da6a3ee2b81399552d7310e6cf679) — Estabelecimento de bugigangas, vinculado a Mashid Van Dyke, descrito na lista como mecanóide humano. Não confundir a loja de Syndria com a instituição de bricabraques de Mashid em Onteori. Registro histórico; funcionamento atual, propriedade legal, endereço, qualidade e instalações não confirmados.
- [Esotéricos Del Rey](https://app.notion.com/p/431da6a3ee2b81e58a05dde9f33a706b) — Estabelecimento esotérico. Alana Astley está vinculada à loja, sem função especificada; Darlenne, Amiga dos espíritos, consta no mesmo local e é amiga de Yaranaika. Não inferir sociedade comercial ou propriedade. Registro histórico; funcionamento atual, propriedade legal, endereço, qualidade e instalações não confirmados.
- [Forja Armadura Pesada](https://app.notion.com/p/431da6a3ee2b81a789d1e1d2b82fa41a) — Forja associada ao ferreiro Abel. O nome não determina a oferta exclusiva de armaduras nem qualidade de fabricação. Registro histórico; funcionamento atual, propriedade legal, endereço, qualidade e instalações não confirmados.
- [Forja Espeto de Pau](https://app.notion.com/p/431da6a3ee2b81228041f71ef2b69a4f) — Forja associada ao ferreiro Joaquim Nabuco. Registro histórico; funcionamento atual, propriedade legal, endereço, qualidade e instalações não confirmados.
- [Joalheria Olho de Vidro](https://app.notion.com/p/431da6a3ee2b8100bcd8d72e367bc201) — Joalheria associada ao mercador Manoel Macedo; não necessariamente proprietário. Registro histórico; funcionamento atual, propriedade legal, endereço, qualidade e instalações não confirmados.
- [Taverna Pé Chato](https://app.notion.com/p/431da6a3ee2b8112b021fd0f94dbbeef) — Taverna associada a Francisco Cortez, registrado como taverneiro, pintor e músico. Registro histórico; funcionamento atual, propriedade legal, endereço, qualidade e instalações não confirmados.
- [Basílica de Syndria](https://app.notion.com/p/431da6a3ee2b81178d47e3936a21d8e6) — Estrutura citada como local de Jon Fournier, Meister do Grande Círculo especializado em antropologia. A lista também possui outros sacerdotes vinculados a uma basílica sem cidade especificada; não presumir que pertençam a esta. Registro histórico; funcionamento atual, propriedade legal, endereço, qualidade e instalações não confirmados.

### mereen-lasos

- [Catedral de Lasos](https://app.notion.com/p/431da6a3ee2b813ebeb7f81a9f3cdf44) — Estrutura religiosa associada aos sacerdotes Serafim, Alfredo e Manoel, da Divina Santidade. Não confundir com Catedral Universal de Delphi, nem identificar Alfredo com o comandante de Onteori. Registro histórico; funcionamento atual, propriedade legal, endereço, qualidade e instalações não confirmados.
- [Taverna Calção Furado](https://app.notion.com/p/431da6a3ee2b815baeb7ffc3c7a9b35a) — Taverna associada ao taverneiro James Furnum. Registro histórico; funcionamento atual, propriedade legal, endereço, qualidade e instalações não confirmados.

### kana

- [Esotéricos Mãe da Pinha](https://app.notion.com/p/431da6a3ee2b81c3a781cfee5f4fdca9) — Estabelecimento esotérico associado ao mercador Bené Figueira, em Kanta (atual Kana). Registro histórico; funcionamento atual, propriedade legal, endereço, qualidade e instalações não confirmados.
- [Forja Manopla Endurecida](https://app.notion.com/p/431da6a3ee2b81d0bf1dcfe0d0ab0cf3) — Forja associada a Higor Fiorde, ferreiro, em Kanta (atual Kana). Registro histórico; funcionamento atual, propriedade legal, endereço, qualidade e instalações não confirmados.
- [Taverna Ensopado do Bob](https://app.notion.com/p/431da6a3ee2b81c7b91be84e992765f7) — Taverna associada a Bob e Linda Belcher e aos nomes Tina, Gene e Luise na mesma linha familiar, em Kanta (atual Kana). A referência visual externa não constitui biografia diegética. Registro histórico; funcionamento atual, propriedade legal, endereço, qualidade e instalações não confirmados.

### mereen-parsir

- [Taverna Papo Furado](https://app.notion.com/p/431da6a3ee2b8165840ecd59ba950cb6) — Taverna associada a Egbard Senno. Registro histórico; funcionamento atual, propriedade legal, endereço, qualidade e instalações não confirmados.

### mereen-porti

- [Taverna Mesa Redonda](https://app.notion.com/p/431da6a3ee2b818096acf5818352ba3d) — Taverna associada a Fabian Maradur, em Porti (atual Portel); Joaquina consta na observação, sem papel especificado. Registro histórico; funcionamento atual, propriedade legal, endereço, qualidade e instalações não confirmados.

### mereen-semona

- [Taverna Botina Furada](https://app.notion.com/p/431da6a3ee2b81169dd5c4b700eb4bbd) — Taverna associada a Rafael Nensa. Semona está abandonada no cadastro atual, portanto não se presume funcionamento do estabelecimento. Registro histórico; funcionamento atual, propriedade legal, endereço, qualidade e instalações não confirmados.

### mereen-vermon

- [Taverna Peixe Escamoso](https://app.notion.com/p/431da6a3ee2b81328a97ccb0bdaadd62) — Taverna associada a Siri Gueijo. Registro histórico; funcionamento atual, propriedade legal, endereço, qualidade e instalações não confirmados.

## Cobertura negativa e próximos focos

Oito corpos Papatuk foram conferidos: Yandará Saraíba, Yara Raoni, El'Ok, Teçá Pitangui, Kauane Jaguaribe, Anahí Pará, Inaiê Suaçuna, Iberê Cairu. São referências à Lista de Personagens, sem novas biografias. El'Ok tem título Amarrador e observação bárbaro espiritual de correntes na fonte, já preservados. Não preencher lacunas com invenção nem presumir parentesco de sobrenome. As nove fichas de Syndria/Lasos lidas nesta rodada foram enriquecidas com links; detalhes visuais explicitamente propostos não são evidência de arquitetura. A taverna Caldeirão Furado consta em Cidade de Verona, identidade com Kana não estabelecida pela linha; não cadastrar separadamente sem conciliação. A basílica sem cidade dos demais sacerdotes não foi fundida com a de Syndria. Mão de Midas é organização, não edifício confirmado. Continuar nos corpos dos personagens, grupos e criaturas restantes, anexos e localidades legadas. As referências a 18 estruturas já estavam parcialmente nos dossiês urbanos; a novidade é sua individualização e integração relacional, não descoberta de 18 nomes inéditos. Nenhum preço, estoque, nível, situação atual ou geometria atribuído. Sem alteração de agenda, main ou runtime. A consolidação intelectual permanece contínua, mesmo após o Atlas.


# Magnum Opus — Varredura 07 (manual)

09/12/2026. Lote de 25 corpos do Populírio, confrontado com a Lista de Personagens (19/11/2026, fonte original) e cadastros atuais. Releitura de controle do relatório 04, índice, manifesto, extensões documentais e ficha de Basin/Portel. A chamada inicial de 26 ferramentas excedeu o limite; repetida em quatro lotes menores, 25 leituras individuais confirmadas.

## Entregas verificadas

- Portel: complemento sobre Tuomi Dupin (pesca, geografia marítima, treinamento de albatrozes, anotação antiga 800 km/dia versus 400 km/dia para outros; comparação não homologada como regra) e Janesse Seban (musicista de percussão). Não inferir rota, transporte postal, escola, atividade ou governo atuais. Cadastro V1 atualizado no commit d2d3ed7bdf4db73c575ea87411e952e88bcf487c; leitura de retorno confirmou conteúdo, 99 lugares e 43 âncoras. [Portel](https://app.notion.com/p/431da6a3ee2b8190a48fca8893d5277b), [Tuomi](https://app.notion.com/p/425da6a3ee2b81b1840ae0d99823bba0) e [Janesse](https://app.notion.com/p/425da6a3ee2b8132a26afd8fd9fa11da) atualizados, três leituras de retorno confirmadas.
- Nenhuma nova identidade geográfica; nenhuma propriedade, geometria, valor econômico ou mecânico alterado. Não houve recenseamento total da DB nesta rodada; paridade verificada somente para o complemento de Portel.

## Cobertura de corpos — 25 fichas

- [Aruana Itagiba](https://app.notion.com/p/425da6a3ee2b818a9393e1a28bcf1486) — remissão à Lista, propriedade cidade Papatuk; sem biografia adicional.
- [Porã Itaú](https://app.notion.com/p/425da6a3ee2b818c8e0fc4dc65638770) — remissão à Lista, propriedade cidade Papatuk; sem biografia adicional.
- [Cauê Jatobá](https://app.notion.com/p/425da6a3ee2b818cbef0f4e8ab9ed37e) — remissão à Lista, propriedade cidade Papatuk; sem biografia adicional.
- [Jaciara Porã](https://app.notion.com/p/425da6a3ee2b819ba0d6d154dcd646ca) — remissão à Lista, propriedade cidade Papatuk; sem biografia adicional.
- [Janaina Anchieta](https://app.notion.com/p/425da6a3ee2b81a6a2a2ed1bfb9c8422) — remissão à Lista, propriedade cidade Papatuk; sem biografia adicional.
- [Peri Araripe](https://app.notion.com/p/425da6a3ee2b81a9bb14f5d3f89b2cfb) — remissão à Lista, propriedade cidade Papatuk; sem biografia adicional.
- [Caiuá Tabajara](https://app.notion.com/p/425da6a3ee2b81ac8432f665a9207106) — remissão à Lista, propriedade cidade Papatuk; sem biografia adicional.
- [Iraê Tibiriçá](https://app.notion.com/p/425da6a3ee2b81ca8b62c10043799f0f) — remissão à Lista, propriedade cidade Papatuk; sem biografia adicional.
- [Mayara Cairu](https://app.notion.com/p/425da6a3ee2b81ceb41ae7fea872f038) — remissão à Lista, propriedade cidade Papatuk; sem biografia adicional.
- [Kauã Murici](https://app.notion.com/p/425da6a3ee2b81dbaa24f381c3a3db1d) — remissão à Lista, propriedade cidade Papatuk; sem biografia adicional.
- [Raíra Macunaíma](https://app.notion.com/p/425da6a3ee2b81e38072c7ccbfa4f6a2) — remissão à Lista, propriedade cidade Papatuk; sem biografia adicional.
- [Kaique Capiperibe](https://app.notion.com/p/425da6a3ee2b81f69805f98c92b8fd07) — remissão à Lista, propriedade cidade Papatuk; sem biografia adicional.
- [Yacamim Iramaia](https://app.notion.com/p/425da6a3ee2b81fc98a0c89dc24dd1d5) — remissão à Lista, propriedade cidade Papatuk; sem biografia adicional.
- [Clauss Bertrand](https://app.notion.com/p/425da6a3ee2b810b8cf1d7a1a83f1901) — remissão à Lista e descrição visual explicitamente proposta; não canonizar cenários.
- [Nagius Walsh](https://app.notion.com/p/425da6a3ee2b81118ce0cc3100ad19f8) — remissão à Lista e descrição visual explicitamente proposta; não canonizar cenários.
- [Scarlett Tuzumir](https://app.notion.com/p/425da6a3ee2b8119897fd2ebf6886ede) — remissão à Lista e descrição visual explicitamente proposta; não canonizar cenários.
- [Mariane Barbossa](https://app.notion.com/p/425da6a3ee2b811bad06c62edd9c43df) — remissão à Lista e descrição visual explicitamente proposta; não canonizar cenários.
- [Felicia Martinez](https://app.notion.com/p/425da6a3ee2b812c9230f7256baf49ce) — remissão à Lista, propriedades documentais; sem biografia adicional.
- [Janesse Seban](https://app.notion.com/p/425da6a3ee2b8132a26afd8fd9fa11da) — remissão à Lista, propriedades documentais; sem biografia adicional.
- [Matias Martin](https://app.notion.com/p/425da6a3ee2b813e9aa0d0b309a37694) — remissão à Lista, propriedades documentais; sem biografia adicional.
- [Felipe Spinoza](https://app.notion.com/p/425da6a3ee2b8165971af58c9255067e) — remissão à Lista, propriedades documentais; sem biografia adicional.
- [Rosetti Martinelli](https://app.notion.com/p/425da6a3ee2b8182af49c1c6bc164b65) — remissão à Lista, propriedades documentais; sem biografia adicional.
- [Tomas Steiner](https://app.notion.com/p/425da6a3ee2b8196ba31e72979bb6ef1) — remissão à Lista, propriedades documentais; sem biografia adicional.
- [Robert Morse](https://app.notion.com/p/425da6a3ee2b81a0ab0cf18161929573) — remissão à Lista, propriedades documentais; sem biografia adicional.
- [Tuomi Dupin](https://app.notion.com/p/425da6a3ee2b81b1840ae0d99823bba0) — remissão à Lista, propriedades documentais; sem biografia adicional.

Fonte primária: [Lista de Personagens](https://app.notion.com/p/243da6a3ee2b80679292d5f2550f0f35). A ficha Basin já contém Felicia Martinez; dossiê de Portel já continha os vínculos básicos de Tuomi e Janesse. Clauss, Nagius, Scarlett e Mariane têm propostas visuais; não deduzir fortificação, salas de estudo, corredor ou salão de comando. Scarlett não fundida com Scarlet Lanfei. Títulos dos Seguidores do Rei não equivalem a soberania atual. Próxima rodada: fichas restantes, especialmente Ceban Moser, Costa Serra, Marcus Mayer, Leto Lumpert, Mariani Ricci e personagens de Kanta não listados em rodadas anteriores; investigar corpos do Bestiário e Grupos DB, fontes autorais, Drive e anexos; completar vínculos dos demais personagens sem repetir cobertura negativa. Não foram vasculhados novos anexos, Drive ou biblioteca nesta rodada. Manter consolidação contínua.


# Magnum Opus — Varredura 08 (manual)

09/12/2026. Lote principal de 25 fichas internas, em três grupos (8/8/9), e conferência complementar de Carmin Lheops em lote separado. Revisitadas Lista de Personagens, cadastro V1, manifesto e verbetes Escola de Verona/Kana. Sem alteração concorrente detectada nos hashes do checkpoint e cadastro antes da escrita.

## Entregas verificadas

- [Escola de Verona](https://app.notion.com/p/431da6a3ee2b81218f69c9411e3adcb7): quadro de 23 docentes e 20 rótulos distintos de ambientes/setores da Lista de Personagens, 22 links para fichas existentes; Ducia consta na Lista, ficha individual ainda não lida. Não inferir número físico de cômodos, funcionamento atual, Sala 03, parentesco, Core ou perícia. A escola já existia no Atlas; nenhum novo ID. Cadastro V1 atualizado em 9d5d6f88724b5acd10ab7b1a879a6ed2fbd85d9b; releitura confirmou 99 lugares e 43 âncoras.
- [Kana](https://app.notion.com/p/431da6a3ee2b8169b632ebf1df6add91), [Antony Daeneru](https://app.notion.com/p/425da6a3ee2b81c49261c6a2daa01f08) e [Marcus Barnabus](https://app.notion.com/p/425da6a3ee2b81edbd8bf275d48d2a00) receberam links institucionais e limites de evidência. Quatro páginas substantivas e cadastro relidos. Não individualizar salas como entidades geográficas sem evidência de autonomia; ficha de estrutura poderá aproveitar o inventário histórico, não homologar valores.

## Cobertura — 25 fichas + uma complementar

- [Ceban Moser](https://app.notion.com/p/425da6a3ee2b81c5bc1fdfac6b630d1e) — remissão à Lista; sem biografia adicional.
- [Costa Serra](https://app.notion.com/p/425da6a3ee2b81c68acbf6983c6b6cd5) — remissão à Lista; sem biografia adicional.
- [Marcus Mayer](https://app.notion.com/p/425da6a3ee2b81d2a358e44562558208) — remissão à Lista; sem biografia adicional.
- [Leto Lumpert](https://app.notion.com/p/425da6a3ee2b81e496f0d450ae6b4dc2) — remissão à Lista; sem biografia adicional.
- [Mariani Ricci](https://app.notion.com/p/425da6a3ee2b81eeb83fe308301e9e71) — remissão à Lista; sem biografia adicional.
- [Bruno Barbieri](https://app.notion.com/p/425da6a3ee2b81f79a2beef0de7f066f) — remissão à Lista; sem biografia adicional.
- [Gregori Platypus](https://app.notion.com/p/425da6a3ee2b811aa838e97b7ffae267) — remissão e descrição visual proposta; disciplina/local confrontados com fonte primária.
- [Vincent St. Clair](https://app.notion.com/p/425da6a3ee2b8127bf17e103b54b6b5a) — remissão e descrição visual proposta; disciplina/local confrontados com fonte primária.
- [Adelaide Tudor](https://app.notion.com/p/425da6a3ee2b813087d6f6c323e5a84b) — remissão e descrição visual proposta; disciplina/local confrontados com fonte primária.
- [Valentin Zorita](https://app.notion.com/p/425da6a3ee2b81369109d9a84549687f) — remissão e descrição visual proposta; disciplina/local confrontados com fonte primária.
- [Finn St. Clair](https://app.notion.com/p/425da6a3ee2b813a96b8c53ce8b4d4e3) — remissão e descrição visual proposta; disciplina/local confrontados com fonte primária.
- [Antonio Alcabú](https://app.notion.com/p/425da6a3ee2b8153b768c341027d3174) — remissão e descrição visual proposta; disciplina/local confrontados com fonte primária.
- [Teobaldo Castiglioni](https://app.notion.com/p/425da6a3ee2b81769cc5d18263d46da7) — remissão e descrição visual proposta; disciplina/local confrontados com fonte primária.
- [Hisdon Batur](https://app.notion.com/p/425da6a3ee2b817e867ce5b678983544) — remissão e descrição visual proposta; disciplina/local confrontados com fonte primária.
- [Doris Abasto](https://app.notion.com/p/425da6a3ee2b817f8263c5e353f30fc3) — remissão e descrição visual proposta; disciplina/local confrontados com fonte primária.
- [Rafar Martinno](https://app.notion.com/p/425da6a3ee2b8186a14be0e726029cb0) — remissão e descrição visual proposta; disciplina/local confrontados com fonte primária.
- [Ata-Kaan](https://app.notion.com/p/425da6a3ee2b818e97bef41cd0dbdcba) — remissão e descrição visual proposta; disciplina/local confrontados com fonte primária.
- [Latif Seline](https://app.notion.com/p/425da6a3ee2b81ae9bf9eb49eb7aaddf) — remissão e descrição visual proposta; disciplina/local confrontados com fonte primária.
- [Ariadne Ferlita](https://app.notion.com/p/425da6a3ee2b81b083d8e406bc98c7b1) — remissão e descrição visual proposta; disciplina/local confrontados com fonte primária.
- [Antony Daeneru](https://app.notion.com/p/425da6a3ee2b81c49261c6a2daa01f08) — remissão e descrição visual proposta; disciplina/local confrontados com fonte primária.
- [Nassar Ferrant](https://app.notion.com/p/425da6a3ee2b81c69cbbf95952f3385e) — remissão e descrição visual proposta; disciplina/local confrontados com fonte primária.
- [Levi Calder](https://app.notion.com/p/425da6a3ee2b81e1947ce81c25e392b6) — remissão e descrição visual proposta; disciplina/local confrontados com fonte primária.
- [Marcus Barnabus](https://app.notion.com/p/425da6a3ee2b81edbd8bf275d48d2a00) — remissão e descrição visual proposta; disciplina/local confrontados com fonte primária.
- [Raimundo Masung](https://app.notion.com/p/425da6a3ee2b818fbb0ef8ddff2b500e) — remissão e transcrição da Lista; sem biografia adicional.
- [Zenodoros Salem](https://app.notion.com/p/425da6a3ee2b81a99a22f52c642278f9) — remissão e transcrição da Lista; sem biografia adicional.
- [Carmin Lheops](https://app.notion.com/p/425da6a3ee2b81adb1ede69c156cadb5) — remissão e transcrição da Lista; sem biografia adicional.

## Outras evidências e limites

Grande Círculo: Ceban Moser (Parsir, exatas), Costa Serra (Naseth, céu e ocultismo), Marcus Mayer (Semona, biológicas), Leto Lumpert (Lasos, Gran Meister, água e biologia marítima), Mariani Ricci (Vermon, ocultismo e clima). Bruno Barbieri: conde dos Seguidores do Rei em Kanta; referência de equipamento/aparência não estabelece governo. Não criar instalações para esses vínculos nem promover títulos a cargos atuais. Ata-Kaan não tem origem em Tantumá comprovada; Finn e Vincent St. Clair não têm parentesco demonstrado. Os corpos de 17 docentes contêm descrições visuais explicitamente propostas, não novas evidências. Fonte primária: [Lista de Personagens](https://app.notion.com/p/243da6a3ee2b80679292d5f2550f0f35). Próximo lote: Bestiário e grupos ainda não examinados, incluindo relação de disciplinas com fontes canônicas de magia/biologia, sem inferir espécies mantidas em Verona; Ducia e demais fichas não cobertas; Drive, anexos e biblioteca. Não houve nova varredura desses repositórios ou dos corpos do Bestiário nesta rodada. Nenhuma geometria, regra, banco de produção, main ou agenda alterada. Operação contínua.


# Magnum Opus — Varredura 09 (manual)

09/12/2026. Bestiário DB: consulta da view 3aed9d05-6b28-4486-956a-a5af60b4bc1c, 100 + 42 registros ativos, paginação encerrada. Lote de 25 fichas individuais (8/8/9), corpo textual e propriedades examinados; imagens identificadas como blocos, conteúdo visual não inspecionado. Revisitados Gênesi, Criaturas, Bestiário, Inventário e decisões de limpeza, ficha Portel, manifesto e cadastros. Não se trata de varredura integral dos 142 corpos.

## Entregas verificadas

- [Portel](https://app.notion.com/p/431da6a3ee2b8190a48fca8893d5277b) e [Tha’Gee](https://app.notion.com/p/99ff770e06854ef289d75b216c62162c): vínculo recíproco com fonte [Gênesi](https://app.notion.com/p/243da6a3ee2b807984bdf1c9951a7703) (Terra — Tha'gee — Caverna em porti). Referência histórica, sem identidade cartográfica individual da caverna, posição ou residência atual comprovada. Cadastro V1 atualizado no commit 5ee3c5ef421462b9df087e84a7594fbb1c6c7488, relido: 99 lugares e 43 âncoras mantidos.
- [Areia viva](https://app.notion.com/p/1ad2631f260f4896bd83b5022da639c2): ressalva de cronologia (Tormenta vs séculos de aquisição de técnicas); não corrigir era sem fonte. [Bestiário | Inventário e decisões de limpeza](https://app.notion.com/p/425da6a3ee2b818380f5c6b4fc937c74): conciliação de habitats e identidades, sem fundir espécies. Quatro páginas substantivas relidas.

## Cobertura de corpos — 25 fichas

- [Multun](https://app.notion.com/p/4fd5d4f79cd740cbaeb28d8e5d1a57fe) — ilha não identificada, Koukei.
- [Jachawari](https://app.notion.com/p/2fe22a12f032421c912bb30902b86479) — relato de gigantes tornados montanhas, fragmento inconclusivo.
- [Areia viva](https://app.notion.com/p/1ad2631f260f4896bd83b5022da639c2) — descrição extensa, deserto não localizado, tensão cronológica.
- [Ovelhas da Névoa](https://app.notion.com/p/349dedd97fb74d50a378763f9b10fffe) — somente imagens no corpo, Spiritus, 2º templo.
- [Itamiçu](https://app.notion.com/p/f0801d7083894fc2abc95a2829516044) — somente imagem, Corpus.
- [Alduham](https://app.notion.com/p/25743c1bd4e04a9ea10dc37ef5268057) — somente imagem, Corpus.
- [Gaibaten](https://app.notion.com/p/c9e4ac180e3442809d03c4c161a35b3e) — somente imagem, Corpus.
- [Ahamasu](https://app.notion.com/p/e0030ae3c6b34d84a62f4e2480c7ef67) — somente imagem, Corpus.
- [Kundaine](https://app.notion.com/p/f03cc368d83342b1ac950d4c46f058ba) — imagens no corpo, propriedades de bioma genérico.
- [Verme de cemitério](https://app.notion.com/p/78eb87ff06134b688f463c12833c060b) — somente imagem, Corpus.
- [Sapo flamejante](https://app.notion.com/p/57c1f8e23c1242cd87c534ba08044a3d) — somente imagem, Corpus.
- [Puma do spiritus](https://app.notion.com/p/b1f63297e0ff4c8f9908b16668fdd0aa) — imagem, biomas florestais e plano Spiritus nas propriedades.
- [Raishajara](https://app.notion.com/p/a5221b414e5d4983bf7f01b22d95645e) — somente imagem, Spiritus.
- [Miftar](https://app.notion.com/p/9e759ddb27a740b29e809a241c220c79) — somente imagem, Spiritus/Mundi.
- [Aranha-diamante](https://app.notion.com/p/425da6a3ee2b81b296f3f51a2725068a) — remissão ao S.A.M., identidade aberta.
- [Cavalo-naval](https://app.notion.com/p/425da6a3ee2b81c195dcc11f0f3314f7) — espécie rara marinha, sem local.
- [Tha’Gee](https://app.notion.com/p/99ff770e06854ef289d75b216c62162c) — sem corpo textual retornado, título e domínios nas propriedades; Gênesi confirma Porti.
- [Aranha-de-cristal](https://app.notion.com/p/c7133c3b8b6948eb84d273fd35e0fd3d) — combinação mineral e animal, identidade aberta.
- [Nebulovis](https://app.notion.com/p/76f16673e6b04658b793d1c3c3bfc223) — 100 ovelhas de nuvem, possível correspondência com ovelhares.
- [Brumar](https://app.notion.com/p/714eb4d56d2c47008d16d6c64743944a) — leão de ar, sem geografia.
- [Crisalhes](https://app.notion.com/p/c0947cffcbe94b19bce442c122fa8695) — sem corpo textual retornado, descrição nas propriedades.
- [Litodonte](https://app.notion.com/p/df92d62d56e24a68995584bf7624d77f) — sem corpo textual retornado, descrição nas propriedades.
- [Besouro do vazio](https://app.notion.com/p/ca3482f6079e4730b4c86a592256a867) — fontes sobre energia/elementos, quitinas no Recap.
- [Besouro tudo](https://app.notion.com/p/5108899a735048bd80a75a3b1611b2df) — forma daquilo que come ou rola, divergência preservada.
- [Lacraia dos tomos](https://app.notion.com/p/53416256e2fd4534b3d142dd7260b88c) — descrição conceitual e possível nome Centopéia alfabeto; sem local.

## Limites e continuidade

Habitat genérico não equivale a distribuição territorial; plano não define localização. Mitos de formação não definem acidentes geográficos específicos. Nenhuma espécie presumida em Verona; quitinas no Recap não homologam receita ou efeito. Caelovis já examinada na 04, não relida nesta rodada. Nenhuma nova entidade, coordenada, regra, propriedade, main ou banco de produção alterados. Não houve nova leitura de Drive, biblioteca ou anexos; próximos lotes: demais corpos do Bestiário (especialmente entidades cosmológicas, guardiões e avatares), fontes de cronologia, grupos, anexos e Drive. Não repetir as 25 fichas sem evidência nova; investigar a identidade da caverna de Portel e dos lugares indeterminados antes de criar novos marcadores. Operação contínua.


# Magnum Opus — Varredura 10 (manual)

09/12/2026. Lote de 24 fichas do Bestiário (8/8/2/6), além de lote complementar de fontes cosmológicas e organizacionais, com releitura das decisões autorais de 01/12/2026 recuperadas em conversa. Verificação de checkpoint e cadastros antes de escrever; nenhuma alteração concorrente detectada no checkpoint. Imagens identificadas como blocos, não inspecionadas. Não contar releituras de controle como novas fichas inéditas.

## Entregas verificadas

- [Inventário do Bestiário](https://app.notion.com/p/425da6a3ee2b818380f5c6b4fc937c74): consolidação de três dimensões independentes (capacidade cumulativa, função do Spiritus, era), tabela de dez funções antigas e ressalvas. Prevalece Cosmogene e Linha do tempo GPT de 01/12: gerar Anima > usar Anima > gerar Fluxo > usar Fluxo; humanos comuns podem aprender Fluxo; Construtores, Guias, Devas e Vivãs sustentam Spiritus, não são tiers nem todo o povoamento. Não atribuir categoria individual pelo título, era ou domínio.
- [Genki e Koukei](https://app.notion.com/p/adce7f7b625545d89e21e38ca068ebc1): versões Genki/Kouki e Zenki/Gouki, guardiões, construção de caminhos, joias e distinção entre entidades e planos. Correspondência forte, grafias e atribuição individual de portões abertas. [Kokedamas](https://app.notion.com/p/2c68252597a9460aa11be2e067481af7): transporte de energia registrado; compatível com Devas, não taxonomia confirmada.
- [O golem](https://app.notion.com/p/425da6a3ee2b811a88b2dc58870b79f1), [O cão](https://app.notion.com/p/425da6a3ee2b81b7b709faee910655d0) e [O pescador](https://app.notion.com/p/425da6a3ee2b819dad23e4e1cab1b32e): vínculos recíprocos dos arautos, sem inventar organização, comando, identidade da bruxa ou níveis.
- [Dançante de Arapiá](https://app.notion.com/p/414da6a3ee2b800fab23f2337980af56): relações existentes de Senhor das cascas, Senhora dos ares e Senhor das caças documentadas no corpo; sem sede, tamanho ou composição integral inferidos. Sete páginas substantivas atualizadas e relidas; correção gramatical adicional em Pescador também relida.

## Cobertura de corpos — 24 fichas

- [O golem](https://app.notion.com/p/425da6a3ee2b811a88b2dc58870b79f1) — arauto corpo; rascunho Força m..
- [O cão](https://app.notion.com/p/425da6a3ee2b81b7b709faee910655d0) — arauto espírito; rascunho Força m..
- [O pescador](https://app.notion.com/p/425da6a3ee2b819dad23e4e1cab1b32e) — arauto alma; rascunho Força m..
- [A mãe](https://app.notion.com/p/425da6a3ee2b81eda539ebeb2ccc77aa) — cuida dos impedidos de passar; T Babsin legado.
- [O pai](https://app.notion.com/p/425da6a3ee2b81a6a363ecaef57cc901) — cobrança e julgamento.
- [Sensui](https://app.notion.com/p/425da6a3ee2b81768d82c86ba4997747) — sociedade, julgamento e portão.
- [A jardineira](https://app.notion.com/p/425da6a3ee2b817898c5c6f2a213ad44) — terras, florestas e plantas.
- [A criada](https://app.notion.com/p/425da6a3ee2b8196a3d9d34b62c51473) — humanos.
- [A esposa, a anciã](https://app.notion.com/p/425da6a3ee2b815eb698cf1821f24ea6) — espíritos.
- [A driada](https://app.notion.com/p/425da6a3ee2b81b3b70ddd9fb946615c) — animais.
- [Genki e Koukei](https://app.notion.com/p/adce7f7b625545d89e21e38ca068ebc1) — guardiões, grafias e joias; cotejo com Cronologia.
- [Babsin e Yaci](https://app.notion.com/p/8b2e9332239841c7b5921e50a7f608c1) — imagens e linha antiga Babsin, rascunho não homologado.
- [As irmãs Xipófagas](https://app.notion.com/p/425da6a3ee2b8109b7e9ec67f0be4159) — duas almas entrelaçadas pelas tranças.
- [O tempo que tudo destrói](https://app.notion.com/p/425da6a3ee2b814e93bff2888bfc50ca) — paralelo de Zi’Ana, identidade não estabelecida.
- [O espaço à que tudo pertence](https://app.notion.com/p/425da6a3ee2b81d2ad89d9b64c2c4bfa) — paralelo de Kala’Mu, identidade não estabelecida.
- [Taurotomo](https://app.notion.com/p/46da94cd050c49e78d1e69a207dfa4d0) — decisão 01/12 preservada; Gorila-Touro ainda aberto.
- [Zi’Ana & Kala’Mu](https://app.notion.com/p/2417600098c04e7a8feadb0222aa52dd) — identidades vigentes 01/12 confirmadas.
- [Doskon & Tsumi](https://app.notion.com/p/e3e62ac092f947009013fcbc4c901b15) — dupla confirmada, atribuição individual aberta.
- [Kokedamas](https://app.notion.com/p/2c68252597a9460aa11be2e067481af7) — transporte de energia; Devas é candidato não homologado.
- [Senhor das cascas](https://app.notion.com/p/0040b4d9836e4cf1b9fd213467c59fbe) — imagem, relação Organização, Genki e 2º templo.
- [Senhora dos ares](https://app.notion.com/p/7df8df6784b34a16b586adec874e771e) — imagem, relação Organização, Genki e 2º templo.
- [Senhor das caças](https://app.notion.com/p/ab9aac2821714aa98b0a5e2156754555) — imagens, relação Organização, Koukei e 3º templo.
- [Os vazios](https://app.notion.com/p/425da6a3ee2b81e5bc76c87b63bf0ab6) — descrição S.A.M., sem nova localização.
- [A sombra que em tudo está](https://app.notion.com/p/425da6a3ee2b81889c99eef900f7a6fe) — garça menor, não uma das Permanências; decisão 01/12 preservada.

## Fontes complementares e controle

- [Cronologia](https://app.notion.com/p/c85507d6b87944be8850c9a92ffea3d8)
- [Cosmogene](https://app.notion.com/p/6adc6eb97778410e80f00f8d4b49f8c0)
- [Linha do tempo GPT](https://app.notion.com/p/425da6a3ee2b819797f2c268129a4d05)
- [Linha do tempo](https://app.notion.com/p/1417e1da63254710bdbbe7a530e35091)
- [Bestiário antigo](https://app.notion.com/p/f49bd0fcd3164e23a5796d81be466e33)
- [Organizar](https://app.notion.com/p/89426ef5812b491c8d914ed6bfd8bc63)
- [Criaturas — guardiões](https://app.notion.com/p/9d3083fa7c414001820463305fcb8953)
- [Inventário do Bestiário](https://app.notion.com/p/425da6a3ee2b818380f5c6b4fc937c74)
- [Dançante de Arapiá](https://app.notion.com/p/414da6a3ee2b800fab23f2337980af56)

Nenhuma nova localização espacial comprovada; cadastro V1 e extensões não alterados, sem novo ID, geometria, propriedade, regra, banco de produção ou main. Não houve nova contagem integral do Atlas, nem inspeção visual, nova varredura Drive/biblioteca/anexos. O foco seguinte é aprofundar entidades e organizações restantes, particularmente Panteão, seres do Vazio, cosmologia dos planos e registros autorais/Drive; confrontar termos legados sem normalizar automaticamente. Continuar no Atlas e demais áreas. Não declarar conclusão integral.


# Magnum Opus — Varredura 11 (manual)

09/12/2026. Panteão e Bruxas: consulta de quatro bancos legados (0 Príncipes, 14 Sentien, 3 Ocos, 10 Bruxas; sem paginação pendente nas consultas). 25 fichas individuais no lote principal (8/8/9), mais três complementares (dois Ocos e Ira do Bestiário); 28 fichas no total, sem contar releituras de controle. As 27 linhas dos bancos foram abertas; 26 sem corpo textual retornado, Ego com decisão autoral; Ira do Bestiário tem rascunho textual. Não inferir ausência diegética de registros vazios. Fontes de controle: Panteão, Os contos, Cosmogene, Os rejeitados do anoitecer, EHIM ERIM, schemas dos bancos, Syndria, Inventário do Bestiário e cadastro V1/extensões. EHIM ERIM foi lido, seu banco As cartas teve apenas schema recuperado, não inventariado.

## Entregas verificadas

- [Panteão](https://app.notion.com/p/2bd88ffd34534e318f9647ca29ac8977): divergências das cinco realidades e homônimos. Gaitai psicológico e Gantan racional em registros de 2023 contrastam com Gaitai intelectual e Gantan psicológico na Cosmogene; Jenten/Tenjen e Tarkahum/Tarkan são variantes não homologadas. Sábios sem nome não são divindades cultuadas confirmadas. [Genki e Koukei](https://app.notion.com/p/adce7f7b625545d89e21e38ca068ebc1): Zenki entrada, Goukei saída, representações e associações antigas; sem fixar pareamento pré/pós-morte. [Doskon & Tsumi legado](https://app.notion.com/p/3c601e1f63da4f2b838e91eb038b0d37) e [Bestiário](https://app.notion.com/p/e3e62ac092f947009013fcbc4c901b15): homonímia cão/garota versus orangotango/preguiça; decisão de 01/12 prevalece; manter separadas.
- [Os rejeitados do anoitecer](https://app.notion.com/p/1075b59bad594bd09359881851fb6de6): nove expurgos documentados, Ego/Coletivo distinto; não tratar como fraquezas mecânicas. [Ira legado](https://app.notion.com/p/84dbdc083b39480db274091a2f05d228), [Ira Bestiário](https://app.notion.com/p/425da6a3ee2b8181a48ac989f4a48cea) e [Syndria](https://app.notion.com/p/431da6a3ee2b810aab3cd9c9bfd5b44c): Coliseu Vermelho de Syndria (Local real), Pântano de sangue (Local imaginário), Paciência (Expurgo); outro rascunho descreve rio/cachoeira/quinto círculo. Tabela histórica Coliseu '-' não prova inexistência física. Candidato territorial, não novo ID ou portal confirmado. Cadastro V1 atualizado no commit f6bacba8a862608bc5a062b618e70ecdc198a259; releitura confirmou 99 lugares e 43 âncoras. Oito páginas substantivas relidas.

## Cobertura individual — 28 fichas

- [Zenki](https://app.notion.com/p/461122f82964489d9386b3465be799fe)
- [Goukei](https://app.notion.com/p/11d47f7c56d44e96b15e214bf05fed55)
- [Doskon & Tsumi (legado)](https://app.notion.com/p/3c601e1f63da4f2b838e91eb038b0d37)
- [Sábio da cabeça](https://app.notion.com/p/1dd27c46eb694ed2a24747b2976ebda8)
- [Sábio do jardim](https://app.notion.com/p/071acb7bc69446de8a603fda0a10a527)
- [Sábio da biblioteca](https://app.notion.com/p/209874ec63784f2ba6bb7331c08f3b73)
- [Sábio inexplicável](https://app.notion.com/p/5a5fb956e1194298b3cf73263a49b3bc)
- [Sábio do cachimbo](https://app.notion.com/p/07847c7882ee48d4aae1629c30df3ffd)
- [Ira (legado)](https://app.notion.com/p/84dbdc083b39480db274091a2f05d228)
- [Ego](https://app.notion.com/p/ce15f5410bc84f6b978a7c00ec0f1640)
- [Soberba](https://app.notion.com/p/9868481e7d2f4809bb34cd3d0db393f1)
- [Avareza](https://app.notion.com/p/239dea72285b4c6b80930ec5b140744c)
- [Inveja](https://app.notion.com/p/b940e43199654588a933f5547384dee0)
- [Luxúria](https://app.notion.com/p/2e334a8b85094a46b1e30e7556a0c931)
- [Gula](https://app.notion.com/p/d8298989ff314616aba2ac026499ac2b)
- [Preguiça](https://app.notion.com/p/60e55b3a9479403788f55b5cc04bfe33)
- [Heresia](https://app.notion.com/p/a69c411947934e63a1d9c323d0170d7c)
- [Mentira](https://app.notion.com/p/67a54b0b9515477484935447135f83ad)
- [Aranha da água](https://app.notion.com/p/12cd28e07017458bac8dcc6b196f2940)
- [Tatu-bola-de-pedra](https://app.notion.com/p/5ee28fa509a94744b26b75169a1399f7)
- [Sepente de fogo](https://app.notion.com/p/e8f015867e0d447c9c232cb7a97fe5a0)
- [Ovelhas do céu](https://app.notion.com/p/a87885433925410292e9616417af6d31)
- [Dratini/Wyrm](https://app.notion.com/p/7379c6406e474c70afbef7e10e81c112)
- [Rebanho dos céus](https://app.notion.com/p/b973ceaf5d40411ca9e41e3c31154c49)
- [Ocos sem nome 1](https://app.notion.com/p/61496554f5e54606b5240187ada00050)
- [Ocos sem nome 2](https://app.notion.com/p/78c7806423f0479092ac0b728131150e)
- [Ocos sem nome 3](https://app.notion.com/p/34a2c57a255e48209d22f56f9e3696da)
- [Ira (Bestiário)](https://app.notion.com/p/425da6a3ee2b8181a48ac989f4a48cea)

## Próximos focos e limites

Aprofundar As cartas (EHIM ERIM), contos elementais, artefatos, organizações religiosas e demais fontes territoriais; esclarecer Coliseu Vermelho por fontes independentes antes de cadastrar. Não fundir Ovelhas do céu/Rebanho dos céus/Nebulovis/Caelovis; não presumir identidade de espécies por analogia. Nenhuma nova inspeção Drive, biblioteca ou imagens/anexos; não declarar cobertura de cultos e organizações religiosas completa. Sem alteração de geometria, propriedades, regras, banco de produção ou main. Operação contínua.


# Magnum Opus — Varredura 12 (manual)

09/12/2026. As cartas: inventário de 68 registros ativos, sem paginação restante (4 de cada 1–10, 8 de cada J/Q/K, 4 #). Lenda do baralho menciona 72: diferença documental de 4, não inventar cartas faltantes. Lote de 25 fichas (8/8/9), sem corpo textual retornado antes das escritas; 43 ainda não abertas individualmente. Cotejo com os quatro contos, Regalias, Armazém e fontes de controle; 12 buscas pontuais de nomes e variantes. Nenhuma nova inspeção de Drive/biblioteca/anexos.

## Entregas verificadas

- EHIM ERIM, As regalias do brilho e Armazém: quadro cruzado das 12 cartas de rank 9/8/7, nomes, elementos, funções e limites. As 12 cartas receberam anotações e links da fonte original: Mug Rugah (Mug Ruith na carta), Udechire, Oiririn, Isqueapaella, Isibuko, Buku Buuga (Emer/Emerin, relação ambígua com Chwingas), Karu Oye (Tazmedie), Nyumba (labirinto da consciência selado no artefato), Kêz Aká, Maalu (grande touro de ouro), Chidra Patu, Kumbayisie. Não converter Efetivo em bônus, preço, posse, localização ou regra. Espelho 8♠ e 4♠ continuam separados; Uiara/Uyara não fundidos.
- Kokedamas, Taurotomo e Doskon & Tsumi: relações iconográficas e documentais com 9♥, 6♣ (Terra/Serenidade) e 6♥ (Fogo/Coragem) respectivamente; não redefinir natureza, função, domínio ou autoria/posse. 18 páginas substantivas atualizadas e verificadas por releitura.
- Não cadastrar As Nahom como As'Mohan, Luz do Vermin como Vermon, Baston como localidade identificada ou monção Iakaré como evento datado. Pavão não identifica automaticamente grande pássaro primordial. Cadastros territoriais preservados; não houve alteração de geometria, propriedades, regras, main ou produção.

## Cobertura individual — 25 cartas

- [Mug Ruith / Mug Rugah](https://app.notion.com/p/14323b39862044a698103c377e17f239)
- [Brincos / Udechire](https://app.notion.com/p/dfd5c9ff6e89430799f32b9030340b55)
- [Atabaque / Oiririn](https://app.notion.com/p/7510f62b0e7f441da78334cf22079183)
- [Vestes / Isqueapaella](https://app.notion.com/p/123ecc4d4a72439195d007faafdf0a9c)
- [Espelho 8♠ / Isibuko](https://app.notion.com/p/9dde2ba24b2248bea2e7b1655a8f670a)
- [Livro / Buku Buuga](https://app.notion.com/p/9e240af9fb5c4e9eb9098e5f5e2a7875)
- [Monóculo / Karu Oye](https://app.notion.com/p/8c4455c2d7864c70a62f6824761fd501)
- [Monastério / Nyumba](https://app.notion.com/p/1fecf27fd21d4e59a8fb1e6026555f29)
- [Luva / Kêz Aká](https://app.notion.com/p/e8d9430610cc401894ce8c8b83d64ac8)
- [Aríete / Maalu](https://app.notion.com/p/ecaf54f44bbe42e2b78d266153f0d7f2)
- [Botas / Chidra Patu](https://app.notion.com/p/05cb07ca89494599b27b4df067e5336c)
- [Empanos / Kumbayisie](https://app.notion.com/p/d147de2db55c4b9aa090d0deeb208e28)
- [Pavão](https://app.notion.com/p/2b187ab576b44baeb7b1e67d4ba6667b)
- [Taurotomo](https://app.notion.com/p/adba31bb96ea4d14affbcbe5436ce7c5)
- [Orangotango e preguiça](https://app.notion.com/p/5040f4a5b57a49c1917eaae8b6ea94cb)
- [Luz do Vermin](https://app.notion.com/p/5f02b1d23504400fa84e727f9275fa0e)
- [Chuva](https://app.notion.com/p/c2c07a3df8f945ce8e0f523d44e43254)
- [Queimada](https://app.notion.com/p/3c6e706e9d334a9abc56fba692e1984e)
- [Monção Iakaré](https://app.notion.com/p/c56bba5e0f434d9da63f2ab469494453)
- [Tremor de Baston](https://app.notion.com/p/8e38247d93db49429659590af93628a9)
- [Shuria](https://app.notion.com/p/663a0f00131e4258bfb66f300bad6080)
- [Moradora da falha](https://app.notion.com/p/c15013d1626048f98c33571e8842e75c)
- [Espelho 4♠](https://app.notion.com/p/07adff194f324c0fb29f5150fd617a34)
- [Moedas da lua](https://app.notion.com/p/0b769e100c5e4974bd669a37880b6d29)
- [Saco de Parnassim](https://app.notion.com/p/5edbc9db7caa471380aa803528bbdd88)

## Fontes complementares e controle

- [EHIM ERIM](https://app.notion.com/p/b576228e5fc5431fb44bd0f6bd453924)
- [As cartas](https://app.notion.com/p/15de781c69d44e7f9b9741d6ae99cf5c)
- [As regalias do brilho](https://app.notion.com/p/8a5c6e17a2164fe0bc047e0bb8239a5b)
- [Os contos da água](https://app.notion.com/p/afc645593b8b4ba284b6725e2c84b765)
- [Os contos da terra](https://app.notion.com/p/b4f2d5c4285f4593946d77074aef0bbb)
- [Os contos do fogo](https://app.notion.com/p/11504a62160c478fb91bc41b88747379)
- [Os contos do ar](https://app.notion.com/p/d8c97fe6393642c49efb44d813bcf6d3)
- [As'Mohan](https://app.notion.com/p/431da6a3ee2b81d683d8deecf3deb522)
- [Artefatos](https://app.notion.com/p/0faf660fccd84bf1a76a99ce682f57a6)
- [Armazém](https://app.notion.com/p/d6ab1561386347caab52ec108dd20f4e)
- [Kokedamas](https://app.notion.com/p/2c68252597a9460aa11be2e067481af7)
- [Taurotomo](https://app.notion.com/p/46da94cd050c49e78d1e69a207dfa4d0)
- [Doskon & Tsumi](https://app.notion.com/p/e3e62ac092f947009013fcbc4c901b15)
- [As marcas da lua](https://app.notion.com/p/a70f07bd95fd4b398c4aa7b2ba4555d6)
- [Os açoitadores ofuscados](https://app.notion.com/p/05145cc8ca83422bbd592bdafbd1781b)

Próximo lote: 43 fichas restantes de Ehim Erim (priorizar J/Q/K, Flechas, 10 e fontes/pilares), cotejar planilha evolutiva no Drive, ampliar conjuntos de artefatos Marcas da Lua e Açoitadores Ofuscados, culturas e organizações. Investigar os nomes de personagens e artefatos em documentos independentes; retomar Atlas e fontes fora do Notion. Não declarar cobertura integral, nem transformar referências simbólicas em geografia. Operação contínua.


# Magnum Opus — Varredura 13 (manual)

09/12/2026. Lote principal de 25 cartas (8/8/9), complementar de três Flechas. Total 28 fichas nesta rodada; 53/68 acumuladas; 15 restantes. Nenhum corpo textual adicional retornado nas 28 antes das escritas. Busca e leitura de fontes independentes de Mirha, Lamir, atributos e campanha. Consulta pessoal às decisões autorais; não confirmou nomenclatura mental vigente nem resolução definitiva Presença/Resiliência. Conferência de Atlas DB por SQL exato de nomes/IDs antes de criar; nenhum resultado para Mirha ou flutuante.

## Entregas verificadas

- EHIM ERIM: 12 pares de figuras K/J/Q por elemento, atributo e marca Vazio, quatro Flechas (Sul/Água/Precisão, Norte/Fogo/Potência, Leste/Terra/Resistência, Oeste/Ar/Velocidade). Sem moralização da marca ou homologação de bônus, fórmulas e domínios. Estrutura das fichas: correspondência histórica dos quatro atributos físicos e mentais, divergência Presença/Resiliência anotada, não alterar ficha atual. Lamir da carta J♠ não fundida com personagem da biografia de Dahl Nasser. Mirha Q♣ vinculada à ficha Bestiário, Empatia/Fogo, domínio Anima preservado. Fontes narrativas associam armadura de Mirha a Agin e nota PLOTS associa pergaminho a Uzu, sem homologar item ou poder.
- Novos registros independentes Atlas DB e extensões Git: [Ilha de Mirha](https://app.notion.com/p/431da6a3ee2b81b19ea0db09df689870) (atlas-ilha-mirha) e [Templo de Mirha](https://app.notion.com/p/431da6a3ee2b810cba3bedf155c260ba) (atlas-templo-mirha). Referências narrativas, sem plano, território, coordenadas, ocupação atual, relação exata ilha/templo ou identidade com cidade flutuante estabelecidos. E05 só título; preservar limite. Ambos lidos e sincronizados nas extensões, commit 455bbe5f6fefbf237988bdbd1fe1dcdda4212db7, 12 entradas (10+2). Cadastro Mereen não alterado. Cinco páginas existentes atualizadas e relidas, duas novas páginas verificadas.
- Drive: [A linha do tempo evolucionária](https://docs.google.com/spreadsheets/d/10yDfBmSjoJd9IEeSW0CCtGKvo0s_af8StbChxtF3V2M/edit), metadados 3 abas, modificação 02/08/2023. Página1 A1:AA80 (40 linhas retornadas), avatares Ehim Erim linha 3, inversão Morte/Espaço e Vida/Tempo linhas 6–7 já superada. Página3 A1:Z70 (16 linhas), avatares primeiro brilho e brilho da lua, pilares sem brilho linhas 10–11. Página2 A1:CN45 marcas de ponto, sem texto substantivo, não interpretação visual. Leitura de faixas, não varredura integral; planilha não alterada.

## Cobertura individual — 28 cartas

- [A negociante](https://app.notion.com/p/313dcec944ce490ab89469919dc2f547)
- [Mirha](https://app.notion.com/p/61ad97775f6f41379b9ed1af399308b7)
- [O líder](https://app.notion.com/p/da37a24a959d4f6785ae23b178bb534b)
- [O místico](https://app.notion.com/p/d77a6cb8af5944dfae650db3e71ec0c0)
- [O amante](https://app.notion.com/p/041ce9ffb9fd4e82a2b5fe166c680926)
- [O pajem](https://app.notion.com/p/d7bd85a4deb3481ba9d4f836a30bae0e)
- [O mudo](https://app.notion.com/p/e609c0e4bf3248aa814ec57ce12c952f)
- [O romântico](https://app.notion.com/p/266c3483dac34263a3cb180ffde13aac)
- [O joalheiro](https://app.notion.com/p/b4a1676320034272958e4dbb884ade00)
- [O guerreiro](https://app.notion.com/p/10189c8d308e4da5b54c035e60eef08a)
- [O ferreiro](https://app.notion.com/p/2680d3fa13264af8a7d1ec105be2ff92)
- [A assassina](https://app.notion.com/p/5fd96f44a987452f9825967bbb54bc83)
- [O sapateiro](https://app.notion.com/p/b3adc5a2f438476ab75ab359c1255970)
- [A escudeira](https://app.notion.com/p/50a50942b33e4cb78f6e78bad6ba8ea2)
- [O preguiçoso](https://app.notion.com/p/878052b1970c4bb88816e428db48b1c7)
- [O gordo](https://app.notion.com/p/2755476304ed43598be611cbd3b10e09)
- [Lamir](https://app.notion.com/p/e2e1cca39382428083d35cce52bfc11c)
- [O mago](https://app.notion.com/p/4375cc181afc46a4bf4ff35017105809)
- [O enxadrista](https://app.notion.com/p/72184ea7724b4ebb8874c74cf3456238)
- [O sábio](https://app.notion.com/p/78894881bbf14d1e823fd7d1d2daac2b)
- [O cego](https://app.notion.com/p/6a2981cc1c2c46f4a7f71fe4b6a3b850)
- [O louco](https://app.notion.com/p/36d2f4a4c60a45d9bafbc01dc58c5b20)
- [O cansado](https://app.notion.com/p/ce383a182f86499798580ef3a480cca5)
- [O infante](https://app.notion.com/p/ca0fa7a3ef534004b13540009229dd5b)
- [Flecha sul](https://app.notion.com/p/7f15c783145449aba6b40772555a9cb9)
- [Flecha norte](https://app.notion.com/p/10bb33576ccb4c23ba7ee5b801202d2a)
- [Flecha leste](https://app.notion.com/p/215be026d86b40db8566dec902adf607)
- [Flecha oeste](https://app.notion.com/p/3dba5fd4c1134cbdbf4efbb0ada24786)

## Fontes complementares

- [Mirha Bestiário](https://app.notion.com/p/5921c673e4834e33943b118d5aae2043)
- [E05](https://app.notion.com/p/e6b63d501aec43939373ab91cc47eb15)
- [Jornada #0](https://app.notion.com/p/0fb5c95dc71b4f4d91a0ec98e76b0f8e)
- [Dahl Nasser](https://app.notion.com/p/236da6a3ee2b80aea55de31333ed1566)
- [Estrutura das fichas](https://app.notion.com/p/28eda6a3ee2b80a3ac67fa045662cba5)
- [Kana](https://app.notion.com/p/431da6a3ee2b8169b632ebf1df6add91)
- [Todos os recaps bagunçados](https://app.notion.com/p/1bb2231d3f3b42b280f6119e2bde2ccb)
- [PLOTS#Personagens](https://app.notion.com/p/673933442c31428f898ccd7648a6c5b3)
- [E08](https://app.notion.com/p/3443a6003b364839b37dff873e69bb27)
- [BUILD MATERIAL](https://app.notion.com/p/212da6a3ee2b808f8b65ee8214692460)

Próximo lote: 15 cartas restantes; buscar fontes independentes sobre Mirha e cidade flutuante, Marcas da Lua, Açoitadores Ofuscados, documentos de campanha, catálogo e arquivo linguístico. Não repetir fichas sem evidência nova. Biblioteca e anexos não examinados nesta rodada, nenhuma geometria, regra, propriedade nova, produção ou main alterada. Operação contínua.


# Magnum Opus — Varredura 14 (manual)

09/12/2026. 15 cartas restantes abertas (4+8+3), cobertura acumulada 68/68 registros ativos, divergência 72 da tradição permanece. Consulta rows inicialmente limitada pelo Notion; recuperação por view, busca e consulta posterior bem-sucedida após trabalho independente. Nenhum corpo textual adicional retornou nas 15. Consulta galeria Atlas 152 registros ativos antes das novas fichas, sem correspondência Borai/Borar/Ditenir; cartografia com ID 142. Busca biblioteca/conversa por quatro consultas retornou catálogos comuns e documento alheio, sem evidência útil no primeiro lote; não afirmar varredura integral da biblioteca. Nenhuma nova inspeção Drive ou anexos.

## Entregas verificadas

- EHIM ERIM: quadro das 15 cartas, 10 pilares superiores (estrela/lua/sol/cometa), 3 fontes inferiores (mar Anima, olho Patrono/Avatar, rio Espírito, montanha Corpo), 1 elementos; naipes inconsistentes entre ranks, não normalizar. 5 Senhor do Castelo e Três Irmãs, 4 Banqueta de Pedra: símbolos e proposta de leitura, não identidades, poderes ou regra homologada. Inventário ativo completo; não criar as quatro cartas da tradição.
- Marcas da Lua: sete broches, pingente lua nova e lágrimas de constelações; Enian e Babsin e Yaci com vínculos documentais. Não identificar Yacy/Yaci/Lunasa, Uiara/Uyara, moedas lunares ou Choro das 1000 Gotas com artefatos sem prova. Rascunhos antigos divergem (Yacy = Ego vs Uyara = Ego); Cosmogene de 01/12 prevalece, identidade lunar aberta. Açoitadores Ofuscados, ofuscados, Arautos do Sol e Açoitadores de celestiais não são sinônimos demonstrados. Armazém e Inventário do Bestiário anotados. Sapuranas protetores de Yacy versus Volokum descritos em oposição aos Sakratanas e alvo de barreira planejada; não homologar taxonomia ou moral.
- Novos verbetes [Borai](https://app.notion.com/p/431da6a3ee2b8136addefaf005b47110) (atlas-borai, Localidade) e [Mares de Ditenir](https://app.notion.com/p/431da6a3ee2b817ebfdefba5591e7d73) (atlas-mares-ditenir, Mar). Referências históricas/narrativas, sem plano, território, ocupação ou coordenadas. Borar variante não confirmada; Fagulha de anima vinculada aos mares sem atribuir plano Genki ao lugar. Sincronização commit f83200c31cd1789fad319a41057a0cb5bee32a29, 14 extensões (12+2). [Templo de Mirha](https://app.notion.com/p/431da6a3ee2b810cba3bedf155c260ba) recebeu nota de notícia de 31/07/2023 sobre cidade carregada pelos espíritos, abençoada pela patrona da luz do sol da justiça, sem nome de Mirha: possível correspondência, não confirmação da destruição do templo/ilha. Extensões Git commit f899b35dffe5cab98170268a258bfdb0db5614ac, releitura confirmada. Nove páginas existentes atualizadas e relidas, duas novas páginas verificadas. Cadastro Mereen inalterado.

## Cobertura individual — 15 cartas

- [10♠ A estrela](https://app.notion.com/p/ef44b8b8a752410d81469369081837d2)
- [10♣ A lua](https://app.notion.com/p/98caee237f4945cea91a0bbf310cf713)
- [10♥ O sol](https://app.notion.com/p/b7a3bdde257a4e2f8e3f0ddb8ad8e9fd)
- [10♦ O cometa](https://app.notion.com/p/c1b4473d883949f7b25cb328c69dc250)
- [5♠ O senhor do castelo](https://app.notion.com/p/eaef131b956340d69f2cdad5982fdf8e)
- [5♣ As três irmãs](https://app.notion.com/p/35dd263d7be6417a86c215746a1a266b)
- [4♥ A banqueta de pedra](https://app.notion.com/p/1fd21e9dd5d441a48133636e4db14457)
- [3♠ O mar](https://app.notion.com/p/8d180a55fd8544cea35c2f14d078cd2b)
- [3♣ O olho](https://app.notion.com/p/f89a5074c46f48dfb91eab38e52a0d0c)
- [3♥ O rio](https://app.notion.com/p/d372080be4964e16994d5dccf8efda7c)
- [3♦ A montanha](https://app.notion.com/p/99a180ce3d504ccf9f8339be41c61bfe)
- [1♠ Água](https://app.notion.com/p/25863a0afae449c7bfde13c6409a97ae)
- [1♣ Fogo](https://app.notion.com/p/5057d3bc94e94f7e8721d42c0dd8566d)
- [1♥ Ar](https://app.notion.com/p/49b0f43c34d647d8bc97a35d2bcb140a)
- [1♦ Terra](https://app.notion.com/p/5e48fb4da47f4a8a9a80e17f63827569)

## Fontes complementares (leituras dirigidas de conteúdo)

- [Marcas da Lua](https://app.notion.com/p/a70f07bd95fd4b398c4aa7b2ba4555d6)
- [Açoitadores Ofuscados](https://app.notion.com/p/05145cc8ca83422bbd592bdafbd1781b)
- [Enian](https://app.notion.com/p/425da6a3ee2b81b4a009ed36bbcf5796)
- [CAMPANHA CONCERTAR](https://app.notion.com/p/571ecc29d80647bcbb9dca493081b5be)
- [Bestiário antigo](https://app.notion.com/p/f49bd0fcd3164e23a5796d81be466e33)
- [ANOTAÇÕES](https://app.notion.com/p/a4b6cb946a19443fbdd7837a7841d07a)
- [Ideias OLD](https://app.notion.com/p/c3953c0f50954e61befb69742ac704be)
- [Ideias](https://app.notion.com/p/3c83281f9ebd4570a6f16255930f0583)
- [Babsin e Yaci](https://app.notion.com/p/8b2e9332239841c7b5921e50a7f608c1)
- [Linha do tempo GPT](https://app.notion.com/p/425da6a3ee2b819797f2c268129a4d05)
- [S.A.M.](https://app.notion.com/p/243da6a3ee2b8026821cd413e0a5a2c3)
- [F#PLOT](https://app.notion.com/p/3d5cacde3e3b4c16bcaf21c3beb37832)
- [Coisas que aconteceram](https://app.notion.com/p/778743ac46b748f0b9d4f034f447ef6a)
- [Nomes](https://app.notion.com/p/15522fb1d4a2484fb85796f0c6a3b627)
- [Anotações aleatórias](https://app.notion.com/p/229da6a3ee2b8052b1c0d04d5aafed43)
- [Cosmogene](https://app.notion.com/p/6adc6eb97778410e80f00f8d4b49f8c0)
- [Cronologia](https://app.notion.com/p/c85507d6b87944be8850c9a92ffea3d8)
- [Fagulha de anima](https://app.notion.com/p/0292feb9c449408d9f028b25279d3727)
- [Reino do anima primordial](https://app.notion.com/p/2a5483154e4149ce9a2690b2980da692)

Próximo lote: aprofundar Bestiário restante, povos espirituais, ANOTAÇÕES de campanha por episódios, fontes do Drive e biblioteca direcionadas a cartografia, continuar revisão de organizações religiosas e artefatos. O inventário de cartas ativas está completo, não o conhecimento de Ehim Erim. Não repetir cartas sem evidência nova. DETALHES #P não retornou conteúdo acessível; uma consulta complementar em lote falhou por identificador inválido, sem efeito. Preservar fontes originais; sem geometria, regras, propriedades novas, produção ou main. Operação contínua.


# Magnum Opus — Varredura 15 (manual)

09/12/2026. Bestiário DB paginado: 142 registros ativos. Lote de 16 fichas abertas individualmente (8+8), além de fontes de campanha, cosmologia e controle em lotes separados. Atlas Galeria paginada: 154 ativos antes das novas fichas; nenhum nome/alias correspondente a Dor Kazan/Dur Antara ou Trono de Gelo. Busca dirigida em três documentos do Drive; não inspeção integral das fontes ou imagens. Verificação de checkpoint antes das escritas; nenhuma divergência de versão detectada.

## Entregas verificadas

- [As existências](https://app.notion.com/p/b5397c87cb304efb8e5742cc27e8eede) e [Inventário do Bestiário](https://app.notion.com/p/425da6a3ee2b818380f5c6b4fc937c74): quadro de Koanã (espírito de Dahl, distinção Volokum), Volokum (passagem/proteção vs tentativa de trazer gigantes), Sakratanas/Sapuranas (versões divergentes), Fantani/Ayê-Taras/Zimerins (perda de forma), Nagari/Yokatai/Etmeni (patronos/portadores legados). Não inferir moral, classe, espécie, função vigente ou tier. Saoim Fantaanu não identificado com Fantani; Yukari sábios Iakaré no relato. Tamir legado distinto de Protas vigente; Yokatai não encaixado automaticamente nas seis existências/cinco realidades.
- Novos registros [Dor Kazan](https://app.notion.com/p/431da6a3ee2b81a4ab9be1a797883564) (atlas-dor-kazan) e [Dur Antara](https://app.notion.com/p/431da6a3ee2b8166b225d7c479089b2a) (atlas-dur-antara), Estrutura, referências cosmológicas conjuntas a Metaxo/Apeiron. Não atribuir pareamento individual, plano, coordenadas, estado atual. Guarda de Dur Antara exército mascarado que acompanha espíritos, anotação legada; não criar organização independente sem exame complementar. Boa relata fechamento em Roaserê/Roapirá, filtro indeterminado. Sincronização extensões commit c2141efcbc81d2bc91311fa5a1d7e058068ad0b6; 16 entradas (14+2), duas páginas relidas.
- [Vermon](https://app.notion.com/p/431da6a3ee2b814d85b7c6a50bb0b891) e [Nicolau Azimuth](https://app.notion.com/p/425da6a3ee2b8165848ed93cadecb391): Trono de Gelo de Vermon, Spix Caiman/Kuzdini Igki, vulcão, cometa do solstício e montanha de gelo (ANOTAÇÕES 18/07). Correspondência temática com rascunho Avatar, não identidade física, governo ou destruição comprovada. Sem novo ID territorial. Cadastro Mereen commit f3edb421aa1225b1000af9e8d1221a3de5a067f0.
- Chwingas, Chikiwi, Etmenin e registro coletivo Mercadores receberam notas de conciliação; distinguir Etmeni de Etmenin, Chwinga de Chikiwi, guilda multiera da origem coletiva antiga. Não importar dons de outro sistema ou inferir era/espécie dos mercadores. Oito páginas existentes atualizadas e relidas.

## Cobertura individual — 16 fichas Bestiário

- [Chwingas](https://app.notion.com/p/425da6a3ee2b814484cdef55237510a7) — entrada nominal, Regalias e distinção Chikiwi.
- [Rukh errante](https://app.notion.com/p/425da6a3ee2b8188a1b0d241af8fcb6c) — remissões ao S.A.M./Gênesi, sem nova localização.
- [Dragões](https://app.notion.com/p/425da6a3ee2b81bf9b43fd2e46974f7d) — S.A.M., físico/espiritual, sem nova distribuição.
- [Nicolau Azimuth](https://app.notion.com/p/425da6a3ee2b8165848ed93cadecb391) — Trono de Gelo, rascunho Avatar.
- [Chikiwi](https://app.notion.com/p/71c92fe2c6204624b9f3348fab462bd8) — Vermon, texto de referência alterna chwinga.
- [Boirá](https://app.notion.com/p/bd4fa5775e7c41adbc9ee4643641a980) — Koukei, Sábio do buraco, imagem; não Borai.
- [Etmenin](https://app.notion.com/p/c5dff2277328440c8a19e3a05af4a822) — grafia interrogada, não Etmeni automaticamente.
- [Mimi Gurumim](https://app.notion.com/p/391383e9f38f4c6e99226e0ad98551b6) — Amigurumi descrição equivalente, grafia aberta.
- [Kaanhagá](https://app.notion.com/p/39dcd014b31d40fdb82c495e4877350e) — propriedades e imagem.
- [Ammazrah](https://app.notion.com/p/64fc7dc5bc294aa5bbd9ff5e6aee5301) — propriedades e imagem.
- [Shamash Rishon](https://app.notion.com/p/b8faa16228f4472daced23e2bc342585) — propriedades e imagem.
- [Paanitu](https://app.notion.com/p/27c2d58ed8084b42ac811110bfffbd3f) — propriedades e imagens.
- [Planeor](https://app.notion.com/p/2315cf30b28c4253a404f30a906ac8ff) — propriedades e imagem.
- [Ataraxes](https://app.notion.com/p/2c4ceb0b6a694dfcae415912f44ca243) — propriedades e imagem.
- [Espectros](https://app.notion.com/p/b5031a3175de4397ae4686378f410c8d) — propriedades e imagem; não Espectro do Vazio.
- [Os Mercadores de Xan’Dorae (Distrinchar)](https://app.notion.com/p/1565b58183724f18af35af9939832b6b) — origem coletiva antiga, imagens; guilda multiera vigente.

## Fontes complementares (leituras dirigidas)

- [ANOTAÇÕES](https://app.notion.com/p/a4b6cb946a19443fbdd7837a7841d07a)
- [As existências](https://app.notion.com/p/b5397c87cb304efb8e5742cc27e8eede)
- [Coisas que aconteceram](https://app.notion.com/p/778743ac46b748f0b9d4f034f447ef6a)
- [As lendas de criação](https://app.notion.com/p/243da6a3ee2b80988587db68a7d046b5)
- [Serviço de Atendimento Mágico - Gênesi](https://app.notion.com/p/243da6a3ee2b807984bdf1c9951a7703)
- [Viktor (resultado irrelevante, conceito AI2)](https://app.notion.com/p/425da6a3ee2b81c58bffd53bf0d82726)
- [BUILD MATERIAL](https://app.notion.com/p/212da6a3ee2b808f8b65ee8214692460)
- [Atlas](https://app.notion.com/p/81c50b750edd4824867c83c0af53c5b6)
- [Mercadores de Xan’Dorai](https://app.notion.com/p/425da6a3ee2b81dc94e3ede97b0368f0)
- [Os grandes mercadores de Xan’Dorai](https://app.notion.com/p/60e0a3c1e8064ad7a0f2f70b86d29af6)
- [Criaturas](https://app.notion.com/p/7da8ac677b8542bf9950ad2751a9451f)
- [Cosmogene](https://app.notion.com/p/6adc6eb97778410e80f00f8d4b49f8c0)
- [Vermon](https://app.notion.com/p/431da6a3ee2b814d85b7c6a50bb0b891)
- [Magnum Opus - Recap](https://docs.google.com/document/d/1eFryqjlCasRA-nOQulG7lBM5-Ng3KdkOw902qqCwogs/edit): 1338 parágrafos retornados, busca dirigida, parágrafo 694, índices 71276–71478, 22/08/2022, menção Volokum e sala dos xamãs; não estabelecer localização.
- [Magnum Opus - S.A.M.](https://docs.google.com/document/d/1gaLDMrKPD1uZVwVyzzkDbR_fTTGjiuSzBlGPOrFJmPE/edit): 679 parágrafos retornados, busca dirigida, nenhuma nova evidência útil para termos centrais.
- [Cosmologia, Cosmogenia e Arquitetura Sistêmica](https://docs.google.com/document/d/1RvM2u5VpSvfeoV1DdHXGxtI_0h6truz_1fG2aVFFd5g/edit): 102 parágrafos retornados, busca dirigida sem correspondência útil aos termos pesquisados. Drive preservado.

Próximo lote: explorar Guarda de Dur Antara, organizações religiosas e suas origens; fontes independentes de Jardim de Vidro/Cristais, Biblioteca Movente, Zulubuiya, Spix Caiman e Trono de Gelo; continuar Bestiário ainda não aberto (índice de cobertura baseado em links do checkpoint é conservador, não prova de leitura de corpos para todos os links). Não houve busca nova na biblioteca nem inspeção visual de anexos. Não alterar geometria, regras, propriedades, produção ou main. Operação contínua.


# Magnum Opus — Varredura 16 (reconciliação de checkpoint)

Transcrição do registro de execução do Notion, recuperada em 10/12/2026, sem reexecutar a pesquisa. Fonte: https://app.notion.com/p/431da6a3ee2b81cca456c488650ea8b2


09/12/2026. Retomada das duas conversas a partir do checkpoint confirmado no Notion (Varredura 15). Grupos DB paginado em 100+83 registros ativos antes da intervenção; inventário de propriedades, não leitura integral das 183 fichas. Fontes: [ANOTAÇÕES ](https://app.notion.com/p/a4b6cb946a19443fbdd7837a7841d07a), [Coisas que aconteceram](https://app.notion.com/p/778743ac46b748f0b9d4f034f447ef6a), [Organizações FONTE](https://app.notion.com/p/0fc93a3ccb6d46feb1ad2fcf599e5f9a), [Populírio](https://app.notion.com/p/a72ba6607f05487fbd1d23b0af3c51e4), As existências, Sentien legado, quatro subpáginas da Estrutura de Religiões.

- Atlas DB: [Jardim de Vidro](https://app.notion.com/p/431da6a3ee2b8185bcf8cf55fbe3ef02) e [Biblioteca Movente](https://app.notion.com/p/431da6a3ee2b81c688fae64a48248c6a) criados e relidos. Jardim dos Cristais/Yokatai não homologado como alias. Biblioteca Movente não equiparada a Biblioteca do sonhar, dos Meister ou de As'Mohan. [Git — extensões](https://github.com/lucianoabracadabra-png/Aurora2/commit/cb9dda595d3f944a9b22d31d7b799a63bcb99172): 18 registros, 18 IDs únicos, duas novas posições/geometrias nulas, URLs conferidas. Cadastro Mereen de 99 lugares preservado, sem alterações.
- Grupos DB: [Guarda de Dur Antara](https://app.notion.com/p/431da6a3ee2b8149a351e378416eb3e3), [Dra Veshin](https://app.notion.com/p/431da6a3ee2b81379398f2c213c3b7aa) e [Majawara / Majawaran](https://app.notion.com/p/431da6a3ee2b815f92c4c18b60020dbe) criados e relidos. Mor Kazan não confundido com Dor Kazan. Nenhuma sede ou vigência inferida; Dra Veshin não tratado como operador confirmado da torre. 11 páginas existentes atualizadas com inserção não destrutiva: Dur Antara, As existências, Doskon & Tsumi (Sentien), Biblioteca do sonhar, As'Mohan, Torre dos Magos, Todas as verdades, Dançante de Arapiá, Culto da Lua, Organizações FONTE e Estrutura de Religiões.
- Conflitos 800/900 milhões e três formulações Arapiá preservados; material de inspiração externa identificado em Organizações FONTE, sem importar D&D ou propostas de magia comparada. Sem alteração de regras ou propriedades existentes, geometria, banco de produção ou merge. Nenhuma nova leitura Drive/biblioteca/anexos nesta rodada.

Próxima varredura: continuar Bestiário individual e grupos com evidência própria; cruzar Zulubuiya, Porãme, Spix Caiman/Kuzdini Igki, Boa/Baerer, Biblioteca dos Meister e referências dos cultos Alma/Espírito/Corpo (Herdeiros de Zadok, Losdor Asgar, Amarna) com personagens, campanhas e Drive; revisar candidatos Mor Kazan e círculo de Ofuá. Não assumir identidade nem criar grupos apenas pelo nome. Retomar a partir deste registro e do Git. Consolidação contínua.


# Magnum Opus — Varredura 17 (reconciliação de checkpoint)

Transcrição do registro de execução do Notion, recuperada em 10/12/2026. Os totais históricos são os relatados na fonte, não uma nova auditoria individual de todas as escritas.


09/12/2026. Retomada do checkpoint 16. Pesquisa dirigida em ANOTAÇÕES, Anotações aleatórias (diálogo de 01/08/2023, 16h39–17h19 e HIST BEARER), F#PLOT 2/3, F#PLOT + Tunel + Caminho + Drag, Nomes, Coisas que aconteceram, fichas de personagens e [Magnum Opus — Recap](https://docs.google.com/document/d/1eFryqjlCasRA-nOQulG7lBM5-Ng3KdkOw902qqCwogs/edit) (1.338 parágrafos pesquisados por termos; 1039–1049, 1172 relevantes). Não varredura integral de biblioteca ou anexos.

- [Jardim de Vidro](https://app.notion.com/p/431da6a3ee2b8185bcf8cf55fbe3ef02): relato de Lawny descreve Jardim dos Cristais, deserto prateado/perolado, lâminas refletindo realidades, ponto radiante/auroras, Anima e Rukhs, travessia guiada por Voh’Mun. Correspondência forte, sem alias ou equivalência cosmológica homologados; Voh’Mun e Khorok separados do cão e do Sentien legado Doskon & Tsumi. [Biblioteca Universal](https://app.notion.com/p/431da6a3ee2b8135aa86ed23dd3224e5) criada a partir de Recap de 11/10/2022; cidade não identificada no trecho, não equiparar Biblioteca dos Meister ou outras. [Git](https://github.com/lucianoabracadabra-png/Aurora2/commit/75593786cd20d4e07a7377f4dd7152b702a7bbc3): 19 extensões, IDs únicos, Biblioteca Universal com geometria/plano nulos, Jardim e Biblioteca Movente enriquecidos e relidos.
- Bestiário: [Voh’Mun](https://app.notion.com/p/431da6a3ee2b81669296fead4dad880d), [Khorok](https://app.notion.com/p/431da6a3ee2b81a2bb2bf2e45ab84f25), [Boa](https://app.notion.com/p/431da6a3ee2b81a69f23d603cef72ae9), [Porãme](https://app.notion.com/p/431da6a3ee2b8129ae50c98a63072cab), [Zulubuiya](https://app.notion.com/p/431da6a3ee2b810e8b0ed6ceac093fa7) criados como registros documentais, sem tiers ou domínio. Personagens DB: [Spix Caiman](https://app.notion.com/p/431da6a3ee2b81078dbefa469639318a); Bearer histórico enriquecido, separado de Boa. Grupos DB: [Os Meister](https://app.notion.com/p/431da6a3ee2b81f4ac86edc635a09fc8), [Herdeiros de Zadok](https://app.notion.com/p/431da6a3ee2b814a9b87f2dec5d4dacc), [Losdor Asgar](https://app.notion.com/p/431da6a3ee2b81d79a6fef5b885af63c), [Caravana Token](https://app.notion.com/p/431da6a3ee2b81b8912bf2aa5d43c465). 11 novos registros verificados por releitura; consultas SQL dirigidas prévias sem homônimos correspondentes nos bancos de destino. 15 páginas existentes atualizadas: Jardim, As existências, Sentien legado, Biblioteca Movente, Vermon, Nicolau Azimuth, Bearer, Syndria, Constância, Yaranaika, Papatuk, Akmeth Trigius, Jacquin Nordem, Tuomi Dupin, Grande Círculo.
- Sem criação de Amarna, Círculo de Ofuá ou Biblioteca dos Meister por evidência insuficiente de identidade/funcionamento; Mor Kazan permanece referência coletiva. Não alterados cadastro Mereen de 99 lugares, regras, propriedades existentes, geometria, produção ou main. O lote de fichas restantes do Bestiário ainda não foi retomado; as cinco novas fichas não contam como revisão das anteriores.

Próxima rodada: retomar inventário individual do Bestiário com controle de cobertura; cruzar Papatuk/Yaranaika/Yukari, grupo da lança alada, Príncipes da Aurora e seus artefatos, Caligo, os relatos do sol falso e de constelações; determinar cidade da Biblioteca Universal por contexto mais amplo do Recap e confrontar outras fontes; aprofundar Amarna, Mor Kazan e Ofuá. Não inferir identidades ou vigência por semelhança. Consolidação contínua.


Controle de retomada: cadastro Mereen blob de251bf42329ab77fb46cd227ff7e4e8807087cf; extensões blob f1165ed099dabf4cc2f1d090d2b5cd39a9e41b69, 19 entradas, 19 IDs únicos. A partir da Varredura 18, somente rodadas manuais conforme decisão autoral; conciliar ambos os checkpoints antes de cada intervenção. Não reativar automação.


# Magnum Opus — Varredura 18 (manual)

10/12/2026. Protocolo exclusivamente manual conforme decisão autoral. Checkpoints 16/17 recuperados do Notion e adicionados ao Git no commit 083cb0f29b62c04f9703415df3b68579116643dc; registros históricos transcritos sem reexecutar rodadas ou auditar integralmente suas escritas. 19 extensões existentes preservadas. Investigação de fronteira temática Iakaré/Ari-Ka-Uè/Papatuk, sem declarar início de ciclo cartográfico completo de Ari-Ka-Uè ou fechamento definitivo de Mereen. Leitura dirigida de 21 páginas Notion de pesquisa e três documentos Drive (lote de 24 fontes, além de controles técnicos).

## Entregas verificadas

- Ari-Ka-Uè, cidade perdida Iakaré e Papatuk: conciliação da transferência protetiva anterior à Tormenta com o relato de civilização ancestral perdida em bolha oceânica e a sociedade contemporânea isolada; não confirmar identidade, continuidade populacional ou local de transferência. Karai ndepokõi = Terra/Jardim no relato cosmogônico, não nova ilha. Língua Iakaré contemporânea independente da originária extinta. A ilha Iakaré legada tem três imagens, sem texto adicional retornado; não inspecionadas visualmente, não fundir. Iakaré culto: Gênesi §32, associação Água/Terra §39, tradição compartilhada §26, sem inferir panteão ou sede. Yaranaika/Iaranaika: ficha legada homônima compartilha descrição, mas morte no relato Jornada #1 não resolve identidade da vítima. Papatuk: visão de Voh’Mun, navio de lança alada (não identificação Armada Lança de Vento), incursões Exército Vermelho não necessariamente mesmo evento.
- Seis páginas Notion atualizadas e relidas (Ari-Ka-Uè, Iakaré cidade, Papatuk, Iakaré culto, A ilha Iakaré, Yaranaika). Git geocultural (entrada 4) commit 2fb72a8b431be3bf5c3b7043c7e4b41efe7651d8; registro Mereen (dois adendos) commit 47f9efbbb1699241f27550c9a03873f2031e8bad. Nenhum novo ID, nenhuma mudança de ocupação, regras, geometria, produção ou main.
- Drive: [Gênesi](https://docs.google.com/document/d/1c9CWRTX28gNMqVxAFxUut6k5WdYilJNv00ioN6eLYgQ/edit), 144 parágrafos retornados, termos relevantes §§26,32,39,142–143; [S.A.M.](https://docs.google.com/document/d/1gaLDMrKPD1uZVwVyzzkDbR_fTTGjiuSzBlGPOrFJmPE/edit), 679 parágrafos, §§39,568,578,677–678; [Recap](https://docs.google.com/document/d/1eFryqjlCasRA-nOQulG7lBM5-Ng3KdkOw902qqCwogs/edit), 1338 parágrafos, busca de Iakaré sem resultado, contexto 1000–1056, 1165–1177 sem nome da cidade da Biblioteca Universal; 102–115 consultados. Não leitura integral. Não houve nova busca na biblioteca nem inspeção de anexos. Recap menciona estadia dos Les Strange, mas não comprova cidade. Não atribuir localização à Biblioteca Universal.

## Fontes Notion — 21 páginas

- [Ari-Ka-Uè](https://app.notion.com/p/669ce5efdff1439fa3aa29cfc6dac6b5)
- [Iakaré cidade](https://app.notion.com/p/431da6a3ee2b811c9a34c9f2c65d7ad0)
- [Iakaré culto](https://app.notion.com/p/425da6a3ee2b811d98aec5a27d2c5123)
- [Yaranaika](https://app.notion.com/p/32f30ccfde7f415c9be35e581738e99d)
- [Yaranaika legado](https://app.notion.com/p/c3469583759344468d17a739ba9e75d5)
- [Tupaguá](https://app.notion.com/p/431da6a3ee2b814886c2d14e3815dd66)
- [A Grande Tribo](https://app.notion.com/p/425da6a3ee2b818483d4d94ec97286fc)
- [Papatuk](https://app.notion.com/p/431da6a3ee2b8194a8fde910cb1282c2)
- [A ilha Iakaré](https://app.notion.com/p/83e1e16b4542429b8674201c28e3dbd9)
- [Cronologia](https://app.notion.com/p/c85507d6b87944be8850c9a92ffea3d8)
- [Cosmogene](https://app.notion.com/p/6adc6eb97778410e80f00f8d4b49f8c0)
- [Protocolo permanente](https://app.notion.com/p/428da6a3ee2b81d19c51f181f9d67162)
- [Tantumá](https://app.notion.com/p/c5ff70f6499c4e278b91315e68f41e52)
- [Mereen — recuperação histórica](https://app.notion.com/p/428da6a3ee2b815d96fbcb89e10f11ce)
- [Floresta de Pedra](https://app.notion.com/p/431da6a3ee2b81b9a551dff062333c0d)
- [A jornada #1](https://app.notion.com/p/233da6a3ee2b80c08728c7621947428e)
- [Linha do tempo GPT](https://app.notion.com/p/425da6a3ee2b819797f2c268129a4d05)
- [Rudá](https://app.notion.com/p/c87e92da9f8c4bb6806aa54af13d31c0)
- [Sábios do Silêncio](https://app.notion.com/p/e16602f9b8494a22bfaefe68740abdd5)
- [Os Papatuk](https://app.notion.com/p/425da6a3ee2b8172b3dcc58544bd1ae9)
- [Linha do tempo](https://app.notion.com/p/1417e1da63254710bdbbe7a530e35091)

Próximo lote: investigar fontes independentes da cidade da Biblioteca Universal, contextos de Lestrange e Meister, retomar o Bestiário individual pendente e alternar arqueologia com pesquisa geocultural global. Manter fronteira de Ari-Ka-Uè como investigação documental até autorização para ciclo cartográfico completo. Não repetir fichas sem nova evidência. Protocolo de retomada: ler os dois checkpoints e verificar hashes antes das escritas. Consolidação manual contínua.


# Magnum Opus — Varredura 19 (manual)

10/12/2026. Diretriz autoral explicitada: não ficar ilhado no Atlas DB. Atlas é prioridade, não limite. Consolidar conhecimento em todos os bancos e páginas pertinentes do Magnum Opus, mesmo quando não houver qualquer vínculo geográfico. Alternar frentes (Populírio/Personagens/Grupos, Bestiário, artefatos/Armazém, Vellum/Metamágicos, Farmacopéia, Cosmogenese/Grimório, Sessões, sistema e catálogo); mapear as bases reais antes de escrever, não criar propriedades ou DBs indiscriminadamente. Pesquisa manual apenas. Não alterar Aurora2 por descobertas exclusivamente enciclopédicas, exceto checkpoint compartilhado.

## Entregas verificadas

- [O grande círculo](https://app.notion.com/p/425da6a3ee2b8157bf24c447c7de81c3): quadro completo dos 14 registros da Lista de Personagens, quatro Gran Meister (Terra/geologia, Fogo/forja, Água/biologia marítima, Ar/história) e dez Meister com especialidades e localidades. Todos os 14 registros individuais foram abertos, cotejados, anotados com vínculo institucional e relidos. Não inferir efetivo atual, hierarquia universal, perícias, domínios ou sede; A borda e A torre não identificadas.
- [Os Meister](https://app.notion.com/p/431da6a3ee2b81f4ac86edc635a09fc8): S.A.M. §§138,142,188 documenta serviços de saúde distribuídos, posição social comparada ao clero, material didático e plano escolar reconhecido pelo Conselho da Estrela. Grande Círculo não fundido com sociedade Meister. [Concílio das Estrelas](https://app.notion.com/p/36011b751d6e42c5a3e393e5a146441e) enriquecido com reconhecimento educacional, preservada decisão autoral das variantes históricas. [Sociedade de Laos Theon](https://app.notion.com/p/432da6a3ee2b81b98148d5f0442a7bb1) criada em Grupos DB após SQL de nomes e pesquisa dirigida sem duplicata; guilda de médicos e enfermeiros, distinta dos Meister, S.A.M. §138. Tipo Organização provisório porque não existe opção Guilda. Sem sede, filiação, riqueza, estatísticas ou vigência contemporânea inferidas.
- [Armazém](https://app.notion.com/p/d6ab1561386347caab52ec108dd20f4e): referência documental colares da sabedoria dos Meister (Coisas que aconteceram); não criar item jogável nem identificar com Colar das 800 preces. [Inventário do Populírio](https://app.notion.com/p/425da6a3ee2b81a0bea9dca9713f5fd0) atualizado. Total 19 páginas existentes substantivas e 1 nova verificadas, todas fora da Atlas DB. Nenhum cadastro territorial alterado, nenhum ID territorial novo; não localizar Biblioteca Universal a partir de título Meister ou Lestrange.

## Cobertura individual — 14 personagens

- [Mason Herzog](https://app.notion.com/p/425da6a3ee2b8199a9ced49dfece8526)
- [Smith Connor](https://app.notion.com/p/425da6a3ee2b81c8a62dfa973a0b98ce)
- [Leto Lumpert](https://app.notion.com/p/425da6a3ee2b81e496f0d450ae6b4dc2)
- [Apolo Sena](https://app.notion.com/p/425da6a3ee2b81d9b8e8d35287a4d35f)
- [Felicia Martinez](https://app.notion.com/p/425da6a3ee2b812c9230f7256baf49ce)
- [Popa Vita](https://app.notion.com/p/425da6a3ee2b81c3bedae69dea95c998)
- [Rosetti Martinelli](https://app.notion.com/p/425da6a3ee2b8182af49c1c6bc164b65)
- [Nagius Walsh](https://app.notion.com/p/425da6a3ee2b81118ce0cc3100ad19f8)
- [Costa Serra](https://app.notion.com/p/425da6a3ee2b81c68acbf6983c6b6cd5)
- [Ceban Moser](https://app.notion.com/p/425da6a3ee2b81c5bc1fdfac6b630d1e)
- [Tuomi Dupin](https://app.notion.com/p/425da6a3ee2b81b1840ae0d99823bba0)
- [Marcus Mayer](https://app.notion.com/p/425da6a3ee2b81d2a358e44562558208)
- [Jon Fournier](https://app.notion.com/p/425da6a3ee2b81f7818fdaa35ffb7129)
- [Mariani Ricci](https://app.notion.com/p/425da6a3ee2b81eeb83fe308301e9e71)

## Fontes e controles complementares

- [Lista de Personagens](https://app.notion.com/p/243da6a3ee2b80679292d5f2550f0f35), 14 linhas Grande Círculo; [S.A.M. Notion](https://app.notion.com/p/243da6a3ee2b8026821cd413e0a5a2c3) e [Drive original](https://docs.google.com/document/d/1gaLDMrKPD1uZVwVyzzkDbR_fTTGjiuSzBlGPOrFJmPE/edit), 679 parágrafos, leitura dirigida §§137–142 e 187–190; [Gênesi Drive](https://docs.google.com/document/d/1c9CWRTX28gNMqVxAFxUut6k5WdYilJNv00ioN6eLYgQ/edit), sem nova correspondência Meister/Lestrange na consulta; [Coisas que aconteceram](https://app.notion.com/p/778743ac46b748f0b9d4f034f447ef6a), [PLOTS#Personagens](https://app.notion.com/p/673933442c31428f898ccd7648a6c5b3), [Akmeth](https://app.notion.com/p/dbee54ffb8354a989b6afcb01644ba49), [Jacquin](https://app.notion.com/p/b560f8adc4394095ba08103d5dae1366), [Artefatos legados](https://app.notion.com/p/0faf660fccd84bf1a76a99ce682f57a6), [Mereen — recuperação histórica](https://app.notion.com/p/428da6a3ee2b815d96fbcb89e10f11ce), [Biblioteca Universal](https://app.notion.com/p/431da6a3ee2b8135aa86ed23dd3224e5), [Onteori](https://app.notion.com/p/896e62efc7b84571bd566e257cd08894), [Grimório](https://app.notion.com/p/e5b047b118ee4ebebe2da4320ec14bf3), [Famílias/Dinastias/Impérios](https://app.notion.com/p/dc05b055900b47f58ce7e3b84ebd28ea), [Material organizando](https://app.notion.com/p/243da6a3ee2b8032baa9fe6f0deb1f15), [O Pôr do Sol](https://app.notion.com/p/431da6a3ee2b81eda5e9d3de08d438ad), [Populírio](https://app.notion.com/p/414da6a3ee2b80eb8d43decbce837e77), [Magnum Opus](https://app.notion.com/p/413da6a3ee2b80dc8246f73efbf49280), [Vellum](https://app.notion.com/p/422da6a3ee2b8088b035f941902fc485), [Farmacopéia](https://app.notion.com/p/41dda6a3ee2b8069a433e2cddcec66ab), [Cosmogenese](https://app.notion.com/p/41dda6a3ee2b80559ad5d3f006496df4). Leituras dirigidas em lotes; as últimas duas páginas não retornaram corpo textual utilizável, não declarar vazias; Vellum aponta Metamágicos. Sessões DB identificado no menu raiz; não inventariado.

Próxima rodada: investigar Farmacopéia, Vellum/Metamágicos e os bancos reais de itens, habilidades e sessões, recuperar práticas de saúde, flora, remédios e materiais sem homologar mecânica sem evidência. Alternar com Bestiário individual e regiões ainda pouco trabalhadas. Lestrange, A borda, A torre e cidade da Biblioteca Universal permanecem pendentes. Sem nova inspeção visual ou biblioteca; sem alteração de geometria, regras, produção ou main. Operação manual contínua.


# Magnum Opus — Varredura 20 (manual)

10/12/2026. Frente Farmacopéia, Vellum, Bestiário, personagens, catálogo, sessões e Atlas. Checkpoints 19 conferidos antes das escritas. Fontes consultadas em lotes dirigidos. Farmacopéia e Cosmogenese retornaram explicitamente blank-page; a primeira recebeu núcleo documental; a segunda permanece pendente. Sessões DB consultada (1 registro, sem paginação: Sessão #01, 01/12/2026); não confundir com o acervo narrativo de campanhas antigas ou declarar todas as sessões inventariadas.

## Entregas verificadas

- Farmacopéia: nosologia ficcional (fibromialgia carne/planta, cálculo muscular carne/pedra, cristalização renal associada ao sapo de cristal, parasitismo de Ancivormes, corrosão do circuito mágico por Rukhs errantes); materiais (lasca de árvore pedra, lenço de Malkovich, essência espectral, vermes mágicos); instituições, ofícios, ferramentas e remissões ao catálogo. Não confundir fibromialgia real com nome ficcional, não inferir tratamentos, doses, regras ou eficácia. Armazém, Kamarin (fibrose-muscular distinta), Ancivorme, Poção de cura (conversão D&D pendente) e Sessão #01 atualizados; sem divulgar segredos do mestre na página de sessão.
- Novo Sapo de cristal no Bestiário DB: busca dirigida por sapo/rã/árvore não encontrou duplicata nominal; Gênesi e S.A.M. §594 dão identidade e efeito ficcional, sem habitat, domínio, natureza ou estatísticas preenchidos. Não igualar Sapo flamejante. Vellum e Metamágicos: 100 ideias em seis famílias, auditoria de linguagem/compatibilidade, nenhuma habilidade homologada. Registro original preservado. Total 11 páginas substantivas (10 atualizadas, 1 nova), todas relidas; 9 fora da Atlas DB.
- Biblioteca Universal: Recap §979 (13/09/2022) identifica Delphi na chegada ao hospital; §§1039–1049 e 1073–1074 (11/10/2022) retomam chegada, hospital, Meister, Biblioteca Universal e prefeitura. Delphi candidata forte histórica, não identificação expressa no trecho da biblioteca. Sideseason #01 nomeia Biblioteca de Delphi e Biblioteca Central (pagoda de sete andares); equivalência não comprovada. Nota em Notion e extensões Git, commit d257d573130857b2b8fdac4a1d398e892b23648f. Delphi: adendo de saúde e campanha em Notion e cadastro Mereen, commit b873977dfb44ca5bc939a66bf9104cb11a78582b. Nenhuma posição, território novo, geometria ou funcionamento atual atribuído.

## Páginas substantivas escritas e relidas (11)

- [Farmacopéia](https://app.notion.com/p/41dda6a3ee2b8069a433e2cddcec66ab)
- [Metamágicos](https://app.notion.com/p/422da6a3ee2b804b88e7fdf23acad59d)
- [Vellum](https://app.notion.com/p/422da6a3ee2b8088b035f941902fc485)
- [Ancivorme](https://app.notion.com/p/425da6a3ee2b81b18ca5e1e0a4c7aa20)
- [Kamarin](https://app.notion.com/p/425da6a3ee2b8130857cf53c4dfbddda)
- [Armazém](https://app.notion.com/p/d6ab1561386347caab52ec108dd20f4e)
- [Sessão #01](https://app.notion.com/p/42bda6a3ee2b802f831adb0dde3ef298)
- [Poção de cura (D&D)](https://app.notion.com/p/427da6a3ee2b812cad3ac82eb910772a)
- [Sapo de cristal](https://app.notion.com/p/432da6a3ee2b8172ac0cfa54a0cb18a0)
- [Biblioteca Universal](https://app.notion.com/p/431da6a3ee2b8135aa86ed23dd3224e5)
- [Delphi](https://app.notion.com/p/431da6a3ee2b814684baee4f62dd54ec)

## Fontes e controles complementares

- [Gênesi](https://app.notion.com/p/243da6a3ee2b807984bdf1c9951a7703)
- [Jornal de Mereen #2 / Anotações aleatórias](https://app.notion.com/p/229da6a3ee2b8052b1c0d04d5aafed43)
- [Sideseason #01](https://app.notion.com/p/279da6a3ee2b804496faeb3c0c8025d4)
- [Dossiê de canonização Sessão 01](https://app.notion.com/p/42bda6a3ee2b815e9a0aecaf7a4d4e2f)
- [Herbal Enrijecido](https://app.notion.com/p/431da6a3ee2b8155a7afd38aa2c7c451)
- [As'Mohan](https://app.notion.com/p/431da6a3ee2b81d683d8deecf3deb522)
- [Rukh errante](https://app.notion.com/p/425da6a3ee2b8188a1b0d241af8fcb6c)
- [Sapo flamejante](https://app.notion.com/p/57c1f8e23c1242cd87c534ba08044a3d)
- [Kit de herbalista](https://app.notion.com/p/427da6a3ee2b812baf9fdd61299edb26)
- [Kit de alquimista](https://app.notion.com/p/427da6a3ee2b810181d3f71e82a79acf)
- [Estojo de venenos](https://app.notion.com/p/427da6a3ee2b817f9af0cc9675868095)
- [Fogo alquímico](https://app.notion.com/p/427da6a3ee2b81b79873edf0e87aaee3)
- [Estrutura das fichas](https://app.notion.com/p/28eda6a3ee2b80a3ac67fa045662cba5)
- [Sistema](https://app.notion.com/p/616b4dee46aa4ccfb0adb17dfc23ba1f)
- [O Bruxo - Sistema](https://app.notion.com/p/288da6a3ee2b8032acffcd9def848cbe)
- [Necromancia](https://app.notion.com/p/429da6a3ee2b81ccb140cd2cfd603337)
- [Cosmogenese (página em branco)](https://app.notion.com/p/41dda6a3ee2b80559ad5d3f006496df4)
- [Recap Drive](https://docs.google.com/document/d/1eFryqjlCasRA-nOQulG7lBM5-Ng3KdkOw902qqCwogs/edit), 1338 parágrafos retornados, leitura dirigida de §§974–986,1038–1049,1067–1080 e buscas de medicina.
- [S.A.M. Drive](https://docs.google.com/document/d/1gaLDMrKPD1uZVwVyzzkDbR_fTTGjiuSzBlGPOrFJmPE/edit), 679 parágrafos retornados, §§589–596 e buscas de medicina. Não leitura integral. Catálogo DB collection://427da6a3-ee2b-8158-91c4-000b6044bf3d consulta dirigida nominal, Bestiário DB busca de sapo e vermes, Sessões DB consulta integral dos registros ativos (1). Não houve busca nova na biblioteca nem inspeção visual de anexos.

Próxima rodada: iniciar Cosmogenese com referências canônicas (sem duplicar Cosmogene), recuperar nomes/descrições de flora, doenças e materiais de fontes independentes, auditar mais fichas do catálogo e Bestiário, retomar distribuição geocultural global. Explorar Sideseason #01 para personagens e artefatos, mantendo segredos em dossiês apropriados. Não forçar novos IDs nem resolver identidades por similaridade. Sem alterações de regras, banco de produção ou merge. Operação manual, multibancos, contínua.


# Magnum Opus — Varredura 21 (manual)

10/12/2026. Checkpoints 20 coincidentes antes das escritas. Frente Cosmogenese, Populírio, Armazém, Bestiário, acervo de sessões e Atlas. Cosmogenese retornou blank-page; estruturada como índice das fontes vigentes, sem substituir Cosmogene. Banco legado Sessões (collection://234da6a3-ee2b-8086-8428-000b4aec1146): 10 registros ativos, sem paginação; Pré #01/#02, EP#01–06, Teste de modelo, Sideseason #01. Quatro páginas de sessão abertas individualmente (Sideseason, EP01, EP02, EP03); leitura dirigida de EP03, não inventário integral dos corpos restantes. Datas são de mesa, não diegéticas.

## Entregas verificadas

- Cosmogenese: índice de seis existências, percepção, filtros, capacidades, vida/morte, ascensão e fontes vigentes. Conceitos: distinção entre cinco tipos e cinco formas de magia legados, sem homologar escolas ou mecânica. Florilégio, Materálio, Omnifiode, Colegiato, Bricabraque são nomes no Hino do Trato, não DBs existentes comprovados.
- Criados dois NPCs, Xin Kuxai Sheng e Jaques, e organização Malkovich Enterprises (Tipo Organização provisório), após buscas e SQL nominal sem duplicatas. Malkovich e Sideseason atualizados com vínculos, dívida de essência espectral, lenço de família, caixas de pássaros que registram conversas; Armazém recebeu referências, sem IDs mecânicos. EP02 registra cristal que pisca em forma de espada e drone recuperado, sem afirmar inventário presente. Marian morto e medalhão são notícia/rumor; não igualar a Marian Martin; Olavo mago das estrelas não igualado a Olavo de Carvalho. Volocum da Sideseason, Volodum/Volocum cavaleiro e Volundu lobo de EP03, bem como os resumos internos divergentes, não fundidos com Volokum. Worg permanece relato de Malkovich. Inventário Bestiário atualizado, sem criar espécies ambíguas.
- Novo [Bota Brilhante](https://app.notion.com/p/432da6a3ee2b817bb5adf54c250f77d2), atlas-bota-brilhante, Estrutura, estabelecimento citado em campanha, descrições divergentes boteco/refinado; não duplicar, atribuir território/plano ou coordenadas. Biblioteca de Delphi no mesmo episódio é pista, não localização expressa. Baixada não individualizada. Extensões Git commit a5d72da0ba968db2ce58257d2ea310d9b8fb3b80, 20 entradas (19+1). Nenhuma alteração do cadastro Mereen ou geocultural.
- 10 páginas substantivas, 6 atualizadas e 4 criadas, relidas; 9 fora de Atlas DB. Sem alterar regras, segredos, geometria, produção ou merge.

## Páginas escritas e verificadas

- [Cosmogenese](https://app.notion.com/p/41dda6a3ee2b80559ad5d3f006496df4)
- [Malkovich](https://app.notion.com/p/425da6a3ee2b81e59698da4ecc288a6c)
- [Sideseason #01](https://app.notion.com/p/279da6a3ee2b804496faeb3c0c8025d4)
- [Armazém](https://app.notion.com/p/d6ab1561386347caab52ec108dd20f4e)
- [Conceitos](https://app.notion.com/p/cef9af9f796746649db50744cc9ad7a2)
- [Inventário do Bestiário](https://app.notion.com/p/425da6a3ee2b818380f5c6b4fc937c74)
- [Xin Kuxai Sheng](https://app.notion.com/p/432da6a3ee2b8168b3f6fd80560847fd)
- [Jaques](https://app.notion.com/p/432da6a3ee2b81f88537d3deba2b1030)
- [Malkovich Enterprises](https://app.notion.com/p/432da6a3ee2b8149b9ebc46424f08290)
- [Bota Brilhante](https://app.notion.com/p/432da6a3ee2b817bb5adf54c250f77d2)

## Fontes e controles complementares

- [Cosmogene](https://app.notion.com/p/6adc6eb97778410e80f00f8d4b49f8c0)
- [Cronologia](https://app.notion.com/p/c85507d6b87944be8850c9a92ffea3d8)
- [Panteão](https://app.notion.com/p/2bd88ffd34534e318f9647ca29ac8977)
- [Ascenção](https://app.notion.com/p/47c09f0cedf34ef3a928efc99f19d42a)
- [Trindade do Ser](https://app.notion.com/p/28fda6a3ee2b8087aea1c213043a4cf6)
- [EP#01](https://app.notion.com/p/236da6a3ee2b80219433c468a5dd6298)
- [EP#02](https://app.notion.com/p/236da6a3ee2b8011b46ae850276ed693)
- [EP#03](https://app.notion.com/p/236da6a3ee2b805b8200f50cc494bceb)
- [Marian Martin](https://app.notion.com/p/425da6a3ee2b813f984ffabb1e7c1016)
- [Marian Martin (legado)](https://app.notion.com/p/711c13c86db8451784ee08f21b04f577)
- [Olavo de Carvalho](https://app.notion.com/p/f671b88aacae43e696b253004cbfcd71)
- [Lista de Personagens](https://app.notion.com/p/243da6a3ee2b80679292d5f2550f0f35)

Busca dirigida Library/conversa (Bota Brilhante/Malkovich, Xin Kuxai Sheng/Jaques, Volundu/Volocum) retornou referências de Arsenal sem confirmação útil; não inspeção integral. Nenhuma nova leitura Drive nem inspeção de anexos visuais. Próxima rodada: recuperar seis corpos restantes do banco de sessões legado, aprofundar artefatos e técnicas com evidência, seguir Bestiário e flora, e alternar geocultura global. Não repetir fontes sem necessidade. Operação exclusivamente manual e multibancos.


# Magnum Opus — Varredura 22 (manual)

10/12/2026. Checkpoints 21 coincidentes. Seis páginas restantes do banco legado de sessões abertas, total 10/10 páginas consultadas, não leitura integral de transcrições nem inspeção visual. EP06 sem corpo retornado; EP04 e EP05 breves. Teste de modelo, CHARGEN #2 e Gemini #2 são versões da mesma sessão. CHARGEN #2 inclui fala de mesa transcrita «A gente tá em The Dark. The Dark»; mais forte que grafia Deadark do resumo. Datas de mesa não diegéticas.

## Entregas verificadas

- Criados 5 personagens (Kion PJ, Janete, Claudinei, Abismonth, Abu NPCs) e O Pessoal em Grupos DB (Tipo Grupo provisório), após SQL nominal e busca de variantes. Janete e Claudinei têm detalhes de BUILD MATERIAL, distinguidos de eventos jogados. Abismonth emerge da espada negra em EP01; estrela espada do Guerreiro em BUILD MATERIAL; Zarek/guardião é proposta alternativa, não identidade comprovada. Abismonth (base) recebeu nota de estado. Não criar Zanin, Filipe ou Susurro do Vento com dados de planejamento sem corroboração; Filipe não fundido com Felipe Spinoza/Fernandes nem parentesco Rudá/Yaranaika homologado.
- The Dark criado como referência Localidade (atlas-the-dark), nome documental apoiado por fala transcrita, Deadark variante. Lightspot, Citadela de Cristal, Labirinto de Cristal Negro e peitoral do Grande Guardião não individualizados como locais confirmados. Deserto de Cristal atual (Spiritus) não equiparado ao deserto de 2025. Sincronização Git extensões commits 62b6f1d60b3a59f2b208a9d16bdd8365941974be e 9e20871dd5f6b5e85dec4dfb931d82c5c12d2863. 21 entradas, 1 nova; nenhuma coordenada, plano, território, geometria atribuída. Cadastro Mereen e geocultural preservados.
- Armazém: espada negra/de ébano, lâmina de prata, cristais que assumem forma, drones/cápsulas e peitoral, sem IDs jogáveis. Bestiário: criatura cristalina, gosma negra, Pagem, touro, objetos animados, Carlinhos e Abu, sem fusão com entidades existentes. Pré01 e Teste de modelo com índice de continuidade. 13 páginas substantivas (7 novas, 6 atualizadas), relidas; 11 fora de Atlas DB. Corrigida remissão de Abu ao Teste de modelo e relida. Sem regras, produção, main ou automação.

## Sessões pendentes abertas (6)

- [Pré #01](https://app.notion.com/p/236da6a3ee2b8004a1dadaa8816cf573)
- [Pré #02](https://app.notion.com/p/236da6a3ee2b8038b04eee16413cdf9d)
- [#EP04](https://app.notion.com/p/28ada6a3ee2b80089857e6032b3c2711)
- [#EP05](https://app.notion.com/p/291da6a3ee2b8069ad84db429e2312e2)
- [EP#06 (sem corpo retornado)](https://app.notion.com/p/29fda6a3ee2b803d8548c733b206dc20)
- [Teste de modelo](https://app.notion.com/p/27bda6a3ee2b8085a8cef5781246c2c4)

## Novas fichas (7)

- [Kion](https://app.notion.com/p/432da6a3ee2b81aa80c2caafe0e6e548)
- [Janete](https://app.notion.com/p/432da6a3ee2b810e92d4ffb8a31da93d)
- [Claudinei](https://app.notion.com/p/432da6a3ee2b813c9c30cf0fa54314b3)
- [Abismonth](https://app.notion.com/p/432da6a3ee2b810a8a6af8a21a9c0dab)
- [Abu](https://app.notion.com/p/432da6a3ee2b81b99edad6a1b169d1a3)
- [O Pessoal](https://app.notion.com/p/432da6a3ee2b8184a3bde9d4e21140c2)
- [The Dark](https://app.notion.com/p/432da6a3ee2b81d3856eeb0423fc9ac9)

## Páginas existentes enriquecidas (6)

- [Abismonth (base)](https://app.notion.com/p/219da6a3ee2b80059734db4b7982bd9a)
- [Pré #01](https://app.notion.com/p/236da6a3ee2b8004a1dadaa8816cf573)
- [Teste de modelo](https://app.notion.com/p/27bda6a3ee2b8085a8cef5781246c2c4)
- [Armazém](https://app.notion.com/p/d6ab1561386347caab52ec108dd20f4e)
- [Inventário do Bestiário](https://app.notion.com/p/425da6a3ee2b818380f5c6b4fc937c74)
- [Deserto de Cristal](https://app.notion.com/p/431da6a3ee2b81628f37c7d902cef3ea)

## Fontes complementares (leituras dirigidas)

- [BUILD MATERIAL](https://app.notion.com/p/212da6a3ee2b808f8b65ee8214692460)
- [CHARGEN #2](https://app.notion.com/p/236da6a3ee2b819b92a0e7b2cb7cfa25)
- [Gemini #2](https://app.notion.com/p/236da6a3ee2b81beacdeeb84207473b2)
- [EP#01](https://app.notion.com/p/236da6a3ee2b80219433c468a5dd6298)
- [Abudonga (falso positivo nominal)](https://app.notion.com/p/c818ddb933504b3e83ec2bba496007cf)
- [Cantos da Lua (repertório de desenvolvimento)](https://app.notion.com/p/21ada6a3ee2b8090b724f27dee6b7b30)
- [Felipe Spinoza](https://app.notion.com/p/425da6a3ee2b8165971af58c9255067e)
- [Felipe Fernandes](https://app.notion.com/p/425da6a3ee2b81fe8508edc7428e4fdd)
- [Rudá](https://app.notion.com/p/c87e92da9f8c4bb6806aa54af13d31c0)
- [Yaranaika](https://app.notion.com/p/32f30ccfde7f415c9be35e581738e99d)

Não houve nova consulta Drive ou Library, nem leitura dos arquivos anexados/inspeção visual. Próxima rodada: alternar para geocultura global, por exemplo Abudonga/Dongi e Tobokata, cruzar nomes de territórios com Populírio, Bestiário, fontes independentes e material linguístico. Recuperar flora e materiais quando documentados. Manter candidatos estelares e religiosos como hipóteses até nova evidência. Operação exclusivamente manual e multibancos.


# Magnum Opus — Varredura 23 (manual)

10/12/2026. Checkpoints 22 coincidentes. Frente geocultura austral, linguística, cultura material e Populírio. Consultas SQL/rows bloqueadas pela cota compartilhada Notion, substituídas por visualizações paginadas, sem cursor restante: Grupos 193, Personagens 533, Bestiário 148, Atlas 161 registros antes das novas fichas. Busca de variantes de Abudonga/Albudonga, Dongi, Tobokata/Botokata/Tobata, Nairóbi e falares nos campos retornados: zero correspondências nos três primeiros bancos, cinco no Atlas. Não confundir busca de propriedades com leitura integral dos corpos. Lista de Personagens recuperou Masamoa — Os nairóbi; PLOTS#Personagens registra Os nairóbi (tribal), sem nomear Masamoa. Não criar organização ou inferir residência, etnia uniforme, idioma individual ou filiação. Ficha e região atualizadas.

## Entregas verificadas

- Três novos lugares com relações Território (não subitens): Porto Tobata (atlas-porto-tobata, Localidade, Corpus, território imediato Tobata 8.1; macro 8); Deserto Dongi (atlas-deserto-dongi, Formação, Corpus, Dongi Continental 9.1; macro 9); Dongi-Aba (atlas-dongi-aba, Localidade, Corpus, Abudonga 9, região não confirmada). Tipos Localidade/Formação editoriais; sem afirmar capital, porto construído, governo, posição, ocupação ou dados econômicos. [Extensões](https://github.com/lucianoabracadabra-png/Aurora2/commit/6d901e1aa3686d03806e97365a040ae02c8ed044), 24 entradas (21+3). Não promover entrepostos Katan, Elbar, Basu e Nairóbi a portos individuais nomeados.
- Geocultura: notas em seis entradas (8,8.1,9,9.1,9.2,7.4) preservando campos estruturados e geometria, sincronizadas no [cadastro geocultural](https://github.com/lucianoabracadabra-png/Aurora2/commit/86599bcbe5c2409c8970d683a44c0eb82cdf2aa2). Botokata distinto de Tobokata; Tokamey, Bomatan, Akobo (contato, sem exemplos próprios de nome); Dongalin, Kahakaka, Ogoron. Exemplos onomásticos do JSON 23/11 tratados como referências de desenvolvimento, não pessoas, idioma construído ou prova de origem. Seis especialidades e produtos de Tobokata, cinco especialidades de Dongi Continental e cinco das Terras Setentrionais recuperados no documento 19/11; Armazém e Farmacopéia enriquecidos sem receitas, flora nominal, preços ou níveis inventados. Masamoa e Inventário Populírio atualizados. 13 páginas substantivas relidas (3 novas, 10 atualizadas), 4 fora da Atlas DB.

## Páginas escritas e verificadas

- [Porto Tobata](https://app.notion.com/p/432da6a3ee2b813d8613c6c32cf02883)
- [Deserto Dongi](https://app.notion.com/p/432da6a3ee2b81b7a023d1c9195f4ba9)
- [Dongi-Aba](https://app.notion.com/p/432da6a3ee2b8192991cd355bdc6a093)
- [Tobokata](https://app.notion.com/p/b42e25a2e7b641258aef7946f56626b2)
- [Tobata](https://app.notion.com/p/431da6a3ee2b8133853bd0e6f470d917)
- [Abudonga](https://app.notion.com/p/c818ddb933504b3e83ec2bba496007cf)
- [Dongi Continental](https://app.notion.com/p/431da6a3ee2b81a68b2cd31f6e3586cf)
- [Terras Setentrionais](https://app.notion.com/p/431da6a3ee2b817a8f4be4cdc62ee7d3)
- [Masamoa](https://app.notion.com/p/3acb6e10078446b9aa6b006644ac1ea2)
- [Nairóbi](https://app.notion.com/p/431da6a3ee2b81a48cfef353b08b045d)
- [Armazém](https://app.notion.com/p/d6ab1561386347caab52ec108dd20f4e)
- [Farmacopéia](https://app.notion.com/p/41dda6a3ee2b8069a433e2cddcec66ab)
- [Inventário do Populírio](https://app.notion.com/p/425da6a3ee2b81a0bea9dca9713f5fd0)

## Fontes e controles

- [Atlas](https://app.notion.com/p/81c50b750edd4824867c83c0af53c5b6), [Estrutura das fichas](https://app.notion.com/p/28eda6a3ee2b80a3ac67fa045662cba5), [Lista de Personagens](https://app.notion.com/p/243da6a3ee2b80679292d5f2550f0f35), [PLOTS#Personagens](https://app.notion.com/p/673933442c31428f898ccd7648a6c5b3), [Ma'Isha](https://app.notion.com/p/558968f90ade4084be55a7384ec41c1c), [Populírio](https://app.notion.com/p/414da6a3ee2b80eb8d43decbce837e77), [Conceitos de personagens](https://app.notion.com/p/429da6a3ee2b814393c2ef975eb655eb), [S.A.M. Drive](https://docs.google.com/document/d/1gaLDMrKPD1uZVwVyzzkDbR_fTTGjiuSzBlGPOrFJmPE/edit) busca dirigida sem correspondência aos termos. [atlasMereenData.ts](https://github.com/lucianoabracadabra-png/Aurora2/blob/atlas-consolidation-cycle-07/src/data/atlasMereenData.ts) leitura dirigida.
- Biblioteca: Atlas_Geocultural_Mereen.docx (19/11/2026, library_file_id libfile_089002045d9081918e44a2fc92d93d32, seção 8 linhas 409–428, seção 9 contexto recuperado); atlas_geocultural_linguistico_mereen_v2.json (23/11/2026, library_file_id libfile_f7874358a8e081919fc37d17121cb7c8, Botokata/Dongalin; Tokamey 1296–1317, Bomatan 1348–1369, Akobo 1395–1416 e contexto Kahakaka/Ogoron). Fontes relacionadas de desenvolvimento, não testemunhos históricos independentes. Nenhuma inspeção visual.

Próxima rodada: explorar Zimun e a diáspora Amuthine/Planaltos de Amuth e referências às geleiras, Rota Perdida e Fogo de Zimun; cruzar a Biblioteca e documentos autorais, com atenção a Grupos, Personagens e Bestiário. Não cadastrar lugares apenas por semelhança ou expandir geometrias. Manter alternância multibancos e retomar fichas individuais pendentes. Cadastro Mereen intacto; sem regras, produção, main ou automação.


## Varredura 24 — retomada manual v3 (10/12/2026)

- Último checkpoint recuperado: Varredura 23, confirmado no Notion Ciclo 07. Pesquisa dirigida a Zimun/Amuthine, Atlas, Bag’Batè, Ma’Isha e fichas Mashid/Mashid Van Dyke. Zimun e Bag’Batè enriquecidos no Notion: Geleiras Amuthine, Rota Perdida, Fogo de Zimun e Planaltos de Amuth são referências documentais; nenhum novo ID, tipo, geometria ou estado de ocupação publicado. Tradição Amuthina não é simples Bagi arcaico; exemplos nominais não provam biografia. Mashid Van Dyke recebeu ressalva geolinguística.
- BUILD MATERIAL: dois conceitos autorais novos, [Cidade dos monges](https://app.notion.com/p/432da6a3ee2b812e940cf476aca0fe79) e [Hidra](https://app.notion.com/p/432da6a3ee2b81f39600ede8d5262fc3). Premissas preservadas e hipótese Corpus/Alma/Fluxo separada; nenhum cadastro canônico ou regra nova.
- Fontes Notion: [Atlas](https://app.notion.com/p/81c50b750edd4824867c83c0af53c5b6), [Zimun](https://app.notion.com/p/8acc5b79bfdc4be5ad0fc5a077a70769), [Bag’Batè](https://app.notion.com/p/431da6a3ee2b811fad5bf633fc35c00a), [Mashid](https://app.notion.com/p/a0c6e5be02cb46bbb1fbc9ef9027b690), Cosmogene, Trindade do Ser, Necromancia. 2 novos documentos e 3 páginas enriquecidas, sem warnings de escrita. Não houve inventário integral, leitura Drive ou inspeção visual. Próximo: verificar cadastro de quatro referências geográficas, cruzar fontes Drive e linguísticas, cadastrar apenas após conferir IDs e sincronizar; retomar Bestiário/Populírio e materiais. Sem merge, produção, regras ou automação.


## Continuidade manual — Varreduras 25 em diante

Os checkpoints subsequentes foram separados em arquivos próprios para preservar o histórico. Ver [Varredura 25](MAGNUM_OPUS_RESEARCH_25.md) e [Varredura 26](MAGNUM_OPUS_RESEARCH_26.md). O registro de trabalho no Notion Ciclo 07 permanece como índice consolidado. A operação é manual, multibancos, sem merge automático.
