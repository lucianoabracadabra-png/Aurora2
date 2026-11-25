export const RPG_BRUXO_RULES_COMPENDIUM: Record<string, string> = {
  teste_universal:
    '**[Regra Definida] Teste Universal (RPG Bruxo 23/11/2026)**:\n• Combina **Perícia + Atributo** coerentes. A **Perícia** (1 a 7) define quantos **d10** são rolados; o **Atributo** (1 a 15; 3 = humano médio, 9 = extraordinário) é somado individualmente a **cada dado**.\n• Cada dado ajustado **>= Dificuldade** gera 1 sucesso *(Referência de Trabalho: Dif 10 é calibração para tarefas medianas)*.\n• **Explosão**: 10 natural gera outro d10 recursivamente sem limite (original continua valendo).\n• **Erro**: cada 1 natural nos **dados-base** cancela 1 sucesso; 1 em **dados explosivos** NÃO cancela.\n• **Falha**: 0 líquido = falha normal; −1 = erro crítico; <= −2 = falhas agravadas.\n• **Vantagem / Desvantagem**: +1d10 por instância (descarta menor na Vantagem / maior na Desvantagem). Dados descartados não geram sucessos, explosões nem erros críticos.',
  iniciativa_ap:
    '**[Regra Definida] Tempo, AP & Iniciativa**:\n• O combate usa **linha do tempo por AP / Ticks** (custo mínimo = 1 AP). Velocidade NÃO reduz custo de AP.\n• **Velocidade** = Agilidade + Expressão + Raciocínio.\n• **Iniciativa** = ⌊Velocidade / 3⌋ + 2 × sucessos(teste de **Prontidão em d10 >= 7**).',
  defesa:
    '**[Regra Definida / Parcial] Defesa Oposta**:\n• Esquivas e bloqueios exigem **>= 2 AP** e funcionam em oposição ao ataque.\n• Cada reação defensiva consecutiva acumula **+1 AP cumulativo** de custo/penalidade na linha do tempo *(Pendência: custo base exato por tipo de manobra e distância de esquiva ainda em calibração)*.',
  acertos:
    '**[Regra Definida] Tabela de Acertos → Precisão**:\n• **0 a 3 acertos**: +0 Precisão\n• **4 acertos**: +1 Precisão\n• **5 acertos**: +2 Precisão\n• **6 acertos**: +3 Precisão\n• **7+ acertos**: 3 + (acertos − 6) de Precisão.',
  cobertura_precisao:
    '**[Regra Definida] Cobertura vs Precisão**:\n• **Precisão Total** = Precisão da Arma/Ataque + Bônus da Tabela de Acertos.\n• A Cobertura do alvo varia de **0 a 5** (placas fechadas = 5).\n• Se **Precisão Total >= Cobertura**, o ataque encontra brecha e **abre a guarda**.',
  armaduras:
    '**[Regra Definida / Ref. Trabalho] Armaduras & Absorção (/N)**:\n• Escala de absorção: **/2** (melhor), **/3**, **/4**, **/5** (pior) até **0** (sem proteção), diferenciada entre Cortante, Perfurante e Esmagamento.\n• Cada peça possui **Resistência** estrutural e **Durabilidade** (alerta visual laranja <= 60%, vermelho <= 30%). *(Referência: impacto reduzido conforme fração /N quando não abre a guarda)*.\n• *Pendência*: relação numérica definitiva entre desgaste por impacto e redução de cobertura/absorção.',
  dano_ferimentos:
    '**[Regra Definida / Parcial] Dano Bruto & Ferimentos por Saturação**:\n• **Fórmula de Dano Bruto**: `dado da arma + floor(Força × multiplicador)` *(ex: multiplicadores por porte/golpe leve, médio ou pesado)*.\n• **Saturação Corporal (HP)**: cada caixa nas partes do corpo (Cabeça, Torso, Braços, Pernas) evolui `Vazio > Simples > Letal > Agravado`. Quando todas as caixas de uma parte preenchem, novos danos convertem os ferimentos mais leves ao próximo estágio. Regeneração de HP = Patrono + Constituição + Personalidade.\n• *Pendência*: limiares exatos de pontos de dano por parte do corpo e incapacitação localizada ainda estão em definição.',
  desgaste:
    '**[Mecânica Pendente] Desgaste de Equipamento**:\n• A existência de desgaste em armas e armaduras durante o combate está prevista no sistema, porém as taxas exatas de perda de Durabilidade/Resistência por bloqueio, aparo e impacto ainda são uma **Mecânica Pendente** (o narrador arbitra provisoriamente quando necessário).',
  folego:
    '**[Mecânica Pendente] Fôlego / Vigor em Combate**:\n• O sistema prevê consumo e recuperação de Fôlego/estamina em ações prolongadas, porém a fórmula final de reserva máxima, custos por ação e recuperação pós-combate ainda é uma **Mecânica Pendente**.',
  pendentes:
    '**[Seção 10 — Pendências Oficiais RPG Bruxo (NÃO INVENTAR REGRAS)]**:\n1. Custo exato de Fôlego por ataque/defesa e taxa de recuperação.\n2. Desgaste numérico exato de Durabilidade/Resistência ao defender ou bloquear.\n3. Distância de deslocamento em metros por AP e movimento tático completo.\n4. Limiares numéricos fechados de ferimentos por parte do corpo / nocaute.\n5. Regras finais de recarga/munição avançada e combate montado.\n*Diretriz: Quando o usuário perguntar sobre qualquer item acima, informe claramente que é uma Mecânica Pendente e ofereça apenas sugestões de trabalho se solicitado, sem afirmar como regra oficial.*',
  hp_dano:
    '**[Regra Definida] HP & Saturação Corporal**: Cada caixa evolui `Vazio > Simples > Letal > Agravado`. Ao preencher uma região, novos danos convertem caixas mais leves para o estágio seguinte. Regeneração = Patrono + Constituição + Personalidade. *(Fórmula de dano bruto: dado + ⌊Força × mult⌋)*',
  mana_magia:
    '**[Regra Definida] Mana, Natureza & Regeneração**: Mana Física (Vigor), Mental (Foco) e Social (Graça) têm reserva igual à soma dos 4 atributos do grupo. Regeneração = Domínio + Personalidade + Fluxo. Margem segura = Domínio Usado + Fluxo.',
  combate_ap:
    '**[Regra Definida] Combate & Linha do Tempo AP**: Velocidade = AGI + EXP + RAC; Iniciativa = ⌊Velocidade/3⌋ + 2×sucessos(Prontidão d10 >= 7). Ações custam AP (mínimo 1 AP). Defesas opostas exigem >= 2 AP com +1 AP cumulativo.',
  peso:
    '**[Referência de Trabalho] Peso Mecânico vs Narrativo**: Itens têm Peso Narrativo (gramas) para mochila/armazém e Peso Mecânico (`leve`, `medio`, `pesado`) como guia de porte em combate.',
  economia:
    '**[Regra Definida] Economia Canônica**: Apenas **Ouro (PO / gold)**, **Prata (PP / silver)** e **Cobre (PC / copper)** são moedas aceitas, além de gemas descritivas opcionais.',
  forja_pa:
    '**[Referência de Trabalho] Forja de Equipamentos Bruxo V2.0 (PA)**: Ponto Zero = 3★ Comum (0 PA). Orçamento: 1★=-4 | 2★=-2 | 3★=0 | 4★=+4 | 5★=+9 | 6★=+15 | 7★=+22 | 8★=+30 | 9★=+40 PA. Estrelas não concedem magia automaticamente.',
  pericias_atributos:
    '**[Regra Definida] Atributos & 24 Perícias**: 12 Atributos (escala 1 a 15; 3 humano médio, 9 extraordinário) em 3 grupos (Físico, Mental, Social) e 24 Perícias (escala 1 a 7 na regra universal; ficha padrão de 0 a 5 + especializações/customizadas em Técnicas, Conhecimentos e Dinâmicas).',
};

