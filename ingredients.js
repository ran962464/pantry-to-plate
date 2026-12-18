"use strict";

const ingredientAliases = {
  番茄: ["西红柿", "圣女果", "小番茄"],
  土豆: ["马铃薯", "洋芋"],
  青菜: ["小青菜", "小白菜", "油菜", "上海青", "鸡毛菜"],
  西兰花: ["西蓝花", "青花菜"],
  白菜: ["大白菜", "娃娃菜"],
  青椒: ["辣青椒", "甜青椒", "尖椒", "彩椒"],
  鸡肉: ["鸡胸", "鸡胸肉", "鸡腿", "鸡腿肉", "鸡丁", "去骨鸡腿肉"],
  猪肉: ["猪肉末", "猪绞肉", "瘦猪肉", "猪肉片"],
  牛肉: ["牛肉片", "瘦牛肉", "牛里脊"],
  牛腩: ["牛腩块"],
  肥牛片: ["肥牛", "肥牛卷"],
  牛排: ["西冷牛排", "眼肉牛排"],
  牛肉末: ["牛绞肉", "牛肉馅", "牛肉糜"],
  鱼柳: ["鱼片", "鱼排", "鱼肉", "鳕鱼", "鲈鱼", "鱼"],
  虾: ["生虾", "虾子", "大虾", "鲜虾", "新鲜虾"],
  活虾: ["活鲜虾", "鲜活虾"],
  带壳虾: ["整虾", "整只虾", "带壳鲜虾"],
  基围虾: ["活基围虾", "鲜基围虾"],
  白虾: ["南美白虾", "白对虾", "南美白对虾"],
  虎虾: ["黑虎虾", "斑节虾"],
  虾仁: ["生虾仁", "剥壳虾仁", "去壳虾", "基围虾仁", "白虾仁"],
  冷冻虾仁: ["冻虾仁", "速冻虾仁", "生冻虾仁"],
  熟虾仁: ["熟虾", "熟冻虾仁", "熟冻虾"],
  粉丝: ["干粉丝", "粉条"],
  小葱: ["香葱", "葱花", "大葱", "葱"],
  蒜: ["大蒜", "蒜头", "蒜瓣", "蒜末", "蒜蓉"],
  姜: ["生姜", "姜末", "姜片"],
  豆腐: ["嫩豆腐", "北豆腐", "老豆腐", "南豆腐", "内酯豆腐"],
  豆皮: ["豆腐皮", "千张"],
  米饭: ["热米饭", "熟米饭", "剩米饭"],
  面条: ["宽面", "细面条", "挂面"],
  香菇: ["鲜香菇"],
  毛豆: ["去壳毛豆"],
  燕麦: ["燕麦片", "即煮燕麦片"],
  吐司: ["全麦吐司", "面包片"],
  意面: ["意大利面"],
  紫菜: ["即食大片紫菜", "海苔"],
  水: ["清水"]
};

const aliasToIngredient = new Map(Object.entries(ingredientAliases).flatMap(([key, aliases]) => aliases.map((alias) => [alias, key])));

function ingredientKey(name) {
  const clean = name.replace(/[（(][^）)]*[）)]/g, "").trim();
  return aliasToIngredient.get(clean) || clean;
}

const shrimpForms = new Map([
  ["虾", "unspecified"], ["活虾", "shell"], ["带壳虾", "shell"],
  ["基围虾", "unspecified"], ["白虾", "unspecified"], ["虎虾", "unspecified"],
  ["虾仁", "peeled"], ["冷冻虾仁", "peeled"], ["熟虾仁", "peeled"]
]);

const beefForms = new Set(["牛肉", "牛腩", "肥牛片", "牛排", "牛肉末"]);
const beefSubstitutes = new Map([
  ["牛肉", ["牛排", "肥牛片"]],
  ["牛排", ["牛肉"]],
  ["牛肉末", ["牛肉"]]
]);

function matchesPantryIngredient(required, stocked) {
  if (required === "虾仁") return shrimpForms.has(stocked);
  return required === stocked || Boolean(beefSubstitutes.get(required)?.includes(stocked));
}

const avoidanceGroups = new Map([
  ["海鲜", ["鱼柳", "虾", "蟹", "鱿鱼", "蛤", "牡蛎", "蚝油", "鱼露"]],
  ["虾蟹", ["虾", "蟹"]],
  ["乳制品", ["牛奶", "酸奶", "黄油", "奶酪", "奶油", "奶粉", "乳清"]],
  ["牛奶", ["牛奶", "酸奶", "黄油", "奶酪", "奶油", "奶粉", "乳清"]],
  ["大豆", ["豆腐", "毛豆", "豆皮", "豆浆", "酱油", "生抽", "老抽", "豆瓣酱"]],
  ["豆制品", ["豆腐", "毛豆", "豆皮", "豆浆", "酱油", "生抽", "老抽", "豆瓣酱"]],
  ["葱蒜", ["小葱", "洋葱", "蒜"]],
  ["辣椒", ["辣椒", "辣青椒", "尖椒", "豆瓣酱", "辣酱"]],
  ["小麦", ["面粉", "吐司", "面条", "意面", "酱油", "生抽", "老抽"]]
]);

