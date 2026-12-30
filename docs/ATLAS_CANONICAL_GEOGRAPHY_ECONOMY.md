## Ciclo 07 — aprofundamento e definição canônica | 09/12/2026

Esta seção prevalece sobre a metodologia de hipóteses e sobre os campos de desenvolvimento editorial descritos anteriormente nesta página. O objetivo do Atlas é sustentar a futura Wiki, começando pela cartografia. A Wiki não publica hipóteses: publica definições vigentes e estados históricos. Campos ainda não desenvolvidos permanecem nulos; o histórico de autoria e revisões fica fora da narrativa do mundo. Uma mudança de regra editorial não inventa um acontecimento histórico. As definições novas deste ciclo são registradas como decisões editoriais de desenvolvimento, não atribuídas retroativamente ao autor.

### Confronto cronológico das conversas

| Data | Decisão mais recente aplicável |
| --- | --- |
| 19/11 | Dez macrorregiões geoculturais; não confundir com Estados nem continentes físicos. |
| 23/11 | Origem de povos e costumes prevalece sobre semelhança sonora. |
| 26/11 | Spiritus sobrepõe-se ao Corpus, distâncias não necessariamente correspondentes (até 10×); mapas por plano. |
| 30/11 | Preservar os mapas-base, zoom, legendas e rotas como camadas. |
| 01/12 | Sete regiões internas, distribuição de sobreviventes aprovada como base, 12 modelos de poder das casas, oito renomeações editoriais. |
| 01/12 | Ficha de QG próxima à personagem, Core limita qualidade, geografia limita tamanho, perícias advêm das instalações; capilaridade pertence à organização. |
| 03/12 08h13 | Referência editorial: 1 ouro = R$100, 1 prata = R$1, 1 cobre = R$0,01; portanto 1 ouro = 100 prata = 10.000 cobre. Não equivale a moeda terrestre no cenário. |
| 03/12 08h29 | Herbalismo 3 não oferece normalmente erva 5; inflação estrutural pública e limites por qualidade. |
| 03/12 10h27 | Região → cidade → estrutura, reaproveitar QG para lojas e guildas, cálculo mental simples e calculadora consistente. |
| 03/12 13h46 | Tier urbano 1–5: superado pela decisão posterior. |
| 03/12 15h12 | População e infraestrutura independentes 1–7; capacidades territoriais 1–7; 5 grande, 6 excepcional, 7 quase místico. Economia cumulativa. Escala global em km. Ruptura do T3 em civil 1537, filtro persiste, Tormenta vigente. |
| 09/12 | Línguas primordiais extintas no primeiro filtro; ancestrais extintas até o terceiro; comuns regionais e dialetos. Separar registro burocrático de língua genealógica. |
| 09/12 | Canonização como desenvolvimento ativo: não exibir hipótese; separar história, definição corrente e lacunas. |

### Cadastro geográfico unificado

