export const RPG_BRUXO_RULES_COMPENDIUM: Record<string, string> = {
  teste_universal:
    '**[Regra Consolidada V5] Teste Universal (Aurora2 / Bruxo)**:\n• Combina **Perícia + Atributo** coerentes. A **Perícia** define quantos **d10** são rolados; o **Atributo** é somado individualmente a **cada dado** (nunca soma valores de explosões no mesmo dado).\n• Cada dado ajustado **>= Dificuldade** gera 1 sucesso.\n• **Explosão**: 10 natural gera outro d10 recursivamente (original continua valendo).\n• **Erro**: cada 1 natural nos **dados-base** cancela 1 sucesso; 1 em **dados explosivos** NÃO cancela.\n• **Falha**: 0 líquido = falha normal; −1 = erro crítico; <= −2 = falhas agravadas.\n• **Vantagem / Desvantagem**: +1d10 por instância (descarta menor na Vantagem / maior na Desvantagem). Dados descartados não geram sucessos, explosões nem erros.',
  iniciativa_ap:
    '**[Regra Consolidada V5] Tempo, AP & Iniciativa Integral**:\n• O combate usa **linha do tempo por AP / Ticks** (custo mínimo = 1 AP).\n• **Velocidade** = Agilidade + Expressão + Raciocínio (valor **integral**, sem divisão por 3).\n• **Iniciativa** = Velocidade + 2 × sucessos líquidos (**Prontidão em d10 >= 7**).\n• O maior valor inicia em **AP 0**; os demais iniciam em `AP = Iniciativa do líder − Minha Iniciativa`.',
  defesa:
    '**[Regra Consolidada V5] Acerto & Defesa Oposta**:\n• **DIF de Acerto** = Velocidade do alvo + Combate do alvo + Ajuste de Porte (−1 DIF por categoria se alvo maior; +1 DIF por categoria se menor) + Ajuste de Cena (M).\n• Esquivas e bloqueios exigem **>= 2 AP** e acumulam **+1 AP cumulativo** por reação consecutiva sem ação ativa.',
  acertos:
    '**[Regra Consolidada V5] Faixas de Acerto Pós-Deflexão**:\n• **<= 0**: Sem impacto efetivo.\n• **1**: Defensor escolhe membro; **físico = dano mínimo**, **mágico = dano normal**.\n• **2**: Dano normal; defensor escolhe membro.\n• **3**: Dano normal; atacante escolhe membro.\n• **4**: Como 3 + **1 Precisão da faixa**.\n• **5**: Atacante escolhe subdivisão do membro + **2 Precisão da faixa**.\n• **6**: Ponto específico do membro + **3 Precisão da faixa** + **+1 estágio de dano** (removido se defletido de 6 para 5).\n• **7+**: Benefícios de 6 + arbitragem/efeito adicional do Mestre ("em aberto").',
  cobertura_precisao:
    '**[Regra Consolidada V5] Cobertura vs Precisão**:\n• **Precisão Total** = Precisão da Arma/Ataque + Bônus da Faixa de Acerto.\n• Cobertura do alvo varia de **0 a 5**.\n• Se **Precisão Total >= Cobertura**, o ataque só ignora armadura quando existir **abertura física real** (nunca atravessa placa sólida fechada por mera precisão).',
  armaduras:
    '**[Regra Consolidada V5] Armaduras, Penetração & Absorção (/N)**:\n• Escala: **/2** (melhor), **/3**, **/4**, **/5**, **sem absorção (0)**.\n• Absorção = `floor(danoBruto / divisor)`. Cada ponto de **Penetração** desloca 1 degrau (/2→/3→/4→/5→sem absorção); dano perfurante isolado não concede penetração automática.',
  dano_ferimentos:
    '**[Regra Consolidada V5] Dano Bruto & Saturação Corporal**:\n• **Dano Bruto** = `dado (crescido) + floor(Força × multiplicador)`.\n• **Saturação Corporal (HP)**: `Vazio > Simples > Letal > Agravado`. Ao preencher uma região, novos danos convertem os ferimentos mais leves ao próximo estágio. Regeneração = Patrono + Constituição + Personalidade.',
  desgaste:
    '**[Regra Consolidada V5] Desgaste de Armaduras**:\n• Impacto estrutural = `floor(danoBruto × rompimento)`.\n• Se `impactoEstrutural <= Resistência` (inclusive igual), o desgaste é **0**.\n• Se `impactoEstrutural > Resistência`, perda de durabilidade = `floor(impactoEstrutural / Resistência)`. Rompimento não vaza para HP corporal.',
  magia_ritual_v5:
    '**[Regra Consolidada V5] Magia por Passos & Ritualística**:\n• **Magia**: `DIF = 3 + 2P + M`; `Tempo = 3 + P AP`; `Custo Atma = P livres + 1 específico por perícia auxiliar de preparo aplicada`; `1 Alma = 3 Atma` (até o teto de cada pool); refinamento de dano antes do acerto: `floor(sucessosDano / 2)` estágios (+1 por Amplificar).\n• **Ritual**: `DIF = 3 + P + faltasFundamentos + M`; `Tempo = 3 + 2L`; `Custo Atma = ceil(P / 2)` ("em teste") sem taxa por perícia auxiliar; bônus integral de preparos sem `/2` e sem teto `+3`.',
  dissipacao_interrupcao:
    '**[Regra Consolidada V5] Interrupção & Dissipação**:\n• Dano corporal > 0 durante execução exige teste (`Serenidade + Patrono >= DIF 10` "em teste"); impacto simultâneo (`AP === endAP`) resolve ambos os efeitos e depois reavalia sustentação.\n• **Dissipação**: `DIF = max(difPrópriaContramagia, 3 + eficiênciaAtual)`. Cada sucesso líquido reduz 1 da eficiência até 0; matéria fisicamente estabilizada (ex.: gelo) permanece.',
  folego:
    '**[Item em Aberto] Fôlego / Vigor em Combate**:\n• Custos finais de Fôlego por ação prolongada e recuperação permanecem em aberto conforme arbitragem da mesa.',
  pendentes:
    '**[Itens em Aberto / Parâmetros em Teste V5]**:\n1. Custo exato de Fôlego por ataque/defesa e taxa de recuperação.\n2. Movimentação tática completa em metros por AP.\n3. Limiares numéricos fechados de nocaute por parte do corpo.\n4. Parâmetros configuráveis "em teste": `ceil(P/2)` ritual, capacidade `Condução + Fluxo`, penalidade de fundamento ausente `2 + floor((P-1)/10)`, piso de dissipação, DIF 10 de interrupção e barreira 12 AP.',
  hp_dano:
    '**[Regra Consolidada V5] HP & Saturação Corporal**: Cada caixa evolui `Vazio > Simples > Letal > Agravado`. Regeneração = Patrono + Constituição + Personalidade.',
  mana_magia:
    '**[Regra Consolidada V5] Atma (Mana), Natureza & Regeneração**: Atma Física (Vigor), Mental (Foco) e Social (Graça) + Naturezas. Conversão de emergência: `1 Alma = 3 Atma` respeitando o teto de cada pool. Tabela de Mana Extra permanece estritamente consultiva/somente leitura.',
  combate_ap:
    '**[Regra Consolidada V5] Combate & Linha do Tempo AP**: Velocidade = AGI + EXP + RAC (integral); Iniciativa = Velocidade + 2×sucessos(Prontidão d10 >= 7); DIF de Acerto = Vel alvo + Combate alvo + porte + M.',
  peso:
    '**[Referência de Trabalho] Peso Mecânico vs Narrativo**: Peso Narrativo (gramas) para mochila/armazém e Peso Mecânico (`leve`, `medio`, `pesado`).',
  economia:
    '**[Regra Canônica] Economia**: Apenas **Ouro (PO / gold)**, **Prata (PP / silver)** e **Cobre (PC / copper)** são moedas aceitas, além de gemas descritivas opcionais.',
  forja_pa:
    '**[Referência de Trabalho] Forja de Equipamentos Bruxo V2.0 (PA)**: Ponto Zero = 3★ Comum (0 PA). Orçamento: 1★=-4 | 2★=-2 | 3★=0 | 4★=+4 | 5★=+9 | 6★=+15 | 7★=+22 | 8★=+30 | 9★=+40 PA.',
  pericias_atributos:
    '**[Regra Consolidada V5] Atributos & 24 Perícias**: 12 Atributos em 3 grupos (Físico, Mental, Social) e 24 Perícias + especializações customizadas em Técnicas, Conhecimentos e Dinâmicas.',
};

