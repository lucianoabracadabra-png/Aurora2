# Calendários celestes — implementação V3

Referências autorais: [Anos da Luz](https://app.notion.com/p/43fda6a3ee2b81219504cfc185e3b552) e [Anos das Lágrimas](https://app.notion.com/p/43fda6a3ee2b81d6a523d025ba151b70).

## Apps e escala partilhada

- A pasta Calendários conserva os apps de Acordo, Corpus, Luz, Lágrimas, Universo, Terceiro Templo e Outras cronologias. Luz e Lágrimas têm navegação própria, sem semanas, e consulta independente do relógio.
- O mestre publica as âncoras por calendário e avança o mesmo tempo decorrido da campanha; os jogadores consultam apenas o que está visível. Consultar um ano, Arco, lunação ou dia não modifica uma campanha.
- Sem âncora, o app mostra uma data de exemplo explicitamente identificada. Não se deduz uma data presente das correspondências históricas.
- Acordo continua com 10 meses, Dias de Acerto e intercalário próprio; Corpus continua convencional (gregoriano provisório), até a decisão autoral.
- Nenhuma mudança SQL, RLS ou alteração automática dos dados remotos.

## Anos da Luz

Babsin corresponde ao nosso Sol; a escala da Luz parte da idade solar, não da idade do universo. O marco histórico de trabalho é Luz 4.603.218.472 = Corpus 1537 = T3 248.885; Corpus zero = T3 247.348 = Luz 4.603.216.935. Essas equivalências são anuais, referentes à cronologia histórica — não são uma âncora matemática do instante presente.

O ano é dividido em oito Arcos (Esh, Aeth, Zahir, Khem, Ezir, Urem, Nem, Thar), cada qual com En, Reth e Un. A roda solar permite escolher Arco e fase, com dias consultáveis. A fronteira média de cada uma das 24 fases é calculada pela fração exata de um ano de 365,2422 dias, arredondada para cima ao dia inteiro. Arcos de 45/46 dias, fases de 15/16, anos de 365/366. Não acumula erros de ponto flutuante ao longo de bilhões de anos.

O segundo sol tem ciclo de 32 anos. A roda e a tabela Doram apresentam uma posição **teórica** no ciclo numerado a partir do ano zero (convenção de software); nem a fase observada nem a data de conjunção estão calibradas. Nenhum evento é disparado automaticamente.

## Anos das Lágrimas

- Lúnasa é a Lua principal; Yacy (cristal de Ânima) e Uyara (cristal do Vazio) orbitam em sentidos opostos, com períodos nominais de 13 e 21 dias.
- 19 anos, 235 lunações: anos 3, 6, 8, 11, 14, 17 e 19 têm a 13ª lunação, Yanduré. O ano 0 técnico é a posição 19 do ciclo anterior.
- Avirã, Teyrá, Umerã, Ymará, Anuiré, Toarã, Apué, Iramé, Ytorã, Mairu, Nairá, Orumã; Yanduré nos anos intercalares.
- Uyaré, Airã, Tayé, Iverã, Yaciré, Arumé, Nuerã e Tumaré, oito fases que contêm todos os dias sem sobras. Cada lunação tem 29 ou 30 dias.
- Modelo médio: 19 anos solares de 365,2422 dias divididos por 235 lunações = aproximadamente 29,53022 dias. Fronteiras exatas racionais, arredondadas para cima. A regra religiosa é o primeiro novilúnio após o solstício de inverno; o modelo representa a contagem regular, não determina solstícios locais ou novilúnios observacionais sem uma referência física.
- A data muda ao pôr do sol. Enquanto não existe observatório/latitude de referência, 18:00 no relógio partilhado é a aproximação explícita da V3; à meia-noite não há uma segunda virada.
- As órbitas e fases são ilustrativas, não uma efeméride. Alinhamentos longitudinais nominais a cada 273/34 ≈ 8,03 dias; configuração relativa repetida em 273 dias. A inclinação, posição inicial e observação real não estão calibradas; alinhamento longitudinal não significa eclipse nem efeito mecânico garantido.

## Compatibilidade

Schema V3 lê tanto V1 quanto V2. Os calendários da Luz e das Lágrimas anteriormente gregorianos são convertidos pelo ordinal do **ano da data corrente**, preservando o instante da campanha e a âncora antiga em `legacyAnchor`; a nova referência fica provisória. Se o ordinal ultrapassa o ano mais curto das Lágrimas, passa naturalmente ao ano seguinte. A conversão não inventa âncoras ausentes. A migração V1 de Acordo conserva sua semântica. Revisão, hora, tempo decorrido, outros calendários, permissões e demais dados não são alterados pela leitura. A publicação explícita do mestre grava a nova versão; versões desconhecidas são rejeitadas.

Testes: `node --import tsx --test tests/campaign-clock.test.ts` (limites, grandes anos, ciclos completos, navegação variável, referência de pôr do sol, migração, renderização e autorização).

## Consolidação do Corpus e referências correntes

O Corpus foi ratificado e os quatro calendários da campanha principal têm referências operacionais no mesmo eixo diário, conforme [Era da Ascensão e sincronização](corpus-calendar.md). As regras matemáticas próprias de cada calendário e a compatibilidade do schema 3 permanecem. Horários não são apresentados.

## Mostradores e exploração visual

- Luz: Babsin percorre o anel dos oito Arcos, enquanto o segundo sol percorre um anel interno com escala própria de 32 anos. O setor de referência do Doram corresponde ao **ano** da conjunção, 1543 E.A. e seus múltiplos de 32 anos; a posição dentro de cada ano é apenas uma interpolação visual, não uma data de conjunção observada. Sem correspondência civil disponível, o mostrador usa o ciclo teórico e o identifica como tal.
- Lágrimas: Lúnasa tem terminador contínuo ilustrando a progressão dentro da fase; Yacy e Uyara são cristais em órbitas elípticas opostas, com seus períodos já estabelecidos. As posições seguem os mesmos raios das órbitas desenhadas. Não há previsão de eclipse ou de influência concreta.
- Ambos: consulta local por controle deslizante, avanço/retrocesso e reprodução pausável. Luz percorre o ano solar ou o Doram, Lágrimas percorre a lunação. A animação das posições acompanha a seleção, respeita a preferência por movimento reduzido e não altera o relógio compartilhado nem publica datas. Os ciclos também continuam disponíveis pela navegação anterior.

## Precessão dos anéis lunares — referência de visualização

Yacy e Uyara voltam a ser esferas luminosas (respectivamente ciano e violeta, a segunda mais escura), sobre os planos elípticos e inclinados da representação anterior. Cada corpo permanece sobre a sua própria órbita durante a rotação do plano; o tamanho aparente varia levemente para sugerir profundidade.

- Oscilação relativa: ciclo completo de **32 anos solares**, com dois alinhamentos dos planos por ciclo, a cada **16 anos**. A inclinação compartilhada também oscila suavemente; a separação esquemática é de até 28°. Os anéis não precisam ter raios iguais para estar alinhados.
- Referência operacional proposta: início de Esh no ano da Luz correspondente a 1537 E.A. no eixo de trabalho. O alinhamento seguinte é aproximadamente em 1553 E.A.; o Doram solar continua com 1543 E.A. como ano de conjunção independente. A escolha de 1537 serve para investigar a hipótese lunar ligada ao ritual de Mogammet, **não** estabelece que houve eclipse, ocultação ou interferência no ritual.
- O modelo usa 365,2422 dias por ano solar, sem modificar a duração da lunação (29,53 dias), a circulação de Yacy (13 dias), Uyara (21 dias) ou as regras de intercalários. Uma diferença angular ilustrativa menor que 0,1° é apresentada como alinhamento.
- A consulta da inclinação percorre os 32 anos e permite saltar diretamente às duas referências de alinhamento. É puramente visual, não altera datas publicadas e não concede efeitos mecânicos. Sem correspondência de Luz disponível, a visualização usa a época lunar de trabalho documentada.
