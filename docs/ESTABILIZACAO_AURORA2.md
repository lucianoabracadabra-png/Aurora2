# Estabilização Aurora2 — próximo ciclo (decisão 18-D)
Não iniciar nova expansão territorial até concluir o gate técnico do PR #6. Prioridade é estabilização e revisão estética global, não redesign disruptivo.

## P0 — integridade e release
- Executar `npm install`, `npm run check` (lint, testes, build), registrar logs reais e resolver falhas. O repositório contém bun.lock; a divergência de faixa de @google/genai foi corrigida para coincidir com a versão já resolvida. Validar bun install --frozen-lockfile em ambiente autorizado, sem atualizar dependências automaticamente.
- Verificar Vercel preview e fluxos essenciais em 360, 390, 768 e 1440 px, teclado, toque, zoom, foco e Escape; testar navegação Atlas, ficha, inventário, combate, dados, modais e persistência. Não tocar em dados de usuário nem credenciais.
- Conferir todos os imports de JSON, variantes de tema, fontes e falhas de carregamento. Revisar escala e dados de topografia, fluxo de drenagem e trajetos. Revisar regras de cálculo e regressões de arredondamento.

## P1 — consistência visual e usabilidade
- Auditar src/styles/cosmic-ui.css e src/components/ui/Modal.tsx contra modais especializados, especialmente AtlasModal, ItemsCatalogModal, DiceRollerModal e MiniCharacterSheetModal. Catalogar tokens de cor, tipografia, raio, espaçamento, contraste, foco, altura de toque e z-index.
- Estados loading, empty, error, retry e offline coerentes, skeleton sem salto de layout, animações de entrada/saída com reduced motion. Não simular carregamento em telas de dados locais.
- Mobile-first: evitar tabelas horizontais não essenciais, controlar scroll aninhado, preservar navegação e posição ao retornar, testar foco e leitores de tela.

## P2 — consolidação funcional
- Escala compartilhada: registrar demais mapas por correspondência espacial, sem igualar pixels de imagens diferentes. Validar escala numérica do mundo e Mereen com autor.
- Topografia: recalcular rotas com travessias fluviais, pontes propostas e inclinação; revisar bacias/biomas visualmente. Sete posições seguem propostas.
- Economia: validar faixas populacionais e tiers infraestruturais, coeficiente de pressão de preços, categorias de produto; conectar futura ficha de estruturas sem duplicar modificadores. Não substituir dados existentes.
- Revisar Arsenal V2.1 seletivamente conforme backlog; respeitar revert anterior.

Critério de conclusão: lint, teste e build verdes; QA visual documentado em quatro viewports; regressões críticas resolvidas; aprovação autoral das hipóteses e revisão do PR. Sem merge automático.

## Rodada 01 — auditoria e implementação
Ver relatório AUDITORIA_GLOBAL_AURORA2_01.md. Gate `npm run audit:release` separa riscos de implantação da compilação. O schema versionado tem 10 políticas públicas irrestritas e autenticação legada; NÃO implantar publicamente antes de resolver. Banco remoto não consultado nem alterado. PR #6 permanece draft.

## Rodada 02 — nova branch stabilization-cycle-02
A partir do merge 8c6185d, introdução de outbox por ator/entidade, CAS por updated_at, recuperação explícita, adaptação da ficha e combate, caminho de iniciativa/HP versionado, contrato de recuperação Cosmic, Atlas lazy e carregador modularizado. Preparação Auth/RLS exclusivamente em staging. CI adicionado, gate de segurança permanece vermelho enquanto schema legado público existir. Consultar ESTABILIZACAO_RODADA_02.md. Nenhum merge ou alteração de banco.
