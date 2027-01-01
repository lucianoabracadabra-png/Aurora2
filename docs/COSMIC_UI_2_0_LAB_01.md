# Cosmic UI 2.0 — Laboratory 01

Base main 7a46692; branch cosmic-ui-cycle-02. A proposta **Astral Instrumentalism** é uma direção em avaliação, não uma migração de produção.

## Como experimentar
No Preview deste PR, acrescente /cosmic-lab.html ao endereço (ou /cosmic-lab, com rewrite Vercel). O arquivo está em public/cosmic-lab.html e também funciona offline como HTML independente. A raiz continua sendo o Aurora atual. Nenhuma consulta a Supabase, uso de credencial, localStorage, API ou dados reais; valores e esquemas fictícios. Mental usa rótulos M1–M4 para não inventar o contrato canônico. Retrato é um selo geométrico temporário, não proposta final de arte.

## Escopo
- Dossiê vivo: identidade, condições, eixos alternáveis, inspector, ações, modos Sessão/Estudo, densidade normal/compacta.
- Fundamentos: quatro superfícies opacas, paleta por significado, escala tipográfica, controles e profundidade.
- Estados/motion: seis estados, quatro animações reproduzíveis, respeita prefers-reduced-motion e preferência local.
- Ambientes: acervo, instrumento temporal, cartografia esquemática, revisão de proposta IA.
- Paleta de comandos via Ctrl/Cmd+K; navegação mobile de quatro destinos; diálogos nativos; foco e Escape.
- CSS e JS independentes, sem dependências nem alteração do bundle inicial. Não é a biblioteca React final: após aprovação, extrair tokens e componentes tipados para os sistemas existentes, preservando contratos, em etapas.

## Avaliação
1. A identidade é reconhecível como Aurora/Bruxo sem parecer um HUD de jogo?
2. Densidade, escala tipográfica e contraste são confortáveis no celular?
3. A luz reservada a eventos e os eixos dessaturados fazem sentido?
4. Dossiê progressivo, inspector e paleta de comandos ajudam na mesa?
5. Quais elementos devem conservar a estética Cosmic 1.0?
6. Quais diferenças entre estados e ambientes são desejáveis?

## Limites
Nenhuma alteração de ficha, banco, schema, regras ou componentes produtivos. Sem merge. Atlas e combate aqui são estudos estáticos, não ferramentas operacionais. O estado de aprovação do CI e Preview precisa ser verificado; gate legado Auth/RLS continua separado.
