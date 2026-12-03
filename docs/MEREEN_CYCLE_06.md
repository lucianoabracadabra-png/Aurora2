# Mereen — ciclo 06 | Consolidação temporal e territorial
Data editorial: 03/12/2026. Base: PR #5 integrado em main (3a1cc44). Branch atlas-mereen-cycle-06.

## Entrega inicial
- foundations.v1.json permanece fonte de metadados dos cinco calendários; worldChronology.ts expõe a referência da Tormenta e conversão aritmética com âncoras explícitas.
- Atlas: 537 é o presente da Tormenta, três anos de permanência dos jogadores, chegada aproximada 534 se anos completos. A primeira documentação externa é a época da contagem, não o início físico do fenômeno.
- Nenhuma hipótese de data civil promovida a cânone. Nenhum mapa, ID, tipologia urbana ou mecânica alterado.
- Teste de regressão de consistência e conversão adicionado ao system-audit. Validação isolada: cópia do módulo e fixture dos cinco calendários compiladas com TypeScript 5.8.3; 12 assertions de referência, conversão e rejeição de entradas inválidas aprovadas em Node 22.16.0. Não equivale a execução do system-audit completo. Clone remoto indisponível por falha de DNS no ambiente de execução; lint/build/testes integrais e inspeção visual ainda não comprovados.

## Decisões para fechar Mereen
1. Âncora civil 1537: presente (Tormenta 537 / chegada civil 1534); chegada/ritual (presente civil 1540, se coincidentes); ou marco do T3 separado. Não escolher por aritmética apenas.
2. Validar os 17 tipos urbanos. Estado de ocupação não deve ser confundido com função econômica, categoria administrativa, tamanho ou população.
3. Cinco vínculos documentados: decidir quais existem no presente e quais são históricos, sem converter automaticamente em rotas cartográficas.
4. Sete lacunas de localização: manter âncoras abertas até validação; distingui-las de rotas e locais de outros planos.
5. Validar cronologia regional, aliases, fontes e mapas temático/artístico; verificar mobile, teclado, touch, zoom e carregamento.
6. Homologar e integrar por PR; atualizar branch de Ari-Ka-Uè a partir de main após aprovação do fechamento.

## Próximas frentes (propostas)
- Cronologia: separar acontecimentos, períodos, calendários e precisão de datas; conversões somente com âncoras aprovadas ou explicitamente simuladas. Resolver sobreposição antiga de -23/-13 bilhões, pecados/filtros e épocas Luz/Lágrima.
- Atlas: rede de transporte tipada por período, evidência e modo de deslocamento; coordenadas e distâncias somente com base cartográfica.
- Estruturas/economia: schema compartilhado região > cidade > estrutura, separando ficha física e organização; não alterar regras de personagem nesta etapa.
- Arsenal: preservar interface atual e recuperar seletivamente backlog V2.1; sem reaplicar revert integral.

## Decisões autorais aplicadas — 03/12/2026
1. 1537 é o ano civil do final do Terceiro Templo, independentemente da campanha.
2. Reconstruir a escala universal a partir dos eventos cosmológicos; não ratificar as escalas antigas de 13 ou 23 bilhões.
3. Separar tamanho, função, ocupação e categoria administrativa das localidades.
4. Reconstruir criativamente as redes comerciais de Mereen.
5. Propor posições fundamentadas das sete lacunas para aprovação, sem homologá-las.
6. Implementar linha do tempo interativa com filtros, eras e conversão de calendários.

## Segunda entrega
- 20 eventos e sete grupos temporais; escala experimental por eventos (13,7 bilhões no final simulado de T3). Os números são escolhas de design, não datas aprovadas. Não sincronizar Tormenta com 1537; dados antigos preservados na auditoria.
- 50 perfis multidimensionais, 17 funções contemporâneas propostas; tamanho atual não inferido de códigos históricos. Categoria administrativa não definida salvo referência confederal ou proposta Papatuk.
- 12 circuitos econômicos criativos de reorganização, conectando os 17 núcleos; vínculos documentados permanecem separados. Traços são esquemáticos, não distâncias ou rotas navegáveis.
- Sete posições propostas calculadas por proximidade de referência e teste de ponto em contornos vetoriais de terra/mar. Não são âncoras homologadas, não há verificação visual de relevo. Confiança baixa ou média, especialmente Grande Rachadura, Marfél e Khal Doren.
- Aba Cronologia no Atlas, busca/filtros, eventos expansíveis, eras e conversor com âncoras manuais; duas camadas independentes de propostas no mapa.
- Validação completa de build/lint, testes de regressão e browser mobile ainda pendentes. PR #6 permanece draft, sem merge.

