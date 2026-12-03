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
      firstName() {
        const u = this.user;
        return u && u.name ? String(u.name).trim().split(/\s+/)[0] : "você";
      },
      entries() { return Store.todayEntries(); },
      totals() { return Store.sumEntries(Store.todayEntries()); },
      streak() { return Store.computeStreak(); },
      score() { return Store.dayScore(); },
      scoreMessage() {
        return String(this.score.message || "")
          .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}\u{2B00}-\u{2BFF}]/gu, "")
          .replace(/\s{2,}/g, " ")
          .trim();
      },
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
          { id: "protein", label: "Proteína", icon: "activity", value: t.protein, goal: u.proteinGoal, bar: "bg-sky-500" },
          { id: "carbs", label: "Carboidratos", icon: "leaf", value: t.carbs, goal: u.carbsGoal, bar: "bg-amber-500" },
          { id: "fat", label: "Gorduras", icon: "droplet", value: t.fat, goal: u.fatGoal, bar: "bg-rose-500" },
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
            icon: "utensils-crossed", tint: "emerald",
            text: "O dia ainda está em branco. Registra a primeira refeição — o resto o app calcula sozinho.",
            cta: "Registrar agora", go: "meals",
          };
        }
        const rest = Math.round(u.calorieGoal - t.kcal);
        if (rest < 0) {
          return {
            icon: "activity", tint: "rose",
            text: "Hoje passou " + (-rest) + " kcal da meta. Sem drama: amanhã é um novo dia, e o progresso é a soma dele.",
            cta: "Ver evolução", go: "stats",
          };
        }
        if (rest <= u.calorieGoal * 0.08) {
          return {
            icon: "target", tint: "amber",
            text: "Você chegou a " + rest + " kcal da meta com precisão de chef. Dia calibrado!",
            cta: "Ver refeições", go: "meals",
          };
        }
        if (this.waterNow < u.waterGoal) {
          return {
            icon: "droplet", tint: "sky",
            text: "Faltam " + (u.waterGoal - this.waterNow) + " copinho" + (u.waterGoal - this.waterNow > 1 ? "s" : "") + " de água para fechar a hidratação do dia.",
            cta: "Beber 1 copo", act: "water",
          };
        }
        return {
          icon: "sparkles", tint: "emerald",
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
            btn: "bg-sky-500 hover:bg-sky-600",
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
        return "calorias da meta batidas hoje.";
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
      mealIcon(mt) {
        return mt === "breakfast" ? "sun" : mt === "lunch" ? "utensils-crossed" : mt === "dinner" ? "moon" : "leaf";
      },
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
<div class="nf-dash-root">
  <section class="nf-hero">
    <div class="nf-rise" style="--nf-delay:.03s">
      <div class="nf-hero-date">{{ S.formatDatePT() }}</div>
      <h1>{{ S.greeting() }},<br><em>{{ firstName }}.</em></h1>
      <p class="nf-hero-lead">{{ dayLine }} <span class="text-[var(--nf-gold)]">·</span> um dia bem cuidado não precisa ser perfeito.</p>
      <div class="nf-hero-stats">
        <div class="nf-hero-stat"><b>{{ Math.round(displayStreak) }}</b><span>{{ streak === 1 ? "dia de ofensiva" : "dias de ofensiva" }}</span></div>
        <div class="nf-hero-stat"><b>{{ entries.length }}</b><span>{{ entries.length === 1 ? "refeição hoje" : "refeições hoje" }}</span></div>
        <div class="nf-hero-stat"><b>{{ (displayWater * 0.25).toFixed(2).replace(".", ",") }} L</b><span>de água</span></div>
      </div>
    </div>

    <div class="nf-ring-wrap nf-rise" style="--nf-delay:.12s">
      <button type="button" class="nf-ring" @click="toggleChart('kcal')" :class="S.state.highlightCard === 'kcal' ? 'nf-highlight' : ''" title="Ver os últimos 7 dias de calorias">
        <svg viewBox="0 0 160 160" aria-hidden="true">
          <circle class="track" cx="80" cy="80" r="66"/>
          <circle class="arc" cx="80" cy="80" r="66" :stroke-dasharray="C" :stroke-dashoffset="C * (1 - pct)"/>
        </svg>
        <span class="nf-ring-center">
          <b>{{ displayKcal }}</b>
          <span>de {{ user.calorieGoal }} kcal</span>
          <i>{{ totals.kcal > user.calorieGoal ? "+" + Math.round(totals.kcal - user.calorieGoal) + " acima" : "faltam " + remaining }}</i>
        </span>
      </button>
      <div class="nf-ring-side">
        <div><b>{{ Math.round(displayScore) }}</b><span>nota do dia</span></div>
        <div><b>{{ displayWater }}/{{ user.waterGoal }}</b><span>copos de água</span></div>
        <div><b>{{ user.proteinGoal ? Math.round((displayMacros.protein / user.proteinGoal) * 100) : 0 }}%</b><span>da proteína</span></div>
      </div>
    </div>
  </section>

  <div v-if="expanded === 'kcal'" class="nf-card nf-card-pad nf-fade" style="margin-top:14px">
    <div class="nf-between">
      <span class="nf-label">Últimos 7 dias</span>
      <span class="nf-section-note">meta {{ expandedGoal }} kcal</span>
    </div>
    <div class="nf-week-chart">
      <div v-for="(s,i) in series" :key="i" class="nf-week-bar" :class="{over: s.value > expandedGoal}" :title="s.full + ' · ' + Math.round(s.value) + ' kcal'">
        <i :style="{height: Math.max(4, Math.min(100, expandedGoal ? (s.value/expandedGoal)*100 : 0)) + '%'}"></i>
        <span>{{ s.day }}</span>
      </div>
    </div>
  </div>

  <div v-if="nextAction" class="nf-moment nf-rise" style="--nf-delay:.18s">
    <span class="nf-moment-icon"><Icon :name="nextAction.icon" :size="15"/></span>
    <p>{{ nextAction.text }}</p>
    <button type="button" @click="doAction" class="nf-btn nf-btn-primary nf-btn-sm">{{ nextAction.cta }}</button>
  </div>

  <section class="nf-day">
    <div class="nf-day-head">
      <h2>O seu dia</h2>
      <span>{{ entries.length }} {{ entries.length === 1 ? "registro" : "registros" }} · {{ Math.round(totals.kcal) }} kcal</span>
    </div>

    <div v-if="entries.length === 0" class="nf-empty" style="margin-top:14px">
      <Icon name="utensils-crossed" :size="24"/>
      <p>O dia ainda está em branco.</p>
      <small>Comece por uma refeição simples — o app calcula o resto.</small>
      <button type="button" @click="nav('meals')" class="nf-btn nf-btn-primary nf-btn-sm" style="margin-top:14px"><Icon name="plus" :size="13"/> Registrar refeição</button>
    </div>

    <template v-else>
      <div v-for="mt in MT" :key="mt" class="nf-meal-group">
        <template v-if="byMeal(mt).length > 0">
          <div class="nf-meal-group-head">
            <Icon :name="mealIcon(mt)" :size="12"/>
            {{ ML[mt] }}
            <span class="kcal">{{ Math.round(mealTotal(mt)) }} kcal</span>
          </div>
          <div v-for="e in byMeal(mt)" :key="e.id" class="nf-menu-row">
            <span class="time">{{ e.time }}</span>
            <span class="name">{{ e.name }}</span>
            <span class="desc">{{ e.qty }}× porção</span>
            <span class="dots"></span>
            <span class="kcal">{{ Math.round(e.kcal * e.qty) }}<small>kcal</small></span>
            <button type="button" @click="S.removeEntry(e.id)" class="nf-del" aria-label="Remover refeição"><Icon name="trash-2" :size="13"/></button>
          </div>
        </template>
      </div>
    </template>

    <div class="nf-day-foot">
      <span class="nf-label">Adicionar rápido</span>
      <div class="nf-quick-row">
        <button v-for="id in QUICK.slice(0, 6)" :key="id" type="button" @click="quickAdd(id)" class="nf-chip">
          <span>{{ foodOf(id).emoji }}</span> {{ foodOf(id).name }}
        </button>
      </div>
      <button type="button" @click="nav('meals')" class="nf-link">Ver refeições <Icon name="arrow-right" :size="13"/></button>
    </div>
  </section>

  <section class="nf-dash-bottom">
    <div class="nf-dash-col">
      <h3>Macronutrientes</h3>
      <div class="nf-macros">
        <button v-for="m in macroCards" :key="m.id" type="button" class="nf-macro" :class="'nf-macro--' + m.id" @click="toggleChart(m.id)" style="border:0;background:transparent;padding:0;text-align:left;cursor:pointer">
          <b>{{ Math.round(displayMacros[m.id]) }}<small> / {{ m.goal }} g</small></b>
          <span>{{ m.label }} · {{ Math.max(0, Math.round(m.goal - displayMacros[m.id])) }} g restantes</span>
          <span class="nf-macro-line"><i :style="{ width: Math.min(100, m.goal ? (displayMacros[m.id] / m.goal) * 100 : 0) + '%' }"></i></span>
        </button>
      </div>
      <div v-if="expanded && expanded !== 'kcal'" class="nf-week-chart" style="height:60px">
        <div v-for="(s,i) in series" :key="i" class="nf-week-bar" :class="{over: s.value > expandedGoal}" :title="s.full + ' · ' + Math.round(s.value) + ' g'">
          <i :style="{height: Math.max(4, Math.min(100, expandedGoal ? (s.value/expandedGoal)*100 : 0)) + '%'}"></i>
          <span>{{ s.day }}</span>
        </div>
      </div>
    </div>

    <div class="nf-dash-col">
      <h3>Água</h3>
      <div class="nf-water">
        <button v-for="(i, idx) in cups" :key="i" type="button" @click="waterClick(i)" :class="{ on: i <= waterNow }" :aria-label="'Marcar ' + i + ' copos de água'" :title="i + ' copos'"></button>
      </div>
      <div class="nf-water-note">{{ Math.round(displayWater) }} de {{ user.waterGoal }} copos · {{ Math.round(displayWater * 250) }} ml</div>
      <button type="button" @click="waterClick(waterNow + 1)" class="nf-link" style="margin-top:8px" :disabled="waterNow >= user.waterGoal">
        <Icon name="plus" :size="12"/> Beber um copo
      </button>
    </div>

    <div class="nf-dash-col">
      <h3>Nota do dia</h3>
      <div class="nf-seal-row">
        <span class="nf-seal">{{ Math.round(displayScore) }}</span>
        <p><b>{{ scoreMessage }}</b>Refeições, água e proteína no ritmo.</p>
      </div>
      <div class="nf-score-parts">
        <div v-for="p in score.parts.slice(0, 4)" :key="p.label">
          <span :class="{ ok: p.ok }"><Icon :name="p.ok ? 'check' : 'x'" :size="10"/> {{ p.label }}</span>
          <span>{{ p.pts }}/{{ p.max }}</span>
        </div>
      </div>
    </div>
  </section>

  <div class="nf-tip nf-rise" style="--nf-delay:.3s">
    <span class="nf-tip-icon"><Icon name="lightbulb" :size="16"/></span>
    <div class="min-w-0 flex-1">
      <span class="nf-label">Dica do dia · {{ tip.tag }}</span>
      <p :key="tipIdx" class="nf-fade">{{ tip.text }}</p>
    </div>
    <button type="button" @click="nextTip" class="nf-icon-btn" aria-label="Outra dica"><Icon name="shuffle" :size="15"/></button>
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
        Store.showToast("Carrinho esvaziado.");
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
      mealIcon(mt) {
        return mt === "breakfast" ? "sun" : mt === "lunch" ? "utensils-crossed" : mt === "dinner" ? "moon" : "leaf";
      },
    },
    template: `<div v-if="view === 'catalog'" class="nf-meals">
  <header class="nf-page-head">
    <div>
      <div class="nf-eyebrow">Seu dia à mesa</div>
      <h1 class="nf-page-title">Monte sua <em>refeição.</em></h1>
      <p class="nf-page-sub">Escolha as porções com calma. O NutriFlow calcula calorias e macros, e você confirma tudo no carrinho.</p>
    </div>
    <div class="nf-page-head-actions">
      <button type="button" @click="openCart" class="nf-btn nf-btn-ghost" aria-label="Abrir carrinho da refeição">
        <Icon name="shopping-cart" :size="15"/>
        Carrinho
        <span v-if="cartCount > 0" class="nf-btn-count">{{ cartCount }}</span>
      </button>
    </div>
  </header>

  <div class="nf-section-head" style="margin:22px 0 10px">
    <div>
      <span class="nf-label">Onde essa refeição vai entrar?</span>
      <p class="nf-section-note" style="margin:4px 0 0">Sugestão pelo horário: {{ ML[suggestedMeal] }}</p>
    </div>
    <span class="nf-section-note">hoje · {{ Math.round(todayKcal) }} kcal</span>
  </div>
  <div class="nf-meal-picker">
    <button v-for="mt in MT" :key="mt" type="button" @click="S.state.meal = mt" class="nf-meal-card" :class="{ on: S.state.meal === mt }" :aria-pressed="String(S.state.meal === mt)">
      <span class="nf-meal-card-icon"><Icon :name="mealIcon(mt)" :size="15"/></span>
      <span class="nf-meal-card-body">
        <b>{{ ML[mt] }}</b>
        <small>{{ mealTotal(mt) > 0 ? Math.round(mealTotal(mt)) + " kcal hoje" : "Ainda sem registros" }}</small>
      </span>
      <span v-if="S.state.meal === mt" class="nf-meal-card-check"><Icon name="check" :size="14"/></span>
    </button>
  </div>

  <div class="nf-search-card">
    <div class="nf-search-field nf-search-field--page">
      <Icon name="search" :size="16"/>
      <input v-model="S.state.query" placeholder="Buscar alimento… ex.: banana, frango, aveia" aria-label="Buscar alimento" autocomplete="off" spellcheck="false"/>
      <button v-if="S.state.query" type="button" @click="S.state.query = ''" class="nf-clear" aria-label="Limpar busca"><Icon name="x" :size="12"/></button>
    </div>
    <div class="nf-filter-row">
      <button type="button" @click="S.state.cat = 'todos'" class="nf-chip" :class="{ on: S.state.cat === 'todos' }">Todos</button>
      <button v-for="c in CATS" :key="c[0]" type="button" @click="S.state.cat = c[0]" class="nf-chip" :class="{ on: S.state.cat === c[0] }">{{ c[1] }}</button>
    </div>
  </div>

  <div v-if="foods.length" class="nf-food-grid nf-stagger">
    <article v-for="f in foods" :key="f.id" class="nf-food-card" :class="{ on: qtyOf(f) > 0 }">
      <div class="nf-food-top">
        <span class="nf-food-emoji-lg" aria-hidden="true">{{ f.emoji }}</span>
        <span v-if="qtyOf(f) > 0" :key="qtyOf(f)" class="nf-food-qty">{{ qtyOf(f) }}×</span>
      </div>
      <h3 class="nf-food-name">{{ f.name }}</h3>
      <p class="nf-food-portion">{{ f.portion }}</p>
      <span class="nf-food-kcal">{{ f.kcal }} kcal</span>
      <div class="nf-stepper">
        <button type="button" @click="dec(f)" :disabled="qtyOf(f) === 0" :aria-label="'Diminuir porção de ' + f.name"><Icon name="minus" :size="13"/></button>
        <span class="qty">{{ qtyOf(f) }}</span>
        <button type="button" @click="inc(f)" class="plus" :aria-label="'Aumentar porção de ' + f.name"><Icon name="plus" :size="13"/></button>
      </div>
    </article>
  </div>
  <div v-else class="nf-empty" style="margin-top:18px">
    <Icon name="search" :size="24"/>
    <p>Nenhum alimento encontrado.</p>
    <small>Tente outro nome ou escolha outra categoria.</small>
    <button type="button" @click="S.state.query = ''; S.state.cat = 'todos'" class="nf-btn nf-btn-ghost nf-btn-sm" style="margin-top:13px">Limpar filtros</button>
  </div>

  <section id="registros-hoje" class="nf-today">
    <div class="nf-section-head" style="margin-top:0">
      <div>
        <h2 class="nf-section-title">Refeições de hoje</h2>
        <p class="nf-section-note" style="margin:4px 0 0">O que você confirmar no carrinho aparece aqui.</p>
      </div>
      <span v-if="entries.length" class="nf-label">{{ Math.round(todayKcal) }} kcal no dia</span>
    </div>
    <div v-if="entries.length === 0" class="nf-empty">
      <Icon name="utensils-crossed" :size="24"/>
      <p>Nada registrado ainda.</p>
      <small>Escolha os alimentos acima e finalize no carrinho.</small>
    </div>
    <div v-else class="nf-today-groups">
      <div v-for="mt in MT" :key="mt">
        <template v-if="byMeal(mt).length > 0">
          <div class="nf-today-group">
            <div class="nf-today-head">
              <Icon :name="mealIcon(mt)" :size="12"/>
              {{ ML[mt] }}
              <span class="kcal">{{ Math.round(mealTotal(mt)) }} kcal</span>
            </div>
            <div v-for="e in byMeal(mt)" :key="e.id" class="nf-today-row">
              <span class="nf-food-emoji" aria-hidden="true">{{ e.emoji }}</span>
              <span class="nf-today-info">
                <b>{{ e.name }}</b>
                <small>{{ e.time }} · {{ e.qty }}× porção</small>
              </span>
              <span class="nf-mini-stepper">
                <button type="button" @click="S.changeQty(e.id, -1)" aria-label="Diminuir porção"><Icon name="minus" :size="10"/></button>
                <span>{{ e.qty }}</span>
                <button type="button" @click="S.changeQty(e.id, 1)" aria-label="Aumentar porção"><Icon name="plus" :size="10"/></button>
              </span>
              <span class="nf-today-kcal">{{ Math.round(e.kcal * e.qty) }} kcal</span>
              <button type="button" @click="S.removeEntry(e.id)" class="nf-del" aria-label="Remover refeição"><Icon name="trash-2" :size="13"/></button>
            </div>
          </div>
        </template>
      </div>
    </div>
  </section>

  <div v-if="cartCount > 0" class="nf-cart-float">
    <span class="nf-cart-float-icon"><Icon name="shopping-cart" :size="18"/></span>
    <span class="nf-cart-float-text">
      <b>{{ cartCount }} {{ cartCount === 1 ? "item" : "itens" }} no carrinho</b>
      <small>{{ Math.round(cartTotals.kcal) }} kcal · {{ ML[S.state.meal] }}</small>
    </span>
    <button type="button" @click="openCart" class="nf-btn nf-btn-primary nf-btn-sm">Revisar <Icon name="chevron-right" :size="13"/></button>
  </div>
</div>

<div v-else-if="view === 'cart'" class="nf-cart-view">
  <button type="button" @click="backToCatalog" class="nf-link" style="margin-top:24px">
    <Icon name="chevrons-left" :size="15"/> Continuar escolhendo
  </button>
  <header class="nf-page-head nf-page-head--tight" style="padding-top:14px">
    <div>
      <div class="nf-eyebrow">Revise com calma</div>
      <h1 class="nf-page-title">Seu <em>carrinho.</em></h1>
      <p class="nf-page-sub">Ajuste as porções e escolha em qual refeição salvar.</p>
    </div>
    <span v-if="cartCount > 0" class="nf-label">{{ cartCount }} {{ cartCount === 1 ? "porção" : "porções" }}</span>
  </header>

  <div v-if="cartCount === 0" class="nf-empty" style="margin-top:26px">
    <Icon name="shopping-cart" :size="26"/>
    <p>Seu carrinho está vazio.</p>
    <small>Volte aos alimentos e use os botões − e + para montar sua refeição.</small>
    <button type="button" @click="backToCatalog" class="nf-btn nf-btn-primary nf-btn-sm" style="margin-top:14px"><Icon name="plus" :size="13"/> Escolher alimentos</button>
  </div>

  <div v-else class="nf-cart-layout" style="margin-top:22px">
    <div class="nf-cart-card">
      <div class="nf-cart-card-head">
        <h2>Itens escolhidos</h2>
        <button type="button" @click="clearCart" class="nf-link" style="color:var(--nf-rose)"><Icon name="trash-2" :size="13"/> Limpar</button>
      </div>
      <div class="nf-cart-card-body">
        <div v-for="it in cartItems" :key="it.food.id" class="nf-cart-row">
          <span class="nf-food-emoji" aria-hidden="true">{{ it.food.emoji }}</span>
          <span class="nf-cart-row-info">
            <b>{{ it.food.name }}</b>
            <small>{{ it.food.portion }}</small>
          </span>
          <span class="nf-stepper">
            <button type="button" @click="setCartQty(it, -1)" :aria-label="'Diminuir ' + it.food.name"><Icon name="minus" :size="12"/></button>
            <span class="qty">{{ it.qty }}</span>
            <button type="button" @click="setCartQty(it, 1)" class="plus" :aria-label="'Aumentar ' + it.food.name"><Icon name="plus" :size="12"/></button>
          </span>
          <span class="nf-cart-row-kcal">{{ Math.round(it.food.kcal * it.qty) }}</span>
          <button type="button" @click="removeItem(it)" class="nf-del" :aria-label="'Remover ' + it.food.name"><Icon name="trash-2" :size="14"/></button>
        </div>
      </div>
    </div>

    <aside class="nf-cart-side">
      <div class="nf-cart-card">
        <div class="nf-cart-card-head"><h2 style="font-size:18px">Em qual refeição?</h2></div>
        <div class="nf-cart-card-body">
          <div class="nf-meal-choice">
            <button v-for="mt in MT" :key="mt" type="button" @click="S.state.meal = mt" :class="{ on: S.state.meal === mt }">
              <Icon :name="mealIcon(mt)" :size="14"/>
              <span>{{ ML[mt] }}</span>
              <span v-if="S.state.meal === mt" class="check"><Icon name="check" :size="13"/></span>
            </button>
          </div>
        </div>
      </div>

      <div class="nf-cart-card">
        <div class="nf-cart-card-head">
          <h2 style="font-size:18px">Resumo</h2>
          <span class="nf-label">{{ ML[S.state.meal] }}</span>
        </div>
        <div class="nf-cart-card-body">
          <div class="nf-summary-macros">
            <div class="nf-summary-box"><b>{{ Math.round(cartTotals.kcal) }}</b><span>kcal</span></div>
            <div class="nf-summary-box protein"><b>{{ Math.round(cartTotals.protein) }}g</b><span>proteína</span></div>
            <div class="nf-summary-box carbs"><b>{{ Math.round(cartTotals.carbs) }}g</b><span>carbos</span></div>
            <div class="nf-summary-box fat"><b>{{ Math.round(cartTotals.fat) }}g</b><span>gordura</span></div>
          </div>
          <button type="button" @click="confirmCart" class="nf-btn nf-btn-primary nf-btn-lg nf-confirm">
            <Icon name="check" :size="17"/>
            Salvar como {{ ML[S.state.meal] }}
          </button>
          <p class="nf-section-note" style="margin:9px 0 0;text-align:center">Sugestão pelo horário: {{ ML[suggestedMeal] }}</p>
        </div>
      </div>
    </aside>
  </div>
</div>

<div v-else-if="lastSaved" class="nf-done">
  <span class="nf-done-seal"><Icon name="check" :size="32"/></span>
  <h1>Refeição <em>registrada.</em></h1>
  <p>Seu {{ ML[lastSaved.mealType].toLowerCase() }} entrou nos registros de hoje com {{ lastSaved.portions }} {{ lastSaved.portions === 1 ? "porção" : "porções" }}.</p>
  <div class="nf-done-card">
    <div class="nf-between">
      <span class="nf-row" style="gap:7px;font-size:12px;font-weight:600;color:var(--nf-ink)"><Icon :name="mealIcon(lastSaved.mealType)" :size="14"/> {{ ML[lastSaved.mealType] }}</span>
      <span class="nf-food-kcal" style="margin:0">{{ lastSaved.kcal }} kcal</span>
    </div>
    <div class="nf-summary-macros" style="grid-template-columns:repeat(3,1fr);margin-top:13px">
      <div class="nf-summary-box protein"><b>{{ lastSaved.protein }}g</b><span>proteína</span></div>
      <div class="nf-summary-box carbs"><b>{{ lastSaved.carbs }}g</b><span>carbos</span></div>
      <div class="nf-summary-box fat"><b>{{ lastSaved.fat }}g</b><span>gordura</span></div>
    </div>
  </div>
  <div class="nf-done-actions">
    <button type="button" @click="startNew" class="nf-btn nf-btn-primary"><Icon name="plus" :size="15"/> Registrar outra refeição</button>
    <button type="button" @click="goToday" class="nf-btn nf-btn-ghost"><Icon name="utensils-crossed" :size="15"/> Ver refeições de hoje</button>
  </div>
</div>
`,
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
        Store.showToast("Ingredientes adicionados à lista.");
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
        Store.showToast(r.name + " registrado em " + MEAL_LABELS[mt] + ".");
      },
    },
    template: `<div class="nf-recipes">
  <header class="nf-page-head">
    <div>
      <div class="nf-eyebrow">Caderno de receitas</div>
      <h1 class="nf-page-title">Receitas <em>saudáveis.</em></h1>
      <p class="nf-page-sub">Ideias simples para o dia a dia. Abra uma receita para ver ingredientes e preparo — envie à lista de compras ou registre como refeição.</p>
    </div>
    <div class="nf-page-head-actions">
      <span class="nf-label">{{ recipes.length }} receitas</span>
    </div>
  </header>

  <div class="nf-recipe-tags">
    <button v-for="t in RT" :key="t" type="button" @click="tag = t" class="nf-chip" :class="{ on: tag === t }">
      {{ t === "todos" ? "Todas" : t }}
    </button>
  </div>

  <div class="nf-recipe-grid nf-stagger">
    <article v-for="r in recipes" :key="r.id" class="nf-recipe">
      <button type="button" @click="toggle(r.id)" class="nf-recipe-main" :aria-expanded="String(!!open[r.id])">
        <div class="nf-recipe-top">
          <span class="nf-recipe-emoji" aria-hidden="true">{{ r.emoji }}</span>
          <span class="nf-recipe-badges">
            <span class="nf-recipe-badge"><Icon name="clock" :size="11"/> {{ r.minutes }} min</span>
            <span class="nf-recipe-badge">{{ r.difficulty }}</span>
          </span>
        </div>
        <h2>{{ r.name }}</h2>
        <div class="nf-recipe-macros">
          <span><Icon name="flame" :size="10"/> {{ r.kcal }} kcal</span>
          <span class="p"><Icon name="activity" :size="10"/> {{ r.protein }}g proteína</span>
          <span class="c"><Icon name="leaf" :size="10"/> {{ r.carbs }}g carbs</span>
          <span class="f"><Icon name="droplet" :size="10"/> {{ r.fat }}g gordura</span>
        </div>
        <span class="nf-recipe-toggle" :class="{ open: open[r.id] }">
          {{ open[r.id] ? "Fechar receita" : "Ver receita" }} <Icon name="chevron-down" :size="13"/>
        </span>
      </button>

      <div v-if="open[r.id]" class="nf-recipe-detail">
        <div class="nf-recipe-section">
          <span class="nf-label">Ingredientes</span>
          <ul class="nf-recipe-ingredients">
            <li v-for="(i, idx) in r.ingredients" :key="idx">{{ i }}</li>
          </ul>
        </div>
        <div class="nf-recipe-section">
          <span class="nf-label">Modo de preparo</span>
          <ol class="nf-recipe-steps">
            <li v-for="(s, idx) in r.steps" :key="idx">
              <i>{{ idx + 1 }}</i>
              <span>{{ s }}</span>
            </li>
          </ol>
        </div>
        <div class="nf-recipe-actions">
          <button type="button" @click="toShopping(r)" class="nf-btn nf-btn-ghost nf-btn-sm">
            <Icon name="shopping-basket" :size="13"/> Ingredientes na lista
          </button>
          <button type="button" @click="register(r)" class="nf-btn nf-btn-primary nf-btn-sm">
            <template v-if="added === r.id"><Icon name="check" :size="13"/> Registrado!</template>
            <template v-else><Icon name="utensils-crossed" :size="13"/> Registrar refeição</template>
          </button>
        </div>
      </div>
    </article>
  </div>
</div>
`,
  };
})();
