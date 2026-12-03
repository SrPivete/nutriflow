# 🥗 NutriFlow — Nutrição Saudável

Aplicativo web (PWA instalável) para registrar refeições, acompanhar metas
nutricionais e manter uma alimentação saudável todos os dias.

Feito com **Vue 3 + Tailwind CSS** — e o melhor: **roda direto do `index.html`**,
sem npm, sem build, sem servidor de desenvolvimento.

## 🚀 Como abrir (Live Server do VS Code) — jeito único e correto

1. Abra a pasta do projeto no VS Code
2. Instale a extensão **Live Server** (Ritwick Dey), se ainda não tiver
3. **Clique com o botão direito no `index.html` da raiz** → **"Open with Live Server"**
4. O app abre em `http://127.0.0.1:5500/index.html` 🎉

> **Editar e testar:** mude qualquer arquivo em `js/` e aperte **F5** no navegador.
> É isso — não existe etapa de build neste projeto.

## ✨ Funcionalidades

- **Animações elegantes** — transição de telas, cards em cascata, botões com brilho, toasts deslizando
- **Boas-vindas após o cadastro** — ao criar um perfil novo, uma tela personalizada apresenta refeições, metas, planejamento, evolução, IA em prévia e backup, com avatar em órbita, auroras e cards que entram em cascata. **Pular** ou **Começar minha jornada** leva ao app; a tela aparece uma única vez por perfil
- **Splash animada** — no primeiro acesso (tour pelos recursos + "Começar agora") e no retorno (saudação personalizada); abre do vazio do tema (preto no escuro, branco no claro), com comidas flutuando, cards que entram em cascata e tour guiado com pop no card ativo. Na saída, o palco volta ao vazio do tema, **só o ícone fica em cena**, voa para a marca real da sidebar — ou para a logo central do cadastro quando ainda não há perfil, para a marca da tela de boas-vindas ou para a marca da topbar no celular — e a dashboard entra se desenhando (cards, botões e números que sobem) — toque ou **Esc** pula
- **Topbar mobile com marca** — no celular, o topo mostra a logo do NutriFlow no lugar do título da página; a barra inferior já indica a seção ativa e tocar na logo volta ao Início. No tablet/desktop a sidebar aparece e o título da página continua na topbar
- **Início com entrada desenhada** — ao sair da splash, o título aparece com clip, os cards e botões são desenhados em sequência, as barras crescem e kcal, macros, nota, água e ofensiva contam de 0 até o valor do dia
- **Assistente IA (prévia do conceito)** — tela estilo SaaS com chat demo, categorias, botão de foto e seletor de modelos grátis (OpenRouter) — ainda sem chamadas reais, com **destaque em alto contraste no menu** de celular e tablet
- **Login sem senha** — perfis locais por dispositivo, entra direto no último perfil; cada perfil pode ser apagado pelo **×** na seleção, com confirmação e remoção dos dados
- **Início** — anel de calorias, macros, água, ofensiva 🔥, **dica do dia** e **nota do dia ⭐**
- **Refeições** — 50+ alimentos com emojis, busca, categorias, porções com −/+ e **carrinho** que confirma a refeição (café, almoço, lanche ou jantar) de uma vez
- **Receitas** — 12 receitas saudáveis: enviam ingredientes à lista de compras ou viram refeição
- **Planejamento** — cardápio de 7 dias com sugestões saudáveis
- **Lista de compras** — itens pendentes/concluídos + preencher básicos
- **Evolução** — gráfico de calorias, macros, **peso com minigráfico** e **10 conquistas 🏆**
- **Notificações** — lembretes personalizáveis (web + PWA no celular)
- **Toasts** — feedback sutil de conquistas e ações
- **Backup e restauração** — baixe um arquivo JSON com todos os perfis, refeições, água, peso, planejamento e compras; restaure em outro navegador ou antes de trocar de aparelho
- **Desfazer** — remoções de refeições, quantidades zeradas, itens da lista de compras e adições rápidas podem ser desfeitas pelo botão no toast
- **Dados protegidos** — versão de schema com migração não destrutiva, cópia de segurança automática de JSON corrompido e aviso quando o navegador não consegue salvar
- **Tema claro/escuro** — salvo por preferência
- **PWA instalável** — no Windows/Android via "Instalar app" (em HTTPS)
- **100% offline** — tudo local: scripts vendidos na própria pasta + dados no localStorage

## 🗂️ Estrutura

