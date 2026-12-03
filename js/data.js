/* ============================================================
   NutriFlow — Dados do app (alimentos, receitas, dicas, etc.)
   Este é o arquivo canônico de dados. NÃO editar src/ (legado).
   ============================================================ */

/* ── Tipos de refeição ─────────────────────────────────── */
const MEAL_TYPES = ["breakfast", "lunch", "snack", "dinner"];
const MEAL_LABELS = { breakfast: "Café da manhã", lunch: "Almoço", snack: "Lanche", dinner: "Jantar" };
const MEAL_EMOJIS = { breakfast: "🌅", lunch: "☀️", snack: "🍏", dinner: "🌙" };

/* ── Alimentos (valores por porção descrita) ───────────── */
const CATEGORY_LABEL = {
  frutas: "🍎 Frutas",
  proteinas: "🍗 Proteínas",
  carboidratos: "🍚 Carboidratos",
  vegetais: "🥦 Vegetais",
  laticinios: "🥛 Laticínios",
  gorduras: "🌰 Gorduras boas",
  bebidas: "☕ Bebidas & Lanches",
  pratos: "🍱 Pratos prontos",
};

const FOODS = [
  { id: "banana", name: "Banana", emoji: "🍌", portion: "1 unidade média", kcal: 105, protein: 1.3, carbs: 27, fat: 0.4, category: "frutas" },
  { id: "maca", name: "Maçã", emoji: "🍎", portion: "1 unidade", kcal: 95, protein: 0.5, carbs: 25, fat: 0.3, category: "frutas" },
  { id: "morango", name: "Morangos", emoji: "🍓", portion: "8 unidades", kcal: 50, protein: 1, carbs: 12, fat: 0.5, category: "frutas" },
  { id: "abacate", name: "Abacate", emoji: "🥑", portion: "1/2 unidade", kcal: 160, protein: 2, carbs: 9, fat: 15, category: "frutas" },
  { id: "laranja", name: "Laranja", emoji: "🍊", portion: "1 unidade", kcal: 62, protein: 1.2, carbs: 15, fat: 0.2, category: "frutas" },
  { id: "uvas", name: "Uvas", emoji: "🍇", portion: "1 xícara", kcal: 104, protein: 1.1, carbs: 27, fat: 0.2, category: "frutas" },
  { id: "melancia", name: "Melancia", emoji: "🍉", portion: "1 fatia", kcal: 86, protein: 1.7, carbs: 21, fat: 0.4, category: "frutas" },
  { id: "mirtilos", name: "Mirtilos", emoji: "🫐", portion: "1 xícara", kcal: 84, protein: 1.1, carbs: 21, fat: 0.5, category: "frutas" },
  { id: "manga", name: "Manga", emoji: "🥭", portion: "1 xícara", kcal: 99, protein: 1.4, carbs: 25, fat: 0.6, category: "frutas" },
  { id: "abacaxi", name: "Abacaxi", emoji: "🍍", portion: "1 fatia", kcal: 42, protein: 0.5, carbs: 11, fat: 0.1, category: "frutas" },
  { id: "pera", name: "Pera", emoji: "🍐", portion: "1 unidade", kcal: 101, protein: 0.6, carbs: 27, fat: 0.2, category: "frutas" },
  { id: "pessego", name: "Pêssego", emoji: "🍑", portion: "1 unidade", kcal: 59, protein: 1.4, carbs: 14, fat: 0.4, category: "frutas" },
  { id: "frango", name: "Frango grelhado", emoji: "🍗", portion: "1 filé (120g)", kcal: 200, protein: 37, carbs: 0, fat: 5, category: "proteinas" },
  { id: "carne", name: "Carne magra", emoji: "🥩", portion: "1 porção (100g)", kcal: 217, protein: 26, carbs: 0, fat: 12, category: "proteinas" },
  { id: "salmao", name: "Salmão", emoji: "🐟", portion: "1 filé (120g)", kcal: 250, protein: 28, carbs: 0, fat: 14, category: "proteinas" },
  { id: "ovos", name: "Ovos", emoji: "🥚", portion: "2 unidades", kcal: 155, protein: 13, carbs: 1.1, fat: 11, category: "proteinas" },
  { id: "camarao", name: "Camarão", emoji: "🦐", portion: "1 porção (100g)", kcal: 99, protein: 24, carbs: 0.2, fat: 0.3, category: "proteinas" },
  { id: "peru", name: "Peito de peru", emoji: "🦃", portion: "1 fatia grossa", kcal: 60, protein: 12, carbs: 0, fat: 1, category: "proteinas" },
  { id: "feijao", name: "Feijão preto", emoji: "🫘", portion: "1 concha", kcal: 90, protein: 6, carbs: 16, fat: 0.5, category: "proteinas" },
  { id: "graobico", name: "Grão-de-bico", emoji: "🥘", portion: "1 concha", kcal: 120, protein: 7, carbs: 20, fat: 2, category: "proteinas" },
  { id: "arroz", name: "Arroz integral", emoji: "🍚", portion: "1 concha", kcal: 125, protein: 2.6, carbs: 26, fat: 1, category: "carboidratos" },
  { id: "batatadoce", name: "Batata-doce", emoji: "🍠", portion: "1 unidade média", kcal: 130, protein: 2.4, carbs: 30, fat: 0.2, category: "carboidratos" },
  { id: "batata", name: "Batata cozida", emoji: "🥔", portion: "1 unidade média", kcal: 130, protein: 3, carbs: 30, fat: 0.1, category: "carboidratos" },
  { id: "paointegral", name: "Pão integral", emoji: "🍞", portion: "2 fatias", kcal: 160, protein: 8, carbs: 28, fat: 2, category: "carboidratos" },
  { id: "aveia", name: "Aveia", emoji: "🌾", portion: "3 colheres (sopa)", kcal: 115, protein: 4, carbs: 20, fat: 2.3, category: "carboidratos" },
  { id: "macarrao", name: "Macarrão integral", emoji: "🍝", portion: "1 prato (cozido)", kcal: 175, protein: 6.5, carbs: 37, fat: 1, category: "carboidratos" },
  { id: "milho", name: "Milho", emoji: "🌽", portion: "1 espiga", kcal: 96, protein: 3.4, carbs: 21, fat: 1.5, category: "carboidratos" },
  { id: "tapioca", name: "Tapioca", emoji: "🫓", portion: "1 unidade", kcal: 130, protein: 0.5, carbs: 29, fat: 0.2, category: "carboidratos" },
  { id: "brocolis", name: "Brócolis", emoji: "🥦", portion: "1 xícara", kcal: 55, protein: 3.7, carbs: 11, fat: 0.6, category: "vegetais" },
  { id: "salada", name: "Salada verde", emoji: "🥗", portion: "1 prato", kcal: 25, protein: 1.8, carbs: 4, fat: 0.3, category: "vegetais" },
  { id: "cenoura", name: "Cenoura", emoji: "🥕", portion: "1 unidade", kcal: 30, protein: 0.7, carbs: 7, fat: 0.2, category: "vegetais" },
  { id: "tomate", name: "Tomate", emoji: "🍅", portion: "1 unidade", kcal: 22, protein: 1.1, carbs: 4.8, fat: 0.2, category: "vegetais" },
  { id: "pepino", name: "Pepino", emoji: "🥒", portion: "1/2 unidade", kcal: 15, protein: 0.7, carbs: 3.6, fat: 0.1, category: "vegetais" },
  { id: "pimentao", name: "Pimentão", emoji: "🫑", portion: "1 unidade", kcal: 31, protein: 1.2, carbs: 7, fat: 0.3, category: "vegetais" },
  { id: "couve", name: "Couve", emoji: "🥬", portion: "1 xícara", kcal: 15, protein: 1.2, carbs: 3, fat: 0.2, category: "vegetais" },
  { id: "cogumelos", name: "Cogumelos", emoji: "🍄", portion: "1 xícara", kcal: 21, protein: 3, carbs: 3, fat: 0.3, category: "vegetais" },
  { id: "cebola", name: "Cebola", emoji: "🧅", portion: "1/2 unidade", kcal: 22, protein: 0.6, carbs: 5, fat: 0.1, category: "vegetais" },
  { id: "leite", name: "Leite desnatado", emoji: "🥛", portion: "1 copo", kcal: 83, protein: 8, carbs: 12, fat: 0.2, category: "laticinios" },
  { id: "queijo", name: "Queijo minas", emoji: "🧀", portion: "1 fatia", kcal: 90, protein: 7, carbs: 1, fat: 7, category: "laticinios" },
  { id: "iogurte", name: "Iogurte natural", emoji: "🍶", portion: "1 pote (170g)", kcal: 105, protein: 8, carbs: 12, fat: 2.6, category: "laticinios" },
  { id: "amendoim", name: "Amendoim", emoji: "🥜", portion: "1 punhado (30g)", kcal: 170, protein: 7, carbs: 6, fat: 14, category: "gorduras" },
  { id: "castanhas", name: "Castanhas", emoji: "🌰", portion: "3 unidades", kcal: 100, protein: 2, carbs: 2, fat: 10, category: "gorduras" },
  { id: "azeite", name: "Azeite de oliva", emoji: "🫒", portion: "1 colher (sopa)", kcal: 120, protein: 0, carbs: 0, fat: 14, category: "gorduras" },
  { id: "cafe", name: "Café preto", emoji: "☕", portion: "1 xícara", kcal: 2, protein: 0.3, carbs: 0, fat: 0, category: "bebidas" },
  { id: "cha", name: "Chá verde", emoji: "🍵", portion: "1 xícara", kcal: 2, protein: 0, carbs: 0.5, fat: 0, category: "bebidas" },
  { id: "suco", name: "Suco natural", emoji: "🥤", portion: "1 copo", kcal: 110, protein: 1.5, carbs: 26, fat: 0.3, category: "bebidas" },
  { id: "vitamina", name: "Vitamina de frutas", emoji: "🧃", portion: "1 copo", kcal: 210, protein: 10, carbs: 32, fat: 5, category: "bebidas" },
  { id: "agualimao", name: "Água com limão", emoji: "🍋", portion: "1 copo", kcal: 5, protein: 0.2, carbs: 1.5, fat: 0, category: "bebidas" },
  { id: "chocolate", name: "Chocolate amargo", emoji: "🍫", portion: "2 quadrados", kcal: 85, protein: 1.2, carbs: 6, fat: 6, category: "bebidas" },
  { id: "pipoca", name: "Pipoca", emoji: "🍿", portion: "1 tigela pequena", kcal: 93, protein: 3, carbs: 19, fat: 1, category: "bebidas" },
  { id: "saladacompleta", name: "Salada completa c/ frango", emoji: "🥙", portion: "1 prato fundo", kcal: 250, protein: 18, carbs: 15, fat: 12, category: "pratos" },
  { id: "marmita", name: "Marmita fit", emoji: "🍱", portion: "1 marmita", kcal: 450, protein: 35, carbs: 45, fat: 12, category: "pratos" },
  { id: "sopa", name: "Sopa de legumes", emoji: "🍲", portion: "1 prato", kcal: 180, protein: 6, carbs: 28, fat: 4, category: "pratos" },
  { id: "wrap", name: "Wrap de frango", emoji: "🌯", portion: "1 unidade", kcal: 320, protein: 24, carbs: 32, fat: 10, category: "pratos" },
  { id: "sanduiche", name: "Sanduíche integral", emoji: "🥪", portion: "1 unidade", kcal: 280, protein: 15, carbs: 34, fat: 9, category: "pratos" },
  { id: "omelete", name: "Omelete c/ legumes", emoji: "🍳", portion: "2 ovos", kcal: 200, protein: 14, carbs: 4, fat: 14, category: "pratos" },
  { id: "panqueca", name: "Panqueca de aveia", emoji: "🥞", portion: "2 unidades", kcal: 240, protein: 12, carbs: 34, fat: 6, category: "pratos" },
  { id: "curry", name: "Curry de grão-de-bico", emoji: "🍛", portion: "1 prato", kcal: 330, protein: 12, carbs: 48, fat: 9, category: "pratos" },
];

