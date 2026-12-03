# 🥗 NutriFlow — Contexto Completo do Projeto & Prompts

> **Documento-mestre** para continuar o desenvolvimento em outra máquina (com ou sem IA).
> Leia isto antes de mexer em qualquer código. Ao final há **prompts prontos** para usar.

---

## 1. O que é o app

**NutriFlow** — aplicativo web de nutrição e alimentação saudável, instalável (PWA),
que ajuda o usuário a registrar refeições, manter metas nutricionais, beber água,
planejar a semana e evoluir com gamificação.

**Público:** pessoas comuns que querem comer melhor sem complicação.
**Idioma da interface:** Português (pt-BR).
**Estilo visual:** shadcn/Tailwind, tema verde-esmeralda, cantos arredondados (rounded-2xl),
**comidas sempre com emojis elegantes** (🍌🍗🥦), modo claro e escuro.

---

## 2. Funcionalidades implementadas (estado atual)

| Tela | Funcionalidades |
|------|-----------------|
| **Onboarding** | Perfis locais sem senha (nome + emoji + metas), troca de perfil, macros calculados automaticamente; cada card tem **× para apagar o perfil** com modal de confirmação (remove refeições, água, peso, planejamento, compras e conquistas daquele perfil); no primeiro acesso há **Já tenho um backup** para restaurar um arquivo JSON de outro dispositivo |
| **Boas-vindas** | Aparece **uma vez, logo após criar um perfil novo**: saudação personalizada com nome/avatar, metas do perfil, seis cards explicando refeições, hidratação, planejamento, evolução, IA em prévia e backup; avatar com órbitas, auroras, alimentos flutuantes e entrada em cascata. **Pular** e **Começar minha jornada** marcam `welcomeSeen` e entram no app. Perfis antigos (sem a chave) não veem a tela |
| **Abertura (splash)** | Splash animada em **todo carregamento** — inclusive no **primeiro acesso**, antes do onboarding. Versão de primeiro acesso: boas-vindas + CTA "Começar agora" + tour de 4 recursos; retorno: saudação personalizada ("Boa tarde, Luana") e entrada curta. Abre do **vazio do tema** (preto no escuro, branco no claro) com aurora, grade, comidas flutuando, logo com órbitas, título palavra a palavra, cards de recursos que entram em cascata, tour guiado com pop no card ativo (o último fica aceso antes do fim), ticker e barra exata. Aos 100%, segura 350ms, o palco apaga para o **vazio sólido do tema** e só o **ícone** resta; ele voa para a marca real da sidebar (ou para a logo central do cadastro quando ainda não há perfil, ou para a marca da tela de boas-vindas com um perfil novo), pousa e a splash faz crossfade para a **dashboard entrando desenhada** (cards/botões com clip e números contando). Toque ou **Esc** pula (saída rápida); respeita `prefers-reduced-motion`; volta a aparecer depois de "Apagar tudo" |
| **Início (Dashboard)** | Saudação viva (saudação + **linha do dia dinâmica**: "dia novo, meta fresca ✨" → "X kcal livres" → "meta batida 🎉"), **banner "Ação do momento"** (o app aponta a PRÓXIMA coisa útil com base no estado: dia vazio → registrar 1ª refeição; água pendente → beber copo (com confete se fechar a meta); no limite da meta → parabeniza; tudo certo → celebra), cards de macro **clicáveis** com gráfico de 7 dias, **dica rotativa** (7s), nota do dia, água, ofensiva 🔥, refeições de hoje (com link "inspire-se nas Receitas"), atalhos roláveis. Rótulos de seção ("Progresso de hoje", "O seu dia") dão ritmo |
| **Refeições** | **Fluxo em 3 passos**: escolha a refeição → ajuste as porções direto nos cards (stepper −/+, badge de quantidade) → revise na subpágina **Carrinho** (editar/remover itens, resumo de kcal/macros, confirmação com café/almoço/lanche/jantar). Ao salvar, tudo entra de uma vez nos registros do dia; tela de confirmação com "registrar outra refeição" / "ver refeições de hoje". Inclui busca, filtro por categoria e 50+ alimentos |
| **Receitas** | 12 receitas saudáveis (ingredientes, passos, tempo, dificuldade), botões: enviar ingredientes à lista de compras / registrar como refeição |
| **Assistente IA** | ⚠️ **PRÉVIA VISUAL** (ainda não funcional): chat de demonstração, categorias/sugestões, anexo de foto (só prévia local) e seletor de modelos grátis do OpenRouter — nada chama API ainda. A aba **IA** tem destaque em alto contraste no menu inferior e na sidebar (tablet), com anel no estado ativo |
| **Planejamento** | 7 dias × 4 refeições, sugestões saudáveis clicáveis, edição livre por lápis |
| **Compras** | Adicionar, marcar comprado, remover, limpar concluídos, "Preencher básicos" |
| **Evolução** | Cards resumo (média, dias na meta, ofensiva, refeições 7d), gráfico de calorias 7 dias com linha da meta, **peso com minigráfico SVG e variação**, **10 conquistas 🏆**, distribuição de macros |
| **Ajustes** | Editar perfil e metas, lembretes (ligar/desligar, horários personalizáveis), tema claro/escuro, instalar app (PWA), **backup/restauração JSON** em Dados, trocar perfil, apagar tudo; aviso global se o navegador não conseguir salvar |
| **Global** | Login sem senha por perfil local, **brand da sidebar clicável** (vai para o Início), **sidebar compacta automática** (768–1279px, via `Store.watchViewport`), **chips de resumo no TopBar** (clicáveis → navegam ao card e dão pulso via `Store.pulseCard`), **🔍 busca universal no TopBar** (qualquer tela: busca comidas E telas; toque registra o alimento na refeição atual — Enter = 1º resultado, Esc fecha; no celular o painel vira faixa fixa full-width), **celebração com confete** (`Store.celebrate({ msg })`, overlay que desmonta sozinho; dispara ao bater a meta de água e a notificação de conquista entra junto), **notificações**, **toasts com ação “Desfazer”** para remoções, **Error Boundary**, PWA instalável, 100% offline |

