# AcessoLivre — app mobile

App em React Native com Expo (SDK 58), Expo Router, TanStack Query e Zustand.

## Rodando

1. Suba a API (veja o README da raiz).
2. Crie `apps/mobile/.env` a partir do `.env.example` com o **IP da sua máquina na rede local**, por exemplo `EXPO_PUBLIC_API_URL="http://192.168.0.10:3333"`. No emulador Android use `http://10.0.2.2:3333`. Sem o `.env`, o app tenta o IP da máquina que roda o Expo.
3. Da raiz: `pnpm mobile start` e leia o QR code com o app **Expo Go** (Android ou iOS, celular na mesma rede Wi‑Fi).

Testes: `pnpm mobile test` · Tipos: `pnpm mobile typecheck` · Lint de acessibilidade: `pnpm mobile lint`

## Telas

| Tela | Arquivo | Requisito |
|---|---|---|
| Mapa com marcadores pelo selo (cor + ícone), filtros "acessível para", "perto de mim" e "novo local" | `app/(tabs)/index.tsx` | RF01 |
| Lista de locais (alternativa ao mapa para leitor de tela), busca, filtros, ordenação pela distância | `app/(tabs)/lista.tsx` | RF01, RNF04 |
| Detalhe do local: selo, "o que tem aqui", barreiras, aprovação por categoria, avaliações | `app/local/[id].tsx` | RF03 |
| Confirmar / contestar avaliação | `src/components/EvaluationCard.tsx` | RF04 |
| Formulário de avaliação por categoria (Sim / Não / Não sei), comentário e até 3 fotos | `app/avaliar/[id].tsx` | RF02 |
| Cadastrar local | `app/local/novo.tsx` | |
| Ranking | `app/(tabs)/ranking.tsx` | RF05 |
| Rota acessível até o local: caminho recomendado no mapa, alternativas, barreiras e locais de apoio no caminho, passo a passo em texto, atalho para o app de mapas | `app/rota/[id].tsx` | RF06 (versão básica) |
| Perfil: alto contraste, texto maior, linguagem regional, termos, meus dados, excluir conta | `app/(tabs)/perfil.tsx` | RNF02, RNF04 |
| Entrar, criar conta (com aceite dos termos), termos, meus dados, excluir conta | `app/*.tsx` | RNF02 |

## Acessibilidade (WCAG 2.2 AA)

- Todos os controles têm `accessibilityRole`, `accessibilityLabel` e, quando ajuda, `accessibilityHint` e `accessibilityState` (marcado, selecionado, expandido, ocupado).
- Área de toque mínima de **48 px** (`TOUCH_MIN` em `src/theme`), acima dos 44 px pedidos.
- Selo e marcadores usam **cor + ícone + texto**; a cor nunca é a única informação.
- Paleta padrão com contraste ≥ 4,5:1 e **modo de alto contraste** (fundo preto, amarelo/branco).
- Respeita o tamanho de fonte do sistema e tem a opção **texto maior** (+25%).
- Com **leitor de tela ligado**, o mapa mostra um aviso com atalho para a lista.
- Mensagens de erro e confirmações são anunciadas (`accessibilityLiveRegion` / `announceForAccessibility`).
- Expressões regionais são opcionais; o leitor de tela sempre recebe a versão clara do texto.
- **Fonte para dislexia** (OpenDyslexic, em `assets/fonts`, com a licença ao lado): troca a fonte de todos os textos, títulos e abas, com mais espaço entre linhas.
- **Pictogramas** de apoio (ligados por padrão): cadeira de rodas, olho, ouvido, cabeça com lâmpada e mão com coração para as categorias; polegar para cima, para baixo e interrogação para Sim, Não e Não sei. Aparecem sempre junto do texto e ficam escondidos do leitor de tela.
- **Lint de acessibilidade:** `eslint-plugin-react-native-a11y` com todas as regras como erro (`eslint.config.js`), rodando no CI. Todo elemento com `accessibilityLabel` também tem `accessibilityHint`, e imagens ignoram a inversão de cores do sistema.
- **Testes de contraste** (`src/__tests__/a11y-options.test.tsx`): as duas paletas são verificadas contra os critérios 1.4.3 (texto ≥ 4,5:1) e 1.4.11 (componentes ≥ 3:1) da WCAG.

## Desempenho do mapa (RNF03, até 3 s)

- **Medição no celular:** o app mede o tempo desde o início do JavaScript até o mapa estar pronto com os locais da API e mostra o resultado no **Perfil → Desempenho** (e no terminal do Expo como `[RNF03] mapa pronto em ... ms`). Use isso para registrar o teste em celular intermediário. No Expo Go em modo de desenvolvimento o tempo é maior que num build de produção.
- **Cache dos últimos locais:** na abertura, os marcadores da última visita aparecem na hora, enquanto a lista atualizada chega.
- **Área de busca com margem e encaixada numa grade:** pequenos arrastos não disparam nova busca e os marcadores logo fora da tela já vêm carregados.
- **API:** índice espacial GiST, resposta comprimida com gzip e um teste automatizado (`apps/api/tests/performance.test.ts`) que cobra menos de 300 ms para listar 300 de 5.000 locais (medido: ~10 ms).

## Identidade nordestina

- **Ícone, splash e ícone adaptativo do Android** em estilo xilogravura: sol do sertão em dente de serra, mandacarus, chão riscado e o pino do mapa em barro com o símbolo de acessibilidade. Substituem as imagens padrão do Expo.
- **Ilustrações no app** (`src/components/Xilogravura.tsx`): emblema no login e na boas-vindas do perfil, faixa de bandeirinhas de cordel e paisagem do sertão nos estados vazios. São decorativas (escondidas do leitor de tela) e, no alto contraste, viram traço amarelo sobre o preto.
- Tudo é gerado por código em `scripts/xilogravura` (SVG renderizado com Playwright), então dá para ajustar cores e formas e gerar de novo.
- Textos regionais opcionais ("Oxe, esse lugar tá acessível?"), com a versão clara sempre lida pelo leitor de tela.

## Privacidade

A localização do usuário é usada **no aparelho**: centraliza o mapa e calcula distâncias na lista. Para a API vai apenas a área do mapa (ou uma área de ~10 km arredondada). A posição exata só é enviada quando a pessoa toca em "Traçar rota", com aviso na tela, e não é guardada. O token fica no armazenamento seguro do aparelho (`expo-secure-store`). As fotos são reduzidas para 1600 px antes do envio.

## Observações

- O mapa base é o nativo do aparelho: Google Maps no Android e Apple Maps no iOS. No Expo Go funciona sem configurar nada. Para gerar um build próprio (EAS/APK) no Android, é preciso uma chave do Google Maps em `android.config.googleMaps.apiKey` no `app.json`.
- **Não use os tiles públicos de `tile.openstreetmap.org`.** A [política de uso](https://operations.osmfoundation.org/policies/tiles/) dos servidores do OSM não permite apps como este, e os tiles aparecem como "403 Access blocked".
- Se quiser um mapa com visual OpenStreetMap, use um provedor que permite apps (MapTiler, Stadia Maps, Carto etc.) e defina no `.env`:
  ```
  EXPO_PUBLIC_MAP_TILES_URL="https://api.maptiler.com/maps/streets-v2/256/{z}/{x}/{y}.png?key=SUA_CHAVE"
  EXPO_PUBLIC_MAP_TILES_ATTRIBUTION="© MapTiler © colaboradores do OpenStreetMap"
  ```
- Os locais importados com `pnpm api osm:import` são dados do OpenStreetMap (licença ODbL), por isso o mapa mostra a atribuição aos colaboradores do OSM.