const QUICK_ADD_IDS = ["banana", "ovos", "frango", "salada", "iogurte", "aveia"];

function foodById(id) {
  return FOODS.find(function (f) { return f.id === id; });
}

/* ── Receitas ──────────────────────────────────────────── */
const RECIPES = [
  { id: "overnight-oats", name: "Overnight oats de morango", emoji: "🥣", tag: "café", kcal: 320, protein: 12, carbs: 52, fat: 8, minutes: 10, difficulty: "Fácil",
    ingredients: ["🌾 3 colheres de aveia", "🥛 1 copo de leite ou iogurte", "🍓 5 morangos picados", "🍯 1 fio de mel (opcional)", "🫐 1 colher de chia"],
    steps: ["Misture a aveia, a chia e o leite em um pote com tampa.", "Adicione os morangos e o mel.", "Deixe na geladeira de um dia para o outro.", "Sirva gelado pela manhã."] },
  { id: "torrada-abacate", name: "Torrada de abacate com ovo", emoji: "🥑", tag: "café", kcal: 350, protein: 15, carbs: 30, fat: 18, minutes: 15, difficulty: "Fácil",
    ingredients: ["🍞 2 fatias de pão integral", "🥑 1/2 abacate amassado", "🥚 1 ovo pochê ou cozido", "🫒 Azeite, sal e pimenta a gosto"],
    steps: ["Toste as fatias de pão.", "Espalhe o abacate amassado com sal e azeite.", "Finalize com o ovo por cima e tempere."] },
  { id: "frango-legumes", name: "Frango grelhado com legumes", emoji: "🍗", tag: "almoço", kcal: 420, protein: 38, carbs: 25, fat: 16, minutes: 25, difficulty: "Fácil",
    ingredients: ["🍗 1 filé de frango", "🥦 1 xícara de brócolis", "🥕 1 cenoura em rodelas", "🫒 Azeite, alho e sal"],
    steps: ["Tempere o frango com alho e sal.", "Grelhe em fogo médio até dourar.", "Refogue os legumes com um fio de azeite.", "Monte o prato e sirva."] },
  { id: "salmao-batatadoce", name: "Salmão com batata-doce", emoji: "🐟", tag: "almoço", kcal: 520, protein: 34, carbs: 40, fat: 22, minutes: 30, difficulty: "Médio",
    ingredients: ["🐟 1 filé de salmão", "🍠 1 batata-doce em cubos", "🥦 Brócolis a gosto", "🍋 Limão e ervas"],
    steps: ["Asse a batata-doce a 200°C por 20 min.", "Tempere o salmão com limão e ervas.", "Grelhe 4 min de cada lado.", "Sirva com brócolis no vapor."] },
  { id: "salada-graobico", name: "Salada de grão-de-bico", emoji: "🥗", tag: "almoço", kcal: 380, protein: 14, carbs: 48, fat: 14, minutes: 15, difficulty: "Fácil",
    ingredients: ["🥘 1 concha de grão-de-bico cozido", "🍅 Tomate picado", "🥒 Pepino", "🧅 Cebola roxa", "🫒 Azeite e limão"],
    steps: ["Misture todos os ingredientes.", "Tempere com azeite, limão e sal.", "Deixe gelar 10 min antes de servir."] },
  { id: "wrap-frango", name: "Wrap integral de frango", emoji: "🌯", tag: "almoço", kcal: 360, protein: 26, carbs: 35, fat: 11, minutes: 15, difficulty: "Fácil",
    ingredients: ["🌯 1 wrap integral", "🍗 1/2 filé de frango desfiado", "🥬 Folhas verdes", "🍅 Tomate", "🥣 1 colher de iogurte natural"],
    steps: ["Aqueça o wrap levemente.", "Espalhe o iogurte e recheie.", "Enrole firmemente e corte ao meio."] },
  { id: "sopa-abobora", name: "Sopa cremosa de abóbora", emoji: "🍲", tag: "jantar", kcal: 220, protein: 6, carbs: 35, fat: 6, minutes: 35, difficulty: "Fácil",
    ingredients: ["🎃 2 xícaras de abóbora", "🧅 1/4 de cebola", "🫚 1 pedaço de gengibre", "🫒 Azeite e sal"],
    steps: ["Cozinhe a abóbora e a cebola até amaciar.", "Bata com o gengibre até ficar cremoso.", "Tempere e sirva quente."] },
  { id: "omelete-forno", name: "Omelete de forno com vegetais", emoji: "🍳", tag: "jantar", kcal: 280, protein: 18, carbs: 10, fat: 18, minutes: 25, difficulty: "Fácil",
    ingredients: ["🥚 2 ovos", "🍅 Tomate cereja", "🥬 Espinafre", "🧀 Queijo minas ralado"],
    steps: ["Bata os ovos com sal.", "Misture os vegetais e o queijo.", "Asse a 180°C por 15 min."] },
  { id: "estrogonofe-fit", name: "Estrogonofe fit de frango", emoji: "🍛", tag: "jantar", kcal: 410, protein: 35, carbs: 30, fat: 15, minutes: 30, difficulty: "Médio",
    ingredients: ["🍗 1 filé de frango em cubos", "🥣 2 colheres de iogurte natural", "🍅 1 colher de extrato de tomate", "🍄 Cogumelos a gosto"],
    steps: ["Doure o frango.", "Adicione o extrato e os cogumelos.", "Desligue o fogo e incorpore o iogurte.", "Sirva com arroz integral."] },
  { id: "smoothie-verde", name: "Smoothie verde", emoji: "🥤", tag: "lanche", kcal: 180, protein: 6, carbs: 30, fat: 3, minutes: 5, difficulty: "Fácil",
    ingredients: ["🍌 1 banana", "🥬 1 punhado de couve", "🥛 1 copo de leite ou água", "🍯 1 colherzinha de mel"],
    steps: ["Bata tudo no liquidificador.", "Sirva imediatamente com gelo."] },
  { id: "brigadeiro-fit", name: "Brigadeiro de aveia fit", emoji: "🍫", tag: "lanche", kcal: 150, protein: 5, carbs: 20, fat: 5, minutes: 15, difficulty: "Fácil",
    ingredients: ["🌾 2 colheres de aveia em flocos", "🍫 1 colher de cacau em pó", "🌅 2 tâmaras sem caroço", "🥥 Coco ralado para enrolar"],
    steps: ["Hidrate as tâmaras em água morna por 5 min.", "Bata tudo no processador.", "Enrole bolinhas e passe no coco."] },
  { id: "mix-energetico", name: "Mix energético de castanhas", emoji: "🌰", tag: "lanche", kcal: 200, protein: 6, carbs: 12, fat: 15, minutes: 5, difficulty: "Fácil",
    ingredients: ["🌰 3 castanhas-do-pará", "🥜 1 punhado de amendoim", "🍇 1 colher de uvas-passas"],
    steps: ["Porcione em potinhos no início da semana.", "Leve para o trabalho ou academia."] },
];