---

## 3. Stack técnica

- **Vue 3** (build global, vendido em `js/vendor/vue.global.prod.js`) — framework
  reativo moderno que roda direto no navegador, **sem build e sem npm**
- **Tailwind CSS** via Play CDN local (`js/vendor/tailwindcss.js`) — **único
  Tailwind do app**. NÃO volte a adicionar um segundo CSS compilado
  (o antigo `assets/app.css` v4 duplicava `translate`/`transform` e
  deslocava elementos)
- **Ícones:** SVGs do lucide em `js/icons.js`, usados pelo componente global
  `<Icon name="..." :size="16"/>` (nunca use biblioteca de ícones diferente)
- Sem backend, sem rotas — navegação por `Store.state.page`
- Persistência: **localStorage** com prefixo `nutriflow.` (use sempre
  `Store.load`/`Store.save` de `js/store.js`)
- Todos os caminhos são relativos — funciona no Live Server e até aberto offline

> ⭐ **DECISÃO DO DONO (22/10/2026): o app é (e fica) no-build, PERMANENTEMENTE.**
> Avaliamos Vite+Vue SFC, React+TS, Svelte e Expo (React Native) e o dono
> escolheu manter `zip + Live Server + F5`, sem npm/Node na máquina de edição.
> **NÃO proponha/npm/build/Vite/Expo nas próximas sessões** — evoluação é
> apenas dentro de `js/` + `index.html`. Para "código top" dentro da escolha:
> padrões das convenções (§7), testes (`smoke.js` + render headless), doc viva
> e um único Tailwind. (Se um dia o dono mudar de ideia, os mapeamentos
> tela-a-tela para Vite/Expo continuam válidos.)

---

## 4. Como rodar

1. Abra a pasta do projeto no VS Code
2. Botão direito no **`index.html` da raiz** → **"Open with Live Server"**
3. Pronto — o app abre em `http://127.0.0.1:5500/index.html`

> ⭐ **Regra de ouro:** editou qualquer arquivo em `js/` ou o `index.html`?
> Aperte **F5** no navegador e pronto. **NÃO existe npm, NÃO existe build,
> NÃO existe `src/`** — se uma IA sugerir `npm install`, `npm run dev` ou
> `npm run build`, recuse: tudo que o app precisa já está dentro da pasta
> (Vue e Tailwind rodam de arquivos locais em `js/vendor/`).