### Propostas de posições (pixels no mapa 1448×1086)
- mereen-iakare: (550, 480) · water · confiança média. Mar interior entre o arco insular e o continente; referência histórica de cidade submersa. Não confundir com Ari-Ka-Uè.
- mereen-khal-doren: (850, 610) · land · confiança baixa. Candidato de cidade-estado histórica entre corredores de Évora e Delphi; posição criativa sem âncora histórica direta.
- mereen-marfel: (1190, 570) · land · confiança baixa. Próximo do corredor esotérico de As'Mohan e Onteori, para economia de artefatos; afinidade funcional, não prova histórica.
- mereen-floresta-de-pedra: (280, 600) · land · confiança média. Setor entre Tuscam e Papatuk, ao norte de Moth; centro indicativo de uma área, não limite.
- mereen-grande-rachadura: (1080, 465) · land · confiança baixa. Candidato em faixa rochosa do cinturão; não identificado com a ruptura solar nem com Menaj.
- mereen-montanha-kanta: (1200, 380) · land · confiança baixa. Entorno de Kana, no cinturão da Montanha Vermelha; relação entre montanhas continua em aberto.
- mereen-jardins-aran: (300, 1010) · water · confiança média. Mar profundo ao sul de Parsir; marcador de hipótese para o Corpus, plano ainda indefinido.

## Verificação pós-commit
Inspeção automatizada dos dados recuperados da branch: 50 IDs únicos; 17 núcleos ativos/reocupados cobertos pelos 12 circuitos; todos os nós das rotas existentes na cartografia; sete propostas distintas, dentro do viewBox e fora das âncoras aprovadas; 20 eventos com eras válidas; presente da campanha sem ano universal; 1537 confirmado apenas para fim do T3. Presença da aba e dos filtros conferida estaticamente. Nova tentativa de acesso Git remoto retornou falha DNS; não executados lint, build, suíte integral nem inspeção visual. A escala de 13,7 bilhões é um cenário editorial deliberado; não deriva de calibração científica nem constitui decisão autoral.

## Terceira entrega — decisões 07–12
- 07 B — Evolução científica como referência, com intervalos próprios para o Bruxo.
- 08 A — Templos são exclusivamente intervalos entre filtros.
- 09 B — Tamanho urbano em escala 1–5 vinculada a população e infraestrutura.
- 10 B — Estradas, portos, caminhos secundários, riscos e tempos de viagem.
- 11 B — Preparar atributos econômicos regionais e urbanos, sem calculadora nesta fase.
- 12 B — Mapa topográfico com relevo, hidrografia, vegetação e circulação.
- Escala B substitui o cenário anterior de 13,7 bilhões; 14,1 bilhões até fim T3 é hipótese de trabalho. Referências científicas e adaptação registradas em event-scale.v1.json. Templos [filtro inicial, filtro final); identidade do filtro terminal T3 aberta.
- Escala urbana 1–5: faixas 1–199, 200–999, 1.000–4.999, 5.000–19.999, 20.000+ e infraestrutura correspondente. 17 tiers propostos; 33 registros sem tier atual. Códigos históricos e currentSize homologado permanecem intactos.
- Cinco atributos de capacidade econômica 1–5 (produção, mercado, conectividade, resiliência, capital), sete regiões e 17 centros com propostas; demais registros desconhecidos. Nenhuma fórmula econômica/PA ou preço alterado.

### Transporte e topografia V1
Malha de 12 px sobre contornos vetoriais existentes, classificação terra/mar excluindo Ari-Ka-Uè, custos de relevo relativos e busca de caminhos por células adjacentes. 35 ligações distintas (35 com geometria contínua na malha, 0 sem solução), 15 caminhos secundários investigados, 7 acessos portuários candidatos, 6 drenagens hipotéticas. Linhas comerciais esquemáticas antigas seguem independentes. Âncoras deslocadas para célula terrestre próxima apenas para roteamento; offsets explícitos e não incluídos nos tempos. Malha grosseira não comprova cruzamentos reais; nenhum caminho inventado quando desconectado.
Relevo em cinco classes relativas geradas por campos de influência, vegetação regional de referência e drenagem descendente na malha; não é levantamento altimétrico. Topografia opt-in com quatro controles. Contornos, 43 âncoras e sete propostas preservados.
Tempos: escala de simulação 1 km/px, estrada 20–35 km/dia, trilha 12–22, mar 60–120, transbordo 0,5–1,5 dia. Não são medidas canônicas. Risco 1–5 editorial; sem fórmulas de preços. Validação estática em construção; build/browser não executados.