const RECIPE_TAGS = ["todos", "café", "almoço", "jantar", "lanche"];

/* ── Dicas do dia ──────────────────────────────────────── */
const TIPS = [
  { emoji: "💧", tag: "Hidratação", text: "Beba um copo de água ao acordar: seu corpo passa horas sem se hidratar durante o sono." },
  { emoji: "💧", tag: "Hidratação", text: "Água com gás, limão ou hortelã conta como água — varie o sabor sem açúcar." },
  { emoji: "💧", tag: "Hidratação", text: "Sentiu fome fora de hora? Beba um copo de água e espere 10 minutos — pode ser sede." },
  { emoji: "🍽️", tag: "Porções", text: "Use pratos menores: a porção parece maior e você come menos sem perceber." },
  { emoji: "🍽️", tag: "Porções", text: "Comece o almoço pela salada e pelas proteínas: isso aumenta a saciedade." },
  { emoji: "🍽️", tag: "Porções", text: "Sirva a comida no prato e leve à mesa: comer da embalagem engana a porção." },
  { emoji: "🧠", tag: "Hábitos", text: "Coma devagar e mastigue bem: o cérebro leva ~20 minutos para perceber a saciedade." },
  { emoji: "🧠", tag: "Hábitos", text: "Não faça compras com fome: a lista fica mais saudável e o bolso agradece." },
  { emoji: "🧠", tag: "Hábitos", text: "Planeje as refeições da semana: decidir com antecedência evita escolhas por impulso." },
  { emoji: "🧠", tag: "Hábitos", text: "Meta pequena e constante vence meta grande e abandonada: 1 mudança por semana." },
  { emoji: "🧠", tag: "Hábitos", text: "Fome emocional pede um alimento específico (doce, salgado). Fome real aceita opções." },
  { emoji: "🍎", tag: "Nutrição", text: "Tenha frutas lavadas e visíveis na fruteira: o que está à vista é o que se come." },
  { emoji: "🍎", tag: "Nutrição", text: "Prefira a fruta inteira ao suco: a fibra sacia mais e evita picos de glicose." },
  { emoji: "🍎", tag: "Nutrição", text: "Proteína em todas as refeições mantém a saciedade e protege os músculos." },
  { emoji: "🍎", tag: "Nutrição", text: "Troque refinados por integrais aos poucos: arroz, pão e macarrão integrais saciam mais." },
  { emoji: "🍎", tag: "Nutrição", text: "Gorduras boas (azeite, abacate, castanhas) ajudam na saciedade e no coração." },
  { emoji: "😴", tag: "Sono", text: "Dormir mal aumenta a fome no dia seguinte — o corpo pede energia rápida (açúcar)." },
  { emoji: "😴", tag: "Sono", text: "Evite cafeína depois das 16h para não atrapalhar o sono." },
  { emoji: "🏃", tag: "Movimento", text: "Uma caminhada de 10 minutos após as refeições ajuda a controlar a glicemia." },
  { emoji: "🏃", tag: "Movimento", text: "Levante-se a cada hora: pequenas pausas ativas somam grandes benefícios." },
  { emoji: "🛒", tag: "Compras", text: "Compre na borda do supermercado (frutas, carnes, laticínios) — o centro é ultra-processado." },
  { emoji: "🛒", tag: "Compras", text: "Leia os ingredientes: lista enorme ou com nomes estranhos? Desconfie." },
  { emoji: "💧", tag: "Hidratação", text: "Chás sem açúcar hidratam e ajudam a driblar a vontade de doces." },
  { emoji: "🍎", tag: "Nutrição", text: "Congele porções de marmitas: comida saudável pronta salva os dias corridos." },
];

