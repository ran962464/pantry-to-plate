"use strict";

const form = document.querySelector("#preferences");
const peopleInput = document.querySelector("#cook-people");
const typeInput = document.querySelector("#cook-type");
const pantrySearch = document.querySelector("#pantry-search");
const pantryList = document.querySelector("#ingredient-filters");
const pantryEmpty = document.querySelector("#pantry-empty");
const pantryCount = document.querySelector("#pantry-count");
const pantryFeedback = document.querySelector("#ingredient-feedback");
const selectedIngredients = document.querySelector("#selected-ingredients");
const inventoryFields = document.querySelector("#inventory");
const inventoryRows = document.querySelector("#inventory-rows");
const matchNav = document.querySelector("#match-nav");
const allButton = document.querySelector("#all-results");
const readyButton = document.querySelector("#ready-results");
const shoppingButton = document.querySelector("#shopping-results");
const list = document.querySelector("#recipe-options");
const count = document.querySelector("#result-count");
const empty = document.querySelector("#empty-result");
const choose = document.querySelector("#choose-recipe");
const next = document.querySelector("#next-recipes");
const detail = document.querySelector("#recipe-detail");
const title = document.querySelector("#recipe-title");
const avoidInput = document.querySelector("#avoid");
const avoidStatus = document.querySelector("#avoid-status");
const tablePlan = document.querySelector("#table-plan");
const tableDishes = document.querySelector("#table-dishes");
const tableStatus = document.querySelector("#table-status");
const tableHelp = document.querySelector("#table-help");
const tableShopping = document.querySelector("#table-shopping");
const tableNotice = document.querySelector("#table-notice");
const shoppingTitle = document.querySelector("#shopping-title");
const shoppingRows = document.querySelector("#shopping-rows");
const redoTable = document.querySelector("#redo-table");
const addToTable = document.querySelector("#add-to-table");
const tableCooking = document.querySelector("#table-cooking");
const dishCooking = document.querySelector("#dish-cooking");
const pageSize = 3;
const cookingStorageKey = "cooking-planner-v1";

let page = 0;
let allMatches = [];
let options = [];
let shownOptions = [];
let selectedName = "";
let people = 1;
let available = [];
let matchGroup = "all";
let restrictions = [];
let mode = "dish";
let tableEntries = [];
let tablePeople = null;
let tableOffset = 0;
let tableEdited = false;
let tableDone = false;
let reviewKey = "";
let storedCookingState = "";
let usableInventory = [];
const inventory = new Map();
const tablePortions = new Map();
const completedMeals = new Set();

function element(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

function dishPhoto(recipe, style, decorative = false) {
  const { url, columns, rows, column, row } = photoById.get(recipe.id);
  const wrapper = element("div", "", "dish-photo " + style);
  const frame = element("div", "", "dish-photo-frame");
  const photo = document.createElement("img");
  photo.src = url;
  photo.alt = decorative ? "" : recipe.name + "成品示意";
  photo.loading = "lazy";
  photo.decoding = "async";
  photo.style.width = columns * 100 + "%";
  photo.style.height = rows * 100 + "%";
  photo.style.left = -column * 100 + "%";
  photo.style.top = -row * 100 + "%";
  frame.append(photo);
  wrapper.append(frame);
  return wrapper;
}

function loadPreference(key) {
  try {
    return localStorage.getItem(key) || "";
  } catch {
    return "";
  }
}

function savePreference(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The app still works when the browser restricts storage for local files.
  }
}

function readRestrictions() {
  const terms = avoidInput.value.split(/[\s,，、。;；+\/]+|以及|和/)
    .map((word) => word.trim().replace(/^(?:我)?(?:不吃|忌吃|忌口|对)/, "").replace(/过敏$/, ""))
    .filter(Boolean).map(restrictionKey);
  const keys = [...new Set(terms)];
  avoidStatus.hidden = !keys.length;
  avoidStatus.textContent = "已按这些词筛选：" + keys.join("、");
  return keys;
}

function isRestricted(name) {
  return restrictions.some((term) => matchRestriction(name, term));
}

function recipeUsesRestriction(recipe) {
  return recipe.pantry.some(isRestricted) || recipe.ingredients.some(([name]) => isRestricted(name));
}

const ingredientGroups = pantryGroups.map(({ name, items }) => {
  const group = element("div", "", "ingredient-group");
  const chips = element("div", "", "chips");
  const ingredients = items.map((item) => {
    const label = element("label", "", "chip");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.name = "pantry";
    input.value = item;
    label.append(input, element("span", item));
    chips.append(label);
    return { label, input, names: [item, ...(ingredientAliases[item] || [])] };
  });
  group.append(element("p", name, "ingredient-group-title"), chips);
  pantryList.append(group);
  return { group, ingredients };
});

const pantryEntries = ingredientGroups.flatMap(({ ingredients }) => ingredients);
const pantryTotal = pantryEntries.length;
const ingredientNames = pantryEntries.flatMap(({ input, names }) => names.map((name) => ({ name, input })))
  .sort((left, right) => right.name.length - left.name.length);

function validPortion(value) {
  return Number.isFinite(value) && value >= 0.5 && value <= 100 && Number.isInteger(value * 2);
}

