# Magnum Opus — Varredura 333

25/12/2026 · 16h BRT. Retomada: [332](MAGNUM_OPUS_RESEARCH_332.md), commit 64838d506104d9c61458199919d814ecd0fdcdd5. Ausência de 333 por 404; head inalterado antes da gravação. Mechanica/Nexus — matriz de perícias, migração técnica e modelos de detecção.

## Matriz autoral recuperada

[31/10/2026, pedido explícito de atualização](https://chatgpt.com/c/6ae60e40-31c0-83e9-96d0-863a9b139404?messageId=850e43d3-03a1-461f-875a-82ad8b1f8f32): quatro atributos e oito perícias por eixo, definições e categorias modulares.

| Eixo | Atributos | Perícias | Módulo |
|---|---|---|---|
| Físico | Força, Destreza, Agilidade, Constituição | Armas Brancas, Arremesso, Atletismo, Briga, Combate, Furtividade, Pontaria, Prontidão | Técnicas |
| Mental | Inteligência, Percepção, Raciocínio, Sabedoria | Acadêmicos, Armadilhas, Intuição, Investigação, Medicina, Ocultismo, Segurança, Sobrevivência | Conhecimentos |
| Social | Empatia, Manipulação, Expressão, Resiliência | Barganha, Doma, Etiqueta, Intimidação, Lábia, Liderança, Montaria, Sedução | Dinâmicas |

A [Estrutura das fichas](https://app.notion.com/p/28eda6a3ee2b80a3ac67fa045662cba5) ainda preservava colunas antigas (Presença, Armas de Fogo, Arquearia, Vigilância, Mecanismos, Atuação, etc.). A fonte autoral confirma os nomes datados; não autoriza implantação de migração ou equivalência de níveis. Especialização é campo modular, não substituição automática de perícia.

## Implementação técnica / discrepância

[Commit e94610e, 23/11/2026](https://github.com/lucianoabracadabra-png/Aurora2/commit/e94610ebdd34046eb5b8dfcc24f49a601be3a523) altera App.tsx, types.ts e normalizeCharacterData. [Commit 2eb7f01, 07/12](https://github.com/lucianoabracadabra-png/Aurora2/commit/2eb7f013af89f52aee8f8ac20111d831829f2089) extrai a ordenação para sheetAxisDefinitions. [Definição estática bf9457e, main consultada](https://github.com/lucianoabracadabra-png/Aurora2/blob/bf9457e8242d49ab65a6c2637bbce0407395f455/src/data/sheetAxisDefinitions.ts): atributos e rótulos dos módulos coincidem com a matriz autoral, mas Arremesso→Condução, Armadilhas→Mecanismos na lista, e no Social Barganha/Lábia/Montaria/Sedução ausentes, presentes Performance/Persuasão/Sagacidade/Tradições, Doma exibida como Adestramento. Etiqueta, Intimidação, Liderança coincidem. Busca por Sagacidade, Condução, Mecanismos, Adestramento/Persuasão/Performance e Tradições não localizou decisão autoral posterior explícita sobre as substituições. O título do commit afirma regras correntes, mas não é comprovação de decisão de mesa por afirmação.

[A normalização bf9457e, linhas 71–108](https://github.com/lucianoabracadabra-png/Aurora2/blob/bf9457e8242d49ab65a6c2637bbce0407395f455/src/utils/normalizeCharacterData.ts#L71-L108) mantém a chave nova, inclusive 0, se presente. Se ausente: Atletismo recebe Arremesso; Condução recebe Montaria; Mecanismos recebe Armadilhas; Performance recebe Sedução; Persuasão recebe máximo entre Lábia/Barganha; Pontaria recebe máximo entre Arquearia/Armas de Fogo. Sagacidade/Tradições são 0 por padrão. Exemplo hipotético, não execução: Lábia 5 + Barganha 3 (ficha histórica) sem Persuasão dá Persuasão 5, não soma 8; se existir Persuasão 0, mantém 0. Não confundir renomeação de interface com migração semântica. Risco potencial de desaparecimento de investimento antigo caso valores distintos tenham sido adquiridos separadamente; não inferir perda em produção, persistência ou compensação de EXP. Não acessar fichas de jogadores para essa confirmação sem necessidade nem modificar código.

## Modelos históricos de detecção

- [Conversa coletiva original de 14/12/2021, l2297–2305](https://drive.google.com/file/d/1TC2Ldec1rSccQq7Fi_NIGxY2BnvBtSpZ/view): dificuldade de ocultação contra observador a partir de Percepção + Furtividade ou Investigação; Aboo passivo com Furtividade4+Agilidade4+tamanho4 registrado como 10 quando aritmeticamente 12. Não estabelecer gratificação por classe de tamanho.
- [HUD Jany, N59](https://docs.google.com/spreadsheets/d/13-XfdV9IxuQaEaM6gfUDl0A_LHl2jlsX1-WcWhvZYtA/edit#gid=1428604144&range=N59) relido como fórmula e valor: N59=SUM(L59;F59;3), 2+3+3=8. Documento alterado em 2026 sobre base anterior; fórmula não demonstra regra contemporânea.
- [Sistema legado](https://app.notion.com/p/616b4dee46aa4ccfb0adb17dfc23ba1f): outro exemplo Prontidão4 + Percepção3−1 condição+3 base+5 contexto =14. Não importar automaticamente. [31/10](https://chatgpt.com/c/6ae60e40-31c0-83e9-96d0-863a9b139404?messageId=850e43d3-03a1-461f-875a-82ad8b1f8f32) distingue Percepção (sensorial), Investigação (metódica), Prontidão (alerta/reação), Furtividade (ocultação), Intuição (intenções). As funções são distintas; não foi homologado um limiar passivo/ativo.
- [QG V1](https://app.notion.com/p/429da6a3ee2b812eb824fea8bd05689f): Observação, Defesa, Sigilo e Alarme perimetral são modelo institucional com mecanismo operante. [Manto camuflado](https://app.notion.com/p/427da6a3ee2b81969da3cf16b4b851d5) tem vantagem visual contextual de referência, sem regra de silêncio/invisibilidade. Não alterar o catálogo ou transferir Velocidade+Combate+3 do ataque à detecção.

### Sensibilidade de probabilidade (ensaios, não homologação)

Convolução de cada d10 independente (face+atributo≥D, 1 de dado-base cancela, 10 abre dado independente, 1 extra não cancela; truncamento após 24 explosões, erro desprezível). P2 A3 D8: ≥1/≥2/≥3 = 73,20%/39,72%/7,21%; D11: 45,60%/12,66%/2,08%. P4 A4 D10: 81,32%/58,95%/32,64%; D12: 61,63%/31,78%/11,73%. A diferença de limiar é material, sem repetir antigo erro aritmético como norma.

## Escrita e verificação

- [Estrutura das fichas](https://app.notion.com/p/28eda6a3ee2b80a3ac67fa045662cba5): matriz autoral no início, com definições concisas, comparação com implementação e relação aos campos históricos, preservando colunas, fichas e links.
- [Regras de sistema](https://app.notion.com/p/28eda6a3ee2b80feb682eb5e42d2b54c): seção de detecção/ocultação no Teste Universal, fontes históricas e relação inversa à matriz.
- Ambas relidas: retiradas as inserções, o corpo e propriedades coincidem com o anterior. Inserções exatas. Sem mudar valores, regras, código, calendário, produção, main, bancos, entidades ou agenda. Leitura de código, não validação em execução.

## Próximas ações

Agrupar para revisão autoral: lista de perícias de 31/10 versus lista técnica de 23/11; significado de Condução/Atletismo em relação ao Arremesso, Montaria, Escopo de Mecanismos, Persuasão e outras perícias sociais; tratamento de EXP histórica e efeito de chaves antigas/nova zero; definição de detecção passiva e ativa. Não iniciar migração. Próxima rodada Mundus: Doskon/Tsumi, Genki/Gouki ou recursos e entidades de outra era conforme deduplicação e precedência. 