/* ── Planejamento: sugestões e básicos ─────────────────── */
const SUGGESTIONS = {
  breakfast: ["🌾 Panqueca de aveia com frutas", "🍶 Iogurte com granola e morangos", "🍞 Pão integral com ovos", "🥭 Vitamina de manga com aveia"],
  lunch: ["🍱 Marmita fit de frango", "🍚 Arroz integral, feijão e frango", "🐟 Salmão com legumes no vapor", "🥙 Salada completa com frango"],
  snack: ["🍎 Maçã com pasta de castanhas", "🌰 Mix de castanhas e frutas secas", "🫐 Iogurte com mirtilos", "🍫 Chocolate amargo 70% + chá"],
  dinner: ["🍲 Sopa de legumes", "🍳 Omelete com salada verde", "🌯 Wrap de frango com legumes", "🥗 Salada de grão-de-bico"],
};

const STAPLES = ["🍌 Bananas", "🥚 Ovos", "🍗 Frango", "🥦 Brócolis", "🍚 Arroz integral", "🥛 Leite", "🍎 Maçãs", "🥬 Folhas verdes", "🌰 Castanhas", "🫒 Azeite", "🌾 Aveia", "🍅 Tomates"];

/* ── Emojis de avatar ──────────────────────────────────── */
const AVATAR_EMOJIS = ["🥗", "🍎", "🥑", "🍓", "🥦", "🐟", "🍳", "🥕", "🍌", "🍇", "🫐", "🥭", "🌻", "⚡", "💪", "🌿"];