[Registro estruturado Mereen v1](https://github.com/lucianoabracadabra-png/Aurora2/blob/atlas-consolidation-cycle-07/src/data/mereenCanonicalRegister.v1.json) preserva 50 IDs, 38 linhas históricas, 12 complementares, 7 regiões, 43 coordenadas nativas (mapa mereen_arikaue 1448×1086) e 7 registros de localização relativa. Verificação por ponto em polígono (regra par-ímpar) em geometria vetorial existente: 43/43 dentro da terra de Mereen, 43/43 dentro da área regional atribuída, 43 coordenadas distintas, nenhuma divergência de status entre registros históricos e âncoras. Não comprova escala geodésica, relevo ou transformação entre mapas. Seis referências cartográficas não recebem estado de ocupação urbano. Os mapas históricos permanecem separados.

| Região | Ativas | Reocupadas | Ruínas | Abandonadas | Referências |
| --- | --- | --- | --- | --- | --- |
| Vermon | Vermon | — | Eudora, Keipu | Elami, Semona | — |
| Montanha Vermelha | Syndria, Kana, Portel | Lasos | Baogum, Vigia Alta, Porta Baixa | — | — |
| Delphi | As'Mohan | Delphi, Onteori | Gresta, Belierge, Ziore | Pansar | Travessa |
| Évora | Bristol | Haran | — | Aramoor, Azimar, Tokau | Confluência de Évora, Ermida das Raízes, Évora, Comonare |
| Moth | Naseth | Elasim, Parsir | Marrakati, Lamorra, Kotor, Tuscam | Borsat | Vulcão de Moth |
| Papatuk | Papatuk | — | — | Taipó | — |
| Três Estrelas | Kirin, Torin, Basin | — | — | — | — |

As sete entidades sem posição não aparecem como marcadores especulativos no cadastro novo. Iakaré é cidade perdida no oceano de Mereen; Khal Doren é cidade-estado pré-Tormenta; Marfél localidade de artefatos; Floresta de Pedra ao norte de Moth, vinculada a Tuscam e próxima a Papatuk; Grande Rachadura e Montanha de Kanta são formações registradas; Jardins de Aran em mar profundo bem ao sul de Parsir. Posição absoluta fica nula enquanto não definida. Teste das antigas propostas: todos os sete respeitam o meio terra/mar indicado, mas Grande Rachadura (1080,465) cai em Delphi, e não no Cinturão da Montanha Vermelha; Floresta de Pedra (280,600) cai em Papatuk, não em Moth. Não canonizar apenas por encaixe geométrico.

### Modelo espacial prioritário

Mereen é continente inteiro, não cidade nem único país. Camada física: mundo/plano → continente → região geográfica → localidade → estrutura → instalação. Camadas paralelas: biomas e bacias, zonas culturais/idiomas, jurisdições políticas, organizações e circuitos comerciais. Uma jurisdição pode atravessar regiões; uma região não implica um governante. Uma formação natural é entidade geográfica, não cidade. Mapas têm ID, plano, unidade, dimensões, sistema de coordenadas, escala e versão. Nomes/IDs independem da geometria. Pontos, polígonos e linhas representam fenômenos distintos: cidade, floresta e rio não são a mesma classe. Um ponto de referência de área não é seu perímetro. Para o mapa regional preservar 1 km/unidade vigente como calibração de trabalho; mapa-múndi 24 km/unidade. Ainda falta registrar pontos de controle comuns, norte, transformação entre imagens, verificação de distâncias e áreas; não extrapolar escala a outros mapas. Spiritus requer registro próprio. Antes de publicar, conferir topografia simulada, bacias, drenagem e rede de transporte contra geografia autoral.

### Ficha de cidade e economia — contrato integrado

A cidade é a intersecção entre geografia (recursos e acesso), política (controle e autorização), sociedade (mão de obra, culturas e demanda) e economia (produção, mercado, circulação e oferta). Não converter produção geral automaticamente em preços. Cinco eixos de capacidade — produção, mercado, conectividade, resiliência, capital — permanecem 1–7. Definição editorial deste ciclo: adotar os valores de 7 regiões e 17 centros já presentes no ciclo 06 em vez de criar novos números; população e infraestrutura por tiers independentes; valores não são contagem censitária nem aprovação individual anterior. Localidade sem perfil não recebe zeros.

| Campo | Região | Cidade | Estrutura |
| --- | --- | --- | --- |
| Recursos | ocorrência e exploração | acesso e abastecimento | estoque e insumos |
| Capacidade | vocações e rede | serviços por ramo | instalações, operadores e especialização |
| Política | jurisdição e concessões | autoridades, leis, taxas e restrições | proprietário, licença, condições comerciais |
| Mercado | importações/exportações | demanda, oferta, encomendas | inventário e serviços |
| Preços | pressão marginal geral e por categoria | pressão marginal adicional geral e por categoria | pressão marginal adicional geral e por categoria |
| Infraestrutura | vias, portos, água e riscos | tier independente da população | Core Q, espaço T/G, qualidade das instalações |
| Temporalidade | eventos e validade | reconstrução e ocupação | operação e integridade |

Cada perfil urbano contém nome/ID, região, posição, ocupação, população exata ou tier, infraestrutura, funções, categoria administrativa, autoridades e relações, cinco eixos econômicos, serviço por categoria, importação/estoque/produção, defaultPricePressure e pricePressureByCategory. Pressões ainda não preenchidas são nulas, nunca 4 automaticamente. Política é entidade própria: jurisdição, ator, tipo de controle (governo, concessão, influência econômica, monopólio, proteção), atividade/território afetado, datas de vigência. Casa nobre pode controlar um ramo sem governar cidade. Confederação das Três Estrelas é filiação de Kirin, Torin e Basin, não soberania sobre todo Mereen.

### Regra econômica de consulta

1. Identificar item/serviço, categoria, preço-base e requisito de qualidade; usar moeda mínima cobre para futura calculadora (1 ouro = 10.000 cobre).
2. Verificar se o produto existe na oferta comercial da cidade. Para produção local: recurso/insumo, instalação operacional de qualidade compatível, operador competente e permissão. Core limita instalações, não impede revender item superior importado.
3. Para compra: estoque local, importação disponível, encomenda ou indisponibilidade. Importado nível 5 pode existir em cidade de Herbalismo 3 como oferta excepcional; não elevar capacidade produtiva por causa da revenda. Desconhecido é distinto de indisponível.
4. Resolver uma única pressão por nível: produto específico substitui categoria, categoria substitui padrão geral. Ausência de valor não significa neutralidade. Padrão 4 só quando explicitamente definido; simulações podem usar 4 declarado pelo usuário. Cidade mostra inflação total região+cidade; cálculo recebe apenas a parcela marginal da cidade. Não contar taxa/risco/escassez duas vezes.
5. Preço-base × [1 + 0,1 × ((R−4)+(C−4)+(E−4))]. Escala 1–7; extremos 10–190% do base. Preço exibido em ouro/prata/cobre; arredondar uma única vez em cobre. A função existente territorialPrice.ts arredonda em duas casas da unidade fornecida; futura adequação para inteiro de cobre ainda não implementada. Oferta/qualidade não são derivadas de preço; ausência de oferta não gera cotação comprável.
6. Prazo de encomenda, risco e legalidade são informações distintas. O preço marginal incorpora custos ordinários conhecidos; não aplicar multiplicador automático adicional de rota. Alterações de mercado por evento entram em estado histórico da ficha com vigência.

### Core e agregação

A ficha de estrutura preserva Core 1–7, espaço T e limite G, 12 atributos físicos/mentais/sociais 1–15 da ficha específica do QG, 24 perícias 0–7, instalações, especializações e integridade. As escalas territoriais de capacidades e população 1–7 são diferentes da escala de atributos da ficha de estrutura. Core não é necessariamente um cômodo. As capacidades do estabelecimento derivam das instalações operacionais; cidade conhece a maior qualidade local acessível por atividade, não soma níveis. Volume, estoque, diversidade, preço e acesso são separados. Região resume a rede de cidades, não torna o maior nível disponível em todas. Organização tem ficha independente: capilaridade, influência, legitimidade, coesão, membros e patrimônio. XP/ouro da progressão da guilda não é automaticamente recurso da cidade ou experiência da estrutura; pendente de conciliação da regra específica. Casa do Tear fica no Spiritus e serve como caso de estrutura, não localidade de Mereen.

### Implementação e próximos critérios

Cadastro novo gravado e verificado estaticamente; ainda não conectado ao Atlas existente, Wiki, catálogo de itens ou persistência. Não houve alteração de mapa-base, merge, migração, exclusão ou teste de browser/build. Próximas intervenções: (1) registrar geometrias e relações com fontes, fechar coordenadas e escala; (2) unificar a árvore física do Atlas e remover da interface a camada especulativa antiga quando migrada; (3) definir oferta por atividade e estruturas reais, partindo dos serviços históricos de cada uma das 17 localidades; (4) registrar instituições, políticas, concessões, moedas, rotas e pressão geral de preço; (5) completar relações com Populírio, Grupos DB, campanhas e Wiki. Não declarar varredura exaustiva antes da leitura desses bancos e documentos.

## Consolidação autoral — Canonica C09 (30/12/2026)

- O presente cartográfico e socioeconômico dos perfis vigentes e homologados de Mereen é 1540 E.A.; propostas e quadros históricos não se convertem automaticamente em perfis vigentes. As quatro cores do mapa exprimem influência econômica/geocultural, não soberania territorial ou alianças formais.
- Efeitos da reconexão Corpus–Spiritus são planetários, mas devastação material grave concentra-se em determinadas áreas; em outras predominam consequências espirituais, sociais e econômicas. Não atribuir impactos particulares a lugares sem evidência.
- Ari-Ka-Uè é a ilha do território original de Iakaré; a cidade perdida é associada à mesma localidade ancestral. No Terceiro Filtro Babsin transferiu Iakaré para o Spiritus visando salvar os Prógons, incluindo habitantes e uma parcela/reflexo da localidade. Ilha, cidade e sociedade descendente de Papatuk conservam registros e identidades próprios. Posição, extensão e ocupação atuais não foram fixadas.
- Fendas de Men-Aj (Corpus, Bag’Batè) e Fendas de Menaj (Spiritus, Nagaram) são âncoras correspondentes entre planos, não a mesma formação física. IDs e geometrias separados; não inferir coordenadas ou condições de travessia. Há pontos fixos de acesso e manifestações transitórias; os planos conservam geografia própria, e caminhos/Fluxo podem alterar percursos, sem razão universal de distância ou tempo.
- Fonte primária: [Canonica — Rodada 09](https://app.notion.com/p/439da6a3ee2b81dd823ad1240728ad4c).
