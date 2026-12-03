/* ============================================================
   NutriFlow — Estado global + ações (Vue 3 reativo, sem build)
   Tudo que muda aqui reflete automaticamente nas telas.
   ============================================================ */
(function () {
  "use strict";

  /* ── Persistência local (mesmas chaves do app original) ── */
  const PREFIX = "nutriflow";
  const SCHEMA_VERSION = 1;
  const BACKUP_KIND = "nutriflow-backup";
  const loadIssues = [];

  function load(key, fallback) {
    const full = PREFIX + "." + key;
    let raw = null;
    try {
      raw = localStorage.getItem(full);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      /* Guarda uma cópia do valor original antes de seguir com o fallback.
         Assim um JSON corrompido não é apagado silenciosamente. */
      if (raw !== null) {
        try { localStorage.setItem(PREFIX + ".corrupt." + key, raw); } catch (_) {}
      }
      if (loadIssues.indexOf(key) === -1) loadIssues.push(key);
      return fallback;
    }
  }
  function save(key, value) {
    try {
      localStorage.setItem(PREFIX + "." + key, JSON.stringify(value));
      return true;
    } catch (e) {
      state.storageError = "Não foi possível salvar seus dados neste navegador. Baixe um backup e tente novamente.";
      return false;
    }
  }
  function clearAll() {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.indexOf(PREFIX + ".") === 0) keys.push(k);
    }
    keys.forEach(function (k) { localStorage.removeItem(k); });
  }
  function snapshotStorage() {
    const out = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.indexOf(PREFIX + ".") === 0) {
        out.push({ key: key, value: localStorage.getItem(key) });
      }
    }
    return out;
  }
  function restoreStorageSnapshot(snapshot) {
    try { clearAll(); } catch (e) {}
    (snapshot || []).forEach(function (item) {
      try {
        if (item.value === null) localStorage.removeItem(item.key);
        else localStorage.setItem(item.key, item.value);
      } catch (e) {}
    });
  }
  function requestPersistentStorage() {
    if (navigator.storage && typeof navigator.storage.persist === "function") {
      try { navigator.storage.persist().catch(function () {}); } catch (e) {}
    }
  }

  /* ── Backup / restauração (sem backend) ─────────────────── */
  function buildBackup() {
    const data = {};
    const raw = {};
    const corrupt = [];
    for (let i = 0; i < localStorage.length; i++) {
      const full = localStorage.key(i);
      if (!full || full.indexOf(PREFIX + ".") !== 0) continue;
      const key = full.slice(PREFIX.length + 1);
      if (key === "schemaVersion") continue;
      const stored = localStorage.getItem(full);
      if (stored === null) continue;
      try {
        data[key] = JSON.parse(stored);
      } catch (e) {
        corrupt.push(key);
        raw[key] = stored;
      }
    }
    return {
      app: "NutriFlow",
      kind: BACKUP_KIND,
      schemaVersion: Math.max(SCHEMA_VERSION, savedSchemaVersion || 0),
      exportedAt: new Date().toISOString(),
      data: data,
      corrupt: corrupt,
      raw: corrupt.length ? raw : undefined,
    };
  }

  function exportBackup() {
    try {
      const payload = buildBackup();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "nutriflow-backup-" + dateKey() + ".json";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      showToast("📥 Backup baixado");
      return true;
    } catch (e) {
      showToast("Não foi possível gerar o backup: " + e.message);
      return false;
    }
  }

  function parseBackupFile(file) {
    return new Promise(function (resolve, reject) {
      if (!file) {
        reject(new Error("Selecione um arquivo de backup."));
        return;
      }
      const reader = new FileReader();
      reader.onload = function () {
        try {
          const text = String(reader.result || "").replace(/^\uFEFF/, "");
          const payload = JSON.parse(text);
          if (!payload || payload.app !== "NutriFlow" || payload.kind !== BACKUP_KIND || !payload.data || typeof payload.data !== "object") {
            throw new Error("Este arquivo não é um backup do NutriFlow.");
          }
          if (!Array.isArray(payload.data.users) || !Array.isArray(payload.data.entries)) {
            throw new Error("O backup está incompleto (faltam perfis ou refeições).");
          }
          if (payload.data.users.some(function (u) { return !u || typeof u !== "object" || !u.id || typeof u.name !== "string"; })) {
            throw new Error("O backup contém perfis inválidos.");
          }
          if (payload.data.entries.some(function (e) { return !e || typeof e !== "object"; })) {
            throw new Error("O backup contém refeições inválidas.");
          }
          if (payload.data.shopping && !Array.isArray(payload.data.shopping)) {
            throw new Error("O backup contém uma lista de compras inválida.");
          }
          ["planner", "water", "weights", "settings"].forEach(function (key) {
            const value = payload.data[key];
            if (value && (typeof value !== "object" || Array.isArray(value))) {
              throw new Error("O backup contém dados inválidos em " + key + ".");
            }
          });
          if (payload.schemaVersion && Number(payload.schemaVersion) > SCHEMA_VERSION) {
            throw new Error("Este backup foi criado por uma versão mais nova do NutriFlow. Atualize o app antes de restaurar.");
          }
          if (payload.corrupt !== undefined) {
            if (!Array.isArray(payload.corrupt)) {
              throw new Error("O backup contém dados de recuperação inválidos.");
            }
            if (payload.corrupt.length && (!payload.raw || typeof payload.raw !== "object")) {
              throw new Error("O backup contém dados de recuperação inválidos.");
            }
          }
          resolve(payload);
        } catch (e) {
          reject(e);
        }
      };
      reader.onerror = function () { reject(new Error("Não foi possível ler o arquivo.")); };
      reader.readAsText(file);
    });
  }

  function backupSummary(payload) {
    const d = payload && payload.data ? payload.data : {};
    const planner = d.planner && typeof d.planner === "object" && !Array.isArray(d.planner) ? d.planner : {};
    let planned = 0;
    Object.keys(planner).forEach(function (uid) {
      const days = planner[uid];
      if (!days || typeof days !== "object") return;
      Object.keys(days).forEach(function (day) {
        const meals = days[day];
        if (!meals || typeof meals !== "object") return;
        planned += Object.keys(meals).filter(function (meal) { return meals[meal]; }).length;
      });
    });
    return {
      users: Array.isArray(d.users) ? d.users.length : 0,
      entries: Array.isArray(d.entries) ? d.entries.length : 0,
      shopping: Array.isArray(d.shopping) ? d.shopping.length : 0,
      planned: planned,
      exportedAt: payload && payload.exportedAt ? payload.exportedAt : null,
      schemaVersion: payload && payload.schemaVersion ? payload.schemaVersion : null,
      corrupt: payload && Array.isArray(payload.corrupt) ? payload.corrupt.length : 0,
    };
  }

  function restoreBackup(payload) {
    if (!payload || payload.app !== "NutriFlow" || payload.kind !== BACKUP_KIND || !payload.data) {
      throw new Error("Backup inválido.");
    }
    if (payload.schemaVersion && Number(payload.schemaVersion) > SCHEMA_VERSION) {
      throw new Error("Este backup foi criado por uma versão mais nova do NutriFlow.");
    }
    const snapshot = snapshotStorage();
    const data = payload.data;
    const raw = payload.raw || {};
    const corrupt = Array.isArray(payload.corrupt) ? payload.corrupt : [];
    try {
      const keep = {};
      Object.keys(data).forEach(function (key) {
        if (key === "schemaVersion") return;
        if (corrupt.indexOf(key) !== -1) {
          if (typeof raw[key] !== "string") throw new Error("Dados corrompidos em " + key + " não puderam ser restaurados.");
          localStorage.setItem(PREFIX + "." + key, raw[key]);
        } else {
          localStorage.setItem(PREFIX + "." + key, JSON.stringify(data[key]));
        }
        keep[key] = true;
      });
      corrupt.forEach(function (key) {
        if (keep[key]) return;
        if (typeof raw[key] !== "string") throw new Error("Dados corrompidos em " + key + " não puderam ser restaurados.");
        localStorage.setItem(PREFIX + "." + key, raw[key]);
        keep[key] = true;
      });
      snapshot.forEach(function (item) {
        const key = item.key.slice(PREFIX.length + 1);
        if (key === "schemaVersion") return;
        if (!keep[key]) localStorage.removeItem(item.key);
      });
      const version = Number(payload.schemaVersion) || SCHEMA_VERSION;
      localStorage.setItem(PREFIX + ".schemaVersion", String(Math.min(version, SCHEMA_VERSION)));
    } catch (e) {
      restoreStorageSnapshot(snapshot);
      throw e;
    }
  }

  function importBackup(file) {
    return parseBackupFile(file).then(function (payload) {
      const s = backupSummary(payload);
      let when = "data desconhecida";
      if (s.exportedAt) {
        const d = new Date(s.exportedAt);
        if (!isNaN(d.getTime())) when = d.toLocaleString("pt-BR");
      }
      const extra = s.corrupt
        ? "\n\nAtenção: o backup contém " + s.corrupt + " item(ns) corrompido(s); eles serão restaurados como estão."
        : "";
      const msg =
        "Restaurar este backup?\n\n" +
        "Exportado em: " + when + "\n" +
        "Perfis: " + s.users + "\n" +
        "Refeições: " + s.entries + "\n" +
        "Itens de compras: " + s.shopping + "\n" +
        "Refeições planejadas: " + s.planned + "\n\n" +
        "Isso substitui TODOS os dados atuais deste navegador. Se precisar, cancele e baixe um backup atual primeiro." +
        extra;
      if (!window.confirm(msg)) return false;
      restoreBackup(payload);
      window.location.reload();
      return true;
    });
  }

  function retrySaveAll() {
    const values = {
      users: state.users,
      currentUserId: state.currentUserId,
      entries: state.entries,
      shopping: state.shopping,
      planner: state.planner,
      water: state.water,
      weights: state.weights,
      settings: state.settings,
    };
    let ok = true;
    Object.keys(values).forEach(function (key) {
      if (!save(key, values[key])) ok = false;
    });
    if (!save("schemaVersion", SCHEMA_VERSION)) ok = false;
    if (ok) {
      state.storageError = null;
      showToast("Dados salvos novamente ✓");
    } else {
      showToast("Ainda não foi possível salvar. Baixe um backup.");
    }
    return ok;
  }

  function dismissStorageWarning() {
    state.storageWarning = null;
  }

  /* ── Utilitários ───────────────────────────────────────── */
  function dateKey(d) {
    d = d || new Date();
    return (
      d.getFullYear() + "-" +
      String(d.getMonth() + 1).padStart(2, "0") + "-" +
      String(d.getDate()).padStart(2, "0")
    );
  }
  function addDays(d, n) {
    const c = new Date(d);
    c.setDate(c.getDate() + n);
    return c;
  }
  function formatDatePT(d) {
    d = d || new Date();
    const s = d.toLocaleDateString("pt-BR", {
      weekday: "long", day: "numeric", month: "long",
    });
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  function greeting() {
    const h = new Date().getHours();
    return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
  }
  function uid() {
    return (crypto.randomUUID?.() || Math.random().toString(36).slice(2, 10) + Date.now().toString(36));
  }
  function nowHHMM() {
    const n = new Date();
    return String(n.getHours()).padStart(2, "0") + ":" + String(n.getMinutes()).padStart(2, "0");
  }
  function mealForNow() {
    const h = new Date().getHours();
    return h < 10 ? "breakfast" : h < 15 ? "lunch" : h < 18 ? "snack" : "dinner";
  }
  /** Soma os totais de uma lista de registros (valores são por 1 porção) */
  function sumEntries(list) {
    return (list || []).reduce(function (acc, e) {
      return {
        kcal: acc.kcal + e.kcal * e.qty,
        protein: acc.protein + e.protein * e.qty,
        carbs: acc.carbs + e.carbs * e.qty,
        fat: acc.fat + e.fat * e.qty,
      };
    }, { kcal: 0, protein: 0, carbs: 0, fat: 0 });
  }

  /* ── Nota do dia (0–100) ───────────────────────────────── */
  function dayScore(u, entries, wToday) {
    const t = sumEntries(entries);
    if (!u || entries.length === 0) {
      return {
        score: 0, parts: [],
        message: "Registre suas refeições para ver sua nota ✨",
        color: "text-gray-400",
      };
    }
    const parts = [];
    const inRange = t.kcal >= u.calorieGoal * 0.8 && t.kcal <= u.calorieGoal * 1.1;
    const close = t.kcal >= u.calorieGoal * 0.65 && t.kcal <= u.calorieGoal * 1.25;
    parts.push({ label: "Calorias na meta", pts: inRange ? 40 : close ? 24 : 10, max: 40, ok: inRange });
    const pPct = u.proteinGoal ? (t.protein / u.proteinGoal) * 100 : 0;
    parts.push({ label: "Proteína adequada", pts: pPct >= 90 ? 25 : pPct >= 60 ? 15 : 5, max: 25, ok: pPct >= 90 });
    const wPct = u.waterGoal ? (wToday / u.waterGoal) * 100 : 0;
    parts.push({ label: "Hidratação em dia", pts: wPct >= 100 ? 20 : wPct >= 50 ? 12 : 4, max: 20, ok: wPct >= 100 });
    const mealCount = {};
    entries.forEach(function (e) { mealCount[e.mealType] = true; });
    const nMeals = Object.keys(mealCount).length;
    parts.push({ label: "Refeições variadas (3+)", pts: nMeals >= 3 ? 15 : nMeals === 2 ? 9 : 3, max: 15, ok: nMeals >= 3 });
    const score = Math.round(parts.reduce(function (s, p) { return s + p.pts; }, 0));
    const message =
      score >= 85 ? "Dia excelente! 🌟" :
      score >= 60 ? "Muito bom! 👏" :
      score >= 30 ? "Dá pra melhorar 💪" : "Vamos lá! ✨";
    const color =
      score >= 85 ? "text-emerald-500" :
      score >= 60 ? "text-sky-500" :
      score >= 30 ? "text-amber-500" : "text-gray-400";
    return { score: score, parts: parts, message: message, color: color };
  }

  /* ── Estado reativo (o coração do app) ─────────────────── */
  const DEFAULT_SETTINGS = {
    theme: window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark" : "light",
    notificationsEnabled: true,
    reminderTimes: ["07:30", "12:00", "16:00", "20:00"],
  };

  function asArray(value) {
    return Array.isArray(value) ? value : [];
  }
  function asObject(value) {
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  }
  const savedSchemaVersion = Number(load("schemaVersion", 0)) || 0;

  const state = Vue.reactive({
    users: asArray(load("users", [])),
    currentUserId: load("currentUserId", null),
    entries: asArray(load("entries", [])),
    shopping: asArray(load("shopping", [])),
    planner: asObject(load("planner", {})),
    water: asObject(load("water", {})),
    weights: asObject(load("weights", {})),
    settings: Object.assign({}, DEFAULT_SETTINGS, asObject(load("settings", {}))),
    toast: null,
    toastAction: null,
    page: "dashboard",
    sidebarOpen: true,
    bellOpen: false,
    bootSplash: true, /* splash de abertura: sempre true ao carregar (sem persistência) */
    revealToken: 0, /* aumenta ao sair da splash: dispara a entrada desenhada da dashboard */
    highlightCard: null, /* pulso no card do dashboard (chips do TopBar): "kcal" | "water" | null */
    celebration: null, /* confete ao bater objetivo: { id, msg } | null (sem persistência) */
    canInstall: false,
    error: null,
    storageError: null,
    storageWarning: loadIssues.length
      ? "Alguns dados não puderam ser lidos. Uma cópia de recuperação foi guardada neste navegador. Baixe um backup antes de continuar."
      : null,
    /* estado de sessão das telas */
    query: "",
    cat: "todos",
    meal: mealForNow(),
    mealCart: {}, /* rascunho da refeição: foodId → quantidade (sem persistência) */
  });

  function migrateData() {
    if (savedSchemaVersion > SCHEMA_VERSION) {
      state.storageWarning = "Seus dados foram salvos por uma versão mais nova do NutriFlow. Atualize o app antes de continuar e baixe um backup.";
      return;
    }
    if (savedSchemaVersion < SCHEMA_VERSION) {
      save("users", state.users);
      save("currentUserId", state.currentUserId);
      save("entries", state.entries);
      save("shopping", state.shopping);
      save("planner", state.planner);
      save("water", state.water);
      save("weights", state.weights);
      save("settings", state.settings);
      save("schemaVersion", SCHEMA_VERSION);
    }
    if (state.currentUserId && !state.users.some(function (u) { return u && u.id === state.currentUserId; })) {
      state.currentUserId = null;
      save("currentUserId", null);
    }
  }
  migrateData();

  /* ── Derivados ─────────────────────────────────────────── */
  function user() {
    return state.users.find(function (u) { return u.id === state.currentUserId; }) || null;
  }
  function today() { return dateKey(); }
  function todayEntries() {
    const u = user();
    return u
      ? state.entries.filter(function (e) { return e.userId === u.id && e.date === today(); })
      : [];
  }
  function waterToday() {
    const u = user();
    return u ? state.water[u.id + ":" + today()] || 0 : 0;
  }
  /** Dias seguidos (incluindo hoje) com pelo menos 1 refeição */
  function computeStreak() {
    const u = user();
    if (!u) return 0;
    let count = 0;
    for (let i = 0; i < 365; i++) {
      const key = dateKey(addDays(new Date(), -i));
      const has = state.entries.some(function (e) {
        return e.userId === u.id && e.date === key;
      });
      if (has) count++;
      else if (i === 0) continue; // hoje ainda não registrou — conta a partir de ontem
      else break;
    }
    return count;
  }

  /* ── Toast ─────────────────────────────────────────────── */
  let toastTimer = null;
  function clearToast() {
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
    state.toast = null;
    state.toastAction = null;
  }
  function showToast(msg, action) {
    state.toast = msg;
    state.toastAction = action && typeof action.run === "function" ? action : null;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(clearToast, state.toastAction ? 5200 : 2600);
  }
  function runToastAction() {
    const action = state.toastAction;
    clearToast();
    if (action && typeof action.run === "function") {
      try { action.run(); } catch (e) { showToast("Não foi possível desfazer."); }
    }
  }

  /* ── Acesso rápido a comida (busca universal no TopBar e CTA do dia) ── */
  function quickAddFood(foodId) {
    const u = user();
    const f = typeof foodById === "function" ? foodById(foodId) : null;
    if (!u || !f) return false;
    const entry = addEntry({
      userId: u.id, date: dateKey(), mealType: mealForNow(),
      name: f.name, emoji: f.emoji, qty: 1,
      kcal: f.kcal, protein: f.protein, carbs: f.carbs, fat: f.fat,
      time: nowHHMM(),
    });
    if (entry) {
      showToast(f.emoji + " " + f.name + " registrado ✓", {
        label: "Desfazer",
        run: function () {
          takeEntry(entry.id);
          showToast("Registro desfeito");
        },
      });
    } else {
      showToast(f.emoji + " " + f.name + " registrado ✓");
    }
    return true;
  }

  /* ── Celebração (confete): momento objetivo batido = dopamina honesta ── */
  let celebrationTimer = null;
  function celebrate(msg) {
    state.celebration = { id: Date.now(), msg: msg || "" };
    if (celebrationTimer) clearTimeout(celebrationTimer);
    celebrationTimer = setTimeout(function () {
      state.celebration = null;
      celebrationTimer = null;
    }, 3000);
  }

  /* ── Conquistas ────────────────────────────────────────── */
  function buildSnapshot() {
    const u = user();
    if (!u) return null;
    const t = todayEntries();
    const board = state.planner[u.id] || {};
    const plannedCount = Object.keys(board).reduce(function (s, d) {
      return s + Object.keys(board[d]).filter(function (k) { return board[d][k]; }).length;
    }, 0);
    const tt = sumEntries(t);
    return {
      totalEntries: state.entries.filter(function (e) { return e.userId === u.id; }).length,
      streak: computeStreak(),
      waterToday: waterToday(),
      waterGoal: u.waterGoal,
      score: dayScore(u, t, waterToday()).score,
      plannedCount: plannedCount,
      shoppingCount: state.shopping.filter(function (s) { return s.userId === u.id; }).length,
      weightCount: Object.keys(state.weights).filter(function (k) {
        return k.indexOf(u.id + ":") === 0 && state.weights[k] > 0;
      }).length,
      proteinPct: u.proteinGoal ? (tt.protein / u.proteinGoal) * 100 : 0,
    };
  }
  function evalAchievements(snap) {
    return ACHIEVEMENTS.filter(function (a) { return a.check(snap); }).map(function (a) { return a.id; });
  }
  function checkAchievements() {
    const u = user();
    if (!u) return;
    const snap = buildSnapshot();
    const unlocked = evalAchievements(snap);
    const seen = load("achievementsSeen", {});
    const seenFor = seen[u.id] || [];
    const fresh = unlocked.filter(function (id) { return seenFor.indexOf(id) === -1; });
    if (fresh.length > 0) {
      seen[u.id] = seenFor.concat(fresh);
      save("achievementsSeen", seen);
      const a = ACHIEVEMENTS.find(function (x) { return x.id === fresh[0]; });
      if (a) showToast("🏆 Nova conquista: " + a.emoji + " " + a.title);
    }
  }

  /* ── Ações ─────────────────────────────────────────────── */
  function skipSplash() {
    if (!state.bootSplash) return;
    state.bootSplash = false;
    state.revealToken += 1; /* a dashboard usa isso para se desenhar depois do voo */
  }
  function addUser(u) {
    /* welcomeSeen fica apenas nos perfis novos. Perfis antigos não têm a
       propriedade e, por isso, não veem a tela de boas-vindas novamente. */
    const profile = Object.assign({}, u, { id: uid(), createdAt: Date.now(), welcomeSeen: false });
    state.users.push(profile);
    state.currentUserId = profile.id;
    state.mealCart = {};
    save("users", state.users);
    save("currentUserId", state.currentUserId);
    checkAchievements();
  }
  function selectUser(id) {
    state.currentUserId = id || null;
    state.bellOpen = false;
    state.mealCart = {};
    save("currentUserId", state.currentUserId);
  }
  function deleteUser(id) {
    if (!id) return;
    const target = state.users.find(function (u) { return u.id === id; });
    if (!target) return;
    state.users = state.users.filter(function (u) { return u.id !== id; });
    state.entries = state.entries.filter(function (e) { return e.userId !== id; });
    state.shopping = state.shopping.filter(function (s) { return s.userId !== id; });
    delete state.planner[id];
    Object.keys(state.water).forEach(function (k) {
      if (k.indexOf(id + ":") === 0) delete state.water[k];
    });
    Object.keys(state.weights).forEach(function (k) {
      if (k.indexOf(id + ":") === 0) delete state.weights[k];
    });
    const seen = load("achievementsSeen", {});
    if (seen[id]) {
      delete seen[id];
      save("achievementsSeen", seen);
    }
    if (state.currentUserId === id) state.currentUserId = null;
    state.mealCart = {};
    save("users", state.users);
    save("currentUserId", state.currentUserId);
    save("entries", state.entries);
    save("shopping", state.shopping);
    save("planner", state.planner);
    save("water", state.water);
    save("weights", state.weights);
    showToast("Perfil de " + target.name + " apagado");
  }
  function updateUser(patch) {
    const u = user();
    if (!u) return;
    Object.assign(u, patch);
    save("users", state.users);
  }
  function finishWelcome() {
    const u = user();
    if (!u) return;
    if (u.welcomeSeen !== true) {
      u.welcomeSeen = true;
      save("users", state.users);
    }
    state.page = "dashboard";
  }
  function addEntry(e) {
    const entry = Object.assign({}, e, { id: uid() });
    state.entries.unshift(entry);
    save("entries", state.entries);
    checkAchievements();
    return entry;
  }
  function takeEntry(id) {
    const index = state.entries.findIndex(function (x) { return x.id === id; });
    if (index === -1) return null;
    const entry = state.entries[index];
    state.entries.splice(index, 1);
    save("entries", state.entries);
    checkAchievements();
    return { entry: entry, index: index };
  }
  function putEntryBack(taken) {
    if (!taken) return;
    state.entries.splice(Math.min(taken.index, state.entries.length), 0, taken.entry);
    save("entries", state.entries);
    checkAchievements();
  }
  function changeQty(id, delta) {
    const e = state.entries.find(function (x) { return x.id === id; });
    if (!e) return;
    const q = e.qty + delta;
    if (q <= 0) {
      const taken = takeEntry(id);
      if (taken) {
        showToast("Refeição removida", {
          label: "Desfazer",
          run: function () {
            putEntryBack(taken);
            showToast("Refeição restaurada");
          },
        });
      }
      return;
    }
    e.qty = q;
    save("entries", state.entries);
    checkAchievements();
  }
  function removeEntry(id) {
    const taken = takeEntry(id);
    if (!taken) return;
    showToast("Refeição removida", {
      label: "Desfazer",
      run: function () {
        putEntryBack(taken);
        showToast("Refeição restaurada");
      },
    });
  }

  /* ── Carrinho da refeição ────────────────────────────────
     O usuário monta o prato com quantidades (sem registrar nada),
     revisa na subpágina "carrinho" e só então escolhe a refeição
     (café/almoço/lanche/jantar) e confirma tudo de uma vez. */
  function cartQty(foodId) {
    return state.mealCart[foodId] || 0;
  }
  function cartSetQty(foodId, qty) {
    if (typeof foodById !== "function" || !foodById(foodId)) return;
    const q = Math.max(0, Math.min(99, Math.round(Number(qty) || 0)));
    if (q === 0) delete state.mealCart[foodId];
    else state.mealCart[foodId] = q;
  }
  function cartChangeQty(foodId, delta) {
    cartSetQty(foodId, cartQty(foodId) + delta);
  }
  function cartClear() {
    state.mealCart = {};
  }
  function cartItems() {
    return Object.keys(state.mealCart).map(function (id) {
      const f = typeof foodById === "function" ? foodById(id) : null;
      return f ? { food: f, qty: state.mealCart[id] } : null;
    }).filter(Boolean);
  }
  function cartTotals() {
    return cartItems().reduce(function (acc, it) {
      return {
        kcal: acc.kcal + it.food.kcal * it.qty,
        protein: acc.protein + it.food.protein * it.qty,
        carbs: acc.carbs + it.food.carbs * it.qty,
        fat: acc.fat + it.food.fat * it.qty,
        portions: acc.portions + it.qty,
      };
    }, { kcal: 0, protein: 0, carbs: 0, fat: 0, portions: 0 });
  }
  /** Confirma o carrinho inteiro como UMA refeição do dia. */
  function checkoutCart(mealType) {
    const u = user();
    const items = cartItems();
    if (!u || items.length === 0) return null;
    const mt = (typeof MEAL_TYPES !== "undefined" && MEAL_TYPES.indexOf(mealType) !== -1)
      ? mealType : state.meal;
    const time = nowHHMM();
    const summary = cartTotals();
    const list = items.map(function (it) {
      return {
        id: uid(), userId: u.id, date: dateKey(), mealType: mt,
        name: it.food.name, emoji: it.food.emoji, qty: it.qty,
        kcal: it.food.kcal, protein: it.food.protein,
        carbs: it.food.carbs, fat: it.food.fat,
        time: time,
      };
    });
    state.entries = list.concat(state.entries);
    save("entries", state.entries);
    cartClear();
    checkAchievements();
    return {
      mealType: mt,
      items: list.length,
      portions: summary.portions,
      kcal: Math.round(summary.kcal),
      protein: Math.round(summary.protein),
      carbs: Math.round(summary.carbs),
      fat: Math.round(summary.fat),
    };
  }
  function waterSet(n) {
    if (!state.currentUserId) return;
    const key = state.currentUserId + ":" + today();
    const prev = state.water[key] || 0;
    state.water[key] = Math.max(0, n);
    save("water", state.water);
    const u = user();
    if (u && prev < u.waterGoal && state.water[key] >= u.waterGoal) {
      celebrate("Meta de água batida! 🥳");
      showToast("💧 Copos da meta concluídos — hidratação em dia!");
    }
    checkAchievements();
  }
  function weightSet(n) {
    if (!state.currentUserId || !n || n <= 0 || n > 500) return;
    state.weights[state.currentUserId + ":" + today()] = n;
    save("weights", state.weights);
    checkAchievements();
  }
  function shoppingAdd(text) {
    if (!text.trim() || !state.currentUserId) return;
    state.shopping.unshift({
      id: uid(), userId: state.currentUserId, text: text.trim(), done: false,
    });
    save("shopping", state.shopping);
    checkAchievements();
  }
  function shoppingToggle(id) {
    state.shopping.forEach(function (s) { if (s.id === id) s.done = !s.done; });
    save("shopping", state.shopping);
  }
  function shoppingRemove(id) {
    const index = state.shopping.findIndex(function (s) { return s.id === id; });
    if (index === -1) return;
    const removed = state.shopping[index];
    state.shopping.splice(index, 1);
    save("shopping", state.shopping);
    showToast("Item removido da lista", {
      label: "Desfazer",
      run: function () {
        state.shopping.splice(Math.min(index, state.shopping.length), 0, removed);
        save("shopping", state.shopping);
        showToast("Item restaurado");
      },
    });
  }
  function shoppingClearDone() {
    if (!state.currentUserId) return;
    const before = state.shopping.slice();
    const removed = state.shopping.filter(function (s) {
      return s.userId === state.currentUserId && s.done;
    }).length;
    if (!removed) return;
    state.shopping = state.shopping.filter(function (s) {
      return !(s.userId === state.currentUserId && s.done);
    });
    save("shopping", state.shopping);
    showToast("Itens comprados removidos", {
      label: "Desfazer",
      run: function () {
        state.shopping = before;
        save("shopping", state.shopping);
        showToast("Itens restaurados");
      },
    });
  }
  function shoppingSeed(items) {
    if (!state.currentUserId || !items) return;
    const existing = {};
    state.shopping.forEach(function (s) {
      if (s.userId === state.currentUserId) existing[s.text.toLowerCase()] = true;
    });
    const add = items
      .filter(function (t) { return !existing[t.toLowerCase()]; })
      .map(function (t) {
        return { id: uid(), userId: state.currentUserId, text: t, done: false };
      });
    state.shopping = add.concat(state.shopping);
    save("shopping", state.shopping);
    checkAchievements();
  }
  function plannerSet(date, meal, text) {
    if (!state.currentUserId) return;
    if (!state.planner[state.currentUserId]) state.planner[state.currentUserId] = {};
    if (!state.planner[state.currentUserId][date]) state.planner[state.currentUserId][date] = {};
    state.planner[state.currentUserId][date][meal] = text;
    save("planner", state.planner);
    checkAchievements();
  }
  function planFor(date, meal) {
    const u = user();
    if (!u || !state.planner[u.id] || !state.planner[u.id][date]) return "";
    return state.planner[u.id][date][meal] || "";
  }
  function updateSettings(patch) {
    Object.assign(state.settings, patch);
    save("settings", state.settings);
    applyTheme();
  }
  function resetAll() {
    const theme = state.settings.theme;
    clearAll();
    state.users = [];
    state.currentUserId = null;
    state.entries = [];
    state.shopping = [];
    state.planner = {};
    state.water = {};
    state.weights = {};
    state.settings = Object.assign({}, DEFAULT_SETTINGS, { theme: theme });
    state.page = "dashboard";
    state.mealCart = {};
    state.toast = null;
    state.toastAction = null;
    state.storageError = null;
    state.storageWarning = null;
    state.bootSplash = true; /* apagou tudo = primeiro acesso de novo: splash aparece */
    save("settings", state.settings);
    save("schemaVersion", SCHEMA_VERSION);
    applyTheme();
  }

  /* ── Tema ──────────────────────────────────────────────── */
  function applyTheme() {
    document.documentElement.classList.toggle("dark", state.settings.theme === "dark");
  }

  /* ── Notificações (web + celular via PWA) ──────────────── */
  function notifPermission() {
    return typeof Notification === "undefined" ? "unsupported" : Notification.permission;
  }
  async function notifRequest() {
    const p = notifPermission();
    if (p === "default") {
      try { return await Notification.requestPermission(); }
      catch (e) { return "denied"; }
    }
    return p;
  }
  function notify(title, body) {
    if (notifPermission() !== "granted") return;
    try {
      new Notification(title, { body: body, icon: "./icon.svg", badge: "./icon.svg" });
    } catch (e) {
      if (navigator.serviceWorker) {
        navigator.serviceWorker.ready
          .then(function (reg) { return reg.showNotification(title, { body: body, icon: "./icon.svg" }); })
          .catch(function () {});
      }
    }
  }
  function enableNotifications() {
    return notifRequest().then(function () {
      updateSettings({ notificationsEnabled: true });
    });
  }

  /* ── Instalação da PWA ─────────────────────────────────── */
  let deferredPrompt = null;
  function initInstall() {
    window.addEventListener("beforeinstallprompt", function (e) {
      e.preventDefault();
      deferredPrompt = e;
      state.canInstall = true;
    });
    window.addEventListener("appinstalled", function () {
      deferredPrompt = null;
      state.canInstall = false;
    });
  }
  async function promptInstall() {
    if (!deferredPrompt) return false;
    const prompt = deferredPrompt;
    try {
      prompt.prompt();
      const choice = await prompt.userChoice;
      return !!(choice && choice.outcome === "accepted");
    } catch (e) {
      return false;
    } finally {
      deferredPrompt = null;
      state.canInstall = false;
    }
  }

  /* ── Agendador de lembretes (verifica a cada 20s) ──────── */
  function startReminders() {
    function tick() {
      const u = user();
      if (!u || !state.settings.notificationsEnabled) return;
      const n = new Date();
      const hhmm = String(n.getHours()).padStart(2, "0") + ":" + String(n.getMinutes()).padStart(2, "0");
      const key = dateKey(n) + " " + hhmm;
      const fired = load("fired", {});
      if (state.settings.reminderTimes.indexOf(hhmm) !== -1 && !fired[key]) {
        fired[key] = true;
        save("fired", fired);
        notify(
          "🥗 Hora da refeição!",
          u.name + ", registre sua refeição no NutriFlow e mantenha a meta do dia."
        );
      }
    }
    tick();
    setInterval(tick, 20000);
  }

  /* ── Sidebar: compacta sozinha em janelas médias (768–1279px),
     para dar mais espaço ao conteúdo; volta a abrir em >= 1280px ── */
  function watchViewport() {
    function sync() {
      state.sidebarOpen = window.innerWidth >= 1280;
    }
    sync();
    window.addEventListener("resize", sync);
  }

  /* ── Pulso de destaque em card do dashboard: acionado pelos chips
     do TopBar (kcal → card de Calorias, água → card de Água).
     Navega para o Início se precisar e pulsa 2 anéis (~2s). ── */
  var highlightTimer = null;
  var highlightClear = null;
  function pulseCard(id) {
    if (state.page !== "dashboard") state.page = "dashboard";
    if (highlightTimer) clearTimeout(highlightTimer);
    if (highlightClear) clearTimeout(highlightClear);
    state.highlightCard = null;
    highlightTimer = setTimeout(function () { /* 1 frame fora: re-aciona animação se já estava pulsando */
      state.highlightCard = id;
      highlightTimer = null;
      highlightClear = setTimeout(function () {
        state.highlightCard = null;
        highlightClear = null;
      }, 2200); /* cobre as 2 batidas do anel (1.1s × 2) */
    }, 30);
  }

  /* ── API global ────────────────────────────────────────── */
  window.Store = {
    state: state,
    SCHEMA_VERSION: SCHEMA_VERSION,
    pulseCard: pulseCard,
    quickAddFood: quickAddFood,
    celebrate: celebrate,
    load: load, save: save, clearAll: clearAll,
    exportBackup: exportBackup, importBackup: importBackup,
    parseBackupFile: parseBackupFile, backupSummary: backupSummary,
    restoreBackup: restoreBackup, buildBackup: buildBackup,
    retrySaveAll: retrySaveAll, dismissStorageWarning: dismissStorageWarning,
    requestPersistentStorage: requestPersistentStorage,
    user: user, today: today, todayEntries: todayEntries, waterToday: waterToday,
    dateKey: dateKey, addDays: addDays, formatDatePT: formatDatePT, greeting: greeting,
    uid: uid, nowHHMM: nowHHMM, mealForNow: mealForNow, sumEntries: sumEntries,
    computeStreak: computeStreak, dayScore: function () {
      return dayScore(user(), todayEntries(), waterToday());
    },
    buildSnapshot: buildSnapshot, evalAchievements: evalAchievements,
    checkAchievements: checkAchievements,
    planFor: planFor,
    showToast: showToast,
    clearToast: clearToast,
    runToastAction: runToastAction,
    skipSplash: skipSplash,
    addUser: addUser, selectUser: selectUser, updateUser: updateUser, deleteUser: deleteUser,
    finishWelcome: finishWelcome,
    addEntry: addEntry, changeQty: changeQty, removeEntry: removeEntry,
    cartQty: cartQty, cartSetQty: cartSetQty, cartChangeQty: cartChangeQty,
    cartClear: cartClear, cartItems: cartItems, cartTotals: cartTotals,
    checkoutCart: checkoutCart,
    waterSet: waterSet, weightSet: weightSet,
    shoppingAdd: shoppingAdd, shoppingToggle: shoppingToggle, shoppingRemove: shoppingRemove,
    shoppingClearDone: shoppingClearDone, shoppingSeed: shoppingSeed,
    plannerSet: plannerSet,
    updateSettings: updateSettings, resetAll: resetAll,
    applyTheme: applyTheme,
    notifPermission: notifPermission, notifRequest: notifRequest, notify: notify,
    enableNotifications: enableNotifications,
    initInstall: initInstall, promptInstall: promptInstall,
    watchViewport: watchViewport,
    startReminders: startReminders,
  };
})();
