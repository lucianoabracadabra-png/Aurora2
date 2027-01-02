# Atlas — ciclo 07 | Varredura e integração territorial
Data editorial: 09/12/2026. Base main 7a46692c56bcfa8928a707c767323f4f86f51466. Escopo: Mereen como continente; diagnóstico e especificação preliminar, não homologação de novas regras. Nenhuma exclusão de fonte, migração, alteração de mapa ou regras de personagem.

## 1. Fontes confrontadas
- [Ciclo 06](MEREEN_CYCLE_06.md), módulos atlasTerritories, mereenHistoricalData, mereenRegionalReview, mereenCycle05/06, mereenEconomy06, territorialPrice e TerritorialPricePanel da main.
- [Atlas](https://app.notion.com/p/81c50b750edd4824867c83c0af53c5b6), [Mereen legado](https://app.notion.com/p/c1336b6c864146beaea659d9a1f8f415), [Conciliação](https://app.notion.com/p/428da6a3ee2b815d96fbcb89e10f11ce), [Protocolo](https://app.notion.com/p/428da6a3ee2b81d19c51f181f9d67162), [BUILD MATERIAL](https://app.notion.com/p/212da6a3ee2b808f8b65ee8214692460), [Pontos de interesse](https://app.notion.com/p/3131c2f892f84665913392ed7c33b88d).
- [S.A.M. Notion](https://app.notion.com/p/243da6a3ee2b8026821cd413e0a5a2c3) (editado 19/11/2026), [cópia Drive](https://docs.google.com/document/d/1UjuSb0aMCbhyEO1qXdFixRvgERy7YiPZqeC0f4WkdsU/edit) (02/08/2025), [O Gênesi](https://docs.google.com/document/d/1c9CWRTX28gNMqVxAFxUut6k5WdYilJNv00ioN6eLYgQ/edit) (27/10/2021), [O Mundo antigo](https://docs.google.com/spreadsheets/d/1nPGTsQhdqI9kZfiknfuxXD_Ah-OBSCtW/edit) (19/11/2026). Conteúdo consultado, não só títulos. O arquivo histórico O Mundo antigo é evidência da era descrita, mesmo quando reexportado recentemente.
- [Ficha QG V1.0](https://app.notion.com/p/429da6a3ee2b812eb824fea8bd05689f), [Casa do Tear Ano 3](https://app.notion.com/p/42ada6a3ee2b81849b9eed2e9a7aceca).
- Atlas Geocultural de Mereen, versão 19/11/2026 (biblioteca), consultado parcialmente. Ainda falta varrer integralmente campanhas, Populírio, Grupos DB, melhores versões de todos os documentos legados e documentos de idiomas.

## 2. Precedência e retirada de informações
Decisão autoral explícita recente prevalece; entre fontes equivalentes, edição recente prevalece, preservando o contexto e a época descrita. Um registro antigo não é automaticamente falso. Atributos de evidência por afirmação: sourceId, localizador, data de edição, época/plano, status (canônico, histórico, proposta, conflito, obsoleto, desconhecido), substitui/substituídoPor. Arquivar duplicatas e valores superados só após confirmar cobertura; não apagar eventos históricos ou fontes primárias. Separar hipótese geográfica de informação confirmada.

| Tema | Tratamento |
| --- | --- |
| Cinco zonas culturais de Mereen e sete unidades territoriais | Camadas paralelas, não duas hierarquias políticas. |
| Cinco continentes antigos | Versão editorial superada pela classificação atual de dez macrorregiões (não confundir macrorregião com continente físico). |
| Tamanho urbano 1–5 | Superado por população e infraestrutura independentes 1–7, decisão 15. |
| Sete cidades-estado | Corpus pré-Tormenta; não extrapolar soberania atual. |
| Kanta/Kana | Renomeação diegética por assassinato de Theodoro Magistrus; preservar alias e ID kana. |
| Oito renomeações do ciclo 04 | Mudança editorial; preservar aliases. |
| Casa Onteori/localidade Onteori | Duas entidades; planilha associa localidade a Lestrange historicamente. |
| Iakaré | Povo, cidade perdida e Ari-Ka-Uè não fundidos automaticamente. |
| Três Estrelas/Três Marias | Confederação atual, denominação histórica do arquipélago. |
| Concílio da Lua/Estrela/Conselho da Estrela | Mesma instituição conforme decisão; fases e competências em aberto. |
| 1537/537 | Calendários distintos, sem conversão homologada; Reorganização regional não é fim da Tormenta. |
| Idiomas | Proposta de classificação temporal primordial (extinta no primeiro filtro), ancestral (extinta até terceiro filtro) e comum (regional/dialeto); classificar troncos, línguas e registros sem inferir genealogia pela sonoridade. |

## 3. Inventário e defeitos técnicos
50 entidades (38 da planilha, 12 complementares), 43 âncoras, 7 lacunas com posição proposta; 7 regiões; 17 núcleos ativos/reocupados com perfis econômicos propostos, 20 perfis de ruínas/abandono, 12 casas, 12 circuitos comerciais, 35 ligações de transporte modeladas, 22 bacias principais simuladas. Topografia, área e distâncias não são medições canônicas.
- atlasTerritories.ts: territories derivado de ATLAS_ZONES, não inclui as sete regiões na árvore principal. placesForTerritory usa territoryIds/sourceZoneIds, sem união explícita com mereenProposedRegionFor. Corrigir com classificação tipada e IDs existentes.
- mereenHistoricalData.ts: 37/38 currentRegionId nulos; classificação regional separada em mereenRegionalReview.ts. Não copiar conjecturas como certeza. Migrar para relação canônica explícita com status.
- mereenRegionalReview.ts: frases no presente sobre Eudora, Keipu, minas e Pansar entram em tensão com perfis de ruína/abandono posteriores. Separar atividades históricas, possíveis e efetivas atuais.
- mereenCycle05.ts: tipologia mistura cidade/porto/ocupação; normalizar função, assentamento, administração, população, infraestrutura e ocupação.
- mereenEconomy06.ts: capacidade econômica geral não representa serviços especializados; estrutura e produto ainda não vinculados.
- territorialPrice.ts: cálculo válido já presente; TerritorialPricePanel recebe valores manuais sem seleção por ID de região/cidade/estrutura/produto.
- Nenhum teste de execução ou browser efetuado neste ciclo.

## 4. Ficha regional: proposta de integração
Identificação: ID, nome, aliases, continente, geometria e época/plano, região administrativa/cultural sobreposta quando aplicável. Geografia: relevo, altitude, bioma, clima, água, solo, recursos, riscos, rotas, vizinhos. Sociedade: população conhecida/faixa/estimativa, assentamentos, cultura, línguas, religião, grupos, leis, história e conflitos. Economia: produção, mercado, conectividade, resiliência, capital (1–7 existentes), ramos, importações/exportações, pressão marginal por categoria, restrições e sazonalidade. Referências por afirmação. Não exigir core ou tamanho em UE para região.

| Região | Produção | Mercado | Conectividade | Resiliência | Capital | Núcleos |
| --- | --- | --- | --- | --- | --- | --- |
| Vermon | 2 | 3 | 2 | 3 | 2 | Vermon |
| Montanha Vermelha | 4 | 4 | 4 | 4 | 3 | Syndria, Kana, Lasos, Portel |
| Delphi | 3 | 3 | 3 | 2 | 2 | Delphi, As'Mohan, Onteori |
| Évora | 3 | 3 | 2 | 3 | 2 | Bristol, Haran |
| Moth | 2 | 3 | 3 | 2 | 2 | Naseth, Elasim, Parsir |
| Papatuk | 3 | 2 | 2 | 3 | 2 | Papatuk |
| Três Estrelas | 4 | 4 | 5 | 4 | 4 | Kirin, Torin, Basin |

Valores acima são propostas já presentes no código, não novas decisões.

## 5. Ficha da localidade
ID, região, mapa de origem, posição e confiança; nome/alias; ocupação por época; tipo morfológico; funções econômicas (múltiplas), categoria administrativa independente, população/infraestrutura 1–7 independentes; bairros, água, abastecimento, defesa, circulação, autoridades, organizações, culturas, idiomas, crenças, leis e restrições; cinco eixos econômicos, serviços por especialidade, estruturas físicas vinculadas por ID, estoques quando conhecidos, importação e pressão marginal. Incluir ruína e local sem população como localidade, não forçar ficha urbana. Campo desconhecido distinto de zero/ausente.

## 6. Ficha de estrutura
Reutilizar QG V1.0 sem escalonar UE para cidades. Core Q 1–7 é teto tecnológico e de instalação; T e G são espaço e limite geográfico, independentes de Q. R=Q+2, instalações com q<=Q; área e estações; 12 atributos 1–15 (4 por eixo) e 24 perícias 0–7 (8 por eixo) já definidos. Perícia de estrutura = maior contribuição de instalação operacional, não soma. Manter instalações, qualidade, integridade, especializações, operadores, inventário, projetos. Proprietários e operadores por relação, não confundir organização com imóvel. Adaptar com perfil da estrutura (residência/loja/forja/templo/banco/porto etc.), serviços e catálogo, capacidade de oferta, preço marginal e disponibilidade. Casa do Tear é em Passo de Estilhaço, Spiritus; usar como fixture funcional, não colocar em Mereen.
A especificação QG V1.0 diz sem XP; proposta posterior Casa do Tear aborda XP/ouro. Resolver antes de homologar progressão; não alterar por inferência.
Região/cidade usam mesma lógica de capacidades e fontes, não a mesma ficha física literal. Teto territorial por recurso e acesso é diferente de teto Core: exceções documentadas de estruturas avançadas são possíveis.

## 7. Economia de mesa
Preservar priceQuote: preço-base × (1 + 0,10 × [(R−4)+(C−4)+(E−4)]), pressões marginais por produto 1–7, 4 neutro; 10–190% antes do arredondamento. Capacidade produtiva nunca se converte automaticamente em preço. Exemplo hipotético: 10 ouro, R3 C2 E5 = 8 ouro (−20%). Não duplicar pressão regional em valor urbano e não acumular a mesma escassez duas vezes.
Disponibilidade separada do preço: requisito de qualidade por produto/serviço, nível da instalação operacional e operador quando necessário, oferta local/importação, estoque, legislação. Capacidade regional 3 não bloqueia um item 5 importado por exceção documentada; não permitir fabricação local sem instalação/operador compatíveis. Desconhecido não é indisponível. O modelo de preço não pode transformar item impossível em comprável. Importação: custo e prazo como política de encomenda, sem taxa adicional automática até calibrar. Moeda de cálculo em cobre inteiro e conversão 100 cobre=1 prata, 100 prata=1 ouro (proposta econômica anterior a confirmar na implementação); arredondar uma vez na unidade mínima, sem alterar catálogo de personagem.
Proposta de agregação: capacidade por ramo da cidade = maior nível operacional comprovado; disponibilidade/volume e variedade são métricas distintas. Região não soma níveis de cidades; não supor que toda cidade ofereça o máximo regional. Usar nível histórico como pista, não como nível atual. Pressão por categoria/produto permanece desconhecida onde não há evidência.

## 8. Recuperação de entidades e vínculos
S.A.M.: Xamoa Oni e Postagem Universal Terra e Ar, sede histórica na cidade da rachadura (não identificar com Grande Rachadura sem evidência); Conselho da Estrela e regulamentação econômica, moedas retomadas após escambo, Biwokrasi, Sociedade de Laos Theon, rede Meister, incursões Papatuk, festival de Bristol e produto sazonal. Gênesi: Satchel de Seda, Post Scriptum, Bigorna de Madeira, Mão de Midas, cinturão industrial, ancestralidade Iakaré. Planilha: Museu de Estranhices em Vermon, Torre dos magos As'Mohan, serviços históricos e casas. S.A.M.: Catedral de Delphi, biblioteca cavernícola As'Mohan, Palácio Resplandecente (Kirin conforme conciliação), Onteori castelo/entreposto. Criar candidatos a estruturas/organizações com vínculo, status e época; não atribuir Core, inventário, atividade atual ou sede nova sem confirmação.
Sete lacunas geográficas: Iakaré, Khal Doren, Marfél, Floresta de Pedra, Grande Rachadura, Montanha de Kanta, Jardins de Aran. Manter propostas cartográficas separadas. Sete regiões com fronteiras indicativas; não converter automaticamente em soberania.

## 9. Sequência de execução e critérios de aceite
1. Varredura inicial (concluída parcialmente neste documento); completar leitura de fontes, campanhas e bancos relacionados.
2. Catálogo de afirmações e conflitos, aliases, deduplicação reversível e temporalidade; nenhuma exclusão até revisão.
3. Unificar árvore física de Mereen, sobreposições culturais/administrativas e vínculos de cada entidade; conservar IDs.
4. Completar fichas regionais, 17 localidades e demais locais, estrutura/organizações, história e recursos; manter dados desconhecidos explicitamente.
5. Vincular catálogo de itens/serviços, oferta por qualidade, preço e redes comerciais ao registro territorial.
6. Implementar interface e validação estática, testes de integridade, regressão, build e homologação mobile/desktop. Sem migração de produção antes de autorização.
7. Sincronizar Notion e Git após decisões; avançar Ari-Ka-Uè só após fechamento de Mereen.

Critérios: 50 IDs preservados, 7 regiões navegáveis, 43 âncoras separadas de 7 hipóteses, campos tipados, relações sem órfãos, dados históricos sem promoção automática, preços testados nos extremos, disponibilidade independente, ausência de duplicação de identidade; fatos sem fonte ou desconhecidos nunca apresentados como confirmados.
