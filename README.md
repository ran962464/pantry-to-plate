# 手头有菜 · Pantry to Plate

**[在线体验「手头有菜」](https://ran962464.github.io/pantry-to-plate/)**

看看家里有什么，搭一顿想吃的饭。输入或勾选手头食材，从 70 道家常菜里挑一道菜或配一顿饭，查看预计用时、用量和步骤。

## 打开试用

下载这个文件夹，保留其中的目录结构，双击 `index.html`。菜谱、食材匹配和四季时令都可以离线使用。

- **添加食材**支持一次输入多种食材，也可以勾选 51 个食材选项。可以输入「牛肉 100 克、鸡蛋 2 个」，或者选中食材后在「记录已有用量」里录入数量和单位。每个选项至少可以匹配 3 道菜谱。
- **牛肉部位**可以选牛腩、肥牛片、牛排或牛肉末。牛腩适合炖煮，肥牛片可以煮汤或做盖饭，牛排也能切片快炒。输入通用的「牛肉」时，菜谱会说明煎牛肉时适合选什么部位，或提醒先剁成牛肉末。
- **虾类**可以选通用的「虾」，也可选活虾、带壳虾、基围虾、白虾、虎虾、虾仁、冷冻虾仁或熟虾仁。输入「土豆、虾」就能按现有主食材匹配土豆片炒虾、土豆鲜虾汤和土豆虾饼。带壳重量和只数会提示核对去壳净重，已记录的虾仁净重按兼容单位合计。
- **全部搭配**默认显示可直接做和补买后可做的候选，能直接做的菜排在前面。每批最多 3 道，换完一轮后回到第一批。也可以单独看「现有食材能做」或「补买食材」。
- **人数与分量**留空按 1 人，默认推荐单道菜。多人默认配桌，建议道数按人数 × 1.5 向上取整，2 人 3 道，4 人 6 道。每道菜从 1 份起步，可按半份增减。菜谱用量和整桌清单跟随份量更新，换菜或换汤会沿用该位置的份量。
- **购物清单**先汇总菜谱用量，再和记录的库存对照。例如嫩豆腐 180 克和北豆腐 150 克合计 330 克，库存 100 克时建议补买 230 克。缺少数量或单位无法比较时，清单会提示核对。单道菜和简餐按人数换算食材。
- **保存与扣减**会在当前浏览器保存勾选的食材、数量和菜单。点「做完了」或「这桌做完了」可查看扣减预览，确认后才更新库存。待核对的用量留给你手动调整。做过的菜可以点「再做一次」，上一桌做完后可以点「新开一桌」。本地文件的保存取决于浏览器对本地存储的支持。
- **忌口**使用同义词匹配主料和调味料，并显示识别的筛选词。比如「大蒜」「蒜头」都会归为「蒜」。该设置也适用于时令蔬果。食物过敏需要核对实际配料并留意交叉接触。 [食品过敏与标签参考](https://www.fda.gov/food/nutrition-food-labeling-and-critical-foods/food-allergies)
- **四季时令**支持省级手选和定位，内置重庆、北京、上海、广州、无锡及辽宁、湖北、陕西的时令参考。其他地区显示所属大区的样本并清楚标注来源。定位暂无法可靠确定时可手动选择。省级匹配在本机完成，浏览器保留所选地区。 [省级边界数据](https://www.geoboundaries.org/api/current/gbOpen/CHN/ADM1/) · [定位权限说明](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation/getCurrentPosition)
- **成品示意**使用预生成菜品图。每张候选卡展示主菜图，配餐的各道菜在详情中分别配图。

例如输入「牛肉」，可以浏览芹菜炒牛肉、番茄牛肉汤等搭配。进一步输入「牛肉洋葱」，洋葱炒牛肉会优先出现在可直接做的结果中。

## 编辑项目

- `index.html` 是页面结构。
- `styles.css` 是桌面和手机样式。
- `dishes.js` 和 `more-dishes.js` 共存放 70 道菜谱，原始用量按 1 人份计算。
- `ingredients.js` 定义食材别名和常见单位，负责计算库存差量。
- `meals.js` 存放 22 套简餐搭配、四季时令资料及大区参考配置。
- `province-data.js` 是经名称本地化和坐标舍入的 geoBoundaries gbOpen CHN ADM1 简化数据，原始几何标为公有领域。 [数据与许可元数据](https://www.geoboundaries.org/api/current/gbOpen/CHN/ADM1/)
- `photos.js` 将菜谱关联到 `assets/recipe-*.webp` 里的成品示意图。
- `app.js` 负责食材匹配、配桌编辑、换算份量及本地时令。
- `assets/scallion-noodles.webp` 是以葱油拌面为主题的封面图。

项目使用原生 HTML、CSS 和 JavaScript。源码解压后即可试用，无需安装依赖。

## 参考

- [重庆冬春交替蔬菜上市情况](https://nyncw.cq.gov.cn/xxgk_161/sczx/202403/t20240321_13055438.html)
- [重庆夏菜上市参考](https://epaper.cqcb.com/attachment/202604/07/b5b13a59-f1be-4a6c-850f-2a19be4b241d.pdf#page=1)
- [重庆秋季蔬菜产销情况](https://nyncw.cq.gov.cn/wsdw/nyjstg/jcxx/scjce/202511/t20251107_15148560.html)
- [重庆冬季蔬菜采收情况](https://nyncw.cq.gov.cn/zwxx_161/jdtp/202512/t20251222_15260318_wap.html)
- [重庆水果采摘时段](https://cq.people.com.cn/n2/2024/1031/c365406-41027206.html)
- [北京地产蔬菜](https://nyncj.beijing.gov.cn/nyj/sjfb/clz90/744091278/index.html)
- [上海地产水果时段](https://nyncw.sh.gov.cn/mtbd/20180705/0009-39010.html)
- [广州季节品种参考](https://nyncj.gz.gov.cn/zw/zwyw/mtbd/content/post_8971067.html)
- [无锡四季时令蔬果表](https://dbba.sacinfo.org.cn/attachment/downloadStdFile?pk=f7e874bcdfb8d2f0d293afdbc4fba1d45fa26f94b4620ef875de5139f84e7c42#page=17)
- [辽宁特色农产品供应时段](https://nync.ln.gov.cn/nync/index/rdzt/lnyppwlx/ppml/2026072410371488613/index.shtml)
- [武汉四季果园与秋冬菜供应](https://nyncj.wuhan.gov.cn/xwzx_25/whsn/202609/t20260922_2852520.html)
- [陕西四季水果与菜例](https://sn.people.com.cn/n2/2022/0526/c186331-35286630.html)
- [浏览器定位权限及支持说明](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation/getCurrentPosition)
- [《中国居民膳食指南（2022）》核心推荐](https://wjw.fujian.gov.cn/ztzl/jkjy/jkzgxd/202206/t20220615_5930367.htm)
- [FoodSafety.gov 食物安全中心温度表](https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures)
- [FDA 冷冻与新鲜海鲜的安全处理](https://www.fda.gov/food/buy-store-serve-safe-food/selecting-and-serving-fresh-and-frozen-seafood-safely)

## 封面配图

`assets/scallion-noodles.webp` 使用内置 ImageGen 生成，再转成 WebP。原始提示词如下。

> Create a photorealistic editorial food photograph for the right half of a Chinese everyday meal decision app called 今天吃啥. Landscape 3:2 crop. Rustic charcoal green tabletop and muted pine green background, one ivory ceramic bowl of Chinese scallion oil noodles with glossy thin noodles, chopped green scallions and a few seared golden scallion pieces, small side dishes on right with pickled cucumber and red chili oil, a pair of red-brown chopsticks diagonally angled near the main bowl. Shot from high 45-degree to overhead angle. Main bowl centered slightly to the right, fills most of the frame, with room on the edges. Warm afternoon light from upper left, richly textured real ingredients and tactile ceramic, intimate neighborhood bistro photography, shallow natural shadows. No people, no lettering, no graphics or borders, no logo.

## 菜品示意图

以下 WebP 图集由内置 ImageGen 生成，网页按菜谱展示对应格子。

<details>
<summary><code>assets/recipe-beef-cuts.webp</code> 成品图布局</summary>

图集为三列两行。从左到右，第一行是番茄炖牛腩、土豆炖牛腩、胡萝卜洋葱炖牛腩，第二行是金针菇肥牛汤、洋葱肥牛盖饭、牛肉末烧豆腐。使用暖色自然光和深色木桌。

</details>

<details>
<summary><code>assets/recipe-potato-shrimp.webp</code> 生成提示词</summary>

```text
Generate a square 2 by 2 contact sheet for a Chinese home cooking app, four equal square tiles aligned exactly to the axes, shared outside edges, no spacing, no gutters, no border or text. Top left: a realistic ceramic dinner plate of thin golden potato slices stir-fried with plump fully cooked peeled pink prawns, no green pepper and no other vegetables. Top right: a ceramic bowl of clear pale soup containing small diced soft potatoes and fully cooked pink peeled prawns, no other vegetables. Bottom left: three round shallow-pan-fried Chinese potato and prawn patties on a ceramic plate, one torn open so a few pink prawn pieces can be seen inside the mashed potato. Bottom right: only empty pale stone tabletop. Each dish is centered on matte pale sage or beige tabletop, styled like a practical homemade dish with understated tableware and appealing soft daylight. 45-degree camera angle, generous space within each tile, natural realistic food texture. Exactly preserve the order, no letters, no people, no logos.
```

</details>

<details>
<summary><code>assets/recipe-coverage.webp</code> 生成提示词</summary>

```text
Create one precisely aligned 5 COLUMN by 4 ROW full-bleed landscape contact sheet for a Chinese home-cooking recipe app. Equal square tiles, strict straight seams, zero gutters, zero margins. Each of the 20 tiles has one separate centered food photograph with warm pale stone or sage tabletop, a whole plate or bowl, overhead or high 45-degree editorial photograph, soft light and believable home-cooked textures. No words, captions, logos, people, graphics, or ingredients contradicting the listed recipe. Leave tabletop space around the dish where possible. Keep cells in the precise listed order. Row 1 from left to right: cucumber and tofu skin shreds with a little sesame dressing, zucchini and tofu skin stir-fried wheat noodles, toasted open sandwich with garlic eggplant slices and no cheese, steamed eggplant strips and enoki mushrooms, spinach edamame fried rice. Row 2 from left to right: stir-fried green celery and shelled edamame, celery and enoki mushrooms scrambled with eggs, golden pumpkin oat pancakes, savory spinach oatmeal with cooked egg ribbons, clear winter melon white fish and dark seaweed soup. Row 3 from left to right: stir-fried pale winter melon with shelled edamame, steamed white fish fillet resting on a little dark seaweed, Korean style seaweed rice rolls with cucumber filling only, golden pumpkin and green zucchini griddle pancakes, French toast with fully cooked egg coating. Row 4 from left to right: spaghetti with cooked shrimp and green bell pepper, creamy baked chicken broccoli rice in a ceramic dish, Chinese napa cabbage ground pork and translucent glass noodle casserole, Chinese savory rice congee with corn and ground pork, thin Chinese bean sprout and scrambled egg pancake.
```

</details>

<details>
<summary><code>assets/recipe-classics.webp</code> 生成提示词</summary>

```text
Make a single landscape product asset for a Chinese home-cooking recipe picker: an exactly aligned 4 COLUMN × 3 ROW contact sheet of food photographs. Full-bleed grid over the entire rectangular canvas. Every cell must have equal width and height relative to the others, straight precise seams with zero gutters, zero margins, no gap, no overlap. Each cell is a separate photograph with one centered dish on pale sage, warm cream or light taupe matte tabletop. Carefully respect the exact cell positions, every cell must show its own listed dish with no swaps. Shoot overhead or 45 degrees, soft window light, believable food texture, home-cooked portions, generous empty space around each complete bowl to tolerate slight software crop. Repetition of photo style is desirable, repetition of menu items is not. No people, no labels, no logos, no words, no text, no decorative grid lines. Place the following rows exactly:
Row 1, left to right: column 1 = scallion oil noodles with chopped green onion and caramelized scallion strands; column 2 = Chinese tomato scrambled egg rice bowl, bright red tomato and yellow curds over plain white rice; column 3 = Chinese clear soup with bok choy and white silken tofu cubes; column 4 = vegetarian Chinese mapo tofu in scarlet chili bean sauce, rice in a second bowl.
Row 2, left to right: column 1 = Japanese-style teriyaki sliced chicken thigh rice bowl with green bok choy; column 2 = Chinese hot and sour shredded potato, fine pale golden crunchy strands and red chili; column 3 = Chinese clear wheat noodle soup with whole cooked egg and leafy greens; column 4 = Chinese pan-seared tofu rice bowl with scallion gravy.
Row 3, left to right: column 1 = Xi'an youpo mian with broad noodles, chili flakes and blanched bok choy; column 2 = Chinese tomato tofu soup, tomato wedges and silken tofu cubes visible; column 3 = Chinese braised potato and chicken thigh pieces on rice; column 4 = Chinese stir-fried chicken pieces and green chili over white rice.
```

</details>

<details>
<summary><code>assets/recipe-beef.webp</code> 生成提示词</summary>

```text
Make a single landscape product asset for a Chinese home-cooking recipe picker: an exactly aligned 4 COLUMN × 3 ROW contact sheet of food photographs. Full-bleed grid over the entire rectangular canvas. Every cell must have equal width and height relative to the others, straight precise seams with zero gutters, zero margins, no gap, no overlap. Each cell is a separate photograph with one centered dish on pale sage, warm cream or light taupe matte tabletop. Carefully respect the exact cell positions, every cell must show its own listed dish with no swaps. Shoot overhead or 45 degrees, soft window light, believable food texture, home-cooked portions, generous empty space around each complete bowl to tolerate slight software crop. Repetition of photo style is desirable, repetition of menu items is not. No people, no labels, no logos, no words, no text, no decorative grid lines. Place the following rows exactly:
Row 1, left to right: column 1 = mushroom, onion and sliced beef rice bowl, fresh shiitake mushrooms atop white rice; column 2 = Chinese celery stir fried beef, green celery sticks and strips of cooked beef; column 3 = Chinese onion and sliced beef stir-fry, broad pale-purple onion petals; column 4 = seared black-pepper steak slices on an off-white plate, just sliced beef, no side dish.
Row 2, left to right: column 1 = Chinese stir-fried beef strips and green bell pepper; column 2 = stir-fried beef slices and emerald broccoli florets; column 3 = clear tomato beef soup, red tomato wedges and sliced beef in a porcelain soup bowl; column 4 = stir-fried cooked beef slices with soft yellow scrambled eggs.
Row 3, left to right: column 1 = bean sprout, beef slice and translucent glass noodle stir-fry; column 2 = spaghetti with red tomato and ground beef sauce; column 3 = Chinese napa cabbage, sliced beef and white tofu stew in a small casserole bowl; column 4 = Chinese potato and ground beef rice cooker rice bowl, diced potato and mince mixed into rice.
```

</details>

<details>
<summary><code>assets/recipe-pantry.webp</code> 生成提示词</summary>

```text
Make a single landscape product asset for a Chinese home-cooking recipe picker: an exactly aligned 5 COLUMN × 4 ROW contact sheet of food photographs. Full-bleed grid over the entire rectangular canvas. Every cell must have equal width and height relative to the others, straight precise seams with zero gutters, zero margins, no gap, no overlap. Each cell is a separate photograph with one centered dish on pale sage, warm cream or light taupe matte tabletop. Carefully respect the exact cell positions, every cell must show its own listed dish with no swaps. Shoot overhead or 45 degrees, soft window light, believable food texture, home-cooked portions, generous empty space around each complete bowl to tolerate slight software crop. Repetition of photo style is desirable, repetition of menu items is not. No people, no labels, no logos, no words, no text, no decorative grid lines. Place the following rows exactly:
Row 1, left to right: column 1 = Chinese broccoli stir-fried with pink shrimp; column 2 = Chinese ground pork fried rice with diced carrot and yellow corn; column 3 = steamed white fish fillet on enoki mushrooms with sliced scallions; column 4 = Chinese napa cabbage and tofu glass noodle casserole; column 5 = Chinese spinach egg-drop soup with bright green spinach and yellow egg ribbons.
Row 2, left to right: column 1 = Chinese braised eggplant and ground pork over steamed white rice; column 2 = stir-fried zucchini half-moons and scrambled eggs; column 3 = creamy shiitake mushroom spaghetti with milk sauce; column 4 = creamy golden pumpkin oatmeal porridge in a small bowl; column 5 = whole grain toast sandwich with egg and cucumber, side cut showing filling.
Row 3, left to right: column 1 = Chinese clear winter melon and shrimp soup with pale winter melon slices and pink shrimp; column 2 = Chinese translucent glass noodles stir-fried with bean sprouts and thin tofu-skin shreds; column 3 = edamame, yellow corn and diced carrot fried rice; column 4 = Chinese white chicken and shiitake rice congee in a bowl; column 5 = Chinese clear seaweed and egg-drop soup.
Row 4, left to right: column 1 = golden Chinese carrot and egg pancake cut into wedges; column 2 = pan-fried white tofu pieces glazed in soy sauce and topped with scallions; column 3 = empty matte warm ivory tabletop; column 4 = empty matte warm ivory tabletop; column 5 = empty matte warm ivory tabletop.
```

</details>

<details>
<summary><code>assets/recipe-revisions.webp</code> 生成提示词</summary>

```text
Generate one landscape 2:1 professional food photography contact sheet for a home cooking website. Exactly two equally sized square photos side by side, centered identical seam, full bleed edge to edge, no text, no margins, no gap. Left half is an ivory plate with Chinese stir-fried classic broccoli FLORETS and fully cooked pink shrimp. All broccoli uses unmistakable round, clustered crown florets with short cut stems, absolutely no bok choy, stalk leaves or broccolini. Right half is an ivory bowl of Chinese tomato tofu soup: red tomato wedges, neatly cubed smooth white tofu, transparent light tomato broth, a few sliced scallions, absolutely no egg or egg ribbons. Keep a margin of tabletop around each complete plate or bowl. Photorealistic textures, soft window light, warm beige sage tabletop, consistent framing. No graphics, no logos, no words.
```

</details>

