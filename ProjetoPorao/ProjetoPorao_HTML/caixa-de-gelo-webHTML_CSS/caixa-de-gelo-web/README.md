# Caixa de Gelo — versão HTML / CSS / JavaScript

Refatoração do app original (TanStack Start + React + Tailwind v4) para **HTML, CSS e
JavaScript puro**, sem framework e sem build obrigatório. O layout e o comportamento são os
mesmos: login com teclado, 3 perfis (Pescador, Atravessador, Cliente), serviços públicos,
cadastros, caixa de gelo, encomendas, caderninho, revenda etc.

## Como rodar

- **Mais simples:** abra o `index.html` no navegador (clique duplo). As fontes vêm do Google
  Fonts (precisa de internet só pra isso); o resto é tudo local.
- **Recomendado (evita bloqueios de `file://`):** sirva a pasta por HTTP, por exemplo:
  ```sh
  npx serve .        # ou: python3 -m http.server 8000
  ```
  e acesse `http://localhost:8000`.

## Estrutura

| Arquivo | O que faz | Equivalente no projeto original |
|---|---|---|
| `index.html` | Casca da página e carregamento dos scripts | `index.html` + `__root.tsx` |
| `styles.css` | **CSS já compilado** (tokens oklch + utilitários). Não editar à mão. | `src/styles.css` (Tailwind) |
| `icons.js` | Ícones Lucide inline (SVG), sem dependência externa | `lucide-react` |
| `data.js` | Dados de exemplo (peixes, barcos, pessoas, maré, defeso…) e config | `services/mockData.ts`, `config.ts` |
| `store.js` | Estado reativo em memória + regras de negócio (login, reservas, fiado, revenda, cadastros) | `services/{store,session,net,api}.ts` |
| `ui.js` | Componentes visuais (botão, card, pill, stat, campo, sheet, toast, `run`) | `components/app/ui.tsx` |
| `app.js` | Telas, roteamento por hash e todas as ações | `routes/*` + `components/app/*` |
| `assets/` | Fotos dos peixes e favicon | `src/assets`, `public` |
| `build/` | Fontes do Tailwind usadas só pra recompilar o CSS (opcional) | — |

Rotas (hash): `#/` (login), `#/pescador`, `#/atravessador`, `#/cliente`.

## Dados

Tudo roda em memória (mesmo mock do original). As alterações valem enquanto a aba estiver
aberta; ao recarregar, volta aos dados de exemplo. A sessão escolhida fica no `localStorage`.

## Recompilar o CSS (opcional)

Só é preciso se você mexer nas classes do HTML/JS. Dentro de `build/`:

```sh
npx tailwindcss@3 -c build/tailwind.config.js -i build/src.css -o styles.css --minify
```

Os tokens de cor (oklch) estão em `build/src.css`, idênticos ao projeto original.