function restoreCookingState(raw) {
  let state;
  try {
    state = raw ? JSON.parse(raw) : {};
  } catch {
    state = {};
  }
  if (!state || typeof state !== "object") state = {};
  const savedPantry = new Map(Array.isArray(state.pantry) ? state.pantry.filter(Array.isArray) : []);
  inventory.clear();
  for (const { input } of pantryEntries) {
    input.checked = savedPantry.has(input.value);
    const amount = savedPantry.get(input.value);
    if (amount && Number.isFinite(amount.value) && amount.value >= 0 && amountUnits.includes(amount.unit)) {
      inventory.set(input.value, amount);
    }
  }
  typeInput.value = ["auto", "dish", "table", "meal"].includes(state.type) ? state.type : "auto";
  peopleInput.value = Number.isSafeInteger(state.people) && state.people > 0 ? String(state.people) : "";
  selectedName = typeof state.selected === "string" ? state.selected : "";
  tablePeople = Number.isSafeInteger(state.tablePeople) && state.tablePeople > 0 ? state.tablePeople : null;
  tableEdited = state.tableEdited === true;
  tableDone = state.tableDone === true && Boolean(tablePeople);
  tableOffset = Number.isInteger(state.tableOffset) && state.tableOffset >= 0 ? state.tableOffset : 0;
  const entries = Array.isArray(state.table) ? state.table.filter(Array.isArray) : [];
  const knownDishes = new Set(dishChoices.map(({ name }) => name));
  tableEntries = [];
  tablePortions.clear();
  const savedDishes = new Map(entries);
  for (const [name, portions] of savedDishes) {
    if (!knownDishes.has(name)) continue;
    tableEntries.push({ name });
    if (validPortion(portions)) tablePortions.set(name, portions);
  }
  completedMeals.clear();
  for (const key of Array.isArray(state.completed) ? state.completed.slice(-50) : []) {
    if (typeof key === "string") completedMeals.add(key);
  }
  page = 0;
  matchGroup = "all";
  storedCookingState = raw;
}

function saveCookingState() {
  const state = JSON.stringify({
    pantry: available.map((name) => [name, inventory.get(name) || null]),
    type: typeInput.value,
    people: peopleInput.value === "" ? null : people,
    selected: selectedName,
    tablePeople,
    tableEdited,
    tableDone,
    tableOffset,
    table: tableEntries.map(({ name }) => [name, tablePortions.get(name) || 1]),
    completed: [...completedMeals].slice(-50)
  });
  if (state !== storedCookingState) {
    savePreference(cookingStorageKey, state);
    storedCookingState = loadPreference(cookingStorageKey);
  }
}

function addTypedIngredients() {
  const entry = pantrySearch.value.trim();
  if (!entry) return;
  const phrases = entry
    .replace(/^(?:我家里|我家|我们家|家里|冰箱里)?\s*(?:还?有|剩下|剩了|只有|现有)\s*/, "")
    .split(/[，,、。;；+\/]+|还有|以及|和|跟/).map((phrase) => phrase.trim()).filter(Boolean);
  const recognized = new Set();
  const unknown = [];

  for (const phrase of phrases) {
    if (/^(?:我?家里|我家|冰箱里|没有|没买|不含|还缺|缺少)/.test(phrase)) continue;
    let remainder = phrase;
    let matched = false;
    for (const { name, input } of ingredientNames) {
      const start = remainder.indexOf(name);
      if (start < 0) continue;
      const prefix = remainder.slice(0, start);
      const suffix = remainder.slice(start + name.length);
      const amount = suffix.match(/^\s*(½|\d+(?:\.\d+)?)\s*(千克|公斤|毫升|汤匙|茶匙|大勺|小勺|克|斤|升|个|只|碗|片|根|瓣|kg|ml|g|l)(?![a-z])/i);
      // A generic shrimp name must stand on its own, such as 虾 100 克.
      if (input.value === "虾" || name === "虾仁") {
        const atWordStart = !prefix || /\s$/.test(prefix);
        const atWordEnd = !suffix || /^\s/.test(suffix) || amount;
        if (!atWordStart || !atWordEnd) continue;
      }
      input.checked = true;
      recognized.add(input.value);
      if (amount) {
        const unit = amount[2].toLowerCase();
        inventory.set(input.value, { value: amount[1] === "½" ? 0.5 : Number(amount[1]), unit: amountUnitAliases[unit] || unit });
      }
      remainder = prefix + " " + suffix.slice(amount?.[0].length || 0);
      matched = true;
    }
    if (!matched) unknown.push(phrase);
  }

  const note = recognized.size ? "已勾选：" + [...recognized].join("、") + "。" : "没有识别到菜谱支持的食材。";
  pantryFeedback.textContent = note + (unknown.length ? " 暂未识别：" + unknown.join("、") + "。" : "");
  pantryFeedback.hidden = false;
  pantrySearch.value = "";
  filterPantry();
  refresh();
}

function renderSelectedIngredients() {
  const items = pantryEntries.filter(({ input }) => input.checked).map(({ input }) => {
    const button = element("button", input.value + " ×");
    button.type = "button";
    button.setAttribute("aria-label", "移除" + input.value);
    button.addEventListener("click", () => {
      input.checked = false;
      inventory.delete(input.value);
      pantryFeedback.hidden = true;
      refresh();
      pantrySearch.focus();
    });
    const item = document.createElement("li");
    item.append(button);
    return item;
  });
  selectedIngredients.replaceChildren(...items);
  selectedIngredients.hidden = !items.length;
}

function renderInventory() {
  const rows = available.map((name) => {
    const current = inventory.get(name);
    const quantityInput = document.createElement("input");
    quantityInput.type = "number";
    quantityInput.min = "0";
    quantityInput.step = "any";
    quantityInput.inputMode = "decimal";
    quantityInput.placeholder = "未填";
    quantityInput.value = current?.value ?? "";
    quantityInput.dataset.inventory = "";
    quantityInput.setAttribute("aria-label", name + "已有数量");
    const unitInput = document.createElement("select");
    unitInput.dataset.inventory = "";
    unitInput.setAttribute("aria-label", name + "的单位");
    for (const unit of amountUnits) {
      const option = element("option", unit);
      option.value = unit;
      unitInput.append(option);
    }
    unitInput.value = current?.unit || ({ 鸡蛋: "个", 米饭: "碗", 小葱: "根", 吐司: "片", 牛奶: "毫升" }[name] || "克");
    const save = () => {
      const value = Number(quantityInput.value);
      if (quantityInput.value === "" || !Number.isFinite(value) || !quantityInput.validity.valid) inventory.delete(name);
      else inventory.set(name, { value, unit: unitInput.value });
      refresh(true, true);
    };
    quantityInput.addEventListener("change", save);
    unitInput.addEventListener("change", save);
    const row = element("div", "", "inventory-row");
    row.append(element("span", name), quantityInput, unitInput);
    return row;
  });
  inventoryRows.replaceChildren(...rows);
  inventoryFields.hidden = !rows.length;
}

