# Arsenal editorial V2

Escopo: consulta, documentação, coerência e apresentação; nenhuma alteração no motor PA/combate.

- Workspace acessível na Mochila inclusive em leitura e no Novo Item.
- 18 folhas existentes preservadas e 7 folhas do CSV recuperadas (134 linhas). 375 registros originais JSON consultáveis, com fontes e campos aninhados.
- Projeção de leitura por identificador estável; nenhuma edição nas fontes, presets ou schema de inventário.
- Cinco áreas, busca global, filtros, tabela com ordenação/colunas, galeria, fichas, comparação até quatro verbetes, favoritos e recentes.
- Relações textuais e status documentais são indicativos, não execução de regras. Divergências não resolvidas por decisão unilateral.
- Imagens reais não estão cadastradas no JSON de origem; placeholders identificam categoria. Não foram inventadas descrições ou ilustrações canônicas.
- Manual PA e gerador JSON disponíveis para leitura; simulador e exemplos são transcrições estáticas.
- A importação usa o preset anterior, portanto campos não suportados pelo motor continuam exclusivamente referenciais.

Validação recomendada: npm run lint; npm run build; npx tsx --test tests/system-audit.test.ts; revisão visual em 360, 390, 768 e 1440 px; conferir Novo Item → Catálogo → voltar sem importar; conferir importação explícita e modo leitura.
