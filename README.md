# sépala

Site de floricultura em React, Vite, Tailwind CSS 4, Three.js, GSAP e Zustand.

    npm install
    npm run dev      # abre em http://localhost:5173
    npm run build    # gera a pasta dist

A pasta `dist` já vem pronta: arraste para o Netlify para publicar.

## Onde mexer

- `src/config.js`: marca, slogan, número do WhatsApp e textos de entrega
- `src/data/cenas.js`: textos, preços, cores, pétalas e foto de cada buquê
- `src/gl/palco.js`: tempos da abertura e das transições
- `src/gl/petalas.js`: quantidade e movimento das pétalas
- `public/img`: buquês (1152 × 1536, fundo transparente) e miniaturas

Atalho para testar: `?cena=3` pula a abertura e abre no buquê 3 (7 abre o cartão).