function filterPantry() {
  const terms = pantrySearch.value.trim().split(/[\s,，、]+/).filter(Boolean);
  let visibleCount = 0;
  for (const { group, ingredients } of ingredientGroups) {
    let groupCount = 0;
    for (const { label, names } of ingredients) {
      const matches = !terms.length || terms.some((term) => names.some((name) => name.includes(term)));
      label.hidden = !matches;
      if (matches) groupCount += 1;
    }
    group.hidden = groupCount === 0;
    visibleCount += groupCount;
  }
  pantryEmpty.hidden = visibleCount > 0;
}

const recipeById = new Map(dishes.map((dish) => [dish.id, dish]));
const dishChoices = dishes.map((dish) => ({ name: dish.name, recipeIds: [dish.id] }));
const shareableKinds = new Set(["快炒", "煎菜", "平底锅煎", "清蒸", "炖煮", "下饭菜", "汤羹"]);
const tableProteins = ["鸡肉", "猪肉", "虾仁", "鱼柳", "鸡蛋", "豆腐"];

function pantryMatch(recipes, pantry, servings) {
  const matched = pantry.filter((key) => usableInventory.some((name) => matchesPantryIngredient(key, name)));
  const totals = collectQuantities(recipes, servings).filter(({ key }) => pantry.includes(key));
  const stock = allocateStock(totals, usableInventory, inventory);
  const needed = [...new Set([
    ...pantry.filter((name) => !matched.includes(name)),
    ...stock.filter(({ status }) => status === "missing").map(({ key }) => key)
  ])];
  const pending = [...new Set(stock.filter(({ status }) => status === "check").map(({ key }) => key))];
  return { matched, needed, pending, stock };
}

function cookOptions() {
  const choices = mode === "meal" ? cookMeals : dishChoices;

  return choices
    .filter(({ recipeIds }) => recipeIds.every((id) => !recipeUsesRestriction(recipeById.get(id))))
    .filter(({ recipeIds }) => mode !== "table" || shareableKinds.has(recipeById.get(recipeIds[0]).kind))
    .map(({ name, recipeIds }) => {
      const recipes = recipeIds.map((id) => recipeById.get(id));
      const main = recipes[0];
      const pantry = [...new Set(recipes.flatMap((recipe) => recipe.pantry))];
      const match = pantryMatch(recipes, pantry, mode === "table" ? 1 : people);
      const usesSelectedCut = pantry.some((key) => key !== "牛肉" && beefForms.has(key) && usableInventory.includes(key));
      const minutes = recipes.reduce((sum, recipe) => sum + recipe.minutes, 0);
      return {
        name, recipes, pantry, ...match, minutes, usesSelectedCut,
        taste: main.taste,
        kind: mode === "meal" ? "一餐搭配" : main.kind
      };
    })
    .filter(({ matched }) => mode === "table" || !available.length || Boolean(matched.length))
    .sort((left, right) => {
      if (!available.length) return 0;
      const hasMatchFirst = Number(!left.matched.length) - Number(!right.matched.length);
      if (hasMatchFirst) return hasMatchFirst;
      return left.needed.length - right.needed.length ||
        right.matched.length - left.matched.length ||
        Number(right.usesSelectedCut) - Number(left.usesSelectedCut);
    });
}