export const AURORA_BRAIN_MODULES: Record<string, string> = {
  forja_itens:
    'CÉREBRO FORJA BRUXO V2.0 (Referência de Trabalho): 3★ Comum = 0 PA base. Orçamentos: 1★=-4, 2★=-2, 3★=0, 4★=+4, 5★=+9, 6★=+15, 7★=+22, 8★=+30, 9★=+40 PA. Perfis 3★ base: Espada Reta (Alc 2, Balanço 1d6 cor 6AP Prec 0, Estocada 1d4 per 5AP Prec +1); Adaga (Alc 0, Balanço 1d4 cor 5AP Prec +1, Estocada 1d4 per 4AP Prec +2); Katana 2M (Alc 2, Balanço 1d6 cor 6AP Prec 0, Estocada 1d4 per 5AP Prec +1); Armaduras: Acolchoada (/3 cor, /4 per, /3 esm, Cob 2), Malha (/2 cor, /4 per, /5 esm, Cob 4), Placas (/2 cor, /2 per, /3 esm, Cob 5). Custos marginais: -1 AP [4,5,6] (min 1 AP); +1 Precisão [3,4,5]; +1 passo dado [3,4,5]; +1 dano fixo [2,3,4]; +1 Alcance [2,3]; +1 Cobertura [3,5] (max 5); Armadura /5->/4 (+2), /4->/3 (+3), /3->/2 (+5). Preencha thrustDamage/thrustAp/thrustPrecision e swingDamage/swingAp/swingPrecision separadamente, e use alcance numérico (reach).',
  forja_habilidades:
    'CÉREBRO FORJA DE HABILIDADES ARCANA: Sempre preencher name, cost ("X Mana [Mental/Físico/Social] • Y Ticks" ou "X Natureza de [Elemento] • Y Ticks"), mechanic (Teste Universal: Perícia d10 + Atributo vs Dificuldade, dados de dano/efeito e alcance em metros) e description (manifestação sensorial e arcana).',
  narrativa_cenas:
    'CÉREBRO COMPOSIÇÃO SOB DEMANDA (SEM NARRAÇÃO DE TURNO DE MESTRE): Auxilia o usuário a estruturar descrições de cenas estáticas, NPCs ou conceitos de personagem EXCLUSIVAMENTE quando pedido. Proibido avançar eventos de campanha, controlar turnos de combate ou tomar decisões pelo Mestre.',
  regras_combate:
    'CÉREBRO COMBATE RPG BRUXO (23/11/2026): Teste Universal = Perícia d10 (1..7) + Atributo (1..15) individualmente >= Dificuldade (Dif 10 é referência de calibração). 10 natural explode sem limite; 1 natural nos dados-base cancela 1 sucesso (1 em explosão não cancela). Vantagem/Desvantagem adicionam +1d10 e descartam menor/maior sem gerar acertos, explosões ou erros. Velocidade = AGI + EXP + RAC; Iniciativa = floor(Velocidade/3) + 2×sucessos(Prontidão d10 >= 7). Tabela Acertos->Precisão: 0-3=+0, 4=+1, 5=+2, 6=+3, 7+=3+(acertos-6). Precisão Total >= Cobertura (0..5) abre guarda. Defesa >= 2 AP com +1 AP cumulativo. Dano bruto = dado + floor(Força × mult). HP corporal evolui Vazio > Simples > Letal > Agravado.',
  regras_pendentes:
    'CÉREBRO TRANSPARÊNCIA & PENDÊNCIAS (SEÇÃO 10-11 RPG BRUXO): NUNCA invente ou oficialize mecânicas pendentes: (1) custos e recuperação exata de Fôlego, (2) desgaste numérico por bloqueio/impacto, (3) deslocamento completo em metros por AP, (4) limiares fechados de dano por parte do corpo/nocaute, (5) recarga avançada/combate montado. Sempre informe ao usuário que está em status PENDENTE quando perguntado.',
  economia_riquezas:
    'CÉREBRO ECONOMIA ARCANA: Moedas estritamente PO (gold), PP (silver) e PC (copper), mais gemas textuais opcionais. Recuse platina/diamantes como moeda corrente.',
};

export function getCompendiumRulesText(topic: string): string {
  const key = String(topic || 'all').toLowerCase();
  if (key === 'all') {
    return [
      RPG_BRUXO_RULES_COMPENDIUM.teste_universal,
      RPG_BRUXO_RULES_COMPENDIUM.iniciativa_ap,
      RPG_BRUXO_RULES_COMPENDIUM.defesa,
      RPG_BRUXO_RULES_COMPENDIUM.acertos,
      RPG_BRUXO_RULES_COMPENDIUM.cobertura_precisao,
      RPG_BRUXO_RULES_COMPENDIUM.armaduras,
      RPG_BRUXO_RULES_COMPENDIUM.dano_ferimentos,
      RPG_BRUXO_RULES_COMPENDIUM.pendentes,
      RPG_BRUXO_RULES_COMPENDIUM.mana_magia,
      RPG_BRUXO_RULES_COMPENDIUM.forja_pa,
    ].join('\n\n');
  }
  return RPG_BRUXO_RULES_COMPENDIUM[key] || getCompendiumRulesText('all');
}
