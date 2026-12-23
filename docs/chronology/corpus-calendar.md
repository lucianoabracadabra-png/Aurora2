# Corpus — Era da Ascensão (E.A.) e sincronização da campanha

Referência autoral: [Calendário do Corpus — Era da Ascensão](https://app.notion.com/p/43fda6a3ee2b81e29fc8fa079cbebd30). Decisões concluídas em 23/12/2026.

## Cânone

- Ascensão de um humano que recuperou capacidades anteriores ao Terceiro Filtro no primeiro dia do ano zero. Escolas religiosas divergem quanto à interpretação; a instituição dominante e o nome do Ascendido ainda serão estudados. Uma reforma institucional de um calendário solar preexistente explica a estrutura convencional.
- 12 meses, 7 dias por semana, 365/366 dias; regra gregoriana (múltiplos de 4, exceto séculos não divisíveis por 400); ano zero válido. Semana gregoriana proléptica, segunda-feira primeiro.
- Nomes traduzidos e ancestrais são equivalentes, não dois calendários. Janeiro/Ianuar, Fevereiro/Februa, Março/Martis, Abril/Aperis, Maio/Maia, Junho/Iunor, Julho/Iular, Agosto/Augusta, Setembro/Septem, Outubro/Octem, Novembro/Novem, Dezembro/Decem.
- Ascensão: 1 Ianuar 0 E.A. Ruptura do Terceiro Templo: 1537 E.A., sem criação ou término de filtro. Presente oficial no momento da consolidação: **17 Iular (17/07), 1540 E.A.**
- Próxima conjunção dos dois sóis: 1543 E.A., ciclo nominal de 32 anos; dia e duração não determinados. O observatório ancestral de referência situa-se no hemisfério sul; a localização não está definida. Configuração lunar no ritual de Mogammet de 1537 é hipótese, não eclipse confirmado.

## Data comum e referências operacionais

O eixo é um índice inteiro de dias por campanha. Quando a campanha principal não possui um relógio publicado, o ponto zero usa:

| Calendário | Data de referência corrente | Precisão |
| --- | --- | --- |
| Corpus | 17 Julho / Iular, 1540 E.A. | Data autoral definitiva |
| Acordo | 1 Aren, 537 do Acordo | Ano autoral; dia operacional anteriormente adotado pelo Aurora |
| Luz | 27 Esh, 4.603.218.475 da Luz | Ano de trabalho baseado na referência anual; 21 de junho como solstício sul médio (17 de julho = dia 27) |
| Lágrimas | 17 Avirã, 248.889 das Lágrimas | Modelo médio calculado a partir da Luz e da época anual do Ferimento; não uma data do choro observada |

O cálculo das Lágrimas usa a fronteira de Esh no ano 4.602.969.587 da Luz, 27 dias depois como primeiro Avirã do ano lunar 1 (início do ciclo de 19 anos). A diferença inteira de dias no modelo solar é transferida à escala lunar; a regra de ano/lunação usa as fronteiras racionais existentes. O ano zero lunar conserva a convenção técnica anterior. A referência diária não torna o Ferimento necessariamente igual ao novilúnio observado, nem estabelece posições iniciais reais de Yacy e Uyara.

Os três últimos calendários têm a flag de referência provisória. Isso não impede cálculos consistentes; permite recalibrar seus marcos quando mais fatos narrativos forem definidos. Não transforma a cronologia universal aproximada ou o Terceiro Templo rompido em relógios correntes; são referências históricas. Não se supõe que a data de fundação do Acordo seja a primeira documentação externa da Tormenta.

A idade solar de trabalho no fim de T3 era Luz 4.603.218.472, e 0 E.A. corresponde em escala anual a T3 247.348 = Luz 4.603.216.935. Não interpretar essas aproximações como equivalência simultânea de janeiro, solstício e lunação. O Doram mostra anos E.A. e a conjunção nominal (1511, 1543, 1575...) usando a tradução anual; não anuncia um instante que não foi definido.

## Uso no Aurora

- Todos os quatro apps permitem navegar sem alterar a campanha e abrir Correspondências do dia escolhido; datas de referência aparecem com ≈ no conversor. Respeita a visibilidade dos calendários.
- O mestre pode avançar dias inteiros, ir para uma data em qualquer calendário ancorado (desloca todos) ou ajustar a referência de um único calendário (não desloca o eixo). Alterações são publicadas explicitamente, com revisão CAS e registro de histórico.
- Horas não são apresentadas; o minuto legado continua no schema 3 por compatibilidade, mantendo a datação lunar de pôr do sol de registros antigos. As ações novas avançam dias inteiros.
- Novas campanhas não herdam o presente do cenário principal. Relógios existentes não são sobrescritos nem reancorados por mera leitura. A inicialização da campanha principal deve ser publicada uma única vez; o banco não necessita de modificação estrutural.
- Datas consultadas antes da época de outro calendário não possuem correspondência; não causar erro de renderização nem extrapolar uma era não definida.

Validação: `tests/campaign-clock.test.ts` cobre as épocas iniciais, calendário civil, conversões em pares, viradas de ciclo, translação em ambos os sentidos, saltos, visibilidade, migração, histórico e preservação da campanha. `tests/browser/regression.cjs` verifica a navegação dos quatro apps e correspondências em celular/tablet.
