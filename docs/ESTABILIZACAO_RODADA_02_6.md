# Aurora2 — Rodada 02.6: separação de domínio e sincronização
Base 3e62419577dc597a5fdce207b653add34f9ab9e1; branch stabilization-cycle-02, PR #7.

- Inventário: seletores puros para carga, defesa, slots, locais e mochila; cálculo de PA extraído sem modificar fórmulas; criação/normalização/alteração de categoria e commit de itens separados da UI. Identidade continua fornecida pelo formulário; persistência de rascunhos de formulário não incluída. Os seletores preservam o comportamento de busca e ordenação existente.
- Combate: hook useBattleSync concentra hidratação, outbox, revisões, invalidação Realtime, guarda de saída e recuperação. Prontidão vinculada ao ator para evitar etapa de gravação durante a troca de conta. Sem alteração no protocolo remoto, RLS, regras de AP/HP ou SQL.
- Regressões adicionadas a tests/domain-operations.test.ts. Validação depende do GitHub Actions; não declarar CI verde antes dos resultados. Gate de release anterior continua bloqueado.
- Limites: ainda faltam decomposição de JSX dos formulários, persistência de rascunhos de criação/edição, auditoria visual e homologação Supabase real. Nenhum acesso a banco de produção, alteração canônica ou merge.
