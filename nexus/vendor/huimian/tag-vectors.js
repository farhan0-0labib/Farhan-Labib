import { presets } from './catalog.js';
import { affinityOutfits } from './affinity-outfits.js';
import { calibrateAffinity } from './affinity-calibration.js';
import { availableTags, canonicalTag, colorFields, normalizeHex, optionValue, partTags, randomFields, taggedOptions } from './part-tags.js';

// Each axis has an independent weight. The signed values describe which side
// of an axis a tag occupies. Zero means this axis does not describe the tag.
const axes = [
  ['feminine', '女性风格', 2.2, [1, '女性 少女 公主'], [.72, '女王 御姐 柔美 温婉 甜美 beard:无 beard:洁净下巴'], [.35, '秀气 浪漫'], [-.7, '硬朗 粗犷 国王 绅士 beard:胡茬 beard:八字 beard:山羊胡'], [-1, '男性 少男 王子 beard:络腮 beard:长髯']],
  ['youth', '年轻感', 1.55, [1, '青年 少女 少男 青春 少年感 青涩'], [.76, '公主 学生 娃娃脸 元气 beard:无 beard:洁净下巴'], [.45, '可爱 俏皮'], [-.48, '成年 成熟 御姐 沉稳'], [-1, '老年 长者 沧桑 beard:长髯']],
  ['wealth', '贫富', 2.15, [1, '昂贵 贵族 王室 公主 王子 国王 女王'], [.7, '豪华 珠宝感 晚宴 绅士'], [.43, '华丽 金属感'], [-.48, '平民 朴素 collar:补缀'], [-1, '贫民 乞丐 collar:旧布']],
  ['court', '宫廷感', 1.9, [1, '宫廷 王室 公主 王子 国王 女王'], [.8, '贵族 礼仪 headwear:冠 headwear:低冠'], [.45, '晚宴 绅士'], [-.45, '日常 居家 工装 街头'], [-1, '流浪 乞丐 贫民']],
  ['ornament', '装饰繁简', 1.12, [1, '华丽 珠宝感 headwear:水晶'], [.64, '昂贵 王室 公主 晚宴 精致 刺绣'], [.35, '甜美 浪漫'], [-.55, '低调 headwear:无 earrings:无'], [-1, '极简 朴素 留白']],
  ['fantasy', '奇幻', 1.65, [1, '奇幻 西幻 仙侠 神话 志怪 暗黑奇幻'], [.75, '魔法 魔女 巫师 魔法学院 神性 精灵风'], [.55, '公主 骑士 妖异'], [-.55, '常规 日常'], [-1, '现实 居家 平民']],
  ['magic', '魔法', 1.9, [1, '魔法 魔女 巫师 魔法学院 markings:法印 markings:符文'], [.72, '神圣 妖异 灵异 仙侠 神性 修士 星象'], [.45, '奇幻 志怪'], [-.45, '现实'], [-.78, '实验室 人造体 科学家']],
  ['technology', '科技', 1.8, [1, '科技 机械 赛博 人造体 科学家 实验室 宇航员'], [.73, '未来 工程师 机能 太空'], [.48, '蒸汽朋克'], [-.55, '古风 和风 仙侠'], [-.76, '中世纪 原始感']],
  ['unusual', '奇异程度', 1.63, [1, '奇异 非人感 异星 异色 亚人'], [.7, '魔族 志怪 人造体 妖异 兽系'], [.35, '神性 无年龄设定'], [-.6, '常规 百搭'], [-1, '现实']],
  ['tradition', '传统与现代', .94, [1, '古风 复古 老派 中世纪 和风'], [.62, '仙侠 修士 宫廷 传统'], [-.58, '都市 街头'], [-1, '未来 赛博 太空 科技']],
  ['eastWest', '东方与西方风格', 1.17, [1, '东方 古风 仙侠 和风 志怪 修士'], [.67, 'headwear:簪 collar:交领 collar:盘扣 collar:和式'], [-.66, '骑士 精灵风'], [-1, '西幻 中世纪']],
  ['lightDark', '光明与黑暗', 1.42, [1, '神圣 天使 神性'], [.59, '纯净 梦幻 星象'], [-.75, '暗黑奇幻 哥特 忧郁'], [-1, '黑暗 魔族 亡灵 魅魔 吸血鬼']],
  ['tenderness', '柔和与锋利', 1.24, [1, '温柔 温和 柔美 温婉 柔和'], [.68, '甜美 可爱 少女 亲和'], [.43, '公主 beard:无 beard:洁净下巴'], [-.62, '冷峻 硬朗 粗犷 face:棱角'], [-1, '锋利 野性 惊悚']],
  ['mood', '活泼与冷峻', 1.04, [1, '活泼 元气 俏皮 甜美'], [.7, '亲和 邻家 可爱'], [.42, '少女 青春'], [-.6, '冷峻 沉稳 克制'], [-1, '清冷 忧郁 倦感 慵懒']],
  ['nature', '自然与人造', 1.08, [1, '自然 森林 户外 精灵风'], [.64, '兽系 猎手 水生 海洋'], [-.53, '都市 工坊'], [-1, '人造体 机械 赛博']],
  ['combat', '战斗倾向', 1.1, [1, '战斗 骑士 军装 军官'], [.69, '冒险 猎手 叛逆 装甲'], [.47, '英气 硬朗'], [-.65, '居家 温柔'], [-.87, '亲和 温和']],
  ['formality', '正式程度', .88, [1, '礼仪 宫廷 晚宴 商务 绅士'], [.65, '职业 教师 干练 公主 王子'], [-.55, '日常 街头'], [-1, '居家 流浪']],
  ['work', '职业与学院', .92, [1, '职业 学术 学校 校园 学生 科学家 教师 医生'], [.72, '商务 工程师 实验室 厨师 魔法学院'], [-.68, '隐士 流浪 乞丐'], [-.9, '居家']],
  ['travel', '旅行与定居', .85, [1, '冒险 旅人 航海 海盗 流浪'], [.68, '户外 乞丐 猎手'], [-.62, '商务 宫廷 校园'], [-1, '居家']],
  ['beast', '动物特征', 1.12, [1, '兽系 亚人 猫系 狐系 兔系 狼系 熊系 鸟系 龙系'], [.67, '野性 哥布林'], [-.64, '人造体 机械'], [-1, '人类 现实']],
  ['aquatic', '水生特征', .68, [1, '水生 海洋 潜水'], [.68, '航海 龙系 ears:鳍耳 backwear:鳍翼'], [-.62, '森林'], [-1, '沙漠']],
  ['cosmic', '太空与星象', .78, [1, '太空 异星 宇航员 星象'], [.64, '梦幻'], [-.54, '日常 居家']],
  ['mystery', '神秘感', .95, [1, '神秘 灵异 隐士'], [.68, '魔女 暗黑奇幻 志怪 魔术师 化装舞会'], [.46, '忧郁 清冷'], [-.7, '清爽 亲和 邻家']],
  ['colorLight', '色彩明度', .93, [1, '极浅色 白色'], [.73, '浅色 柔和 粉彩'], [.33, '亮色'], [-.73, '深色 沉稳'], [-1, '极深色 黑色']],
  ['colorWarm', '色彩冷暖', .72, [1, '暖色 橙色 红色'], [.66, '黄色 金色 棕色'], [-.66, '紫色 银色'], [-1, '冷色 蓝色 青色']],
  ['colorHue', '色相倾向', .65, [1, '红色 粉色 紫色'], [.47, '橙色'], [-.53, '青色 蓝色'], [-1, '绿色']],
  ['saturation', '色彩饱和度', .76, [1, '高饱和 霓虹 明艳'], [.62, '亮色'], [-.66, '灰调 雾感 粉彩'], [-1, '低饱和']],
  ['metal', '金属与柔性材质', .65, [1, '金属感 银色 金色 金属 装甲'], [.54, '珠宝感 水晶'], [-.55, '布艺 柔织物 针织'], [-1, '绒毛 旧布']],
  ['shape', '轮廓棱角', .85, [1, '棱角 尖 尖下巴 方下颌 多切面'], [.7, '锋利 格栅'], [-.63, '柔和 弧形眉'], [-1, '圆 圆润 圆下巴 圆鼻头 圆耳 圆眼']],
  ['featureLength', '部件长短', .62, [1, '长 长发 披肩发 细长 长垂眉'], [.6, '垂坠 外展'], [-.57, '短刘海'], [-1, '短 短发 矮帽 齐下巴']],
  ['featureSize', '部件大小', .61, [1, '大 宽 粗 饱满 宽颌'], [.54, '发量多 蓬松'], [-.55, '窄 贴耳'], [-1, '小 细']],
  ['visibility', '显露与遮盖', .63, [1, '露额 露脸 素面 无底色'], [.66, '透明'], [-.68, '面帘 兜帽 包覆'], [-1, '遮面 密封']],
  ['arrangement', '形态对称性', .56, [1, '对称 一对 双眼 中分'], [.55, '平 直'], [-.57, '偏分 侧分 侧辫'], [-1, '不对称 单眼 独眼']],
  ['lightEffect', '发光感', .66, [1, '发光 霓虹 幽光 放射纹'], [.58, '星象 梦幻'], [-.56, '哑光 低调']],
  ['retroFuturism', '复古科技风格', .69, [1, '蒸汽朋克'], [.59, '工坊 复古 工程师'], [-.76, '赛博 太空']],
  ['weathered', '整洁与磨损', .82, [1, '清爽 beard:无 beard:洁净下巴'], [.64, '利落 礼仪 干练'], [-.62, '沧桑 伤疤 疤痕 胡茬'], [-1, '旧布 倦感 补缀']],
  ['royalSoftness', '典礼中的柔美风格', 1.75, [1, '公主'], [.85, '少女'], [.61, '贵族 王室'], [.38, '甜美 晚宴 温婉'], [-.7, '粗犷 beard:络腮 beard:长髯'], [-1, '乞丐 贫民']],
  ['ritual', '祭仪与信仰', .99, [1, '圣职 神圣 巫女 祈福'], [.63, '礼仪 民俗 修士 神性'], [-.62, '街头 朋克 叛逆']],
  ['care', '照料与疗愈', 1.13, [1, '医疗 医生 collar:听诊器 eyewear:口罩'], [.68, '温和 亲和 温柔'], [-.58, '战斗 野性'], [-.88, '惊悚 海盗']],
  ['craft', '手作与工艺', .91, [1, '手作 工坊'], [.73, '园艺 刺绣 工程师 工装 蒸汽朋克'], [.38, '传统 民俗'], [-.7, '极简 人造体']],
  ['aviation', '飞行与航天', 1.06, [1, '航空 宇航员 backwear:机械翼 eyewear:风镜'], [.64, '太空 机能'], [-.84, '潜水']],
  ['movement', '竞速与运动', .83, [1, '竞速 运动'], [.68, '冒险 航空 机能 活泼'], [-.6, '礼仪 端庄'], [-.82, '居家 克制']],
  ['maritime', '港口与远洋', .92, [1, '航海 海盗 港口 海洋'], [.7, '潜水 水生 旅人'], [-1, '沙漠']],
  ['performance', '表演与表达', .89, [1, '演艺 偶像 摇滚 魔术师'], [.65, '化装舞会 叛逆 华丽 文艺'], [-.7, '隐士 克制 极简']],
  ['investigation', '观察与探秘', .96, [1, '侦探 隐秘'], [.68, '神秘 学术 都市 克制'], [.41, '复古 夜行'], [-.56, '居家 元气']],
  ['survival', '生存与防护', .92, [1, '废土 防护'], [.68, '旅人 沙漠 沧桑 机能'], [.42, '战斗 户外'], [-.71, '昂贵 宫廷 晚宴']],
  ['folklore', '民俗风情', .93, [1, '民俗 巫女 志怪 和风'], [.66, '祈福 复古 传统 温暖'], [-.78, '赛博 未来']],
  ['uncanny', '怪谈氛围', .96, [1, '怪谈 亡灵 惊悚 灵异'], [.68, '人偶 夜行 神秘 幽光'], [-.68, '自然 亲和 可爱'], [-.91, '常规 邻家']],
  ['gardening', '植物与园艺', .91, [1, '园艺 自然 森林'], [.72, '精灵风 灵动 earrings:叶形 headwear:花饰'], [-.71, '机械 人造体']],
];

