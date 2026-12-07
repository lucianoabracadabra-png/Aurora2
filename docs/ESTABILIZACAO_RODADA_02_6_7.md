# Rodada 02.6.7 — Performance e ciclos de vida
Base 43e1fe9: todos os 23 cenários da fixture passaram, inclusive reload de item e habilidade; 8 cenários App passaram, último falhou por seletor não exato de título que inclui também o botão de exclusão. Correção mantém asserção de presença da ficha e de todas as requisições CAS.
- Rolador carregado sob demanda, escopo por sessão/ficha, reset em mudança de contexto.
- Formulários pesados de criação e edição do inventário em chunks separados, fallback de conteúdo dentro do diálogo existente.
- Canvas decorativo limitado a 2.073.600 pixels, até 550 estrelas, tempo por frame limitado, pausa quando oculto, resize coalescido, redução de movimento sem pulso CSS; sem redesign.
- Imagens de cards com carregamento lazy e mídia identificada pela URL.
- Não alterar regras canônicas nem produção. Medir build e validar regressões antes de release.