export const AURORA_BRAIN_MODULES: Record<string, string> = {
  forja_itens:
    'CÉREBRO FORJA BRUXO V2.0 (Referência de Trabalho): 3★ Comum = 0 PA base. Orçamentos: 1★=-4, 2★=-2, 3★=0, 4★=+4, 5★=+9, 6★=+15, 7★=+22, 8★=+30, 9★=+40 PA.',
  forja_habilidades:
    'CÉREBRO FORJA DE HABILIDADES ARCANA V5: Preencha name, cost ("P Atma livre • 3+P AP") e mechanic coerentes com Magia por Passos V5.',
  narrativa_cenas:
    'CÉREBRO COMPOSIÇÃO SOB DEMANDA (SEM NARRAÇÃO DE TURNO DE MESTRE): Auxilia o usuário a estruturar cenas, NPCs ou conceitos apenas quando solicitado.',
  regras_combate:
    'CÉREBRO COMBATE RPG BRUXO V5 (29/12/2026): Velocidade = AGI + EXP + RAC (integral); Iniciativa = Velocidade + 2×sucessos(Prontidão d10 >= 7); DIF de Acerto = Vel_alvo + Combate_alvo + porte + M. Faixas 1..7+ pós-deflexão; absorção /2../5; desgaste floor(bruto*rompimento)/Resistência; interrupção e dissipação V5.',
  regras_pendentes:
    'CÉREBRO TRANSPARÊNCIA V5: Separe claramente regras consolidadas V5 de parâmetros "em teste" e mecânicas em aberto (fôlego, deslocamento completo por AP, limiar de nocaute).',
  economia_riquezas:
    'CÉREBRO ECONOMIA ARCANA: Moedas estritamente PO (gold), PP (silver) e PC (copper), mais gemas textuais opcionais.',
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
