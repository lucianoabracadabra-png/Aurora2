# Aurora2 — 02.6.3: fronteiras visuais antes do Cosmic UI 2.0
Base 20c2d19ebf0bfb4a7403ec1d803f94be755a47a0 (02.6.2 passou aplicação, fila, browser e banco descartável; release-security permanece bloqueado).

- Mochila e inspeção extraídas em BagPanel e ItemDetailsCard; configuração de atributo/perícia extraída em AttributeRollConfig e SkillRollConfig. Contratos tipados, regras e fluxo mantidos.
- Controles de mutação explícitos desabilitados/ocultos em readonly; timer de toque longo limpo no unmount.
- Auditorias estáticas seguem os arquivos responsáveis, sem relaxar exigências. Nenhuma alteração em SQL, produção ou main. Validação CI obrigatória.
