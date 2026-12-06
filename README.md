# Site AWEN Company

Site institucional da AWEN Company, com 4 páginas:

| Página | Endereço | Arquivo |
|---|---|---|
| Início | awencompany.com.br | `index.html` |
| Quem somos | awencompany.com.br/quem-somos | `quem-somos/index.html` |
| Soluções de IA | awencompany.com.br/ia | `ia/index.html` |
| Produção de conteúdo | awencompany.com.br/conteudo | `conteudo/index.html` |

Fotos, vídeo do drone e logo ficam em `public/assets`.
As abas, o formulário de WhatsApp e o balão com a foto funcionam pelo arquivo `public/js/dc-lite.js`.

## Regras para quem for editar (pessoas ou o Lovable)

- Manter as 4 páginas em HTML puro. Não converter para React.
- Não apagar `public/js/dc-lite.js` nem os blocos `<template id="dc-tpl">` das páginas de IA e de conteúdo.
- WhatsApp de contato: (11) 94737-2119.
- Cores: grafite #1E1E1E, laranja #F26B1D, areia #F5F2EC. Fonte: Sora.
- A seção "Avaliações no Google" da página inicial tem textos entre colchetes, como [NOTA] e [Nome do cliente]. Eles devem ser trocados pelas avaliações reais quando o perfil do Google estiver no ar.

## Rodar no computador

```
npm install
npm run dev
```
