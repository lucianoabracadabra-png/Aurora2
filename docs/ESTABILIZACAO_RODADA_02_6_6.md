# 02.6.6 — Integridade e recuperação

Primeiro corte: rascunhos locais de criação/edição de itens com envelope versionado, chave por conta/ficha/formulário e escritor independente por página. Sem gravação automática em inventário ou Supabase. Versões concorrentes preservadas; exportação de JSON e descarte apenas de versões observadas. Limite de 512.000 caracteres por registro, fallback em memória com aviso explícito. Registros inválidos preservados sem aplicação. Criação exige confirmação na ficha antes de limpar rascunho; persistência remota continua sob outbox/CAS. Testes de reload, isolamento, quota e concorrência. Teste de exclusão verifica que todas as tentativas têm usuário e revisão exatos (cliente pode repetir), sem alterar regra de exclusão.

Limites: armazenamento depende do navegador e origem Vercel; não é backup remoto. Rascunhos concorrentes não são mesclados automaticamente; exportação permite comparação. Acesso local não equivale a autorização de servidor. Não alterar schema/produção/main.

## Habilidades
Formulário manual recuperável por conta/ficha e habilidade, inclusive tag em edição. ID de criação estável no rascunho, revisão de edição comparada no ponto de mutação, confirmação de estado antes de descartar. Fechar não significa descartar; exportar e descartar explícitos. Refinamento IA inclui guarda de versão no updater. Exclusão bloqueada quando há rascunhos do alvo. Cópia da forja não sobrescreve rascunho de criação. Correção do descarte após falha de quota no journal compartilhado.

## Validação de navegador
Fixture anterior alternava a identidade para Bob antes do teste chamado Alice e recarregava em Alice. Corrigido para definir e verificar a identidade antes de escrever e após reload, sem enfraquecer o teste. Adicionado cenário de recuperação real de habilidade e confirmação de criação. Restaurar um rascunho sem editar não cria outra versão; voltar aos valores iniciais não descarta automaticamente um rascunho de edição.

## Central de recuperação local
Menu principal oferece exportação por versão e pacote de rascunhos da conta/ficha selecionada, inclusive registros órfãos ou inválidos. Não há importação automática nem exclusão pela central. Guarda de saída/reload agora inclui formulários voláteis. A central não é backup do banco nem recupera dados de outros domínios ou dispositivos.

Fixture de habilidades montada somente sob demanda, em região identificada. Seletores de inventário e habilidade delimitados para não confundir controles de componentes diferentes. Não alterar comportamento produtivo para contornar teste.