function showRecipes(option) {
  const tableMode = mode === "table";
  const servings = tableMode ? tablePortions.get(option.name) || 1 : people;
  if (tableMode) option = { ...option, ...pantryMatch(option.recipes, option.pantry, servings) };
  selectedName = option.name;
  title.textContent = option.name;
  document.querySelector("#detail-tag").textContent =
    option.kind + " · " + option.taste + " · " + servings + (tableMode ? " 份" : " 人份");
  document.querySelector("#detail-time").textContent = "预计 " + option.minutes + " 分钟";

  const cookedRice = option.pantry.includes("米饭") ? "米饭按已有熟饭计算。" : "";
  const timing = servings === 1 ? "包含备料和烹饪。" : "按单份备料和烹饪估算，多人分批时会更久。";
  const prepShrimp = option.pantry.includes("虾仁");
  const selectedShrimp = usableInventory.filter((name) => shrimpForms.has(name));
  const extraPrep = prepShrimp && selectedShrimp.some((name) => shrimpForms.get(name) !== "peeled")
    ? "带壳虾另留剥壳和去虾线的时间。" : "";
  const beefNotes = [];
  if (option.pantry.includes("牛肉末") && usableInventory.includes("牛肉")) beefNotes.push("整块牛肉可先剁成肉末。");
  if (option.pantry.includes("牛肉") && usableInventory.includes("肥牛片")) beefNotes.push("薄肥牛片可直接下锅。预制或重组肥牛卷按包装说明彻底加热。");
  document.querySelector("#timing-note").textContent = timing + cookedRice + extraPrep + beefNotes.join("");

  document.querySelector("#pantry-summary").hidden = !available.length;
  const matchedLabels = [...new Set(option.matched.flatMap((ingredient) =>
    usableInventory.filter((stocked) => matchesPantryIngredient(ingredient, stocked))
  ))];
  document.querySelector("#matched-ingredients").textContent = matchedLabels.length
    ? "用到已选食材：" + matchedLabels.join("、")
    : "这道菜的主食材需要另备。";
  const purchases = option.stock.filter(({ status }) => status === "missing")
    .map(({ key, short, unit }) => unit ? key + " " + formatQuantity(short, unit) : key);
  document.querySelector("#needed-ingredients").textContent = option.needed.length
    ? "建议补买：" + (purchases.length ? purchases : option.needed).join("、")
    : "主要食材已选齐，调味料见下方清单。";
  const pending = document.querySelector("#check-ingredients");
  pending.hidden = !option.pending.length;
  const netWeight = option.stock.some(({ reason }) => reason === "shrimp-net");
  pending.textContent = "用量待核对：" + option.pending.map((name) => name === "虾仁" && netWeight ? "去壳后的虾肉净重" : name).join("、");
  const shrimpNote = document.querySelector("#shrimp-note");
  shrimpNote.hidden = !prepShrimp;
  shrimpNote.textContent = "备虾：带壳虾去头、去壳和虾线后按虾肉净重取用。冷冻虾冷藏解冻、沥干后再称重。包装虾制品按标签确认生熟和加热方法，回热剩下的熟虾时加热到 74°C。";

  const groups = option.recipes.map((recipe) => {
    const block = element("section", "", "recipe-block");
    const heading = element("h4", recipe.name);
    heading.append(element("small", "约 " + recipe.minutes + " 分钟"));
    const intro = element("div", "", "recipe-intro");
    const info = document.createElement("div");
    info.append(heading, element("p", recipe.description, "subtle"), element("p", "成品示意 · 生成图", "field-help"));
    intro.append(dishPhoto(recipe, "photo-detail"), info);
    const columns = element("div", "", "recipe");
    const ingredients = element("ul", "", "ingredient-list");
    for (const [name, amount] of recipe.ingredients) {
      const item = document.createElement("li");
      item.append(element("span", name), element("span", scaleAmount(amount, servings)));
      ingredients.append(item);
    }

    const ingredientsColumn = document.createElement("div");
    ingredientsColumn.append(element("h5", "所需食材"), ingredients);
    const stepsColumn = document.createElement("div");
    const steps = element("ol", "", "step-list");
    steps.append(...recipe.steps.map((step) => element("li", step)));
    stepsColumn.append(element("h5", "烹饪步骤"), steps);
    columns.append(ingredientsColumn, stepsColumn);
    block.append(intro, columns);
    return block;
  });
  document.querySelector("#recipe-list").replaceChildren(...groups);
  document.querySelector("#batch-note").hidden = servings === 1;
  const usesAnimalFood = option.pantry.some((item) => beefForms.has(item) || ["鸡蛋", "鸡肉", "猪肉", "虾仁", "鱼柳"].includes(item));
  document.querySelector("#safety-note").hidden = !usesAnimalFood;
  dishCooking.hidden = tableMode;
  if (!tableMode) {
    const key = JSON.stringify([mode, option.name, servings]);
    const totals = collectQuantities(option.recipes, servings).filter(({ key }) => key !== "水");
    renderCookingAction(dishCooking, key, totals);
  }
  detail.hidden = false;

  for (const card of list.children) {
    card.setAttribute("aria-pressed", String(card.dataset.recipe === selectedName));
  }
  updateAddButton();
  saveCookingState();
}

function updateAddButton() {
  const added = tableEntries.some(({ name }) => name === selectedName);
  addToTable.hidden = mode !== "table" || !selectedName;
  addToTable.disabled = added || tableDone;
  addToTable.textContent = tableDone ? "这桌已记录" : added ? "已加入这桌菜单" : "加入这桌菜单";
}

function planTable() {
  const dishesOnly = allMatches.filter(({ kind }) => kind !== "汤羹");
  const ordered = [...dishesOnly.slice(tableOffset), ...dishesOnly.slice(0, tableOffset)];
  const usedProteins = new Set();
  const firstChoices = [];
  const remaining = [];
  for (const option of ordered) {
    const protein = option.pantry.some((key) => beefForms.has(key)) ? "牛肉" :
      tableProteins.find((item) => option.pantry.includes(item));
    if (protein && usedProteins.has(protein)) {
      remaining.push(option);
    } else {
      firstChoices.push(option);
      if (protein) usedProteins.add(protein);
    }
  }
  return [...firstChoices, ...remaining];
}

function tableQuantities() {
  return collectQuantities(tableEntries.flatMap(({ recipes }) => recipes),
    (recipe) => tablePortions.get(recipe.name) || 1)
    .filter(({ key }) => key !== "水");
}

function renderShoppingList() {
  tableShopping.hidden = !tableEntries.length || tableDone;
  tableCooking.hidden = !tableEntries.length && !tableDone;
  renderCookingAction(tableCooking, "table", tableDone ? [] : tableQuantities());
  if (tableShopping.hidden) return;
  const totals = allocateStock(tableQuantities(), usableInventory, inventory);
  const rows = totals.map(({ key, unit, value, parts, status, short, stock, reason }) => {
    const row = document.createElement("li");
    const ingredient = element("div", "", "shopping-ingredient");
    ingredient.append(element("strong", key === "虾仁" ? "虾仁（净重）" : key), element("span", "共需 " + (unit ? formatQuantity(value, unit) : "适量")));
    if (unit && parts.size > 1) {
      ingredient.append(element("small", [...parts].map(([name, amount]) => name + " " + formatQuantity(amount, unit)).join("、")));
    }
    let note = "按清单核对";
    if (unit && status === "missing") note = "补买 " + formatQuantity(short, unit);
    if (status === "ready") note = "库存够用";
    if (status === "check") note = stock ? "已有 " + formatQuantity(stock.value, stock.unit) + "，核对单位" : "已有，核对用量";
    if (reason === "shrimp-net") note = "核对去壳虾肉净重";
    const action = element("span", note, "shopping-action");
    action.dataset.status = status;
    row.append(ingredient, action);
    return row;
  });
  shoppingTitle.textContent = "整桌备料与补买 · " + totals.length + " 项";
  shoppingRows.replaceChildren(...rows);
}