### Verificação da terceira entrega
Dados lidos de volta do GitHub: 35 IDs de ligações únicos e endpoints válidos, 12 circuitos com referências válidas, 15 secundários, sete portos com células de terra/mar corretas, seis drenagens, cinco níveis de relevo e seis classes de vegetação. 764 centros de células amostrados e seus pontos intermediários sem divergência de meio (excluindo transbordos intencionais); zero descontinuidades entre pernas e zero divergências de comprimento da polilinha versus pixels armazenados. Maior offset de âncora observado: 6 px. Isso não equivale à validação geométrica contínua de cada cruzamento nem inspeção visual. 17 propostas de tier e capacidade 1–5 verificadas; sete regiões. Intervalos experimentais T1 850.000.000, T2 4.049.700.000, T3 300.000 anos. Presente de campanha permanece sem ano universal. Painel de transporte com filtros e escala editável. git ls-remote falhou por DNS; lint, build, suíte de testes integral e browser não executados. PR permanece draft.

## Decisões 13–18 — 03/12/2026 (prevalecem sobre entregas anteriores)
- 13 C — O mistério é cosmológico: o filtro não terminou; a limitação imposta por Babsin persiste. O Terceiro Templo foi rompido em civil 1537; nova Era da Tormenta no Corpus, com guerras, pragas e aparições de criaturas do Vazio. O calendário civil continua e o da Tormenta é distinto.
- 14 A — Escala cartográfica global fixa em quilômetros; cada imagem requer registro espacial próprio.
- 15 B — Tiers de população e infraestrutura independentes, ambos 1–7. Atributos e perícias mensuráveis de 1–7: 5 grande, 6 excepcional, 7 quase místico.
- 16 B — Modificadores simples e cumulativos de região, cidade e estrutura.
- 17 B — Relevo físico, bacias hidrográficas e biomas mais detalhados.
- 18 D — Priorizar estabilização técnica e revisão estética global após Mereen.
- A regra dos Templos tem a exceção explícita de T3: ruptura, não filtro IV. 1537 continua civil; a data da primeira documentação externa da Tormenta não foi sincronizada. A reorganização de Mereen é fase regional, não fim da atual Era da Tormenta.
- Unidade global km; registros fixos propostos: world 24 km/unidade nativa (40.128 × 22.584 km de extensão projetada), Mereen 1 km/unidade nativa (1.448 × 1.086 km); demais mapas não registrados, sem distância inferida por resolução. Valores editoriais, não georreferenciamento entre imagens. Barra de escala a integrar.
- Tier populacional e infraestrutural separados, 1–7; 5 grande (20–74.999), 6 excepcional (75–249.999), 7 quase místico (250.000+). Faixas e infraestrutura são propostas, não população real; 17 centros mantêm tiers populacionais anteriores e recebem avaliação infraestrutural independente. Notas de capacidade preservadas na nova escala sem promoção automática. Risco 1–7 separado.
- Preço-base × [1 + 0,1 × ((região−4)+(cidade−4)+(estrutura−4))]; pressões marginais por produto 1–7; 4 neutro. Faixa 10–190% do preço-base; arredondar somente ao final. Não derivar pressão automaticamente de capacidade. Coeficiente 10% proposto; catálogo e regras de personagem intactos.

### Topografia V2 e estabilização
Modelo reproduzível em scripts/generateMereenTerrain.mjs, malha 8 px, 7603 células terrestres, 7603 drenadas, 22 bacias principais (>=55 células), 349 arestas fluviais, altitude física modelada máxima 3988 m. Priority flood resolve depressões para gerar uma rede de escoamento acíclica; preenchimento hidrológico não altera o relevo exibido. Células menores drenam ao litoral difuso sem pintura de bacia. Sete classes altimétricas, oito biomas previstos por clima, altitude e distância do litoral. Área e elevação simuladas, não cânone. Contornos, âncoras e ligações V1 preservados; recalibração de risco e trajeto segundo rios/declives V2 em backlog. Barra de escala regional e indicação de registro no Atlas. npm test e npm run check adicionados; próximos passos em ESTABILIZACAO_AURORA2.md.

### Verificação final das decisões 13–18
Gerador de terreno recuperado da branch e reexecutado sobre os contornos recuperados: JSON reproduzido exatamente. 7.603/7.603 células terrestres drenadas, 862 saídas costeiras, 22 bacias principais, 349 arestas fluviais, zero células não atribuídas ou arestas não descendentes na superfície hidrologicamente preenchida, 32 depressões preenchidas, sete classes de elevação e oito biomas presentes. Funções de preço e tier recuperadas e verificadas em JavaScript com tipos TypeScript removidos: 343/343 combinações de pressão para base 100 e todas as fronteiras de faixa corretas; entrada inválida rejeitada. 17 centros, sete têm tiers populacional e infraestrutural diferentes. 18 decisões registradas; civil contínuo, ruptura T3 e campanha sem data universal verificados. Presença das camadas e controles conferida estaticamente. git ls-remote em container falhou por DNS; não houve lint, build, suíte completa nem inspeção visual. O registro global em km tem valores editoriais para world e Mereen; demais mapas necessitam registro espacial. Próxima etapa: gate técnico e estética global.