Para testar no celular na mesma rede Wi-Fi: nas configurações da extensão
Live Server, troque `liveServer.settings.host` para o IP local do computador
(ex.: `192.168.0.15`) e abra o endereço no celular.

---

## 5. Estrutura de arquivos (guia por arquivo)

```
luana1/
├── index.html              # ⭐ O APP — abre direto no Live Server (única página)
├── manifest.webmanifest    # PWA (start_url "./" — relativo)
├── sw.js                   # Service Worker: REDE PRIMEIRO (edições aparecem no F5)
├── icon.svg                # Ícone vetorial (favicon)
├── icon-192.png            # Ícone PWA 192×192 (obrigatório Android)
├── icon-512.png            # Ícone PWA 512×512 (obrigatório Android)
├── icon-maskable-512.png   # Ícone maskable (Android)
├── apple-touch-icon.png    # Ícone iOS
├── README.md               # instruções básicas
├── CONTEXTO-E-PROMPTS.md   # ← este arquivo
├── assets/
│   └── fonts/               # Inter (fonte local, offline)
└── js/
    ├── vendor/
    │   ├── vue.global.prod.js   # Vue 3 (compilador de template incluído)
    │   └── tailwindcss.js       # Tailwind Play CDN local (gera classes na hora)
    ├── data.js             # ⭐ DADOS: MEAL_TYPES/LABELS/EMOJIS, CATEGORY_LABEL,
    │                       #   FOODS (50+, macros por porção), QUICK_ADD_IDS,
    │                       #   foodById(), RECIPES, RECIPE_TAGS, TIPS, SUGGESTIONS,
    │                       #   STAPLES, AVATAR_EMOJIS, ACHIEVEMENTS,
    │                       #   AI_MODELS + AI_SUGGESTIONS (prévia da IA)
    ├── icons.js            # ICON_PATHS — SVGs do lucide usados no app
    ├── store.js            # ⭐ ESTADO+AÇÕES: state reativo (users, entries, water,
    │                       #   weights, planner, shopping, settings, page, toast),
    │                       #   derivados (user(), todayEntries(), waterToday(),
    │                       #   computeStreak(), dayScore()), ações (addEntry,
    │                       #   waterSet, plannerSet…), schema/migração, backup/
    │                       #   restauração JSON, falhas de storage, undo em toasts,
    │                       #   conquistas, notificações, instalação PWA, lembretes
    ├── pages-a.js          # Telas: DashboardPage, MealsPage, RecipesPage
    ├── pages-b.js          # Telas: PlannerPage, ShoppingPage, StatsPage,
    │                       #   SettingsPage, WelcomePage, OnboardingPage
    ├── pages-c.js          # AssistentePage — ⚠️ PRÉVIA VISUAL do conceito de IA
    │                       #   (chat demo, categorias, foto local, seletor de modelo)
    └── app.js              # Casca: NAV, <Icon>, SideBar, TopBar, MobileNav,
                            #   SplashScreen, ToastHost, App raiz (errorCaptured)
                            #   + montagem
```

**Como as telas conversam:** o objeto `Store.state` é reativo (`Vue.reactive`) —
qualquer ação que muda `state` atualiza todas as telas automaticamente. Não há
re-render manual em lugar nenhum.

---

## 6. Modelo de dados (localStorage, prefixo `nutriflow.`)

| Chave | Conteúdo |
|-------|----------|
| `users` | `UserProfile[]` — id, name, emoji, calorieGoal, proteinGoal, carbsGoal, fatGoal, waterGoal, createdAt e `welcomeSeen` (só em perfis criados a partir da 0.9.7; ausente em perfis antigos) |
| `currentUserId` | id do perfil ativo (null → tela de perfis) |
| `entries` | `MealEntry[]` — refeições; **valores de kcal/macros são por 1 porção**, `qty` multiplica |
| `water` | `"userId:YYYY-MM-DD"` → copos bebidos |
| `weights` | `"userId:YYYY-MM-DD"` → peso em kg |
| `planner` | `userId → data → mealType → texto do plano` |
| `shopping` | itens da lista (userId, text, done) |
| `settings` | `{ theme, notificationsEnabled, reminderTimes[] }` |
| `fired` | lembretes já disparados (`"YYYY-MM-DD HH:MM"` → true) |
| `achievementsSeen` | conquistas que já tocaram toast por usuário |
| `schemaVersion` | versão do schema local (hoje `1`; `migrateData()` cuida da atualização) |
| `corrupt.<chave>` | cópia bruta de um JSON que não pôde ser lido; preservada para recuperação |

