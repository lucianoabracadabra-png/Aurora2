# Arsenal V2.1 — auditoria pós-merge e backlog

Data: 30/11/2026. Base: merge do PR #2, commit 749a2e1db7b9916a71f1f3e6c91cd34aedc05666.

## Escopo e evidências

A V2 entrega uma projeção editorial dos dados existentes, sem alterar motor de combate, PA, presets, schema ou regras canônicas. O preview Vercel do head 032186d retornou sucesso. Não foram executados nesta auditoria lint, suíte de testes, testes E2E ou inspeção visual em navegador. O deploy de produção do merge não foi confirmado. A revisão abaixo é estática; riscos não reproduzidos são identificados como tais.

## P0 — estabilização da experiência atual

| ID | Evidência / deficiência | Entrega e critério de aceite |
|---|---|---|
| UX-01 | ItemsCatalogModal.tsx: back() usa histórico de verbetes mesmo ao voltar de documento/comparação; não restaura doc/view, e no desktop o botão Voltar à lista não necessariamente remove a ficha. | Histórico tipado (lista, ficha, tabela, documento, comparação), restauração de estado e rolagem. Testar caminhos lista→ficha→regra→voltar e Novo Item→consulta→fechar sem modificar o rascunho. |
| UX-02 | switchSection() limpa busca, categoria e filtros; configurações de colunas/ordenação são locais de SourceTable e perdem-se ao desmontar. | Persistir estado por seção/folha; distinguir limpar explicitamente de mudar seção. Testar retorno e recarga. |
| UX-03 | Busca usa texto de linhas projetadas; campos exclusivos do JSON, aliases e texto do manual PA não são indexados integralmente. | Índice unificado por ID, busca em fontes, aliases e documentos, ranking por título/termo. Testar Dagger, Acuidade, rompimento e termos exclusivos do JSON. |
| UX-04 | Filtro de atributo usa substring e primeira ocorrência; 1 pode casar 10 e perfil Thrust/Swing pode ser confundido. | Filtros tipados por operador, unidade e perfil, sem calcular novas regras. |
| UX-05 | Ao abrir catálogo por Mochila, ação Usar reaproveita fluxo de preset; campos não representados continuam fora da importação. | Aviso explícito de campos apenas referenciais, testar readonly e preservação do rascunho. Nenhuma alteração de schema nesta etapa. |
| QA-01 | Preview Vercel bem-sucedido não comprova acessibilidade nem testes. | npm run lint, npm run build, npx tsx --test tests/system-audit.test.ts; E2E a 360/390/768/1440 px, teclado, foco, touch, tema e modo readonly. Registrar resultados reais. |

## P1 — acabamento editorial e coerência (prioridade de produto)

| ID | Atual | Proposta / aceite |
|---|---|---|
| ED-01 | Inspector repete blocos de cada folha e inclui JSON integral em detalhe. | Ficha editorial com Identidade, Perfis de ação, Proteção/Integridade, Traços, Contexto e Fontes. Deduplicar apenas apresentação; preservar acesso aos registros originais e divergências. |
| ED-02 | RawDoc mostra as sete abas recuperadas como tabelas brutas, inclusive linhas vazias. | Visão Geral como artigo; Auditoria como casos; Forja Exemplo/Do Zero como passos e formulários demonstrativos; Simulador como cenário estático; Fontes como referências; Questões Abertas como registros de decisão. A tabela original permanece acessível. |
| ED-03 | Manual PA renderiza linhas Markdown e pipes como parágrafos monoespaçados. | Renderização semântica de títulos, tabelas, fórmulas, listas e exemplos; índice navegável, custos marginais/acumulados distinguidos. |
| ED-04 | Status visual inferido por expressão textual, sem identificador/versionamento por regra. | Proveniência explícita por campo: fonte, versão, status original, escopo, conflito, decisão e data quando documentados. Não promover propostas automaticamente. |
| ED-05 | related() identifica relações por correspondência de texto; pode gerar relações genéricas ou falsas. RichValue só vincula termos inteiros separados por delimitadores. | Relações explícitas por ID quando disponíveis; marcar inferências textuais; glossário com aliases, links contextuais e retorno ao ponto original. Sem inventar associação. |
| ED-06 | Comparador usa getValue(), que retorna primeira ocorrência; não distingue vários perfis/linhas regionais. | Comparação por categoria e perfil (Swing, Thrust, disparo, região); destacar diferenças sem nota de superioridade, preservar unidades e fonte. |
| ED-07 | SOURCE_RECORDS possui 375 entradas sem URL de imagem. Galeria usa glifos. | Integrar somente imagens e descrições previamente documentadas; metadados de autoria/origem, fallback elegante e carregamento sob demanda. Produção de novas imagens/descrições exige etapa própria. |
| ED-08 | CSS editorial é isolado ao catálogo; inventário, editor e tabelas PA usam outros tokens. | Glossário compartilhado AP/PA/Precisão/Cobertura/Penetração/Rompimento; tokens de tipografia, cores e ícones reutilizados gradualmente nos componentes relacionados, sem modificar regras. |
| ED-09 | Galeria e ficha são variações da lista; visualização de ficha usa pequenos resumos, sem curadoria por tipo. | Layouts específicos de armas, escudos, armaduras, munições, consumíveis, ferramentas, traços e materiais. |
| ED-10 | Cabeçalhos agrupados derivam de nomes de colunas; tabela pode exigir rolagem extensa. | Grupos semânticos estáveis, colunas fixas, presets de visualização, unidades, densidade confortável e alternativa de ficha mobile. |

