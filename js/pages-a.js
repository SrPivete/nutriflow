/* ============================================================
   NutriFlow — Páginaas: Início, Refeições, Receitas (Vue 3)
   ============================================================ */
(function () {
  "use strict";
  window.Pages = window.Pages || {};
  const Pages = window.Pages;
  const CATS = Object.entries(CATEGORY_LABEL);

  /* ══════════════════════ INÍCIO (Dashboard) ══════════════════════ */
  Pages.DashboardPage = {
    name: "DashboardPage",
    setup() {
      return { S: Store, MT: MEAL_TYPES, ML: MEAL_LABELS, ME: MEAL_EMOJIS, QUICK: QUICK_ADD_IDS };
    },
    data() {
      const doy = Math.floor(
        (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
      );
      return {
        tipIdx: doy % TIPS.length,
        displayKcal: 0,
        displayMacros: { protein: 0, carbs: 0, fat: 0 },
        displayScore: 0,
        displayWater: 0,
        displayStreak: 0,
        expanded: null,
      };
    },
    watch: {
      "totals.kcal"(v) {
        if (!this._introLock) this.animateTo(v);
      },
      revealToken() {
        this.startReveal();
      },
      totals(t) {
        if (this._introLock) return;
        this.displayMacros = {
          protein: Math.max(0, Math.round(t.protein)),
          carbs: Math.max(0, Math.round(t.carbs)),
          fat: Math.max(0, Math.round(t.fat)),
        };
      },
      "score.score"(v) {
        if (!this._introLock) this.displayScore = Math.max(0, Math.round(v));
      },
      waterNow(v) {
        if (!this._introLock) this.displayWater = Math.max(0, Math.round(v));
      },
      streak(v) {
        if (!this._introLock) this.displayStreak = Math.max(0, Math.round(v));
      },
    },
    mounted() {
      const self = this;
      this._tipTimer = setInterval(function () {
        if (document.hidden) return; // aba em segundo plano: não troca
        self.nextTip();
      }, 7000); // dica gira sozinha a cada ~7s
      /* Ao voltar de outra tela, a dashboard também se desenha. Quando a
         splash ainda está no ar, o revealToken cuida disso no momento certo. */
      if (!Store.state.bootSplash) {
        this.$nextTick(function () { self.startReveal(); });
      }
    },
    beforeUnmount() {
      clearInterval(this._tipTimer);
      clearTimeout(this._revealTimer);
      if (this._raf) cancelAnimationFrame(this._raf);
      if (this._introRaf) cancelAnimationFrame(this._introRaf);
    },
    computed: {
      revealToken() { return Store.state.revealToken; },
      user() { return Store.user(); },
      entries() { return Store.todayEntries(); },
      totals() { return Store.sumEntries(Store.todayEntries()); },
      streak() { return Store.computeStreak(); },
      score() { return Store.dayScore(); },
      waterNow() { return Store.waterToday(); },
      tip() { return TIPS[this.tipIdx]; },
      remaining() { return Math.max(0, this.user.calorieGoal - this.displayKcal); },
      C() { return 2 * Math.PI * 66; },
      pct() {
        return this.user.calorieGoal > 0 ? Math.min(1, this.displayKcal / this.user.calorieGoal) : 0;
      },
      macroCards() {
        const t = this.totals, u = this.user;
        return [
          { id: "protein", label: "Proteína", emoji: "💪", value: t.protein, goal: u.proteinGoal, bar: "bg-sky-500" },
          { id: "carbs", label: "Carboidratos", emoji: "🌾", value: t.carbs, goal: u.carbsGoal, bar: "bg-amber-500" },
          { id: "fat", label: "Gorduras", emoji: "🥑", value: t.fat, goal: u.fatGoal, bar: "bg-rose-500" },
        ];
      },
      expandedGoal() {
        if (!this.expanded) return 0;
        return this.expanded === "kcal" ? this.user.calorieGoal : this.user[this.expanded + "Goal"];
      },
      series() {
        if (!this.expanded) return [];
        const u = this.user;
        const metric = this.expanded;
        const out = [];
        for (let i = 6; i >= 0; i--) {
          const d = Store.addDays(new Date(), -i);
          const key = Store.dateKey(d);
          let v = 0;
          Store.state.entries.forEach(function (e) {
            if (e.userId === u.id && e.date === key) {
              if (metric === "kcal") v += e.kcal * e.qty;
              else if (metric === "protein") v += e.protein * e.qty;
              else if (metric === "carbs") v += e.carbs * e.qty;
              else v += e.fat * e.qty;
            }
          });
          out.push({ day: "DSTQQSS"[d.getDay()], value: v, full: d.toLocaleDateString("pt-BR", { weekday: "long" }) });
        }
        return out;
      },
      /* ── "Ação do momento": o app guia com a PRÓXIMA coisa útil ── */
      nextAction() {
        const u = this.user, t = this.totals;
        if (!u) return null;
        if (!this.entries.length) {
          return {
            emoji: "🥐", tint: "emerald",
            text: "O dia ainda está em branco. Registra a primeira refeição — o resto o app calcula sozinho.",
            cta: "Registrar agora", go: "meals",
          };
        }
        const rest = Math.round(u.calorieGoal - t.kcal);
        if (rest < 0) {
          return {
            emoji: "🌤️", tint: "rose",
            text: "Hoje passou " + (-rest) + " kcal da meta. Sem drama: amanhã é um novo dia, e o progresso é a soma dele.",
            cta: "Ver evolução", go: "stats",
          };
        }
        if (rest <= u.calorieGoal * 0.08) {
          return {
            emoji: "🎯", tint: "amber",
            text: "Você chegou a " + rest + " kcal da meta com precisão de chef. Dia calibrado!",
            cta: "Ver refeições", go: "meals",
          };
        }
        if (this.waterNow < u.waterGoal) {
          return {
            emoji: "💧", tint: "sky",
            text: "Faltam " + (u.waterGoal - this.waterNow) + " copinho" + (u.waterGoal - this.waterNow > 1 ? "s" : "") + " de água para fechar a hidratação do dia.",
            cta: "Beber 1 copo", act: "water",
          };
        }
        return {
          emoji: "✨", tint: "emerald",
          text: "Calorias, água e hábitos em ordem. Semana repleta de dias como hoje = resultado real.",
          cta: "Ver evolução", go: "stats",
        };
      },
      ctaStyle() {
        const a = this.nextAction;
        if (!a) return { box: "", ico: "", btn: "" };
        const map = {
          emerald: {
            box: "border-emerald-300/70 bg-emerald-50/60 dark:border-emerald-800/70 dark:bg-emerald-900/10",
            ico: "bg-emerald-100 dark:bg-emerald-900/40",
            btn: "bg-emerald-500 hover:bg-emerald-600",
          },
          rose: {
            box: "border-rose-300/70 bg-rose-50/60 dark:border-rose-800/70 dark:bg-rose-900/10",
            ico: "bg-rose-100 dark:bg-rose-900/40",
            btn: "bg-rose-500 hover:bg-rose-600",
          },
          amber: {
            box: "border-amber-300/70 bg-amber-50/60 dark:border-amber-800/70 dark:bg-amber-900/10",
            ico: "bg-amber-100 dark:bg-amber-900/40",
            btn: "bg-amber-500 hover:bg-amber-600",
          },
          sky: {
            box: "border-sky-300/70 bg-sky-50/60 dark:border-sky-800/70 dark:bg-sky-900/10",
            ico: "bg-sky-100 dark:bg-sky-900/40",
            btn: "bg-sky-600 hover:bg-sky-700",
          },
        };
        return map[a.tint] || map.emerald;
      },
      /* ── Linha do dia (debates com estado real, não frase fixa) ── */
      dayLine() {
        const u = this.user;
        if (!u) return "";
        if (!this.entries.length) return "dia novo, meta fresca — vamos começar?";
        const rest = Math.round(u.calorieGoal - this.totals.kcal);
        if (rest > 50) return rest + " kcal livres até a meta";
        if (rest >= -5) return "meta de calorias no ponto exato!";
        return "calorias da meta batidas hoje 🎉";
      },
      cups() {
        const g = this.user.waterGoal;
        return Array.from({ length: g }, function (_, i) { return i + 1; });
      },
    },
    methods: {
      animateTo(target) {
        if (this._raf) cancelAnimationFrame(this._raf);
        const start = this.displayKcal;
        if (start === Math.round(target)) { this.displayKcal = Math.round(target); return; }
        const t0 = performance.now();
        const dur = 600;
        const self = this;
        function step(t) {
          const p = Math.min(1, (t - t0) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          self.displayKcal = Math.round(start + (target - start) * eased);
          if (p < 1) self._raf = requestAnimationFrame(step);
          else self._raf = null;
        }
        this._raf = requestAnimationFrame(step);
      },
      applyFinalValues() {
        this.displayKcal = Math.max(0, Math.round(this.totals.kcal));
        this.displayMacros = {
          protein: Math.max(0, Math.round(this.totals.protein)),
          carbs: Math.max(0, Math.round(this.totals.carbs)),
          fat: Math.max(0, Math.round(this.totals.fat)),
        };
        this.displayScore = Math.max(0, Math.round(this.score.score));
        this.displayWater = Math.max(0, Math.round(this.waterNow));
        this.displayStreak = Math.max(0, Math.round(this.streak));
      },
      startReveal() {
        const self = this;
        clearTimeout(this._revealTimer);
        if (this._introRaf) cancelAnimationFrame(this._introRaf);
        if (this._raf) cancelAnimationFrame(this._raf);
        this._introRaf = 0;
        this._raf = 0;
        this._introLock = true;
        this.displayKcal = 0;
        this.displayMacros = { protein: 0, carbs: 0, fat: 0 };
        this.displayScore = 0;
        this.displayWater = 0;
        this.displayStreak = 0;
        const reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
        if (reduce) {
          this.applyFinalValues();
          this._introLock = false;
          return;
        }
        this._revealTimer = setTimeout(function () { self.runCounts(); }, 260);
      },
      runCounts() {
        const self = this;
        if (this._introRaf) cancelAnimationFrame(this._introRaf);
        this._introLock = true;
        const specs = [
          { set(v) { self.displayKcal = v; }, target: Math.round(this.totals.kcal), delay: 0, dur: 900 },
          { set(v) { self.displayMacros.protein = v; }, target: Math.round(this.totals.protein), delay: 90, dur: 780 },
          { set(v) { self.displayMacros.carbs = v; }, target: Math.round(this.totals.carbs), delay: 150, dur: 780 },
          { set(v) { self.displayMacros.fat = v; }, target: Math.round(this.totals.fat), delay: 210, dur: 780 },
          { set(v) { self.displayScore = v; }, target: Math.round(this.score.score), delay: 260, dur: 820 },
          { set(v) { self.displayWater = v; }, target: Math.round(this.waterNow), delay: 330, dur: 760 },
          { set(v) { self.displayStreak = v; }, target: Math.round(this.streak), delay: 390, dur: 760 },
        ];
        const t0 = performance.now();
        function frame(now) {
          let done = true;
          for (let i = 0; i < specs.length; i++) {
            const s = specs[i];
            const p = Math.max(0, Math.min(1, (now - t0 - s.delay) / s.dur));
            const eased = 1 - Math.pow(1 - p, 5);
            s.set(Math.round(s.target * eased));
            if (p < 1) done = false;
          }
          if (!done) {
            self._introRaf = requestAnimationFrame(frame);
          } else {
            self._introRaf = 0;
            self.applyFinalValues();
            self._introLock = false;
          }
        }
        this._introRaf = requestAnimationFrame(frame);
      },
      nextTip() { this.tipIdx = (this.tipIdx + 1) % TIPS.length; },
      toggleChart(k) {
        this.expanded = this.expanded === k ? null : k;
      },
      foodOf(id) { return foodById(id); },
      byMeal(mt) {
        return this.entries.filter(function (e) { return e.mealType === mt; });
      },
      mealTotal(mt) {
        return this.byMeal(mt).reduce(function (s, e) { return s + e.kcal * e.qty; }, 0);
      },
      quickAdd(id) {
        Store.quickAddFood(id); /* lógica única no Store (busca universal reusa) */
      },
      nav(page) { Store.state.page = page; },
      waterClick(i) {
        Store.waterSet(i === this.waterNow ? i - 1 : i);
      },
      doAction() {
        const a = this.nextAction;
        if (!a) return;
        if (a.act === "water") {
          Store.waterSet(Store.waterToday() + 1); /* pode disparar o confete! */
        } else if (a.go) {
          Store.state.page = a.go;
        }
      },
    },
    template: `
<div class="nf-dash-root space-y-6">
  <div>
    <h2 class="nf-dash-greet text-2xl font-bold md:text-3xl">{{ S.greeting() }}, {{ user.name.split(" ")[0] }}!</h2>
    <p class="nf-dash-sub mt-1 text-sm text-gray-600 dark:text-gray-400">{{ S.formatDatePT() }} · <span class="font-medium text-gray-600 dark:text-gray-300">{{ dayLine }}</span></p>
  </div>

  <!-- Ação do momento: o que fazer AGORA, com um toque -->
  <div v-if="nextAction" class="nf-dash-item flex items-center gap-3 rounded-2xl border p-3.5 pr-3 animate-fade-up d1" style="--nf-delay:.14s" :class="ctaStyle.box">
    <span class="grid size-10 shrink-0 place-content-center rounded-xl text-xl" :class="ctaStyle.ico">{{ nextAction.emoji }}</span>
    <p class="min-w-0 flex-1 text-sm text-gray-700 dark:text-gray-300">{{ nextAction.text }}</p>
    <button @click="doAction" class="nf-draw-btn shrink-0 cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:-translate-y-0.5 active:scale-95" style="--nf-delay:.38s" :class="ctaStyle.btn">{{ nextAction.cta }}</button>
  </div>

  <p class="nf-dash-label text-[10px] font-semibold text-gray-600 dark:text-gray-400" style="--nf-delay:.18s">Progresso de hoje</p>

  <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
    <div @click="toggleChart('kcal')" @keydown.enter.prevent="toggleChart('kcal')" @keydown.space.prevent="toggleChart('kcal')" role="button" tabindex="0" title="Clique para ver a semana" class="nf-dash-item nf-dash-card animate-fade-up cursor-pointer rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-emerald-500/10 sm:col-span-2 dark:border-gray-800 dark:bg-gray-900" style="--nf-delay:.22s" :class="S.state.highlightCard === 'kcal' ? 'nf-highlight' : ''">
      <div class="flex items-center gap-4">
        <div class="relative grid shrink-0 place-items-center">
          <svg width="130" height="130" viewBox="0 0 160 160" class="-rotate-90">
            <circle cx="80" cy="80" r="66" fill="none" stroke-width="12" class="stroke-gray-100 dark:stroke-gray-800"></circle>
            <circle cx="80" cy="80" r="66" fill="none" stroke-width="12" stroke-linecap="round" class="transition-all duration-700" :class="totals.kcal > user.calorieGoal ? 'stroke-amber-400 nf-glow-amber' : 'stroke-emerald-500 nf-glow'" :stroke-dasharray="C" :stroke-dashoffset="C * (1 - pct)"></circle>
          </svg>
          <div class="absolute text-center">
            <span class="nf-num block text-2xl tabular-nums">{{ displayKcal }}</span>
            <span class="text-xs text-gray-600 dark:text-gray-400">de {{ user.calorieGoal }} kcal</span>
          </div>
        </div>
        <div>
          <p class="text-sm font-medium text-gray-600 dark:text-gray-400">🔥 Calorias</p>
          <p class="mt-1 text-sm text-gray-600 dark:text-gray-400">
            {{ totals.kcal > user.calorieGoal ? Math.round(totals.kcal - user.calorieGoal) + " kcal acima" : remaining + " kcal restantes" }}
          </p>
          <p class="mt-3 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            {{ streak > 0 ? (streak === 1 ? "1 dia seguido" : streak + " dias seguidos") : "Comece hoje!" }}
          </p>
        </div>
        <span class="ml-auto self-start text-gray-300 transition-colors group-hover:text-emerald-400 dark:text-gray-600"><Icon name="bar-chart-3" :size="16"/></span>
      </div>
      <div v-if="expanded === 'kcal'" @click.stop class="animate-fade-up mt-4 border-t border-gray-100 pt-3 dark:border-gray-800">
        <div class="flex h-20 items-end gap-2">
          <div v-for="(s, i) in series" :key="i" class="flex h-full flex-1 flex-col" :title="s.full + ' · ' + Math.round(s.value) + ' kcal'">
            <div class="flex flex-1 items-end">
              <div class="w-full rounded-t-md transition-all duration-500" :class="s.value > expandedGoal ? 'bg-amber-400' : 'bg-emerald-500'" :style="{ height: Math.max(6, Math.min(100, expandedGoal ? (s.value / expandedGoal) * 100 : 0)) + '%' }"></div>
            </div>
            <span class="mt-1 text-center text-[9px] font-medium text-gray-400">{{ s.day }}</span>
          </div>
        </div>
        <p class="mt-1 text-[10px] text-gray-400">últimos 7 dias · meta {{ expandedGoal }} kcal · barras laranja passaram da meta</p>
      </div>
    </div>

    <div v-for="(m, idx) in macroCards" :key="m.label" @click="toggleChart(m.id)" @keydown.enter.prevent="toggleChart(m.id)" @keydown.space.prevent="toggleChart(m.id)" role="button" tabindex="0" :title="'Clique para ver a semana de ' + m.label.toLowerCase()" class="nf-dash-item nf-dash-card flex flex-col justify-center animate-fade-up cursor-pointer rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900" :class="'d' + (idx + 2)" :style="{ '--nf-delay': (0.26 + idx * 0.06) + 's' }">
      <div class="mb-3 flex items-center justify-between">
        <span class="text-sm font-medium text-gray-600 dark:text-gray-400">{{ m.emoji }} {{ m.label }}</span>
        <span class="text-xs text-gray-600 dark:text-gray-400">{{ Math.round(displayMacros[m.id]) }}/{{ m.goal }}g</span>
      </div>
      <div class="h-2 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
        <div class="h-full rounded-full transition-all duration-500" :class="m.bar" :style="{ width: Math.min(100, m.goal ? (displayMacros[m.id] / m.goal) * 100 : 0) + '%' }"></div>
      </div>
      <p class="mt-2 text-xs text-gray-600 dark:text-gray-400">{{ Math.max(0, Math.round(m.goal - displayMacros[m.id])) }}g restantes</p>
      <div v-if="expanded === m.id" @click.stop class="animate-fade-up mt-3 border-t border-gray-100 pt-3 dark:border-gray-800">
        <div class="flex h-16 items-end gap-2">
          <div v-for="(s, i) in series" :key="i" class="flex h-full flex-1 flex-col" :title="s.full + ' · ' + Math.round(s.value) + 'g'">
            <div class="flex flex-1 items-end">
              <div class="w-full rounded-t-md transition-all duration-500" :class="s.value > m.goal ? 'bg-amber-400' : m.bar" :style="{ height: Math.max(6, Math.min(100, m.goal ? (s.value / m.goal) * 100 : 0)) + '%' }"></div>
            </div>
            <span class="mt-1 text-center text-[9px] font-medium text-gray-400">{{ s.day }}</span>
          </div>
        </div>
        <p class="mt-1 text-[10px] text-gray-400">últimos 7 dias · meta {{ m.goal }}g · barras laranja passaram da meta</p>
      </div>
    </div>
  </div>

  <div class="nf-dash-item nf-dash-card rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 flex items-center gap-4 p-5 transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-lg animate-fade-up d3" style="--nf-delay:.44s">
    <span class="grid size-12 shrink-0 place-content-center rounded-xl bg-emerald-50 text-2xl dark:bg-emerald-900/30">{{ tip.emoji }}</span>
    <div class="min-w-0 flex-1">
      <p class="text-xs font-semibold text-emerald-700 dark:text-emerald-400">Dica do dia · {{ tip.tag }}</p>
      <p :key="tipIdx" class="animate-fade-up text-sm text-gray-700 dark:text-gray-300">{{ tip.text }}</p>
    </div>
    <button @click="nextTip" class="inline-flex h-10 w-10 cursor-pointer items-center justify-center gap-2 rounded-xl text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100" aria-label="Outra dica" title="Ver outra dica">
      <Icon name="shuffle" :size="16"/>
    </button>
  </div>

  <p class="nf-dash-label text-[10px] font-semibold text-gray-600 dark:text-gray-400" style="--nf-delay:.48s">O seu dia</p>

  <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
    <div class="nf-dash-item nf-dash-card rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 p-6 lg:col-span-2 transition-shadow duration-300 hover:shadow-lg animate-fade-up d4" style="--nf-delay:.52s">
      <div class="mb-5 flex items-center justify-between">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100">Refeições de hoje</h3>
        <button @click="nav('meals')" class="nf-draw-btn inline-flex h-8 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-50 px-3 text-xs font-medium text-emerald-700 transition-colors duration-200 hover:bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-300 dark:hover:bg-emerald-900/50" style="--nf-delay:.68s">
          <Icon name="plus" :size="16"/> Adicionar
        </button>
      </div>

      <div v-if="entries.length === 0" class="grid place-items-center rounded-xl border border-dashed border-gray-200 py-10 text-center dark:border-gray-800">
        <span class="animate-float text-4xl">🍽️</span>
        <p class="mt-3 text-sm font-medium text-gray-600 dark:text-gray-300">Nenhuma refeição registrada hoje</p>
        <p class="mb-4 text-xs text-gray-400">Toque em um atalho abaixo ou adicione sua primeira refeição</p>
        <button @click="nav('meals')" class="nf-draw-btn inline-flex h-8 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-500 px-3 text-xs font-medium text-white shadow-sm transition-all hover:bg-emerald-600" style="--nf-delay:.74s">
          <Icon name="utensils-crossed" :size="16"/> Registrar refeição
        </button>
        <button @click="nav('recipes')" class="mt-2 inline-flex h-6 cursor-pointer items-center gap-1 text-xs font-medium text-gray-400 underline-offset-4 transition-colors hover:text-emerald-600 hover:underline dark:text-gray-500 dark:hover:text-emerald-400">
          🥗 sem ideia? inspire-se nas Receitas
        </button>
      </div>
      <div v-else>
        <div v-for="mt in MT" :key="mt">
          <template v-if="byMeal(mt).length > 0">
            <div class="mb-5 last:mb-0">
              <div class="mb-2 flex items-center justify-between">
                <span class="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                  <span>{{ ME[mt] }}</span> {{ ML[mt] }}
                </span>
                <span class="text-xs font-medium text-gray-400">{{ Math.round(mealTotal(mt)) }} kcal</span>
              </div>
              <div class="space-y-1.5">
                <div v-for="e in byMeal(mt)" :key="e.id" class="flex items-center gap-3 rounded-xl bg-gray-50 px-3 py-2 transition-colors hover:bg-gray-100 dark:bg-gray-800/60 dark:hover:bg-gray-800">
                  <span class="text-xl">{{ e.emoji }}</span>
                  <div class="min-w-0 flex-1">
                    <p class="truncate text-sm font-medium text-gray-900 dark:text-gray-100">{{ e.name }}</p>
                    <p class="text-xs text-gray-600 dark:text-gray-400">{{ e.qty }}× porção · {{ e.time }}</p>
                  </div>
                  <span class="text-sm font-semibold text-gray-600 dark:text-gray-300">{{ Math.round(e.kcal * e.qty) }}</span>
                  <button @click="S.removeEntry(e.id)" class="-m-1 cursor-pointer p-1 text-gray-500 transition-colors hover:text-red-500 dark:text-gray-400" aria-label="Remover refeição">
                    <Icon name="trash-2" :size="16"/>
                  </button>
                </div>
              </div>
            </div>
          </template>
        </div>
      </div>

      <div class="mt-6 border-t border-gray-100 pt-4 dark:border-gray-800">
        <p class="mb-2 text-xs font-medium text-gray-600 dark:text-gray-400">Adicionar rápido agora <span class="nf-touch-hint normal-case tracking-normal text-gray-600 dark:text-gray-400">· arraste o dedo</span></p>
        <div class="nf-scroll-row -mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-1 md:flex-wrap md:overflow-visible md:snap-none">
          <button v-for="(id, i) in QUICK" :key="id" @click="quickAdd(id)" class="nf-chip flex shrink-0 snap-start cursor-pointer items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 transition-all hover:border-emerald-400 hover:bg-emerald-50 active:scale-95 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300 dark:hover:border-emerald-600 dark:hover:bg-emerald-900/20" :style="{ '--nf-i': i }">
            <span class="text-base">{{ foodOf(id).emoji }}</span> {{ foodOf(id).name }}
          </button>
        </div>
      </div>
    </div>

    <div class="space-y-6">
      <div class="nf-dash-item nf-dash-card rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg animate-fade-up d5" style="--nf-delay:.58s">
        <h3 class="mb-3 text-base font-semibold text-gray-900 dark:text-gray-100"><Icon name="star" :size="16" class="mr-1.5 inline-block align-middle text-amber-600 dark:text-amber-400"/>Nota do dia</h3>
        <div class="flex items-end gap-2">
          <span class="nf-num text-4xl" :class="score.color">{{ Math.round(displayScore) }}</span>
          <span class="pb-1 text-sm text-gray-400">/100</span>
        </div>
        <p class="mt-1 text-sm font-medium text-gray-600 dark:text-gray-300">{{ score.message }}</p>
        <div class="mt-4 space-y-2">
          <div v-for="p in score.parts" :key="p.label" class="flex items-center justify-between text-xs">
            <span :class="p.ok ? 'font-medium text-emerald-600 dark:text-emerald-400' : 'text-gray-400'">{{ p.ok ? "✓" : "○" }} {{ p.label }}</span>
            <span class="text-gray-400">{{ p.pts }}/{{ p.max }}</span>
          </div>
        </div>
      </div>

      <div class="nf-dash-item nf-dash-card rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg animate-fade-up d6" style="--nf-delay:.64s" :class="S.state.highlightCard === 'water' ? 'nf-highlight' : ''">
        <div class="mb-3 flex items-center justify-between">
          <h3 class="text-base font-semibold text-gray-900 dark:text-gray-100"><Icon name="droplet" :size="16" class="mr-1.5 inline-block align-middle text-sky-600 dark:text-sky-400"/>Água</h3>
          <span class="text-xs text-gray-600 dark:text-gray-400">{{ Math.round(displayWater) }}/{{ user.waterGoal }} copos</span>
        </div>
        <div class="grid grid-cols-8 gap-1">
          <button v-for="(i, idx) in cups" :key="i" @click="waterClick(i)" class="nf-chip cursor-pointer text-xl transition-transform active:scale-150" :style="{ '--nf-i': idx }" :class="i <= waterNow ? 'opacity-100' : 'opacity-25 grayscale'" :aria-label="'Copos: ' + i">💧</button>
        </div>
        <p class="mt-3 text-xs text-gray-400">Toque nos copinhos para marcar seu consumo</p>
      </div>

      <div class="nf-dash-item nf-dash-card rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg animate-fade-up d7" style="--nf-delay:.7s">
        <h3 class="mb-3 text-base font-semibold text-gray-900 dark:text-gray-100"><Icon name="flame" :size="16" class="mr-1.5 inline-block align-middle text-amber-600 dark:text-amber-400"/>Ofensiva</h3>
        <div class="flex items-end gap-2">
          <span class="nf-num text-4xl text-gradient">{{ Math.round(displayStreak) }}</span>
          <span class="pb-1 text-sm text-gray-600 dark:text-gray-400">{{ streak === 1 ? "dia seguido" : "dias seguidos" }} comendo bem</span>
        </div>
        <div class="mt-4 h-2 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
          <div class="h-full rounded-full bg-emerald-500 transition-all duration-500" :style="{ width: Math.min(100, (displayStreak / Math.max(7, displayStreak)) * 100) + '%' }"></div>
        </div>
        <p class="mt-2 text-xs text-gray-400">Meta da semana: 7 dias seguidos 💚</p>
      </div>
    </div>
  </div>
</div>`,
  };

  /* ══════════════════════ REFEIÇÕES ══════════════════════ */
  Pages.MealsPage = {
    name: "MealsPage",
    setup() { return { S: Store, MT: MEAL_TYPES, ML: MEAL_LABELS, ME: MEAL_EMOJIS, CATS: CATS }; },
    data() {
      return { view: "catalog", lastSaved: null, catalogScroll: 0 };
    },
    computed: {
      user() { return Store.user(); },
      entries() { return Store.todayEntries(); },
      foods() {
        const q = Store.state.query.trim().toLowerCase();
        const cat = Store.state.cat;
        return FOODS.filter(function (f) {
          return (cat === "todos" || f.category === cat) &&
            (q === "" || f.name.toLowerCase().indexOf(q) !== -1);
        });
      },
      cartItems() { return Store.cartItems(); },
      cartTotals() { return Store.cartTotals(); },
      cartCount() { return this.cartTotals.portions; },
      todayKcal() {
        return this.entries.reduce(function (s, e) { return s + e.kcal * e.qty; }, 0);
      },
      suggestedMeal() { return Store.mealForNow(); },
    },
    methods: {
      qtyOf(f) { return Store.cartQty(f.id); },
      inc(f) { Store.cartChangeQty(f.id, 1); },
      dec(f) { Store.cartChangeQty(f.id, -1); },
      setCartQty(it, delta) { Store.cartChangeQty(it.food.id, delta); },
      removeItem(it) { Store.cartSetQty(it.food.id, 0); },
      clearCart() {
        Store.cartClear();
        Store.showToast("Carrinho esvaziado 🧺");
      },
      openCart() {
        this.catalogScroll = window.scrollY;
        this.view = "cart";
        this.scrollTop();
      },
      backToCatalog() {
        const self = this;
        this.view = "catalog";
        this.$nextTick(function () {
          window.scrollTo({ top: self.catalogScroll || 0, behavior: "auto" });
        });
      },
      confirmCart() {
        const saved = Store.checkoutCart(Store.state.meal);
        if (!saved) return;
        this.lastSaved = saved;
        this.view = "done";
        this.scrollTop();
      },
      startNew() {
        this.lastSaved = null;
        this.view = "catalog";
        Store.state.meal = Store.mealForNow();
        this.catalogScroll = 0;
        this.scrollTop();
      },
      goToday() {
        this.lastSaved = null;
        this.view = "catalog";
        this.$nextTick(function () {
          const el = document.getElementById("registros-hoje");
          if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      },
      scrollTop() {
        window.scrollTo({ top: 0, behavior: "smooth" });
      },
      byMeal(mt) { return this.entries.filter(function (e) { return e.mealType === mt; }); },
      mealTotal(mt) { return this.byMeal(mt).reduce(function (s, e) { return s + e.kcal * e.qty; }, 0); },
    },
    template: `
<!-- ══════════ 1. CATÁLOGO (montar o carrinho) ══════════ -->
<div v-if="view === 'catalog'" class="space-y-6">
  <div class="flex flex-wrap items-end justify-between gap-3">
    <div>
      <h2 class="text-xl font-bold text-gray-900 dark:text-gray-100"><Icon name="utensils-crossed" :size="20" class="mr-2 inline-block align-middle"/>Monte sua refeição</h2>
      <p class="mt-1 text-sm text-gray-600 dark:text-gray-400">Use os botões − e + para escolher as porções. Depois revise tudo no carrinho e confirme.</p>
    </div>
    <button @click="openCart" class="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 text-sm font-medium text-gray-700 shadow-sm transition-all hover:border-emerald-400 hover:text-emerald-700 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:border-emerald-600 dark:hover:text-emerald-300" aria-label="Abrir carrinho da refeição">
      <Icon name="shopping-cart" :size="16"/>
      Carrinho
      <span v-if="cartCount > 0" class="grid min-w-5 animate-pop-in place-content-center rounded-full bg-emerald-500 px-1.5 py-0.5 text-[10px] font-bold text-white">{{ cartCount }}</span>
    </button>
  </div>

  <div>
    <p class="mb-2 text-xs font-semibold text-gray-600 dark:text-gray-400">Onde essa refeição vai entrar?</p>
    <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
      <button v-for="mt in MT" :key="mt" @click="S.state.meal = mt" class="flex cursor-pointer flex-col items-start gap-0.5 rounded-xl border px-3 py-2.5 text-left transition-all" :class="S.state.meal === mt ? 'border-emerald-500 bg-emerald-500 text-white shadow-lg shadow-emerald-500/30 scale-[1.03]' : 'border-gray-200 bg-white text-gray-600 hover:border-emerald-400 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300 dark:hover:border-emerald-600'">
        <span class="flex items-center gap-2 text-sm font-semibold"><span class="text-base">{{ ME[mt] }}</span> {{ ML[mt] }}</span>
        <span class="text-[11px] font-medium" :class="S.state.meal === mt ? 'text-white/80' : 'text-gray-600 dark:text-gray-400'">{{ mealTotal(mt) > 0 ? Math.round(mealTotal(mt)) + ' kcal hoje' : 'Ainda sem registros' }}</span>
      </button>
    </div>
  </div>

  <div class="rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 p-4">
    <div class="relative">
      <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><Icon name="search" :size="16"/></span>
      <input v-model="S.state.query" aria-label="Buscar alimento" placeholder="Buscar alimento… ex.: banana, frango, aveia" class="h-10 w-full rounded-xl border border-gray-200 bg-white pl-9 pr-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-100 dark:placeholder:text-gray-500"/>
    </div>
    <div class="mt-3 flex flex-wrap gap-2">
      <button @click="S.state.cat = 'todos'" class="cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors" :class="S.state.cat === 'todos' ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-gray-200 text-gray-600 hover:border-emerald-400 dark:border-gray-800 dark:text-gray-300'">Todos</button>
      <button v-for="c in CATS" :key="c[0]" @click="S.state.cat = c[0]" class="cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors" :class="S.state.cat === c[0] ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-gray-200 text-gray-600 hover:border-emerald-400 dark:border-gray-800 dark:text-gray-300'">{{ c[1] }}</button>
    </div>
  </div>

  <div class="animate-fade-up grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
    <div v-for="f in foods" :key="f.id" class="group relative flex flex-col rounded-2xl border p-4 transition-all duration-200" :class="qtyOf(f) > 0 ? 'border-emerald-500 bg-emerald-50/60 shadow-md shadow-emerald-500/10 dark:border-emerald-600 dark:bg-emerald-900/20' : 'border-gray-200 bg-white hover:-translate-y-1 hover:border-emerald-400 hover:shadow-xl hover:shadow-emerald-500/10 dark:border-gray-800 dark:bg-gray-900 dark:hover:border-emerald-600'">
      <div class="mb-2 flex items-start justify-between gap-2">
        <span class="text-3xl transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">{{ f.emoji }}</span>
        <span v-if="qtyOf(f) > 0" :key="qtyOf(f)" class="inline-flex animate-pop-in items-center rounded-full bg-emerald-500 px-2 py-0.5 text-[11px] font-bold text-white shadow-sm">{{ qtyOf(f) }}×</span>
      </div>
      <p class="truncate text-sm font-semibold text-gray-900 dark:text-gray-100">{{ f.name }}</p>
      <p class="truncate text-xs text-gray-400">{{ f.portion }}</p>
      <span class="mt-2 inline-block w-fit rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">{{ f.kcal }} kcal</span>
      <div class="mt-auto flex items-center justify-between gap-2 border-t border-gray-100 pt-3 dark:border-gray-800">
        <span class="text-[11px] font-medium text-gray-400">Porções</span>
        <div class="flex items-center overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-950">
          <button @click="dec(f)" :disabled="qtyOf(f) === 0" class="grid size-8 cursor-pointer place-content-center text-gray-600 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-35 dark:text-gray-300 dark:hover:bg-gray-800" :aria-label="'Diminuir porção de ' + f.name">
            <Icon name="minus" :size="14"/>
          </button>
          <span class="w-8 text-center text-sm font-bold tabular-nums" :class="qtyOf(f) > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-400'">{{ qtyOf(f) }}</span>
          <button @click="inc(f)" class="grid size-8 cursor-pointer place-content-center transition-colors" :class="qtyOf(f) === 0 ? 'bg-emerald-500 text-white hover:bg-emerald-600' : 'text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-900/30'" :aria-label="'Aumentar porção de ' + f.name">
            <Icon name="plus" :size="14"/>
          </button>
        </div>
      </div>
    </div>
    <p v-if="foods.length === 0" class="col-span-full py-8 text-center text-sm text-gray-400">Nenhum alimento encontrado 🔍</p>
  </div>

  <div id="registros-hoje" class="scroll-mt-24 rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 p-6">
    <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
      <div>
        <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100">Refeições de hoje</h3>
        <p class="text-xs text-gray-400">O que você confirmar no carrinho aparece aqui.</p>
      </div>
      <span v-if="entries.length > 0" class="rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-semibold text-gray-500 dark:bg-gray-800 dark:text-gray-300">{{ Math.round(todayKcal) }} kcal no dia</span>
    </div>
    <p v-if="entries.length === 0" class="py-4 text-center text-sm text-gray-400">Nada registrado ainda. Escolha os alimentos acima e finalize no carrinho</p>
    <div v-else class="space-y-4">
      <div v-for="mt in MT" :key="mt">
        <template v-if="byMeal(mt).length > 0">
          <div class="mb-2 flex items-center justify-between">
            <span class="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300">{{ ME[mt] }} {{ ML[mt] }}</span>
            <span class="text-xs text-gray-400">{{ Math.round(mealTotal(mt)) }} kcal</span>
          </div>
          <div class="space-y-1.5">
            <div v-for="e in byMeal(mt)" :key="e.id" class="flex items-center gap-2 rounded-xl bg-gray-50 px-3 py-2 dark:bg-gray-800/60">
              <span class="text-xl">{{ e.emoji }}</span>
              <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-medium text-gray-900 dark:text-gray-100">{{ e.name }}</p>
                <p class="text-xs text-gray-400">{{ e.time }}</p>
              </div>
              <div class="flex items-center gap-1">
                <button @click="S.changeQty(e.id, -1)" class="inline-flex h-7 w-7 cursor-pointer items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white text-gray-700 transition-all hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800" aria-label="Diminuir">
                  <Icon name="minus" :size="12"/>
                </button>
                <span class="w-6 text-center text-sm font-semibold">{{ e.qty }}</span>
                <button @click="S.changeQty(e.id, 1)" class="inline-flex h-7 w-7 cursor-pointer items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white text-gray-700 transition-all hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800" aria-label="Aumentar">
                  <Icon name="plus" :size="12"/>
                </button>
              </div>
              <span class="w-12 text-right text-sm font-semibold text-gray-600 dark:text-gray-300">{{ Math.round(e.kcal * e.qty) }}</span>
              <button @click="S.removeEntry(e.id)" class="cursor-pointer text-gray-400 transition-colors hover:text-red-500" aria-label="Remover">
                <Icon name="trash-2" :size="16"/>
              </button>
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>

  <!-- Barra flutuante do carrinho -->
  <div v-if="cartCount > 0" class="fixed inset-x-3 bottom-[4.7rem] z-20 mx-auto flex max-w-3xl animate-pop-in items-center gap-2.5 rounded-2xl border border-emerald-500/30 bg-white/95 p-2.5 shadow-2xl shadow-emerald-950/20 backdrop-blur md:bottom-6 dark:border-emerald-700/50 dark:bg-gray-900/95">
    <div class="grid size-10 shrink-0 place-content-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300">
      <Icon name="shopping-cart" :size="18"/>
    </div>
    <div class="min-w-0 flex-1">
      <p class="text-sm font-semibold text-gray-900 dark:text-gray-100">{{ cartCount }} {{ cartCount === 1 ? 'item' : 'itens' }} no carrinho</p>
      <p class="truncate text-xs text-gray-600 dark:text-gray-400">{{ Math.round(cartTotals.kcal) }} kcal · {{ ML[S.state.meal] }}</p>
    </div>
    <button @click="openCart" class="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1 rounded-xl bg-emerald-500 px-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-emerald-600">
      Revisar <Icon name="chevron-right" :size="15"/>
    </button>
  </div>
  <div v-if="cartCount > 0" class="h-16 md:h-8" aria-hidden="true"></div>
</div>

<!-- ══════════ 2. CARRINHO (revisar e escolher a refeição) ══════════ -->
<div v-else-if="view === 'cart'" class="mx-auto max-w-3xl animate-fade-up space-y-5">
  <button @click="backToCatalog" class="inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-1 py-1 text-sm font-medium text-gray-500 transition-colors hover:text-emerald-600 dark:text-gray-400 dark:hover:text-emerald-400">
    <Icon name="chevrons-left" :size="16"/> Continuar escolhendo
  </button>

  <div class="flex items-start gap-3">
    <div class="grid size-12 shrink-0 place-content-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300">
      <Icon name="shopping-cart" :size="22"/>
    </div>
    <div>
      <h2 class="text-xl font-bold text-gray-900 dark:text-gray-100">Carrinho da refeição</h2>
      <p class="mt-0.5 text-sm text-gray-600 dark:text-gray-400">Revise as porções e escolha em qual refeição salvar.</p>
    </div>
  </div>

  <div v-if="cartCount === 0" class="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center dark:border-gray-700 dark:bg-gray-900">
    <span class="text-5xl">🛒</span>
    <h3 class="mt-3 text-base font-semibold text-gray-900 dark:text-gray-100">Seu carrinho está vazio</h3>
    <p class="mx-auto mt-1 max-w-sm text-sm text-gray-600 dark:text-gray-400">Volte aos alimentos e use os botões − e + para montar sua refeição.</p>
    <button @click="backToCatalog" class="mt-5 inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-medium text-white shadow-sm transition-all hover:bg-emerald-600">
      <Icon name="plus" :size="16"/> Escolher alimentos
    </button>
  </div>

  <template v-else>
    <div class="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div class="mb-2 flex items-center justify-between gap-2">
        <h3 class="text-sm font-semibold text-gray-900 dark:text-gray-100">Itens escolhidos</h3>
        <button @click="clearCart" class="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/20">
          <Icon name="trash-2" :size="13"/> Limpar
        </button>
      </div>
      <div class="divide-y divide-gray-100 dark:divide-gray-800">
        <div v-for="it in cartItems" :key="it.food.id" class="flex items-center gap-2.5 py-3">
          <span class="text-2xl">{{ it.food.emoji }}</span>
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-semibold text-gray-900 dark:text-gray-100">{{ it.food.name }}</p>
            <p class="truncate text-xs text-gray-400">{{ it.food.portion }}</p>
          </div>
          <div class="flex items-center overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-950">
            <button @click="setCartQty(it, -1)" class="grid size-7 cursor-pointer place-content-center text-gray-600 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800" :aria-label="'Diminuir ' + it.food.name">
              <Icon name="minus" :size="12"/>
            </button>
            <span class="w-7 text-center text-sm font-bold tabular-nums text-gray-900 dark:text-gray-100">{{ it.qty }}</span>
            <button @click="setCartQty(it, 1)" class="grid size-7 cursor-pointer place-content-center text-emerald-600 transition-colors hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-900/30" :aria-label="'Aumentar ' + it.food.name">
              <Icon name="plus" :size="12"/>
            </button>
          </div>
          <span class="w-12 text-right text-sm font-bold text-gray-700 dark:text-gray-200">{{ Math.round(it.food.kcal * it.qty) }}</span>
          <button @click="removeItem(it)" class="cursor-pointer text-gray-400 transition-colors hover:text-red-500" :aria-label="'Remover ' + it.food.name">
            <Icon name="trash-2" :size="15"/>
          </button>
        </div>
      </div>
    </div>

    <div class="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <h3 class="text-sm font-semibold text-gray-900 dark:text-gray-100">Em qual refeição vai entrar?</h3>
      <div class="mt-3 grid grid-cols-2 gap-2">
        <button v-for="mt in MT" :key="mt" @click="S.state.meal = mt" class="flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-left transition-all" :class="S.state.meal === mt ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:border-emerald-600 dark:bg-emerald-900/25 dark:text-emerald-200' : 'border-gray-200 bg-white text-gray-600 hover:border-emerald-400 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300 dark:hover:border-emerald-600'">
          <span class="text-lg">{{ ME[mt] }}</span>
          <span class="flex-1 text-sm font-medium">{{ ML[mt] }}</span>
          <span v-if="S.state.meal === mt" class="text-emerald-500 dark:text-emerald-400"><Icon name="check" :size="16"/></span>
        </button>
      </div>
      <p class="mt-2 text-xs text-gray-400">Sugestão pelo horário: {{ ME[suggestedMeal] }} {{ ML[suggestedMeal] }}</p>
    </div>

    <div class="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div class="mb-3 flex items-center justify-between">
        <h3 class="text-sm font-semibold text-gray-900 dark:text-gray-100">Resumo</h3>
        <span class="text-xs text-gray-400">{{ cartCount }} {{ cartCount === 1 ? 'porção' : 'porções' }}</span>
      </div>
      <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div class="rounded-xl bg-gray-50 p-2.5 text-center dark:bg-gray-800/60">
          <span class="block text-sm font-bold text-gray-900 dark:text-gray-100">{{ Math.round(cartTotals.kcal) }}</span>
          <span class="block text-[10px] font-medium text-gray-600 dark:text-gray-400">kcal</span>
        </div>
        <div class="rounded-xl bg-sky-50 p-2.5 text-center dark:bg-sky-900/20">
          <span class="block text-sm font-bold text-sky-600 dark:text-sky-400">{{ Math.round(cartTotals.protein) }}g</span>
          <span class="block text-[10px] font-medium text-sky-700 dark:text-sky-400">Proteína</span>
        </div>
        <div class="rounded-xl bg-amber-50 p-2.5 text-center dark:bg-amber-900/20">
          <span class="block text-sm font-bold text-amber-600 dark:text-amber-400">{{ Math.round(cartTotals.carbs) }}g</span>
          <span class="block text-[10px] font-medium text-amber-700 dark:text-amber-400">Carbos</span>
        </div>
        <div class="rounded-xl bg-rose-50 p-2.5 text-center dark:bg-rose-900/20">
          <span class="block text-sm font-bold text-rose-600 dark:text-rose-400">{{ Math.round(cartTotals.fat) }}g</span>
          <span class="block text-[10px] font-medium text-rose-700 dark:text-rose-400">Gordura</span>
        </div>
      </div>
    </div>

    <button @click="confirmCart" class="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-4 text-sm font-semibold text-white shadow-lg shadow-emerald-500/30 transition-all hover:bg-emerald-600">
      <Icon name="check" :size="18"/>
      Salvar como {{ ML[S.state.meal] }}
      <span class="rounded-full bg-white/20 px-2 py-0.5 text-xs font-bold">{{ Math.round(cartTotals.kcal) }} kcal</span>
    </button>
  </template>
</div>

<!-- ══════════ 3. CONFIRMADO ══════════ -->
<div v-else-if="lastSaved" class="mx-auto max-w-xl animate-fade-up py-4 text-center">
  <div class="mx-auto grid size-20 place-content-center rounded-full bg-emerald-100 text-emerald-600 shadow-lg shadow-emerald-500/20 dark:bg-emerald-900/40 dark:text-emerald-300">
    <span class="animate-pop-in"><Icon name="check" :size="40"/></span>
  </div>
  <h2 class="mt-5 text-2xl font-bold text-gray-900 dark:text-gray-100">Refeição registrada!</h2>
  <p class="mx-auto mt-2 max-w-md text-sm text-gray-600 dark:text-gray-400">Seu {{ ML[lastSaved.mealType].toLowerCase() }} entrou nos registros de hoje com {{ lastSaved.portions }} {{ lastSaved.portions === 1 ? 'porção' : 'porções' }}. 🎉</p>

  <div class="mt-6 rounded-2xl border border-gray-200 bg-white p-4 text-left shadow-sm dark:border-gray-800 dark:bg-gray-900">
    <div class="flex items-center justify-between gap-2">
      <span class="flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-gray-100">{{ ME[lastSaved.mealType] }} {{ ML[lastSaved.mealType] }}</span>
      <span class="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">{{ lastSaved.kcal }} kcal</span>
    </div>
    <div class="mt-3 grid grid-cols-3 gap-2 text-center">
      <div class="rounded-xl bg-sky-50 p-2 dark:bg-sky-900/20">
        <span class="block text-sm font-bold text-sky-600 dark:text-sky-400">{{ lastSaved.protein }}g</span>
        <span class="block text-[10px] font-medium text-sky-700 dark:text-sky-400">Proteína</span>
      </div>
      <div class="rounded-xl bg-amber-50 p-2 dark:bg-amber-900/20">
        <span class="block text-sm font-bold text-amber-600 dark:text-amber-400">{{ lastSaved.carbs }}g</span>
        <span class="block text-[10px] font-medium text-amber-700 dark:text-amber-400">Carbos</span>
      </div>
      <div class="rounded-xl bg-rose-50 p-2 dark:bg-rose-900/20">
        <span class="block text-sm font-bold text-rose-600 dark:text-rose-400">{{ lastSaved.fat }}g</span>
        <span class="block text-[10px] font-medium text-rose-700 dark:text-rose-400">Gordura</span>
      </div>
    </div>
  </div>

  <div class="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
    <button @click="startNew" class="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-medium text-white shadow-sm transition-all hover:bg-emerald-600">
      <Icon name="plus" :size="16"/> Registrar outra refeição
    </button>
    <button @click="goToday" class="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-sm font-medium text-gray-700 transition-all hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800">
      <Icon name="utensils-crossed" :size="16"/> Ver refeições de hoje
    </button>
  </div>
</div>`,
  };

  /* ══════════════════════ RECEITAS ══════════════════════ */
  Pages.RecipesPage = {
    name: "RecipesPage",
    setup() { return { S: Store, RT: RECIPE_TAGS, ML: MEAL_LABELS }; },
    data() { return { tag: "todos", open: {}, added: null }; },
    computed: {
      recipes() {
        const t = this.tag;
        return RECIPES.filter(function (r) { return t === "todos" || r.tag === t; });
      },
    },
    methods: {
      toggle(id) { this.open[id] = !this.open[id]; },
      toShopping(r) {
        Store.shoppingSeed(r.ingredients);
        Store.showToast("🛒 Ingredientes adicionados à lista!");
      },
      register(r) {
        const u = Store.user();
        if (!u) return;
        const mt = Store.mealForNow();
        Store.addEntry({
          userId: u.id, date: Store.dateKey(), mealType: mt,
          name: r.name, emoji: r.emoji, qty: 1,
          kcal: r.kcal, protein: r.protein, carbs: r.carbs, fat: r.fat,
          time: Store.nowHHMM(),
        });
        this.added = r.id;
        const self = this;
        setTimeout(function () { if (self.added === r.id) self.added = null; }, 1500);
        Store.showToast(r.emoji + " Registrado em " + MEAL_LABELS[mt] + "!");
      },
    },
    template: `
<div class="space-y-6">
  <div>
    <h2 class="text-xl font-bold"><Icon name="chef-hat" :size="20" class="mr-2 inline-block align-middle"/>Receitas saudáveis</h2>
    <p class="mt-1 text-sm text-gray-600 dark:text-gray-400">Toque para ver ingredientes e preparo — envie à lista de compras ou registre como refeição.</p>
  </div>

  <div class="flex flex-wrap gap-2">
    <button v-for="t in RT" :key="t" @click="tag = t" class="cursor-pointer rounded-full border px-4 py-1.5 text-sm font-medium capitalize transition-colors" :class="tag === t ? 'border-emerald-500 bg-emerald-500 text-white shadow-md shadow-emerald-500/30' : 'border-gray-200 bg-white text-gray-600 hover:border-emerald-400 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300'">
      {{ t === "todos" ? "Todos" : t }}
    </button>
  </div>

  <div class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
    <div v-for="r in recipes" :key="r.id" class="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-gray-800 dark:bg-gray-900">
      <button @click="toggle(r.id)" class="w-full cursor-pointer p-5 text-left">
        <div class="mb-3 flex items-start justify-between">
          <span class="text-4xl transition-transform duration-300 group-hover:rotate-6 group-hover:scale-125">{{ r.emoji }}</span>
          <div class="flex gap-1.5">
            <span class="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
              <Icon name="clock" :size="12" class="mr-1"/> {{ r.minutes }} min
            </span>
            <span class="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300">{{ r.difficulty }}</span>
          </div>
        </div>
        <h3 class="font-semibold text-gray-900 dark:text-gray-100">{{ r.name }}</h3>
        <p class="mt-1 text-xs text-gray-600 dark:text-gray-400">🔥 {{ r.kcal }} kcal · 💪 {{ r.protein }}g proteína · 🌾 {{ r.carbs }}g carbs · 🥑 {{ r.fat }}g gordura</p>
        <span class="mt-2 inline-block text-xs font-medium text-emerald-600 dark:text-emerald-400">{{ open[r.id] ? "Mostrar menos ▲" : "Ver receita ▼" }}</span>
      </button>

      <div v-if="open[r.id]" class="animate-pop-in border-t border-gray-100 px-5 pb-5 pt-4 dark:border-gray-800">
        <p class="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 dark:text-gray-400"><Icon name="shopping-basket" :size="13"/> Ingredientes</p>
        <ul class="mb-4 space-y-1">
          <li v-for="(i, idx) in r.ingredients" :key="idx" class="text-sm text-gray-700 dark:text-gray-300">{{ i }}</li>
        </ul>
        <p class="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 dark:text-gray-400"><Icon name="chef-hat" :size="13"/> Modo de preparo</p>
        <ol class="mb-5 space-y-2">
          <li v-for="(s, idx) in r.steps" :key="idx" class="flex gap-2.5 text-sm text-gray-700 dark:text-gray-300">
            <span class="grid size-5 shrink-0 place-content-center rounded-full bg-emerald-100 text-[11px] font-bold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">{{ idx + 1 }}</span>
            {{ s }}
          </li>
        </ol>
        <div class="flex flex-wrap gap-2">
          <button @click="toShopping(r)" class="inline-flex h-8 cursor-pointer items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-3 text-xs font-medium text-gray-700 transition-all hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800">
            <Icon name="shopping-cart" :size="14"/> Ingredientes na lista
          </button>
          <button @click="register(r)" class="inline-flex h-8 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-500 px-3 text-xs font-medium text-white shadow-sm transition-all hover:bg-emerald-600">
            <template v-if="added === r.id"><Icon name="check" :size="14"/> Registrado!</template>
            <template v-else><Icon name="utensils-crossed" :size="14"/> Registrar refeição</template>
          </button>
        </div>
      </div>
    </div>
  </div>
</div>`,
  };
})();
