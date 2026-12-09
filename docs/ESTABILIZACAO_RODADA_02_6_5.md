# 02.6.5 — Auditoria funcional (primeiro corte)
Escopo: contratos assíncronos, proteção de formulários e validação de resposta do combate. Abilities: lane de cancelamento por formulário e contexto, merge de sugestão preservando alterações humanas feitas durante a chamada, mensagens de erro, conflito explícito ao aplicar refinamento sobre habilidade modificada, chave de conta/ficha e cleanup. Testes sintéticos de recusa de criação/exclusão e merge de campos. Nenhum acesso remoto real.

## Próximos focos por tamanho do código (bytes, baseline 2eb7f01)
| Componente | Bytes | Risco |
|---|---:|---|
| CreateItemFormBody | 88824 | formulário extenso, repetir contratos de rascunho |
| auroraTools | 84509 | contratos de ferramenta/efeitos |
| InventoryManager | 69630 | estados e dialogs |
| AtlasModal | 65189 | lifecycle de imagem e gestos |
| Abilities | 63211 | requisições e edição concorrente (primeiro corte) |
| EditItemFormBody | 54886 | divergências criação/edição |
| BattleTrackerEnvironment | 52004 | operação e estado de combate |
| FocusExpModal | 50516 | cálculo e aplicação de EXP |
| UserGuideModal | 45987 | custo de render e documentação |
| auroraParser | 42273 | validação de entradas |

Pendências: homologar CI, rascunhos duráveis, autenticação real e staging autorizado; nenhuma mudança de regras, produção ou schema. A forja ainda utiliza o modelo de credenciais legado; não tratar cancelamento como autorização servidor.

## Assistente Aurora — risco P0 de sobrescrita
- NLP/LLM e undo não aplicam snapshots integrais sem comparar a base com o estado atual; confirmação de commit React antes de indicar sucesso. Guarda de escopo de App permanece obrigatória. Conflito rejeita a operação em vez de reconciliar automaticamente.
- Cancelamento de requisições ao fechar, cleanup de reconhecimento de voz e foco, histórico por conta/ficha limitado a 80 mensagens/provedor, sem snapshots integrais no storage, undo somente da última operação confirmada. Histórico global legado preservado, não migrado automaticamente.
- Teste puro de concorrência/undo. Ainda requer homologação com IA real e testes de voz em dispositivos físicos.

## Evidência e correções de fixture
2eb7f01: application, browser (20 fixtures + 7 App compilado), queue e staging-database aprovados. 00e648c: application/queue/staging aprovados; browser passou até criação duplicada, mas teste de exclusão não encontrou o botão (o GM exige >1 ficha). Fixture corrigida adicionando um segundo personagem sintético. Novo teste confirma commit real React e rejeição de snapshot concorrente. Sem alteração de regra de exclusão da última ficha. Gate release-security continua intencionalmente bloqueado.