export const affinityDimensions = Object.freeze(axes.map(([id, label, weight]) => Object.freeze({ id, label, weight })));
const { length: dimensionCount } = affinityDimensions;
const weights = affinityDimensions.map(({ weight }) => weight);
const emptyVector = Object.freeze(Array(dimensionCount).fill(0));
const vectorFor = values => Array.from({ length: dimensionCount }, (_, index) => values(index));

const catalogTags = new Map(Object.keys(randomFields).map(field => [field, new Set(availableTags(field).specific)]));
const generalTags = new Set(availableTags('general').general);
function keysFor(field, { specific, general }) {
  return [...specific.map(tag => field + ':' + tag), ...general];
}

const seeds = new Map();
axes.forEach(([, , , ...groups], index) => {
  for (const [value, labels] of groups) {
    for (const label of labels.split(' ')) {
      const vector = seeds.get(label) ?? [...emptyVector];
      vector[index] = value;
      seeds.set(label, vector);
    }
  }
});

function mergeVectors(vectors) {
  return vectorFor(index => {
    let positive = 0;
    let negative = 0;
    for (const vector of vectors) {
      const trait = vector[index];
      positive = Math.max(positive, trait);
      negative = Math.min(negative, trait);
    }
    return positive + negative;
  });
}

// Specific terms often describe material or geometry. Infer missing axes from
// the other tags on the options that actually carry the term.
const defaults = new Map();
const contexts = new Map();
for (const [field, choices] of Object.entries(taggedOptions)) {
  for (const value of Object.keys(choices)) {
    const keys = keysFor(field, partTags(field, value));
    const profiles = keys.map(key => seeds.get(key) ?? seeds.get(key.split(':').at(-1))).filter(Boolean);
    if (!profiles.length) continue;
    const merged = mergeVectors(profiles);
    for (const key of keys) {
      const instances = contexts.get(key) ?? [];
      instances.push(merged);
      contexts.set(key, instances);
    }
  }
}
for (const [key, profiles] of contexts) {
  const strength = key.includes(':') ? .6 : .78;
  defaults.set(key, vectorFor(index =>
    strength * profiles.reduce((sum, profile) => sum + profile[index], 0) / profiles.length,
  ));
}

