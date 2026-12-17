# Aurora2 — Cosmic UI Polish

## Scope
Visual-only iteration based on restored main 3aa13ee. Preserve Cosmic Glassmorphism, page architecture, current sections, data, existing interactions, colors with gameplay significance, and all rules. The Arsenal redesign is not reintroduced.

## Shared contract
- Modal: dark violet surface, 24px radius, 80% backdrop, 200ms entrance, consistent header, close affordance, icon and footer. Keep widths, stacking and handlers. Confirmation retains danger/warning semantics.
- Sections A–E: A = main glass/Bento; B = attribute headings; C = statistic/inner surfaces; D = access/VaultBar; E = collection/Mochila. Nested shared cards lose redundant blur/shadow, not content.
- Controls: Button variants, numeric and auto-growing fields, checkboxes, sliders, existing semantic tablists. Numeric values and event handlers unchanged.
- Fonts: existing Plus Jakarta Sans and JetBrains Mono; 11px metadata, 13px functional text, 13px section heading, 16px modal title.
- Glow: quiet baseline, active accent, special gameplay glow preserved. Reduced motion keeps static indicators.
- Touch: 44px for major controls and close affordances on coarse pointer; compact controls retain density. Sliders get larger interaction height.
- Feedback: common spinner for shared Button and assistant, aria-busy on authentication, status on atlas loading, muted empty states in inventory/notes/roll bucket/guide. No fake loading.
- Existing custom dialogs receive opt-in shared classes without changing portals or dismiss logic.

## Limits / next review
This is a foundational pass, not a claim of complete visual parity. Existing specialized controls (dice, HP cells, atlas tools, rarity effects), custom footer/header markup, native select styles outside dialogs, and exceptional compact controls require individual visual review. Exit animation is not implemented: immediate unmount is preserved rather than changing modal lifecycle or stack semantics. Some existing loaders/empty/error states retain their own markup. No blanket global resizing of compact game controls. The user requested no automatic merge.

## Acceptance / manual verification
- npm run lint; npm run build; npx tsx --test tests/system-audit.test.ts
- Compare pre/post screenshots at 360, 390, 768, 1440px: character sheet; inventory create/edit/detail; nested catalog; dice; notes; Atlas; auth; confirmation; crop; GM modifiers; rest.
- Check focus/escape/stacking, scrolling, touch, action hierarchy, reduced motion, loading/empty/error, rarity and skill level effects.
- Verify no data or mechanics files changed; compare existing flow handlers.
- Reject any regression in map viewport, health cells, item import, dice or combat.
- Browser visual review and test execution have not been performed in this connector-only session. 

## Estabilização 01
FeedbackState compartilhado, spinner/skeleton real, erro global recuperável; foco de teclado opt-in em Modal, ConfirmModal, AuthModal e Atlas; restauração de scroll da pilha, safe areas e drawer rolável. Estado inicial de seções não oculta conteúdo; canvas responde à mudança de reduced-motion e visibilidade. A saída animada permanece pendente: não atrasar desmontagem/limpeza da pilha sem QA. Conferência visual em navegador pendente.

## Cosmic UI 2.0 — fundação incremental (rodada 02)
SyncDraftBanner unifica estados recuperáveis, exportação e descarte explícito; loading de troca de ficha/combate e Atlas sob demanda. Títulos de modal quebram linha em vez de cortar. Formulários coarse pointer em 16px, ações de rascunho adaptáveis, status vivo na navegação, redução de animações de feedback, Atlas com grupo de camadas recolhível e foco SVG. Sem substituir cores/efeitos de gameplay. Revisão visual individual (incluindo inventário, rolagens, notas, descanso e animação de saída dos modais) ainda pendente; não é conclusão do redesign Cosmic UI 2.0.


## Rodada 02.2
Chromium aprovou modal/confirm/foco/overflow e recuperação em 360,390,768,1440; exportação e App compilado com API sintética. LazyAtlasModal centraliza entradas; chunk Atlas independente. Artefatos no run 47368827263. Revisão individual completa continua pendente.


## Rodada 02.3
SnapshotReview responsivo integrado à ficha; escolhas explícitas, campos de JSON longos e fallback/erro. Teste App compilado em 390px confirma reconciliação de campos de duas versões. Catálogo lazy com fallback Cosmic, reinicia filtros ao fechar. Ver relatório e artefatos do run 47380645530.


