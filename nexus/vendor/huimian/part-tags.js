import { colorThemes, looks, palettes, presets } from './catalog.js';
import { expansionParts } from './expansion-parts.js';

export const partLabels = Object.freeze({
  presentation: '性别', rig: '种族', age: '年龄', face: '脸型', ears: '耳型', hair: '发型',
  brows: '眉毛', eyes: '眼形', nose: '鼻子', mouth: '嘴型', markings: '面纹',
  headwear: '发饰', earrings: '耳环', eyewear: '眼镜与面具', backwear: '背饰', beard: '胡须', collar: '衣领',
});

export const colorFields = Object.freeze({
  skinColor: 'skin', hairColor: 'hair', irisColor: 'iris', clothColor: 'cloth',
  accentColor: 'accent', backgroundColor: 'background',
});

export const randomFields = Object.freeze({
  ...partLabels, skinColor: '肤色／骨色', hairColor: '发色', irisColor: '瞳色',
  clothColor: '衣领颜色', accentColor: '饰品颜色', backgroundColor: '背景色', backgroundMode: '背景模式',
});

// Fill color families missing from the existing palettes and preset colors.
const supplementalColors = {
  skin: ['#15131a', '#efca1f'],
  hair: ['#e1c45c', '#ffd6e7', '#29e2d3'],
  iris: ['#f8f7f5', '#11131c', '#bac6dc'],
  cloth: ['#19141d', '#f12d46', '#e9c45f', '#ffd6e7'],
  accent: ['#faf8f4', '#201a27', '#69422e', '#13d6ce'],
  background: ['#a4a9bd', '#0adedf'],
};

const colorValues = Object.fromEntries(Object.entries(colorFields).map(([field, key]) => {
  const entries = new Map(Object.entries(palettes[key]));
  const read = key === 'background' ? config => config.background.color : config => config.colors[key];
  const fromThemes = colorThemes.map(theme => key === 'background' ? theme.background : theme.colors[key]);
  for (const color of [...fromThemes, ...presets.map(preset => read(preset.config)), ...supplementalColors[key]]) {
    const hex = color.toLowerCase();
    if (!entries.has(hex)) entries.set(hex, hex.toUpperCase());
  }
  return [field, Object.freeze(Object.fromEntries(entries))];
}));

export const taggedOptions = Object.freeze({
  ...looks, ...colorValues, backgroundMode: Object.freeze({ solid: '有色背景', transparent: '透明背景' }),
});