Datas usam **horário local** (`dateKey()` em utils) — não use toISOString (UTC muda o dia).

**Migração de dados:** `SCHEMA_VERSION` e `savedSchemaVersion` vivem no topo de
`store.js`. Ao carregar, `migrateData()` apenas normaliza tipos/estruturas e grava
as chaves de volta; **nunca apaga dados válidos**. Se `savedSchemaVersion` for
maior que a versão do app, a UI mostra um aviso e não tenta rebaixar o backup.
Para um novo formato, adicione uma etapa incremental em `migrateData()` e suba
`SCHEMA_VERSION`.

**Backup/restauração:** `Store.buildBackup()` exporta um JSON com
`app: "NutriFlow"`, `kind: "nutriflow-backup"`, `schemaVersion`, `exportedAt`,
`data` (todas as chaves `nutriflow.*` parseadas), `corrupt` e, se necessário,
`raw` com os valores brutos. `Store.importBackup(file)` valida o arquivo, mostra
um resumo com `window.confirm`, faz snapshot do storage atual, tenta restaurar e
faz rollback em caso de erro; depois recarrega a página. A restauração substitui
os dados atuais. Use `exportBackup()` para baixar e `importBackup(file)` na UI.

Estado **só de sessão** (nunca persistido): `bootSplash` (sempre `true` ao carregar e reativado em `resetAll()`), `mealCart` (rascunho de quantidades do carrinho de refeições), `page`, `query`, `cat`, `meal`, `toast`, `toastAction`, `celebration`, `storageError`, `storageWarning`.

---

## 7. Convenções e pegadinhas IMPORTANTES

1. **UI em português**, emojis nas comidas, tom amigável e simples.
2. **Tailwind**: dark mode é por classe `.dark` no `<html>` (`tailwind.config =
   { darkMode: "class" }` no `index.html`). Use classes `dark:` em tudo.
   Classes novas funcionam na hora (Play CDN local) — não precisa mexer no CSS.
3. **Camada de design** (bloco `<style>` do `index.html`): animações e detalhes
   visuais do app. Utilitários prontos: `animate-fade-up`, `animate-pop-in`,
   `animate-toast-in`, `animate-float`, `animate-float-2`, `animate-grow`,
   `animate-wiggle`, delays em cascata `.d1`–`.d8`, texto degradê `.text-gradient`,
   glow `.nf-glow` / `.nf-glow-amber`. Botões primários usam `.bg-emerald-500`
   (o CSS aplica gradiente + glow + hover-lift automaticamente). Telas/cards
   devem entrar com `animate-fade-up` (+ `d1..d8` quando fizer sentido).
   Fonte: Inter local em `assets/fonts/` — não troque por CDN.
4. **Estado SEMPRE em `js/store.js`**: o `Store.state` é reativo; telas apenas
   leem `Store.state.*` e chamam ações (`Store.addEntry(...)` etc.).
   **Nunca use `localStorage` direto fora de `store.js`.**
5. **Dados são globais de script** (`FOODS`, `TIPS`, `RECIPES`… de `js/data.js`):
   use direto dentro de `computed`/`methods`/`data`, mas **no template exponha
   pelo `setup()`** (ex.: `setup() { return { S: Store, MT: MEAL_TYPES } }`).
   `Math`, `JSON`, `String` funcionam no template (whitelist do Vue).
6. **Templates são strings** entre crases dentro dos componentes — ao editar,
   mantenha as crases e cuidado com `${` acidental (prefira concatenação).
7. **Caminhos sempre relativos** (`./icon.svg`, `./sw.js`) — nada de `/` absoluto.
   Para instalar no Android, o manifest precisa manter os PNGs 192×192 e 512×512,
   e o site precisa estar em **HTTPS** (ou `localhost`); HTTP no IP da LAN não instala.
8. Cores da marca: emerald (primária), sky (proteína), amber (carbos), rose (gordura).
9. Ícones: só via `<Icon name="..." :size="16"/>` (nomes em `js/icons.js`;
   para um ícone novo, copie o IconNode do pacote lucide para `ICON_PATHS`).
