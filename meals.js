"use strict";

const cookMeals = [
  { name: "番茄鸡蛋饭和豆腐汤", recipeIds: ["tomato-eggs", "greens-tofu-soup"] },
  { name: "照烧鸡腿便当", recipeIds: ["teriyaki-chicken"] },
  { name: "葱油面和青菜豆腐汤", recipeIds: ["scallion-noodles", "greens-tofu-soup"] },
  { name: "麻婆豆腐饭和番茄汤", recipeIds: ["mapo-tofu", "tomato-tofu-soup"] },
  { name: "鸡蛋青菜汤面", recipeIds: ["egg-vermicelli"] },
  { name: "土豆鸡肉饭和番茄汤", recipeIds: ["potato-chicken", "tomato-tofu-soup"] },
  { name: "青椒鸡丁饭和豆腐汤", recipeIds: ["pepper-chicken", "greens-tofu-soup"] },
  { name: "豆腐盖饭和番茄汤", recipeIds: ["tofu-rice", "tomato-tofu-soup"] },
  { name: "酸辣土豆饭和豆腐汤", recipeIds: ["chili-potatoes", "greens-tofu-soup"] },
  { name: "茄子肉末饭和蛋花汤", recipeIds: ["eggplant-pork", "seaweed-egg-soup"] },
  { name: "香菇牛肉饭和菠菜汤", recipeIds: ["mushroom-beef", "spinach-egg-soup"] },
  { name: "胡萝卜肉末饭和冬瓜汤", recipeIds: ["pork-carrot-rice", "winter-melon-shrimp"] },
  { name: "白菜豆腐粉丝煲", recipeIds: ["cabbage-tofu-vermicelli"] },
  { name: "奶香意面和西兰花虾仁", recipeIds: ["mushroom-pasta", "shrimp-broccoli"] },
  { name: "鸡蛋吐司和南瓜燕麦粥", recipeIds: ["egg-cucumber-toast", "pumpkin-oatmeal"] },
  { name: "炒粉丝和葱香豆腐", recipeIds: ["bean-sprout-noodles", "scallion-tofu"] },
  { name: "蒸鱼柳和毛豆玉米炒饭", recipeIds: ["steamed-fish", "edamame-corn-rice"] },
  { name: "香菇鸡肉粥和西葫芦炒蛋", recipeIds: ["chicken-congee", "zucchini-eggs"] },
  { name: "牛肉炒粉丝和菠菜汤", recipeIds: ["beef-vermicelli", "spinach-egg-soup"] },
  { name: "番茄牛肉意面", recipeIds: ["tomato-beef-pasta"] },
  { name: "土豆牛肉焖饭和蛋花汤", recipeIds: ["potato-beef-rice", "seaweed-egg-soup"] },
  { name: "土豆虾饼简餐", recipeIds: ["potato-shrimp-patties"] }
];

const seasons = [
  { name: "春季", months: [3, 4, 5], pairing: (vegetable, fruit) => `把${vegetable}清炒或用来做汤，配一份主食和常吃的蛋白质食材。餐后可以吃${fruit}。` },
  { name: "夏季", months: [6, 7, 8], pairing: (vegetable, fruit) => `用${vegetable}做一道少油快炒，搭配一份主食。餐后可以吃${fruit}，平时喝水选白水。` },
  { name: "秋季", months: [9, 10, 11], pairing: (vegetable, fruit) => `把${vegetable}做成热菜，主食可以轮换着吃全谷物。水果可以试试${fruit}。` },
  { name: "冬季", months: [12, 1, 2], pairing: (vegetable, fruit) => `用${vegetable}做一锅蔬菜煲，再配主食和常吃的蛋白质食材。汤底先少放盐，餐后可以吃${fruit}。` }
];