## Rodada 02.4
Saída compartilhada Modal/ConfirmModal 160ms com foco e reduced motion; rolador com foco e cancelamento; moeda com grid mobile e histórico efetivo. Browser valida os novos cenários e captura interfaces sintéticas. Portais especializados e redesign por ferramenta pendentes.


## Rodada 02.5
Painéis de equipamento, bolsa, timeline, fila, GM e dano extraídos. Catálogo com registros expansíveis, paginação e tabela; contexto de navegação, focus trap nos quatro portais de inventário, lazy/fallback compartilhado. Testes Chromium aprovados; não corresponde à revisão visual integral do Atlas ou de todas as ferramentas. Ver relatório ESTABILIZACAO_RODADA_02_5.md.


## Modal Polish — 16/12/2026 (base main 91394d92)

Escopo: convergência estética, sem laboratório, redesign, layout novo, mudanças na engine, persistência ou regras. O contrato de superfície, ícone, título, fechamento, controls e transições passa a ser fonte de verdade; os conteúdos e cores semânticas permanecem.

- Background/História, detalhes/criação de traços e modais de modificadores usam o Modal compartilhado. O fluxo de formulário, edição em tempo real e confirmação de exclusão permanecem.
- Identidade: accentColor explicitamente levado às raízes dos portais de história, retrato, seleção de origem e recorte; somente a estrutura visual recebe o destaque, os controles especializados mantêm seus códigos de cor.
- Notas: lista e editor preservam portais, navegação, metadata, cores de nota e ações; notificações usam a mesma moldura e acento pessoal.
- Campanhas/companheiros: classes compartilhadas de seleção, campos e superfícies internas; tabs responsivas; os cartões e conteúdo da ficha reduzida não foram redesenhados.
- Descanso, dado, recorte, moedas, armazém, configuração de imagem, PA, inspeção/equipar e formulários de item: opt-in de classes, preservando pilha existente, formulários, controles especializados e efeitos semânticos, incluindo raridade.
- ConfirmModal permanece compacto, com tom perigo/aviso e foco de cancelamento. Redução de movimento preservada.
- QA: fixture sintética em 360/390/768/1440 para história, traços, modificadores, lista/editor de notas, campanhas e companheiros; valida geometria, superfície, raio e fechamento, além de capturas e navegação. Não usar fichas reais em testes. A execução depende do CI de PR; não assumir aprovação antes dos resultados.


## Login — 17/12/2026
- Seleção de personagem: desaparecimento da constelação (0–0,5s), deslocamento do card real capturado por posição/tamanho (0,5–1,3s), giro 3D no eixo vertical (1,3–4,3s) e brilho/saída (4,3–5s), **depois** da validação da senha e da saída do modal. Cinco voltas em 3s com entrada/saída gradual da velocidade e aura; só entrega o resultado autenticado à ficha ao terminar. Senha incorreta e cancelamento não disparam a animação; Escape após autenticação pula o efeito e abre a ficha; reduced motion abre a ficha sem atraso. Mestre e criação de ficha preservados.
- Parallax: calibração pelo primeiro sensor válido, rotação de eixos por orientação da tela, zona morta, suavização independente da taxa de quadros, limites de intensidade por camada e reset ao trocar orientação/visibilidade. Mouse desktop preservado; navegador com permissão explícita solicita a autorização nativa no primeiro toque/interação válida, sem botão adicional; se negada, ausente ou reduced motion, o login continua funcional. Testes sintéticos do canvas e do fluxo em Chromium; validação em dispositivo físico continua necessária.

- Carrossel circular: retratos da campanha selecionada e card de criação como primeiro card de cada ciclo, sem setas ou botões externos; ciclos equivalentes sem salto visível. Deslocamento para a esquerda a 22 px/s desde a abertura, retomada após 1 s sem interação. Arraste, toque e rolagem coexistem; congela durante seleção/senha/criação, não avança com foco de teclado ou reduced motion. Campanha vazia mantém apenas o card de criação centralizado. A animação pós-autenticação mantém a origem do card clicado, inclusive nas cópias visuais.

- Retratos do login sem a camada de degradê escuro sobre a imagem nem a máscara lateral da esteira ou as sombras pretas externas dos cartões vizinhos; mantém brilho de borda, recorte do carrossel e sombra localizada nos textos para legibilidade.

- Esteira do login de borda a borda, sem os limites horizontais do cabeçalho e sem alterar as dimensões dos retratos. Número de repetições ajustado pela largura efetiva da viewport e do ciclo, mantendo continuidade circular em telas ultrawide e campanhas pequenas; cabeçalho e seletor mantêm margens originais.