10. Ao adicionar página nova: crie o componente em `pages-a.js`/`pages-b.js`,
    adicione ao `PAGE_MAP` e ao `NAV` (com `short` para o mobile) em `js/app.js`.
    Erros de tela já são capturados pelo `errorCaptured` do componente raiz.
11. Persistência por chave: `save("entries", state.entries)` etc. — a ação
    responsável pela mudança é quem salva. Chaves existentes NUNCA mudam de nome.
12. Datas sempre com `Store.dateKey()` (horário local) — nunca `toISOString()`.
13. Valores de kcal/macros nos registros são **por 1 porção**; `qty` multiplica.
14. **Assistente IA (`js/pages-c.js`) é uma prévia visual**: estado local do
    componente, chat de demonstração, foto apenas em prévia (object URL) e lista
    ilustrativa `AI_MODELS` em `data.js` — **nada chama API**. Quando for ligar de
    verdade: criar `js/ai.js` (chamadas ao OpenRouter, chave própria do usuário
    em Ajustes, foto comprimida) e migrar o estado do chat para `js/store.js`.
15. NÃO renumere esta lista à toa — adicione novos itens no fim.
16. **`<Icon>` é componente GLOBAL** (`app.component("Icon", IconComp)` no fim de
    `js/app.js`) — qualquer tela pode usar sem registrar. Ele renderiza por
    **render function com `Vue.h`** (namespace SVG correto, sem `v-html`).
    NÃO registre `Icon` localmente em componentes e NÃO volte a usar `v-html`
    para SVG. Componentes de PÁGINA continuam registrados localmente no `App`.
17. **UM ÚNICO TAILWIND** (`js/vendor/tailwindcss.js`). Já houve um
    `assets/app.css` pré-compilado (v4) junto do Play CDN (v3) — os dois
    geravam a mesma classe como propriedades diferentes (`transform`
    vs `translate`) que se ACUMULAVAM, deslocando elementos 2×
    (ex.: indicador da sidebar "quebrado"). NÃO readicione CSS compilado
    de Tailwind ao lado do Play CDN. Cache do SW: versionado em `sw.js`
    (hoje `nutriflow-v26`; bump sempre que o conteúdo do app mudar).
18. **UI dependente de viewport vai em `Store.watchViewport()`** (`store.js`,
    chamada no fim de `js/app.js`): um único listener de `resize` que sincroniza
    estado global (hoje: `sidebarOpen = innerWidth >= 1280` — sidebar compacta
    automática em 768–1279px). NÃO crie listeners de resize soltos nas telas.
19. **Timers de tela** (`setInterval` para dica rotativa etc.): registre no
    `mounted()` do componente, guarde o id e limpe no `beforeUnmount()`;
    dentro do interval, cheque `if (document.hidden) return` para não gastar
    bateria em aba em segundo plano. Exemplo: rotação de dicas no Dashboard
    (7000ms) via `:key="tipIdx"` + `animate-fade-up` para transicionar.
20. **Cards clicáveis que expandem gráfico** (padrão do dashboard): estado
    `expanded` (null | metric) em `data()`, `toggleChart(k)` nos methods,
    conteúdo com `@click.stop` (clique interno não recolhe) e a série de 7 dias
    vem dos computeds `series`/`expandedGoal` — os dados vêm de
    `Store.state.entries` filtrados por `userId` + `date` (kcal/macros × `qty`).
21. **Adição de comida por atalho = `Store.quickAddFood(foodId)`** — ÚNICA fonte
    (chips "Adicionar rápido", busca universal do TopBar). Toast incluso.
    **Celebrações = `Store.celebrate(msg)`**: estado `celebration` com
    auto-limpeza (3s) → a `CelebrationLayer` desmonta sozinha do DOM; o confete
    é CSS puro (transform/opacity, `.nf-confetti`) e some com
    prefers-reduced-motion. Dispare `celebrate` quando um objetivo cruza a
    linha (ex.: meta de água batida em `waterSet`), NÃO a cada evento.
