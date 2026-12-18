"use strict";

// Each ID maps to one cell of an ImageGen contact sheet, in reading order.
const photoSheets = [
  {
    url: "assets/recipe-classics.webp", columns: 4, rows: 3,
    ids: [
      "scallion-noodles", "tomato-eggs", "greens-tofu-soup", "mapo-tofu",
      "teriyaki-chicken", "chili-potatoes", "egg-vermicelli", "tofu-rice",
      "chili-noodles", null, "potato-chicken", "pepper-chicken"
    ]
  },
  {
    url: "assets/recipe-beef.webp", columns: 4, rows: 3,
    ids: [
      "mushroom-beef", "celery-beef", "onion-beef", "pepper-seared-beef",
      "green-pepper-beef", "broccoli-beef", "tomato-beef-soup", "beef-scrambled-eggs",
      "beef-vermicelli", "tomato-beef-pasta", "cabbage-beef-pot", "potato-beef-rice"
    ]
  },
  {
    url: "assets/recipe-pantry.webp", columns: 5, rows: 4,
    ids: [
      null, "pork-carrot-rice", "steamed-fish", "cabbage-tofu-vermicelli", "spinach-egg-soup",
      "eggplant-pork", "zucchini-eggs", "mushroom-pasta", "pumpkin-oatmeal", "egg-cucumber-toast",
      "winter-melon-shrimp", "bean-sprout-noodles", "edamame-corn-rice", "chicken-congee", "seaweed-egg-soup",
      "carrot-pancake", "scallion-tofu"
    ]
  },
  {
    url: "assets/recipe-revisions.webp", columns: 2, rows: 1,
    ids: ["shrimp-broccoli", "tomato-tofu-soup"]
  },
  {
    url: "assets/recipe-coverage.webp", columns: 5, rows: 4,
    ids: [
      "cucumber-tofu-skin", "zucchini-tofu-skin-noodles", "eggplant-toast", "enoki-eggplant", "spinach-edamame-rice",
      "celery-edamame", "celery-enoki-eggs", "pumpkin-oat-pancakes", "spinach-oats", "melon-seaweed-fish",
      "winter-melon-edamame", "seaweed-steamed-fish", "cucumber-rice-roll", "pumpkin-zucchini-pancake", "egg-fried-toast",
      "pepper-shrimp-pasta", "broccoli-chicken-milk-rice", "cabbage-pork-vermicelli", "corn-pork-congee", "bean-sprout-egg-pancake"
    ]
  },
  {
    url: "assets/recipe-potato-shrimp.webp", columns: 2, rows: 2,
    ids: ["potato-shrimp-stir-fry", "potato-shrimp-soup", "potato-shrimp-patties"]
  },
  {
    url: "assets/recipe-beef-cuts.webp", columns: 3, rows: 2,
    ids: ["tomato-brisket", "potato-brisket", "carrot-brisket",
      "enoki-fatty-beef", "onion-fatty-beef-rice", "minced-beef-tofu"]
  }
];

const photoById = new Map();
for (const { url, columns, rows, ids } of photoSheets) {
  ids.forEach((id, index) => {
    if (id) photoById.set(id, { url, columns, rows, column: index % columns, row: Math.floor(index / columns) });
  });
}