const priors = new Map();
function priorTag(key) {
  if (priors.has(key)) return priors.get(key);
  const reference = seeds.get(key) ?? seeds.get(key.split(':').at(-1)) ?? emptyVector;
  const context = defaults.get(key) ?? emptyVector;
  const hasSeed = reference.some(Boolean);
  const profile = Object.freeze(vectorFor(index => reference[index] || context[index] * (hasSeed ? .28 : 1)));
  priors.set(key, profile);
  return profile;
}

function keyFor(reference) {
  const field = typeof reference === 'string' ? 'general' : reference?.field ?? 'general';
  const value = typeof reference === 'string' ? reference : reference?.tag;
  const tag = canonicalTag(field, value);
  if (!tag) return null;
  if (catalogTags.get(field)?.has(tag)) return field + ':' + tag;
  return generalTags.has(tag) ? tag : null;
}

function dot(a, b) {
  return a.reduce((sum, value, index) => sum + weights[index] * (value * b[index]), 0);
}

function unit(vector) {
  const length = Math.sqrt(dot(vector, vector));
  return length > 1e-10 ? vector.map(value => value / length) : emptyVector;
}

function combinePart(field, { specific, general }, profileFor) {
  const generalVector = mergeVectors(general.map(profileFor));
  const specificVector = mergeVectors(specific.map(tag => profileFor(field + ':' + tag)));
  return vectorFor(index => {
    const visible = generalVector[index];
    const detail = specificVector[index] * .86;
    return Math.max(0, visible, detail) + Math.min(0, visible, detail);
  });
}