// Each row lists the category's own traits, followed by traits that can apply to
// other categories. Identity rows use their display name as their single own tag.
const annotations = {
  presentation: {
    feminine: '|柔美', masculine: '|硬朗', neutral: '|中性风 清爽',
  },
  rig: {
    human: '|常规 现实', elf: '|西幻 自然 奇异 灵动 精灵风', skull: '|亡灵 惊悚 黑暗 奇异 哥特',
    demon: '|西幻 魔法 黑暗 奇异 暗黑奇幻', yokai: '|古风 妖异 自然 奇异 志怪',
    beast: '|兽系 自然 奇异 亚人', divine: '|神圣 神话 魔法 奇异 神性', mechanical: '|科技 机械 未来 奇异 人造体',
    alien: '|太空 科技 异星 奇异 非人感',
  },
  age: {
    youth: '|年轻 少年感 青涩', adult: '|成熟', elder: '|成熟 沧桑 长者', none: '|无年龄设定',
  },
  face: {
    oval: '瘦 长 圆润 柔和 收颌|常规 秀气 温婉', round: '胖 圆润 短 饱满 圆下巴 娃娃脸|常规 可爱 少年感 元气',
    heart: '瘦 尖下巴 宽额 收颌|常规 少女 秀气 甜美', diamond: '瘦 尖下巴 高颧骨 窄额|常规 清冷 成熟 御姐',
    square: '宽 方下颌 棱角 宽颌|常规 硬朗 成熟 英气', long: '瘦 长 窄 窄颊|常规 清冷 成熟 清瘦',
    inverted: '瘦 宽额 尖下巴 收颌|常规 清冷 秀气', angular: '棱角 方下颌 多切面|机械 科技 奇异 硬朗 人造体',
  },
  ears: {
    human: '圆耳 短 侧耳|常规 现实', point: '尖耳 尖 侧耳|奇异 西幻 灵动 精灵风', long: '尖耳 尖 长 外展 侧耳|奇异 西幻 灵动 精灵风',
    cat: '兽耳 尖耳 尖 头顶耳 绒毛|兽系 奇异 可爱 猫系 亚人', fox: '兽耳 尖耳 尖 头顶耳 绒毛|兽系 妖异 奇异 灵动 狐系 亚人',
    wolf: '兽耳 尖耳 尖 长 头顶耳 绒毛|兽系 奇异 野性 狼系 亚人', rabbit: '兽耳 长 头顶耳 绒毛|兽系 奇异 可爱 兔系 亚人',
    bear: '兽耳 圆耳 圆 短 头顶耳 绒毛|兽系 奇异 可爱 熊系 亚人', fin: '鳍耳 尖耳 长 尖 外展 侧耳|水生 奇异 神话 海洋 龙系',
    servo: '人造耳 圆耳 侧耳 装甲|机械 科技 未来 奇异 人造体', none: '无|极简',
  },
  hair: {
    side: '长发 散发 偏分 侧分 直发 披肩发|常规 日常 优雅 秀气 温婉',
    cascade: '长发 辫发 刘海 侧分 编发 发量多|常规 少女 优雅 华丽 甜美',
    bob: '短发 齐刘海 刘海 齐下巴|常规 日常 校园 少女 少年感 可爱 邻家',
    flips: '短发 卷发 偏分 侧分 发尾外翘|常规 日常 复古 活泼 俏皮',
    pony: '长发 马尾 高马尾 束发|常规 日常 校园 少女 活泼 运动 元气',
    waves: '长发 卷发 散发 披肩发 波浪 发量多|常规 优雅 浪漫 成熟 华丽 御姐',
    bun: '束发 盘发 露额 发髻|古风 东方 仙侠 优雅 常规 修士',
    crop: '短发 碎发 刘海 短刘海|常规 日常 少男 少年感 干练 清爽',
    curtain: '长发 中分 刘海 散发 披肩发|常规 优雅 清冷 文艺',
    braid: '长发 辫发 侧分 编发 侧辫|常规 优雅 复古 温柔 温婉',
    spikes: '短发 碎发 刺发 蓬松|常规 朋克 野性 硬朗 叛逆',
    recede: '短发 后梳 露额 贴头|常规 日常 成熟 干练 利落',
    bald: '光头 无 露额|常规 现实 极简',
  },
  brows: {
    soft: '细 柔和 弯 弧形眉|常规 温柔 少女 温婉', straight: '平 直 细 平眉|常规 日常 干练 清爽',
    angle: '上挑 棱角 有眉峰|常规 冷峻 锋利 御姐', stern: '直 上挑 棱角 有眉峰 剑眉|常规 硬朗 英气',
    thick: '粗 浓 宽眉|常规 硬朗 野性', elder: '长 粗 长垂眉|常规 成熟 沧桑 古风 长者', none: '无|极简',
  },
  eyes: {
    almond: '大 杏眼 双眼 圆瞳|常规 温柔 秀气 柔美', round: '大 圆眼 双眼 圆瞳|常规 少女 可爱 灵动 甜美 元气',
    up: '大 窄 上挑 双眼 细长 圆瞳|常规 锋利 英气 御姐', narrow: '窄 细长 双眼 圆瞳|常规 清冷 成熟',
    smile: '闭眼 弯 双眼 弯月眼|常规 温柔 活泼 亲和', sleepy: '窄 半睁 双眼 垂眼皮|常规 慵懒 成熟 倦感',
    slit: '大 窄 上挑 竖瞳 双眼 细长|兽系 妖异 奇异 锋利 猫系 龙系',
    star: '大 圆眼 异瞳形 双眼 星形瞳|魔法 奇异 华丽 灵动 梦幻 星象',
    opal: '大 杏眼 宝石眼 双眼 渐变瞳|常规 少女 华丽 秀气 梦幻 珠宝感',
    glow: '大 发光 双眼 幽光|魔法 奇异 神秘 灵异',
    radiant: '大 发光 双眼 放射纹|神圣 魔法 奇异 华丽 神性',
    optic: '大 双眼 发光 人造眼 镜头|机械 科技 奇异 人造体',
    sensor: '双眼 发光 人造眼 感测器|机械 科技 奇异 人造体',
    scan: '窄 单屏 发光 人造眼 屏幕|机械 科技 赛博 奇异 机能',
    cyclops: '大 独眼 异瞳形 单眼|异星 奇异 神秘 非人感',
    triad: '大 三眼 异瞳形 多眼 额眼|异星 神话 奇异 非人感',
    asym: '大 双眼 不对称 异瞳形|异星 奇异 非人感',
    compound: '多眼 异瞳形 发光 晶格|异星 科技 奇异 非人感',
    hollow: '大 双眼 无瞳 眼窝|亡灵 惊悚 奇异 哥特',
  },
  nose: {
    soft: '小 短 柔和 小鼻尖|常规 温柔 少女', point: '小 尖 尖鼻头|常规 清冷 锋利',
    straight: '长 直 高鼻梁|常规 干练 成熟', hook: '长 弯 尖 鹰钩 高鼻梁|常规 冷峻 沧桑',
    round: '圆 饱满 圆鼻头|常规 可爱 温和', snub: '宽 短 宽鼻翼|常规 硬朗 温和',
    muzzle: '小 兽鼻|兽系 奇异 可爱 亚人', vent: '人造鼻 棱角 格栅|机械 科技 奇异 人造体',
    gills: '双裂孔 宽 无鼻梁|异星 水生 奇异 海洋 非人感', beak: '尖 喙|兽系 奇异 鸟系',
    bone: '骨孔 无鼻梁|亡灵 惊悚 奇异 非人感',
  },
  mouth: {
    smile: '笑 闭嘴 小 嘴角上扬 微笑|常规 温柔 亲和 温婉', neutral: '平 静态 闭嘴 平直|常规 清冷 干练 克制',
    grin: '笑 露齿 张嘴 嘴角上扬|常规 活泼 亲和 元气', pout: '闭嘴 嘟嘴 抿嘴|常规 可爱 少女 俏皮',
    sad: '下弯 闭嘴 嘴角向下|常规 忧郁 沧桑 倦感', fang: '尖牙 露齿 张嘴|魔法 兽系 黑暗 奇异 吸血鬼',
    tusks: '尖牙 獠牙 露齿 外翻牙|兽系 西幻 野性 奇异 哥布林', stitch: '缝合 闭嘴 缝线|亡灵 惊悚 奇异 哥特',
    seam: '格栅 人造口|机械 科技 奇异 人造体', split: '双瓣 张嘴|异星 奇异 非人感',
    beakline: '喙 闭嘴|兽系 奇异 鸟系', teeth: '骨齿 露齿 无唇|亡灵 惊悚 奇异',
  },
  beard: {
    none: '无 洁净下巴|极简 清爽', stubble: '短 胡茬 稀疏|常规 成熟 硬朗 粗犷', moustache: '短 卷曲 唇上 八字|常规 复古 成熟 老派',
    goatee: '下巴胡 尖 山羊胡|常规 成熟 干练', full: '长 浓 络腮 连鬓|常规 成熟 硬朗 粗犷',
    sage: '长 浓 长髯 下垂|常规 成熟 沧桑 古风 仙侠 长者 修士',
  },
  earrings: {
    none: '无|极简', leaf: '耳坠 长 叶形 垂坠|自然 西幻 优雅 精灵风',
    hoop: '圆环 垂坠 金属|常规 日常 复古', stud: '小 耳钉 宝石 贴耳|常规 少女 精致 珠宝感',
    chain: '长 流苏 链条 耳坠 垂坠|优雅 华丽 昂贵 晚宴 珠宝感', stardrop: '长 耳坠 链条 星形 垂坠|魔法 华丽 昂贵 浪漫 星象 珠宝感',
  },
  headwear: {
    none: '无|极简', moon: '发夹 月形 小 宝石|魔法 浪漫 精致 星象',
    bow: '发夹 蝴蝶结 布艺|常规 日常 少女 可爱 甜美', beret: '礼帽 矮帽 宝石 布帽|复古 少女 优雅 昂贵 文艺',
    plume: '羽饰 发夹 大|西幻 优雅 华丽 贵族 晚宴', witch: '尖帽 宽檐 高帽|西幻 魔法 神秘 黑暗 魔女 暗黑奇幻',
    wizard: '尖帽 宽檐 高帽|西幻 魔法 沧桑 复古 巫师', pin: '簪 玉石|古风 东方 仙侠 精致 昂贵 修士',
    horns: '角饰 短角|魔法 黑暗 兽系 奇异 魔族 魅魔', hood: '布帽 兜帽 包覆|神秘 旅人 低调 常规 隐士',
    circlet: '额饰 冠 宝石|西幻 古风 贵族 昂贵 精致 珠宝感', helmet: '头盔 金属 护额 装甲|西幻 骑士 战斗 中世纪',
    dragon: '角饰 长角|神话 兽系 奇异 昂贵 龙系', antlers: '角饰 长角 分叉|自然 兽系 奇异 神秘 森林',
    antennae: '触角 细长|科技 异星 奇异 非人感', halo: '光环 金属 悬浮|神圣 神话 魔法 奇异 天使 神性',
    aureole: '光环 冠 悬浮 放射纹|神圣 神话 魔法 王室 昂贵 奇异 神性',
    crown: '冠 金属 宝石 高帽|王室 贵族 昂贵 华丽 西幻 国王 女王 宫廷 珠宝感',
    tiara: '冠 水晶 宝石 低冠|王室 贵族 昂贵 华丽 少女 西幻 公主 宫廷 晚宴 珠宝感',
    topper: '礼帽 高帽 硬挺|魔术 复古 优雅 魔术师 晚宴', goggles: '护目镜 额饰 镜片|科技 工坊 蒸汽朋克 工程师',
    officer: '檐帽 制服帽|军装 常规 复古 干练 军官', pirate: '三角帽 宽檐|海盗 冒险 复古 航海',
    bandana: '头巾 布帽 打结|日常 工装 常规 旅人 户外', chef: '制服帽 高帽 布帽 褶皱|职业 厨师 常规',
    seal: '布帽 符纸 额饰|古风 东方 魔法 亡灵 神秘 僵尸 志怪',
    astronaut: '头盔 面罩 包覆 密封|太空 科技 职业 未来 宇航员',
  },
  collar: {
    none: '无|极简 常规',
    forest: '高领 刺绣 纹样|西幻 自然 旅人 精致 森林 精灵风', starcoat: '礼服 高领 刺绣 纹样|少女 昂贵 贵族 华丽 魔法 优雅 礼仪 魔法学院',
    cravat: '褶皱 礼领 系带|常规 复古 贵族 昂贵 优雅 王子 宫廷 礼仪', sailor: '翻领 水手领 制服 蝴蝶结|少女 校园 日常 常规 学生 青春',
    cloak: '高领 斗篷 披肩|西幻 魔法 神秘 旅人 巫师 隐士', armor: '高领 护甲 金属 装甲|西幻 骑士 战斗 硬朗 中世纪',
    robed: '交领 长袍 系带|古风 东方 仙侠 优雅 修士', linen: '交领 长袍 系带|古风 东方 仙侠 朴素 修士 隐士',
    knit: '立领 针织 柔织物|常规 日常 朴素 温柔 居家', leather: '立领 皮革|常规 朋克 旅人 硬朗 叛逆',
    kimono: '交领 和式 布艺 纹样|古风 东方 少女 优雅 和风 温婉',
    tee: '圆领 矮领 柔织物|常规 日常 极简 朴素 居家 平民',
    royal: '披肩 礼服 刺绣|西幻 王室 贵族 昂贵 华丽 宫廷 国王 女王 礼仪',
    gown: '礼服 裙装 刺绣 开肩|西幻 王室 贵族 昂贵 华丽 少女 浪漫 公主 宫廷 晚宴 礼仪',
    tux: '礼服 翻领 领结|常规 职业 昂贵 复古 优雅 晚宴 礼仪 绅士 魔术师',
    vest: '翻领 马甲 领带|常规 职业 日常 干练 商务 教师',
    academy: '翻领 制服 领带|常规 校园 少女 干练 学生 青春',
    lab: '翻领 白袍 制服|常规 职业 科技 学术 科学家 实验室',
    medic: '翻领 白袍 制服 听诊器|常规 职业 医疗 科技 医生',
    rags: '围巾 补缀 高领 旧布|朴素 旅人 贫民 沧桑 常规 乞丐 流浪',
    work: '背带 工装|常规 日常 职业 工坊 朴素 工程师',
    street: '高领 立领 拉链|常规 街头 运动 机能 都市',
    cyber: '护甲 高领 发光 金属 装甲|科技 赛博 机能 战斗 奇异 人造体',
    space: '高领 密封 金属 制服|太空 科技 机能 职业 宇航员',
    divine: '礼服 长袍 披肩 刺绣|神圣 神话 魔法 贵族 昂贵 华丽 神性 礼仪',
    hunter: '披肩 皮革|西幻 自然 旅人 冒险 野性 猎手 户外',
    oriental: '立领 盘扣 刺绣 纹样|古风 东方 贵族 昂贵 优雅 礼仪',
    marshal: '高领 制服 肩章|军装 常规 职业 昂贵 英气 军官 礼仪',
    chef: '立领 制服 双排扣|常规 职业 厨师 干练',
    relic: '高领 绷带 旧布|亡灵 惊悚 神秘 奇异 木乃伊 哥特',
  },
  markings: {
    none: '无 素面|极简 清爽', freckles: '斑点 双颊 雀斑|常规 自然 少女 可爱 邻家',
    fox: '双颊 对称 条纹|妖异 兽系 魔法 奇异 狐系 志怪', scar: '伤疤 眼周 不对称|常规 硬朗 战斗 沧桑 粗犷',
    rune: '额饰 法印 符文|魔法 神秘 奇异 灵异', blush: '双颊 腮红 对称|常规 少女 温柔 可爱 甜美',
    whiskers: '双颊 条纹 对称 须纹|兽系 可爱 奇异 猫系', scales: '鳞片 双颊|水生 神话 奇异 龙系',
    celestial: '额饰 法印 星纹|神圣 神话 魔法 奇异 星象 神性', circuit: '接缝 人造纹 线形|科技 赛博 机械 奇异 人造体',
    chassis: '接缝 金属 人造纹 装甲|科技 机械 奇异 人造体', pixels: '斑点 发光 人造纹|科技 赛博 奇异 霓虹',
    biolume: '双颊 发光 条纹|异星 水生 奇异 非人感', stitches: '缝合 疤痕|亡灵 惊悚 奇异 僵尸 哥特',
    dusk: '眼周 黑眼圈 暗影|常规 慵懒 沧桑 倦感', warpaint: '双颊 涂装 条纹|野性 战斗 冒险 猎手',
  },
  eyewear: {
    none: '无 露脸|极简', round: '圆框 透明 双眼 镜片|常规 日常 复古 校园 文艺',
    thin: '方框 细框 透明 双眼 镜片|常规 日常 职业 干练 教师 商务', monocle: '圆框 单眼 链条 透明 镜片|复古 贵族 昂贵 绅士',
    lab: '风镜 透明 双眼 镜片|科技 职业 工坊 科学家 实验室', visor: '面罩 双眼 发光 屏幕|科技 赛博 未来 奇异 机能',
    mask: '假面 双眼 遮面|西幻 魔术 神秘 华丽 晚宴 化装舞会', medical: '口罩 半面 遮面 布艺|常规 医疗 职业 医生',
    patch: '眼罩 单眼 皮革|海盗 冒险 战斗 航海', veil: '半面 面帘 半透明 遮面|古风 东方 神秘 优雅',
  },
  backwear: {
    none: '无|极简', feather: '羽翼 一对 对称|神圣 神话 自然 奇异 天使',
    seraph: '羽翼 多翼 对称|神圣 神话 华丽 奇异 天使 神性', bat: '膜翼 一对 对称|魔法 黑暗 西幻 奇异 暗黑奇幻 魅魔',
    insect: '膜翼 一对 对称 蝶纹|自然 魔法 灵动 奇异 梦幻 精灵风', fins: '鳍翼 一对 对称|水生 神话 奇异 海洋',
    drones: '机械翼 一对 悬浮 对称|科技 赛博 未来 机械 奇异 人造体',
  },
  backgroundMode: {
    solid: '纯色 有色|常规', transparent: '透明 无底色|极简 留白',
  },
};

