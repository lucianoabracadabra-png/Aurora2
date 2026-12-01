# Mereen — ciclo 03 | 01/12/2026

## Decisões autorais
1. Sete subdivisões aprovadas como base territorial para aprofundamento.
2. Confederação das Três Estrelas é o nome oficial de Kirin, Torin e Basin; Três Marias é denominação histórica documentada.
3. Concílio da Lua e Concílio/Conselho da Estrela são versões históricas da mesma instituição; ordem e competências por época ainda abertas.
4. Algumas casas nobres governam territórios, outras controlam atividades econômicas.
5. Theodoro Magistrus é o filho assassinado que motivou Kanta → Kana.
6. Sinbad Saibó e Sinbad Syndriani são a mesma pessoa.
7. Muitas cidades foram destruídas ou abandonadas após a Tormenta; atribuições individuais são propostas.
8. Criar novo mapa regional detalhado preservando contorno atual.
9. Revisar nomes menos interessantes, preservando IDs e nomes históricos.

## Evidências reabertas
[S.A.M. no Notion](https://app.notion.com/p/243da6a3ee2b8026821cd413e0a5a2c3): Palácio Resplandecente em Kirin (banco, sede do Conselho, cunhagem, auditoria); Meister (plano escolar); retorno do escambo e instabilidade monetária após a Tormenta; catedral de Delphi, biblioteca de As'Mohan, pirataria de Lasos, oposição em Naseth, Morfadim Mariann. Documento mistura épocas; sete cidades-estado são pré-Tormenta por decisão autoral. Fichas de Theodoro Magistrus, Sinbad Saibó e Concílio das Estrelas foram atualizadas sem apagar fontes. Recaps consultados parcialmente; não encontrado detalhe independente adicional do assassinato.

## Novo mapa regional V1
- Contornos: exatamente os paths legados de mereen_arikaue em atlasRegionalGeometry.ts (1448×1086), sem reescrever os arquivos originais. Ari-Ka-Uè preservada à parte. Sete zonas indicativas recortadas na união dos contornos por células de proximidade, não fronteiras jurídicas, hidrológicas ou definitivas.
- 43 âncoras editoriais distribuídas em terra, separadas por pelo menos 32 unidades de coordenada; checagem point-in-polygon e margem de 6px na geração. Não transferência automática do mapa antigo. As'Mohan é referência de acesso costeiro, pois a ilha histórica não foi individualizada no contorno atual. Não homologar posição urbana sem revisão.
- Proposta de ocupação: 11 ativas, 6 reocupadas, 12 ruínas, 8 abandonadas, 6 pontos de interesse. Entre os 37 registros de planilha posicionados, 20 estão em ruínas/abandono; Iakaré fica fora do mapa até identificar a localização. Nenhum estado individual foi confirmado pelo autor neste ciclo.
- Seis sem posição: Iakaré, Khal Doren, Marfél, Floresta de Pedra, Grande Rachadura, Montanha de Kanta. Nomes candidatos: Vigia Alta (PA Cima), Porta Baixa (PA Baixo), Confluência de Évora (Cidade das Tribos), Ermida das Raízes (Casa da velha druida), Portel (Porti), Gresta (Grestin), Belierge (Bilierge), Pansar (Panshaw). Não substituem nomes existentes até homologação.
- SVG vetorial independente em public/assets/atlas/mereen-regional-revision-v1.svg; interface interativa alterna V1 e mapa geocultural original, filtros de ocupação, regiões, marcadores e nomes; mantém zoom/gestos existentes. A arte topográfica original não foi redesenhada: esta é cartografia temática vetorial, não um raster artístico final.
- 12 casas classificadas em modelos de poder propostos, sem criar soberanias definitivas. Concílios históricos unificados semanticamente; Palácio Resplandecente e Meister como instituições adicionais.

## QA e continuidade
Testes de dados adicionados, não executados em navegador ou runner. Verificar labels em mobile, pan/pinch, clique dos pontos, troca de mapa, aliases e leitura dos verbetes. A cartografia precisa revisão visual antes de merge. Não mudar main automaticamente. [Notion Mereen](https://app.notion.com/p/428da6a3ee2b815d96fbcb89e10f11ce).
