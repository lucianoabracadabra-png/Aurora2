# Magnum Opus — Varredura 519

02/01/2027, 10h BRT (13h UTC). Mechanica — autoridade histórica de EXP, autoavaliação, votos e integridade da importação de lançamentos. Retomada [518](MAGNUM_OPUS_RESEARCH_518.md), head bcf771bbd8965d36474dff506b394687d0c8c149, 519 ausente (404) antes da escrita e antes do commit; fila, Activity, sala e checkpoint lidos. Continuidade [380](MAGNUM_OPUS_RESEARCH_380.md), [507](MAGNUM_OPUS_RESEARCH_507.md), [513](MAGNUM_OPUS_RESEARCH_513.md), [516](MAGNUM_OPUS_RESEARCH_516.md). Ler histórico, não alterar fichas ou produção, não homologar nova distribuição. Sem nova inspeção de runtime/código; não repetir problemas estáticos de 516.

## Autoridade e evolução do procedimento

[Conversa individual 2021–2022](https://drive.google.com/file/d/1nNrW1gATC9cpXQBgB006KJ_nrpzzYfOJ/view) (44410 linhas) 22/06/2021 l3897–3924: discussão do total calculado a partir do DB e gasto manual, autor propõe discriminar total/restante/gasto, jogador só incrementa gasto; exemplo de 490 em fórmula de desenvolvimento, não orçamento atual. Declara que script funcionou l3891–3895, sem acesso ao script nem execução verificada nesta rodada. 13/12/2021 l26900–26902 autor autoriza evoluir usando EXP da sessão 0 naquele caso e solicita roxas; não regra universal de aprovação automática de todo formulário.
[Conversa coletiva](https://drive.google.com/file/d/1TC2Ldec1rSccQq7Fi_NIGxY2BnvBtSpZ/view) (44361 linhas):
- 14/12/2021 l2220–2249 mestre informa uma ficha respondida corretamente ganhou 24, pede correções nas incompletas; corrige instrução «somente três» notas 1–5, jogador recorda sistema anterior sem comprovação de fórmula. L2395–2416: dois votos cada para Kane e Agin em criatividade, quatro personagens com um voto cada em interpretação, +6 criatividade aos dois, +3 interpretação acrescido de +2 pelo mestre para todos, total extra 11 para Kane/Agin, 5 para os outros; pede anotação separada. Não pressupor pontuação de todos os votos em outras sessões.
- 02/02/2022 l10881–10903: resposta é cena/opinião e nota é intensidade/importância narrativa; evitar repetir. L11068–11088: cada + vale 3 naquele anúncio (M'Okta interpretação +++=9, Kane +3, ideias Kane3/Agin6/Sieg3); opinião do mestre explicitamente sem EXP no item seguinte. Não somar novo bônus de mestre nessa distribuição.
- 21/02/2022 l12720–12728: mestre declara ter colocado EXP extra; Kane 4 votos a2 + mestre3 +1/3 =12, Sieg 1 mestre e 1/3 =3, Agin 3 votos+1/3 arredondada a1+mestre=10, M'Okta mestre=3. A fração não tem regra uniforme recuperada (Sieg diferente de arredondamento de Agin); não fixar o divisor, arredondamento, compartilhamento ou duplicar votos. Mudança comprovada frente a 02/02 no exemplo declarado.
- 05/04/2022 l21142–21191: autor exemplifica resposta de cena e nota pelo jogador e contra-resposta com nota pelo mestre; 3 roxas respondidas todas (arco/holofote/magia), 3 azuis (interpretação/ideia/opinião narrativa, destinadas a feedback/indicação, admite citar a si), somente 3 brancas a escolher. Exemplo de holofote dado por Kane para Aboo, nota ilustrativa; não regra de ganho de ambos. Esta fonte identifica a intenção das duas avaliações, mas não atribui autoria de cada célula de todo legado. L21268–21285 (06/04): voto de mestre separado, premiação especial sugerida «Globo de Ouro» sem quantia explícita. L28038–28054 (23/05): mestre diz ter distribuído EXP da mesa passada, + sozinho e / dividido, sem enunciar valores na passagem. L41839–41852 (11/10): tabela de números de interpretação/ideia e falta indicação de um participante; números sem unidade explícita, não afirmar se votos ou EXP efetivamente creditados.
- Quatro camadas distintas: relato do jogador, avaliação/contra-avaliação, prêmio nominal autorizado, gravação contábil. Instrução histórica de gasto pelo jogador não dá autorização atual de alteração direta da parcela de campanha no Aurora2.

## Contraprova dos registros de Sheets — 4 versões

[Agin OLD](https://docs.google.com/spreadsheets/d/1khjxxcKZQq589UKeZjXMhxBmjQ6D878CTQyiof2MzEw/edit), [Agin posterior](https://docs.google.com/spreadsheets/d/1OddIOpignIuhLxYAoeSi139Kv3bVk7x4KoIQ_zcalW0/edit), [Sieg OLDc](https://docs.google.com/spreadsheets/d/1bTLy1wldXLuB8_dmmAxjEyJA6zCVVAUtZgIVLaQsOQ8/edit), [Sieg posterior](https://docs.google.com/spreadsheets/d/1Rz9ah8j889rDmJBpnudos_RthUUiPqCjLUBUkOi4D3M/edit). EXP DB A1:BM400 valores e W1:BM410 fórmulas, EXP AM30:AN46 fórmula/valor, CHAR F11:N11 valor. W/X históricos são valores literais armazenados, não fórmulas ativas, portanto recálculo moderno não reconstitui necessariamente a versão original. Os quatro arquivos usam =QUERY('EXP DB'!W5:W; "Select * Skipping 24 Limit 17") na aba EXP; limita 17 resultados e seleciona W pelo espaçamento, **não valida sessão, data, autoria, preenchimento ou aprovação**.

### Achado prioritário: registros atípicos no saldo histórico de Agin

| Livro | Entradas consultadas | Total mostrado | Gasto anotado | Saldo |
| --- | ---: | ---: | ---: | ---: |
| Agin OLD | 14 | 402 | 313 | 89 |
| Agin posterior | 17 | 491 | 504 | -13 |
| Sieg OLDc | 10 | 260 | 250 | 10 |
| Sieg posterior | 17 | 431 | 379 | 52 |

Em Agin OLD os primeiros 4 blocos AM2,26,50,74 têm datas atípicas/inválidas, respostas vazias ou notas incompatíveis com o intervalo 1–5. Dois primeiros W5/W29 44/44; são **idênticos** nos recortes A:BM valores e W:BM fórmulas em 24 linhas (inclui A=2/B=35, máximo30, bônus0, nenhuma resposta narrativa). Os outros W53=0/W77=1. Esses somam 89; as 10 demais entradas (nove datadas 2021–22 e uma bônus wpp 25) somam 313; 402-89=313 coincide com gasto 313. Não declarar que se tratava de EXP fraudulenta, saldo verdadeiro, data de sessão ou correção deliberada; forte indício de ensaio/cópia, não ordem de remoção. A versão posterior possui sete novas entradas 25+26+22+22+23+33+27=178 e nenhum dos 4 atípicos no recorte consultado. Assim 402−89+178=491; a diferença nominal +89 de total não é somente o ganho de novas mesas. A posição no histórico, limitação de 17 e estado da cópia já explicam o número. A ausência posterior não prova exclusão autorizada ou efeito retroativo. Sem acessar dados atuais.

### Bônus, texto e lançamento não necessariamente coincidem

Aplicar fórmula legada recuperada em 380, A soma AS/AT, B soma AV/AW das 3 obrigatórias + bloco opcional, M=BC, E=BM, ROUND((B+(B-A)/2)*M/35)+E, sem importar como regra.
| Documento/data | A | B | M | E | Reproduz | W | X |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Agin OLD 12/12/21 AM314 | 20 | 25 | 35 | 11 | 39 | 39 | 39 |
| Sieg OLDc 12/12/21 AM218 | 19 | 22 | 35 | 5 | 29 | 34 | 29 |
| Agin OLD 29/01/22 AM290 | 25 | 23 | 35 | 6 | 28 | 32 | 32 |
| Agin OLD 20/02/22 AM242 | 20 | 24 | 35 | 10 | 36 | 36 | 36 |
| Sieg OLDc 20/02/22 AM146 | 21 | 25 | 35 | 4 | 31 | 31 | 31 |
| Agin OLD 06/03/22 AM218 | 22 | 22 | 35 | 3 | 25 | 27 | 27 |
| Agin OLD 01/05/22 AM122 | 23 | 25 | 30 | 0 | 22 | 24 | 24 |
| Sieg OLDc 10/07/22 AM2 | 24 | 26 | 30 | 7 | 30 | 30 | 23 |
| Agin OLD 10/07/22 AM98 | 33 | 33 | 30 | 10 | 38 | 38 | 38 |

12/12 Agin BM11 e Sieg BM5 correspondem ao anúncio de 14/12. Sieg W221=34 contra X239=29; 10/07 W5=30 vs X23=23 (base sem E); ambas divergências persistem nas versões posteriores (W389/X407, W173/X191). Não concluir dupla concessão, erro inequívoco, nem qual texto prevalece para uma ficha atual. 20/02 Agin E10 coincide com anúncio de 21/02, Sieg E4 difere do anúncio3 em 1; não explicar por arredondamento sem evidência. 29/01, 06/03 e 01/05 Agin fórmula recuperada não reproduz o texto/W salvo; não reprecificar versão antiga por inferência. 10/07 Agin preencheu quatro opcionais (110/113/114/115) em vez de três, somas33/33 e M30→28+10=38. Exemplo real armazenado de falta de restrição da contagem, não validação atual de nota acima de 5 nem aprovação de bônus. O campo W é quantitativo em soma histórica, X é texto de recomendação, ambos podem mudar separadamente e exigem proveniência.

## Atualidade e proposta de registro

[EP03, mensagem direta de Luciano](https://chatgpt.com/c/6b2f0dc7-d918-83b2-8db4-eecdd48188a7?messageId=d627b1ce-38f2-400b-a923-6204c2bcddd9) pede faixa de 10 a 20 para essa side-season com justificativa, resposta propõe/registra 17 e expressa não lançamento no Aurora2; outro episódio pode ter faixa distinta. [EP04, orientação direta](https://chatgpt.com/c/6b305717-76dc-83ad-96ed-6beb0b93cf6a?messageId=e5d36217-7217-41f1-9afe-371ef4c7c73a) pede três motivos narrativos concisos. Autor distingue recompensa institucional de processo de pesquisa da individual; sem registrar detalhes de mestre ou homologar a quantia sugerida. [Sessão III, solicitação de EXP individual e da Casa](https://chatgpt.com/c/6b2b01f2-16ec-83ad-a2c6-63d232420dbf?messageId=ac4c050a-66f4-4fcf-aefd-85b97c0b7fee); resposta 15–30 e total84/8 é proposta para homologação declaradamente sem lançamento. Buscas específicas 15–30/entre 15 e 30/exp de 15 não localizaram aprovação explícita universal, não inferir que nunca existiu. Preservar método atual de critérios narrativos sem transportar votos de 2021. Proposta não homologada: identificador único de evento, participantes/beneficiários reais, tipo individual/institucional, evidências, três justificativas, valor sugerido, aprovação explícita, valor lançado, recibo por alvo/sessão, correção/reversão ligada ao original. Distinguir rascunho/simulação, resumo e entrada contábil, detectar duplicatas e registros atípicos para revisão sem eliminá-los. Requisito de registro, não regra nova.

## Curadoria e continuidade

Três páginas existentes enriquecidas e relidas: [EXP](https://app.notion.com/p/28eda6a3ee2b80c5b9d5e80361d19be7) origem de saldo histórico, [Regras de sistema](https://app.notion.com/p/28eda6a3ee2b80feb682eb5e42d2b54c) autoridade/variações da avaliação, [Registro de Decisões](https://app.notion.com/p/427da6a3ee2b81bfb91dc7b8f3c1908f) separação de registro, concessão e instrução atual. 3/3 propriedades iguais e corpo integral corresponde ao esperado após normalização de whitespace/menções. Sem modificar planilhas, fichas reais, código, produção, regras, agenda ou arquivos Git além deste checkpoint. Sem delegação. 520 Mundus/Nexus fonte original diferente das recentes; 521 Mundus/Nexus; 522 Mechanica, outra frente de regras ou dados históricos, sem insistir em EXP até decisão. Agrupar pendências: autoridade de concessão/correção, preservação de legado e escolha de faixas atuais. Nenhuma decisão urgente.
