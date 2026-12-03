# Atlas — protocolo de revisão por macrorregião

Checkpoint: PR #4 / atlas-territorial-v3 / 5633ed5. Nenhum merge automático. Mereen é 3, Ari-Ka-Uè é 4; mapa regional compartilhado. Revisar 3 primeiro, depois 4. Não renumerar.

## Ciclo obrigatório (10 macrorregiões)
1. Identificar código, território, sub-regiões, fontes recentes e status do cânone. Ler o verbete atual do Notion e dados Git; não confundir plano, povo, língua, país ou circuito.
2. Buscar no Drive e Notion por nomes atuais, históricos, personagens, grupos, sessões, eventos e topônimos; deduplicar versões; registrar fonte, página/aba/linha e lacunas de cobertura.
3. Inventariar entidades com ID estável, aliases, tipo, relações, dimensão territorial, fonte, época/plano e status. Preservar transcrição original e separar inferência/proposta; nome antigo não implica mudança diegética sem evidência.
4. Cartografia: preservar raster/contorno; registrar coordenadas por mapa de origem, dimensão e precisão; não projetar automaticamente sobre mapa novo. Não presumir fronteiras, capitais, população ou soberania.
5. Construir verbetes: geografia, povoamento, sociedade, economia, cultura, história, cosmologia, circulação, instituições, idiomas e lacunas. Quando houver conflito, manter versões e pergunta de decisão.
6. Escrever imediatamente no Notion (Atlas, página regional de pesquisa ou registro existente), com fontes, status e pendências; atualizar Git na branch de revisão com dados estruturados e acesso na interface; nunca sobrescrever dados recentes sem decisão. Cada ciclo deve ter registros em ambos os ambientes.
7. QA: IDs únicos, vínculos válidos, aliases pesquisáveis, fontes legíveis, coordenadas no mapa correto, teste de dados; lint/build/teste e revisão visual quando disponíveis. Confirmar escrita e branch; registrar bloqueios. Sem merge automático.
8. Perguntas ao autor: curtas, com opções e consequências, priorizadas por impacto. Aplicar respostas no próximo commit e na página Notion; registrar data e decisão. Continuar pesquisa segura em paralelo no mesmo turno, sem aguardar para registrar fatos.

## Ordem proposta
3 Mereen (em revisão), 4 Ari-Ka-Uè, 2 Kuzde, 5 Ra'Kama e Mei-Huon, 6 Tantumá, 7 Ma'isha, 8 Tobokata, 9 Abudonga, 1 Ailaor, 10 Zimun. Ordem ajustável; IDs não mudam.

## Ciclo 3 — primeira consolidação
- 38 linhas da aba CIDADES (36 localidades e dois postos), todas as 18 colunas preservadas em estrutura tipada, incluindo códigos -, * e vazios; não são contagens de população.
- 11 menções complementares de S.A.M., Pontos de interesse e mapa anotado. Kana mantém ID atual, Kanta é alias histórico e renomeação informada pelo autor.
- Coordenadas em pixels aproximados da imagem anotada original (1280×987), não são coordenadas atuais nem marcadores no mapa moderno. Iakaré é rótulo no mar; PA Cima/Baixo têm correspondência espacial a confirmar. Raster não incorporado neste ciclo.
- Regiões 3.1–3.5 preservadas; só Kana conserva associação 3.3 já registrada; demais localidades ficam vinculadas à macro 3 como referência histórica, sem presumir subdivisões atuais.
- S.A.M. menciona sete cidades-estado; época/plano e sobrevivência em aberto. Casas e serviços são evidências históricas, não soberanias presentes.
- Fontes: O Mundo antigo, S.A.M., Pontos de interesse, mapa antigo e anotado, Atlas do Notion. Registro de pesquisa: https://app.notion.com/p/428da6a3ee2b815d96fbcb89e10f11ce.
- Pendências: confronto completo dos personagens e sessões, cronologia Corpus/Spiritus, confirmação das 7 cidades-estado, alinhamento dos mapas antigos ao novo, decisões sobre nomes e divisão cultural. Não alterar regras nem mapas.

## Ciclo 02 — 01/12/2026
Decisões autorais: Todas as localidades antigas existiram na história de Mereen; continuidade individual atual não confirmada. As sete cidades-estado do S.A.M. pertencem ao Corpus pré-Tormenta. Reconstruir as relações políticas das doze casas individualmente. Redefinir as subdivisões internas por geografia histórica, economia e circulação. Reposicionamento permitido com coerência geográfica e histórica; separar mapas de origem. Kirin, Torin e Basin formam confederação mercantil formal. Theodoro era o filho assassinado; Kanta tornou-se Kana em consequência do assassinato. Papatuk é sociedade descendente dos Iakaré, situada em Mereen. Expansão criativa livre autorizada, preservando pilares e identificando propostas.
Nova divisão territorial: sete regiões funcionais em proposta, 43 entidades associadas, 6 sem associação proposta. As cinco zonas antigas ficam como referência geocultural e geometria legada até redesenho. Nenhuma coordenada moderna inventada. 12 casas com especializações e propostas distintas; seis instituições em consulta. Notion: https://app.notion.com/p/428da6a3ee2b815d96fbcb89e10f11ce. Protocolo Notion: https://app.notion.com/p/428da6a3ee2b81d19c51f181f9d67162. Revisão de campanha e situação pós-Tormenta continuam abertas. Testes adicionados, não executados.