function renderCookingAction(container, key, totals, focusReview = false) {
  const isTable = key === "table";
  const done = isTable ? tableDone : completedMeals.has(key);
  const reviewing = reviewKey === key && !done;
  const button = element("button", done ? "再做一次" : isTable ? "这桌做完了" : "做完了", "quiet");
  button.type = "button";
  if (!reviewing) {
    container.replaceChildren();
    if (done) {
      const status = element("p", "已记录做完", "field-help");
      status.setAttribute("role", "status");
      container.append(status);
      if (isTable) return;
    }
    button.addEventListener("click", () => {
      if (done) {
        completedMeals.delete(key);
        saveCookingState();
        renderCookingAction(container, key, totals);
        return;
      }
      reviewKey = key;
      if (isTable) dishCooking.hidden = true;
      renderCookingAction(container, key, totals, true);
    });
    container.append(button);
    return;
  }

  const rows = allocateStock(totals, usableInventory, inventory);
  const deductions = new Map();
  for (const { allocations } of rows) {
    for (const { name, value, unit } of allocations) {
      const previous = deductions.get(name)?.value || 0;
      deductions.set(name, { value: previous + value, unit });
    }
  }
  const list = element("ul", "", "deduction-list");
  for (const [name, { value, unit }] of deductions) {
    list.append(element("li", name + " · 扣减 " + formatQuantity(value, unit)));
  }
  const pending = [...new Set(rows.filter(({ status }) => status === "check").map(({ key, reason }) =>
    reason === "shrimp-net" ? "带壳虾或待称重的虾仁" : key
  ))];
  const note = element("p", deductions.size ? "确认后扣减以下库存" : "当前没有可按用量扣减的库存。", "field-label");
  const confirm = element("button", deductions.size ? "确认扣减" : "确认做完", "primary");
  const cancel = element("button", "取消", "quiet");
  confirm.type = cancel.type = "button";
  cancel.addEventListener("click", () => {
    reviewKey = "";
    renderCookingAction(container, key, totals);
    container.children[0]?.focus();
  });
  confirm.addEventListener("click", () => {
    if (reviewKey !== key || (isTable ? tableDone : completedMeals.has(key))) return;
    const latest = loadPreference(cookingStorageKey);
    if (latest !== storedCookingState) {
      restoreCookingState(latest);
      refresh(true, false, true);
      return;
    }
    for (const [name, { value, unit }] of deductions) {
      const current = inventory.get(name);
      const normalized = normalizeQuantity(current.value, current.unit);
      if (normalized.unit !== unit) continue;
      const factor = normalizeQuantity(1, current.unit).value;
      const remaining = Math.max(0, Number(((normalized.value - value) / factor).toFixed(9)));
      inventory.set(name, { value: remaining, unit: current.unit });
    }
    if (isTable) tableDone = true;
    else completedMeals.add(key);
    refresh(true, false, true);
  });
  const actions = element("div", "", "cooking-buttons");
  actions.append(confirm, cancel);
  container.replaceChildren(note);
  if (list.children.length) container.append(list);
  if (pending.length) container.append(element("p", "待核对部分保留原库存：" + pending.join("、") + "。", "field-help"));
  container.append(actions);
  if (focusReview) confirm.focus();
}

function noteTableChange(names) {
  tableNotice.hidden = !names.length;
  tableNotice.textContent = names.length ? "已按忌口移除：" + names.join("、") + "。其余菜保留。" : "";
}

function reconcileTable() {
  if (mode !== "table" || !people) return;
  const target = Math.ceil(people * 1.5);
  const byName = new Map(allMatches.map((option) => [option.name, option]));
  const removed = tableEntries.filter(({ name }) => !byName.has(name)).map(({ name }) => name);
  tableEntries = tableEntries.map(({ name }) => byName.get(name)).filter(Boolean);
  if (removed.length) noteTableChange(removed);
  if (tableDone) return;

  if (tablePeople === null || (!tableEdited && people !== tablePeople)) {
    tableEntries = planTable().slice(0, target);
  } else if (people > tablePeople) {
    const existing = new Set(tableEntries.map(({ name }) => name));
    const openSlots = Math.max(0, target - tableEntries.length);
    tableEntries.push(...planTable().filter(({ name }) => !existing.has(name)).slice(0, openSlots));
  }
  const active = new Set(tableEntries.map(({ name }) => name));
  for (const name of tablePortions.keys()) {
    if (!active.has(name)) tablePortions.delete(name);
  }
  tablePeople = people;
}