const split = text => text.split(' ').filter(Boolean);
const identityFields = new Set(['presentation', 'rig', 'age']);
const implications = {
  西幻: ['奇幻'], 魔法: ['奇幻'], 神话: ['奇幻'], 神圣: ['神话'],
  妖异: ['奇幻'], 亡灵: ['黑暗', '奇幻'], 仙侠: ['古风', '东方', '奇幻'],
  王室: ['贵族'], 赛博: ['科技', '未来'], 太空: ['科技', '未来'],
  异星: ['太空'], 机械: ['科技'], 蒸汽朋克: ['科技', '复古'], 医疗: ['职业'], 厨师: ['职业'],
  公主: ['王室', '宫廷'], 王子: ['王室', '宫廷'], 国王: ['王室', '宫廷'], 女王: ['王室', '宫廷'],
  魔女: ['魔法'], 巫师: ['魔法'], 志怪: ['奇幻'], 暗黑奇幻: ['奇幻', '黑暗'],
  魔法学院: ['魔法', '校园'], 修士: ['仙侠'], 天使: ['神圣'], 魅魔: ['魔族'],
  吸血鬼: ['黑暗', '奇幻'], 僵尸: ['亡灵'], 木乃伊: ['亡灵'], 学生: ['校园'],
  教师: ['职业'], 医生: ['医疗'], 科学家: ['科技', '学术'], 工程师: ['职业'],
  宇航员: ['太空', '职业'], 军官: ['军装', '职业'], 魔术师: ['魔术', '职业'],
  乞丐: ['贫民', '流浪'], 龙系: ['神话'], 猫系: ['兽系'], 狐系: ['兽系'],
  狼系: ['兽系'], 兔系: ['兽系'], 熊系: ['兽系'], 鸟系: ['兽系'], 海洋: ['水生'],
  巫女: ['民俗', '祈福', '和风'], 圣职: ['祈福', '礼仪'], 园艺: ['职业', '自然'],
  潜水: ['海洋'], 航空: ['职业'], 竞速: ['运动'], 侦探: ['职业'], 怪谈: ['神秘'],
  偶像: ['演艺'], 摇滚: ['演艺'], 港口: ['航海'], 制服: ['职业'], 防护: ['机能'],
};