## Ciclo 03 — 01/12/2026
Sete subdivisões aprovadas como base territorial para aprofundamento. Confederação das Três Estrelas é o nome oficial de Kirin, Torin e Basin; Três Marias é denominação histórica documentada. Concílio da Lua e Concílio/Conselho da Estrela são versões históricas da mesma instituição; ordem e competências por época ainda abertas. Algumas casas nobres governam territórios, outras controlam atividades econômicas. Theodoro Magistrus é o filho assassinado que motivou Kanta → Kana. Sinbad Saibó e Sinbad Syndriani são a mesma pessoa. Muitas cidades foram destruídas ou abandonadas após a Tormenta; atribuições individuais são propostas. Criar novo mapa regional detalhado preservando contorno atual. Revisar nomes menos interessantes, preservando IDs e nomes históricos.
Mapa vetorial V1, 43 âncoras e sete zonas indicativas; estados individuais e oito nomes são propostas. Documentação: docs/MEREEN_CYCLE_03.md. Notion atualizado; validação visual/build/testes pendentes. Sem merge.

## Ciclo 04 — 01/12/2026
Distribuição de sobreviventes do ciclo 03 aprovada como base. Destruição combina catástrofes físicas/mágicas e abandono socioeconômico, variando por região. Ruínas combinam exploração de RPG com coerência histórica. Modelos de poder das doze casas aprovados como base; domínios exatos continuam em revisão. Reduzir a periodização a três grandes eras. Desenvolver mapas temático vetorial e artístico com funções diferentes. Oito alterações toponímicas aprovadas; IDs e aliases preservados, sem inventar eventos de renomeação.
50 registros Mereen, 43 âncoras, sete sem posição, 20 fichas de ruínas/abandono, oito nomes efetivados. Territorial V2 e carta artística V1, sem alterações de contorno. Ver docs/MEREEN_CYCLE_04.md. Validação visual e build pendentes.

## Ciclo 05 — fechamento de Mereen
PR #4 integrado em main (5ec8775). Retomar Mereen antes de Ari-Ka-Uè. Nova branch atlas-mereen-cycle-05: referência 537 como limite documental, 17 tipologias propostas, cinco vínculos e sete lacunas rastreáveis. Ver docs/MEREEN_CYCLE_05.md. Sem merge automático.

## Ciclo 06 — consolidação temporal e territorial (03/12/2026)
PR #5 integrado em main (3a1cc44). Nova branch atlas-mereen-cycle-06. Sincronização do Atlas com os fundamentos autorais da cronologia, usando fonte JSON compartilhada. Datas civis, propostas urbanas e lacunas geográficas continuam abertas. Ver docs/MEREEN_CYCLE_06.md. Sem merge automático do novo ciclo.

### Decisões do autor — 03/12/2026
- 1537 é o ano civil do final do Terceiro Templo, independentemente da campanha.
- Reconstruir a escala universal a partir dos eventos cosmológicos; não ratificar as escalas antigas de 13 ou 23 bilhões.
- Separar tamanho, função, ocupação e categoria administrativa das localidades.
- Reconstruir criativamente as redes comerciais de Mereen.
- Propor posições fundamentadas das sete lacunas para aprovação, sem homologá-las.
- Implementar linha do tempo interativa com filtros, eras e conversão de calendários.
Ciclo 06: consultar MEREEN_CYCLE_06.md; manter posições e rotas propostas separadas da base aprovada. Sem merge automático.

### Decisões 07–12
Referência científica com intervalos próprios; Templos estritamente entre filtros. Escala urbana 1–5 populacional e infraestrutural. Transporte com riscos e estimativas condicionais, atributos econômicos regionais/urbanos sem preço e topografia experimental de relevo, hidrografia, vegetação e circulação. Consultar MEREEN_CYCLE_06.md. Nenhuma nova data universal, faixa populacional individual ou posição cartográfica homologada por esta implementação.

### Decisões 13–18
T3 rompido sem fim do filtro III; Era da Tormenta atual e calendário civil contínuo. Escala cartográfica em km com registros de imagem explícitos, tiers 1–7 independentes, pressão de preço aditiva e topografia V2. Prioridade após ciclo: estabilização técnica e estética global. Não fazer merge automático.
