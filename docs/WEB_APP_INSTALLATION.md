# Aurora como aplicativo web (PWA)

A mesma URL e o mesmo deploy da Vercel servem o site e o aplicativo instalado.

- Android (Chrome/Samsung Internet): menu do navegador → Instalar app/Adicionar à tela inicial. Quando o navegador disponibilizar o convite nativo, a tela de login também oferece “Instalar aplicativo”.
- iPhone/iPad (Safari): Compartilhar → Adicionar à Tela de Início → Abrir como App da Web, caso essa opção apareça. O sistema pode manter a barra de status.
- A opção Tela cheia do login usa a Fullscreen API somente por interação explícita e apenas nos navegadores que a suportam.
- O manifesto solicita fullscreen quando suportado, com standalone como modo de compatibilidade. Ícones PNG de 192 e 512 px, maskable e Apple Touch Icon de 180 px.
- Não usa service worker nem cache persistente de respostas ou fichas. Não oferece modo offline completo; a instalação não altera os fluxos de autenticação, autosave ou sincronização existentes.
- As permissões, barras do sistema e promoção de instalação dependem do navegador. Testar instalação e giroscópio em um aparelho Android e iOS físicos antes de considerar a validação completa.