const exemptFields = new Set(['age', 'presentation', 'skinColor', 'backgroundMode']);
const identityFields = new Set(['age', 'presentation', 'rig']);
const fixedDimensions = new Set([
  'feminine', 'youth', 'colorLight', 'colorWarm', 'colorHue', 'saturation', 'shape', 'featureLength',
  'featureSize', 'visibility', 'arrangement',
]);
const paletteDimensions = new Set(['fantasy', 'technology', 'metal', 'lightDark', 'lightEffect', 'cosmic', 'unusual']);
const clamp = value => Math.max(-1, Math.min(1, value));

function cueScale(field, dimension) {
  if (exemptFields.has(field) || fixedDimensions.has(dimension)) return 0;
  if (Object.hasOwn(colorFields, field)) return paletteDimensions.has(dimension) ? .68 : 0;
  return field === 'rig' ? .56 : 1;
}

function calibratedVector(base, evidence, field, rate) {
  if (!evidence) return base;
  return vectorFor(i => clamp(base[i] + evidence[i] * rate *
    cueScale(field, affinityDimensions[i].id) * (1 - .66 * Math.abs(base[i]))));
}

const defaultSamples = [
  ...presets.map(({ group, traits, config }) => ({
    group, traits, weight: traits.length ? 1 : .75,
    choices: Object.fromEntries(Object.keys(randomFields).map(field => [field, optionValue(config, field)])),
  })),
  ...affinityOutfits,
];