22. **Carrinho da refeição (sessão, sem persistência)**: estado
    `Store.state.mealCart` (`foodId → quantidade`) + ações `cartQty`,
    `cartSetQty`, `cartChangeQty`, `cartClear`, `cartItems`, `cartTotals` e
    `checkoutCart(mealType)`. A tela **Refeições** monta o rascunho, mostra o
    carrinho e só registra entradas (uma por alimento, com `qty`) ao confirmar.
    Não salve `mealCart` no localStorage nem registre cada clique como
    `MealEntry` — isso confundia o fluxo antigo. Troca de perfil limpa o carrinho.
23. **Splash de abertura**: `Store.state.bootSplash` começa `true` a cada carga
    e volta a `true` em `resetAll()`. O `SplashScreen` (em `js/app.js`) usa
    `Store.state.users.length === 0` para a variante de **primeiro acesso**
    (CTA + tour) e a de retorno (saudação). Duração: **4,0s / 3,8s / 1,3s**
    (primeiro acesso / retorno / `prefers-reduced-motion`). O progresso usa o
    mesmo relógio `requestAnimationFrame` do texto e da barra e para em 100%
    **350ms antes** da saída. Os cards entram em cascata e o tour só começa no
    `animationend` do último card, nunca durante a entrada; o card ativo dá um
    pop, o primeiro tem seu momento e o último fica aceso até o fim, sem troca
    perto de 94%.
    Na saída automática (700ms), um véu sólido do tema (`.nf-sp-exit-veil`)
    cobre o palco, o conteúdo some e **só o clone do ícone** (`.nf-sp-fly`) fica
    visível. Ele espera 200ms e voa por 400ms até o alvo real medido no DOM:
    a marca da sidebar (`data-nf-brand-target="sidebar"`) quando há perfil, a
    logo central do onboarding (`data-nf-brand-target="onboarding"`) quando
    ainda não há perfil selecionado, ou a marca da tela de boas-vindas
    (`data-nf-brand-target="welcome"`) quando o perfil novo ainda não concluiu
    a introdução. No celular, usa a marca da topbar
    (`data-nf-brand-target="topbar"`); a área da topbar fica só como fallback
    para não pousar sobre o título da página.
    A escala e a fonte do clone são calculadas pelo tamanho do alvo (inclusive
    a logo grande do onboarding), então ele encolhe/cresce no caminho e pousa
    exatamente sobre o alvo, sem o emoji ficar cortado. Toque ou **Esc**
    usam a saída rápida (420ms + crossfade de 160ms); o CTA "Começar agora" usa
    a saída completa. A splash bloqueia roda, toque e teclas de rolagem sem
    remover a barra de rolagem (para o dashboard não mudar de largura no
    crossfade), e o app reseta para o topo ao montar e a cada troca de tela
    (no dashboard, também ao fim da splash).
    `Store.skipSplash()` marcado por guarda desliga `bootSplash` e incrementa
    `Store.state.revealToken`. A splash é envolvida por
    `<transition name="nf-splash-exit">` (fade de 250ms). O `App` observa
    `revealToken` para aplicar `nf-app-intro` na shell e **mantém a classe
    enquanto a dashboard está na tela** (as animações já terminaram); ao trocar
    de tela ou perder o usuário, limpa a classe para nada reanimar por engano.
    A `DashboardPage` observa o mesmo token para zerar e contar kcal, macros,
    nota, água e ofensiva (260ms de espera + ~900ms de contagem, com atrasos
    escalonados), enquanto o CSS desenha título, sidebar, topbar, cards, botões
    e chips com `clip-path`/mola. Em `prefers-reduced-motion`, nada anima e os
    números recebem o valor final na hora.
    O onboarding **não pode autofocar** o nome enquanto `bootSplash` for `true`
    (o teclado do celular abria atrás da splash e encolhia a tela) — o foco é
    adiado no `watch` de `bootSplash` (`js/pages-b.js`). O CSS da splash fica no
    bloco de design do `index.html` (classes `nf-sp-*`).
24. **Destaque da IA**: a aba `assistant` do menu (mobile e sidebar) usa as
    classes `nf-ia-*` do `index.html` para um chip/linha de contraste invertido
    em relação ao tema. Mantenha `aria-current` e o anel de estado ativo; o
    destaque é exclusivo da IA e não deve ser copiado para outras abas.
