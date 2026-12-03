# Mereen — ciclo 06 | Consolidação temporal e territorial
Data editorial: 03/12/2026. Base: PR #5 integrado em main (3a1cc44). Branch atlas-mereen-cycle-06.

## Entrega inicial
- foundations.v1.json permanece fonte de metadados dos cinco calendários; worldChronology.ts expõe a referência da Tormenta e conversão aritmética com âncoras explícitas.
- Atlas: 537 é o presente da Tormenta, três anos de permanência dos jogadores, chegada aproximada 534 se anos completos. A primeira documentação externa é a época da contagem, não o início físico do fenômeno.
- Nenhuma hipótese de data civil promovida a cânone. Nenhum mapa, ID, tipologia urbana ou mecânica alterado.
- Teste de regressão de consistência e conversão adicionado ao system-audit. Validação isolada: cópia do módulo e fixture dos cinco calendários compiladas com TypeScript 5.8.3; 12 assertions de referência, conversão e rejeição de entradas inválidas aprovadas em Node 22.16.0. Não equivale a execução do system-audit completo. Clone remoto indisponível por falha de DNS no ambiente de execução; lint/build/testes integrais e inspeção visual ainda não comprovados.

## Decisões para fechar Mereen
1. Âncora civil 1537: presente (Tormenta 537 / chegada civil 1534); chegada/ritual (presente civil 1540, se coincidentes); ou marco do T3 separado. Não escolher por aritmética apenas.
2. Validar os 17 tipos urbanos. Estado de ocupação não deve ser confundido com função econômica, categoria administrativa, tamanho ou população.
3. Cinco vínculos documentados: decidir quais existem no presente e quais são históricos, sem converter automaticamente em rotas cartográficas.
4. Sete lacunas de localização: manter âncoras abertas até validação; distingui-las de rotas e locais de outros planos.
5. Validar cronologia regional, aliases, fontes e mapas temático/artístico; verificar mobile, teclado, touch, zoom e carregamento.
6. Homologar e integrar por PR; atualizar branch de Ari-Ka-Uè a partir de main após aprovação do fechamento.

## Próximas frentes (propostas)
- Cronologia: separar acontecimentos, períodos, calendários e precisão de datas; conversões somente com âncoras aprovadas ou explicitamente simuladas. Resolver sobreposição antiga de -23/-13 bilhões, pecados/filtros e épocas Luz/Lágrima.
- Atlas: rede de transporte tipada por período, evidência e modo de deslocamento; coordenadas e distâncias somente com base cartográfica.
- Estruturas/economia: schema compartilhado região > cidade > estrutura, separando ficha física e organização; não alterar regras de personagem nesta etapa.
- Arsenal: preservar interface atual e recuperar seletivamente backlog V2.1; sem reaplicar revert integral.
