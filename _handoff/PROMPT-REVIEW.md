# Prompt pronto para `/review`

Copie o bloco abaixo e cole na nova sessão, junto com o conteúdo deste pacote
(ou com o zip extraído).

```text
Você é um desenvolvedor front-end sênior trabalhando no NutriFlow, um app de
nutrição em Vue 3 (build global, carregado de js/vendor/vue.global.prod.js) +
Tailwind CSS (Play CDN local em js/vendor/tailwindcss.js — o ÚNICO Tailwind,
não adicione outro CSS compilado), sem backend, sem build e sem npm.
Persistência em localStorage com prefixo "nutriflow." (Store.load/Store.save em
js/store.js), ícones SVG do lucide em js/icons.js (componente global
<Icon name="..." :size="16"/>), interface em português do Brasil, estilo shadcn
(rounded-2xl, emerald, emojis para comidas), tema claro/escuro.

Leia, nesta ordem (a partir da raiz do pacote):
1. README.md
2. CONTEXTO-E-PROMPTS.md
3. _handoff/SESSAO-ATUAL.md
4. _handoff/VALIDACAO.md

Depois faça um /review do projeto, com foco especial nas mudanças da última
sessão (versão 0.9.8):

- boas-vindas pós-cadastro em js/pages-b.js: disparo por welcomeSeen === false,
  persistência em finishWelcome(), Pular/CTA, copy, responsividade e acessibilidade;
- animações nf-welcome-* no index.html, pausa durante bootSplash e
  prefers-reduced-motion;
- splash: alvos data-nf-brand-target="welcome" e "topbar", e voo da logo sem deslocamento;
- topbar mobile: marca em vez do título, botão de voltar ao Início e alvo do voo;
- topbar desktop: título e sidebar preservados;
- schemaVersion e migração não destrutiva em js/store.js;
- backup/restauração JSON: formato, validação, snapshot/rollback e recarga;
- quarentena de JSON corrompido em nutriflow.corrupt.<chave>;
- aviso global de falha de storage e retrySaveAll;
- desfazer em toasts (refeição, quick add, compras) e duração de 5,2s;
- restauração no onboarding e em Ajustes → Dados;
- acessibilidade do toast/banner (aria-live, role=alert);
- regressões de splash, voo da logo, scroll inicial, onboarding, perfis e layout
  mobile.

O que eu espero do review:
- riscos de perda de dados ou migração incorreta;
- falhas de validação/rollback no backup;
- inconsistências com o CONTEXTO-E-PROMPTS.md;
- bugs de layout em desktop e celular;
- acessibilidade e teclado;
- qualidade do código e clareza dos comentários;
- lista priorizada do que corrigir antes de continuar.

Não altere arquivos ainda. Primeiro apresente os achados e um plano curto.
Depois eu autorizo as correções.

Regras invioláveis:
- NÃO sugira npm, build, Vite, Expo, src/ ou instalação de dependências para o
  app. Ele roda direto do index.html.
- Estado e ações sempre em js/store.js; telas nunca tocam localStorage direto.
- Telas são componentes Vue (Options API, template em string) em js/pages-a.js
  e js/pages-b.js.
- Dark mode via classe .dark no <html>.
- Caminhos sempre relativos.
- Ícones apenas pelo componente <Icon name="..." :size="16"/>.
- Datas com Store.dateKey(); kcal/macros por 1 porção, qty multiplica.
- Preserve as chaves do localStorage e os dados dos perfis.
- O backup JSON substitui os dados atuais; não remova o snapshot/rollback.
- Não mostre boas-vindas para perfis antigos: a condição é welcomeSeen === false,
  nunca !welcomeSeen.

Contexto curto da última sessão: o app ganhou uma tela de boas-vindas
motivacional depois do cadastro (marca própria para o voo da splash, animações
em cascata e welcomeSeen por perfil), além de schemaVersion/migração, backup e
restauração JSON, quarentena de dados corrompidos, banner de falha de storage,
retrySaveAll e desfazer em toasts. A restauração está em Ajustes → Dados e no
onboarding ("Já tenho um backup"). No celular, a topbar agora mostra a marca
do NutriFlow no lugar do título "Início" e o voo da splash pousa nela; no
tablet/desktop o título continua. O cache do service worker está em
nutriflow-v22. Splash, scroll e perfis foram revalidados.

Responda em português do Brasil.
```

## Prompt de continuidade (depois do review)

```text
Agora implemente as correções que você priorizou no review, uma por vez.
Mantenha o projeto no-build, atualize o CONTEXTO-E-PROMPTS.md quando mudar
comportamento e, ao final, rode as verificações possíveis e me diga exatamente
o que mudou, o que foi testado e o que ficou pendente.
```