25. **Integridade dos dados**: `Store.load(key, fallback)` coloca JSON inválido
    em `nutriflow.corrupt.<key>` e ativa `state.storageWarning`; `Store.save()`
    retorna `true/false` e ativa `state.storageError` se o navegador recusar a
    gravação. A UI mostra um banner global (`js/app.js`) com **Baixar backup**,
    **Tentar novamente** (`Store.retrySaveAll()`) e **Fechar** (só o aviso).
    Nunca engula erros de storage em silêncio.
26. **Backup/restauração**: use sempre `Store.exportBackup()` e
    `Store.importBackup(file)`; não monte download/leitura de JSON direto nas
    telas. O formato tem `app`, `kind`, `schemaVersion`, `exportedAt`, `data`,
    `corrupt` e opcionalmente `raw`; a restauração valida, confirma, faz
    snapshot e rollback. A UI de Dados fica em `pages-b.js`; o link de primeiro
    acesso ("Já tenho um backup") aparece só quando `creating` é verdadeiro.
27. **Undo**: ações destrutivas usam
    `showToast(msg, { label: "Desfazer", run: fn })`; o toast com ação dura
    **5,2s** e o botão chama `Store.runToastAction()`. Ações cobertas hoje:
    remover refeição, quantidade para zero, quick add, remover item de compras
    e limpar comprados. `putEntryBack` preserva a posição original quando
    possível. Desfaça com uma função que salve e chame `checkAchievements()`
    quando mexer em `entries`.
28. **Boas-vindas pós-cadastro**: `Store.addUser()` grava
    `welcomeSeen: false`; o `App` mostra `WelcomePage` somente quando
    `user().welcomeSeen === false` (não use `!welcomeSeen`, senão perfis antigos
    veriam a tela). `Store.finishWelcome()` marca `true`, salva `users` e volta
    ao dashboard; o CTA e o "Pular" usam a mesma ação. As classes `nf-welcome-*`
    ficam no bloco de design do `index.html`; as animações pausam enquanto
    `bootSplash` estiver ativo e começam quando a splash sai. A splash mede a
    marca `data-nf-brand-target="welcome"` nessa tela.
29. **Topbar no celular**: abaixo de `md`, a topbar mostra a marca
    `data-nf-brand-target="topbar"` no lugar do título da página; a barra
    inferior já indica a seção ativa e a marca é um botão que volta ao Início.
    Em `md+`, a sidebar aparece e o título da página continua na topbar. O voo
    da splash usa essa marca no celular, não a área genérica da topbar — assim
    o clone não pousa em cima do texto "Início" e não desaparece.

---

## 8. Ideias de melhorias (backlog priorizado)

1. 🔥 **Badge de contagem na aba Compras** (nº de itens pendentes) no menu
2. 🎲 **"Surpreenda-me"** — botão que sorteia uma receita aberta
3. 🍽️ Filtro de receitas por faixa de kcal (leve <300 / normal / mais calórica)
4. 📊 **Relatório semanal** — resumo de domingo à noite com gráficos e melhor dia
5. 💧 **Lembretes de água** separados dos lembretes de refeição
6. 🎯 **Peso desejado** com projeção baseada no histórico
7. 🌐 **Backend (Firebase/Supabase)** — sincronizar entre celular e PC, login multi-dispositivo
8. 📷 **Scanner de código de barras** (Open Food Facts API é gratuita)
9. 📱 **APK nativo** com Capacitor (comandos no README)
10. 🌙 Modo "jejum" ou registros de suplementos

---

## 9. Prompts prontos (copie e cole na IA da outra máquina)