/* ── Conquistas (a função "check" recebe um retrato do dia/semana) ── */
const ACHIEVEMENTS = [
  { id: "first-meal", emoji: "🍽️", title: "Primeiro passo", desc: "Registre sua primeira refeição", check: function (s) { return s.totalEntries >= 1; } },
  { id: "meals-25", emoji: "🍱", title: "Chef dedicado", desc: "Registre 25 refeições", check: function (s) { return s.totalEntries >= 25; } },
  { id: "streak-3", emoji: "🔥", title: "Em chamas", desc: "3 dias seguidos registrando", check: function (s) { return s.streak >= 3; } },
  { id: "streak-7", emoji: "🏅", title: "Semana completa", desc: "7 dias seguidos registrando", check: function (s) { return s.streak >= 7; } },
  { id: "water-master", emoji: "💧", title: "Hidratado", desc: "Complete a meta de água do dia", check: function (s) { return s.waterGoal > 0 && s.waterToday >= s.waterGoal; } },
  { id: "balanced-day", emoji: "⚖️", title: "Dia equilibrado", desc: "Alcance nota 85+ no dia", check: function (s) { return s.score >= 85; } },
  { id: "planner-pro", emoji: "📅", title: "Planejador", desc: "Planeje 3 refeições da semana", check: function (s) { return s.plannedCount >= 3; } },
  { id: "shopper", emoji: "🛒", title: "Organizado", desc: "Monte sua lista de compras", check: function (s) { return s.shoppingCount >= 3; } },
  { id: "weight-log", emoji: "⚖️", title: "Autoconhecimento", desc: "Registre seu peso", check: function (s) { return s.weightCount >= 1; } },
  { id: "protein-star", emoji: "💪", title: "Proteína em dia", desc: "Atinja a meta de proteína hoje", check: function (s) { return s.proteinPct >= 100; } },
];

