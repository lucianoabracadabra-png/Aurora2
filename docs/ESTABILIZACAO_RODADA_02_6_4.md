# Rodada 02.6.4 — arquitetura e ciclos de vida
Base: 2ec83ca, correção P0 confirmada no Preview pelo proprietário; application, browser, queue e staging-database aprovados. Sem acesso ao Supabase real.
- Combate sem seeds fictícias; leitura confirmada antes de edição, retry e exportação de rascunho preservados.
- Escopo de callbacks inclui papel/visão GM; iniciativas assíncronas verificam sessão e ficha após leitura.
- Preferência de nota fixada isolada por conta/ficha; histórico de rolagens com inscrições independentes e merge de eventos concorrentes.
- Criação exige INSERT confirmado, colisão de login não substitui ficha, formulário preservado em erro. Exclusão exige senha remota confirmada, sessão GM, revisão CAS, resultado exato; broadcast somente após confirmação. Evento remoto é invalidação de leitura, não comando de remoção local.
- Segurança Auth/RLS real ainda pendente; não confundir guards de UI com autorização de servidor. Não executar schema legado, não fazer merge, não tocar produção.

## Composição da ficha
- 3 eixos, 12 atributos, 24 perícias e 3 seções customizadas agora definidos por chaves tipadas; ordem, rótulos, ids, callbacks e classes preservados. Testes de contrato para eixos e histórico de rolagens. Corrigido tipo de previousTick, que não é exigido no contrato remoto legado.
