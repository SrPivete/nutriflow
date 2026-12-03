/* ============================================================
   NutriFlow — Página: Assistente IA (PRÉVIA DO CONCEITO)

   IMPORTANTE: esta tela é 100% visual/local — NÃO chama nenhuma
   IA ainda. O chat responde com mensagens de demonstração, a
   foto fica no navegador e o seletor de modelo é ilustrativo.
   Quando a IA for ligada de verdade, as chamadas ficarão em
   js/ai.js e o estado migrará para js/store.js.
   ============================================================ */
(function () {
  "use strict";
  window.Pages = window.Pages || {};
  const Pages = window.Pages;

  /* Conversa de demonstração que aparece ao abrir a página */
  function initialMockMessages() {
    return [
      {
        id: "demo-1",
        role: "ai",
        kind: "text",
        text: "Olá! Eu sou o Assistente do NutriFlow. Posso analisar fotos de pratos, extrair receitas e sugerir refeições com base no seu dia. Esta é uma prévia do conceito — experimente as categorias, o botão de foto e a troca de modelo.",
      },
      {
        id: "demo-2",
        role: "user",
        kind: "image",
        text: "Analise essa foto do meu almoço.",
        emoji: "🍛",
      },
      {
        id: "demo-3",
        role: "ai",
        kind: "text",
        text: "Olha o que eu identifiquei na foto.",
        meal: {
          emoji: "🍛",
          name: "Arroz, feijão, frango grelhado e salada",
          kcal: 520,
          protein: 38,
          carbs: 54,
          fat: 16,
        },
      },
    ];
  }

  /* Respostas de demonstração (rotação) — deixam claro que é prévia */
  const CANNED = [
    "Boa! Esta é uma prévia visual — quando a IA estiver conectada, eu respondo de verdade usando o modelo selecionado ao lado. Explore a interface à vontade.",
    "Anotado. Na versão final, vou usar seu contexto (metas, o que você comeu hoje) para responder isso. Por enquanto esta tela mostra como vai ser.",
    "Interessante. Quando você conectar sua chave OpenRouter nos Ajustes, eu analiso, sugiro e até registro refeições com um toque. Esta é só a prévia.",
  ];

  Pages.AssistantPage = {
    name: "AssistantPage",
    setup() {
      return { S: Store, MODELS: AI_MODELS, CATS: AI_SUGGESTIONS };
    },
    data() {
      return {
        cat: "Conversar",
        input: "",
        modelOpen: false,
        modelId: AI_MODELS[0].id,
        attachment: null,
        typing: false,
        messages: initialMockMessages(),
        replyIdx: 0,
      };
    },
    computed: {
      user() { return Store.user(); },
      selectedModel() {
        return AI_MODELS.find((m) => m.id === this.modelId) || AI_MODELS[0];
      },
      canSend() {
        return this.input.trim().length > 0 || !!this.attachment;
      },
    },
    watch: {
      "messages.length"() { this.scrollDown(); },
      typing() { this.scrollDown(); },
    },
    beforeUnmount() {
      if (this.attachment) URL.revokeObjectURL(this.attachment.url);
    },
    methods: {
      scrollDown() {
        const self = this;
        this.$nextTick(function () {
          const el = self.$refs.scrollBox;
          if (el) el.scrollTop = el.scrollHeight;
        });
      },
      catIcon(c) {
        const map = {
          "Analisar prato": "camera",
          "Foto de receita": "book-open",
          "Ideias de jantar": "utensils-crossed",
          "Revisar compras": "shopping-basket",
          "Como foi meu dia": "bar-chart-3",
        };
        return map[c.label] || "sparkles";
      },
      pickCat(c) {
        this.cat = c.label;
        if (!this.input.trim()) this.input = c.prompt;
      },
      usePrompt(s) {
        this.cat = s.label;
        this.input = s.prompt;
        Store.showToast("Sugestão pronta — é só enviar.");
      },
      pickModel(m) {
        this.modelId = m.id;
        this.modelOpen = false;
        Store.showToast("Modelo selecionado: " + m.name);
      },
      onFile(ev) {
        const f = ev.target.files && ev.target.files[0];
        ev.target.value = "";
        if (!f) return;
        if (!f.type || f.type.indexOf("image/") !== 0) {
          Store.showToast("Escolha um arquivo de imagem.");
          return;
        }
        if (this.attachment) URL.revokeObjectURL(this.attachment.url);
        this.attachment = { url: URL.createObjectURL(f), name: f.name };
        Store.showToast("Foto anexada (prévia local).");
      },
      removeAttachment() {
        if (this.attachment) URL.revokeObjectURL(this.attachment.url);
        this.attachment = null;
      },
      send() {
        if (!this.canSend) return;
        const att = this.attachment;
        this.messages.push({
          id: Store.uid(),
          role: "user",
          kind: att ? "image" : "text",
          text: this.input.trim() || "Analise esta foto.",
          src: att ? att.url : null,
        });
        this.input = "";
        this.attachment = null;
        this.typing = true;
        const self = this;
        setTimeout(function () {
          self.typing = false;
          let reply;
          if (att) {
            reply = "Recebi sua foto. Quando a IA estiver ativa, eu vou estimar calorias e macros dela automaticamente — e você registra com um toque.";
          } else {
            reply = CANNED[self.replyIdx % CANNED.length];
            self.replyIdx++;
          }
          self.messages.push({ id: Store.uid(), role: "ai", kind: "text", text: reply });
        }, 900 + Math.random() * 700);
      },
      resetChat() {
        this.messages = initialMockMessages();
        this.typing = false;
        this.input = "";
        this.removeAttachment();
        Store.showToast("Nova conversa.");
      },
      soon(label) {
        Store.showToast(label + " — em breve com a IA ativa.");
      },
    },
    template: `<div class="nf-ai">
  <header class="nf-page-head">
    <div>
      <div class="nf-eyebrow">Sua IA de nutrição</div>
      <h1 class="nf-page-title">Converse com a sua <em>nutrição.</em></h1>
      <p class="nf-page-sub">Analise fotos de pratos, extraia receitas e peça ideias com base no seu dia. Esta é uma prévia do conceito — nada é enviado ainda.</p>
    </div>
    <div class="nf-page-head-actions">
      <span class="nf-badge">Prévia do conceito</span>
      <button type="button" @click="resetChat" class="nf-btn nf-btn-ghost">
        <Icon name="refresh-ccw" :size="14"/> Nova conversa
      </button>
    </div>
  </header>

  <div class="nf-ai-caps nf-stagger">
    <div class="nf-ai-cap">
      <span><Icon name="camera" :size="16"/></span>
      <div><b>Analisa fotos de pratos</b><small>kcal e macros estimados na hora</small></div>
    </div>
    <div class="nf-ai-cap">
      <span><Icon name="book-open" :size="16"/></span>
      <div><b>Lê receitas de fotos</b><small>ingredientes viram lista de compras</small></div>
    </div>
    <div class="nf-ai-cap">
      <span><Icon name="lightbulb" :size="16"/></span>
      <div><b>Conversa com contexto</b><small>já sabe suas metas do dia</small></div>
    </div>
  </div>

  <div class="nf-ai-cats">
    <button v-for="c in CATS" :key="c.label" type="button" @click="pickCat(c)" class="nf-chip" :class="{ on: cat === c.label }">
      <Icon :name="catIcon(c)" :size="12"/> {{ c.label }}
    </button>
  </div>

  <div class="nf-ai-grid">
    <section class="nf-chat">
      <header class="nf-chat-head">
        <span class="nf-chat-live"><i></i> Conversa de demonstração</span>
        <span class="nf-label">local · sem envio</span>
      </header>

      <div ref="scrollBox" class="nf-chat-scroll">
        <div v-for="m in messages" :key="m.id" class="nf-chat-row" :class="{ user: m.role === 'user' }">
          <span v-if="m.role === 'ai'" class="nf-chat-avatar"><Icon name="sparkles" :size="14"/></span>

          <div class="nf-chat-stack">
            <div v-if="m.kind === 'image'" class="nf-chat-image">
              <img v-if="m.src" :src="m.src" alt="Foto anexada"/>
              <div v-else class="nf-chat-image-fallback" aria-hidden="true">{{ m.emoji }}</div>
              <p v-if="m.text">{{ m.text }}</p>
            </div>

            <div v-else-if="m.role === 'user'" class="nf-chat-user">{{ m.text }}</div>

            <template v-else>
              <div v-if="m.text" class="nf-chat-ai">{{ m.text }}</div>

              <div v-if="m.meal" class="nf-chat-meal">
                <div class="nf-chat-meal-top">
                  <span class="nf-chat-meal-emoji" aria-hidden="true">{{ m.meal.emoji }}</span>
                  <div class="min-w-0 flex-1">
                    <b>{{ m.meal.name }}</b>
                    <small>Estimativa da IA · confira antes de registrar</small>
                  </div>
                </div>
                <div class="nf-summary-macros">
                  <div class="nf-summary-box"><b>{{ m.meal.kcal }}</b><span>kcal</span></div>
                  <div class="nf-summary-box protein"><b>{{ m.meal.protein }}g</b><span>proteína</span></div>
                  <div class="nf-summary-box carbs"><b>{{ m.meal.carbs }}g</b><span>carbos</span></div>
                  <div class="nf-summary-box fat"><b>{{ m.meal.fat }}g</b><span>gordura</span></div>
                </div>
                <div class="nf-chat-meal-actions">
                  <button type="button" @click="soon('Registrar como refeição')" class="nf-btn nf-btn-primary nf-btn-sm">
                    <Icon name="check" :size="13"/> Registrar refeição
                  </button>
                  <button type="button" @click="soon('Recalcular estimativa')" class="nf-btn nf-btn-ghost nf-btn-sm">
                    <Icon name="refresh-ccw" :size="13"/> Recalcular
                  </button>
                </div>
              </div>
            </template>
          </div>
        </div>

        <div v-if="typing" class="nf-chat-row">
          <span class="nf-chat-avatar"><Icon name="sparkles" :size="14"/></span>
          <div class="nf-chat-ai nf-chat-typing" aria-label="Assistente digitando">
            <i></i><i></i><i></i>
          </div>
        </div>
      </div>

      <footer class="nf-composer-wrap">
        <div v-if="attachment" class="nf-attachment">
          <img :src="attachment.url" alt="Prévia da foto"/>
          <span>{{ attachment.name }}</span>
          <button type="button" @click="removeAttachment" aria-label="Remover foto"><Icon name="x" :size="14"/></button>
        </div>
        <div class="nf-composer">
          <label class="nf-composer-attach" title="Enviar foto (abre a câmera ou a galeria)">
            <Icon name="camera" :size="17"/>
            <input type="file" accept="image/*" class="hidden" @change="onFile"/>
          </label>
          <textarea v-model="input" @keydown.enter.exact.prevent="send" rows="1" placeholder="Escreva ou descreva sua foto… ex.: o que posso jantar hoje?" aria-label="Mensagem para o assistente"></textarea>
          <button type="button" @click="send" :disabled="!canSend" class="nf-composer-send" aria-label="Enviar mensagem">
            <Icon name="send" :size="16"/>
          </button>
        </div>
        <p class="nf-composer-note">Prévia visual — nada é enviado. A IA será conectada via OpenRouter com a sua chave.</p>
      </footer>
    </section>

    <aside class="nf-ai-side">
      <section class="nf-ai-panel">
        <div class="nf-ai-panel-head">
          <div class="nf-setting-title"><span><Icon name="bot" :size="14"/></span><h2>Modelo de IA</h2></div>
          <span class="nf-badge">$0 · grátis</span>
        </div>

        <div class="nf-model-wrap">
          <button type="button" @click="modelOpen = !modelOpen" class="nf-model-select" :aria-expanded="String(modelOpen)">
            <span class="nf-model-glyph"><Icon name="sparkles" :size="15"/></span>
            <span class="nf-model-info">
              <b>{{ selectedModel.name }}</b>
              <small>{{ selectedModel.provider }}<template v-if="selectedModel.vision"> · vê fotos</template></small>
            </span>
            <span class="nf-model-chevron" :class="{ open: modelOpen }"><Icon name="chevron-down" :size="15"/></span>
          </button>

          <template v-if="modelOpen">
            <div class="nf-model-backdrop" @click="modelOpen = false"></div>
            <div class="nf-model-menu">
              <div class="nf-model-list">
                <button v-for="m in MODELS" :key="m.id" type="button" @click="pickModel(m)" class="nf-model-option" :class="{ on: m.id === modelId }">
                  <span class="nf-model-option-info">
                    <b>{{ m.name }}</b>
                    <small>{{ m.provider }} · {{ m.note }}</small>
                  </span>
                  <span class="nf-model-tags">
                    <span v-if="m.recommended" class="nf-model-flag">Recomendado</span>
                    <Icon v-if="m.vision" name="camera" :size="12"/>
                    <Icon v-if="m.id === modelId" name="check" :size="14" class="nf-model-check"/>
                  </span>
                </button>
              </div>
              <p class="nf-model-note">Lista ilustrativa — com a chave conectada, a lista real de modelos grátis é carregada na hora.</p>
            </div>
          </template>
        </div>

        <button type="button" @click="soon('Conectar a chave OpenRouter')" class="nf-btn nf-btn-ghost nf-ai-connect">
          <Icon name="sparkles" :size="14"/> Conectar minha chave (em breve)
        </button>
      </section>

      <section class="nf-ai-panel">
        <div class="nf-ai-panel-head">
          <div class="nf-setting-title"><span><Icon name="lightbulb" :size="14"/></span><h2>Sugestões rápidas</h2></div>
        </div>
        <div class="nf-ai-suggests">
          <button v-for="s in CATS" :key="s.label" type="button" @click="usePrompt(s)" class="nf-ai-suggest">
            <span><Icon :name="catIcon(s)" :size="14"/></span>
            <b>{{ s.label }}</b>
            <Icon name="chevron-right" :size="13"/>
          </button>
        </div>
      </section>

      <section class="nf-ai-panel">
        <div class="nf-ai-panel-head">
          <div class="nf-setting-title"><span><Icon name="check-circle" :size="14"/></span><h2>Como vai funcionar</h2></div>
        </div>
        <ul class="nf-ai-privacy">
          <li><Icon name="user" :size="13"/><span>Sua chave OpenRouter fica <b>só no seu aparelho</b> (Ajustes) — nunca no código.</span></li>
          <li><Icon name="image" :size="13"/><span>Fotos são <b>comprimidas no navegador</b> antes de enviar, economizando sua cota grátis.</span></li>
          <li><Icon name="sparkles" :size="13"/><span>Modelos grátis: ~50 pedidos/dia cada — trocar de modelo <b>renova a cota</b>.</span></li>
          <li><Icon name="check-circle" :size="13"/><span>O resto do NutriFlow continua <b>100% local</b> (só a mensagem/foto sai para a IA).</span></li>
        </ul>
      </section>
    </aside>
  </div>
</div>
`,
  };
})();
