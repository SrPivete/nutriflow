# nutriflow

[![License: GPL-3.0](https://img.shields.io/badge/License-GPL--3.0-blue.svg)](LICENSE)
![Platform](https://img.shields.io/badge/platform-Web%20%7C%20PWA-blue)
![Version](https://img.shields.io/badge/version-0.9.8-green)

PWA instalável para registrar refeições e acompanhar metas nutricionais. Vue 3 + Tailwind CSS **sem build** — roda direto do `index.html`, 100% local (dados no `localStorage`).

## Sobre

- Sem npm, sem build, sem servidor: as libs já estão em `js/vendor/` e rodam do arquivo aberto no navegador.
- Sem login, sem backend, sem telemetria: perfis locais por dispositivo; backup/restauração manual em JSON.
- Fora do escopo: login/auth, backend, hospedagem, sincronização automática e chamadas reais de IA.

## Funcionalidades

- **Início** — anel de calorias, macros, água, ofensiva, dica e nota do dia, com entrada desenhada (contadores de 0 ao valor)
- **Refeições** — 50+ alimentos com busca e categorias, porções −/+, carrinho que confirma a refeição de uma vez
- **Receitas** — 12 receitas que enviam ingredientes à lista de compras ou viram refeição
- **Planejamento** — cardápio de 7 dias com sugestões saudáveis
- **Lista de compras** — itens pendentes/concluídos + preencher básicos
- **Evolução** — gráfico de calorias/macros, peso com minigráfico, 10 conquistas
- **Splash e boas-vindas animadas** — tour guiado, avatar em órbita, entrada em cascata; splash mede o alvo real no DOM e pousa na marca (sidebar/logo/topbar mobile)
- **Assistente IA (prévia)** — UI do conceito estilo SaaS, sem chamadas reais
- **Notificações** — lembretes personalizáveis (web + PWA no celular)
- **Desfazer** — remoções de refeições, quantidades zeradas, itens de compras e quick add via toast
- **Dados protegidos** — schema versionado com migração não destrutiva, quarentena de JSON corrompido, banner de falha de storage com retry
- **Backup/restauração JSON** — baixar, validar, confirmar, restaurar com snapshot/rollback
- **Tema claro/escuro** salvo por preferência; **PWA instalável**, 100% offline

## Como rodar

1. Abra a pasta no VS Code
2. Botão direito em `index.html` → **Open with Live Server**
3. Abra `http://127.0.0.1:5500/index.html`

Alternativa sem extensão:

```powershell
python -m http.server 4173   # http://localhost:4173/index.html
```

> Editar e testar = mudar um arquivo em `js/` e apertar F5. Não existe etapa de build neste projeto.

## Estrutura

```
index.html             — o app (casca + telas Vue)
design-lab.html        — laboratório de design (explorações visuais)
manifest.webmanifest   — PWA (instalação)
sw.js                  — service worker (rede primeiro; cache versionado no próprio arquivo)
assets/fonts/          — Inter e Lora locais (offline)
js/
  vendor/              — vue.global.prod.js + tailwindcss.js (locais = offline)
  data.js              — alimentos, receitas, dicas, sugestões, conquistas
  icons.js             — SVGs (lucide) usados no app
  store.js             — estado global reativo + ações + schema/backup + notificações + PWA
  pages-a.js           — Início, Refeições, Receitas
  pages-b.js           — Planejamento, Compras, Evolução, Ajustes, Boas-vindas, Onboarding
  pages-c.js           — Assistente IA
  app.js               — splash, sidebar, topbar, navegação, montagem
_handoff/              — docs de continuidade (sessões, validação, prompt de review)
CONTEXTO-E-PROMPTS.md  — documento-mestre para IAs (leia antes de editar)
```

## Arquitetura (resumo)

- `js/store.js` cria o estado com `Vue.reactive` — toda mutação passa por ele; telas nunca tocam no `localStorage` direto.
- Telas são componentes Vue em `pages-a/b/c.js`, montados pela casca em `app.js`.
- Dados persistidos com prefixo `nutriflow.`; versão de schema (`SchemaVersion`) com migração não destrutiva.
- Ícones: `<Icon name="home" :size="16"/>` — SVGs em `js/icons.js`.

## Backup e restauração

Ajustes → Dados → **Baixar backup**: JSON com perfis, refeições, água, peso, planejamento e compras. **Restaurar backup** substitui os dados atuais e pede confirmação. O backup é manual — o `localStorage` não sai da máquina.

## Instalar como app (PWA)

- **Online:** <https://srpivete.github.io/nutriflow/> — GitHub Pages; publica automaticamente a cada push em `main`
- **Windows (Chrome/Edge):** ícone de instalação na barra de endereço ou botão em Ajustes
- **Android (Chrome):** exige **HTTPS** (GitHub Pages, Netlify, Cloudflare Pages ou túnel `https`). Em `http://192.168.x.x` o Chrome só oferece "Adicionar à tela inicial"
- **iOS (Safari):** Compartilhar → Adicionar à Tela de Início (usa `apple-touch-icon.png`)

> Depois de publicar, feche e reabra o navegador para o novo service worker assumir. **Não limpe os dados do site** — isso apaga perfis, refeições e histórico do `localStorage`.

## Branches

| Branch | Conteúdo |
|---|---|
| `main` | Versão principal (v0.9.8, tema padrão) |
| `nocturne-dev` | Versão alternativa em desenvolvimento — tema próprio (`assets/nocturne.css`, fontes Fraunces, sw `nutriflow-v29`) |

## Requisitos

- Navegador moderno com `localStorage` habilitado
- Live Server (VS Code) ou qualquer servidor estático para desenvolvimento
- Nada além disso: sem Node, sem npm, sem build

## Roadmap

- APK Android via Capacitor (a versão web já é estática — `npx cap init NutriFlow com.nutriflow.app --web-dir=.`)
- Publicação estática (GitHub Pages/Netlify/Cloudflare Pages) para PWA em HTTPS

## Licença

[GPL-3.0](LICENSE) — veja o arquivo `LICENSE`.
