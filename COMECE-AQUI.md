# NutriFlow — pacote completo para review e continuidade

Pacote gerado em **23/10/2026** a partir da pasta `luana1`. O projeto está na
raiz deste pacote, pronto para abrir. Versão atual: **0.9.8**.

## O que tem aqui

```
NutriFlow-luana1-2026-10-23/
├── COMECE-AQUI.md              ← este guia
├── index.html                  ← abra este arquivo no Live Server
├── README.md
├── CONTEXTO-E-PROMPTS.md       ← documento-mestre e prompts
├── js/ ...
├── assets/ ...
├── ... ícones, manifest, service worker e prints de apoio
├── _handoff/
│   ├── SESSAO-ATUAL.md         ← o que foi feito na última sessão
│   ├── PROMPT-REVIEW.md        ← prompt pronto para /review
│   ├── VALIDACAO.md            ← testes e resultados
│   └── validacao/              ← prints finais usados na validação
└── MANIFEST.txt                ← lista de todos os arquivos do pacote
```

## Como abrir o app

1. Extraia o `.zip`.
2. Abra a pasta `NutriFlow-luana1-2026-10-23/` no VS Code.
3. Clique com o botão direito em **`index.html`** → **“Open with Live Server”**.
4. O app abre em `http://127.0.0.1:5500/index.html`.

Também funciona com um servidor simples, na raiz do pacote:

```powershell
python -m http.server 4173
```

Depois abra `http://localhost:4173/index.html`.

> **Não existe npm, build, Vite, Expo ou `src/` neste projeto.** O Vue 3 e o
> Tailwind já estão em `js/vendor/` e rodam direto do `index.html`. Não sugira
> instalar dependências nem migrar de stack.

## Leia nesta ordem

1. `README.md` — visão rápida e funcionalidades.
2. `CONTEXTO-E-PROMPTS.md` — arquitetura, dados, convenções, pegadinhas e prompts.
3. `_handoff/SESSAO-ATUAL.md` — o que mudou na sessão mais recente.
4. `_handoff/VALIDACAO.md` — testes e resultados.
5. `_handoff/PROMPT-REVIEW.md` — prompt pronto para colar na nova sessão e pedir `/review`.

## O que foi resolvido na última sessão (0.9.8)

- **Boas-vindas pós-cadastro**: ao criar um perfil novo, uma tela motivacional
  personalizada apresenta refeições, metas, planejamento, evolução, IA em prévia
  e backup. Tem avatar em órbita, auroras, entrada em cascata e dois caminhos:
  **Pular** e **Começar minha jornada**.
- A tela aparece **uma única vez por perfil** (`welcomeSeen`); perfis antigos e
  recargas depois de concluir seguem direto para o dashboard.
- A splash mede a marca `data-nf-brand-target="welcome"` e pousa nela quando a
  introdução de um perfil novo está pendente.
- No celular, a topbar passou a mostrar a **marca do NutriFlow** no lugar do
  título "Início"; o voo da splash pousa nela (`data-nf-brand-target="topbar"`)
  e não some mais sobre o texto. A barra inferior continua indicando a seção
  ativa, e tocar na marca volta ao Início. No tablet/desktop o título permanece.
- **Backup e restauração JSON** em Ajustes → Dados: baixar, validar, confirmar,
  restaurar com snapshot/rollback e recarregar.
- **Já tenho um backup** no onboarding quando ainda não há perfil.
- **SchemaVersion/migração não destrutiva**: dados antigos continuam válidos.
- **Quarentena de JSON corrompido** em `nutriflow.corrupt.<chave>`, com aviso.
- **Falha de storage visível**: banner com **Baixar backup** e **Tentar
  novamente** (`Store.retrySaveAll()`).
- **Desfazer** no toast para remoção de refeição, quantidade zerada, quick add,
  remoção de item de compras e limpeza de comprados.
- **Request persistent storage** quando o navegador suporta.
- Cache do service worker atualizado para **`nutriflow-v22`**.

## Sessão anterior (preservada)

A splash continua medindo o **alvo real no DOM** (sidebar, logo central do
onboarding, topbar no celular ou fallback), com escala/fonte adaptativas; o
dashboard abre no topo; a splash bloqueia gestos sem remover a barra de rolagem;
o onboarding ficou centralizado e os perfis não têm rolagem desnecessária em
`390×844`, `768×600` e `1280×800`. Esses pontos foram revalidados nesta sessão.

## Observações importantes

- **localStorage não vai dentro do zip.** Os perfis, refeições e metas ficam no
  navegador de cada máquina. Nada foi apagado nem migrado.
- **O backup é manual.** Baixe o JSON em Ajustes → Dados e guarde em local
  seguro. A restauração substitui os dados atuais; a UI pede confirmação.
- O cache do service worker é versionado no próprio `sw.js` (hoje `nutriflow-v26`).
  Se o navegador ainda mostrar uma versão antiga, recarregue uma ou duas vezes.
- Os arquivos `delete-*.png` e `reveal-delete-*.png` na raiz são **prints de
  apoio** de uma validação anterior, não fazem parte do app.
- Não há repositório Git neste diretório. O zip é o pacote de transporte.
- Login/auth, backend, hospedagem, sincronização automática e chamadas reais de
  IA estão **fora do escopo**.

## Para dar /review

Abra `_handoff/PROMPT-REVIEW.md`, copie o bloco principal e cole na nova sessão.
Ele já manda a IA ler os documentos, respeitar o no-build e revisar os pontos
alterados na versão 0.9.8.
