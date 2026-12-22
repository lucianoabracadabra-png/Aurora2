// Base Building V1.0, seção 6/8 — opções de playtest, não características adquiridas.
export const HQ_TRAIT_CATALOG = [
  {
    "name": "Fundação reforçada",
    "minQuality": 2,
    "source": "Reforço da fundação",
    "kind": "qualidade",
    "description": "habilita melhoria de Robustez; absorve 1 marca de Desgaste de evento estrutural por evento."
  },
  {
    "name": "Alvenaria ignífuga",
    "minQuality": 3,
    "source": "Revestimento comprovadamente resistente",
    "kind": "qualidade",
    "description": "+1 fixo em Defesa do QG contra propagação de fogo."
  },
  {
    "name": "Fonte própria",
    "minQuality": 2,
    "source": "Poço/cisterna funcional",
    "kind": "qualidade",
    "description": "+1 fixo em Subsistência durante corte de água; exige reserva efetiva."
  },
  {
    "name": "Ventilação cruzada",
    "minQuality": 2,
    "source": "Aberturas e dutos reais",
    "kind": "qualidade",
    "description": "+1 fixo em Experimentação do personagem contra vapores comuns."
  },
  {
    "name": "Isolamento acústico",
    "minQuality": 3,
    "source": "Revestimento e vedação",
    "kind": "qualidade",
    "description": "+1 fixo em Sigilo do QG contra escuta comum."
  },
  {
    "name": "Entrada de serviço",
    "minQuality": 2,
    "source": "Acesso secundário existente",
    "kind": "qualidade",
    "description": "+1 fixo em teste do QG de Armazenamento sob carga/descarga."
  },
  {
    "name": "Passagem secreta",
    "minQuality": 3,
    "source": "Rota construída ou descoberta",
    "kind": "qualidade",
    "description": "habilita saída alternativa; não garante furtividade."
  },
  {
    "name": "Reservatório estanque",
    "minQuality": 3,
    "source": "Tanque e canalização",
    "kind": "qualidade",
    "description": "+1 fixo em Subsistência do QG durante isolamento."
  },
  {
    "name": "Acervo raro",
    "minQuality": 3,
    "source": "Coleção temática adquirida",
    "kind": "qualidade",
    "description": "acesso a fontes específicas; +1 fixo em teste pessoal de pesquisa sobre o tema."
  },
  {
    "name": "Catálogo indexado",
    "minQuality": 2,
    "source": "Arquivo/biblioteca 2 e trabalho concluído",
    "kind": "qualidade",
    "description": "+1 fixo em Documentação do QG para recuperar registro conhecido."
  },
  {
    "name": "Instrumentos calibrados",
    "minQuality": 3,
    "source": "Laboratório 3 e instrumentos reais",
    "kind": "qualidade",
    "description": "+1 fixo em teste pessoal de análise quantitativa."
  },
  {
    "name": "Forno refratário",
    "minQuality": 3,
    "source": "Forja 3 e material refratário",
    "kind": "qualidade",
    "description": "habilita ligas que exigem alta temperatura; não reduz requisito de perícia."
  },
  {
    "name": "Bancada isolada",
    "minQuality": 3,
    "source": "Laboratório 3 e bancada apropriada",
    "kind": "qualidade",
    "description": "habilita ensaios sensíveis a vibração."
  },
  {
    "name": "Câmara de pressão",
    "minQuality": 5,
    "source": "Laboratório 5 e dispositivo compatível",
    "kind": "qualidade",
    "description": "habilita experimentos pressurizados; requisito de Robustez 5."
  },
  {
    "name": "Cofre dissimulado",
    "minQuality": 3,
    "source": "Cofre 3, nicho oculto",
    "kind": "qualidade",
    "description": "+1 fixo em Armazenamento do QG contra busca casual."
  },
  {
    "name": "Enfermaria asséptica",
    "minQuality": 4,
    "source": "Enfermaria 4, água e limpeza",
    "kind": "qualidade",
    "description": "+1 fixo em teste pessoal de tratamento de ferida em condições estéreis."
  },
  {
    "name": "Acústica privilegiada",
    "minQuality": 3,
    "source": "Auditório 3, adaptação física",
    "kind": "qualidade",
    "description": "+1 fixo em teste pessoal de oratória a uma audiência presente."
  },
  {
    "name": "Vitrine protegida",
    "minQuality": 3,
    "source": "Loja/galeria 3, proteção física",
    "kind": "qualidade",
    "description": "+1 fixo em Defesa do QG contra furto de exposição."
  },
  {
    "name": "Ancoragem natural",
    "minQuality": 4,
    "source": "Fenômeno estável demonstrado, sala de ancoragem 4",
    "kind": "qualidade",
    "description": "+1 fixo em Ancoragem do QG em perturbação compatível."
  },
  {
    "name": "Fundação frágil",
    "minQuality": 1,
    "source": "Dano histórico",
    "kind": "defeito",
    "description": "−1 em teste do QG de Defesa contra abalo estrutural."
  },
  {
    "name": "Umidade crônica",
    "minQuality": 1,
    "source": "Infiltração persistente",
    "kind": "defeito",
    "description": "−1 em Documentação/Armazenamento do QG quando umidade é relevante."
  },
  {
    "name": "Ventilação deficiente",
    "minQuality": 1,
    "source": "Ausência de renovação de ar",
    "kind": "defeito",
    "description": "−1 em Experimentação pessoal envolvendo vapores; pode impedir atividade perigosa."
  },
  {
    "name": "Entrada única",
    "minQuality": 1,
    "source": "Geografia e planta",
    "kind": "defeito",
    "description": "sem rota alternativa; bloqueio pode tornar o QG inacessível."
  },
  {
    "name": "Piso vibrante",
    "minQuality": 1,
    "source": "Estrutura sensível a movimento",
    "kind": "defeito",
    "description": "−1 em Análise pessoal de precisão."
  },
  {
    "name": "Exposição pública",
    "minQuality": 1,
    "source": "Visibilidade da rua",
    "kind": "defeito",
    "description": "−1 em Sigilo do QG contra observação externa."
  },
  {
    "name": "Abastecimento instável",
    "minQuality": 1,
    "source": "Dependência de fonte intermitente",
    "kind": "defeito",
    "description": "−1 em Subsistência do QG durante falta real."
  },
  {
    "name": "Ancoragem instável",
    "minQuality": 1,
    "source": "Instabilidade planar observada",
    "kind": "defeito",
    "description": "−1 em Ancoragem do QG contra perturbação."
  },
  {
    "name": "Contaminação residual",
    "minQuality": 1,
    "source": "Substâncias perigosas ainda presentes",
    "kind": "defeito",
    "description": "−1 em Experimentação pessoal em área afetada; se inseguro, interditar."
  },
  {
    "name": "Corredores estreitos",
    "minQuality": 1,
    "source": "Planta incompatível",
    "kind": "defeito",
    "description": "−1 em Armazenamento do QG para cargas volumosas; pode impedir passagem."
  },
  {
    "name": "Reputação arquitetônica hostil",
    "minQuality": 1,
    "source": "Aspecto intimidante do lugar",
    "kind": "defeito",
    "description": "−1 em Hospitalidade do QG com visitantes receosos; não é reputação da guilda."
  },
  {
    "name": "Desníveis inacessíveis",
    "minQuality": 1,
    "source": "Escadas/terreno sem alternativa",
    "kind": "defeito",
    "description": "−1 em Hospitalidade do QG quando acesso é obstáculo; não substitui restrições físicas."
  },
  {
    "name": "Consulta cruzada",
    "minQuality": 3,
    "source": "Biblioteca 3 + catálogo e acervo do tema",
    "kind": "habilidade",
    "description": "assistência rolada em Pesquisa; custo: uma estação durante a consulta."
  },
  {
    "name": "Calibração dupla",
    "minQuality": 5,
    "source": "Laboratório 5 + dois instrumentos independentes",
    "kind": "habilidade",
    "description": "vantagem dupla em medição compatível; custo: uma estação, calibração e reagentes."
  },
  {
    "name": "Forja de precisão",
    "minQuality": 4,
    "source": "Forja 4 + ferramentas/moldes específicos",
    "kind": "habilidade",
    "description": "vantagem simples em manufatura compatível; custo: uma estação e insumos."
  },
  {
    "name": "Protocolo estéril",
    "minQuality": 5,
    "source": "Enfermaria 5 + equipamentos e suprimentos",
    "kind": "habilidade",
    "description": "vantagem dupla em procedimento compatível; custo: uma estação e material estéril."
  },
  {
    "name": "Arquivo espelhado",
    "minQuality": 4,
    "source": "Arquivo 4 + cópia física em local distinto",
    "kind": "habilidade",
    "description": "uma vez por incidente, preservar um conjunto copiado se original for perdido; custo: cópia mantida."
  },
  {
    "name": "Alarme perimetral",
    "minQuality": 3,
    "source": "Guarita 3 + alarme funcional",
    "kind": "habilidade",
    "description": "teste passivo Observação; em 1+ sucesso, alerta ocupantes presentes; custo: mecanismo operante."
  },
  {
    "name": "Mercado consignado",
    "minQuality": 3,
    "source": "Loja 3 + operador + estoque + contrato",
    "kind": "habilidade",
    "description": "teste autônomo de Mercantilismo por janela comercial efetiva; custo: comissão contratada."
  },
  {
    "name": "Protocolo de selagem",
    "minQuality": 5,
    "source": "Contenção 5 + mecanismo de selagem",
    "kind": "habilidade",
    "description": "vantagem simples no teste passivo de Contenção contra classe prevista; custo: selos/energia exigidos."
  },
  {
    "name": "Triangulação cartográfica",
    "minQuality": 4,
    "source": "Cartoteca 4 + instrumentos e mapas",
    "kind": "habilidade",
    "description": "vantagem simples em orientação/planejamento de rota conhecida; custo: consulta e estação."
  },
  {
    "name": "Comunicação de emergência",
    "minQuality": 4,
    "source": "Estação 4 + rota de mensagem funcional",
    "kind": "habilidade",
    "description": "+2 fixo em teste pessoal de envio urgente em rede existente; custo: mensageiro/sinal."
  },
  {
    "name": "Recepção protocolar",
    "minQuality": 4,
    "source": "Recepção 4 + mobiliário e protocolo",
    "kind": "habilidade",
    "description": "+2 fixo em teste pessoal de etiqueta na sede; custo: recepção preparada."
  },
  {
    "name": "Estabilização de emergência",
    "minQuality": 6,
    "source": "Ancoragem 6 + dispositivo demonstrado",
    "kind": "habilidade",
    "description": "vantagem dupla em teste passivo de Ancoragem contra fenômeno compatível; custo: recurso anímico definido pelo dispositivo."
  },
  {
    "name": "Laboratório de campo assistido",
    "minQuality": 4,
    "source": "Laboratório 4 + kit transportável",
    "kind": "habilidade",
    "description": "+1 fixo no teste pessoal fora da sede apenas com kit e preparação; custo: retirar kit, que fica indisponível na base."
  },
  {
    "name": "Reserva de contingência",
    "minQuality": 3,
    "source": "Despensa 3 + estoque separado",
    "kind": "habilidade",
    "description": "habilita consumir reserva para cobrir carência; custo: bens reais, sem geração automática."
  },
  {
    "name": "Sala de deliberação",
    "minQuality": 3,
    "source": "Conselho 3 + disposição e privacidade",
    "kind": "habilidade",
    "description": "assistência rolada em Assembleia; custo: reunião efetiva e uma estação."
  }
] as const;
export const HQ_SPECIALIZATION_SUGGESTIONS = {
  "Forja": [
    "Ferraria",
    "ligas",
    "armas",
    "armaduras"
  ],
  "Marcenaria": [
    "Mobiliário",
    "arcos",
    "estruturas"
  ],
  "Oficina mecânica": [
    "Engrenagens",
    "mecanismos",
    "ferramentas"
  ],
  "Costuraria": [
    "Tecidos",
    "couro",
    "bordado"
  ],
  "Cozinha": [
    "Conservas",
    "banquetes",
    "dietas"
  ],
  "Horta protegida": [
    "Ervas",
    "sementes",
    "plantas exóticas"
  ],
  "Despensa": [
    "Secos",
    "perecíveis",
    "racionamento"
  ],
  "Armazém": [
    "Cargas",
    "ferramentas",
    "mercadorias"
  ],
  "Cofre": [
    "Valores",
    "relíquias",
    "documentos"
  ],
  "Guarita": [
    "Entradas",
    "ronda",
    "alarmes"
  ],
  "Sala de armas": [
    "Equipamento defensivo",
    "prontidão"
  ],
  "Enfermaria": [
    "Trauma",
    "convalescença",
    "doenças"
  ],
  "Boticário": [
    "Remédios",
    "antídotos",
    "curativos"
  ],
  "Sala de treinamento": [
    "Esgrima",
    "combate desarmado",
    "agilidade"
  ],
  "Câmara de contenção": [
    "Criaturas",
    "artefatos",
    "fenômenos"
  ],
  "Estábulo": [
    "Montarias",
    "rações",
    "animais de carga"
  ],
  "Biblioteca": [
    "História",
    "cosmologia",
    "medicina",
    "línguas"
  ],
  "Arquivo": [
    "Genealogias",
    "registros",
    "códigos"
  ],
  "Laboratório": [
    "Alquimia",
    "ânima",
    "reações"
  ],
  "Sala de análise": [
    "Amostras",
    "anatomia",
    "materiais"
  ],
  "Observatório": [
    "Astronomia",
    "clima",
    "fenômenos"
  ],
  "Cartoteca": [
    "Rotas",
    "topografia",
    "planos"
  ],
  "Câmara ritualística": [
    "Rituais elementais",
    "proteção",
    "vínculo"
  ],
  "Sala de ancoragem": [
    "Estabilidade planar",
    "interferências"
  ],
  "Escritório de estudos": [
    "Cálculo",
    "filosofia",
    "línguas"
  ],
  "Escritório cartográfico": [
    "Levantamentos",
    "mapas náuticos"
  ],
  "Torre de vigia": [
    "Horizonte",
    "sinais",
    "aproximações"
  ],
  "Gabinete de tradução": [
    "Idiomas",
    "transcrição",
    "paleografia"
  ],
  "Alojamento": [
    "Visitantes",
    "repouso",
    "estadias"
  ],
  "Salão de recepção": [
    "Diplomatas",
    "clientes",
    "recepção formal"
  ],
  "Loja": [
    "Consumíveis",
    "artefatos",
    "artesanato"
  ],
  "Entreposto": [
    "Atacado",
    "caravanas",
    "consignação"
  ],
  "Gabinete de negociação": [
    "Contratos",
    "mediação",
    "acordos"
  ],
  "Sala de conselho": [
    "Conselhos",
    "deliberação",
    "planejamento"
  ],
  "Auditório": [
    "Palestras",
    "julgamentos",
    "apresentações"
  ],
  "Estação de mensagens": [
    "Mensageiros",
    "sinais",
    "correspondência"
  ],
  "Escritório de admissões": [
    "Entrevistas",
    "seleção",
    "triagem"
  ],
  "Galeria": [
    "Arte",
    "troféus",
    "coleções"
  ],
  "Sala reservada": [
    "Confidências",
    "reuniões discretas"
  ],
  "Sala de imprensa/escrivania": [
    "Boletins",
    "cópias",
    "anúncios"
  ],
  "Refeitório": [
    "Reuniões informais",
    "refeições coletivas"
  ],
  "Pátio de eventos": [
    "Feiras",
    "demonstrações",
    "cerimônias"
  ]
} as Record<string,string[]>;
