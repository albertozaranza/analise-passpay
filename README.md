# PassPay — Product Design & Engineering Case Study

Estudo **independente** sobre a experiência do PassPay (PassHub): análise de duas interfaces, benchmark, priorização, protótipo funcional, plano de experimentação e proposta de implementação em React Native.

> Este é um estudo independente, desenvolvido a partir de referências visuais disponibilizadas durante o processo seletivo. As hipóteses apresentadas não foram validadas com usuários reais e a proposta não representa uma implementação oficial da PassHub.

## Rodar localmente

O site é estático e o CSS compilado já está no repositório. Basta servir a pasta:

```bash
npm run serve        # http://localhost:4173
```

## Alterar e recompilar

```bash
npm install
npm run build        # gera js/icons.js e css/tailwind.css
npm run css:watch    # recompila o Tailwind durante a edição
```

Sempre rode `npm run build` e faça commit dos arquivos gerados depois de usar uma classe Tailwind nova ou um ícone novo (a lista está em `scripts/build-icons.mjs`).

## Publicar no GitHub Pages

Publicado em <https://albertozaranza.github.io/analise-passpay/>, a partir da branch `main`, pasta `/ (root)`. Cada push nessa branch atualiza o site.

Se o repositório mudar de nome, atualize `og:url` e `og:image` em `index.html`.

Não há etapa de build no servidor. Todos os caminhos são relativos e o arquivo `.nojekyll` já está incluído.

A página tem `<meta name="robots" content="noindex">` para não aparecer em buscadores. Remova a linha se quiser indexá-la.

## Estrutura

```text
index.html            Conteúdo e marcação das 11 seções
src/tailwind.css      Tokens do Tailwind
css/
  tailwind.css        Gerado pelo Tailwind CLI
  styles.css          Identidade editorial e componentes do estudo
  prototype.css       Tokens e componentes do protótipo (celular e desktop)
  responsive.css      Pontos de quebra
js/
  content.js          Textos da análise, benchmark, prioridades e decisões
  data.js             Dados fictícios do protótipo
  screens.js          Reconstrução em SVG das telas analisadas
  prototype.js        Aplicação do protótipo (estado, telas, fluxos)
  interactions.js     Análise anotada, matriz, design system, calculadora
  main.js             Navegação, animações, escala e controles
  icons.js            Gerado (Lucide)
assets/               Fontes locais, favicon e imagem de compartilhamento
```

## Privacidade

- As capturas originais **não fazem parte do repositório**. As telas foram redesenhadas com valores, chave Pix e avatar fictícios.
- Se guardar as originais por perto, use a pasta `_referencias/`, ignorada pelo Git.
- O site usa Google Analytics 4 (Consent Mode, IP anonimizado, sem sinais de publicidade) e **só carrega após o aceite** no banner. O Measurement ID fica em `js/analytics.js`.

## Créditos

Instrument Sans e Geist Mono (SIL OFL, licenças em `assets/fonts/`). Ícones [Lucide](https://lucide.dev) (ISC). PassHub e PassPay pertencem aos seus titulares.