function inherited(tags) {
  const result = new Set(tags);
  for (const tag of result) {
    for (const parent of implications[tag] ?? []) result.add(parent);
  }
  return [...result];
}

const knownTags = Object.fromEntries(Object.entries(annotations).map(([field, choices]) => [
  field, Object.fromEntries(Object.entries({
    ...choices, ...Object.fromEntries(Object.entries(expansionParts[field] ?? {}).map(([id, [, tags]]) => [id, tags])),
  }).map(([value, text]) => {
    const [specific, general] = text.split('|');
    return [value, Object.freeze({
      specific: Object.freeze(identityFields.has(field) ? [taggedOptions[field][value]] : split(specific)),
      general: Object.freeze(inherited(split(general))),
    })];
  })),
]));

export const normalizeHex = value => (
  typeof value === 'string' && /^#[\da-f]{6}$/i.test(value.trim()) ? value.trim().toLowerCase() : null
);

const whiteShades = new Set(['#d2d7ee', '#d7e5ec', '#ded9d1', '#ddd6be', '#ded9e3', '#faf6ee', '#eee3ce']);
const neutralMetal = new Set(['#bac6dc', '#c0c9e6', '#a4a9bd', '#cec8b6']);
const radiantShades = new Set(['#55e8ee', '#e190cd', '#c5ed76']);

