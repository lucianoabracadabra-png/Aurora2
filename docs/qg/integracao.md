# Roteiro para o Antigravity

## Base verificada

Em 25/12/2026, [main](https://github.com/lucianoabracadabra-png/Aurora2/commit/bf9457e8242d49ab65a6c2637bbce0407395f455) e feat/qg-biblia-catalogo coincidiam. A [comparação](https://github.com/lucianoabracadabra-png/Aurora2/compare/main...projetos) trouxe um commit 00201d26328537b9d123169fa8f7915fb0c7940d com 33 arquivos. Além de projetos, há alterações em autenticação, calendário, inventário, Atlas e SQL. Os PRs abertos na leitura eram #8, #9, #32 e #43, sem dependência necessária para o catálogo. Não importe o commit inteiro para apresentar modelos de projeto. A branch de catálogo pode ser revisada separadamente.

A instalação envia apenas docs/qg. Nenhum efeito na interface do Aurora2 foi incluído. Gere o leitor com o comando do README ou abra a cópia pronta na raiz do ZIP. O instalador usa uma árvore auxiliar com HEAD destacado. Antes de programar nela, crie uma branch local própria a partir do commit verificado, por exemplo git switch -c feat/qg-sugestoes-local. A branch local da pasta anterior pode estar desatualizada.

## Ordem sugerida para a integração funcional

1. Leia AGENTS.md aplicável, package.json e os testes da base atual. Verifique a branch e o diff antes de atuar. Comece somente com pesquisa, filtros e botão “Usar como modelo” em uma branch funcional isolada. Carregue dados sob demanda, sem publicar material reservado no pacote de jogadores.
2. Resolva facilityType pelo tipo do catálogo e facilityId pela instância selecionada. A mesma organização pode usar um local parceiro. Não crie instalação, personagem ou estação para satisfazer um requisito. Uma oficina restrita deve permitir a perícia escolhida. Respeite minArea, stations, especializações e capacidade.
3. Copie apenas campos permitidos para um rascunho com novo ID. Guarde templateId, versão e cópia dos valores aceitos. Converta rarity 1–7 em I–VII, targetEffectiveDays em targetJE e estimatedDays em targetDays. Mostre a diferença entre previsão, meta e data externa. Recalcule avaliações ao confirmar a previsão inicial. Congele o plano depois do início, com revisão justificada. Não sobrescreva instâncias quando o catálogo mudar.
4. Na main, HQProject é reduzido e a validação de xp e log exige inteiros. A experiência experimental aceita centésimos. Faça testes de persistência em cópia local antes de conectar o crédito. Não arredonde repetidamente nem adicione uma segunda moeda. Evite dois escritores concorrentes para o mesmo relatório. Nenhum SQL deste pacote precisa ser aplicado.
5. Em projetos e prazos, play/pause para autorizados, conclusão com confirmação exclusiva do mestre, raridade escrita e faixa lateral. Reutilizar modais da ficha para traços e habilidades. Preservar ícone original se a arte não existir. Na visão compacta omitir relógio, tempo e tags duplicadas. Exibir primeiro nome e inicial do segundo, mantendo nome completo acessível. Validar permissões também no servidor.
6. No relatório, separar data oficial de horário de auditoria. Associar operador por ID estável e estação por ID/slot. Resolver ocupação no intervalo, deduplicar fontes e registrar motivo de cada bloqueio. Consolidar EXP, histórico e estado na mesma operação idempotente, com revisão e identificador de requisição. O operador não escolhe crédito. Histórico extenso deve permanecer auditável mesmo além dos 100 períodos recentes do motor experimental.
7. Cotação só preenche orçamento. Reserve separadamente, consuma na confirmação e libere sobra. Se a obra usa previewUpgrade, não lance novamente o custo total de materiais. A identidade da dívida inclui credor, moeda/unidade, campanha, vencimento e pagamentos confirmados. A condição territorial inclui causa, domínio, alvo, antes, depois, revisão e aprovação.
8. Não migrar RLS, calendário, autenticação ou banco em produção nesta integração. Validar regressões da ficha antiga, testes de interface e build em ambiente isolado. Abrir revisão com lista exata de arquivos e evidência dos testes.

## Reproduções isoladas do motor de projetos

Executadas contra src/utils/headquartersProjects.ts da branch experimental, sem UI nem banco. A entrada foi construída diretamente para testar limites. Outros chamadores podem impor restrições adicionais.

- advanceHeadquartersProjectsForClock entre 5 e 10 com startedDay e joinedDay 9, dedicação 1, participante ativo e sem estação, devolveu 5 JE. Exigir zero sem vínculo, e com vínculo válido apenas uma JE. Separar intervalos quando a dedicação muda.
- Repetir a mesma entrada ativa no vetor produziu duas contribuições de 5 JE. Remover duplicata por identidade e bloquear colisões de estação, inclusive entre projetos. Lista vazia não contribuiu.
- buildProjectCompletionReport com 2 JE de 10, justificativa de encerramento antecipado e approvedEligibleJE 10 aceitou 10. O teto manual usa max(acumulado,meta). Proposta de correção para a via ordinária é min(acumulado,meta). Se o mestre conceder bônus excepcional, manter o diário factual intacto e registrar ajuste separado justificado.
- O cálculo puro da matriz e da EXP satisfatória coincidiu nos 504 modelos. Isso não valida as permissões, a operação SQL ou a UI. A suíte integral do Aurora2 não foi executada.

## Critérios adicionais de aceite

Repetir o mesmo avanço não duplica JE. Recuar e retomar preserva o que já foi contabilizado. Pausa, desligamento, indisponibilidade e mudança de mês não reprecificam o passado. Trocar ½× por 2× não altera períodos antigos. Um intervalo com três pessoas a 1×, ½× e 2× por dois dias totaliza sete JE e seis dias-pessoa. Um teste substituído contribui uma vez. Uma avaliação pendente não equivale a zero. Uma confirmação repetida não concede EXP novamente. Uma conta sem saldo confirmado não se torna saldo zero por conveniência. Uma comparação entre cidades exige o mesmo produto, unidade, qualidade, data, plano e canal. Compras a crédito mudam estoque e dívida antes de mudar caixa.

## Fontes econômicas

Síntese da conversa “Relatório econômico do Bruxo” confrontada com a [edição de mesa v0.1](https://app.notion.com/p/441da6a3ee2b81a8bda9f577fa9f6792). As fórmulas de ensaio continuam separadas das diretrizes de autoria e do estado das sessões.

- [01 · Mercado — cotar, localizar e comparar](https://app.notion.com/p/441da6a3ee2b815082a2f0b1caaca5ff?pvs=204)
- [02 · Território — ficha, escalas e formação da oferta](https://app.notion.com/p/441da6a3ee2b81268e1dde229d35c4f2?pvs=204)
- [03 · Produção — trabalho, instalações e contas do QG](https://app.notion.com/p/441da6a3ee2b8150b5cdf4fffb81ec45?pvs=204)
- [04 · Intervenção — testes, rotas, crises e projetos](https://app.notion.com/p/441da6a3ee2b81d5975cc765e4560085?pvs=204)
- [05 · Casos de mesa — Bertan, Casa do Tear e Mereen](https://app.notion.com/p/441da6a3ee2b81948a44d94ade0718a6?pvs=204)
- [06 · Fichas copiáveis — registro, comparação e auditoria](https://app.notion.com/p/441da6a3ee2b818bbffbc81201283e8b?pvs=204)
- [07 · Unidade de valor — quanto uma jornada sustenta?](https://app.notion.com/p/441da6a3ee2b81a18053c0503cbad828?pvs=204)
