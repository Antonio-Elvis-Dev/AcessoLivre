# Ilustrações em xilogravura

Gera o ícone, o splash, o ícone adaptativo do Android e as ilustrações do app
(`assets/images`) a partir de SVG desenhado em código: sol do sertão em dente de
serra, mandacarus, chão riscado e o pino do mapa com o símbolo de acessibilidade
(ícone `wheelchair-accessibility` do Material Design Icons, licença Apache 2.0).

Paleta: tinta `#2B1D14`, papel de cordel `#FFF8EC`, barro `#9A3412`, ocre `#E3A13B`.
As ilustrações do app (`sertao.png`, `cordel.png`, `emblema-mono.png`) são em preto
puro com fundo transparente, para o app pintar na cor do tema com `tintColor`
(no alto contraste elas ficam amarelas sobre o preto).

```bash
cd apps/mobile/scripts/xilogravura
node gen.js            # escreve out.json com os SVGs
node render.js         # renderiza em png/ com o Playwright (Chromium)
```

Depois copie os PNGs de `png/` para `assets/` (o favicon é reduzido para 48 px e
as imagens de `images/` para 512 px de largura).