function paintTable() {
  tablePlan.hidden = mode !== "table" || !people;
  if (tablePlan.hidden) return;

  const diners = tableDone ? tablePeople : people;
  const target = Math.ceil(diners * 1.5);
  tableStatus.textContent = diners + " 人 · 已配 " + tableEntries.length + " 道 · " + (tableDone ? "已做完" : "建议 " + target + " 道");
  tableHelp.textContent = tableDone ? "可继续查看菜谱，也可以新开一桌。" :
    "建议道数为人数 × 1.5，向上取整。每道菜的份量可单独调整，主食按需另备。";
  if (!tableDone && tableEntries.length < target) tableHelp.textContent += "可从下方候选再加入菜或汤。";
  renderShoppingList();
  redoTable.textContent = tableDone ? "新开一桌" : "重配一桌";
  redoTable.disabled = !allMatches.some(({ kind }) => kind !== "汤羹");

  const alternatives = allMatches.filter(({ name }) => !tableEntries.some((option) => option.name === name));
  const soup = alternatives.find(({ kind }) => kind === "汤羹");
  const dish = alternatives.find(({ kind }) => kind !== "汤羹");
  const rows = tableEntries.map((option, index) => {
    const row = document.createElement("li");
    const label = element("button", option.name, "quiet table-dish-title");
    label.type = "button";
    label.addEventListener("click", () => {
      showRecipes(option);
      detail.scrollIntoView({ block: "nearest" });
    });
    const portion = document.createElement("input");
    portion.type = "number";
    portion.min = "0.5";
    portion.max = "100";
    portion.step = "0.5";
    portion.inputMode = "decimal";
    portion.value = tablePortions.get(option.name) || 1;
    portion.disabled = tableDone;
    portion.setAttribute("aria-label", option.name + "的份量（份）");
    portion.addEventListener("change", () => {
      const value = Number(portion.value);
      if (tableDone || !validPortion(value)) {
        portion.value = tablePortions.get(option.name) || 1;
        return;
      }
      tablePortions.set(option.name, value);
      tableEdited = true;
      reviewKey = "";
      renderShoppingList();
      if (selectedName === option.name) showRecipes(option);
      saveCookingState();
    });
    const portionLabel = element("label", "", "table-portion");
    portionLabel.append(portion, element("span", "份"));
    const replacements = [
      ["换一道菜", dish],
      [option.kind === "汤羹" ? "换一道汤" : "换成汤", soup]
    ].map(([label, replacement]) => {
      const button = element("button", label, "quiet");
      button.type = "button";
      button.disabled = tableDone || !replacement;
      button.addEventListener("click", () => {
        if (tableDone || !replacement) return;
        tablePortions.set(replacement.name, tablePortions.get(option.name) || 1);
        tablePortions.delete(option.name);
        tableEntries[index] = replacement;
        tableEdited = true;
        reviewKey = "";
        paintTable();
        if (selectedName === option.name) showRecipes(replacement);
        saveCookingState();
      });
      return button;
    });
    const remove = element("button", "移除", "quiet");
    remove.type = "button";
    remove.disabled = tableDone;
    remove.setAttribute("aria-label", "移除" + option.name);
    remove.addEventListener("click", () => {
      if (tableDone) return;
      tableEntries.splice(index, 1);
      tablePortions.delete(option.name);
      tableEdited = true;
      reviewKey = "";
      paintTable();
      if (selectedName === option.name) showRecipes(option);
      saveCookingState();
    });
    const actions = element("div", "", "table-dish-actions");
    actions.append(...replacements, remove, portionLabel);
    row.append(dishPhoto(option.recipes[0], "photo-thumb", true), label, actions);
    return row;
  });
  tableDishes.replaceChildren(...rows);
  updateAddButton();
}

redoTable.addEventListener("click", () => {
  const numberOfDishes = allMatches.filter(({ kind }) => kind !== "汤羹").length;
  if (!numberOfDishes) return;
  tableOffset = (tableOffset + 1) % numberOfDishes;
  tableDone = false;
  reviewKey = "";
  tablePortions.clear();
  tableEntries = planTable().slice(0, Math.ceil(people * 1.5));
  tablePeople = people;
  tableEdited = false;
  noteTableChange([]);
  refresh(true, true, true);
});

addToTable.addEventListener("click", () => {
  const option = allMatches.find(({ name }) => name === selectedName);
  if (!option || tableDone || tableEntries.some(({ name }) => name === selectedName)) return;
  tableEntries.push(option);
  tableEdited = true;
  reviewKey = "";
  paintTable();
  saveCookingState();
});

function renderPage(restoreSelection = false) {
  const start = page * pageSize;
  const batchCount = Math.ceil(options.length / pageSize);
  shownOptions = options.slice(start, start + pageSize);
  const batch = batchCount > 1 ? " · 第 " + (page + 1) + "/" + batchCount + " 批" : "";
  count.textContent = people ? people + " 人份 · " + options.length + " 个候选" + batch : "请检查用餐人数";
  empty.hidden = Boolean(options.length);
  if (!people) {
    empty.textContent = "用餐人数请输入正整数，留空按 1 人计算。";
  } else if (matchGroup === "ready") {
    empty.textContent = "这些食材暂时凑不齐一道现有菜谱。可以看看「补买食材」，或改成做一道菜。";
  } else if (matchGroup === "shopping") {
    empty.textContent = "没有需要补买的搭配。可以试试其他食材，或调整是做一道菜还是配一顿饭。";
  } else {
    empty.textContent = restrictions.length
      ? "按当前食材和忌口暂时没有候选。可以换组食材，或切换单道菜与配餐。"
      : "这些食材暂时没有匹配的做法，可以换组食材，或调整是做一道菜还是配一顿饭。";
  }
  choose.disabled = !options.length;
  next.disabled = options.length <= pageSize;

  const cards = shownOptions.map((option) => {
    const card = element("button", "", "meal-card");
    card.type = "button";
    card.dataset.recipe = option.name;
    card.setAttribute("aria-controls", detail.id);
    const tag = element("span", option.taste, "type");
    tag.dataset.taste = option.taste;
    let summary = option.pantry.join("、");
    if (available.length) {
      if (option.needed.length) summary = "建议补买：" + option.needed.join("、");
      else summary = (option.pending.length ? "种类齐全 · 待核对用量" : "库存够用") + " · " + summary;
    }
    const body = element("span", "", "meal-card-body");
    body.append(tag, element("strong", option.name), element("span", summary, "meta"));
    card.append(dishPhoto(option.recipes[0], "photo-card", true), body);
    card.addEventListener("click", () => {
      showRecipes(option);
      if (window.matchMedia("(max-width: 655px)").matches) detail.scrollIntoView({ block: "nearest" });
    });
    return card;
  });
  list.replaceChildren(...cards);

  const selected = shownOptions.find((option) => option.name === selectedName) ||
    (restoreSelection && mode === "table" && tableEntries.find(({ name }) => name === selectedName)) ||
    shownOptions[0];
  if (!selected) {
    selectedName = "";
    detail.hidden = true;
    updateAddButton();
    saveCookingState();
    return;
  }
  showRecipes(selected);
}