### 9.1 Prompt de contexto (envie PRIMEIRO, junto com este arquivo)
```
Você é um desenvolvedor front-end sênior trabalhando no NutriFlow, um app de
nutrição em Vue 3 (build global, carregado de js/vendor/vue.global.prod.js)
+ Tailwind CSS (Play CDN local em js/vendor/tailwindcss.js — o ÚNICO Tailwind,
  não adicione outro CSS compilado junto), sem backend, sem build,
  com persistência em
localStorage (prefixo "nutriflow.", funções Store.load/Store.save em
js/store.js), ícones SVG do lucide (js/icons.js, componente global
<Icon name="..." :size="16"/>), UI em português do Brasil, estilo shadcn
(rounded-2xl, cor primária emerald, emojis para comidas).

O app abre DIRETO do index.html da raiz (VS Code Live Server). NÃO existe
npm, NÃO existe build, NÃO existe src/ — nunca sugira instalar nada.

Leia o arquivo CONTEXTO-E-PROMPTS.md na raiz para a documentação completa
(estrutura, modelo de dados, convenções e pegadinhas).

Regras invioláveis:
- Estado e ações SEMPRE em js/store.js (Store.state é reativo; telas nunca
  tocam localStorage direto)
- Telas são componentes Vue (Options API, template em string) em
  js/pages-a.js / js/pages-b.js; dados globais (FOODS, TIPS…) só direto em
  computed/methods/data — no template, exponha pelo setup()
- Dark mode via classe .dark no <html> (tailwind.config darkMode: "class")
- Caminhos sempre relativos (./sw.js, ./icon.svg)
- Ao criar página: componente novo + PAGE_MAP + NAV (com short) em js/app.js
- Ícones apenas pelo componente <Icon name="..." :size="16"/>
- Datas com Store.dateKey() (horário local); kcal/macros por 1 porção, qty multiplica

Confirme que leu e entendeu antes de propor mudanças.
```

### 9.2 Prompt para adicionar uma funcionalidade
```
Adicione a funcionalidade: [DESCREVA AQUI, ex.: "lembretes de água a cada 2h"].

Requisitos:
- Seguir as convenções do CONTEXTO-E-PROMPTS.md (pt-BR, emojis, classes dark:,
  estado/ações em js/store.js, dados novos em js/data.js quando couber)
- Atualizar este arquivo de contexto ao final (seções "Funcionalidades" e
  "Modelo de dados" se mexer em dados)
- NÃO existe build: para testar basta recarregar o index.html no Live Server
```

### 9.3 Prompt para corrigir bug
```
Há um bug: [DESCREVA, ex.: "o gráfico de peso some quando só há 1 registro"].
Sintomas: [o que acontece / o que deveria acontecer].
Encontre a causa raiz em js/, corrija sem quebrar o que já funciona e
explique em 3 linhas o que era. Não há build — o teste é recarregar o F5.
```

### 9.4 Prompt para melhorar UI/UX de uma tela
```
Melhore a tela [NOME] mantendo o estilo atual (emerald, rounded-2xl, emojis):
[O QUE MELHORAR, ex.: "estado vazio mais amigável", "melhor visualização mobile"].
Não mude funcionalidade, só apresentação. Não há build — basta F5 no Live Server.
```

### 9.5 Prompt para o review quando voltar (use aqui comigo)
```
Voltei da outra máquina! Revisei as mudanças nos arquivos [LISTE ou "todos"].
Aqui está o projeto atualizado. Faz um review comigo: aponte riscos,
inconsistências com o CONTEXTO-E-PROMPTS.md, o que melhorar, e teste o build.
```

---

## 10. Checklist de review (quando você voltar com os arquivos)

- [ ] `index.html` da raiz abre no Live Server e todas as telas funcionam (Receitas, tema escuro)?
- [ ] Console do navegador (F12) sem erros vermelhos?
- [ ] Perfis, refeições e metas antigos continuam lá (chaves do localStorage iguais)?
- [ ] Nenhum caminho absoluto (`/assets`, `/icon.svg`) regressou ao código?
- [ ] Estado/action novo foi parar em `js/store.js` (não espalhado nas telas)?
- [ ] Novas telas estão no `PAGE_MAP` + `NAV` em `js/app.js`?
- [ ] CONTEXTO-E-PROMPTS.md foi atualizado pela outra IA?
- [ ] Português correto na UI?

---

*Última atualização deste documento: 23/10/2026 · Versão do app: 0.9.8 (Vue 3 sem build + splash 2.2 com voo adaptativo para o alvo real, scroll inicial no topo, logo central no onboarding e perfis sem rolagem desnecessária + boas-vindas motivacionais após criar um perfil novo, com entrada em cascata e marca própria para o voo + topbar mobile com a marca no lugar do título, alvo correto do voo + carrinho de refeição com porções + confirmação por tipo de refeição + dashboard desenhada com números contando + exclusão de perfil com confirmação + gráficos clicáveis + dicas rotativas + sidebar autocompacta + busca universal + ação do momento + confete de conquistas + IA em destaque no menu mobile/tablet + schemaVersion/migração + backup/restauração JSON + quarentena de dados corrompidos + aviso de falha de storage + desfazer em toasts)*