## P2 — visualização demonstrativa (não implica implementação no combate)

Itens não selecionados na primeira fase, dependentes de aprovação antes de implementação:
- Precisão × Cobertura: diagrama Adaga × Placas; separar abertura de perfuração física.
- Mapa das 15 regiões: apresentar proteção documentada por peça, sem compor camadas automaticamente.
- Timeline de AP: totais reais, distribuição de fases marcada ilustrativa quando não confirmada.
- Dice Growth: distribuição, média, mediana, máximo e probabilidade; níveis originais versus extrapolados.
- Escala de PA: exemplos de custos marginais/acumulados, sem substituir calculadora.
- Modo sessão/projetor, integração Atlas e genealogia de arquétipos: somente com associações documentadas.
- Movimento funcional, skeletons para carregamento real, estados vazios/erro e redução de movimento.

## P3 — motor mecânico (explicitamente adiado)

Não misturar com a revisão editorial. Cada alteração exige decisão canônica e testes:
- Ponto zero individual por arquétipo em vez de primeiro preset 3★ da categoria.
- Separar AP de Penetração; Força e Rompimento por perfil, alcance CAC/arremesso, disparo/recarga/munição.
- Escudos com bloqueio/ataque estruturados; proteção por região e ausência de proteção distinta de /5.
- Custos de Resistência +1 (1 versus 2 PA), desgaste, defesa, acertos 7+, precedência de fontes.
- Limites de PA no motor e conciliação de Dice Growth com documentação antiga.
- Importação sem perda, migração de schema e compatibilidade de itens existentes; evitar mudança silenciosa de dados salvos.
- Forja reversa, simulador de confronto, composição anatômica e auditor automático depois da estabilização.

## Arquitetura e desempenho

ItemsCatalogModal concentra renderização, navegação e estado; decompor em Workspace, Search/Filters, List/Gallery, SourceTable, Inspector, DocumentRenderer, Compare e ContextLink. Manter camada de consulta pura e testes independentes. Dados grandes são importados estaticamente; medir tamanho de bundle e INP, depois aplicar lazy loading, indexação pré-calculada e virtualização quando medição justificar. Evitar criar uma quarta fonte canônica; gerar projeções de consulta a partir de arquivos de origem e verificar drift em CI.

## Sequência recomendada

1. QA-01 e UX-01–05: estabilidade e confiabilidade.
2. ED-01–06: ficha, documentos e relações realmente editoriais.
3. ED-07–10: imagens, linguagem visual compartilhada e tabelas adaptativas.
4. Escolher visualizações P2 com o responsável pelo sistema.
5. Somente após homologação, iniciar P3.

Definição de pronto V2.1: 25 folhas acessíveis, 1088 linhas projetadas preservadas, 375 registros JSON rastreáveis; nenhuma regra proposta promovida sem decisão; busca e relações verificáveis; fluxo Novo Item intacto; testes registrados e experiência validada em mobile e desktop. Os números são da base V2 e devem ser recontados se a fonte mudar.