function boundedHue(hue) {
  if (hue < 13 || hue >= 347) return '红色';
  if (hue < 43) return '橙色';
  if (hue < 66) return '黄色';
  if (hue < 163) return '绿色';
  if (hue < 198) return '青色';
  if (hue < 253) return '蓝色';
  if (hue < 291) return '紫色';
  return '粉色';
}

function describeColor(field, hex) {
  const [red, green, blue] = hex.slice(1).match(/../g).map(channel => parseInt(channel, 16) / 255);
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const chroma = max - min;
  const lightness = (max + min) / 2;
  const hue = chroma === 0 ? 0 : ((max === red ? (green - blue) / chroma :
    max === green ? (blue - red) / chroma + 2 : (red - green) / chroma + 4) * 60 + 360) % 360;
  const pigment = boundedHue(hue);
  const isWhite = whiteShades.has(hex) || (min >= .85 && chroma <= .11);
  const isBlack = max <= .15 || (lightness < .25 && chroma <= .11);
  const isSilver = neutralMetal.has(hex) || hex === '#d2d7ee';
  const nearGray = chroma <= .075 || neutralMetal.has(hex);
  const naturalSkin = (hue >= 4 && hue <= 52 && lightness >= .17 && chroma < .67);
  const isBrown = !nearGray && !isWhite && !isBlack && lightness < .52 && ['红色', '橙色', '黄色'].includes(pigment);
  const colorName = isWhite ? '白色' : isBlack ? '黑色' : nearGray ? '灰色' : isBrown ? '棕色' : pigment;
  const specific = new Set([colorName, isWhite || lightness >= .70 ? '浅色' : isBlack || lightness <= .37 ? '深色' : '中色']);
  specific.add(nearGray || isWhite ? '低饱和' : chroma >= .52 ? '高饱和' : chroma <= .23 ? '低饱和' : '中饱和');
  if (lightness >= .85 || isWhite) specific.add('极浅色');
  if (lightness <= .2 || isBlack) specific.add('极深色');
  if (specific.has('低饱和') && !isBlack && !isWhite) specific.add('灰调');
  if (isSilver) specific.add('银色');
  if (isBrown) specific.add(pigment);
  if (!nearGray && !isWhite && !isBlack) specific.add(hue >= 65 && hue < 291 ? '冷色' : '暖色');
  else specific.add('中性色');
  if (!nearGray && !isWhite && lightness > .65 && pigment === '红色') specific.add('粉色');
  if (hue >= 37 && hue < 60 && !nearGray && !isWhite && lightness >= .5) specific.add('金色');
  if (field === 'skinColor' && naturalSkin && !isWhite) specific.add('自然肤色');
  const general = new Set();
  if (field === 'skinColor') {
    if (!naturalSkin || isSilver) {
      general.add('奇异');
      if (isSilver) general.add('机械');
      if (['蓝色', '青色', '紫色', '绿色'].includes(colorName)) general.add('异色');
    } else {
      general.add('常规');
      general.add('自然');
    }
  }
  if (field === 'hairColor' && (isWhite || isBlack || isBrown || specific.has('金色'))) general.add('常规');
  if (field === 'irisColor' && ['蓝色', '灰色', '棕色', '绿色'].includes(colorName)) general.add('常规');
  if (radiantShades.has(hex) || (chroma >= .72 && lightness >= .41 && lightness <= .79)) {
    specific.add('亮色');
    general.add('霓虹');
    if (field === 'hairColor' || field === 'irisColor') general.add('奇异');
  }
  if (specific.has('金色') || isSilver) general.add('金属感');
  if (specific.has('浅色')) general.add('柔和');
  if (specific.has('深色')) general.add('沉稳');
  if (specific.has('浅色') && !isWhite && chroma > .13 && chroma < .46) general.add('粉彩');
  if (specific.has('灰调') && lightness >= .38 && lightness <= .76) general.add('雾感');
  if (specific.has('高饱和') && lightness >= .38) general.add('明艳');
  if (specific.has('粉色') && specific.has('浅色')) general.add('浪漫');
  if (!general.size) general.add('百搭');
  return { specific: [...specific], general: inherited([...general]) };
}