// Approximate city centers are used for local matching only. The produce data
// is organized from spring through winter and reflects usual local seasons.
const seasonRegions = {
  重庆: {
    center: [29.56, 106.55], radiusKm: 52,
    produce: [
      [["莴笋", "菠菜", "苋菜", "芹菜"], ["樱桃", "桑葚", "枇杷"]],
      [["黄瓜", "番茄", "茄子", "丝瓜"], ["桃", "李子", "葡萄"]],
      [["南瓜", "小白菜", "莴笋", "萝卜"], ["梨", "猕猴桃", "柑橘"]],
      [["白萝卜", "大白菜", "甘蓝", "儿菜"], ["柑橘", "草莓"]]
    ],
    sources: [
      ["重庆冬春蔬菜市场监测", "https://nyncw.cq.gov.cn/xxgk_161/sczx/202403/t20240321_13055438.html"],
      ["重庆夏菜上市参考", "https://epaper.cqcb.com/attachment/202604/07/b5b13a59-f1be-4a6c-850f-2a19be4b241d.pdf#page=1"],
      ["重庆秋菜市场监测", "https://nyncw.cq.gov.cn/wsdw/nyjstg/jcxx/scjce/202511/t20251107_15148560.html"],
      ["重庆冬菜采收情况", "https://nyncw.cq.gov.cn/zwxx_161/jdtp/202512/t20251222_15260318_wap.html"],
      ["重庆水果采摘时段", "https://cq.people.com.cn/n2/2024/1031/c365406-41027206.html"]
    ]
  },
  北京: {
    center: [39.90, 116.41], radiusKm: 49,
    produce: [
      [["菠菜", "韭菜", "油菜"], ["草莓", "樱桃"]],
      [["黄瓜", "番茄", "小白菜", "空心菜"], ["西瓜", "桃", "李子"]],
      [["白萝卜", "白菜", "圆白菜"], ["梨", "苹果", "枣"]],
      [["大白菜", "白萝卜", "菠菜"], ["设施草莓"]]
    ],
    sources: [
      ["北京节气蔬菜参考", "https://m.fx361.com/news/2021/1212/12850661.html"],
      ["北京地产蔬菜及秋冬蔬菜监测", "https://nyncj.beijing.gov.cn/nyj/sjfb/clz90/744091278/index.html"],
      ["北京水果采摘地图", "https://news.bjd.com.cn/2026/05/22/11759778.shtml"],
      ["北京冬季设施草莓", "https://nyncj.beijing.gov.cn/nyj/zwgk/ztgk/dywxjjy/743913682/index.html"]
    ]
  },
  上海: {
    center: [31.23, 121.47], radiusKm: 50,
    produce: [
      [["春笋", "菜薹", "蚕豆", "春番茄"], ["桑葚", "草莓", "枇杷"]],
      [["鸡毛菜", "空心菜", "黄瓜", "茄子"], ["西瓜", "水蜜桃", "梨"]],
      [["毛豆", "茭白", "南瓜", "豇豆"], ["柑橘"]],
      [["青菜", "菠菜", "大白菜", "茼蒿"], ["柿子", "冬枣"]]
    ],
    sources: [
      ["上海四季青菜与春菜", "https://img1.xinmin.cn/xmwb/2024-03-21/8-90321.pdf#page=1"],
      ["上海金山绿叶菜品种", "https://www.shanghai.gov.cn/cmsres/95/957a02d966194f69a7de6492be42d18d/4e889393b0a22927fa97acfca242b3e3.pdf#page=2"],
      ["上海秋菜生产与采收", "https://www.shanghai.gov.cn/nw17239/20260903/9f7c1b4dbd0e4774a2dc509a662820cc.html"],
      ["上海冬季菜市场", "https://www.shanghai.gov.cn/nw15343/20250208/fc9e86ed5e5343ecb3c6b5145f2a8baf.html"],
      ["上海地产水果时段", "https://nyncw.sh.gov.cn/mtbd/20180705/0009-39010.html"]
    ]
  },
  广州: {
    center: [23.13, 113.26], radiusKm: 49,
    produce: [
      [["菜心", "小白菜", "南瓜", "丝瓜"], ["蓝莓", "圣女果", "百香果"]],
      [["空心菜", "节瓜", "苦瓜", "茄子"], ["荔枝", "龙眼", "黄皮"]],
      [["番茄", "西兰花", "菜心"], ["番石榴", "火龙果", "青柚"]],
      [["迟菜心", "小白菜", "生菜", "萝卜"], ["柑橘", "草莓", "杨桃"]]
    ],
    sources: [
      ["广州蔬菜品种及春秋季参考", "https://nyncj.gz.gov.cn/zw/zwyw/mtbd/content/post_8971067.html"],
      ["广东时令蔬菜参考表", "https://www.gmgitc.com/Notice/DownloadFile?FileID=24697#page=14"],
      ["广州从化冬种蔬菜", "https://www.conghua.gov.cn/gzchnync/gkmlpt/content/10/10012/post_10012798.html"],
      ["广州南沙水果采摘时段", "https://huacheng.gz-cmc.com/pages/2025/07/27/e623a19da71e48c4b4e5ab036f9293a0.html"],
      ["广州冬春水果采摘时段", "https://nyncj.gz.gov.cn/zw/zwyw/mtbd/content/post_9490355.html"],
      ["广州白云秋季水果", "https://gz.bendibao.com/tour/2026920/ly372364.shtml"]
    ]
  },
  无锡: {
    center: [31.57, 120.30], radiusKm: 31,
    produce: [
      [["油菜", "菠菜", "西葫芦", "春笋"], ["草莓", "樱桃", "枇杷"]],
      [["丝瓜", "黄瓜", "番茄", "茄子"], ["桃", "西瓜", "葡萄"]],
      [["莲藕", "南瓜", "胡萝卜", "冬瓜"], ["苹果", "梨", "柿子"]],
      [["大白菜", "胡萝卜", "卷心菜", "芹菜"], ["橙子", "橘子", "柚子"]]
    ],
    sources: [
      ["无锡地方标准附录 D · 四季时令表", "https://dbba.sacinfo.org.cn/attachment/downloadStdFile?pk=f7e874bcdfb8d2f0d293afdbc4fba1d45fa26f94b4620ef875de5139f84e7c42#page=17"]
    ]
  }
};

