# Atlas Territorial V3 — escopo e validação

Base: main 2af52ee. Branch atlas-territorial-v3. Fase geral 3 (coerência semântica), preparando fase 4 (integração enciclopédica).

## Conteúdo
- 32 territórios: 10 macrorregiões, 22 regiões. Classificação antiga dialeto/especial substituída por região/macrorregião. Texto, IDs, geometria e línguas preservados.
- Projeção territorial com pai, nível, geografia, sociedade, cultura, ofícios, contatos, fontes e limites. Tipos microrregião/localidade preparados; não há novas delimitações canônicas.
- 21 entidades extraídas dos verbetes existentes, com tipos distintos, fonte, vínculos e sem coordenadas. Iluilu ilha/cidade separados. Ost-Orien, Karak-Iseon e Kama-Puri mantidos como localidades, não capitais. Entrepostos agregados, não marcadores individuais.
- Referências terrestres de Mereen 3.1–3.5 identificadas como denominações editoriais, não substituídas por nomes inventados.
- Relações de contato derivadas dos códigos citados e vínculos explícitos de lugares; não equivalem a rotas medidas ou soberania.
- 7 troncos, 24 dialetos e casos especiais preservados; seletor de idiomas continua modificando a ficha apenas quando autorizado.
- Quatro circuitos são camada temática, não árvore territorial.

## Experiência
- Acesso próprio na Identidade (VaultBar), atalhos de idiomas preservados.
- Mapa, Explorar, Verbete com diretório e busca textual normalizada em conteúdos e lugares; mapa e painel coexistem no desktop.
- Seleção simples e ação explícita para aprofundar; mapas regionais originais e contornos preservados.
- Zoom 1–5x por slider, botões, pinça e arraste via Pointer Events; expansão do palco, enquadramento geral e camadas. Câmera em memória por mapa durante a sessão do componente.
- Camadas de macrorregiões, regiões, circuitos e idiomas/familiaridade. As legendas impressas nas imagens não podem ser ocultadas por SVG; mapa limpo existente mantido.
- Carregamento sob demanda, cache de decode, erro e tentativa novamente. Não foram criadas variantes raster responsivas, porque os binários originais não foram alterados. 
- Identidade Cosmic, alvos móveis e redução de movimento.

## Limites / revisão
Nenhuma geografia, capital, soberania, coordenada ou rota nova. Camadas de cidades/rotas ficam documentais até coordenadas verificadas. Ailaor e Zimun continuam sem mapas regionais próprios. Sem novos dados externos ao Git nesta fase. Busca lexical multicampo, não motor vetorial. Expansão interna do palco, não API fullscreen. Painel inferior é um resumo no fluxo mobile, não bottom sheet arrastável. A câmera restaura zoom e rolagem em memória; não persiste após recarregar a aplicação, e enquadrar significa retornar à visão geral, não calcular bounding box de entidade. Gestos e transições precisam de homologação em dispositivo real. Imagens adaptativas ainda pendentes. 
## QA
Testes estáticos e de dados atualizados para seleção explícita, 32 territórios, 21 entidades, 24 dialetos, cinco mapas, integridade de IDs e pesquisa sem acentos. Não executados neste ambiente. Conferido por comparação textual que atlasMereenData.ts só muda a classificação. 
Antes do merge: npm run lint; npm run build; npx tsx --test tests/system-audit.test.ts. Testar 360/390/768/1440 px, pinch/pan, teclado, camadas, troca de mapa, falha de imagem/retry, retorno e reabertura, readonly e alteração de idiomas. Não realizar merge automático.
