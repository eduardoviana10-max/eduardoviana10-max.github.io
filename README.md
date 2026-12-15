# Portfólio — Eduardo Viana

Site pessoal publicado no GitHub Pages: https://eduardoviana10-max.github.io/

Página estática, sem build: `index.html`, `css/style.css` e `js/main.js`. As bibliotecas vêm de CDN
(GSAP 3.12.5 com ScrollTrigger, Lenis 1.1.13 e three.js r128) e a fonte é a Schibsted Grotesk do Google Fonts.

## Rodar localmente

```bash
python -m http.server 5173
```

e abra http://localhost:5173.

## Editar

- **Projetos:** cada cartão é um `<article class="pn">` dentro de `#track` no `index.html`. `a` deixa o título azul,
  `b` magenta, e `ft` marca o cartão em destaque (borda em gradiente, mais largo).
- **Ferramentas e idiomas:** seção `#tl` no `index.html`.
- **Inglês:** `en/index.html` é a versão em inglês, com o mesmo CSS e JS. Ao mudar um texto, mude nas duas páginas.
- **Animações:** `js/main.js`. Tudo respeita `prefers-reduced-motion`.

Para testar as animações num computador com "reduzir movimento" ligado, abra com `?motion=1`.

Publicar: commit e push na branch `main`; o GitHub Pages atualiza em cerca de um minuto.
