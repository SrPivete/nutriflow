# Handoff — sessão de 23/10/2026 (versão 0.9.8)

## Status

Concluído e validado. O projeto continua **Vue 3 + Tailwind sem build**, em
português, com persistência local e sem alterações de autenticação, backend,
hospedagem ou IA real.

## Objetivo da sessão

Implementar melhorias sem quebrar splash, voo da logo, scroll inicial, onboarding,
perfis, layout mobile ou dados existentes:

1. Backup e restauração em JSON.
2. Versão de schema + migração não destrutiva.
3. Erros de armazenamento visíveis para o usuário.
4. Desfazer ações destrutivas pelo toast.
5. Tela de boas-vindas motivacional depois de criar um perfil novo.
6. Marca da topbar no celular como alvo correto do voo da splash.

## Decisões e implementação

### 1. Schema e migração

- `js/store.js` agora define `SCHEMA_VERSION = 1`.
- `savedSchemaVersion` é lido de `nutriflow.schemaVersion` antes do estado.
- `migrateData()` normaliza tipos e estrutura, grava as chaves de volta e não
  altera dados válidos. Se a versão salva for maior que a do app, mostra aviso e
  não tenta rebaixar os dados.
- O estado é montado com `asArray()`/`asObject()` para não quebrar a interface
  quando uma chave isolada tem formato inesperado.
- `resetAll()` volta a gravar `schemaVersion` e limpa os avisos de storage.
- `welcomeSeen` é um campo **opcional** do perfil. Perfis antigos não têm a
  chave e continuam entrando direto no app.

### 2. Backup e restauração

- Formato:
  - `app: "NutriFlow"`;
  - `kind: "nutriflow-backup"`;
  - `schemaVersion`;
  - `exportedAt`;
  - `data` com todas as chaves `nutriflow.*`;
  - `corrupt` e, quando necessário, `raw` para valores que não são JSON válido.
- Funções em `js/store.js`:
  - `buildBackup()`, `exportBackup()`;
  - `parseBackupFile()`, `backupSummary()`;
  - `restoreBackup()`, `importBackup(file)`.
- A restauração valida o arquivo, mostra um resumo com `window.confirm`, faz
  snapshot do storage atual, grava as chaves e remove sobras. Se algo falhar,
  tenta voltar o snapshot e relança o erro. Depois recarrega a página.
- UI:
  - **Ajustes → Dados**: `Baixar backup` e `Restaurar backup`.
  - **Onboarding**: botão **Já tenho um backup** quando ainda não há perfil
    (`creating === true`), para restaurar em outro navegador antes de criar tudo.
- O backup não inclui `localStorage` no zip; o arquivo JSON é a portabilidade.

### 3. Dados corrompidos e falha de storage

- `load()` preserva o valor bruto de um JSON inválido em
  `nutriflow.corrupt.<chave>` e ativa `state.storageWarning`.
- `save()` retorna `true/false`; quando o navegador recusa a gravação, ativa
  `state.storageError`.
- `js/app.js` mostra um banner global fixo:
  - erro: **Baixar backup** + **Tentar novamente** (`retrySaveAll()`);
  - aviso: **Baixar backup** + **Fechar**.
- `requestPersistentStorage()` chama `navigator.storage.persist()` na
  inicialização, quando disponível, sem bloquear o app.

### 4. Desfazer

- `showToast(msg, { label, run })` cria toast com ação; o botão chama
  `Store.runToastAction()`.
- Toasts com ação duram **5,2s**; os demais continuam em **2,6s**.
- Ações cobertas:
  - remover refeição;
  - diminuir a quantidade até zero;
  - quick add (TopBar/atalhos);
  - remover item da lista de compras;
  - limpar itens comprados.
- A posição original da refeição/item é restaurada quando possível.
- O toast tem `role="status"` e `aria-live="polite"`.

### 5. Boas-vindas pós-cadastro

- `Store.addUser()` grava o perfil novo com `welcomeSeen: false`; o `App` mostra
  `WelcomePage` (em `js/pages-b.js`) quando `welcomeSeen === false`.
- Perfis antigos **não** têm a chave, então a condição nunca usa `!welcomeSeen`
  (isso faria a tela aparecer para todo mundo).
- `Store.finishWelcome()` marca `welcomeSeen: true`, salva `users` e leva ao
  dashboard. **Começar minha jornada** e **Pular** usam a mesma ação, portanto a
  tela aparece uma única vez por perfil (até ser dispensada).
- Conteúdo personalizado com nome, avatar, meta de kcal e meta de água; seis
  cards explicam refeições/macros, metas, planejamento/compras, evolução, IA em
  prévia e backup.
- Visual: auroras, grade pontilhada, avatar em órbitas, alimentos flutuantes,
  cards em cascata, CTA com brilho e layout responsivo. Tudo usa
  `prefers-reduced-motion`.
- As classes `nf-welcome-*` ficam no bloco de design do `index.html`. Enquanto
  `bootSplash` está ativo, as animações ficam pausadas e começam quando a splash
  sai (recarga com a introdução pendente).
- A splash agora mede `data-nf-brand-target="welcome"` para o clone da logo
  pousar na marca da tela de boas-vindas quando ela está no lugar do app.