/* ── Assistente IA — PRÉVIA DO CONCEITO ─────────────────────
   Lista ilustrativa de modelos gratuitos do OpenRouter.
   Quando a IA for ligada de verdade, a lista real será buscada
   ao vivo na API (com preço $0) — nada aqui é chamada de rede.
   "vision": true = o modelo aceita fotos. */
const AI_MODELS = [
  { id: "google/gemma-4-31b-it:free", name: "Gemma 4 31B", provider: "Google", vision: true, recommended: true, note: "Melhor equilíbrio português + fotos" },
  { id: "google/gemma-4-26b-a4b-it:free", name: "Gemma 4 26B A4B", provider: "Google", vision: true, recommended: true, note: "Rápida — ideal para o dia a dia" },
  { id: "nvidia/nemotron-3-nano-omni:free", name: "Nemotron 3 Nano Omni", provider: "NVIDIA", vision: true, recommended: false, note: "Leve — reserva para fotos" },
  { id: "thinkingmachines/inkling:free", name: "Inkling", provider: "Thinking Machines", vision: true, recommended: false, note: "Cérebro grande — perguntas complexas" },
  { id: "nvidia/nemotron-3-super:free", name: "Nemotron 3 Super", provider: "NVIDIA", vision: false, recommended: false, note: "Texto — planejamento da semana" },
  { id: "nvidia/nemotron-3-ultra:free", name: "Nemotron 3 Ultra", provider: "NVIDIA", vision: false, recommended: false, note: "Texto — raciocínio longo" },
];

/* ── Assistente IA — categorias / sugestões rápidas ────────── */
const AI_SUGGESTIONS = [
  { emoji: "🍽️", label: "Analisar prato", prompt: "Analise esta foto do meu prato e estime calorias, proteínas, carboidratos e gorduras." },
  { emoji: "📄", label: "Foto de receita", prompt: "Extraia os ingredientes e o modo de preparo da receita desta foto." },
  { emoji: "💡", label: "Ideias de jantar", prompt: "Me dê 3 ideias de jantar leve considerando minha meta de calorias de hoje." },
  { emoji: "🛒", label: "Revisar compras", prompt: "Revise minha lista de compras e me diga o que está faltando para uma semana saudável." },
  { emoji: "📊", label: "Como foi meu dia", prompt: "Olhando o que registrei hoje, como está meu dia? O que posso melhorar no jantar?" },
];
