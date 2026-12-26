# Livro da Casa · Bruxo · rodada 5 de 5

A versão 0.5 encerra a cobertura das 42 instalações. É material editorial em ensaio. Nenhuma aquisição, concessão de EXP, dívida ou alteração territorial decorre da importação.

- **biblia.md** reúne a regra de mesa, os casos, o balanço e o índice completo das instalações.
- **catalogo.json** contém 2.940 propostas. Para importação, use somente o vetor entries desta versão, com schemaVersion 2. Os 504 projetos já fazem parte do total. Os retratos em rodadas/ preservam versões de origem e não devem ser concatenados. A primeira rodada foi um mapeamento, sem registros de jogo.
- **core.json** tem 100 referências em separado. Inclui 7 níveis, 6 transições, 28 combinações de qualidade e perfil, 42 fichas de custo de construção e estação, 12 perguntas de atributos e 5 verificações. São regras e exemplos, não cem melhorias compráveis.
- **auditoria.json**, **integracao.md** e **ensaio.mjs** registram revisão, divergências e simulações.
- **manifesto-iconografico.json** define os caminhos futuros para ícone, miniatura e ilustração. Use o ícone que o Aurora já possui enquanto não houver arte. Nenhuma imagem integra esta versão.
- **regras.mjs** implementa cálculos locais de ensaio. **leitor.template.html** precisa passar pelo gerador. A cópia pronta está na raiz do pacote de distribuição.

Na raiz do repositório, com Node 22 ou superior, rode:

    node docs/qg/validate-catalog.mjs
    node docs/qg/ensaio.mjs
    node docs/qg/gerar-leitor.mjs Livro-da-Casa.html

Abra o HTML gerado no navegador. Os rascunhos vivem na aba até recarregar. O arquivo gerado duplica o JSON, por isso fica fora do commit. O leitor é para o mestre e pode conter ganchos de campanha. Não distribua o catálogo integral aos jogadores sem separar segredos.
