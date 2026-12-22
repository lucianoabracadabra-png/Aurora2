# Calendário do Acordo — implementação do relógio de campanha

Referência editorial: [documentação canônica, 22/12/2026](https://app.notion.com/p/43eda6a3ee2b8190a7d8c03381445b19).

## Regras

- Identificador persistido `tormenta` (mantido para compatibilidade), nome exibido Calendário do Acordo.
- 10 meses de 36 dias, seis semanas de seis dias. O dia 1 de cada mês é Aq.
- Aren, Doven, Tiren, Khalen, Varen, Suren, Zayen, Eshen, Naven, Othren.
- Aq, Tem, Khem, Rem, Zem, Sham.
- O período complementar usa a chave técnica `month: 0`, sem ser um 11º mês. Balanço, Quitação, Memória, Pactos e Passagem. Volta somente nos anos positivos divisíveis por 4 e não por 128.
- 46.751 dias em 128 anos (média 365,2421875).
- Ano de referência 537; 1 Aren às 08:00 é apenas uma âncora provisória para uma campanha principal ainda sem data persistida.
- Ano zero permanece uma convenção interna de compatibilidade (365 dias, sem intercalário); não representa uma afirmação histórica. Não pode ser sincronizado como âncora definitiva do Acordo.
- As outras escalas conservam suas âncoras e regras antigas de software. Não há sincronização automática entre Corpus, Luz, Lágrimas ou Acordo.

## Migração schema 1 → 2

Na leitura de um relógio salvo em schema 1, o antigo mês/dia gregoriano do calendário `tormenta` é convertido pelo ordinal dentro do ano da âncora (ex.: 6 de maio de 537 → 18 Khalen, ano 537). A referência a um 366º dia num ano do Acordo de 365 dias passa para 1 Aren do ano seguinte. A âncora antiga é preservada em `legacyAnchor` e a nova marcada provisória. O instante da âncora (`elapsedDay`), o tempo já decorrido, a hora, a revisão, os demais calendários e os demais dados da campanha são preservados. Uma leitura não grava o banco.

O mestre deve revisar e clicar em **Publicar tempo** para gravar a versão 2; o mesmo mecanismo de revisão e atualização condicional continua vigente. Clientes antigos incapazes de interpretar schema 2 recusam o registro em vez de regravá-lo incorretamente. Não requer migração SQL. Registros de versões desconhecidas permanecem protegidos e não são sobrescritos.

## Validação

`node --import tsx --test tests/campaign-clock.test.ts` cobre a contagem, o ciclo completo de 128 anos, ida e volta nos Dias de Acerto, alinhamento das semanas, datação provisória, migração e autorização/revisão de escrita. A integração em produção deve passar por lint, build e smoke test do modal antes de publicar o schema 2 no banco.