function showMatchGroup(restoreSelection = false) {
  const ready = allMatches.filter(({ needed }) => !needed.length);
  const shopping = allMatches.filter(({ needed }) => needed.length);
  matchNav.hidden = !available.length || !people;
  allButton.textContent = "全部搭配 " + allMatches.length;
  readyButton.textContent = "现有食材能做 " + ready.length;
  shoppingButton.textContent = "补买食材 " + shopping.length;
  allButton.setAttribute("aria-pressed", String(matchGroup === "all"));
  readyButton.setAttribute("aria-pressed", String(matchGroup === "ready"));
  shoppingButton.setAttribute("aria-pressed", String(matchGroup === "shopping"));
  const groups = { all: allMatches, ready, shopping };
  options = available.length ? groups[matchGroup] : allMatches;
  if (restoreSelection) {
    const index = options.findIndex(({ name }) => name === selectedName);
    if (index >= 0) page = Math.floor(index / pageSize);
  }
  page = Math.min(page, Math.max(0, Math.ceil(options.length / pageSize) - 1));
  renderPage(restoreSelection);
}

function refresh(keepSelection = false, keepInventoryFields = false, restoreSelection = false) {
  reviewKey = "";
  const filters = new FormData(form);
  available = filters.getAll("pantry");
  usableInventory = available.filter((name) => !isRestricted(name));
  pantryCount.textContent = available.length ? "已选 " + available.length + " 种" : pantryTotal + " 种可选";
  if (!keepInventoryFields) {
    renderSelectedIngredients();
    renderInventory();
  }

  const preferredPeople = peopleInput.value === "" ? 1 : Number(peopleInput.value);
  const valid = peopleInput.validity.valid && Number.isSafeInteger(preferredPeople) && preferredPeople > 0;
  people = valid ? preferredPeople : null;
  const chosenMode = filters.get("type");
  mode = chosenMode === "auto" ? (people > 1 ? "table" : "dish") : chosenMode;
  allMatches = valid ? cookOptions() : [];
  reconcileTable();
  paintTable();
  if (!keepSelection) {
    page = 0;
    selectedName = "";
    matchGroup = "all";
  }
  showMatchGroup(restoreSelection);
}

form.addEventListener("change", (event) => {
  if (event.target === pantrySearch || event.target === peopleInput || event.target.dataset.inventory !== undefined) return;
  pantryFeedback.hidden = true;
  for (const { input } of pantryEntries) {
    if (!input.checked) inventory.delete(input.value);
  }
  refresh();
});
pantrySearch.addEventListener("input", filterPantry);
pantrySearch.addEventListener("keydown", (event) => {
  if (event.isComposing || event.key !== "Enter") return;
  event.preventDefault();
  addTypedIngredients();
});
document.querySelector("#add-ingredients").addEventListener("click", addTypedIngredients);
peopleInput.addEventListener("input", () => refresh(true));

for (const [button, group] of [[allButton, "all"], [readyButton, "ready"], [shoppingButton, "shopping"]]) {
  button.addEventListener("click", () => {
    matchGroup = group;
    page = 0;
    showMatchGroup();
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!shownOptions.length) return;
  const others = shownOptions.filter((option) => option.name !== selectedName);
  const pool = others.length ? others : shownOptions;
  showRecipes(pool[Math.floor(Math.random() * pool.length)]);
  title.focus({ preventScroll: true });
  detail.scrollIntoView({ block: "nearest" });
});

next.addEventListener("click", () => {
  page = (page + 1) % Math.ceil(options.length / pageSize);
  renderPage();
});

document.querySelector("#reset-filters").addEventListener("click", () => {
  form.reset();
  inventory.clear();
  pantryFeedback.hidden = true;
  filterPantry();
  refresh();
});

const seasonNav = document.querySelector("#season-nav");
const seasonVegetables = document.querySelector("#season-vegetables");
const seasonFruit = document.querySelector("#season-fruit");
const seasonPairing = document.querySelector("#season-pairing");
const pairingTitle = document.querySelector("#pairing-title");
const seasonLocation = document.querySelector("#season-location");
const seasonLinks = document.querySelector("#season-links");
const regionSelect = document.querySelector("#region");
const locateButton = document.querySelector("#locate");
const locationStatus = document.querySelector("#location-status");
const seasonButtons = [];
let locationAttempt = 0;
let seasonIndex = seasons.findIndex(({ months }) => months.includes(new Date().getMonth() + 1));
const provinceArea = new Map(seasonalAreas.flatMap((area) => area.provinces.map((name) => [name, area])));
const cityProvince = { 重庆: "重庆", 北京: "北京", 上海: "上海", 广州: "广东", 无锡: "江苏" };

const placeholderRegion = element("option", "选择城市或省份");
placeholderRegion.value = "";
regionSelect.append(placeholderRegion);
const cityOptions = document.createElement("optgroup");
cityOptions.label = "有城市资料";
for (const city of Object.keys(cityProvince)) {
  const option = element("option", city);
  option.value = city;
  cityOptions.append(option);
}
regionSelect.append(cityOptions);
for (const area of seasonalAreas) {
  const group = document.createElement("optgroup");
  group.label = area.name + "地区";
  for (const province of area.provinces.filter((name) => !Object.hasOwn(cityProvince, name))) {
    const option = element("option", province);
    option.value = province;
    group.append(option);
  }
  regionSelect.append(group);
}

const savedRegion = loadPreference("cooking-region");
regionSelect.value = Object.hasOwn(cityProvince, savedRegion) || provinceArea.has(savedRegion) ? savedRegion : "";
avoidInput.value = loadPreference("cooking-avoid");
restrictions = readRestrictions();

