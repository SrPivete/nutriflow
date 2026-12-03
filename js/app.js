/* ============================================================
   NutriFlow — Casca do app: ícones, navegação e montagem (Vue 3)
   ============================================================ */
(function () {
  "use strict";

  const Store = window.Store;
  const Pages = window.Pages;

  /* ── Itens de navegação ────────────────────────────────── */
  const NAV = [
    { id: "dashboard", label: "Início", short: "Início", icon: "home" },
    { id: "meals", label: "Refeições", short: "Refeições", icon: "utensils-crossed" },
    { id: "recipes", label: "Receitas", short: "Receitas", icon: "chef-hat" },
    { id: "assistant", label: "Assistente IA", short: "IA", icon: "sparkles" },
    { id: "planner", label: "Planejamento", short: "Plano", icon: "calendar-days" },
    { id: "shopping", label: "Compras", short: "Compras", icon: "shopping-cart" },
    { id: "stats", label: "Evolução", short: "Evolução", icon: "bar-chart-3" },
    { id: "settings", label: "Ajustes", short: "Ajustes", icon: "settings" },
  ];

  /* ── Componente de ícone (SVG de verdade, via render function) ──
     Constrói os elementos com Vue.h (namespace SVG correto, sem v-html).
     É registrado GLOBALMENTE logo abaixo — assim QUALQUER tela pode
     usar <Icon name="..."/> sem registrar de novo. */
  function nodeToVNode(n) {
    if (!Array.isArray(n)) return String(n);
    const children = Array.isArray(n[2]) ? n[2].map(nodeToVNode) : undefined;
    return Vue.h(n[0], n[1] || {}, children);
  }

  const IconComp = {
    name: "Icon",
    props: {
      name: { type: String, required: true },
      size: { type: Number, default: 16 },
    },
    render() {
      const nodes = (typeof ICON_PATHS !== "undefined" && ICON_PATHS[this.name]) || [];
      return Vue.h(
        "svg",
        {
          xmlns: "http://www.w3.org/2000/svg",
          width: this.size,
          height: this.size,
          viewBox: "0 0 24 24",
          fill: "none",
          stroke: "currentColor",
          "stroke-width": "2",
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
        },
        nodes.map(nodeToVNode)
      );
    },
  };

  /* ── Barra lateral (desktop) ───────────────────────────── */
  const SideBar = {
    name: "SideBar",
    setup() { return { S: Store, NAV: NAV }; },
    computed: {
      page() { return Store.state.page; },
      open() { return Store.state.sidebarOpen; },
      user() { return Store.user(); },
      isDark() { return Store.state.settings.theme === 'dark'; },
    },
    template: `
<nav class="nf-sidebar sticky top-0 hidden h-screen shrink-0 flex-col border-r border-gray-200 bg-white/80 p-3 shadow-sm backdrop-blur transition-all duration-300 md:flex dark:border-gray-800 dark:bg-gray-900/80" :class="open ? 'w-64' : 'w-[76px]'">
  <button @click="S.state.page = 'dashboard'" :title="open ? 'Ir para o Início' : 'NutriFlow — Ir para o Início'" class="mb-6 flex w-full cursor-pointer items-center gap-3 rounded-xl border-b border-gray-200 p-2 pb-4 text-left transition-colors hover:bg-gray-100/70 dark:border-gray-800 dark:hover:bg-gray-800/70" :class="!open && 'justify-center'">
    <div data-nf-brand-target="sidebar" class="grid size-11 shrink-0 place-content-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-2xl shadow-lg shadow-emerald-500/40 transition-transform hover:animate-wiggle">🥗</div>
    <span v-if="open" class="min-w-0">
      <span class="block truncate text-sm font-bold text-gray-900 dark:text-gray-100">NutriFlow</span>
      <span class="block text-xs text-gray-500 dark:text-gray-400">Nutrição leve, todo dia</span>
    </span>
  </button>

  <div class="space-y-1">
    <button v-for="item in NAV" :key="item.id" @click="S.state.page = item.id" :title="item.label" :aria-label="item.label" :aria-current="page === item.id ? 'page' : undefined" class="nf-nav-item relative flex h-11 w-full cursor-pointer items-center rounded-xl transition-all duration-200" :class="item.id === 'assistant' ? (page === item.id ? 'nf-ia-side nf-ia-side-on' : 'nf-ia-side') : (page === item.id ? 'bg-gradient-to-r from-emerald-500/15 to-teal-500/5 text-emerald-700 shadow-sm dark:from-emerald-400/20 dark:to-teal-400/5 dark:text-emerald-300' : 'text-gray-600 hover:bg-gray-100/70 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800/70 dark:hover:text-gray-200')">
      <div class="grid h-full w-12 place-content-center transition-transform" :class="page === item.id ? 'scale-110' : ''"><Icon :name="item.icon" :size="item.id === 'assistant' ? 18 : 16"/></div>
      <span v-if="open" class="text-sm" :class="item.id === 'assistant' ? 'font-semibold' : 'font-medium'">{{ item.label }}</span>
      <span v-if="page === item.id" class="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full" :class="item.id === 'assistant' ? 'bg-lime-300 dark:bg-emerald-900' : 'bg-gradient-to-b from-emerald-400 to-emerald-600 shadow shadow-emerald-500/50'"></span>
    </button>
  </div>

  <div class="mt-auto space-y-1">
    <div v-if="user" class="mb-2 flex items-center gap-3 rounded-xl border border-gray-200 p-2 transition-all hover:border-emerald-200 hover:bg-emerald-50/40 dark:border-gray-800 dark:hover:border-emerald-800 dark:hover:bg-emerald-900/10" :class="!open && 'justify-center'">
      <span class="grid size-10 shrink-0 place-content-center rounded-lg bg-emerald-50 text-xl dark:bg-emerald-900/30">{{ user.emoji }}</span>
      <div v-if="open" class="min-w-0">
        <span class="block truncate text-sm font-semibold text-gray-900 dark:text-gray-100">{{ user.name }}</span>
        <span class="block text-xs text-gray-500 dark:text-gray-400">{{ user.calorieGoal }} kcal/dia</span>
      </div>
    </div>
    <button @click="S.selectUser('')" title="Trocar perfil" class="flex h-10 w-full cursor-pointer items-center rounded-xl text-gray-500 transition-colors hover:bg-gray-50 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200">
      <div class="grid h-full w-12 place-content-center"><Icon name="log-out" :size="16"/></div>
      <span v-if="open" class="text-sm font-medium">Trocar perfil</span>
    </button>
    <button @click="S.state.sidebarOpen = !S.state.sidebarOpen" class="flex h-10 w-full cursor-pointer items-center rounded-xl text-gray-500 transition-colors hover:bg-gray-50 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200">
      <div class="grid h-full w-12 place-content-center transition-transform duration-300" :class="open ? 'rotate-0' : 'rotate-180'"><Icon name="chevrons-left" :size="16"/></div>
      <span v-if="open" class="text-sm font-medium">Recolher</span>
    </button>
  </div>
</nav>`,
  };

  /* ── Barra superior ────────────────────────────────────── */
  const TopBar = {
    name: "TopBar",
    setup() { return { S: Store, NAV: NAV }; },
    data() {
      return { searchOpen: false, searchTerm: "" };
    },
    computed: {
      page() { return Store.state.page; },
      title() {
        const found = NAV.find(function (n) { return n.id === Store.state.page; });
        return found ? found.label : "";
      },
      user() { return Store.user(); },
      settings() { return Store.state.settings; },
      bellOpen() { return Store.state.bellOpen; },
      perm() {
        void Store.state.settings.notificationsEnabled; // dependência reativa: recalcula ao mudar ajustes
        return Store.notifPermission();
      },
      next() {
        const now = new Date();
        const nowMin = now.getHours() * 60 + now.getMinutes();
        const times = this.settings.reminderTimes.slice().sort();
        const found = times.find(function (t) {
          const p = t.split(":");
          return Number(p[0]) * 60 + Number(p[1]) >= nowMin;
        });
        return found || times[0] || null;
      },
      kcalChip() {
        if (!this.user) return null;
        const kcal = Store.todayEntries().reduce(function (s, e) { return s + e.kcal * e.qty; }, 0);
        return Math.max(0, Math.round(this.user.calorieGoal - kcal));
      },
      waterChip() {
        return this.user ? Store.waterToday() + "/" + this.user.waterGoal : null;
      },
      /* Busca universal: telas + comidas (registro de um toque) */
      searchResults() {
        const term = this.searchTerm.trim().toLowerCase();
        if (!term) return { pages: [], foods: [] };
        return {
          pages: NAV.filter(function (n) {
            return (n.label + " " + n.short).toLowerCase().includes(term);
          }).slice(0, 4),
          foods: FOODS.filter(function (f) {
            return f.name.toLowerCase().includes(term);
          }).slice(0, 7),
        };
      },
      quickFoods() {
        return QUICK_ADD_IDS.slice(0, 4)
          .map(function (id) { return foodById(id); })
          .filter(Boolean);
      },
    },
    methods: {
      enableNotifs() {
        Store.enableNotifications();
      },
      goSettings() {
        Store.state.bellOpen = false;
        Store.state.page = "settings";
      },
      toggleSearch() {
        this.searchOpen = !this.searchOpen;
        this.searchTerm = "";
        if (this.searchOpen) {
          this.$nextTick(() => {
            if (this.$refs.searchInput) this.$refs.searchInput.focus();
          });
        }
      },
      closeSearch() {
        this.searchOpen = false;
      },
      goToPage(id) {
        this.searchOpen = false;
        Store.state.page = id;
      },
      addFromSearch(f) {
        const ok = Store.quickAddFood(f.id);
        if (ok) this.searchOpen = false;
      },
      enterSearch() {
        const r = this.searchResults;
        if (r.foods.length) this.addFromSearch(r.foods[0]);
        else if (r.pages.length) this.goToPage(r.pages[0].id);
      },
    },
    template: `
<header class="nf-topbar sticky top-0 z-30 flex items-center justify-between border-b border-gray-200 bg-white/80 px-4 py-3 backdrop-blur md:px-8 dark:border-gray-800 dark:bg-gray-950/80">
  <div class="flex min-w-0 items-center gap-3">
    <!-- No celular a barra inferior já mostra a seção ativa. O topo fica
         com a marca, que também é o alvo do voo da splash. O título da
         página continua no tablet/desktop, onde a sidebar está visível. -->
    <button type="button" @click="S.state.page = 'dashboard'" data-nf-brand-target="topbar" class="grid size-10 shrink-0 cursor-pointer place-content-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-xl shadow-lg shadow-emerald-500/30 transition-transform hover:scale-105 active:scale-95 md:hidden" aria-label="Ir para o Início" title="NutriFlow — Início">🥗</button>
    <h1 :key="title" class="nf-page-title hidden animate-fade-up text-lg font-bold text-gray-900 md:block md:text-xl dark:text-gray-100">{{ title }}</h1>
    <div v-if="kcalChip !== null" class="hidden items-center gap-2 lg:flex">
      <button @click="S.pulseCard('kcal')" title="Ver card de Calorias no Início" class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-gray-200 bg-gray-50 px-3 text-xs font-medium text-gray-600 transition-colors hover:border-emerald-400 hover:text-emerald-700 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300 dark:hover:border-emerald-600 dark:hover:text-emerald-300">🔥 {{ kcalChip }} kcal restantes</button>
      <button @click="S.pulseCard('water')" title="Ver card de Água no Início" class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-gray-200 bg-gray-50 px-3 text-xs font-medium text-gray-600 transition-colors hover:border-sky-400 hover:text-sky-700 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300 dark:hover:border-sky-600 dark:hover:text-sky-300">💧 {{ waterChip }} copos</button>
    </div>
  </div>
  <div class="flex items-center gap-2">
    <!-- Busca universal: comida de um toque a partir de qualquer tela -->
    <div class="relative">
      <button @click="toggleSearch" aria-label="Buscar comidas e telas" title="Buscar comidas e telas" class="inline-flex h-10 w-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white text-gray-700 transition-all hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800">
        <Icon name="search" :size="16"/>
      </button>
      <template v-if="searchOpen">
        <div class="fixed inset-0 z-10 bg-gray-950/40" @click="closeSearch"></div>
        <div class="fixed inset-x-3 top-16 z-20 animate-pop-in rounded-2xl border border-gray-200 bg-white p-3 shadow-xl sm:absolute sm:right-0 sm:inset-x-auto sm:top-full sm:mt-2 sm:w-[min(93vw,410px)] dark:border-gray-800 dark:bg-gray-900">
          <div class="flex items-center gap-2 rounded-xl bg-gray-100 px-3 dark:bg-gray-800">
            <span class="text-gray-400"><Icon name="search" :size="14"/></span>
            <input ref="searchInput" v-model="searchTerm" @keydown.esc="closeSearch" @keydown.enter="enterSearch" type="text" placeholder="banana, ovo, receitas, ajustes…" autocomplete="off" spellcheck="false" class="h-10 w-full bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400 dark:text-gray-100">
            <button @click="closeSearch" class="cursor-pointer text-gray-400 transition-colors hover:text-gray-600 dark:hover:text-gray-200" aria-label="Fechar busca">
              <Icon name="x" :size="16"/>
            </button>
          </div>
          <div class="mt-2 max-h-72 overflow-y-auto">
            <template v-if="!searchTerm.trim()">
              <p class="px-1 pb-1 text-[10px] font-semibold uppercase tracking-wider text-gray-400">Sugeridos agora</p>
              <button v-for="f in quickFoods" :key="f.id" @click="addFromSearch(f)" class="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2 py-2 text-left transition-colors hover:bg-gray-100 dark:hover:bg-gray-800">
                <span class="text-lg">{{ f.emoji }}</span>
                <span class="min-w-0 flex-1">
                  <span class="block truncate text-sm font-medium text-gray-900 dark:text-gray-100">{{ f.name }}</span>
                  <span class="block text-xs text-gray-400 dark:text-gray-500">{{ f.kcal }} kcal · {{ f.portion }}</span>
                </span>
                <span class="grid size-7 shrink-0 place-content-center rounded-lg bg-emerald-500 text-white shadow-sm transition-all hover:bg-emerald-600 active:scale-90"><Icon name="plus" :size="14"/></span>
              </button>
              <p class="px-1 pt-1 text-[10px] text-gray-400">Toque = registra · Enter = 1º resultado · Esc fecha</p>
            </template>
            <template v-else>
              <template v-if="searchResults.pages.length">
                <p class="px-1 pb-1 text-[10px] font-semibold uppercase tracking-wider text-gray-400">Telas</p>
                <button v-for="p in searchResults.pages" :key="p.id" @click="goToPage(p.id)" class="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2 py-2 text-left transition-colors hover:bg-gray-100 dark:hover:bg-gray-800">
                  <span class="grid size-8 shrink-0 place-content-center rounded-lg bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-300"><Icon :name="p.icon" :size="14"/></span>
                  <span class="truncate text-sm font-medium text-gray-900 dark:text-gray-100">{{ p.label }}</span>
                </button>
              </template>
              <template v-if="searchResults.foods.length">
                <p class="px-1 pb-1 pt-1 text-[10px] font-semibold uppercase tracking-wider text-gray-400">Comidas — toque para registrar na refeição atual</p>
                <button v-for="f in searchResults.foods" :key="f.id" @click="addFromSearch(f)" class="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2 py-2 text-left transition-colors hover:bg-gray-100 dark:hover:bg-gray-800">
                  <span class="text-lg">{{ f.emoji }}</span>
                  <span class="min-w-0 flex-1">
                    <span class="block truncate text-sm font-medium text-gray-900 dark:text-gray-100">{{ f.name }}</span>
                    <span class="block text-xs text-gray-400 dark:text-gray-500">{{ f.kcal }} kcal · {{ f.portion }}</span>
                  </span>
                  <span class="grid size-7 shrink-0 place-content-center rounded-lg bg-emerald-500 text-white shadow-sm transition-all hover:bg-emerald-600 active:scale-90"><Icon name="plus" :size="14"/></span>
                </button>
              </template>
              <div v-if="!searchResults.pages.length && !searchResults.foods.length" class="px-2 py-6 text-center">
                <p class="text-sm text-gray-500 dark:text-gray-400">Nada encontrado para “{{ searchTerm }}”</p>
                <p class="mt-1 text-xs text-gray-400 dark:text-gray-500">tente “banana”, “ovo”, “receitas”…</p>
              </div>
            </template>
          </div>
        </div>
      </template>
    </div>

    <div class="relative">
      <button @click="S.state.bellOpen = !S.state.bellOpen" aria-label="Notificações" class="relative inline-flex h-10 w-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white text-gray-700 transition-all hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800">
        <Icon name="bell" :size="16"/>
        <span v-if="!settings.notificationsEnabled" class="absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-amber-400"></span>
      </button>
      <template v-if="bellOpen">
        <div class="fixed inset-0 z-10" @click="S.state.bellOpen = false"></div>
        <div class="absolute right-0 z-20 mt-2 w-72 animate-pop-in rounded-2xl border border-gray-200 bg-white p-4 shadow-lg dark:border-gray-800 dark:bg-gray-900">
          <div class="mb-3 flex items-center justify-between">
            <span class="text-sm font-semibold text-gray-900 dark:text-gray-100">Lembretes</span>
            <button @click="S.state.bellOpen = false" class="cursor-pointer text-gray-400 hover:text-gray-600 dark:hover:text-gray-200" aria-label="Fechar">
              <Icon name="x" :size="16"/>
            </button>
          </div>
          <p class="mb-1 text-sm text-gray-600 dark:text-gray-400">Próximo lembrete: <span class="font-semibold text-emerald-600 dark:text-emerald-400">{{ next || "—" }}</span></p>
          <p class="mb-3 text-xs text-gray-500 dark:text-gray-500">{{ settings.reminderTimes.join(" · ") }}</p>
          <button v-if="perm !== 'granted' && perm !== 'unsupported'" @click="enableNotifs" class="mb-2 inline-flex h-8 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-500 px-3 text-xs font-medium text-white shadow-sm transition-all hover:bg-emerald-600">🔔 Ativar notificações</button>
          <button @click="goSettings" class="inline-flex h-8 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-3 text-xs font-medium text-gray-700 transition-all hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800">Configurar</button>
        </div>
      </template>
    </div>

    <button @click="S.updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })" aria-label="Alternar tema" class="inline-flex h-10 w-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white text-gray-700 transition-all hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800">
      <Icon :name="settings.theme === 'dark' ? 'sun' : 'moon'" :size="16"/>
    </button>

    <button @click="S.state.page = 'settings'" aria-label="Perfil" class="grid size-10 cursor-pointer place-content-center rounded-xl border border-gray-200 bg-white text-lg transition-colors hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:hover:bg-gray-800">
      {{ user ? user.emoji : "👤" }}
    </button>
  </div>
</header>`,
  };

  /* ── Navegação inferior (celular) ──────────────────────── */
  const MobileNav = {
    name: "MobileNav",
    setup() { return { S: Store, NAV: NAV }; },
    computed: {
      page() { return Store.state.page; },
      items() { return NAV.filter(function (n) { return n.id !== "settings"; }); },
    },
    template: `
<nav class="nf-mobile-nav fixed bottom-0 left-0 right-0 z-30 flex border-t border-gray-200 bg-white/95 px-1 backdrop-blur md:hidden dark:border-gray-800 dark:bg-gray-950/95">
  <button v-for="item in items" :key="item.id" @click="S.state.page = item.id" :aria-label="item.label" :aria-current="page === item.id ? 'page' : undefined" class="relative flex flex-1 cursor-pointer flex-col items-center gap-0.5 py-2.5 text-[9px] font-medium" :class="item.id === 'assistant' ? 'nf-ia-tab' : (page === item.id ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-500 dark:text-gray-400')">
    <span v-if="page === item.id && item.id !== 'assistant'" class="absolute -top-px left-1/2 h-0.5 w-8 -translate-x-1/2 rounded-full bg-gradient-to-r from-emerald-400 to-emerald-600"></span>
    <template v-if="item.id === 'assistant'">
      <span class="nf-ia-chip" :class="page === item.id ? 'nf-ia-chip-on' : ''">
        <Icon :name="item.icon" :size="21"/>
        <span class="nf-ia-label">{{ item.short }}</span>
      </span>
    </template>
    <template v-else>
      <span class="transition-transform duration-200" :class="page === item.id ? '-translate-y-0.5 scale-110' : ''">
        <Icon :name="item.icon" :size="20"/>
      </span>
      {{ item.short }}
    </template>
  </button>
</nav>`,
  };

  /* ── Splash de abertura ──────────────────────────────────
     Abre sempre, inclusive no primeiro acesso (antes do onboarding).
     Primeiro acesso: convite + tour rápido pelos recursos.
     Retorno: entrada com saudação personalizada.
     Abre do vazio do tema (preto no escuro / branco no claro), ganha
     luz, marca e conteúdo, e fecha em íris ao entrar no app. Tudo em
     CSS (transform/opacity/filter), some do DOM ao terminar e respeita
     prefers-reduced-motion. Toque em qualquer lugar (ou Esc) pula. */
  const SplashScreen = {
    name: "SplashScreen",
    setup() { return { S: Store }; },
    data() {
      return {
        leaving: false,
        fastExit: false,
        reduceMotion: false,
        ready: false,
        fly: null,
        featureIdx: 0,
        tourStarted: false,
        ripples: [],
        features: [
          { id: "meals", emoji: "🍽️", label: "Refeições", short: "Monte seu prato", text: "Monte o prato e escolha a refeição" },
          { id: "water", emoji: "💧", label: "Hidratação", short: "Meta de água", text: "Bata sua meta de água do dia" },
          { id: "recipes", emoji: "👩‍🍳", label: "Receitas", short: "Ideias da semana", text: "Receitas com o que já tem em casa" },
          { id: "stats", emoji: "📊", label: "Evolução", short: "Sua evolução", text: "Macros, peso, ofensiva e conquistas" },
        ],
        foods: [
          { emoji: "🍎", top: "12%", left: "5%", size: "2.2rem", opacity: ".20", delay: "-1.4s", dur: "8s" },
          { emoji: "🥦", top: "18%", left: "89%", size: "2rem", opacity: ".18", delay: "-3.2s", dur: "8.8s" },
          { emoji: "🥑", top: "74%", left: "6%", size: "2.1rem", opacity: ".20", delay: "-2.1s", dur: "7.6s" },
          { emoji: "🍓", top: "80%", left: "88%", size: "1.9rem", opacity: ".18", delay: "-4.3s", dur: "8.2s" },
          { emoji: "🍋", top: "44%", left: "2%", size: "1.6rem", opacity: ".13", delay: "-0.6s", dur: "9s" },
          { emoji: "🥕", top: "55%", left: "95%", size: "1.7rem", opacity: ".13", delay: "-5s", dur: "8.1s" },
          { emoji: "🍊", top: "7%", left: "74%", size: "1.5rem", opacity: ".13", delay: "-2.6s", dur: "8.4s" },
          { emoji: "🥚", top: "88%", left: "34%", size: "1.4rem", opacity: ".12", delay: "-3.8s", dur: "9.2s" },
          { emoji: "🌿", top: "30%", left: "96%", size: "1.5rem", opacity: ".12", delay: "-1.8s", dur: "8.6s" },
          { emoji: "🍇", top: "84%", left: "70%", size: "1.5rem", opacity: ".13", delay: "-4.8s", dur: "8.9s" },
        ],
        spores: [
          { left: "12%", bottom: "16%", size: "4px", delay: "-2s", dur: "9s", drift: "18px" },
          { left: "22%", bottom: "8%", size: "3px", delay: "-5.4s", dur: "11s", drift: "-14px" },
          { left: "34%", bottom: "20%", size: "5px", delay: "-7s", dur: "10s", drift: "22px" },
          { left: "47%", bottom: "6%", size: "3px", delay: "-1.2s", dur: "8.6s", drift: "-18px" },
          { left: "58%", bottom: "18%", size: "4px", delay: "-3.8s", dur: "12s", drift: "12px" },
          { left: "68%", bottom: "9%", size: "3px", delay: "-6.1s", dur: "9.4s", drift: "-20px" },
          { left: "78%", bottom: "22%", size: "5px", delay: "-4.5s", dur: "10.6s", drift: "16px" },
          { left: "88%", bottom: "12%", size: "3px", delay: "-8s", dur: "11.5s", drift: "-12px" },
          { left: "7%", bottom: "34%", size: "3px", delay: "-3s", dur: "10.2s", drift: "20px" },
          { left: "93%", bottom: "40%", size: "4px", delay: "-6.6s", dur: "9.8s", drift: "-16px" },
        ],
      };
    },
    computed: {
      isDark() {
        return Store.state.settings.theme === "dark";
      },
      firstAccess() {
        return Store.state.users.length === 0;
      },
      user() {
        return Store.user();
      },
      firstName() {
        const u = this.user;
        return u && u.name ? u.name.trim().split(/\s+/)[0] : "";
      },
      duration() {
        if (this.reduceMotion) return 1300;
        return this.firstAccess ? 4000 : 3800;
      },
      exitMs() {
        if (this.reduceMotion) return 180;
        return this.fastExit ? 420 : 700;
      },
      progressDelay() {
        return this.reduceMotion ? 120 : 400;
      },
      progressDuration() {
        return Math.max(350, this.duration - this.progressDelay - 350);
      },
      currentFeature() {
        return this.features[this.featureIdx] || this.features[0];
      },
      titleWords() {
        return this.firstAccess
          ? ["Bem-vindo", "ao", "NutriFlow"]
          : ["Seu", "dia", "mais", "leve."];
      },
      kicker() {
        if (this.firstAccess) return "Seu ritual diário de nutrição";
        if (this.user) return Store.greeting() + (this.firstName ? ", " + this.firstName : "");
        return "Bom te ver de novo";
      },
      subtitle() {
        if (this.firstAccess) {
          return "Refeições, água, receitas e evolução em um só lugar. Vamos montar seu perfil?";
        }
        if (this.user) {
          return "Tudo pronto por aqui. Vamos cuidar de você, um passo de cada vez.";
        }
        return "Escolha seu perfil para continuar de onde parou.";
      },
      statusLabel() {
        if (this.ready) return "Tudo pronto";
        return this.firstAccess ? "Preparando seu primeiro dia" : "Abrindo seu dia";
      },
    },
    mounted() {
      this.reduceMotion = !!(
        window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      );
      /* A splash cobre a tela e bloqueia roda/toque/teclas de rolagem sem
         remover a barra de rolagem do documento. Assim o dashboard atrás não
         muda de largura no crossfade e a logo pousa no lugar exato. */
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      this._rippleTimers = new Set();
      this._rippleSeq = 0;
      this._manualUntil = 0;
      this._mountedAt = performance.now();
      this._cardsEntered = 0;
      const self = this;
      this.$nextTick(function () { self.startProgress(); });
      this._leaveTimer = setTimeout(function () { self.leave(); }, this.duration);
      if (this.reduceMotion) {
        this.featureIdx = this.features.length - 1;
        this.tourStarted = true;
      }
      window.addEventListener("keydown", this.onKey);
    },
    beforeUnmount() {
      clearTimeout(this._leaveTimer);
      clearTimeout(this._fadeTimer);
      clearTimeout(this._manualTimer);
      if (this._pctRaf) cancelAnimationFrame(this._pctRaf);
      if (this._pointerRaf) cancelAnimationFrame(this._pointerRaf);
      if (this._rippleTimers) {
        this._rippleTimers.forEach(function (t) { clearTimeout(t); });
        this._rippleTimers.clear();
      }
      window.removeEventListener("keydown", this.onKey);
    },
    methods: {
      startProgress() {
        const el = this.$refs.pctEl;
        const fill = this.$refs.fillEl;
        if (!el) return;
        if (this.reduceMotion) {
          el.textContent = "100%";
          if (fill) fill.style.transform = "scaleX(1)";
          this.ready = true;
          return;
        }
        const self = this;
        const start = performance.now() + this.progressDelay;
        const total = this.progressDuration;
        function frame(now) {
          if (!self.$el || self.leaving) return;
          const p = Math.max(0, Math.min(1, (now - start) / total));
          const pct = Math.round(p * 100);
          if (pct !== self._lastPct) {
            self._lastPct = pct;
            el.textContent = pct + "%";
          }
          if (fill) fill.style.transform = "scaleX(" + p.toFixed(4) + ")";
          if (p >= 1 && !self.ready) self.ready = true;
          /* O tour começa no animationend do último card, nunca antes de a
             cascata terminar. Cada card ativo dá um pop e o último fica
             aceso até o fim, sem trocas de última hora. */
          if (self.tourStarted && self._tourStep > 0 && Date.now() > self._manualUntil) {
            const raw = Math.floor((now - self._tourStartedAt) / self._tourStep);
            const idx = Math.max(0, Math.min(self.features.length - 1, raw));
            if (idx !== self.featureIdx) self.featureIdx = idx;
          }
          if (p < 1) self._pctRaf = requestAnimationFrame(frame);
        }
        self._pctRaf = requestAnimationFrame(frame);
      },
      startTour() {
        if (this.tourStarted || this.leaving || this.reduceMotion) return;
        this.tourStarted = true;
        this.featureIdx = 0;
        this._tourStartedAt = performance.now();
        const end = (this._mountedAt || this._tourStartedAt) + this.duration - 800;
        this._tourStep = Math.max(180, (end - this._tourStartedAt) / (this.features.length - 1));
      },
      onCardEntered(e) {
        if (this.leaving || this.tourStarted) return;
        if (e.target !== e.currentTarget || e.animationName !== "nfsp-rise") return;
        this._cardsEntered = (this._cardsEntered || 0) + 1;
        if (this._cardsEntered >= this.features.length) this.startTour();
      },
      pickFeature(i) {
        if (this.leaving) return;
        if (!this._tourStep) {
          const end = (this._mountedAt || performance.now()) + this.duration - 800;
          this._tourStep = Math.max(180, (end - performance.now()) / (this.features.length - 1));
        }
        this.tourStarted = true;
        this.featureIdx = i;
        if (!this._tourStartedAt) {
          this._tourStartedAt = performance.now() - i * this._tourStep;
        }
        clearTimeout(this._manualTimer);
        if (this.reduceMotion) return;
        const self = this;
        this._manualUntil = Date.now() + 2500;
        this._manualTimer = setTimeout(function () { self._manualUntil = 0; }, 2500);
      },
      trackPointer(e) {
        if (this.reduceMotion || this.leaving || !this.$el) return;
        this._pointer = { x: e.clientX, y: e.clientY };
        if (this._pointerRaf) return;
        const self = this;
        this._pointerRaf = requestAnimationFrame(function () {
          self._pointerRaf = 0;
          const p = self._pointer;
          const el = self.$el;
          if (!p || !el) return;
          const w = window.innerWidth || 1;
          const h = window.innerHeight || 1;
          el.style.setProperty("--nf-mx", p.x + "px");
          el.style.setProperty("--nf-my", p.y + "px");
          el.style.setProperty("--nf-px", ((p.x / w) * 2 - 1).toFixed(3));
          el.style.setProperty("--nf-py", ((p.y / h) * 2 - 1).toFixed(3));
        });
      },
      spawnRipple(x, y) {
        if (this.reduceMotion) return;
        const id = ++this._rippleSeq;
        this.ripples.push({ id: id, x: x, y: y });
        if (this.ripples.length > 6) this.ripples.shift();
        const self = this;
        const timer = setTimeout(function () {
          self.ripples = self.ripples.filter(function (r) { return r.id !== id; });
          self._rippleTimers.delete(timer);
        }, 950);
        this._rippleTimers.add(timer);
      },
      onPointerDown(e) {
        if (this.leaving) return;
        this.spawnRipple(e.clientX, e.clientY);
      },
      onSplashClick() {
        if (this.leaving) return;
        this.leave(true); /* toque/Esc: saída rápida */
      },
      onScrollAttempt() {
        /* Só existe para o .prevent do wheel/touchmove durante a splash. */
      },
      onKey(e) {
        if (e.key === "Escape") {
          this.leave(true);
          return;
        }
        /* Teclas de rolagem não podem empurrar o dashboard por trás da
           splash. Espaço continua funcionando no botão/card focado. */
        if (e.key === "PageDown" || e.key === "PageUp" || e.key === "Home" ||
            e.key === "End" || e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          return;
        }
        const tag = e.target && e.target.tagName;
        if (e.key === " " && tag !== "BUTTON" && tag !== "A" &&
            tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") {
          e.preventDefault();
        }
      },
      flightTarget() {
        const visible = function (el) {
          return !!el && el.getClientRects().length > 0;
        };
        const box = function (el) {
          const rect = el.getBoundingClientRect();
          const own = parseFloat(window.getComputedStyle(el).fontSize) || 0;
          /* O Tailwind do CDN pode gerar text-2xl/text-5xl alguns frames
             depois; usa a proporção do quadrado como piso para o emoji não
             pousar minúsculo se a classe ainda não estiver pronta. */
          return {
            rect: rect,
            font: Math.max(own, rect.width * 0.56),
          };
        };
        /* Sem perfil selecionado, a tela seguinte é o cadastro/onboarding:
           a marca grande e centralizada é o alvo real do voo. */
        if (!this.user) {
          const onboarding = document.querySelector('[data-nf-brand-target="onboarding"]');
          if (visible(onboarding)) return box(onboarding);
        }
        /* Com perfil, o alvo é a marca real da sidebar (aberta ou recolhida).
           Medir o elemento do dashboard evita depender de um slot fixo. */
        /* A tela de boas-vindas tem a própria marca no topo; nela não
           existe sidebar nem topbar para receber o voo. */
        const welcome = document.querySelector('[data-nf-brand-target="welcome"]');
        if (visible(welcome)) return box(welcome);
        const sidebar = document.querySelector('[data-nf-brand-target="sidebar"]');
        if (visible(sidebar)) return box(sidebar);
        /* No celular a sidebar fica oculta; a marca da topbar é o alvo
           real. Medir o botão evita pousar em cima do título da página. */
        const topbarBrand = document.querySelector('[data-nf-brand-target="topbar"]');
        if (visible(topbarBrand)) return box(topbarBrand);
        const topbar = document.querySelector(".nf-topbar");
        if (visible(topbar)) {
          const r = topbar.getBoundingClientRect();
          const size = window.innerWidth >= 640 ? 44 : 36;
          return {
            rect: {
              left: r.left + 16,
              top: r.top + (r.height - size) / 2,
              width: size,
              height: size,
            },
            font: size * 0.55,
          };
        }
        const slot = this.$refs.brandSlot;
        if (!visible(slot)) return null;
        const r = slot.getBoundingClientRect();
        return { rect: r, font: r.width * 0.55 };
      },
      buildFlight() {
        if (this.reduceMotion) return;
        const core = this.$refs.core;
        if (!core) return;
        const a = core.getBoundingClientRect();
        if (!a.width) return;
        const target = this.flightTarget();
        if (!target) return;
        const b = target.rect;
        if (!b.width) return;
        const style = window.getComputedStyle(core);
        const scale = b.width / a.width;
        this.fly = {
          x: a.left,
          y: a.top,
          w: a.width,
          h: a.height,
          dx: (b.left + b.width / 2) - (a.left + a.width / 2),
          dy: (b.top + b.height / 2) - (a.top + a.height / 2),
          scale: scale,
          /* Escalas intermediárias acompanham o alvo: o ícone encolhe de
             verdade ao voar para a sidebar, mas quase não muda de tamanho
             quando pousa na logo grande do cadastro. */
          midA: 1 - (1 - scale) * 0.42,
          midB: 1 - (1 - scale) * 0.78,
          /* A fonte base é dividida pela escala para o emoji pousar no mesmo
             tamanho visual do alvo, sem ficar cortado dentro do quadrado. */
          font: target.font / scale + "px",
        };
      },
      leave(fast) {
        if (this.leaving) return;
        this.fastExit = fast === true;
        this.buildFlight();
        this.leaving = true;
        this.ready = true;
        clearTimeout(this._leaveTimer);
        clearTimeout(this._manualTimer);
        if (this._pctRaf) {
          cancelAnimationFrame(this._pctRaf);
          this._pctRaf = 0;
        }
        if (this.$refs.pctEl) this.$refs.pctEl.textContent = "100%";
        if (this.$refs.fillEl) this.$refs.fillEl.style.transform = "scaleX(1)";
        const self = this;
        this._fadeTimer = setTimeout(function () {
          Store.skipSplash();
        }, this.exitMs);
      },
    },
    template: `
<div class="nf-splash-scope fixed inset-0 z-[60] flex cursor-pointer select-none items-center justify-center overflow-hidden" :class="[isDark ? 'nf-sp-dark' : 'nf-sp-light', leaving ? 'nf-sp-leaving' : '', leaving && fastExit ? 'nf-sp-fast' : '']" role="dialog" aria-modal="true" aria-label="Abertura do NutriFlow" @pointermove="trackPointer" @pointerdown="onPointerDown" @click="onSplashClick" @wheel.prevent="onScrollAttempt" @touchmove.prevent="onScrollAttempt">
  <!-- o vazio do tema: preto ou branco, revelado pela luz -->
  <div class="nf-sp-base"></div>
  <div class="nf-sp-aurora nf-sp-aurora-a"></div>
  <div class="nf-sp-aurora nf-sp-aurora-b"></div>
  <div class="nf-sp-aurora nf-sp-aurora-c"></div>
  <div class="nf-sp-grid"></div>
  <div class="nf-sp-bloom"></div>
  <div class="nf-sp-glow"></div>
  <div class="nf-sp-sweep"></div>
  <div v-for="(p, i) in foods" :key="'food-' + i" class="nf-sp-food select-none" :style="{ top: p.top, left: p.left, fontSize: p.size, '--fo': p.opacity, '--fd': p.dur, '--fdel': p.delay }" aria-hidden="true">{{ p.emoji }}</div>
  <div v-for="(p, i) in spores" :key="'spore-' + i" class="nf-sp-spore" :style="{ left: p.left, bottom: p.bottom, width: p.size, height: p.size, '--sx': p.drift, '--sd': p.dur, '--sdel': p.delay }" aria-hidden="true"></div>
  <div class="nf-sp-void"></div>

  <!-- marca no topo: o slot é só fallback; o alvo real é medido no dashboard/onboarding -->
  <div class="nf-sp-top absolute inset-x-0 top-0 z-30 flex items-center justify-between px-5">
    <div class="nf-sp-top-in nf-sp-top-brand flex items-center gap-2.5">
      <span ref="brandSlot" class="nf-sp-brand-slot grid size-9 shrink-0 place-content-center sm:size-11" aria-hidden="true"></span>
      <span class="flex flex-col leading-none">
        <span class="text-sm font-extrabold tracking-tight sm:text-base">NutriFlow</span>
        <span class="nf-sp-hint mt-1 hidden text-[9px] font-semibold uppercase tracking-[0.16em] sm:block">nutrição leve, todo dia</span>
      </span>
    </div>
  </div>

  <!-- centro -->
  <div class="nf-sp-content-wrap relative z-10 flex h-full w-full max-w-3xl flex-col items-center justify-center px-5 py-20 text-center sm:px-8">
    <div class="nf-sp-emblem">
      <div class="nf-sp-tilt">
        <span class="nf-sp-halo"></span>
        <span class="nf-sp-ring nf-sp-ring-a"></span>
        <span class="nf-sp-ring nf-sp-ring-b"></span>
        <span class="nf-sp-orbit"></span>
        <div class="nf-sp-core-pop">
          <div ref="core" class="nf-sp-core">🥗</div>
        </div>
        <span class="nf-sp-chip nf-sp-chip-a">🎯 <span>metas no ritmo</span></span>
        <span class="nf-sp-chip nf-sp-chip-b">🔥 <span>ofensiva</span></span>
      </div>
    </div>

    <p class="nf-sp-rise nf-sp-kicker mt-7 max-w-full truncate text-[9px] font-extrabold uppercase tracking-[0.34em] sm:mt-9 sm:text-[11px]" style="animation-delay:.55s">{{ kicker }}</p>
    <h1 class="nf-sp-title mt-3 max-w-2xl text-[2.3rem] font-black leading-[.98] tracking-[-0.045em] sm:text-6xl" :aria-label="titleWords.join(' ')">
      <span v-for="(w, i) in titleWords" :key="w + '-' + i" aria-hidden="true" class="nf-sp-word mr-2 last:mr-0 sm:mr-3" :class="i === titleWords.length - 1 ? 'nf-sp-accent' : ''" :style="{ animationDelay: (0.63 + i * 0.085) + 's' }">{{ w }}</span>
    </h1>
    <p class="nf-sp-rise nf-sp-sub mt-4 max-w-sm text-[12.5px] leading-relaxed sm:max-w-md sm:text-[15px]" style="animation-delay:.98s">{{ subtitle }}</p>

    <div class="mt-6 grid w-full grid-cols-2 gap-2 sm:mt-8 sm:grid-cols-4 sm:gap-2.5">
      <div v-for="(f, i) in features" :key="f.id" class="nf-sp-feature-wrap min-w-0" :style="{ animationDelay: (1.04 + i * 0.06) + 's' }" @animationend="onCardEntered">
        <button type="button" @click.stop="pickFeature(i)" :aria-pressed="tourStarted && featureIdx === i" class="nf-sp-feature h-full w-full cursor-pointer rounded-xl px-3 py-2.5 text-left sm:rounded-2xl sm:px-3.5 sm:py-3" :class="{ 'is-active': tourStarted && featureIdx === i }">
          <span class="flex items-center gap-2.5">
            <span class="nf-sp-feature-icon grid size-8 shrink-0 place-content-center rounded-lg text-base sm:size-9 sm:rounded-xl sm:text-lg" :class="{ 'animate-wiggle': tourStarted && featureIdx === i }">{{ f.emoji }}</span>
            <span class="min-w-0">
              <span class="block truncate text-[11px] font-extrabold tracking-tight sm:text-xs">{{ f.label }}</span>
              <span class="nf-sp-feature-desc mt-0.5 hidden truncate text-[10px] font-medium sm:block">{{ f.short }}</span>
            </span>
          </span>
          <span v-if="tourStarted && featureIdx === i" class="nf-sp-feature-bar"></span>
        </button>
      </div>
    </div>

    <div class="nf-sp-spotlight nf-sp-rise mt-3 flex min-h-9 max-w-full items-center justify-center gap-2 rounded-full px-4 py-1.5 backdrop-blur sm:mt-4 sm:min-h-10 sm:py-2" style="animation-delay:1.3s">
      <span :key="'feat-' + featureIdx" class="animate-pop-in text-sm sm:text-base">{{ currentFeature.emoji }}</span>
      <span class="truncate text-[11px] font-semibold sm:text-[13px]">{{ currentFeature.text }}</span>
    </div>

    <div class="nf-sp-rise mt-5 flex w-full flex-col items-center sm:mt-6" style="animation-delay:1.42s">
      <div class="w-52 sm:w-64">
        <div class="mb-2 flex items-center justify-between gap-3">
          <span class="nf-sp-status text-[9px] font-bold uppercase tracking-[0.18em] sm:text-[10px]">{{ statusLabel }}</span>
          <span ref="pctEl" class="nf-sp-pct text-[10px] font-extrabold tabular-nums sm:text-[11px]">0%</span>
        </div>
        <div class="nf-sp-progress-track h-1.5 w-full overflow-hidden rounded-full">
          <div ref="fillEl" class="nf-sp-progress-fill"></div>
        </div>
      </div>
      <div class="mt-3.5 flex min-h-10 items-center justify-center sm:mt-4 sm:min-h-11">
        <button v-if="firstAccess" type="button" @click.stop="leave(false)" class="nf-sp-cta inline-flex h-10 cursor-pointer items-center gap-2 rounded-full px-5 text-[13px] font-extrabold transition-transform hover:scale-[1.04] active:scale-95 sm:h-11 sm:px-6 sm:text-sm" style="animation-delay:1.55s">
          Começar agora <Icon name="chevron-right" :size="16"/>
        </button>
        <p v-else class="nf-sp-dots flex items-center gap-1.5 text-[11px] font-semibold tracking-wide sm:text-xs">
          Entrando no seu dia
          <span class="flex items-center gap-0.5">
            <span class="nf-dot inline-block size-1 rounded-full bg-current"></span>
            <span class="nf-dot inline-block size-1 rounded-full bg-current"></span>
            <span class="nf-dot inline-block size-1 rounded-full bg-current"></span>
          </span>
        </p>
      </div>
      <p class="nf-sp-hint mt-1 text-[9px] font-medium tracking-wide sm:text-[10px]">toque em qualquer lugar para pular</p>
    </div>
  </div>

  <!-- o palco apaga para o vazio do tema e deixa só o ícone em cena -->
  <div class="nf-sp-exit-veil" aria-hidden="true"></div>

  <!-- o ícone que decola para o alvo real (sidebar ou logo do cadastro) -->
  <div v-if="fly" class="nf-sp-fly" :style="{ left: fly.x + 'px', top: fly.y + 'px', width: fly.w + 'px', height: fly.h + 'px', fontSize: fly.font, '--nf-fly-x': fly.dx + 'px', '--nf-fly-y': fly.dy + 'px', '--nf-fly-s': fly.scale, '--nf-fly-a': fly.midA, '--nf-fly-b': fly.midB }" aria-hidden="true">🥗</div>

  <!-- ondas do toque -->
  <span v-for="r in ripples" :key="r.id" class="nf-sp-ripple" :style="{ left: r.x + 'px', top: r.y + 'px' }" aria-hidden="true"></span>
</div>`,
  };

  /* ── Toast ─────────────────────────────────────────────── */
  const ToastHost = {
    name: "ToastHost",
    setup() { return { S: Store }; },
    template: `
<div v-if="S.state.toast" class="fixed bottom-20 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 md:bottom-8" role="status" aria-live="polite">
  <div class="animate-toast-in flex items-center gap-3 rounded-2xl bg-gray-900 px-5 py-3 text-sm font-medium text-white shadow-xl dark:bg-white dark:text-gray-900">
    <span class="min-w-0 flex-1">✨ {{ S.state.toast }}</span>
    <button v-if="S.state.toastAction" type="button" @click="S.runToastAction()" class="shrink-0 cursor-pointer rounded-lg bg-white/15 px-2.5 py-1 text-xs font-bold text-white transition-colors hover:bg-white/25 dark:bg-gray-900/10 dark:text-gray-900 dark:hover:bg-gray-900/20">{{ S.state.toastAction.label || 'Desfazer' }}</button>
  </div>
</div>`,
  };

  /* ── Componente raiz ───────────────────────────────────── */
  const PAGE_MAP = {
    dashboard: "DashboardPage",
    meals: "MealsPage",
    recipes: "RecipesPage",
    assistant: "AssistantPage",
    planner: "PlannerPage",
    shopping: "ShoppingPage",
    stats: "StatsPage",
    settings: "SettingsPage",
  };

  /* ── Camada de celebração ────────────────────────────────
     Confete 100% CSS (transform/opacity só — GPU-friendly):
     entra, dança ~3s e o Store limpa o estado → desmonta do
     DOM. prefers-reduced-motion desliga tudo (regra global). */
  const CelebrationLayer = {
    name: "CelebrationLayer",
    setup() { return { S: Store }; },
    data() {
      const colors = ["#34d399", "#2dd4bf", "#fbbf24", "#fb7185", "#38bdf8", "#a3e635"];
      const bits = [];
      for (let i = 0; i < 20; i++) {
        const size = 6 + Math.random() * 6;
        bits.push({
          key: "c" + i,
          x: 3 + Math.random() * 94,
          cx: +(Math.random() * 12 - 6).toFixed(1),
          rot: (240 + Math.random() * 420).toFixed(0) + "deg",
          dur: (1.9 + Math.random() * 0.9).toFixed(2) + "s",
          delay: Math.round(Math.random() * 450),
          w: Math.round(size),
          h: Math.round(size * (Math.random() < 0.5 ? 0.6 : 1)),
          c: colors[i % colors.length],
          rr: Math.random() < 0.3 ? "50%" : "3px",
        });
      }
      return { bits: bits };
    },
    computed: {
      show() { return !!Store.state.celebration; },
      msg() { return Store.state.celebration ? Store.state.celebration.msg : ""; },
    },
    template: `
<div v-if="show" class="pointer-events-none fixed inset-0 z-50" aria-hidden="true">
  <div v-for="b in bits" :key="b.key" class="nf-confetti" :style="{ left: b.x + '%', top: '-8vh', width: b.w + 'px', height: b.h + 'px', background: b.c, borderRadius: b.rr, '--cx': b.cx + 'vw', '--cr': b.rot, '--cd': b.dur, animationDelay: b.delay + 'ms' }"></div>
  <div v-if="msg" class="absolute inset-x-0 top-16 flex justify-center px-6">
    <div class="animate-pop-in rounded-2xl bg-white/95 px-5 py-3 text-center text-sm font-bold text-gray-900 shadow-xl backdrop-blur dark:bg-gray-900/95 dark:text-gray-100">{{ msg }}</div>
  </div>
</div>`,
  };

  const App = {
    name: "App",
    components: {
      Icon: IconComp,
      SideBar: SideBar,
      TopBar: TopBar,
      MobileNav: MobileNav,
      ToastHost: ToastHost,
      CelebrationLayer: CelebrationLayer,
      SplashScreen: SplashScreen,
      WelcomePage: Pages.WelcomePage,
      OnboardingPage: Pages.OnboardingPage,
      DashboardPage: Pages.DashboardPage,
      MealsPage: Pages.MealsPage,
      RecipesPage: Pages.RecipesPage,
      AssistantPage: Pages.AssistantPage,
      PlannerPage: Pages.PlannerPage,
      ShoppingPage: Pages.ShoppingPage,
      StatsPage: Pages.StatsPage,
      SettingsPage: Pages.SettingsPage,
    },
    setup() { return { S: Store }; },
    data() {
      return { intro: false };
    },
    mounted() {
      /* O navegador não deve restaurar a rolagem da visita anterior: o app
         sempre começa no topo e cada troca de tela também volta ao topo. */
      if ("scrollRestoration" in window.history) {
        window.history.scrollRestoration = "manual";
      }
      this.resetScroll();
      window.addEventListener("load", this.resetScroll, { once: true });
    },
    beforeUnmount() {
      window.removeEventListener("load", this.resetScroll);
      if (this._scrollRaf) cancelAnimationFrame(this._scrollRaf);
    },
    watch: {
      revealToken() { this.playIntro(); },
      /* No dashboard, garante topo mesmo se uma tecla/gesto escapou. No
         cadastro, o foco do primeiro campo pode precisar rolar a tela. */
      bootSplash(v) { if (!v && Store.user()) this.resetScroll(); },
      /* Ao concluir as boas-vindas, entra no dashboard com a animação de
         abertura do app e garante que a rolagem comece do topo. */
      showWelcome(v) {
        if (v) this.intro = false;
        else this.playIntro();
        this.resetScroll();
      },
      /* Mantém a classe de entrada enquanto a dashboard está na tela (as
         animações já terminaram). Ao trocar de tela, limpa para que o título
         e a página usem a transição normal, sem reanimar cards escondidos. */
      page(v) {
        if (v !== "dashboard") this.intro = false;
        this.resetScroll();
      },
      user(v) {
        if (!v) this.intro = false;
        this.resetScroll();
      },
    },
    computed: {
      user() { return Store.user(); },
      showWelcome() {
        const u = Store.user();
        return !!u && u.welcomeSeen === false;
      },
      error() { return Store.state.error; },
      storageError() { return Store.state.storageError; },
      storageWarning() { return Store.state.storageWarning; },
      bootSplash() { return Store.state.bootSplash; },
      revealToken() { return Store.state.revealToken; },
      page() { return Store.state.page; },
      currentComponent() { return PAGE_MAP[Store.state.page] || "DashboardPage"; },
      introOn() {
        return this.intro && Store.state.page === "dashboard";
      },
    },
    errorCaptured(err) {
      console.error("NutriFlow — erro na tela:", err);
      Store.state.error = err;
      return false; // impede propagação (evita página em branco)
    },
    methods: {
      retry() { Store.state.error = null; },
      resetScroll() {
        const toTop = function () {
          window.scrollTo({ top: 0, left: 0, behavior: "auto" });
          document.documentElement.scrollTop = 0;
          document.body.scrollTop = 0;
        };
        toTop();
        const self = this;
        this.$nextTick(function () {
          toTop();
          if (self._scrollRaf) cancelAnimationFrame(self._scrollRaf);
          self._scrollRaf = requestAnimationFrame(function () {
            toTop();
            self._scrollRaf = 0;
          });
        });
      },
      playIntro() {
        const self = this;
        this.intro = false;
        this.$nextTick(function () {
          requestAnimationFrame(function () { self.intro = true; });
        });
      },
    },
    template: `
<div class="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
  <div class="animate-float absolute -left-24 -top-24 size-96 rounded-full bg-emerald-400/15 blur-3xl"></div>
  <div class="animate-float-2 absolute -right-32 top-1/3 size-[28rem] rounded-full bg-teal-400/10 blur-3xl"></div>
  <div class="animate-float absolute -bottom-32 left-1/4 size-80 rounded-full bg-lime-300/10 blur-3xl"></div>
</div>
<transition name="nf-splash-exit">
  <splash-screen v-if="S.state.bootSplash"></splash-screen>
</transition>
<div v-if="storageError" class="fixed inset-x-3 bottom-20 z-40 mx-auto max-w-2xl rounded-2xl border border-red-200 bg-red-50/95 p-4 text-sm text-red-800 shadow-xl backdrop-blur dark:border-red-900/60 dark:bg-red-950/90 dark:text-red-200 md:bottom-6" role="alert">
  <div class="flex items-start gap-3">
    <span class="text-lg" aria-hidden="true">⚠️</span>
    <div class="min-w-0 flex-1">
      <p class="font-semibold">Seus dados não estão sendo salvos</p>
      <p class="mt-0.5 text-xs leading-relaxed">{{ storageError }}</p>
      <div class="mt-2 flex flex-wrap gap-2">
        <button type="button" @click="S.exportBackup()" class="h-8 cursor-pointer rounded-lg bg-white px-3 text-xs font-semibold text-red-700 shadow-sm transition-colors hover:bg-red-100 dark:bg-red-900/60 dark:text-red-100 dark:hover:bg-red-900">Baixar backup</button>
        <button type="button" @click="S.retrySaveAll()" class="h-8 cursor-pointer rounded-lg border border-red-300 px-3 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 dark:border-red-800 dark:text-red-200 dark:hover:bg-red-900/50">Tentar novamente</button>
      </div>
    </div>
  </div>
</div>
<div v-else-if="storageWarning" class="fixed inset-x-3 bottom-20 z-40 mx-auto max-w-2xl rounded-2xl border border-amber-200 bg-amber-50/95 p-4 text-sm text-amber-900 shadow-xl backdrop-blur dark:border-amber-900/60 dark:bg-amber-950/90 dark:text-amber-200 md:bottom-6" role="alert">
  <div class="flex items-start gap-3">
    <span class="text-lg" aria-hidden="true">🛟</span>
    <div class="min-w-0 flex-1">
      <p class="font-semibold">Atenção com seus dados</p>
      <p class="mt-0.5 text-xs leading-relaxed">{{ storageWarning }}</p>
      <div class="mt-2 flex flex-wrap gap-2">
        <button type="button" @click="S.exportBackup()" class="h-8 cursor-pointer rounded-lg bg-white px-3 text-xs font-semibold text-amber-800 shadow-sm transition-colors hover:bg-amber-100 dark:bg-amber-900/60 dark:text-amber-100 dark:hover:bg-amber-900">Baixar backup</button>
        <button type="button" @click="S.dismissStorageWarning()" class="h-8 cursor-pointer rounded-lg border border-amber-300 px-3 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100 dark:border-amber-800 dark:text-amber-200 dark:hover:bg-amber-900/50">Fechar</button>
      </div>
    </div>
  </div>
</div>
<div v-if="error" class="grid min-h-[50vh] place-items-center p-6 text-center">
  <div>
    <span class="text-5xl">😵‍💫</span>
    <h2 class="mt-3 text-lg font-bold text-gray-900 dark:text-gray-100">Algo deu errado nesta tela</h2>
    <p class="mt-1 mb-4 text-sm text-gray-500 dark:text-gray-400">Não se preocupe — seus dados continuam salvos.</p>
    <button @click="retry" class="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-medium text-white shadow-sm transition-all hover:bg-emerald-600">Tentar de novo</button>
  </div>
</div>
<welcome-page v-else-if="showWelcome"></welcome-page>
<onboarding-page v-else-if="!user"></onboarding-page>
<div v-else class="flex min-h-screen text-gray-900 dark:text-gray-100" :class="{ 'nf-app-intro': introOn }">
  <side-bar></side-bar>
  <div class="flex min-w-0 flex-1 flex-col">
    <top-bar></top-bar>
    <main class="mx-auto w-full max-w-6xl flex-1 p-4 pb-24 md:p-8 md:pb-8">
      <div :key="S.state.page" class="animate-fade-up">
        <component :is="currentComponent"></component>
      </div>
    </main>
  </div>
  <mobile-nav></mobile-nav>
</div>
<celebration-layer></celebration-layer>
<toast-host></toast-host>`,
  };

  /* ── Montagem ──────────────────────────────────────────── */
  const app = Vue.createApp(App);
  app.component("Icon", IconComp); // ⭐ global: disponível em TODAS as telas (filhas incluídas)
  app.mount("#app");

  Store.applyTheme();
  Store.watchViewport();
  Store.initInstall();
  Store.requestPersistentStorage();
  Store.startReminders();
  Store.checkAchievements();
})();
