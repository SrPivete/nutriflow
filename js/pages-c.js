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
        text: "Oi! 👋 Eu sou o Assistente do NutriFlow. Posso analisar fotos de pratos, extrair receitas e sugerir refeições com base no seu dia. Esta é uma prévia do conceito — experimente as categorias, o botão de foto e a troca de modelo! ✨",
      },
      {
        id: "demo-2",
        role: "user",
        kind: "image",
        text: "Analise essa foto do meu almoço 📷",
        emoji: "🍛",
      },
      {
        id: "demo-3",
        role: "ai",
        kind: "text",
        text: "Olha o que eu identifiquei na foto 👇",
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
    "Boa! 😄 Esta é uma prévia visual — quando a IA estiver conectada, eu respondo de verdade usando o modelo selecionado ao lado. Explore a interface à vontade!",
    "Anotado! ✨ Na versão final, vou usar seu contexto (metas, o que você comeu hoje) para responder isso. Por enquanto esta tela mostra como vai ser.",
    "Interessante! 🌿 Quando você conectar sua chave OpenRouter nos Ajustes, eu analiso, sugiro e até registro refeições com um toque. Esta é só a prévia. 😉",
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
    mounted() {
      this.scrollDown();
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
      pickCat(c) {
        this.cat = c.label;
        if (!this.input.trim()) this.input = c.prompt;
      },
      usePrompt(s) {
        this.cat = s.label;
        this.input = s.prompt;
        Store.showToast("💡 Sugestão pronta — é só enviar!");
      },
      pickModel(m) {
        this.modelId = m.id;
        this.modelOpen = false;
        Store.showToast("🤖 Modelo selecionado: " + m.name);
      },
      onFile(ev) {
        const f = ev.target.files && ev.target.files[0];
        ev.target.value = "";
        if (!f) return;
        if (!f.type || f.type.indexOf("image/") !== 0) {
          Store.showToast("📷 Escolha um arquivo de imagem 🙂");
          return;
        }
        if (this.attachment) URL.revokeObjectURL(this.attachment.url);
        this.attachment = { url: URL.createObjectURL(f), name: f.name };
        Store.showToast("📷 Foto anexada (prévia local)");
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
          text: this.input.trim() || "Analise esta foto 📷",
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
            reply = "Recebi sua foto! 📷 Quando a IA estiver ativa, eu vou estimar calorias e macros dela automaticamente — e você registra com um toque. ✨";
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
        Store.showToast("✨ Nova conversa");
      },
      soon(label) {
        Store.showToast("🚧 " + label + " — em breve com a IA ativa!");
      },
    },
    template: `
<div class="space-y-6">
  <!-- Cabeçalho -->
  <div class="flex flex-wrap items-start justify-between gap-3">
    <div>
      <h2 class="flex flex-wrap items-center gap-2.5 text-2xl font-bold md:text-3xl">
        <span class="grid size-10 place-content-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 text-white shadow-lg shadow-emerald-500/30"><Icon name="sparkles" :size="20"/></span>
        Assistente <span class="text-gradient">NutriFlow</span>
        <span class="rounded-full border border-emerald-200/70 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-900/30 dark:text-emerald-300">Prévia do conceito</span>
      </h2>
      <p class="mt-2 text-sm text-gray-500 dark:text-gray-400">Sua IA de nutrição: analisa fotos, extrai receitas e responde com base no seu dia.</p>
    </div>
    <button @click="resetChat" class="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-sm font-medium text-gray-700 transition-all hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800">
      <Icon name="refresh-ccw" :size="14"/> Nova conversa
    </button>
  </div>

  <!-- Capacidades -->
  <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
    <div class="animate-fade-up d1 flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900">
      <span class="grid size-10 shrink-0 place-content-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400"><Icon name="camera" :size="18"/></span>
      <div class="min-w-0">
        <p class="text-sm font-semibold text-gray-900 dark:text-gray-100">Analisa fotos de pratos</p>
        <p class="text-xs text-gray-500 dark:text-gray-400">kcal e macros estimados na hora</p>
      </div>
    </div>
    <div class="animate-fade-up d2 flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900">
      <span class="grid size-10 shrink-0 place-content-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-900/30 dark:text-sky-400"><Icon name="image" :size="18"/></span>
      <div class="min-w-0">
        <p class="text-sm font-semibold text-gray-900 dark:text-gray-100">Lê receitas de fotos</p>
        <p class="text-xs text-gray-500 dark:text-gray-400">ingredientes viram lista de compras</p>
      </div>
    </div>
    <div class="animate-fade-up d3 flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900">
      <span class="grid size-10 shrink-0 place-content-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400"><Icon name="lightbulb" :size="18"/></span>
      <div class="min-w-0">
        <p class="text-sm font-semibold text-gray-900 dark:text-gray-100">Conversa com contexto</p>
        <p class="text-xs text-gray-500 dark:text-gray-400">já sabe suas metas do dia</p>
      </div>
    </div>
  </div>

  <!-- Categorias -->
  <div class="animate-fade-up d3 flex flex-wrap gap-2">
    <button v-for="c in CATS" :key="c.label" @click="pickCat(c)" class="cursor-pointer rounded-full border px-4 py-1.5 text-sm font-medium transition-all" :class="cat === c.label ? 'border-emerald-500 bg-emerald-500 text-white shadow-lg shadow-emerald-500/30' : 'border-gray-200 bg-white text-gray-600 hover:-translate-y-0.5 hover:border-emerald-400 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300 dark:hover:border-emerald-600'">
      {{ c.emoji }} {{ c.label }}
    </button>
  </div>

  <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
    <!-- ═════════ Conversa (demo) ═════════ -->
    <div class="animate-fade-up d4 flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 lg:col-span-2">
      <div class="flex items-center gap-2 border-b border-gray-100 px-4 py-3 dark:border-gray-800 sm:px-5">
        <span class="relative flex size-2.5">
          <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60"></span>
          <span class="relative inline-flex size-2.5 rounded-full bg-emerald-500"></span>
        </span>
        <span class="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Conversa de demonstração</span>
      </div>

      <div ref="scrollBox" class="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5" style="min-height: 24rem; max-height: 30rem">
        <div v-for="m in messages" :key="m.id" class="flex gap-2.5" :class="m.role === 'user' ? 'justify-end' : 'justify-start'">
          <span v-if="m.role === 'ai'" class="mt-0.5 grid size-8 shrink-0 place-content-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 text-white shadow-md shadow-emerald-500/30">
            <Icon name="sparkles" :size="14"/>
          </span>

          <div class="max-w-[85%] space-y-2 sm:max-w-[75%]">
            <!-- Foto (real anexada ou exemplo com emoji) -->
            <div v-if="m.kind === 'image'" class="animate-pop-in overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
              <img v-if="m.src" :src="m.src" class="h-40 w-56 object-cover" alt="Foto anexada"/>
              <div v-else class="grid h-32 w-52 place-content-center bg-gradient-to-br from-amber-100 via-orange-50 to-rose-100 text-5xl dark:from-amber-900/30 dark:via-orange-900/20 dark:to-rose-900/30">{{ m.emoji }}</div>
              <p v-if="m.text" class="px-3 py-2 text-xs text-gray-600 dark:text-gray-300">{{ m.text }}</p>
            </div>

            <!-- Texto do usuário -->
            <div v-else-if="m.role === 'user'" class="rounded-2xl rounded-br-md bg-gradient-to-br from-emerald-500 to-emerald-600 px-4 py-2.5 text-sm text-white shadow-md shadow-emerald-500/20">{{ m.text }}</div>

            <!-- Texto da IA -->
            <template v-else>
              <div v-if="m.text" class="rounded-2xl rounded-bl-md border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 shadow-sm dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200">{{ m.text }}</div>

              <!-- Card de refeição estimada -->
              <div v-if="m.meal" class="animate-pop-in rounded-2xl border border-emerald-200/70 bg-emerald-50/60 p-4 dark:border-emerald-900/50 dark:bg-emerald-900/15">
                <div class="flex items-start gap-3">
                  <span class="grid size-11 shrink-0 place-content-center rounded-xl bg-white text-2xl shadow-sm dark:bg-gray-900">{{ m.meal.emoji }}</span>
                  <div class="min-w-0 flex-1">
                    <p class="text-sm font-semibold text-gray-900 dark:text-gray-100">{{ m.meal.name }}</p>
                    <p class="text-xs text-gray-500 dark:text-gray-400">Estimativa da IA · confira antes de registrar</p>
                  </div>
                </div>
                <div class="mt-3 grid grid-cols-4 gap-2 text-center">
                  <div class="rounded-xl bg-white p-2 shadow-sm dark:bg-gray-900">
                    <span class="block text-sm font-bold text-emerald-600 dark:text-emerald-400">{{ m.meal.kcal }}</span>
                    <span class="text-[10px] text-gray-400">kcal</span>
                  </div>
                  <div class="rounded-xl bg-white p-2 shadow-sm dark:bg-gray-900">
                    <span class="block text-sm font-bold text-sky-600 dark:text-sky-400">{{ m.meal.protein }}g</span>
                    <span class="text-[10px] text-gray-400">proteína</span>
                  </div>
                  <div class="rounded-xl bg-white p-2 shadow-sm dark:bg-gray-900">
                    <span class="block text-sm font-bold text-amber-600 dark:text-amber-400">{{ m.meal.carbs }}g</span>
                    <span class="text-[10px] text-gray-400">carbos</span>
                  </div>
                  <div class="rounded-xl bg-white p-2 shadow-sm dark:bg-gray-900">
                    <span class="block text-sm font-bold text-rose-600 dark:text-rose-400">{{ m.meal.fat }}g</span>
                    <span class="text-[10px] text-gray-400">gordura</span>
                  </div>
                </div>
                <div class="mt-3 flex flex-wrap gap-2">
                  <button @click="soon('Registrar como refeição')" class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-500 px-3 text-xs font-medium text-white shadow-sm transition-all hover:bg-emerald-600">
                    <Icon name="check" :size="13"/> Registrar como refeição
                  </button>
                  <button @click="soon('Recalcular estimativa')" class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 text-xs font-medium text-gray-700 transition-all hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800">
                    <Icon name="refresh-ccw" :size="13"/> Recalcular
                  </button>
                </div>
              </div>
            </template>
          </div>
        </div>

        <!-- Digitando… -->
        <div v-if="typing" class="flex gap-2.5">
          <span class="mt-0.5 grid size-8 shrink-0 place-content-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 text-white shadow-md shadow-emerald-500/30">
            <Icon name="sparkles" :size="14"/>
          </span>
          <div class="rounded-2xl rounded-bl-md border border-gray-200 bg-white px-4 py-3.5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <div class="flex gap-1">
              <span class="nf-dot size-1.5 rounded-full bg-emerald-500"></span>
              <span class="nf-dot size-1.5 rounded-full bg-emerald-500"></span>
              <span class="nf-dot size-1.5 rounded-full bg-emerald-500"></span>
            </div>
          </div>
        </div>
      </div>

      <!-- Composer -->
      <div class="border-t border-gray-100 p-3 dark:border-gray-800 sm:p-4">
        <div v-if="attachment" class="mb-2 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/60 p-2 dark:border-emerald-900/50 dark:bg-emerald-900/15">
          <img :src="attachment.url" class="size-10 rounded-lg object-cover" alt="Prévia"/>
          <span class="min-w-0 flex-1 truncate text-xs font-medium text-emerald-700 dark:text-emerald-300">{{ attachment.name }}</span>
          <button @click="removeAttachment" class="cursor-pointer rounded-lg p-1 text-gray-400 transition-colors hover:text-red-500" aria-label="Remover foto">
            <Icon name="x" :size="14"/>
          </button>
        </div>
        <div class="flex items-end gap-2 rounded-2xl border border-gray-200 bg-white p-2 transition-all focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-500/15 dark:border-gray-800 dark:bg-gray-950">
          <label class="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-gray-200 text-gray-500 transition-all hover:border-emerald-400 hover:text-emerald-600 dark:border-gray-800 dark:text-gray-400 dark:hover:border-emerald-600" title="Enviar foto (abre a câmera ou a galeria)">
            <Icon name="camera" :size="16"/>
            <input type="file" accept="image/*" class="hidden" @change="onFile"/>
          </label>
          <textarea v-model="input" @keydown.enter.exact.prevent="send" rows="1" placeholder="Escreva ou descreva sua foto… ex.: o que posso jantar hoje?" class="max-h-24 min-h-9 flex-1 resize-none bg-transparent py-2 text-sm text-gray-900 outline-none placeholder:text-gray-400 dark:text-gray-100 dark:placeholder:text-gray-500"></textarea>
          <button @click="send" :disabled="!canSend" class="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-emerald-500 text-white shadow-sm transition-all hover:bg-emerald-600 disabled:pointer-events-none disabled:opacity-40" aria-label="Enviar">
            <Icon name="send" :size="15"/>
          </button>
        </div>
        <p class="mt-2 text-center text-[11px] text-gray-400">Prévia visual — nada é enviado ainda. A IA será conectada via OpenRouter com a sua chave 🔑</p>
      </div>
    </div>

    <!-- ═════════ Lateral: modelo + sugestões + privacidade ═════════ -->
    <aside class="space-y-6">
      <div class="animate-fade-up d5 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div class="mb-3 flex items-center justify-between">
          <h3 class="flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-gray-100"><Icon name="bot" :size="16"/> Modelo de IA</h3>
          <span class="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">$0 · grátis</span>
        </div>

        <div class="relative">
          <button @click="modelOpen = !modelOpen" class="flex w-full cursor-pointer items-center gap-2.5 rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-left transition-all hover:border-emerald-400 dark:border-gray-800 dark:bg-gray-950 dark:hover:border-emerald-600">
            <span class="grid size-9 shrink-0 place-content-center rounded-lg bg-gradient-to-br from-emerald-400/15 to-teal-500/15 text-base">✨</span>
            <span class="min-w-0 flex-1">
              <span class="block truncate text-sm font-medium text-gray-900 dark:text-gray-100">{{ selectedModel.name }} <template v-if="selectedModel.recommended">⭐</template></span>
              <span class="block truncate text-[11px] text-gray-400">{{ selectedModel.provider }}<template v-if="selectedModel.vision"> · 📷 vê fotos</template></span>
            </span>
            <span class="shrink-0 text-gray-400 transition-transform duration-200" :class="modelOpen ? 'rotate-180' : ''"><Icon name="chevron-down" :size="16"/></span>
          </button>

          <template v-if="modelOpen">
            <div class="fixed inset-0 z-10" @click="modelOpen = false"></div>
            <div class="absolute left-0 right-0 z-20 mt-2 animate-pop-in overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl dark:border-gray-800 dark:bg-gray-900">
              <div class="max-h-72 overflow-y-auto p-1.5">
                <button v-for="m in MODELS" :key="m.id" @click="pickModel(m)" class="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition-colors" :class="m.id === modelId ? 'bg-emerald-50 dark:bg-emerald-900/25' : 'hover:bg-gray-50 dark:hover:bg-gray-800/60'">
                  <span class="min-w-0 flex-1">
                    <span class="flex items-center gap-1.5 text-sm font-medium text-gray-900 dark:text-gray-100">
                      {{ m.name }}
                      <span v-if="m.recommended" title="Recomendado" class="text-xs">⭐</span>
                      <span v-if="m.vision" title="Aceita fotos" class="text-xs">📷</span>
                    </span>
                    <span class="block truncate text-[11px] text-gray-400">{{ m.provider }} · {{ m.note }}</span>
                  </span>
                  <span v-if="m.id === modelId" class="shrink-0 text-emerald-500"><Icon name="check" :size="14"/></span>
                </button>
              </div>
              <p class="border-t border-gray-100 px-3 py-2 text-[10px] text-gray-400 dark:border-gray-800">📋 Lista ilustrativa — com a chave conectada, a lista real de modelos grátis é carregada na hora</p>
            </div>
          </template>
        </div>

        <button @click="soon('Conectar a chave OpenRouter')" class="mt-3 inline-flex h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-emerald-300 text-xs font-medium text-emerald-700 transition-all hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-300 dark:hover:bg-emerald-900/20">
          🔑 Conectar minha chave (em breve)
        </button>
      </div>

      <div class="animate-fade-up d6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <h3 class="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-gray-100"><Icon name="lightbulb" :size="16"/> Sugestões rápidas</h3>
        <div class="space-y-2">
          <button v-for="s in CATS" :key="s.label" @click="usePrompt(s)" class="flex w-full cursor-pointer items-center gap-2.5 rounded-xl border border-gray-100 bg-gray-50/60 px-3 py-2.5 text-left transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-50/60 dark:border-gray-800 dark:bg-gray-800/40 dark:hover:border-emerald-800 dark:hover:bg-emerald-900/20">
            <span class="text-lg">{{ s.emoji }}</span>
            <span class="min-w-0 flex-1 truncate text-sm text-gray-700 dark:text-gray-300">{{ s.label }}</span>
            <span class="shrink-0 text-gray-300 dark:text-gray-600"><Icon name="chevron-right" :size="14"/></span>
          </button>
        </div>
      </div>

      <div class="animate-fade-up d7 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <h3 class="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-gray-100">🛡️ Como vai funcionar</h3>
        <ul class="space-y-2.5 text-xs leading-relaxed text-gray-500 dark:text-gray-400">
          <li class="flex gap-2"><span>🔑</span><span>Sua chave OpenRouter fica <b class="text-gray-700 dark:text-gray-300">só no seu aparelho</b> (Ajustes) — nunca no código.</span></li>
          <li class="flex gap-2"><span>📷</span><span>Fotos são <b class="text-gray-700 dark:text-gray-300">comprimidas no navegador</b> antes de enviar, economizando sua cota grátis.</span></li>
          <li class="flex gap-2"><span>🎁</span><span>Modelos grátis: ~50 pedidos/dia cada — trocar de modelo <b class="text-gray-700 dark:text-gray-300">renova a cota</b>.</span></li>
          <li class="flex gap-2"><span>🔒</span><span>O resto do NutriFlow continua <b class="text-gray-700 dark:text-gray-300">100% local</b> (só a mensagem/foto sai para a IA).</span></li>
        </ul>
      </div>
    </aside>
  </div>
</div>`,
  };
})();