Object.assign(seasonRegions, {
  辽宁: {
    produce: [
      [["菠菜", "小白菜", "设施番茄"], ["草莓", "大樱桃"]],
      [["黄瓜", "番茄", "茄子"], ["蓝莓", "西瓜", "葡萄"]],
      [["大白菜", "萝卜", "南瓜"], ["南果梨", "苹果", "葡萄"]],
      [["大白菜", "萝卜", "设施番茄"], ["设施草莓", "储藏苹果"]]
    ],
    sources: [
      ["辽宁特色农产品供应时段", "https://nync.ln.gov.cn/nync/index/rdzt/lnyppwlx/ppml/2026072410371488613/index.shtml"],
      ["辽宁设施蔬菜季节供应", "https://nync.ln.gov.cn/nync/zfxxgk/fdzdgknr/jyta/srddbjy/sssjrdwchy2021n/810881F73A7B4E60917D57FCFB74542B/index.shtml"],
      ["沈阳水果市场季节调查", "https://fgw.ln.gov.cn/fgw/xxgk/jgjc/fxyc/2023040310420618837/index.shtml"]
    ]
  },
  湖北: {
    produce: [
      [["莴苣", "芹菜", "小白菜"], ["桑葚", "草莓", "枇杷"]],
      [["丝瓜", "黄瓜", "苋菜", "茄子"], ["杨梅", "桃", "甜瓜"]],
      [["莲藕", "小白菜", "萝卜"], ["黄桃", "梨", "柑橘"]],
      [["莲藕", "菜薹", "藜蒿", "大白菜"], ["草莓", "砂糖橘"]]
    ],
    sources: [
      ["武汉四季果园采摘例", "https://nyncj.wuhan.gov.cn/xwzx_25/whsn/202609/t20260922_2852520.html"],
      ["武汉初夏本地蔬菜上市", "https://nyncj.wuhan.gov.cn/xwzx_25/whsn/202206/t20220606_1982522.html"],
      ["武汉秋冬地产蔬菜", "https://nyncj.wuhan.gov.cn/xwzx_25/whsn/202211/t20221118_2098396.html"],
      ["武汉秋冬藕与菜薹", "https://nyncj.wuhan.gov.cn/xwzx_25/whsn/202201/t20220110_1892908.html"]
    ]
  },
  陕西: {
    produce: [
      [["芹菜", "芥菜", "设施番茄"], ["草莓", "樱桃"]],
      [["茄子", "豇豆", "番茄", "丝瓜"], ["鲜桃", "西瓜"]],
      [["冬瓜", "萝卜", "大白菜"], ["猕猴桃", "梨", "苹果"]],
      [["大白菜", "白萝卜", "胡萝卜"], ["设施草莓", "储藏苹果"]]
    ],
    sources: [
      ["陕西四季水果供应", "https://sn.people.com.cn/n2/2022/0526/c186331-35286630.html"],
      ["白河县志节气菜例", "https://dfz.shaanxi.gov.cn/zslm/fzzlk/xbsxsxz/xbsxz/aks_16206/201405/P020240923608857915828.pdf#page=128"],
      ["西安秋冬蔬菜生产指导", "https://nyncj.xa.gov.cn/xwdt/zhxw/2101852175197048834.html"],
      ["陕西夏秋产销监测", "https://cif.mofcom.gov.cn/newsite/html/shaanxi/html/24448692/2026/9/17/1789613504941.html"]
    ]
  }
});

// Fallbacks are identified as regional samples in the UI, never as local data.
const seasonalAreas = [
  { name: "东北", sample: "辽宁", provinces: ["辽宁", "吉林", "黑龙江"] },
  { name: "华北", sample: "北京", provinces: ["北京", "天津", "河北", "山西", "内蒙古"] },
  { name: "华东", sample: "无锡", provinces: ["上海", "江苏", "浙江", "安徽", "福建", "江西", "山东", "台湾"] },
  { name: "华中", sample: "湖北", provinces: ["河南", "湖北", "湖南"] },
  { name: "华南", sample: "广州", provinces: ["广东", "广西", "海南", "香港", "澳门"] },
  { name: "西南", sample: "重庆", provinces: ["重庆", "四川", "贵州", "云南", "西藏"] },
  { name: "西北", sample: "陕西", provinces: ["陕西", "甘肃", "青海", "宁夏", "新疆"] }
];