/** Build the same scorer with a different set of annotated combinations if needed. */
export function createAffinityModel(samples = defaultSamples) {
  const evidence = calibrateAffinity(samples, dimensionCount, priorTag,
    (field, value) => combinePart(field, partTags(field, value), priorTag));
  const tagProfiles = new Map();
  const partProfiles = new Map();
  const scopedField = key => key.includes(':') ? key.slice(0, key.indexOf(':')) : '';
  const profileFor = key => {
    if (!tagProfiles.has(key)) {
      const profile = calibratedVector(priorTag(key), evidence.tags.get(key), scopedField(key), .85);
      tagProfiles.set(key, Object.freeze(profile));
    }
    return tagProfiles.get(key);
  };

  /** Read a general tag string or a scoped reference such as { field: 'beard', tag: '无' }. */
  function tagVector(reference) {
    const key = keyFor(reference);
    return key ? profileFor(key) : null;
  }

  /** Pairwise weighted cosine on a scale from -100 to +100. */
  function tagAffinity(first, second) {
    const a = tagVector(first);
    const b = tagVector(second);
    return a && b ? 100 * clamp(dot(unit(a), unit(b))) : 0;
  }

  function partVector(field, value) {
    if (Object.hasOwn(colorFields, field)) value = normalizeHex(value);
    const key = field + ':' + value;
    if (partProfiles.has(key)) return partProfiles.get(key);
    const labels = partTags(field, value);
    const base = combinePart(field, labels, priorTag);
    const inherited = combinePart(field, labels, profileFor);
    const prior = vectorFor(i => base[i] + (inherited[i] - base[i]) * .3 * cueScale(field, affinityDimensions[i].id));
    const profile = Object.freeze(calibratedVector(prior, evidence.parts.get(key), field, 1.35));
    if (Object.hasOwn(taggedOptions[field] ?? {}, value)) partProfiles.set(key, profile);
    return profile;
  }

  function createAffinityScorer(references) {
    const resolved = references.flatMap(reference => {
      const field = typeof reference === 'object' ? reference.field : '';
      if (Object.hasOwn(randomFields, field) && reference.value != null) {
        const value = Object.hasOwn(colorFields, field) ? normalizeHex(reference.value) : reference.value;
        if (!value || (!Object.hasOwn(colorFields, field) && !Object.hasOwn(taggedOptions[field], value))) return [];
        return [{ key: 'choice:' + field + ':' + value, field, weight: reference.weight, vector: partVector(field, value) }];
      }
      const key = keyFor(reference);
      return key ? [{ key, field: scopedField(key), weight: reference.weight, vector: profileFor(key) }] : [];
    });
    const unique = new Map();
    for (const anchor of resolved) if (!unique.has(anchor.key)) unique.set(anchor.key, anchor);
    const anchors = [...unique.values()];
    const profiles = anchors.map(({ key, field, vector, weight }) => {
      let profile = unit(vector);
      // A selected identity anchors later choices, while explicit identity
      // tags remain influential alongside the user's other hit labels.
      if (anchors.length > 1 && identityFields.has(field)) profile = profile.map(value => value * .45);
      const anchorWeight = Number.isFinite(weight) && weight > 0 ? weight : 1;
      return { profile, weight: anchorWeight };
    });
    const query = unit(vectorFor(index => profiles.reduce((sum, { profile, weight }) =>
      sum + profile[index] * weight, 0)));
    if (query === emptyVector) return null;
    const scores = new Map();
    return (field, value) => {
      const key = field + ':' + value;
      if (!scores.has(key)) scores.set(key, clamp(dot(query, unit(partVector(field, value)))));
      return scores.get(key);
    };
  }

  return Object.freeze({ tagVector, tagAffinity, partVector, createAffinityScorer });
}

export const { tagVector, tagAffinity, partVector, createAffinityScorer } = createAffinityModel();
