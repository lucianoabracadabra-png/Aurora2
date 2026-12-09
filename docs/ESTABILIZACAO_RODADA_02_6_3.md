# Aurora2 — 02.6.3: fronteiras visuais antes do Cosmic UI 2.0
Base 20c2d19ebf0bfb4a7403ec1d803f94be755a47a0 (02.6.2 passou aplicação, fila, browser e banco descartável; release-security permanece bloqueado).

- Mochila e inspeção extraídas em BagPanel e ItemDetailsCard; configuração de atributo/perícia extraída em AttributeRollConfig e SkillRollConfig. Contratos tipados, regras e fluxo mantidos.
- Controles de mutação explícitos desabilitados/ocultos em readonly; timer de toque longo limpo no unmount.
- Auditorias estáticas seguem os arquivos responsáveis, sem relaxar exigências. Nenhuma alteração em SQL, produção ou main. Validação CI obrigatória.

## Consolidação
- b0080ce: diário de rascunhos de inventário em memória, isolado por conta/ficha e com impressão digital do item para rejeitar edições concorrentes ou removidas. Não sobrevive ao recarregamento total; descarte explícito.
- 37e4daf: ItemFormDialog, controles comuns de rolagem, teclado e relações ARIA das abas.
- 089a820: fronteira de mutação da ficha vinculada à geração de identidade/permissão; extração das 23 ações, regeneração e construção de solicitações de rolagem, sem alteração das fórmulas. Hidratação remota separada. CI application/queue/staging aprovado; browser em execução na última consulta.
- Câmera do Atlas: hook independente, matemática pura, cancelamento de RAF/timer, restauração limitada ao mapa/visão ativos e transição de pinça para arraste sem salto. Testes de domínio e navegação adicionados.

## Evidências e limites
Runs 47881858576, 47882515488 e 47883163770: application, queue, browser e staging-database aprovados; release-security falha por bloqueadores legados. Últimos commits exigem validação própria. Sem alterações SQL, deploy, main ou banco real. Permanecem: recuperação durável de rascunhos de formulário, homologação real de segurança/RLS autorizada, performance/gestos em dispositivos físicos, e decomposição adicional de App/Atlas/formulários extensos onde útil. A fase visual deve iniciar somente sobre baseline técnico verificado, sem confundir aprovação de testes sintéticos com autorização de release.