function showSeason() {
  const season = seasons[seasonIndex];
  const selected = regionSelect.value;
  const area = provinceArea.get(selected);
  const ownProfile = Object.hasOwn(seasonRegions, selected);
  const profile = ownProfile ? seasonRegions[selected] : seasonRegions[area?.sample];
  document.querySelector("#season-content").hidden = !profile;
  seasonNav.hidden = !profile;
  document.querySelector("#season-references").hidden = !profile;
  if (!profile) {
    seasonLocation.textContent = "选择城市或省份后，查看对应的时令参考。";
    return;
  }

  const [vegetables, fruit] = profile.produce[seasonIndex].map((items) => items.filter((name) => !isRestricted(name)));
  seasonLocation.textContent = ownProfile
    ? selected + " · 常见上市参考"
    : selected + " · " + area.name + "参考（样本：" + area.sample + "）";
  const listItems = (items) => (items.length ? items : ["本季列表已按忌口筛空"]).map((name) => element("li", name));
  seasonVegetables.replaceChildren(...listItems(vegetables));
  seasonFruit.replaceChildren(...listItems(fruit));
  pairingTitle.textContent = season.name + "搭配建议";
  seasonPairing.textContent = season.pairing(vegetables[0] || "其他适合你的蔬菜", fruit[0] || "适合你的水果");
  for (const [index, button] of seasonButtons.entries()) {
    button.setAttribute("aria-pressed", String(index === seasonIndex));
  }

  const sources = [
    ...profile.sources,
    ["《中国居民膳食指南（2022）》核心推荐", "https://wjw.fujian.gov.cn/ztzl/jkjy/jkzgxd/202206/t20220615_5930367.htm"]
  ].map(([label, href]) => {
    const item = document.createElement("li");
    const link = element("a", label);
    link.href = href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    item.append(link);
    return item;
  });
  seasonLinks.replaceChildren(...sources);
}

function inRing(longitude, latitude, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [x, y] = ring[i];
    const [prevX, prevY] = ring[j];
    if ((y > latitude) !== (prevY > latitude) &&
      longitude < x + (latitude - y) * (prevX - x) / (prevY - y)) inside = !inside;
  }
  return inside;
}

function inProvince(longitude, latitude, polygons) {
  return polygons.some(([outer, ...holes]) => (
    inRing(longitude, latitude, outer) && !holes.some((hole) => inRing(longitude, latitude, hole))
  ));
}

function matchingRegion({ latitude, longitude, accuracy } = {}) {
  if (![latitude, longitude, accuracy].every(Number.isFinite) || accuracy < 0 || accuracy > 120000) return "";
  const match = Object.entries(provinceBoundaries).find(([, polygons]) => inProvince(longitude, latitude, polygons));
  if (!match) return "";
  const [province, polygons] = match;
  const latRadius = accuracy / 111200;
  const lonRadius = latRadius / Math.cos(latitude * Math.PI / 180);
  const samples = [[longitude - lonRadius, latitude], [longitude + lonRadius, latitude],
    [longitude, latitude - latRadius], [longitude, latitude + latRadius]];
  if (!samples.every(([lon, lat]) => inProvince(lon, lat, polygons))) return "";

  for (const [city, parent] of Object.entries(cityProvince)) {
    if (province !== parent) continue;
    const profile = seasonRegions[city];
    const [lat, lon] = profile.center;
    const latitudeKm = (lat - latitude) * 111.2;
    const longitudeKm = (lon - longitude) * 111.2 * Math.cos(latitude * Math.PI / 180);
    const distanceKm = Math.hypot(latitudeKm, longitudeKm);
    if (distanceKm + accuracy / 1000 <= profile.radiusKm) return city;
  }
  return province;
}

function saveRegion(message) {
  savePreference("cooking-region", regionSelect.value);
  locationStatus.textContent = message;
  showSeason();
}

regionSelect.addEventListener("change", () => {
  locationAttempt += 1;
  locateButton.disabled = false;
  saveRegion(regionSelect.value ? "已按所选地区显示时令资料。" : "可手选城市或省份，也可授权浏览器定位。");
});

locateButton.addEventListener("click", () => {
  if (!navigator.geolocation) {
    locationStatus.textContent = "当前页面无法请求定位，可手选城市或省份。";
    return;
  }
  locateButton.disabled = true;
  locationStatus.textContent = "正在匹配所在地的时令资料…";
  const attempt = ++locationAttempt;
  navigator.geolocation.getCurrentPosition(({ coords }) => {
    if (attempt !== locationAttempt) return;
    locateButton.disabled = false;
    const city = matchingRegion(coords);
    if (city) {
      regionSelect.value = city;
      saveRegion("按坐标匹配到" + city + "，可手动修改。");
    } else {
      regionSelect.value = "";
      saveRegion("定位范围暂无法可靠匹配到省份，可手动选择。");
    }
  }, (error) => {
    if (attempt !== locationAttempt) return;
    locateButton.disabled = false;
    const messages = {
      1: "浏览器未授予定位权限，可手动选择城市或省份。",
      2: "暂时无法取得位置，可手动选择城市或省份。",
      3: "定位超时，可手动选择城市或省份。"
    };
    locationStatus.textContent = messages[error.code] || "定位未完成，可手动选择城市或省份。";
  }, { maximumAge: 120000, timeout: 9000, enableHighAccuracy: false });
});

avoidInput.addEventListener("input", () => {
  savePreference("cooking-avoid", avoidInput.value);
  restrictions = readRestrictions();
  refresh();
  showSeason();
});

for (const [index, season] of seasons.entries()) {
  const period = season.months[0] === 12 ? "12 月至次年 2 月" : season.months[0] + "–" + season.months[2] + " 月";
  const button = element("button", season.name, "season-button");
  button.append(element("small", period));
  button.type = "button";
  button.setAttribute("aria-controls", "season-content");
  button.addEventListener("click", () => {
    seasonIndex = index;
    showSeason();
  });
  seasonButtons.push(button);
  seasonNav.append(button);
}
locationStatus.textContent = regionSelect.value ? "已恢复上次选择的地区。" : "可手选城市或省份，也可授权浏览器定位。";
showSeason();
restoreCookingState(loadPreference(cookingStorageKey));
refresh(true, false, true);

window.addEventListener("storage", ({ key }) => {
  if (key !== cookingStorageKey && key !== null) return;
  const latest = loadPreference(cookingStorageKey);
  if (latest === storedCookingState) return;
  restoreCookingState(latest);
  refresh(true, false, true);
});