const emptyTags = Object.freeze({ specific: Object.freeze([]), general: Object.freeze([]) });

export function partTags(field, value) {
  if (Object.hasOwn(colorFields, field)) {
    const color = normalizeHex(value);
    return color ? describeColor(field, color) : emptyTags;
  }
  return Object.hasOwn(knownTags, field) && Object.hasOwn(knownTags[field], value) ? knownTags[field][value] : emptyTags;
}

const aliases = {
  presentation: { 男: '男性', 女: '女性', 男性化: '男性', 女性化: '女性' },
  rig: { 人族: '人类', 人: '人类', 妖怪: '妖族', 机械族: '机械', 外星族: '外星人' },
  age: { 年轻人: '青年', 老人: '老年', 成人: '成年' },
  eyes: { 大眼: '大', 大眼睛: '大', 窄眼: '窄' },
  general: { 日常风: '日常', 西方奇幻: '西幻', 玄幻: '奇幻', 科幻: '科技', 赛博朋克: '赛博', 皇室: '王室', 老师: '教师' },
  beard: { 无胡须: '无', 无胡子: '无' },
};
const colorAliases = { 白: '白色', 银白: '白色', 青: '青色', 淡色: '浅色', 浅: '浅色', 深: '深色' };

const allFieldTags = Object.fromEntries(Object.entries(taggedOptions).map(([field, options]) => {
  const specific = new Set();
  const general = new Set();
  for (const value of Object.keys(options)) {
    const tags = partTags(field, value);
    tags.specific.forEach(tag => specific.add(tag));
    tags.general.forEach(tag => general.add(tag));
  }
  return [field, Object.freeze({ specific: Object.freeze([...specific]), general: Object.freeze([...general]) })];
}));
const featuredGeneral = ['常规', '奇异', '西幻', '古风', '魔法', '科技', '日常', '少女', '少男', '昂贵', '贵族', '公主', '骑士'];
const allGeneral = [...new Set([...featuredGeneral, ...Object.values(allFieldTags).flatMap(tags => tags.general)])];

