# Rodada 02.6.7 — Performance e ciclos de vida
Base 43e1fe9: todos os 23 cenários da fixture passaram, inclusive reload de item e habilidade; 8 cenários App passaram, último falhou por seletor não exato de título que inclui também o botão de exclusão. Correção mantém asserção de presença da ficha e de todas as requisições CAS.
- Rolador carregado sob demanda, escopo por sessão/ficha, reset em mudança de contexto.
- Formulários pesados de criação e edição do inventário em chunks separados, fallback de conteúdo dentro do diálogo existente.
- Canvas decorativo limitado a 2.073.600 pixels, até 550 estrelas, tempo por frame limitado, pausa quando oculto, resize coalescido, redução de movimento sem pulso CSS; sem redesign.
- Imagens de cards com carregamento lazy e mídia identificada pela URL.
- Não alterar regras canônicas nem produção. Medir build e validar regressões antes de release.

- Eventos Realtime por ficha coalescidos em janela de 40 ms, leitura serializada com invalidação trailing, rejeição de revisão anterior e cleanup ao desmontar; nenhuma confiança no payload remoto não verificado.
- Scroll da ficha limitado a uma leitura de geometria por frame. Atlas deduplica callbacks locais e evita atualização de estado após desmontagem; falha de decode não mascara imagem já carregada.
- Build produz métricas de bytes/gzip de toda a árvore estática inicial via manifest Vite, distinguindo chunks dinâmicos (sem orçamento arbitrário ainda).

- Acessibilidade sem redesenho: valores de atributo e rótulos de perícia acionáveis por teclado, nomes individuais dos controles de edição e GM, estado selecionado no roster e modos de mochila, imagens de roster lazy. Teste App compilado de primeira abertura lazy do rolador por Enter e central de recuperação sem gravação de ficha.

## Métricas e orçamento
3236bf3: index 1.472.070 bytes aprox.; chunks CreateItemFormBody 49,02 kB, EditItemFormBody 27,19 kB, DiceRollerModal 49,58 kB. a480baf: manifest inicial 1.473.037 raw / 417.106 gzip, 1 arquivo estático; total 2.782.451 raw / 703.569 gzip em 20 arquivos. Orçamento inicial 1.550.000 raw / 440.000 gzip, cerca de 5% de folga; revisão deliberada se o redesign exigir. Valores de build, não medições de latência em aparelho.
