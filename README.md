# Massas São José

Página de apresentação da Massas São José, que faz bolachas artesanais em Ipueira, no Seridó do Rio Grande do Norte, desde 1997.

## O que tem

- Abertura com o sol de bolacha, que se põe atrás da serra quando a página desce.
- História da família e o processo em cinco cenas de xilogravura animadas.
- Bolachas e doces.
- Mapa das cidades: toque em uma e pergunte pelo WhatsApp onde encontrar.
- Convite para revendedores, com o carro passando pelas cidades.
- Tema claro e escuro, que fica guardado para a próxima visita.

## Tecnologias

React 19, TypeScript, Vite, CSS Modules, Vitest e Testing Library.

## Como rodar

```bash
npm install
npm run dev
```

| Comando           | O que faz                              |
| ----------------- | -------------------------------------- |
| `npm run dev`     | abre o site em modo de desenvolvimento |
| `npm run build`   | confere os tipos e gera a pasta `dist` |
| `npm run preview` | mostra a versão gerada pelo build      |
| `npm run lint`    | procura problemas no código            |
| `npm test`        | roda os testes                         |

## Organização

```
src/
  assets/      fontes, fotos, vídeos e ilustrações
  components/  peças da interface, uma pasta para cada
  data/        textos e dados: contatos, bolachas, cidades, etapas e menu
  hooks/       tema, menu, rolagem e entrada dos blocos
  pages/Home/  as seções da página, na ordem em que aparecem em Home.tsx
  scenes/      o movimento dos padeiros
  styles/      fontes, cores e estilo global
  types/       tipos compartilhados
  utils/       funções pequenas, como os links do WhatsApp
```

## Onde mudar

- **WhatsApp e Instagram:** `src/data/company.ts`
- **Bolachas e doces:** `src/data/products.ts`
- **Cidades:** `src/data/cities.ts`. Uma cidade nova também precisa do contorno em `src/components/CityMap/shapes.ts` e do nome em `src/assets/illustrations/map-labels.svg`. O teste avisa se ela faltar no mapa. O texto "onze cidades" fica em `src/pages/Home/Reseller.tsx`.
- **Cores:** `src/styles/variables.css`

## Decisões

- **Movimento em função do tempo.** Cada cena é uma função que recebe o instante e desenha a pose. O braço é calculado em três dimensões e depois achatado, então o cotovelo dobra sempre para o lado certo.
- **Desenhos fora do JSX.** As cenas são arquivos SVG com milhares de pontos. Entram como texto, e a animação move as partes pelas classes do próprio desenho.
- **Rolagem sem renderizar.** O menu, o sol e a entrada dos blocos mexem direto no elemento.
- **Nada trabalha fora da tela.** Cenas, vídeo e carro pausam. Quem pede menos movimento no sistema vê tudo parado.
- **O mapa é um atalho.** Teclado e leitor de tela usam a lista de cidades, que faz a mesma coisa.
- **Origem dos desenhos.** As cenas e o mapa foram gerados por scripts em Python para a primeira versão do site, em HTML, e copiados de lá. Os scripts ainda gravam naquela versão: um desenho novo precisa ser trazido para `src/assets` ou, no caso dos contornos do mapa, para `shapes.ts`.
