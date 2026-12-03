# Validação — 23/10/2026 (versão 0.9.8)

## Checagens estáticas

```powershell
node --check js/store.js
node --check js/app.js
node --check js/pages-a.js
node --check js/pages-b.js
node --check js/pages-c.js
node --check sw.js
```

Resultado: sem erros de sintaxe.

## Playwright — cenários testados

Viewports: `1280×800`, `1024×768`, `768×600` e `390×844` (mobile com toque).

| Cenário | Resultado |
|---|---|
| Instalação nova | `nutriflow.schemaVersion = "1"` |
| Dados antigos sem versão | perfil e refeição preservados; schema criado |
| JSON corrompido em `users` | valor bruto em `nutriflow.corrupt.users`; banner de aviso |
| Exportar backup | JSON com `app`, `kind`, `schemaVersion`, `data`, `corrupt` |
| Restaurar o próprio arquivo exportado | perfis, refeições, compras e usuário ativo restaurados |
| Restaurar pelo onboarding | arquivo importado antes de criar perfil |
| Undo de remoção de refeição | botão **Desfazer** restaura o registro |
| Undo de quick add | registro removido de volta |
| Undo de limpar comprados | itens restaurados |
| Falha simulada de `localStorage.setItem` | banner de erro com backup/tentar novamente |
| `Store.retrySaveAll()` | erro limpo após a gravação funcionar |
| Criação de perfil novo | boas-vindas com nome, avatar, metas e 6 cards |
| Boas-vindas → dashboard | **Começar minha jornada** marca `welcomeSeen = true` |
| Pular boas-vindas | também marca `welcomeSeen` e entra no app |
| Recarregar antes de concluir | boas-vindas continuam pendentes |
| Recarregar depois de concluir | boas-vindas não voltam |
| Perfil antigo sem `welcomeSeen` | entra direto no app, sem a tela |
| Splash com boas-vindas pendente | voo da logo mede `data-nf-brand-target="welcome"` |
| Boas-vindas no celular | sem overflow horizontal; CTA acessível por rolagem |
| Topbar mobile | logo no lugar de "Início" em 320, 360 e 390 px; sem overflow |
| Voo da splash no celular | clone pousa na marca `data-nf-brand-target="topbar"` |
| Clique na marca mobile | volta para o dashboard |
| Topbar desktop | título da página preservado; logo mobile oculta |
| `prefers-reduced-motion` | tela visível na hora; animações ambientes desligadas |
| Perfis em `390×844` | `scrollHeight = 844`, sem rolagem |
| Perfis em `768×600` | `scrollHeight = 600`, sem rolagem |
| Perfis em `1280×800` | `scrollHeight = 800`, sem rolagem |
| Recarga offline | app abre com `Store` carregado e cache `nutriflow-v22` |
| Service worker | cache ativo `nutriflow-v22` (18 assets) |

## Regressões verificadas

- Splash e voo da logo continuam funcionando.
- Dashboard continua abrindo no topo.
- Troca de tela continua resetando o scroll.
- Onboarding/perfis continuam sem rolagem desnecessária nos tamanhos testados.
- Backup, restauração, undo e avisos de storage continuam funcionando.
- Nenhum `pageerror` do Playwright nos cenários novos.

## Prints

Os prints de evidência estão em `_handoff/validacao/`:

- `welcome-desktop-light.png` — boas-vindas em `1280×800`, tema claro.
- `welcome-desktop-dark.png` — boas-vindas em `1280×800`, tema escuro.
- `welcome-mobile-light.png` — boas-vindas completas em `390×844`, tema claro.
- `welcome-mobile-dark.png` — boas-vindas completas em `390×844`, tema escuro.
- `mobile-topbar-logo.png` — topbar mobile com a marca e os atalhos.
- `block1-onboarding-mobile.png` — onboarding em `390×844` com **Já tenho um backup**.
- `block1-settings-data-mobile.png` — Ajustes → Dados com backup/restauração.
- `final-dashboard.png` — Início em `1280×800`, após a splash, no topo.
- `final-profiles.png` — gerenciamento de perfis sem rolagem.
- `final-signup-mobile.png` — onboarding em `390×844`, logo central.
- `flight-user.png` — clone da logo pousando na sidebar.
- `flight-onboarding.png` — clone pousando na logo central do onboarding.
- `splash.png` — splash de retorno (com perfil).
- `onboarding-splash.png` — splash de primeiro acesso (tour/CTA).

## Como reproduzir manualmente

```powershell
# na raiz do pacote (onde está o index.html)
python -m http.server 4173
```

Abra `http://localhost:4173/index.html` e teste:

1. Sem perfis, crie um perfil novo: a tela de boas-vindas deve aparecer.
2. Role até o fim e clique **Começar minha jornada**; recarregue e confirme que
   ela não volta.
3. Crie outro perfil ou limpe os dados para ver o **Pular** e a animação de
   entrada novamente.
4. **Ajustes → Dados → Baixar backup**: deve baixar um JSON.
5. Altere algo, depois **Restaurar backup**: confirme o resumo e verifique os
   dados restaurados.
6. Remova uma refeição e clique **Desfazer** no toast.
7. Em DevTools → Application → Cache Storage, deve aparecer `nutriflow-v22`.

> Os scripts Playwright usados na sessão não foram incluídos porque dependem de
> `node_modules` e de caminhos locais de teste. Os resultados e prints acima
> documentam a validação.
