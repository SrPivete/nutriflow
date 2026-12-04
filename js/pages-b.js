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
    },
    template: `
<div class="space-y-6">
  <div>
    <h2 class="text-xl font-bold"><Icon name="calendar-days" :size="20" class="mr-2 inline-block align-middle"/>Planejamento da semana</h2>
    <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">Escolha sugestões saudáveis para cada refeição — ou escreva a sua.</p>
  </div>

  <div class="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
    <div v-for="(d, idx) in days" :key="d.key" class="rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 p-5 transition-shadow duration-300 hover:shadow-lg animate-fade-up" :class="'d' + (idx + 1)">
      <div class="mb-4 flex items-center justify-between border-b border-gray-100 pb-3 dark:border-gray-800">
        <div class="flex items-baseline gap-2">
          <span class="text-lg font-bold capitalize">{{ d.weekday }}</span>
          <span class="text-sm text-gray-500 dark:text-gray-400">{{ d.dayNum }} {{ d.month }}</span>
        </div>
        <span v-if="d.badge" class="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">{{ d.badge }}</span>
      </div>

      <div class="space-y-4">
        <div v-for="mt in MT" :key="mt">
          <div class="mb-1.5 flex items-center justify-between">
            <span class="flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400">{{ ME[mt] }} {{ ML[mt] }}</span>
            <button v-if="editingKey === d.key + ':' + mt" @click="saveEdit(d.key, mt)" class="cursor-pointer text-emerald-600 hover:text-emerald-700 dark:text-emerald-400" aria-label="Salvar">
              <Icon name="check" :size="16"/>
            </button>
            <button v-else @click="startEdit(d.key + ':' + mt, S.planFor(d.key, mt))" class="cursor-pointer text-gray-500 dark:text-gray-400 transition-colors hover:text-emerald-600" aria-label="Editar">
              <Icon name="pencil" :size="14"/>
            </button>
          </div>

          <input v-if="editingKey === d.key + ':' + mt" ref="editInput" v-model="draft" aria-label="Editar item do planejamento" @keydown.enter="saveEdit(d.key, mt)" placeholder="Ex.: frango com salada" class="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-100 dark:placeholder:text-gray-500"/>
          <p v-else class="mb-1.5 truncate text-sm" :class="S.planFor(d.key, mt) ? 'font-medium text-gray-900 dark:text-gray-100' : 'text-gray-500 dark:text-gray-400'">{{ S.planFor(d.key, mt) || "— nada planejado —" }}</p>

          <div class="flex flex-wrap gap-1.5">
            <button v-for="s in SUG[mt]" :key="s" @click="S.plannerSet(d.key, mt, s)" class="cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors" :class="S.planFor(d.key, mt) === s ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-gray-200 text-gray-600 hover:border-emerald-400 hover:bg-emerald-50 dark:border-gray-800 dark:text-gray-400 dark:hover:bg-emerald-900/20'">{{ s }}</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>`,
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
    template: `
<div class="space-y-6">
  <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <h2 class="text-xl font-bold"><Icon name="shopping-cart" :size="20" class="mr-2 inline-block align-middle"/>Lista de compras</h2>
      <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">Tudo que você precisa para a semana saudável</p>
    </div>
    <button @click="seed" class="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800">
      <Icon name="shopping-basket" :size="16"/> Preencher básicos
    </button>
  </div>

  <div class="rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 flex gap-2 p-3">
    <input v-model="text" @keydown.enter="submit" aria-label="Adicionar item à lista de compras" placeholder="Ex.: 🍌 Bananas, 🥚 Ovos…" class="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-100 dark:placeholder:text-gray-500"/>
    <button @click="submit" :disabled="!text.trim()" class="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-medium text-white shadow-sm transition-colors hover:bg-emerald-600 disabled:pointer-events-none disabled:opacity-50">
      <Icon name="plus" :size="16"/> Adicionar
    </button>
  </div>

  <div class="rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 p-6">
    <h3 class="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">Para comprar <span class="text-sm font-normal text-gray-500 dark:text-gray-400">({{ pending.length }})</span></h3>
    <p v-if="pending.length === 0" class="py-4 text-center text-sm text-gray-500 dark:text-gray-400">Lista vazia — adicione itens ou use "Preencher básicos"</p>
    <div v-else class="space-y-1.5">
      <div v-for="s in pending" :key="s.id" class="group flex items-center gap-3 rounded-xl bg-gray-50 px-3 py-2.5 transition-all duration-200 hover:translate-x-1 hover:bg-gray-100 dark:bg-gray-800/60 dark:hover:bg-gray-800">
        <button @click="S.shoppingToggle(s.id)" class="grid size-5 cursor-pointer place-content-center rounded-full border-2 border-gray-300 transition-all hover:scale-125 hover:border-emerald-500 hover:bg-emerald-100 dark:border-gray-600" aria-label="Marcar como comprado"></button>
        <span class="flex-1 text-sm font-medium text-gray-900 dark:text-gray-100">{{ s.text }}</span>
        <button @click="S.shoppingRemove(s.id)" class="cursor-pointer text-gray-500 dark:text-gray-400 opacity-40 md:opacity-0 transition-opacity hover:text-red-500 md:group-hover:opacity-100" aria-label="Remover">
          <Icon name="trash-2" :size="16"/>
        </button>
      </div>
    </div>
  </div>

  <div v-if="done.length > 0" class="rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 p-6">
    <div class="mb-4 flex items-center justify-between">
      <h3 class="text-base font-semibold text-gray-900 dark:text-gray-100">Comprados <span class="text-sm font-normal text-gray-500 dark:text-gray-400">({{ done.length }})</span></h3>
      <button @click="S.shoppingClearDone" class="inline-flex h-8 cursor-pointer items-center justify-center gap-2 rounded-xl px-3 text-xs font-medium text-gray-600 transition-all hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100">Limpar</button>
    </div>
    <div class="space-y-1.5">
      <div v-for="s in done" :key="s.id" class="flex items-center gap-3 rounded-xl px-3 py-2.5">
        <button @click="S.shoppingToggle(s.id)" class="grid size-5 cursor-pointer place-content-center rounded-full bg-emerald-500 text-white transition-colors" aria-label="Desmarcar">
          <Icon name="check" :size="12"/>
        </button>
        <span class="flex-1 text-sm text-gray-500 dark:text-gray-400 line-through">{{ s.text }}</span>
        <button @click="S.shoppingRemove(s.id)" class="cursor-pointer -m-1 p-1 text-gray-500 dark:text-gray-400 transition-colors hover:text-red-500" aria-label="Remover">
          <Icon name="trash-2" :size="16"/>
        </button>
      </div>
    </div>
  </div>
</div>`,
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
          { label: "Refeições (7d)", value: String(this.meals7), unit: this.meals7 === 1 ? "registrada" : "registradas", icon: "utensils" },
        ];
      },
    },
    methods: {
      isUnlocked(a) { return this.unlockedIds.indexOf(a.id) !== -1; },
      registerWeight() {
        const n = parseFloat(String(this.weightInput).replace(",", "."));
        if (!n || n <= 0 || n > 500) {
          Store.showToast("Digite um peso válido 🙂");
          return;
        }
        Store.weightSet(n);
        this.weightInput = "";
        Store.showToast("⚖️ Peso registrado!");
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
    template: `
<div class="space-y-6">
  <div>
    <h2 class="text-xl font-bold"><Icon name="bar-chart-3" :size="20" class="mr-2 inline-block align-middle"/>Sua evolução</h2>
    <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">Como você está indo nos últimos 7 dias</p>
  </div>

  <div class="grid grid-cols-2 gap-4 xl:grid-cols-4">
    <div v-for="(c, idx) in cards" :key="c.label" class="rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 p-5 transition-shadow duration-300 hover:shadow-lg animate-fade-up" :class="'d' + (idx + 1)">
      <Icon :name="c.icon" :size="20" class="text-emerald-700 dark:text-emerald-400"/>
      <p class="mt-2 text-sm text-gray-500 dark:text-gray-400">{{ c.label }}</p>
      <p class="nf-num text-2xl text-gray-900 dark:text-gray-100">{{ c.value }} <span class="text-sm font-normal text-gray-500 dark:text-gray-400">{{ c.unit }}</span></p>
    </div>
  </div>

  <div class="rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 p-6">
    <h3 class="mb-6 text-lg font-semibold text-gray-900 dark:text-gray-100">Calorias por dia</h3>
    <div class="flex h-52 items-end gap-2 sm:gap-3">
      <div v-for="d in days" :key="d.key" class="flex h-full flex-1 flex-col items-center">
        <div class="relative flex h-full w-full items-end">
          <div class="absolute left-0 right-0 z-10 border-t-2 border-dashed border-gray-300 dark:border-gray-600" :style="{ bottom: (user.calorieGoal / max) * 100 + '%' }"></div>
          <span v-if="d.kcal > 0" class="absolute left-1/2 z-20 -translate-x-1/2 text-[10px] font-medium text-gray-600 dark:text-gray-300" :style="{ bottom: 'calc(' + Math.max(2, (d.kcal / max) * 100) + '% + 4px)' }">{{ Math.round(d.kcal) }}</span>
          <div class="w-full origin-bottom rounded-t-lg transition-all duration-500 animate-grow" :class="d.kcal > user.calorieGoal * 1.1 ? 'bg-gradient-to-t from-amber-400 to-amber-300' : d.kcal > 0 ? 'bg-gradient-to-t from-emerald-600 to-emerald-400' : 'bg-gray-100 dark:bg-gray-800'" :style="{ height: Math.max(2, (d.kcal / max) * 100) + '%' }"></div>
        </div>
        <span class="mt-2 text-[10px] font-medium" :class="d.isToday ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-500 dark:text-gray-400'">{{ d.label }}</span>
      </div>
    </div>
    <p class="mt-4 text-xs text-gray-500 dark:text-gray-400">A linha tracejada é sua meta diária ({{ user.calorieGoal }} kcal). Barras âmbar indicam dias acima da meta.</p>
  </div>

  <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
    <div class="rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 p-6">
      <h3 class="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100"><Icon name="scale" :size="18" class="mr-2 inline-block align-middle"/>Peso</h3>
      <div class="flex gap-2">
        <input v-model="weightInput" @keydown.enter="registerWeight" type="number" step="0.1" min="30" max="400" aria-label="Peso de hoje em quilogramas" placeholder="Peso de hoje (kg)" class="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-100 dark:placeholder:text-gray-500"/>
        <button @click="registerWeight" :disabled="!weightInput" class="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-medium text-white shadow-sm transition-all hover:bg-emerald-600 disabled:pointer-events-none disabled:opacity-50">
          <Icon name="scale" :size="16"/> Registrar
        </button>
      </div>

      <div v-if="currentWeight !== null" class="mt-4">
        <div class="flex items-end gap-3">
          <span class="nf-num text-3xl text-gray-900 dark:text-gray-100">{{ currentWeight }}<span class="text-base font-normal text-gray-500 dark:text-gray-400"> kg</span></span>
          <span v-if="delta !== null && Math.abs(delta) >= 0.1" class="pb-1 text-sm font-medium" :class="delta < 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'">
            {{ delta < 0 ? "▼" : "▲" }} {{ Math.abs(delta).toFixed(1) }} kg desde o primeiro registro
          </span>
        </div>
        <svg v-if="weightList.length >= 2" viewBox="0 0 100 40" class="h-16 w-full" preserveAspectRatio="none">
          <polyline :points="chartPoints" fill="none" stroke-width="2" class="stroke-emerald-500" vector-effect="non-scaling-stroke"></polyline>
        </svg>
        <div class="mt-2 flex flex-wrap gap-1.5">
          <span v-for="x in weightList.slice(-7).reverse()" :key="x.date" class="rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300">
            {{ x.date.slice(8) }}/{{ x.date.slice(5, 7) }} · {{ x.value }}kg
          </span>
        </div>
      </div>
      <p v-else class="mt-4 text-sm text-gray-500 dark:text-gray-400">Registre seu peso para acompanhar a evolução 📉</p>
    </div>

    <div class="rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 p-6">
      <div class="mb-4 flex items-center justify-between">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100"><Icon name="trophy" :size="18" class="mr-2 inline-block align-middle"/>Conquistas</h3>
        <span class="text-sm font-medium text-gray-500 dark:text-gray-400">{{ unlockedIds.length }}/{{ ACH.length }}</span>
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div v-for="(a, idx) in ACH" :key="a.id" class="flex items-center gap-2.5 rounded-xl border p-3 transition-colors duration-300 animate-fade-up" :class="[isUnlocked(a) ? 'border-emerald-200 bg-emerald-50/60 shadow-sm shadow-emerald-500/10 dark:border-emerald-800 dark:bg-emerald-900/20' : 'border-gray-100 opacity-60 dark:border-gray-800', 'd' + (idx + 1)]">
          <span class="text-2xl" :class="!isUnlocked(a) && 'grayscale'">{{ a.emoji }}</span>
          <div class="min-w-0">
            <p class="truncate text-xs font-semibold" :class="isUnlocked(a) ? 'text-emerald-700 dark:text-emerald-300' : 'text-gray-500 dark:text-gray-400'">{{ isUnlocked(a) ? a.title : "🔒 Bloqueada" }}</p>
            <p class="truncate text-[11px] text-gray-500 dark:text-gray-400">{{ a.desc }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 p-6">
    <h3 class="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">Distribuição de macros (hoje)</h3>
    <p v-if="totalK === 0" class="py-4 text-center text-sm text-gray-500 dark:text-gray-400">Registre refeições hoje para ver a distribuição 🍽️</p>
    <template v-else>
      <div class="flex h-4 w-full overflow-hidden rounded-full">
        <div class="bg-sky-500 transition-all duration-500" :style="{ width: (pk / totalK) * 100 + '%' }"></div>
        <div class="bg-amber-500 transition-all duration-500" :style="{ width: (ck / totalK) * 100 + '%' }"></div>
        <div class="bg-rose-500 transition-all duration-500" :style="{ width: (fk / totalK) * 100 + '%' }"></div>
      </div>
      <div class="mt-4 flex flex-wrap gap-4 text-sm">
        <span class="flex items-center gap-1.5 text-gray-600 dark:text-gray-300"><span class="size-3 rounded-full bg-sky-500"></span> Proteína {{ Math.round(pk) }} kcal</span>
        <span class="flex items-center gap-1.5 text-gray-600 dark:text-gray-300"><span class="size-3 rounded-full bg-amber-500"></span> Carbos {{ Math.round(ck) }} kcal</span>
        <span class="flex items-center gap-1.5 text-gray-600 dark:text-gray-300"><span class="size-3 rounded-full bg-rose-500"></span> Gordura {{ Math.round(fk) }} kcal</span>
      </div>
    </template>
  </div>
</div>`,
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
    template: `
<div class="mx-auto max-w-2xl space-y-6">
  <div class="rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 p-6">
    <h3 class="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100"><Icon name="user" :size="18" class="mr-2 inline-block align-middle"/>Seu perfil</h3>
    <div class="space-y-4">
      <div>
        <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Nome</label>
        <input v-model="name" aria-label="Nome do perfil" class="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-100 dark:placeholder:text-gray-500"/>
      </div>
      <div>
        <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Avatar</label>
        <div class="grid grid-cols-8 gap-2">
          <button v-for="e in AE" :key="e" type="button" @click="emoji = e" class="grid h-10 cursor-pointer place-content-center rounded-xl border text-xl transition-all duration-150" :class="emoji === e ? 'scale-110 border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30' : 'border-gray-200 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-800'">{{ e }}</button>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <div>
          <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Calorias</label>
          <input v-model.number="kcal" type="number" class="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-100"/>
        </div>
        <div>
          <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Proteína (g)</label>
          <input v-model.number="protein" type="number" class="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-100"/>
        </div>
        <div>
          <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Carbos (g)</label>
          <input v-model.number="carbs" type="number" class="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-100"/>
        </div>
        <div>
          <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Gordura (g)</label>
          <input v-model.number="fat" type="number" class="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-100"/>
        </div>
        <div>
          <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Água (copos)</label>
          <input v-model.number="water" type="number" class="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-100"/>
        </div>
      </div>
      <button @click="saveProfile" class="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-medium text-white shadow-sm transition-all hover:bg-emerald-600">{{ saved ? "Salvo!" : "Salvar alterações" }}</button>
    </div>
  </div>

  <div class="rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 p-6">
    <div class="mb-4 flex items-center justify-between">
      <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100"><Icon name="bell" :size="18" class="mr-2 inline-block align-middle"/>Lembretes</h3>
      <button type="button" @click="S.updateSettings({ notificationsEnabled: !settings.notificationsEnabled })" role="switch" :aria-checked="String(settings.notificationsEnabled)" class="relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors" :class="settings.notificationsEnabled ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-gray-700'">
        <span class="absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow transition-transform" :class="settings.notificationsEnabled && 'translate-x-5'"></span>
      </button>
    </div>
    <p class="mb-4 text-sm text-gray-500 dark:text-gray-400">Receba avisos na hora de se alimentar — no computador e no celular.</p>

    <p v-if="perm === 'unsupported'" class="rounded-xl bg-amber-50 p-3 text-sm text-amber-700 dark:bg-amber-900/20 dark:text-amber-300">Este navegador não suporta notificações.</p>
    <button v-else-if="perm !== 'granted'" @click="enableNotifs" class="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-50 px-4 text-sm font-medium text-emerald-700 transition-all hover:bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-300 dark:hover:bg-emerald-900/50">Permitir notificações</button>
    <p v-else class="mb-4 inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">Permissão concedida</p>

    <div class="mt-4">
      <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Horários dos lembretes</label>
      <div class="flex flex-wrap gap-2">
        <span v-for="t in settings.reminderTimes" :key="t" class="flex items-center gap-1.5 rounded-full border border-gray-200 px-3 py-1.5 text-sm font-medium dark:border-gray-800">
          ⏰ {{ t }}
          <button @click="removeTime(t)" class="cursor-pointer -m-1 p-1 text-gray-500 dark:text-gray-400 hover:text-red-500" :aria-label="'Remover ' + t">
            <Icon name="x" :size="14"/>
          </button>
        </span>
      </div>
      <div class="mt-3 flex gap-2">
        <input v-model="newTime" type="time" class="h-10 w-40 rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-100"/>
        <button @click="addTime" :disabled="!newTime" class="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-sm font-medium text-gray-700 transition-all hover:bg-gray-50 disabled:pointer-events-none disabled:opacity-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800">Adicionar</button>
      </div>
    </div>
  </div>

  <div class="rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 p-6">
    <h3 class="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">Aparência</h3>
    <div class="flex gap-3">
      <button @click="S.updateSettings({ theme: 'light' })" class="flex flex-1 cursor-pointer flex-col items-center gap-2 rounded-2xl border p-5 transition-colors" :class="settings.theme === 'light' ? 'border-emerald-500 bg-emerald-50 shadow-md shadow-emerald-500/20 dark:bg-emerald-900/20' : 'border-gray-200 hover:border-gray-300 dark:border-gray-800'">
        <Icon name="sun" :size="24" class="text-amber-500"/>
        <span class="text-sm font-medium">Claro</span>
      </button>
      <button @click="S.updateSettings({ theme: 'dark' })" class="flex flex-1 cursor-pointer flex-col items-center gap-2 rounded-2xl border p-5 transition-colors" :class="settings.theme === 'dark' ? 'border-emerald-500 bg-emerald-50 shadow-md shadow-emerald-500/20 dark:bg-emerald-900/20' : 'border-gray-200 hover:border-gray-300 dark:border-gray-800'">
        <Icon name="moon" :size="24" class="text-indigo-500"/>
        <span class="text-sm font-medium">Escuro</span>
      </button>
    </div>
  </div>

  <div class="rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 p-6">
    <h3 class="mb-2 text-lg font-semibold text-gray-900 dark:text-gray-100"><Icon name="smartphone" :size="18" class="mr-2 inline-block align-middle"/>Instalar aplicativo</h3>
    <p class="mb-4 text-sm text-gray-500 dark:text-gray-400">{{ installable ? "Instale o NutriFlow como um aplicativo no seu dispositivo." : "No computador: ícone de instalar na barra de endereço. No Android: abra a versão em HTTPS e use o menu ⋮ → \\"Instalar app\\"." }}</p>
    <p v-if="!secure" class="mb-4 text-xs text-gray-500 dark:text-gray-400">No Android, a instalação exige HTTPS. Abrir pelo IP local em HTTP não habilita o app instalado.</p>
    <button v-if="installable" @click="install" class="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-medium text-white shadow-sm transition-all hover:bg-emerald-600">
      <Icon name="download" :size="16"/> Instalar agora
    </button>
  </div>

  <div class="rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 p-6">
    <h3 class="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100"><Icon name="database" :size="18" class="mr-2 inline-block align-middle"/>Dados</h3>
    <div class="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
      <button @click="downloadBackup" class="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-medium text-white shadow-sm transition-all hover:bg-emerald-600">
        <Icon name="download" :size="16"/> Baixar backup
      </button>
      <button @click="pickRestore" class="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-sm font-medium text-gray-700 transition-all hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800">
        <Icon name="refresh-ccw" :size="16"/> Restaurar backup
      </button>
      <input ref="restoreInput" type="file" accept="application/json,.json" class="hidden" @change="restoreFile"/>
      <button @click="switchProfile" class="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-sm font-medium text-gray-700 transition-all hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800">Trocar de perfil</button>
      <button @click="wipe" class="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-500 px-4 text-sm font-medium text-white transition-all hover:bg-red-600">
        <Icon name="trash-2" :size="16"/> Apagar tudo
      </button>
    </div>
    <p class="mt-3 text-xs text-gray-500 dark:text-gray-400">Seus dados ficam salvos neste navegador. O backup inclui perfis, refeições, água, peso, planejamento e compras.</p>
    <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">Guarde o arquivo de backup em um lugar seguro ou leve-o para outro dispositivo.</p>
  </div>
</div>`,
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
    template: `
<div class="flex min-h-[100dvh] items-center justify-center p-4 text-gray-900 dark:text-gray-100">
  <div class="w-full max-w-lg py-4">
    <div class="w-full">
      <div class="mb-8 text-center">
        <div data-nf-brand-target="onboarding" class="mx-auto mb-4 grid size-20 place-content-center rounded-3xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-5xl shadow-xl shadow-emerald-500/40 transition-transform duration-300 hover:animate-wiggle hover:scale-110" :class="{ 'animate-float': !bootSplash }">🥗</div>
        <h1 class="text-gradient text-4xl font-extrabold tracking-tight">NutriFlow</h1>
        <p class="mt-2 text-gray-500 dark:text-gray-400">Coma bem, todos os dias — sem complicação.</p>
        <button v-if="creating" @click="pickRestore" class="mt-3 cursor-pointer rounded-full border border-gray-200 bg-white/70 px-3 py-1.5 text-xs font-medium text-gray-500 shadow-sm transition-colors hover:border-emerald-400 hover:text-emerald-600 dark:border-gray-800 dark:bg-gray-900/70 dark:text-gray-400 dark:hover:border-emerald-600 dark:hover:text-emerald-400">Já tenho um backup</button>
        <input v-if="creating" ref="restoreInput" type="file" accept="application/json,.json" class="hidden" @change="restoreFile"/>
      </div>

      <div v-if="!creating" class="animate-fade-up rounded-2xl border border-gray-200 bg-white shadow-xl shadow-emerald-500/5 dark:border-gray-800 dark:bg-gray-900 p-6">
        <h2 class="mb-1 text-lg font-semibold">Quem está com fome? 😋</h2>
        <p class="mb-4 text-xs text-gray-500 dark:text-gray-400">Toque no <span class="font-bold">×</span> de um perfil para apagá-lo.</p>
        <div class="grid grid-cols-2 gap-3">
          <div v-for="u in users" :key="u.id" class="relative">
            <button @click="selectUser(u.id)" class="flex w-full cursor-pointer items-center gap-2.5 rounded-xl border border-gray-200 p-3 pr-8 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-400 hover:bg-emerald-50/50 hover:shadow-md dark:border-gray-800 dark:hover:border-emerald-600 dark:hover:bg-emerald-900/20 sm:gap-3 sm:p-4 sm:pr-10">
              <span class="text-2xl transition-transform duration-200 hover:scale-125 sm:text-3xl">{{ u.emoji }}</span>
              <span class="truncate text-sm font-medium sm:text-base">{{ u.name }}</span>
            </button>
            <button type="button" @click.stop="askDelete(u)" class="absolute right-1 top-1 grid size-7 cursor-pointer place-content-center rounded-full border border-gray-200 bg-white/90 text-gray-400 shadow-sm transition-all hover:border-red-300 hover:bg-red-50 hover:text-red-500 dark:border-gray-700 dark:bg-gray-900/90 dark:text-gray-500 dark:hover:border-red-900 dark:hover:bg-red-950/40 dark:hover:text-red-400" :aria-label="'Apagar perfil de ' + u.name" title="Apagar perfil">
              <Icon name="x" :size="13"/>
            </button>
          </div>
          <button @click="startCreating" class="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-gray-300 p-3 text-gray-500 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-400 hover:text-emerald-600 dark:border-gray-700 sm:p-4">
            <span class="text-2xl sm:text-3xl">＋</span>
            <span class="text-sm font-medium sm:text-base">Novo perfil</span>
          </button>
        </div>
      </div>

      <div v-else class="animate-fade-up d1 space-y-5 rounded-2xl border border-gray-200 bg-white shadow-xl shadow-emerald-500/5 dark:border-gray-800 dark:bg-gray-900 p-6">
        <h2 class="text-lg font-semibold">Criar seu perfil</h2>

        <div>
          <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Como podemos te chamar?</label>
          <input ref="nameInput" v-model="name" @keydown.enter="create" aria-label="Seu nome" placeholder="Seu nome" class="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-100 dark:placeholder:text-gray-500"/>
        </div>

        <div>
          <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Escolha seu avatar</label>
          <div class="grid grid-cols-8 gap-2">
            <button v-for="e in AE" :key="e" type="button" @click="emoji = e" class="grid h-10 cursor-pointer place-content-center rounded-xl border text-xl transition-all duration-200 hover:-translate-y-1 hover:bg-gray-50 active:scale-90 dark:hover:bg-gray-800" :class="emoji === e ? 'scale-110 border-emerald-500 bg-emerald-50 animate-pop-in dark:bg-emerald-900/30' : 'border-gray-200 dark:border-gray-800'">{{ e }}</button>
          </div>
        </div>

        <div>
          <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Meta diária de calorias</label>
          <div class="flex flex-wrap gap-2">
            <button v-for="p in presets" :key="p" @click="kcal = p" class="cursor-pointer rounded-full border px-4 py-1.5 text-sm font-medium transition-all" :class="kcal === p ? 'border-emerald-500 bg-emerald-500 text-white shadow-lg shadow-emerald-500/40 scale-105' : 'border-gray-200 text-gray-600 hover:-translate-y-0.5 hover:border-emerald-400 dark:border-gray-700 dark:text-gray-300'">{{ p }} kcal</button>
          </div>
        </div>

        <div class="animate-fade-up d2 grid grid-cols-3 gap-3 rounded-xl bg-gradient-to-r from-emerald-50 via-teal-50 to-sky-50 p-3 text-center text-xs text-gray-500 dark:from-emerald-900/20 dark:via-teal-900/15 dark:to-sky-900/20 dark:text-gray-400">
          <div><span class="block text-base font-bold text-emerald-600 dark:text-emerald-400">{{ protein }}g</span> Proteína</div>
          <div><span class="block text-base font-bold text-sky-600 dark:text-sky-400">{{ carbs }}g</span> Carbos</div>
          <div><span class="block text-base font-bold text-amber-600 dark:text-amber-400">{{ fat }}g</span> Gordura</div>
        </div>

        <div>
          <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Meta de água (copos por dia)</label>
          <input v-model.number="water" type="number" min="4" max="16" class="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-100"/>
        </div>

        <button @click="create" :disabled="!name.trim()" class="animate-fade-up d3 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 text-base font-semibold tracking-wide text-white shadow-sm transition-all hover:bg-emerald-600 hover:shadow-emerald-500/60 disabled:pointer-events-none disabled:opacity-50">Começar agora 🚀</button>
      </div>

      <div class="mt-6 flex justify-center gap-2">
        <button @click="setTheme('light')" class="cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium transition-all" :class="settings.theme === 'light' ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/40' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'">☀️ Claro</button>
        <button @click="setTheme('dark')" class="cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium transition-all" :class="settings.theme === 'dark' ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/40' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'">🌙 Escuro</button>
      </div>
    </div>
  </div>

  <div v-if="pendingDelete" class="fixed inset-0 z-50 grid place-items-center bg-gray-950/50 p-4 backdrop-blur-sm" @click.self="pendingDelete = null">
    <div class="animate-pop-in w-full max-w-xs rounded-2xl border border-gray-200 bg-white p-5 text-center shadow-2xl dark:border-gray-800 dark:bg-gray-900">
      <div class="mx-auto grid size-12 place-content-center rounded-2xl bg-red-50 text-2xl dark:bg-red-950/40">🗑️</div>
      <h3 class="mt-3 text-base font-bold text-gray-900 dark:text-gray-100">Apagar perfil?</h3>
      <p class="mt-1 text-sm leading-relaxed text-gray-500 dark:text-gray-400">
        O perfil <strong class="text-gray-700 dark:text-gray-300">{{ pendingDelete.name }}</strong> e todos os registros dele serão removidos. Não dá para desfazer.
      </p>
      <div class="mt-4 grid grid-cols-2 gap-2">
        <button @click="pendingDelete = null" class="h-10 cursor-pointer rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800">Cancelar</button>
        <button @click="removeUser" class="h-10 cursor-pointer rounded-xl bg-red-500 text-sm font-semibold text-white shadow-lg shadow-red-500/25 transition-colors hover:bg-red-600">Apagar</button>
      </div>
    </div>
  </div>
</div>`,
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
            emoji: "🍽️",
            title: "Refeições sem complicação",
            text: "Registre o que comeu em segundos e acompanhe calorias, proteínas, carboidratos e gorduras.",
            tile: "bg-emerald-50 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-300",
            glow: "from-emerald-400/25 to-teal-400/0",
          },
          {
            emoji: "💧",
            title: "Metas no seu ritmo",
            text: "Acompanhe água, calorias e a nota do seu dia com um olhar simples e sem cobrança.",
            tile: "bg-sky-50 text-sky-600 dark:bg-sky-400/10 dark:text-sky-300",
            glow: "from-sky-400/20 to-cyan-400/0",
          },
          {
            emoji: "📅",
            title: "Semana planejada",
            text: "Monte o planejamento das refeições e transforme suas escolhas em lista de compras.",
            tile: "bg-amber-50 text-amber-600 dark:bg-amber-400/10 dark:text-amber-300",
            glow: "from-amber-400/20 to-orange-400/0",
          },
          {
            emoji: "📈",
            title: "Evolução que dá orgulho",
            text: "Veja gráficos de peso, ofensiva e conquistas para perceber cada passo que você já deu.",
            tile: "bg-violet-50 text-violet-600 dark:bg-violet-400/10 dark:text-violet-300",
            glow: "from-violet-400/20 to-fuchsia-400/0",
          },
          {
            emoji: "🤖",
            title: "Assistente em prévia",
            text: "Receba ideias de refeições e respostas rápidas com a prévia da IA, sem sair do seu dia.",
            tile: "bg-teal-50 text-teal-600 dark:bg-teal-400/10 dark:text-teal-300",
            glow: "from-teal-400/20 to-emerald-400/0",
          },
          {
            emoji: "🛟",
            title: "Seus dados, suas regras",
            text: "Tudo fica no seu aparelho. Baixe um backup em um clique e restaure quando precisar.",
            tile: "bg-lime-50 text-lime-700 dark:bg-lime-400/10 dark:text-lime-300",
            glow: "from-lime-400/20 to-emerald-400/0",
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
    template: `
<main class="nf-welcome-scope relative min-h-[100dvh] overflow-hidden text-gray-900 dark:text-gray-100" :class="{ 'nf-welcome-ready': !bootSplash }" aria-labelledby="nf-welcome-title">
  <!-- cenário: auroras lentas, grade pontilhada e alimentos flutuando -->
  <div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
    <div class="nf-welcome-aurora nf-welcome-aurora-a"></div>
    <div class="nf-welcome-aurora nf-welcome-aurora-b"></div>
    <div class="nf-welcome-grid absolute inset-0"></div>
    <span class="nf-welcome-food nf-welcome-food-a">🥑</span>
    <span class="nf-welcome-food nf-welcome-food-b">🍋</span>
  </div>

  <div class="relative z-10 mx-auto flex min-h-[100dvh] w-full max-w-6xl flex-col px-4 pb-8 pt-5 sm:px-6 sm:pt-7 lg:px-8">
    <header class="nf-welcome-fade flex items-center justify-between gap-3" style="--nf-w-delay:.02s">
      <div class="flex min-w-0 items-center gap-2.5">
        <div data-nf-brand-target="welcome" class="grid size-11 shrink-0 place-content-center rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-2xl shadow-lg shadow-emerald-500/30">🥗</div>
        <div class="min-w-0 leading-tight">
          <p class="truncate text-sm font-extrabold tracking-tight">NutriFlow</p>
          <p class="mt-0.5 truncate text-[9px] font-semibold text-gray-500 dark:text-gray-400">nutrição leve, todo dia</p>
        </div>
      </div>
      <button type="button" @click="finish" class="shrink-0 cursor-pointer rounded-full border border-gray-200/80 bg-white/65 px-3.5 py-2 text-[11px] font-semibold text-gray-500 shadow-sm backdrop-blur transition-colors hover:border-emerald-300 hover:text-emerald-700 dark:border-white/10 dark:bg-white/5 dark:text-gray-400 dark:hover:border-emerald-500/40 dark:hover:text-emerald-300" aria-label="Pular boas-vindas e ir para o app">
        Pular <span aria-hidden="true">→</span>
      </button>
    </header>

    <div class="grid flex-1 items-center gap-8 py-7 sm:py-10 lg:grid-cols-[minmax(0,.92fr)_minmax(0,1.08fr)] lg:gap-12 lg:py-8">
      <section class="min-w-0">
        <div class="nf-welcome-rise nf-welcome-emblem relative mx-auto mb-6 grid size-40 place-items-center sm:size-44 lg:mx-0" style="--nf-w-delay:.12s" aria-hidden="true">
          <span class="nf-welcome-halo"></span>
          <span class="nf-welcome-orbit nf-welcome-orbit-a"></span>
          <span class="nf-welcome-orbit nf-welcome-orbit-b"></span>
          <span class="nf-welcome-spark nf-welcome-spark-a">✦</span>
          <span class="nf-welcome-spark nf-welcome-spark-b">✧</span>
          <div class="nf-welcome-avatar grid size-28 place-content-center rounded-[2rem] border border-white/90 bg-gradient-to-br from-white via-emerald-50 to-teal-50 text-6xl sm:size-32 sm:text-7xl dark:border-white/15 dark:from-gray-900 dark:via-emerald-950 dark:to-gray-950">{{ avatar }}</div>
          <span class="nf-welcome-floaty nf-welcome-floaty-a hidden sm:inline-flex"><span aria-hidden="true">🔥</span> no seu ritmo</span>
          <span class="nf-welcome-floaty nf-welcome-floaty-b hidden sm:inline-flex"><span aria-hidden="true">💧</span> hidratação</span>
        </div>

        <div class="text-center lg:text-left">
          <span class="nf-welcome-rise inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/85 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.17em] text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-400/10 dark:text-emerald-300" style="--nf-w-delay:.2s">
            <Icon name="check" :size="12"/> perfil criado
          </span>
          <h1 id="nf-welcome-title" class="nf-welcome-rise mt-4 break-words text-[2.15rem] font-black leading-[1.02] tracking-[-0.045em] sm:text-5xl lg:text-[3.35rem]" style="--nf-w-delay:.28s">
            Que bom ter você aqui, <span class="text-gradient">{{ displayName }}</span>.
          </h1>
          <p class="nf-welcome-rise mx-auto mt-4 max-w-md text-sm leading-relaxed text-gray-600 sm:text-[15px] lg:mx-0 dark:text-gray-300" style="--nf-w-delay:.36s">
            Você não precisa mudar tudo de uma vez. O NutriFlow organiza o essencial para você comer melhor, com mais leveza — <strong class="font-bold text-gray-800 dark:text-gray-100">um dia de cada vez.</strong>
          </p>

          <div class="nf-welcome-rise mt-5 flex flex-wrap justify-center gap-2 lg:justify-start" style="--nf-w-delay:.44s">
            <span v-if="calorieGoalText" class="inline-flex items-center gap-1.5 rounded-full border border-gray-200/80 bg-white/70 px-3 py-1.5 text-[11px] font-semibold text-gray-600 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/5 dark:text-gray-300">
              <span aria-hidden="true">🎯</span> <strong class="font-extrabold text-gray-800 dark:text-gray-100">{{ calorieGoalText }}</strong> kcal por dia
            </span>
            <span v-if="waterGoalText" class="inline-flex items-center gap-1.5 rounded-full border border-gray-200/80 bg-white/70 px-3 py-1.5 text-[11px] font-semibold text-gray-600 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/5 dark:text-gray-300">
              <span aria-hidden="true">💧</span> <strong class="font-extrabold text-gray-800 dark:text-gray-100">{{ waterGoalText }}</strong> copos por dia
            </span>
            <span class="inline-flex items-center gap-1.5 rounded-full border border-gray-200/80 bg-white/70 px-3 py-1.5 text-[11px] font-semibold text-gray-600 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/5 dark:text-gray-300">
              <span aria-hidden="true">🌱</span> no seu tempo
            </span>
          </div>

          <p class="nf-welcome-rise mx-auto mt-6 max-w-sm text-xs italic leading-relaxed text-gray-500 lg:mx-0 dark:text-gray-400" style="--nf-w-delay:.52s">
            “Pequenas escolhas, repetidas com carinho, viram grandes mudanças.”
          </p>
        </div>
      </section>

      <section class="min-w-0" aria-labelledby="nf-welcome-features-title">
        <div class="nf-welcome-rise mb-3 flex items-end justify-between gap-3" style="--nf-w-delay:.3s">
          <div>
            <p class="text-[9px] font-extrabold uppercase tracking-[0.24em] text-gray-500 dark:text-gray-400">dentro do app</p>
            <h2 id="nf-welcome-features-title" class="mt-1 text-lg font-bold tracking-tight sm:text-xl">O que espera por você</h2>
          </div>
          <span class="hidden shrink-0 rounded-full border border-gray-200/80 bg-white/65 px-3 py-1 text-[10px] font-semibold text-gray-500 shadow-sm backdrop-blur sm:inline-flex dark:border-white/10 dark:bg-white/5 dark:text-gray-400">tudo em um só lugar</span>
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
          <article v-for="(f, i) in features" :key="f.title" class="nf-welcome-card group relative overflow-hidden rounded-2xl border border-gray-200/80 bg-white/75 p-4 shadow-sm backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg dark:border-white/10 dark:bg-white/5 dark:hover:border-emerald-500/40" :style="{ '--nf-w-delay': (0.4 + i * 0.065) + 's' }">
            <span class="pointer-events-none absolute -right-6 -top-6 size-20 rounded-full bg-gradient-to-br opacity-60 blur-2xl transition-opacity duration-500 group-hover:opacity-100" :class="f.glow" aria-hidden="true"></span>
            <div class="relative flex items-start gap-3">
              <span class="grid size-9 shrink-0 place-content-center rounded-xl text-lg" :class="f.tile" aria-hidden="true">{{ f.emoji }}</span>
              <div class="min-w-0">
                <h3 class="text-[13px] font-extrabold leading-snug tracking-tight">{{ f.title }}</h3>
                <p class="mt-1 text-xs leading-relaxed text-gray-500 dark:text-gray-400">{{ f.text }}</p>
              </div>
            </div>
          </article>
        </div>
      </section>
    </div>

    <footer class="nf-welcome-rise mt-auto flex flex-col gap-4 border-t border-gray-200/70 pt-5 sm:flex-row sm:items-center sm:justify-between dark:border-white/10" style="--nf-w-delay:.86s">
      <div class="flex items-center justify-center gap-3 text-center sm:justify-start sm:text-left">
        <span class="hidden size-10 shrink-0 place-content-center rounded-2xl bg-emerald-50 text-xl sm:grid dark:bg-emerald-400/10" aria-hidden="true">🌱</span>
        <div>
          <p class="text-sm font-bold">Tudo pronto para começar.</p>
          <p class="mt-0.5 text-xs text-gray-500 dark:text-gray-400">Um dia de cada vez — no seu tempo.</p>
        </div>
      </div>
      <button type="button" @click="finish" class="nf-welcome-cta inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-6 text-sm font-extrabold tracking-wide text-white shadow-lg shadow-emerald-500/25 transition-all hover:bg-emerald-600 hover:shadow-emerald-500/40 active:scale-[.98] sm:w-auto">
        Começar minha jornada
        <Icon name="chevron-right" :size="17"/>
      </button>
    </footer>
  </div>
</main>`,
  };
})();
