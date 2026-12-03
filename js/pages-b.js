/* ============================================================
   NutriFlow — Páginas: Planejamento, Compras, Evolução,
   Ajustes e Onboarding (Vue 3)
   ============================================================ */
(function () {
  "use strict";
  window.Pages = window.Pages || {};
  const Pages = window.Pages;
  const PRESETS = [1500, 1800, 2000, 2200, 2500];

  /* ══════════════════════ PLANEJAMENTO ══════════════════════ */
  Pages.PlannerPage = {
    name: "PlannerPage",
    setup() { return { S: Store, MT: MEAL_TYPES, ML: MEAL_LABELS, ME: MEAL_EMOJIS, SUG: SUGGESTIONS }; },
    data() { return { editingKey: null, draft: "" }; },
    computed: {
      user() { return Store.user(); },
      days() {
        return Array.from({ length: 7 }, function (_, i) {
          const d = Store.addDays(new Date(), i);
          return {
            key: Store.dateKey(d),
            weekday: d.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", ""),
            dayNum: d.getDate(),
            month: d.toLocaleDateString("pt-BR", { month: "short" }).replace(".", ""),
            badge: i === 0 ? "Hoje" : i === 1 ? "Amanhã" : null,
          };
        });
      },
    },
    watch: {
      editingKey() {
        const self = this;
        this.$nextTick(function () {
          let el = self.$refs.editInput;
          if (Array.isArray(el)) el = el[0];
          if (el && el.focus) el.focus();
        });
      },
    },
    methods: {
      startEdit(key, current) {
        this.editingKey = key;
        this.draft = current;
      },
      saveEdit(date, meal) {
        Store.plannerSet(date, meal, this.draft.trim());
        this.editingKey = null;
      },
      mealIcon(mt) {
        return mt === "breakfast" ? "sun" : mt === "lunch" ? "utensils-crossed" : mt === "dinner" ? "moon" : "leaf";
      },
    },
    template: `<div class="nf-planner">
  <header class="nf-page-head">
    <div>
      <div class="nf-eyebrow">A semana inteira</div>
      <h1 class="nf-page-title">Planeje com <em>calma.</em></h1>
      <p class="nf-page-sub">Escolha sugestões saudáveis para cada refeição — ou escreva a sua. Planejar antes evita decisões por impulso.</p>
    </div>
    <div class="nf-page-head-actions">
      <span class="nf-label">7 dias · {{ days.length }} planejamentos</span>
    </div>
  </header>

  <div class="nf-week-grid nf-stagger">
    <article v-for="(d, idx) in days" :key="d.key" class="nf-plan-day" :class="{ today: idx === 0 }">
      <header class="nf-plan-day-head">
        <div class="nf-plan-date">
          <span class="nf-plan-weekday">{{ d.weekday }}</span>
          <span class="nf-plan-num">{{ d.dayNum }}</span>
          <span class="nf-plan-month">{{ d.month }}</span>
        </div>
        <span v-if="d.badge" class="nf-badge">{{ d.badge }}</span>
      </header>

      <div class="nf-plan-body">
        <div v-for="mt in MT" :key="mt" class="nf-plan-meal">
          <div class="nf-plan-meal-head">
            <span class="nf-plan-meal-label"><Icon :name="mealIcon(mt)" :size="12"/> {{ ML[mt] }}</span>
            <button v-if="editingKey === d.key + ':' + mt" type="button" @click="saveEdit(d.key, mt)" class="nf-plan-edit save" aria-label="Salvar planejamento">
              <Icon name="check" :size="13"/>
            </button>
            <button v-else type="button" @click="startEdit(d.key + ':' + mt, S.planFor(d.key, mt))" class="nf-plan-edit" aria-label="Editar planejamento">
              <Icon name="pencil" :size="12"/>
            </button>
          </div>

          <input v-if="editingKey === d.key + ':' + mt" ref="editInput" v-model="draft" @keydown.enter="saveEdit(d.key, mt)" placeholder="Ex.: frango com salada" class="nf-input nf-plan-input"/>
          <p v-else class="nf-plan-value" :class="{ empty: !S.planFor(d.key, mt) }">{{ S.planFor(d.key, mt) || "Nada planejado ainda" }}</p>

          <div class="nf-suggest">
            <button v-for="s in SUG[mt]" :key="s" type="button" @click="S.plannerSet(d.key, mt, s)" class="nf-chip" :class="{ on: S.planFor(d.key, mt) === s }" :title="s">{{ s }}</button>
          </div>
        </div>
      </div>
    </article>
  </div>
</div>
`,
  };

  /* ══════════════════════ COMPRAS ══════════════════════ */
  Pages.ShoppingPage = {
    name: "ShoppingPage",
    setup() { return { S: Store }; },
    data() { return { text: "" }; },
    computed: {
      user() { return Store.user(); },
      items() {
        const uid = this.user && this.user.id;
        return Store.state.shopping.filter(function (s) { return s.userId === uid; });
      },
      pending() { return this.items.filter(function (s) { return !s.done; }); },
      done() { return this.items.filter(function (s) { return s.done; }); },
    },
    methods: {
      submit() {
        if (!this.text.trim()) return;
        Store.shoppingAdd(this.text);
        this.text = "";
      },
      seed() { Store.shoppingSeed(STAPLES); },
    },
    template: `<div class="nf-shopping">
  <header class="nf-page-head">
    <div>
      <div class="nf-eyebrow">Mercado da semana</div>
      <h1 class="nf-page-title">Lista de <em>compras.</em></h1>
      <p class="nf-page-sub">Tudo o que você precisa para uma semana saudável, em um só lugar. Marque o que já está no carrinho.</p>
    </div>
    <div class="nf-page-head-actions">
      <button type="button" @click="seed" class="nf-btn nf-btn-ghost">
        <Icon name="shopping-basket" :size="15"/> Preencher básicos
      </button>
    </div>
  </header>

  <div class="nf-shop-add">
    <div class="nf-search-field nf-search-field--page" style="height:42px;background:var(--nf-canvas)">
      <Icon name="plus" :size="15"/>
      <input v-model="text" @keydown.enter="submit" placeholder="Ex.: bananas, ovos, aveia…" aria-label="Adicionar item à lista"/>
    </div>
    <button type="button" @click="submit" :disabled="!text.trim()" class="nf-btn nf-btn-primary">
      <Icon name="plus" :size="14"/> Adicionar
    </button>
  </div>

  <div class="nf-shop-layout">
    <section class="nf-shop-card">
      <div class="nf-shop-card-head">
        <div>
          <span class="nf-label" style="color:var(--nf-gold)">Para comprar</span>
          <h2 style="margin-top:3px">O que falta</h2>
        </div>
        <span class="nf-label">{{ pending.length }} {{ pending.length === 1 ? "item" : "itens" }}</span>
      </div>
      <div class="nf-shop-progress" aria-hidden="true"><i :style="{ width: (items.length ? (done.length / items.length) * 100 : 0) + '%' }"></i></div>

      <div v-if="pending.length === 0" class="nf-shop-empty">
        <div class="nf-empty">
          <Icon name="shopping-basket" :size="25"/>
          <p>Lista em dia.</p>
          <small>Adicione itens acima ou use “Preencher básicos” para começar.</small>
          <button type="button" @click="seed" class="nf-btn nf-btn-primary nf-btn-sm" style="margin-top:12px">Preencher básicos</button>
        </div>
      </div>
      <div v-else class="nf-shop-list">
        <div v-for="s in pending" :key="s.id" class="nf-shop-row">
          <button type="button" @click="S.shoppingToggle(s.id)" class="nf-shop-check" aria-label="Marcar como comprado"></button>
          <span class="nf-shop-text">{{ s.text }}</span>
          <button type="button" @click="S.shoppingRemove(s.id)" class="nf-del" aria-label="Remover item"><Icon name="trash-2" :size="13"/></button>
        </div>
      </div>
      <p class="nf-shop-note">{{ done.length }} de {{ items.length }} comprados · os itens marcados descem para a lista de comprados.</p>
    </section>

    <aside class="nf-shop-card nf-shop-done">
      <div class="nf-shop-card-head">
        <div>
          <span class="nf-label">Já no carrinho</span>
          <h2 style="margin-top:3px">Comprados</h2>
        </div>
        <button v-if="done.length" type="button" @click="S.shoppingClearDone" class="nf-link" style="color:var(--nf-muted)">Limpar</button>
      </div>
      <div v-if="done.length === 0" class="nf-shop-empty" style="padding-top:2px">
        <p class="nf-section-note" style="margin:0">Nada comprado ainda. Marque os itens conforme for colocando no carrinho.</p>
      </div>
      <div v-else class="nf-shop-list">
        <div v-for="s in done" :key="s.id" class="nf-shop-row done">
          <button type="button" @click="S.shoppingToggle(s.id)" class="nf-shop-check on" aria-label="Desmarcar item"><Icon name="check" :size="11"/></button>
          <span class="nf-shop-text">{{ s.text }}</span>
          <button type="button" @click="S.shoppingRemove(s.id)" class="nf-del" aria-label="Remover item"><Icon name="trash-2" :size="13"/></button>
        </div>
      </div>
    </aside>
  </div>
</div>
`,
  };

  /* ══════════════════════ EVOLUÇÃO (Estatísticas) ══════════════════════ */
  Pages.StatsPage = {
    name: "StatsPage",
    setup() { return { S: Store, ACH: ACHIEVEMENTS }; },
    data() { return { weightInput: "" }; },
    computed: {
      user() { return Store.user(); },
      entries() { return Store.state.entries; },
      days() {
        const uid = this.user.id;
        return Array.from({ length: 7 }, function (_, i) {
          const d = Store.addDays(new Date(), -(6 - i));
          const key = Store.dateKey(d);
          const kcal = Store.sumEntries(
            Store.state.entries.filter(function (e) { return e.userId === uid && e.date === key; })
          ).kcal;
          return {
            key: key,
            kcal: kcal,
            label: d.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", ""),
            isToday: i === 6,
          };
        });
      },
      max() {
        const m = Math.max.apply(null, this.days.map(function (d) { return d.kcal; }).concat([this.user.calorieGoal]));
        return m || 1;
      },
      avg() { return this.days.reduce(function (s, d) { return s + d.kcal; }, 0) / 7; },
      onGoal() {
        const g = this.user.calorieGoal;
        return this.days.filter(function (d) { return d.kcal >= g * 0.8 && d.kcal <= g * 1.1; }).length;
      },
      streak() { return Store.computeStreak(); },
      meals7() {
        const uid = this.user.id;
        const start = Store.dateKey(Store.addDays(new Date(), -6));
        return Store.state.entries.filter(function (e) {
          return e.userId === uid && e.date >= start && e.date <= Store.dateKey();
        }).length;
      },
      weightList() {
        const uid = this.user.id;
        return Object.keys(Store.state.weights)
          .filter(function (k) { return k.indexOf(uid + ":") === 0 && Store.state.weights[k] > 0; })
          .map(function (k) { return { date: k.split(":")[1], value: Store.state.weights[k] }; })
          .sort(function (a, b) { return a.date < b.date ? -1 : 1; })
          .slice(-14);
      },
      currentWeight() {
        return this.weightList.length ? this.weightList[this.weightList.length - 1].value : null;
      },
      firstWeight() {
        return this.weightList.length ? this.weightList[0].value : null;
      },
      delta() {
        if (this.currentWeight !== null && this.firstWeight !== null) {
          return this.currentWeight - this.firstWeight;
        }
        return null;
      },
      unlockedIds() {
        const snap = Store.buildSnapshot();
        return snap ? Store.evalAchievements(snap) : [];
      },
      t() { return Store.sumEntries(Store.todayEntries()); },
      pk() { return this.t.protein * 4; },
      ck() { return this.t.carbs * 4; },
      fk() { return this.t.fat * 9; },
      totalK() { return this.pk + this.ck + this.fk; },
      cards() {
        return [
          { label: "Média diária (7d)", value: String(Math.round(this.avg)), unit: "kcal", icon: "bar-chart-3" },
          { label: "Dias na meta", value: String(this.onGoal), unit: "de 7", icon: "target" },
          { label: "Ofensiva", value: String(this.streak), unit: this.streak === 1 ? "dia" : "dias", icon: "flame" },
          { label: "Refeições (7d)", value: String(this.meals7), unit: "registradas", icon: "utensils-crossed" },
        ];
      },
      chartPoints() {
        if (this.weightList.length < 2) return "";
        const w = 100, h = 40;
        const list = this.weightList;
        const values = list.map(function (x) { return x.value; });
        const min = Math.min.apply(null, values) - 0.5;
        const maxV = Math.max.apply(null, values) + 0.5;
        return list.map(function (x, i) {
          const px = (i / (list.length - 1)) * w;
          const py = h - ((x.value - min) / (maxV - min)) * h;
          return px.toFixed(1) + "," + py.toFixed(1);
        }).join(" ");
      },
    },
    methods: {
      isUnlocked(a) { return this.unlockedIds.indexOf(a.id) !== -1; },
      achIcon(a) {
        const map = {
          "first-meal": "utensils-crossed",
          "meals-25": "chef-hat",
          "streak-3": "flame",
          "streak-7": "flame",
          "water-master": "droplet",
          "balanced-day": "target",
          "planner-pro": "calendar-days",
          "shopper": "shopping-basket",
          "weight-log": "scale",
          "protein-star": "activity",
        };
        return map[a.id] || "sparkles";
      },
      registerWeight() {
        const n = parseFloat(String(this.weightInput).replace(",", "."));
        if (!n || n <= 0 || n > 500) {
          Store.showToast("Digite um peso válido.");
          return;
        }
        Store.weightSet(n);
        this.weightInput = "";
        Store.showToast("Peso registrado.");
      },
    },
    template: `<div class="nf-stats">
  <header class="nf-page-head">
    <div>
      <div class="nf-eyebrow">Seu percurso</div>
      <h1 class="nf-page-title">Sua <em>evolução.</em></h1>
      <p class="nf-page-sub">Como você está indo nos últimos 7 dias. Sem cobrança — só clareza para escolher o próximo passo.</p>
    </div>
    <div class="nf-page-head-actions">
      <span class="nf-label">{{ Math.round(avg) }} kcal de média</span>
    </div>
  </header>

  <div class="nf-stat-cards nf-stagger">
    <article v-for="c in cards" :key="c.label" class="nf-stat-card">
      <span class="nf-stat-icon"><Icon :name="c.icon" :size="14"/></span>
      <b>{{ c.value }} <small>{{ c.unit }}</small></b>
      <span>{{ c.label }}</span>
    </article>
  </div>

  <section class="nf-panel nf-chart-card">
    <div class="nf-chart-head">
      <div>
        <span class="nf-label" style="color:var(--nf-gold)">Calorias por dia</span>
        <h2 style="margin-top:3px">A semana em perspectiva</h2>
      </div>
      <span class="nf-label">meta {{ user.calorieGoal }} kcal</span>
    </div>
    <div class="nf-chart-plot">
      <div class="nf-chart-goal-layer" aria-hidden="true">
        <div class="nf-chart-goal" :style="{ bottom: (user.calorieGoal / max) * 100 + '%' }"><span>{{ user.calorieGoal }}</span></div>
      </div>
      <div v-for="d in days" :key="d.key" class="nf-chart-col">
        <div class="nf-chart-track">
          <span v-if="d.kcal > 0" class="nf-chart-kcal" :style="{ bottom: 'calc(' + Math.max(2, (d.kcal / max) * 100) + '% + 4px)' }">{{ Math.round(d.kcal) }}</span>
          <div class="nf-chart-bar" :class="{ over: d.kcal > user.calorieGoal * 1.1, zero: d.kcal === 0 }" :style="{ height: Math.max(2, (d.kcal / max) * 100) + '%' }"></div>
        </div>
        <span class="nf-chart-day" :class="{ today: d.isToday }">{{ d.label }}</span>
      </div>
    </div>
    <p class="nf-chart-note">A linha tracejada é sua meta diária. Barras em tom rosado indicam dias acima da meta.</p>
  </section>

  <div class="nf-two-col">
    <section class="nf-panel">
      <div class="nf-panel-head">
        <div>
          <span class="nf-label" style="color:var(--nf-gold)">Peso</span>
          <h2 style="margin-top:3px">Registro de hoje</h2>
        </div>
        <Icon name="scale" :size="18" style="color:var(--nf-gold)"/>
      </div>
      <div class="nf-weight-entry">
        <input v-model="weightInput" @keydown.enter="registerWeight" type="number" step="0.1" min="30" max="400" placeholder="Peso de hoje (kg)" class="nf-input"/>
        <button type="button" @click="registerWeight" :disabled="!weightInput" class="nf-btn nf-btn-primary"><Icon name="plus" :size="14"/> Registrar</button>
      </div>

      <div v-if="currentWeight !== null">
        <div class="nf-weight-now">
          <b>{{ currentWeight }}<small> kg</small></b>
          <span v-if="delta !== null && Math.abs(delta) >= 0.1" class="nf-weight-delta" :class="delta < 0 ? 'down' : 'up'">
            {{ delta < 0 ? "−" : "+" }}{{ Math.abs(delta).toFixed(1) }} kg desde o início
          </span>
        </div>
        <svg v-if="weightList.length >= 2" viewBox="0 0 100 40" class="nf-weight-chart" preserveAspectRatio="none" aria-hidden="true">
          <polyline :points="chartPoints" fill="none" vector-effect="non-scaling-stroke"></polyline>
        </svg>
        <div class="nf-weight-chips">
          <span v-for="x in weightList.slice(-7).reverse()" :key="x.date">{{ x.date.slice(8) }}/{{ x.date.slice(5, 7) }} · {{ x.value }} kg</span>
        </div>
      </div>
      <p v-else class="nf-section-note" style="margin-top:14px">Registre seu peso para acompanhar a evolução ao longo das semanas.</p>
    </section>

    <section class="nf-panel">
      <div class="nf-panel-head">
        <div>
          <span class="nf-label" style="color:var(--nf-gold)">Conquistas</span>
          <h2 style="margin-top:3px">Pequenos marcos</h2>
        </div>
        <span class="nf-label">{{ unlockedIds.length }}/{{ ACH.length }}</span>
      </div>
      <div class="nf-ach-grid">
        <div v-for="a in ACH" :key="a.id" class="nf-ach" :class="{ on: isUnlocked(a) }">
          <span class="nf-ach-icon"><Icon :name="achIcon(a)" :size="13"/></span>
          <span class="nf-ach-info">
            <b>{{ a.title }}</b>
            <small>{{ a.desc }}</small>
          </span>
        </div>
      </div>
    </section>
  </div>

  <section class="nf-panel nf-macro-panel">
    <div class="nf-panel-head">
      <div>
        <span class="nf-label" style="color:var(--nf-gold)">Hoje</span>
        <h2 style="margin-top:3px">Distribuição de macros</h2>
      </div>
      <span class="nf-label">{{ Math.round(totalK) }} kcal</span>
    </div>
    <template v-if="totalK > 0">
      <div class="nf-macro-dist">
        <i class="p" :style="{ width: (pk / totalK) * 100 + '%' }"></i>
        <i class="c" :style="{ width: (ck / totalK) * 100 + '%' }"></i>
        <i class="f" :style="{ width: (fk / totalK) * 100 + '%' }"></i>
      </div>
      <div class="nf-macro-legend">
        <span><i class="p"></i> Proteína · {{ Math.round(pk) }} kcal</span>
        <span><i class="c"></i> Carboidratos · {{ Math.round(ck) }} kcal</span>
        <span><i class="f"></i> Gordura · {{ Math.round(fk) }} kcal</span>
      </div>
    </template>
    <p v-else class="nf-section-note" style="margin:12px 0 0">Registre refeições hoje para ver a distribuição.</p>
  </section>
</div>
`,
  };

  /* ══════════════════════ AJUSTES ══════════════════════ */
  Pages.SettingsPage = {
    name: "SettingsPage",
    setup() { return { S: Store, AE: AVATAR_EMOJIS }; },
    data() {
      const u = Store.user();
      return {
        name: u ? u.name : "",
        emoji: u ? u.emoji : "🥗",
        kcal: u ? u.calorieGoal : 2000,
        protein: u ? u.proteinGoal : 150,
        carbs: u ? u.carbsGoal : 200,
        fat: u ? u.fatGoal : 65,
        water: u ? u.waterGoal : 8,
        saved: false,
        newTime: "",
      };
    },
    computed: {
      user() { return Store.user(); },
      settings() { return Store.state.settings; },
      perm() {
        void Store.state.settings.notificationsEnabled; // dependência reativa: recalcula ao mudar ajustes
        return Store.notifPermission();
      },
      installable() { return Store.state.canInstall; },
      secure() { return window.isSecureContext; },
    },
    methods: {
      saveProfile() {
        const u = Store.user();
        if (!u) return;
        Store.updateUser({
          name: this.name.trim() || u.name,
          emoji: this.emoji,
          calorieGoal: Math.max(800, Number(this.kcal) || 2000),
          proteinGoal: Math.max(20, Number(this.protein) || 100),
          carbsGoal: Math.max(20, Number(this.carbs) || 150),
          fatGoal: Math.max(10, Number(this.fat) || 50),
          waterGoal: Math.max(1, Math.min(16, Number(this.water) || 8)),
        });
        this.saved = true;
        const self = this;
        setTimeout(function () { self.saved = false; }, 1500);
      },
      addTime() {
        if (!this.newTime) return;
        const times = Array.from(new Set(this.settings.reminderTimes.concat([this.newTime]))).sort();
        Store.updateSettings({ reminderTimes: times });
        this.newTime = "";
      },
      removeTime(t) {
        Store.updateSettings({
          reminderTimes: this.settings.reminderTimes.filter(function (x) { return x !== t; }),
        });
      },
      enableNotifs() {
        Store.enableNotifications().then(function () { window.location.reload(); });
      },
      async install() {
        const installed = await Store.promptInstall();
        if (!installed) {
          Store.showToast("Instalação cancelada ou indisponível. No Android, use ⋮ → Instalar app.");
        }
      },
      switchProfile() { Store.selectUser(""); },
      downloadBackup() {
        Store.exportBackup();
      },
      pickRestore() {
        const el = this.$refs.restoreInput;
        if (!el) return;
        el.value = "";
        el.click();
      },
      async restoreFile(ev) {
        const file = ev.target.files && ev.target.files[0];
        ev.target.value = "";
        if (!file) return;
        try {
          await Store.importBackup(file);
        } catch (e) {
          Store.showToast("Backup inválido: " + e.message);
        }
      },
      wipe() {
        if (window.confirm("Apagar TODOS os dados (perfis, refeições, listas)? Esta ação não pode ser desfeita. Baixe um backup antes se precisar.")) {
          Store.resetAll();
        }
      },
    },
    template: `<div class="nf-settings">
  <header class="nf-page-head">
    <div>
      <div class="nf-eyebrow">Do seu jeito</div>
      <h1 class="nf-page-title">Seus <em>ajustes.</em></h1>
      <p class="nf-page-sub">Perfil, metas, lembretes e dados. Tudo fica no seu aparelho — você decide o que compartilhar.</p>
    </div>
    <div class="nf-page-head-actions">
      <span class="nf-label">NutriFlow · local e privado</span>
    </div>
  </header>

  <div class="nf-settings-grid">
    <div class="nf-settings-col">
      <section class="nf-setting-card">
        <div class="nf-setting-head">
          <div>
            <div class="nf-setting-title"><span><Icon name="user" :size="14"/></span><h2>Seu perfil</h2></div>
            <p>Como você aparece no app e quais são suas metas diárias.</p>
          </div>
          <span class="nf-label">{{ user ? user.name : "" }}</span>
        </div>

        <div class="nf-field" style="margin-bottom:12px">
          <label class="nf-field-label">Nome</label>
          <input v-model="name" class="nf-input" placeholder="Seu nome"/>
        </div>

        <div class="nf-field" style="margin-bottom:12px">
          <label class="nf-field-label">Avatar</label>
          <div class="nf-avatar-grid">
            <button v-for="e in AE" :key="e" type="button" @click="emoji = e" class="nf-avatar-choice" :class="{ on: emoji === e }" :aria-label="'Escolher avatar ' + e">{{ e }}</button>
          </div>
        </div>

        <div class="nf-field-grid">
          <div>
            <label class="nf-field-label">Calorias</label>
            <input v-model.number="kcal" type="number" class="nf-input"/>
          </div>
          <div>
            <label class="nf-field-label">Proteína</label>
            <input v-model.number="protein" type="number" class="nf-input"/>
          </div>
          <div>
            <label class="nf-field-label">Carbos</label>
            <input v-model.number="carbs" type="number" class="nf-input"/>
          </div>
          <div>
            <label class="nf-field-label">Gordura</label>
            <input v-model.number="fat" type="number" class="nf-input"/>
          </div>
          <div>
            <label class="nf-field-label">Água</label>
            <input v-model.number="water" type="number" class="nf-input"/>
          </div>
        </div>

        <button type="button" @click="saveProfile" class="nf-btn nf-btn-primary" style="margin-top:14px">
          <Icon :name="saved ? 'check' : 'check-circle'" :size="15"/>
          {{ saved ? "Alterações salvas" : "Salvar alterações" }}
        </button>
      </section>

      <section class="nf-setting-card">
        <div class="nf-setting-head">
          <div>
            <div class="nf-setting-title"><span><Icon name="bell" :size="14"/></span><h2>Lembretes</h2></div>
            <p>Receba avisos na hora de se alimentar — no computador e no celular.</p>
          </div>
          <button type="button" @click="S.updateSettings({ notificationsEnabled: !settings.notificationsEnabled })" role="switch" :aria-checked="String(settings.notificationsEnabled)" class="nf-switch" :class="{ on: settings.notificationsEnabled }" aria-label="Ativar lembretes"><i></i></button>
        </div>

        <p v-if="perm === 'unsupported'" class="nf-banner" style="margin-bottom:12px"><Icon name="info" :size="15"/> Este navegador não suporta notificações.</p>
        <button v-else-if="perm !== 'granted'" type="button" @click="enableNotifs" class="nf-btn nf-btn-ghost" style="margin-bottom:12px">
          <Icon name="bell" :size="14"/> Permitir notificações
        </button>
        <span v-else class="nf-chip nf-chip--gold" style="margin-bottom:12px"><Icon name="check-circle" :size="12"/> Permissão concedida</span>

        <div class="nf-field">
          <label class="nf-field-label">Horários dos lembretes</label>
          <div class="nf-time-chips">
            <span v-for="t in settings.reminderTimes" :key="t" class="nf-time-chip">
              <Icon name="clock" :size="11"/> {{ t }}
              <button type="button" @click="removeTime(t)" :aria-label="'Remover ' + t"><Icon name="x" :size="11"/></button>
            </span>
          </div>
          <div class="nf-time-add">
            <input v-model="newTime" type="time" class="nf-input"/>
            <button type="button" @click="addTime" :disabled="!newTime" class="nf-btn nf-btn-ghost nf-btn-sm">Adicionar</button>
          </div>
        </div>
      </section>
    </div>

    <div class="nf-settings-col">
      <section class="nf-setting-card">
        <div class="nf-setting-head">
          <div>
            <div class="nf-setting-title"><span><Icon name="sun" :size="14"/></span><h2>Aparência</h2></div>
            <p>Escolha a luz que combina com o seu momento.</p>
          </div>
        </div>
        <div class="nf-theme-grid">
          <button type="button" @click="S.updateSettings({ theme: 'light' })" class="nf-theme-choice" :class="{ on: settings.theme === 'light' }">
            <Icon name="sun" :size="22"/> Claro
          </button>
          <button type="button" @click="S.updateSettings({ theme: 'dark' })" class="nf-theme-choice" :class="{ on: settings.theme === 'dark' }">
            <Icon name="moon" :size="22"/> Escuro
          </button>
        </div>
      </section>

      <section class="nf-setting-card">
        <div class="nf-setting-head">
          <div>
            <div class="nf-setting-title"><span><Icon name="download" :size="14"/></span><h2>Instalar app</h2></div>
            <p>{{ installable ? "Instale o NutriFlow como um aplicativo no seu dispositivo." : "No computador: use o ícone de instalar na barra de endereço. No Android: menu ⋮ → Instalar app." }}</p>
          </div>
        </div>
        <p v-if="!secure" class="nf-setting-note">No Android, a instalação exige HTTPS. Abrir pelo IP local em HTTP não habilita o app instalado.</p>
        <button v-if="installable" type="button" @click="install" class="nf-btn nf-btn-primary">
          <Icon name="download" :size="15"/> Instalar agora
        </button>
      </section>

      <section class="nf-setting-card">
        <div class="nf-setting-head">
          <div>
            <div class="nf-setting-title"><span><Icon name="download" :size="14"/></span><h2>Seus dados</h2></div>
            <p>Backup completo de perfis, refeições, água, peso, planejamento e compras.</p>
          </div>
        </div>
        <div class="nf-row" style="flex-wrap:wrap;gap:6px">
          <button type="button" @click="downloadBackup" class="nf-btn nf-btn-primary"><Icon name="download" :size="14"/> Baixar backup</button>
          <button type="button" @click="pickRestore" class="nf-btn nf-btn-ghost"><Icon name="refresh-ccw" :size="14"/> Restaurar</button>
          <input ref="restoreInput" type="file" accept="application/json,.json" style="display:none" @change="restoreFile"/>
          <button type="button" @click="switchProfile" class="nf-btn nf-btn-ghost"><Icon name="log-out" :size="14"/> Trocar perfil</button>
        </div>
        <div style="margin-top:14px;padding-top:13px;border-top:1px solid var(--nf-line)">
          <button type="button" @click="wipe" class="nf-btn nf-btn-danger"><Icon name="trash-2" :size="14"/> Apagar todos os dados</button>
          <p class="nf-setting-note">Esta ação não pode ser desfeita. Baixe um backup antes se precisar.</p>
        </div>
      </section>
    </div>
  </div>
</div>
`,
  };

  /* ══════════════════════ ONBOARDING ══════════════════════ */
  Pages.OnboardingPage = {
    name: "OnboardingPage",
    setup() { return { S: Store, AE: AVATAR_EMOJIS }; },
    data() {
      return {
        creating: Store.state.users.length === 0,
        name: "",
        emoji: "🥗",
        kcal: 2000,
        water: 8,
        presets: PRESETS,
        pendingDelete: null,
      };
    },
    computed: {
      users() { return Store.state.users; },
      settings() { return Store.state.settings; },
      bootSplash() { return Store.state.bootSplash; },
      protein() { return Math.round((this.kcal * 0.3) / 4); },
      carbs() { return Math.round((this.kcal * 0.4) / 4); },
      fat() { return Math.round((this.kcal * 0.3) / 9); },
    },
    watch: {
      /* Só abre o teclado quando a splash sai da frente (no celular,
         o autofocus atrás do overlay encolhia a tela e escondia a abertura). */
      bootSplash(open) {
        if (!open && this.creating) {
          const self = this;
          this.$nextTick(function () { self.focusName(); });
        }
      },
      /* Apagou o último perfil? Volta direto para o formulário. */
      users(list) {
        if (!list.length) this.creating = true;
      },
    },
    mounted() {
      if (!this.creating || this.bootSplash) return;
      const self = this;
      this.$nextTick(function () { self.focusName(); });
    },
    methods: {
      focusName() {
        const el = this.$refs.nameInput;
        if (el) el.focus();
      },
      askDelete(u) {
        this.pendingDelete = u;
      },
      removeUser() {
        if (!this.pendingDelete) return;
        Store.deleteUser(this.pendingDelete.id);
        this.pendingDelete = null;
      },
      startCreating() {
        this.creating = true;
        const self = this;
        this.$nextTick(function () { self.focusName(); });
      },
      selectUser(id) { Store.selectUser(id); },
      setTheme(t) { Store.updateSettings({ theme: t }); },
      create() {
        if (!this.name.trim()) return;
        Store.addUser({
          name: this.name.trim(),
          emoji: this.emoji,
          calorieGoal: this.kcal,
          proteinGoal: this.protein,
          carbsGoal: this.carbs,
          fatGoal: this.fat,
          waterGoal: Math.max(1, Math.min(16, Number(this.water) || 8)),
        });
      },
      pickRestore() {
        const el = this.$refs.restoreInput;
        if (!el) return;
        el.value = "";
        el.click();
      },
      async restoreFile(ev) {
        const file = ev.target.files && ev.target.files[0];
        ev.target.value = "";
        if (!file) return;
        try {
          await Store.importBackup(file);
        } catch (e) {
          Store.showToast("Backup inválido: " + e.message);
        }
      },
    },
    template: `<div class="nf-auth">
  <div class="nf-auth-ambient" aria-hidden="true">
    <i class="a"></i><i class="b"></i><div class="nf-auth-grid"></div>
  </div>

  <div class="nf-auth-inner">
    <header class="nf-auth-brand nf-rise">
      <span class="nf-brand-mark nf-brand-mark--lg">N</span>
      <div>
        <p class="nf-auth-name">NutriFlow</p>
        <p class="nf-auth-tag">nutrição leve, todo dia</p>
      </div>
    </header>

    <div v-if="!creating" class="nf-auth-card nf-rise" style="--nf-delay:.1s">
      <div class="nf-auth-head">
        <span class="nf-eyebrow">Bem-vindo de volta</span>
        <h1>Quem está <em>com fome?</em></h1>
        <p>Escolha seu perfil para continuar de onde parou.</p>
      </div>

      <div class="nf-profiles">
        <div v-for="u in users" :key="u.id" class="nf-profile-wrap">
          <button type="button" @click="selectUser(u.id)" class="nf-profile-card">
            <span class="nf-profile-emoji" aria-hidden="true">{{ u.emoji }}</span>
            <span class="nf-profile-name">{{ u.name }}</span>
            <Icon name="arrow-right" :size="14"/>
          </button>
          <button type="button" @click.stop="askDelete(u)" class="nf-profile-del" :aria-label="'Apagar perfil de ' + u.name" title="Apagar perfil">
            <Icon name="x" :size="12"/>
          </button>
        </div>
        <button type="button" @click="startCreating" class="nf-profile-new">
          <span><Icon name="plus" :size="17"/></span>
          <b>Novo perfil</b>
          <small>Comece do zero</small>
        </button>
      </div>
    </div>

    <form v-else class="nf-auth-card nf-rise" style="--nf-delay:.1s" @submit.prevent="create">
      <div class="nf-auth-head">
        <span class="nf-eyebrow">Novo perfil</span>
        <h1>Vamos começar <em>do seu jeito.</em></h1>
        <p>Só o essencial para o app calcular suas metas com precisão.</p>
      </div>

      <div class="nf-field">
        <label class="nf-field-label" for="nf-onb-name">Como podemos te chamar?</label>
        <input id="nf-onb-name" ref="nameInput" v-model="name" @keydown.enter="create" class="nf-input" placeholder="Seu nome" autocomplete="given-name"/>
      </div>

      <div class="nf-field">
        <label class="nf-field-label">Escolha seu avatar</label>
        <div class="nf-avatar-grid nf-avatar-grid--onb">
          <button v-for="e in AE" :key="e" type="button" @click="emoji = e" class="nf-avatar-choice" :class="{ on: emoji === e }" :aria-label="'Escolher avatar ' + e">{{ e }}</button>
        </div>
      </div>

      <div class="nf-field">
        <label class="nf-field-label">Meta diária de calorias</label>
        <div class="nf-presets">
          <button v-for="p in presets" :key="p" type="button" @click="kcal = p" class="nf-preset" :class="{ on: kcal === p }">{{ p }} kcal</button>
        </div>
        <div class="nf-macro-preview">
          <div><b>{{ protein }}g</b><span>proteína</span></div>
          <div><b>{{ carbs }}g</b><span>carbos</span></div>
          <div><b>{{ fat }}g</b><span>gordura</span></div>
        </div>
      </div>

      <div class="nf-field">
        <label class="nf-field-label" for="nf-onb-water">Meta de água (copos por dia)</label>
        <input id="nf-onb-water" v-model.number="water" type="number" min="4" max="16" class="nf-input"/>
      </div>

      <button type="submit" :disabled="!name.trim()" class="nf-btn nf-btn-primary nf-btn-lg nf-auth-submit">
        Começar agora <Icon name="arrow-right" :size="16"/>
      </button>

      <button v-if="users.length" type="button" @click="creating = false" class="nf-link nf-auth-back">
        <Icon name="chevrons-left" :size="14"/> Voltar para os perfis
      </button>
      <p class="nf-auth-note">Seus dados ficam neste aparelho. Você pode baixar um backup quando quiser.</p>
    </form>

    <div class="nf-auth-foot">
      <button type="button" @click="setTheme('light')" class="nf-auth-theme" :class="{ on: settings.theme === 'light' }"><Icon name="sun" :size="13"/> Claro</button>
      <button type="button" @click="setTheme('dark')" class="nf-auth-theme" :class="{ on: settings.theme === 'dark' }"><Icon name="moon" :size="13"/> Escuro</button>
      <button type="button" @click="pickRestore" class="nf-link" style="margin-left:6px">Já tenho um backup</button>
      <input ref="restoreInput" type="file" accept="application/json,.json" class="hidden" @change="restoreFile"/>
    </div>
  </div>

  <div v-if="pendingDelete" class="nf-modal" @click.self="pendingDelete = null">
    <div class="nf-modal-card">
      <span class="nf-modal-icon"><Icon name="trash-2" :size="20"/></span>
      <h3>Apagar perfil?</h3>
      <p>O perfil <b>{{ pendingDelete.name }}</b> e todos os registros dele serão removidos. Não dá para desfazer.</p>
      <div class="nf-modal-actions">
        <button type="button" @click="pendingDelete = null" class="nf-btn nf-btn-ghost">Cancelar</button>
        <button type="button" @click="removeUser" class="nf-btn nf-btn-danger">Apagar</button>
      </div>
    </div>
  </div>
</div>
`,
  };

  /* ══════════════════════ BOAS-VINDAS ══════════════════════ */
  /* Aparece uma única vez, logo depois que um perfil novo é criado.
     Perfis antigos não têm welcomeSeen e seguem direto para o app. */
  Pages.WelcomePage = {
    name: "WelcomePage",
    setup() { return { S: Store }; },
    data() {
      return {
        features: [
          {
            icon: "utensils-crossed",
            title: "Refeições sem complicação",
            text: "Registre o que comeu em segundos e acompanhe calorias, proteínas, carboidratos e gorduras.",
          },
          {
            icon: "droplet",
            title: "Metas no seu ritmo",
            text: "Acompanhe água, calorias e a nota do seu dia com um olhar simples e sem cobrança.",
          },
          {
            icon: "calendar-days",
            title: "Semana planejada",
            text: "Monte o planejamento das refeições e transforme suas escolhas em lista de compras.",
          },
          {
            icon: "bar-chart-3",
            title: "Evolução que dá orgulho",
            text: "Veja gráficos de peso, ofensiva e conquistas para perceber cada passo que você já deu.",
          },
          {
            icon: "sparkles",
            title: "Assistente em prévia",
            text: "Receba ideias de refeições e respostas rápidas com a prévia da IA, sem sair do seu dia.",
          },
          {
            icon: "check-circle",
            title: "Seus dados, suas regras",
            text: "Tudo fica no seu aparelho. Baixe um backup em um clique e restaure quando precisar.",
          },
        ],
      };
    },
    computed: {
      user() { return Store.user(); },
      bootSplash() { return Store.state.bootSplash; },
      displayName() {
        return this.user && String(this.user.name || "").trim() ? String(this.user.name).trim() : "você";
      },
      avatar() { return (this.user && this.user.emoji) || "🥗"; },
      calorieGoalText() {
        const value = Number(this.user && this.user.calorieGoal);
        return Number.isFinite(value) && value > 0 ? Math.round(value).toLocaleString("pt-BR") : null;
      },
      waterGoalText() {
        const value = Number(this.user && this.user.waterGoal);
        return Number.isFinite(value) && value > 0 ? Math.round(value).toLocaleString("pt-BR") : null;
      },
    },
    methods: {
      finish() { Store.finishWelcome(); },
    },
    template: `<main class="nf-wlc" aria-labelledby="nf-welcome-title">
  <div class="nf-auth-ambient" aria-hidden="true">
    <i class="a"></i><i class="b"></i><div class="nf-auth-grid"></div>
  </div>

  <div class="nf-wlc-inner">
    <header class="nf-wlc-head nf-rise">
      <div class="nf-brand">
        <span class="nf-brand-mark nf-brand-mark--lg">N</span>
        <span>
          <span class="nf-brand-name">NutriFlow</span>
          <span class="nf-brand-sub">nutrição leve, todo dia</span>
        </span>
      </div>
      <button type="button" @click="finish" class="nf-btn nf-btn-ghost nf-btn-sm">
        Pular <Icon name="arrow-right" :size="13"/>
      </button>
    </header>

    <div class="nf-wlc-grid">
      <section class="nf-wlc-hero">
        <div class="nf-wlc-emblem nf-rise" style="--nf-delay:.08s" aria-hidden="true">
          <span class="nf-wlc-ring nf-wlc-ring-a"></span>
          <span class="nf-wlc-ring nf-wlc-ring-b"></span>
          <div class="nf-wlc-avatar">{{ avatar }}</div>
          <span class="nf-wlc-spark nf-wlc-spark-a">✦</span>
          <span class="nf-wlc-spark nf-wlc-spark-b">✧</span>
        </div>

        <span class="nf-badge nf-rise" style="--nf-delay:.16s"><Icon name="check" :size="11"/> perfil criado</span>
        <h1 id="nf-welcome-title" class="nf-wlc-title nf-rise" style="--nf-delay:.22s">Que bom ter você aqui, <em>{{ displayName }}.</em></h1>
        <p class="nf-wlc-lead nf-rise" style="--nf-delay:.3s">Você não precisa mudar tudo de uma vez. O NutriFlow organiza o essencial para você comer melhor, com mais leveza — <b>um dia de cada vez.</b></p>

        <div class="nf-wlc-goals nf-rise" style="--nf-delay:.38s">
          <span v-if="calorieGoalText"><Icon name="flame" :size="13"/> <b>{{ calorieGoalText }}</b> kcal por dia</span>
          <span v-if="waterGoalText"><Icon name="droplet" :size="13"/> <b>{{ waterGoalText }}</b> copos por dia</span>
          <span><Icon name="leaf" :size="13"/> no seu tempo</span>
        </div>

        <p class="nf-wlc-quote nf-rise" style="--nf-delay:.46s">“Pequenas escolhas, repetidas com carinho, viram grandes mudanças.”</p>
      </section>

      <section class="nf-wlc-features" aria-labelledby="nf-welcome-features-title">
        <div class="nf-wlc-features-head nf-rise" style="--nf-delay:.28s">
          <div>
            <span class="nf-eyebrow">Dentro do app</span>
            <h2 id="nf-welcome-features-title">O que espera por você</h2>
          </div>
          <span class="nf-label">tudo em um só lugar</span>
        </div>

        <div class="nf-wlc-cards nf-stagger">
          <article v-for="f in features" :key="f.title" class="nf-wlc-card">
            <span class="nf-wlc-card-icon"><Icon :name="f.icon" :size="16"/></span>
            <div>
              <h3>{{ f.title }}</h3>
              <p>{{ f.text }}</p>
            </div>
          </article>
        </div>
      </section>
    </div>

    <footer class="nf-wlc-foot nf-rise" style="--nf-delay:.72s">
      <div class="nf-wlc-foot-copy">
        <span class="nf-brand-mark">N</span>
        <div>
          <b>Tudo pronto para começar.</b>
          <small>Um dia de cada vez — no seu tempo.</small>
        </div>
      </div>
      <button type="button" @click="finish" class="nf-btn nf-btn-primary nf-btn-lg nf-wlc-cta">
        Começar minha jornada <Icon name="arrow-right" :size="16"/>
      </button>
    </footer>
  </div>
</main>
`,
  };
})();