- O cabeçalho usa `nf-welcome-fade` (só opacidade) para o alvo do voo não mudar
  de posição enquanto as animações estão pausadas.

### 6. Topbar no celular

- Abaixo de `md`, a topbar agora mostra a marca do NutriFlow
  (`data-nf-brand-target="topbar"`) no lugar do título da página. A barra
  inferior já indica a seção ativa; a marca é um botão que volta ao Início.
- Em `md+` a sidebar aparece e o título da página continua na topbar, como
  antes.
- O voo da splash passou a medir essa marca no celular. Antes ele usava a área
  genérica da topbar e o clone pousava em cima do texto "Início", parecendo
  desaparecer.
- A marca tem 40×40 no celular e foi validada em 320, 360 e 390 px de largura,
  sem overflow horizontal.

## Arquivos alterados

- `js/store.js`
  - schema/migração, quarentena, backup/restauração, falhas de storage,
    `requestPersistentStorage`, undo e toasts com ação;
  - `welcomeSeen` em `addUser()`;
  - `finishWelcome()`.
- `js/app.js`
  - `ToastHost` com ação e `aria-live`;
  - banner global de storage;
  - chamada de `Store.requestPersistentStorage()`;
  - registro de `WelcomePage`, computed `showWelcome`, watcher de entrada no app;
  - alvo de voo `data-nf-brand-target="welcome"`;
  - marca `data-nf-brand-target="topbar"` no lugar do título no celular e
    alvo de voo explícito nessa marca.
- `js/pages-b.js`
  - botões de backup/restauração em Ajustes → Dados;
  - link **Já tenho um backup** no onboarding;
  - mensagem de confirmação de "Apagar tudo" recomenda backup;
  - `Pages.WelcomePage` e a tela de boas-vindas.
- `index.html`
  - animações e classes `nf-welcome-*`.
- `sw.js`
  - cache **`nutriflow-v22`**.
- `README.md`
  - funcionalidades, boas-vindas, topbar mobile, estrutura, backup/restauração e
    cache v22.
- `CONTEXTO-E-PROMPTS.md`
  - modelo de dados, migração, backup, falhas de storage, undo, splash,
    boas-vindas, cache/versão.

## Validação realizada

- `node --check` em todos os JS e no `sw.js`.
- Playwright (Chromium headless, rede local):
  - instalação nova cria `schemaVersion = 1`;
  - dados existentes sem versão migram preservando perfil e refeições;
  - JSON corrompido é preservado em `nutriflow.corrupt.users` e gera banner;
  - backup exportado contém o formato e os dados esperados;
  - arquivo exportado restaura no onboarding e em Ajustes;
  - undo de refeição, quick add e limpeza de compras funciona pelo botão;
  - falha simulada de `localStorage.setItem` mostra o banner e
    `retrySaveAll()` limpa o erro;
  - perfis continuam sem rolagem em `390×844`, `768×600` e `1280×800`;
  - criação de perfil novo → boas-vindas com nome, avatar, metas e 6 cards;
  - **Pular** e **Começar minha jornada** marcam `welcomeSeen` e abrem o app;
  - recarregar antes de concluir mantém as boas-vindas; recarregar depois não;
  - perfil antigo (sem `welcomeSeen`) não vê a tela;
  - splash, voo da logo, scroll inicial e troca de telas preservados;
  - no celular, topbar com logo (não o título) e voo pousando nela em 320,
    360 e 390 px, sem overflow; clique na logo volta ao Início;
  - no desktop, título da página preservado e logo mobile oculta;
  - mobile sem overflow horizontal e CTA acessível por rolagem;
  - `prefers-reduced-motion` mostra a tela sem animações ambientes;
  - recarga offline funciona com o cache `nutriflow-v22`.
- Prints novos em `_handoff/validacao/welcome-*.png` e
  `mobile-topbar-logo.png`.

## Limitações e pontos de atenção

- **Sem Git:** as alterações estão no diretório de trabalho; o zip é o
  transporte. O zip anterior não deve ser distribuído como versão atual.
- **Backup substitui os dados atuais.** A UI avisa e pede confirmação; baixe um
  backup antes se quiser preservar o estado anterior.
- **Armazenamento local:** o backup não é automático. O usuário precisa baixar
  o arquivo e guardá-lo.
- **Sem backend:** sincronização automática entre celular e PC continua fora do
  escopo; o backup JSON é a ponte manual.
- **Service worker:** após publicar, recarregue uma ou duas vezes para o cache
  `nutriflow-v22` assumir.
- **Dados reais:** não limpe o storage do site; as chaves continuam com o
  prefixo `nutriflow.` e não foram renomeadas.

## Próximos passos sugeridos

1. Rodar `/review` com foco em migração, restauração, undo e boas-vindas.
2. Testar manualmente no Live Server em desktop e celular, incluindo criar um
   perfil novo e dispensar a introdução.
3. Se for editar, seguir o `CONTEXTO-E-PROMPTS.md`: estado em `js/store.js`,
   ícones via `<Icon>`, caminhos relativos, sem npm/build.
4. Antes de publicar, confirmar o cache do service worker e o hash do novo zip.