```
luana1/
├── index.html            # ← O APP (abra este arquivo no Live Server)
├── manifest.webmanifest  # PWA (instalação)
├── sw.js                 # Service worker (offline; rede primeiro)
├── icon.svg              # Ícone vetorial (favicon)
├── icon-192.png          # Ícone PWA 192×192
├── icon-512.png          # Ícone PWA 512×512
├── icon-maskable-512.png # Ícone PWA maskable (Android)
├── apple-touch-icon.png  # Ícone para iOS
├── assets/
│   └── fonts/            # Inter (fonte local, offline)
├── js/
│   ├── vendor/           # vue.global.prod.js + tailwindcss.js (locais = offline)
│   ├── data.js           # Alimentos, receitas, dicas, sugestões, conquistas
│   ├── icons.js          # Ícones SVG (lucide) usados no app
│   ├── store.js          # ⭐ Estado global reativo + ações + schema/backup + notificações + PWA
│   ├── pages-a.js        # Telas: Início, Refeições, Receitas
│   ├── pages-b.js        # Telas: Planejamento, Compras, Evolução, Ajustes, Boas-vindas, Onboarding
│   ├── pages-c.js        # Assistente IA (prévia visual do conceito)
│   └── app.js            # Casca do app (splash, sidebar, topbar, navegação, montagem)
├── README.md
└── CONTEXTO-E-PROMPTS.md # ← guia completo para IAs (leia antes de editar!)
```

## 🧠 Como o app funciona (resumo de 30 segundos)

- **Tudo se conversa:** `js/store.js` cria um estado reativo (`Vue.reactive`) —
  qualquer mudança nos dados atualiza as telas automaticamente, sem código extra.
- **Telas:** cada tela é um componente Vue (`js/pages-a.js` / `js/pages-b.js`).
- **Ações:** todas as mutações + persistência ficam em `js/store.js` — telas nunca
  tocam o `localStorage` direto.
- **Dados:** `js/data.js` (alimentos, receitas, dicas…), salvos com prefixo `nutriflow.`.
- **Ícones:** `<Icon name="home" :size="16"/>` — SVGs do lucide em `js/icons.js`.

## 💾 Backup e restauração

O backup é um arquivo **JSON** com todos os dados locais do NutriFlow.

- **Baixar:** Ajustes → Dados → **Baixar backup**.
- **Restaurar:** Ajustes → Dados → **Restaurar backup** (ou **Já tenho um backup**
  na tela de primeiro acesso). O app mostra um resumo e pede confirmação antes de
  substituir os dados atuais.
- O arquivo inclui perfis, refeições, água, peso, planejamento, compras,
  conquistas e preferências. Guarde-o em um lugar seguro ou leve-o para outro
  dispositivo.
- Se o navegador bloquear o armazenamento, o app mostra um aviso com ações para
  **baixar um backup** e **tentar salvar novamente**.
- A restauração substitui os dados atuais. Se quiser manter os dois, baixe um
  backup antes de restaurar.

## 📲 Instalar como app

> **Importante no Android:** o Chrome só oferece a instalação completa do PWA em
> **HTTPS** (ou em `localhost`). Se você abrir o app no celular pelo IP do PC,
> por exemplo `http://192.168.0.10:5500`, o Chrome não registra o service worker
> e mostra apenas "Adicionar à tela inicial" — não é possível instalar como app.
> O manifest e os ícones estão corretos; para testar no celular use uma URL HTTPS
> (veja abaixo).

- **Windows (Chrome/Edge):** ícone de instalação na barra de endereço ou botão em Ajustes
- **Android (Chrome):** abra a versão publicada em HTTPS e use o menu ⋮ → **"Instalar app"**.
  Se aparecer só "Adicionar à tela inicial", a página não está em um contexto seguro
  (ou o service worker ainda não foi registrado).
- **iOS (Safari):** Compartilhar → "Adicionar à Tela de Início" (usa o `apple-touch-icon.png`).

### Como testar no celular sem publicar

1. **Publicação estática (recomendado):** arraste a pasta do projeto para
   Netlify Drop, Cloudflare Pages, Vercel ou GitHub Pages. Não precisa de build;
   o site já é estático e o HTTPS é fornecido pelo serviço.
2. **Túnel HTTPS temporário:** com o Live Server rodando em `http://localhost:5500`,
   execute um túnel no PC (Cloudflare Tunnel, ngrok ou `npx localtunnel --port 5500`)
   e abra no celular a URL `https://...` gerada.
3. **Via USB (Android):** com depuração USB ativada, rode
   `adb reverse tcp:5500 tcp:5500` e abra `http://localhost:5500` no celular.
   `localhost` é considerado contexto seguro pelo Chrome.

Depois de publicar, feche e reabra o Chrome para o novo service worker
(`nutriflow-v22`) assumir. **Não limpe os dados do site**: isso apagaria perfis,
refeições e todo o histórico salvo no `localStorage`.
Se você já tinha criado um atalho "Adicionar à tela inicial", remova o atalho e
instale de novo pelo menu "Instalar app"; um atalho antigo não se transforma em PWA.

## 🔜 Próximos passos (Android nativo)

Para gerar APK via Capacitor (a versão web já é estática — aponte para a raiz):

```bash
npm i -D @capacitor/cli @capacitor/core @capacitor/android
npx cap init NutriFlow com.nutriflow.app --web-dir=.
npx cap add android && npx cap sync
npx cap open android
```