function restrictionKey(name) {
  const equivalent = { 奶制品: "乳制品", 辣: "辣椒", 麸质: "小麦" };
  if (Object.hasOwn(equivalent, name)) return equivalent[name];
  const key = ingredientKey(name);
  if (shrimpForms.has(key)) return "虾";
  return key === "牛" ? "牛肉" : key;
}

function recipeIngredientNames(name) {
  return name.split("、").map((label) => label.trim());
}

function matchRestriction(name, restriction) {
  const keys = avoidanceGroups.get(restriction) || [restriction];
  return recipeIngredientNames(name).some((label) => keys.some((key) => (
    ingredientKey(label) === key || label.includes(key) ||
    (key === "牛肉" && beefForms.has(ingredientKey(label)))
  )));
}

const amountUnits = ["克", "千克", "斤", "毫升", "升", "个", "只", "碗", "片", "根", "瓣", "汤匙", "茶匙"];
const amountUnitAliases = {
  g: "克", kg: "千克", 公斤: "千克", ml: "毫升", l: "升", 大勺: "汤匙", 小勺: "茶匙"
};

function measuredQuantity(text) {
  const match = text.match(/^(?:各\s*)?(½|\d+(?:\.\d+)?)\s*(千克|毫升|汤匙|茶匙|克|斤|升|个|只|碗|片|根|瓣)/);
  if (!match) return null;
  return { value: match[1] === "½" ? 0.5 : Number(match[1]), unit: match[2] };
}

function normalizeQuantity(value, unit) {
  if (unit === "千克") return { value: value * 1000, unit: "克" };
  if (unit === "斤") return { value: value * 500, unit: "克" };
  if (unit === "升") return { value: value * 1000, unit: "毫升" };
  return { value, unit };
}

function formatQuantity(value, unit) {
  return Number(value.toFixed(2)) + " " + unit;
}

function scaleAmount(amount, servings) {
  if (servings === 1) return amount;
  const measure = measuredQuantity(amount);
  if (!measure) return amount;
  return amount.replace(/\d+(?:\.\d+)?|½/, String(Number((measure.value * servings).toFixed(2))));
}

function collectQuantities(recipes, servings) {
  const totals = new Map();
  for (const recipe of recipes) {
    const portions = typeof servings === "function" ? servings(recipe) : servings;
    for (const [label, amount] of recipe.ingredients) {
      if (label.includes("可选")) continue;
      const quantity = measuredQuantity(amount);
      const measure = quantity && normalizeQuantity(quantity.value * portions, quantity.unit);
      for (const name of recipeIngredientNames(label)) {
        const key = ingredientKey(name);
        const unit = measure?.unit || "";
        const id = key + "|" + unit;
        const total = totals.get(id) || { key, unit, value: 0, parts: new Map() };
        const value = measure?.value || 0;
        total.value += value;
        total.parts.set(name, (total.parts.get(name) || 0) + value);
        totals.set(id, total);
      }
    }
  }
  return [...totals.values()];
}

function allocateStock(totals, available, inventory) {
  const remaining = new Map([...inventory].map(([name, { value, unit }]) => [name, normalizeQuantity(value, unit)]));
  const rows = totals.map((total) => ({
    ...total,
    short: total.value,
    sources: available.filter((name) => matchesPantryIngredient(total.key, name)),
    allocations: []
  }));
  // Reserve exact matches before spending any inventory on substitutions.
  for (const exact of [true, false]) {
    for (const row of rows) {
      for (const name of row.sources) {
        if ((name === row.key) !== exact || !row.unit || row.short <= 0) continue;
        if (row.key === "虾仁" && shrimpForms.get(name) !== "peeled") continue;
        const stock = remaining.get(name);
        if (stock?.unit !== row.unit || stock.value <= 0) continue;
        const value = Math.min(stock.value, row.short);
        row.allocations.push({ name, value, unit: row.unit });
        stock.value -= value;
        row.short = Math.max(0, Number((row.short - value).toFixed(6)));
      }
    }
  }
  for (const row of rows) {
    const unchecked = row.sources.find((name) => {
      const stock = remaining.get(name);
      return stock?.value !== 0 && (
        !row.unit || stock?.unit !== row.unit ||
        (row.key === "虾仁" && shrimpForms.get(name) !== "peeled")
      );
    });
    if (row.unit && row.short === 0) {
      row.status = "ready";
    } else if (unchecked) {
      row.status = "check";
      if (row.key === "虾仁") row.reason = "shrimp-net";
      const stock = remaining.get(unchecked);
      if (row.unit && stock?.unit !== row.unit) row.stock = stock;
    } else {
      row.status = "missing";
    }
  }
  return rows;
}