export function availableTags(field) {
  if (field === 'general') return { specific: [], general: allGeneral.slice() };
  return Object.hasOwn(allFieldTags, field) ? allFieldTags[field] : emptyTags;
}

export function canonicalTag(field, value) {
  if (typeof value !== 'string') return null;
  const term = value.normalize('NFKC').trim();
  const dictionary = Object.hasOwn(aliases, field) ? aliases[field] : {};
  const tag = (Object.hasOwn(dictionary, term) && dictionary[term]) ||
    (Object.hasOwn(aliases.general, term) && aliases.general[term]) ||
    (Object.hasOwn(colorFields, field) && Object.hasOwn(colorAliases, term) && colorAliases[term]) || term;
  const { specific, general } = availableTags(field);
  return specific.includes(tag) || general.includes(tag) ? tag : null;
}

export function optionValue(config, field) {
  if (field === 'backgroundMode') return config.background?.mode;
  if (field === 'backgroundColor') return config.background?.color;
  if (Object.hasOwn(colorFields, field)) return config.colors?.[colorFields[field]];
  return config[field];
}

/** Read tags from a complete avatar configuration, including custom HEX colors. */
export function avatarTags(config) {
  const parts = Object.fromEntries(Object.keys(randomFields).map(field => [field, partTags(field, optionValue(config, field))]));
  const general = new Set(Object.values(parts).flatMap(tags => tags.general));
  if (general.has('奇异')) general.delete('常规');
  else general.add('常规');
  return { parts, general: [...general] };
}
