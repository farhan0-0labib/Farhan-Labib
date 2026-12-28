import { buildRecipes, presetGroups } from './recipes.js';
import { buildExpandedRecipes } from './recipes-expansion.js';
import { expansionParts } from './expansion-parts.js';

export { presetGroups };

function options(entries) {
  return Object.freeze(Object.fromEntries(entries.split('|').map(entry => entry.split(':'))));
}

const baseLooks = {
  presentation: options('feminine:女性|masculine:男性|neutral:中性'),
  rig: options('human:人类|elf:精灵|skull:骷髅|demon:魔物|yokai:妖族|beast:兽人|divine:神族|mechanical:机械|alien:外星人'),
  age: options('youth:青年|adult:成年|elder:老年|none:不适用'),
  face: options('oval:鹅蛋脸|round:圆脸|heart:心形脸|diamond:菱形脸|square:方下颌|long:长脸|inverted:倒三角脸|angular:折面下颌'),
  ears: options('human:圆耳|point:尖耳|long:长尖耳|cat:猫耳|fox:狐耳|wolf:狼耳|rabbit:兔耳|bear:熊耳|fin:鳍翼耳|servo:机械耳|none:无'),
  hair: options('side:侧分长发|cascade:叠刘海长辫|bob:齐刘海短发|flips:翻卷短发|pony:高马尾|waves:波浪长发|bun:古式束发|crop:利落短发|curtain:中分长发|braid:侧辫|spikes:碎刺短发|recede:后梳短发|bald:光头'),
  brows: options('soft:柔和弯眉|straight:平眉|angle:挑眉|stern:剑眉|thick:浓眉|elder:长眉|none:无'),
  eyes: options('almond:杏眼|round:圆眼|up:上挑眼|narrow:细长眼|smile:笑眼|sleepy:半睁眼|slit:竖瞳眼|star:星瞳眼|opal:双色宝石眼|glow:幽光眼|radiant:辉光神瞳|optic:机械虹膜|sensor:双眼感测器|scan:一体光屏|cyclops:独眼|triad:三眼|asym:异形偏眼|compound:晶格复眼|hollow:空眼窝'),
  nose: options('soft:小鼻尖|point:尖鼻|straight:直鼻|hook:鹰钩鼻|round:圆鼻|snub:宽短鼻|muzzle:兽鼻|vent:散热鼻板|gills:双裂鼻孔|beak:小喙|bone:骨鼻孔'),
  mouth: options('smile:浅笑|neutral:平唇|grin:露齿笑|pout:抿嘴|sad:撇嘴|fang:尖牙|tusks:外露獠牙|stitch:缝线嘴|seam:发声格栅|split:双瓣口|beakline:喙下缘|teeth:骨齿'),
  beard: options('none:无|stubble:短胡茬|moustache:八字胡|goatee:山羊胡|full:络腮胡|sage:长髯'),
  earrings: options('none:无|leaf:叶形耳坠|hoop:圆环耳饰|stud:宝石耳钉|chain:流苏耳饰|stardrop:星坠长链'),
  headwear: options('none:无|moon:月牙发夹|bow:蝴蝶结|beret:宝石礼帽|plume:羽纹发饰|witch:宽檐尖帽|wizard:旧尖帽|pin:玉簪|horns:短角|hood:兜帽|circlet:额冠|helmet:骑士护额|dragon:龙角|antlers:鹿角|antennae:外星触角|halo:薄金光环|aureole:日轮神冕|crown:宝石王冠|tiara:水晶冠|topper:魔术高帽|goggles:工坊护目镜|officer:军官檐帽|pirate:海盗三角帽|bandana:绑带头巾|chef:厨师帽|seal:镇魂符|astronaut:航天头盔'),
  collar: options('none:无衣领|forest:林纹高领|starcoat:刺绣礼服|cravat:褶皱礼领|sailor:水手领|cloak:斗篷领|armor:板甲护颈|robed:古式交领|linen:浅色交领|knit:针织立领|leather:皮革立领|kimono:和式衣领|tee:圆领|royal:王室披肩|gown:宫廷裙装|tux:燕尾礼领|vest:西装马甲|academy:学院制服|lab:实验白袍|medic:白袍与听诊器|rags:补缀围巾|work:工装背带|street:拉链机能衣|cyber:发光科技甲|space:航天密封领|divine:圣辉祭袍|hunter:猎手披襟|oriental:立领盘扣|marshal:军礼制服|chef:主厨双排扣|relic:亡者绷带'),
  markings: options('none:无|freckles:雀斑|fox:狐火面纹|scar:眼角疤痕|rune:额间咒印|blush:腮红|whiskers:兽纹须痕|scales:鳞纹|celestial:额间星徽|circuit:机体接缝|chassis:分片装甲|pixels:发光触点|biolume:生物荧纹|stitches:拼合缝线|dusk:倦容|warpaint:猎手涂纹'),
  eyewear: options('none:无|round:圆框眼镜|thin:细方框眼镜|monocle:单片链镜|lab:透明风镜|visor:全息目镜|mask:假面|medical:医用口罩|patch:皮革眼罩|veil:薄纱面帘'),
  backwear: options('none:无|feather:白羽翼|seraph:六翼|bat:蝠翼|insect:蝶翼|fins:鳍帆|drones:悬浮机翼'),
};

export const looks = Object.freeze(Object.fromEntries(Object.entries(baseLooks).map(([field, values]) => [
  field, expansionParts[field] ? Object.freeze({
    ...values,
    ...Object.fromEntries(Object.entries(expansionParts[field]).map(([id, [label]]) => [id, label])),
  }) : values,
])));

export const palettes = Object.freeze({
  skin: options('#ffd7c7:蜜桃|#f6c6a9:杏色|#e5ac85:暖沙|#c98768:焦糖|#9c5e51:红棕|#6f4547:深棕|#9ebec5:雾青|#b46a79:赤莓|#d6bee3:淡紫|#eee3ce:象牙|#cec8b6:灰骨|#7ea681:苔绿|#748e66:橄榄绿|#a1ae93:灰荫|#bac6dc:钛银|#d7e5ec:瓷白|#857cb9:星云紫|#497d8d:深海蓝|#784939:胡桃|#aa7154:赤土|#71b1ae:海沫青|#72527f:黛薰紫'),
  hair: options('#9b78cf:月雾紫|#363346:墨黑|#784f55:可可棕|#dca585:铜金|#d2d7ee:银白|#d479a2:莓粉|#487d73:松绿|#6279c3:钴蓝|#a54665:绛红|#ead0a0:蜂蜜金|#fff9e8:奶油白|#4f627d:墨海蓝|#a75645:红栗|#568c94:孔雀青'),
  iris: options('#54c6a2:翠绿|#88aadf:晴蓝|#b395e0:紫晶|#d7904f:琥珀|#d75b6d:朱红|#8f5c52:茶棕|#a5e5e9:冰蓝|#a9a0b2:烟灰|#55e8ee:霓虹青|#e190cd:镭射粉|#c5ed76:荧光绿|#ffeea8:日轮金|#7989aa:雨蓝|#83a267:苔玉|#cf7b9b:蔷薇|#eea864:暖珀'),
  cloth: options('#366364:松石|#454068:暮紫|#31405e:海军蓝|#79576e:莓紫|#a4a9bd:银灰|#769697:黛绿|#b6a48e:烟砂|#824455:胭脂|#ded9d1:月白|#4e4b59:炭灰|#172a3d:深港蓝|#436449:常青|#b66950:赤陶|#bfc8df:霞灰'),
  accent: options('#ebc77e:香槟金|#c0c9e6:亮银|#8ed0ba:薄荷玉|#e493a6:莓珊瑚|#ac8ce3:紫水晶|#eeae88:蜜橘|#bc825d:红铜|#fff4d9:珠白|#5fcbc6:琉璃青|#f16384:亮蔷薇'),
  background: options('#30244a:夜紫|#4f3362:暮云|#795670:雾莓|#263c4f:深蓝|#304c53:山青|#75414e:暮红|#ced1ed:浅雾|#e6c8c0:桃粉|#ddd6be:麦白|#262636:深灰|#91ada5:雾松绿|#e2bda4:日落砂|#768aa7:雨城蓝'),
});

export const colorThemes = Object.freeze([
  Object.freeze({ id: 'moonlight', label: '月下微光', colors: Object.freeze({ skin: '#d6bee3', hair: '#9b78cf', iris: '#a5e5e9', cloth: '#454068', accent: '#c0c9e6' }), background: '#30244a' }),
  Object.freeze({ id: 'sakura', label: '樱花信笺', colors: Object.freeze({ skin: '#f6c6a9', hair: '#d479a2', iris: '#b395e0', cloth: '#79576e', accent: '#e493a6' }), background: '#66465f' }),
  Object.freeze({ id: 'forest', label: '深林来信', colors: Object.freeze({ skin: '#ffd7c7', hair: '#487d73', iris: '#54c6a2', cloth: '#366364', accent: '#8ed0ba' }), background: '#304c53' }),
  Object.freeze({ id: 'ember', label: '赤焰晚霞', colors: Object.freeze({ skin: '#b46a79', hair: '#a54665', iris: '#d7904f', cloth: '#824455', accent: '#eeae88' }), background: '#573541' }),
  Object.freeze({ id: 'starlit', label: '星雪晴空', colors: Object.freeze({ skin: '#eee3ce', hair: '#d2d7ee', iris: '#88aadf', cloth: '#4e4b59', accent: '#ebc77e' }), background: '#34415c' }),
  Object.freeze({ id: 'honey', label: '蜂蜜故事', colors: Object.freeze({ skin: '#f6c6a9', hair: '#ead0a0', iris: '#d7904f', cloth: '#79576e', accent: '#ebc77e' }), background: '#664c4c' }),
]);

const common = {
  presentation: 'feminine', rig: 'elf', age: 'youth', face: 'heart', ears: 'long',
  hair: 'side', brows: 'soft', eyes: 'up', nose: 'soft', mouth: 'smile',
  beard: 'none', earrings: 'leaf', headwear: 'moon', collar: 'forest', markings: 'none', eyewear: 'none', backwear: 'none',
};

const baseColors = {
  skin: '#ffd7c7', hair: '#9b78cf', iris: '#54c6a2', cloth: '#366364', accent: '#ebc77e',
};

const legacyIndex = {
  atelier: ['fantasy', '见习生 学徒 魔法学院'],
  'moon-elf': ['fantasy', '月精灵 森林 游侠'],
  spring: ['daily', '少女 校园'],
  witch: ['fantasy', '魔女 女巫 法师'],
  knight: ['court', '骑士 剑士 圣骑士'],
  sage: ['east', '古武 老者 武侠 宗师'],
  bone: ['horror', '骷髅 亡灵 死灵'],
  demon: ['horror', '魔物 恶魔 魔族'],
  fox: ['east', '狐火 妖怪 妖精 狐妖 妖狐 九尾'],
  haggard: ['horror', '老巫婆 沼泽 女巫'],
  cultivator: ['east', '修士 修仙 道士'],
  grandpa: ['daily', '老爷爷 老人 店主 平民'],
  frost: ['fantasy', '冰系 术士 法师'],
};

function preset(id, name, subtitle, choices, colors, background, [group, aliases, traits = ''] = legacyIndex[id]) {
  return Object.freeze({
    id, name, subtitle, group, aliases,
    traits: Object.freeze(traits.split(/\s+/).filter(Boolean)),
    config: Object.freeze({
      schemaVersion: 1,
      ...common,
      ...choices,
      colors: Object.freeze({ ...baseColors, ...colors }),
      background: Object.freeze({ color: background, mode: 'solid' }),
    }),
  });
}

export const presets = Object.freeze([
  preset('atelier', '星庭见习生', '人类 · 青年', { rig: 'human', ears: 'human', face: 'heart', hair: 'cascade', eyes: 'opal', mouth: 'neutral', headwear: 'beret', collar: 'starcoat', earrings: 'stardrop' }, { skin: '#f9e0db', hair: '#8589d1', iris: '#7655be', cloth: '#3d4679', accent: '#cab88c' }, '#f6f2fc'),
  preset('moon-elf', '月林精灵', '精灵 · 青年', { hair: 'side', eyes: 'almond', earrings: 'leaf', collar: 'forest' }, { skin: '#f4d5cf', hair: '#7896ad', iris: '#509c98', cloth: '#3b656b', accent: '#dfc58e' }, '#b6c7c8'),
  preset('spring', '春日少女', '人类 · 青年', { rig: 'human', ears: 'human', face: 'round', hair: 'bob', eyes: 'round', headwear: 'bow', collar: 'sailor', markings: 'blush', earrings: 'stud' }, { skin: '#f8dfd2', hair: '#a06178', iris: '#6966a5', cloth: '#663e5d', accent: '#deac97' }, '#e1c6c9'),
  preset('witch', '星夜魔女', '人类 · 青年', { rig: 'human', ears: 'human', face: 'diamond', hair: 'waves', eyes: 'almond', headwear: 'witch', collar: 'cloak', earrings: 'chain' }, { hair: '#66558f', iris: '#b395e0', cloth: '#454068' }, '#342849'),
  preset('knight', '银庭骑士', '人类 · 成年', { presentation: 'masculine', rig: 'human', age: 'adult', face: 'square', ears: 'human', hair: 'crop', brows: 'stern', eyes: 'narrow', nose: 'straight', mouth: 'neutral', earrings: 'none', headwear: 'helmet', collar: 'armor', markings: 'scar' }, { skin: '#d8ad8f', hair: '#4c4565', iris: '#578fbe', cloth: '#606e8c', accent: '#c4c9de' }, '#657785'),
  preset('sage', '古武老者', '人类 · 老年', { presentation: 'masculine', rig: 'human', age: 'elder', face: 'square', ears: 'human', hair: 'bun', brows: 'elder', eyes: 'narrow', nose: 'straight', mouth: 'neutral', beard: 'sage', earrings: 'none', headwear: 'pin', collar: 'robed' }, { skin: '#e5ac85', hair: '#d2d7ee', iris: '#8f5c52', cloth: '#526967', accent: '#8ed0ba' }, '#344e4b'),
  preset('bone', '骨灯行者', '骷髅', { presentation: 'neutral', rig: 'skull', age: 'none', face: 'diamond', ears: 'none', hair: 'bald', brows: 'none', eyes: 'glow', nose: 'bone', mouth: 'teeth', earrings: 'none', headwear: 'hood', collar: 'cloak', markings: 'rune' }, { skin: '#eee3ce', iris: '#a5e5e9', cloth: '#454068' }, '#3b354e'),
  preset('demon', '赤角魔物', '魔物 · 成年', { presentation: 'neutral', rig: 'demon', age: 'adult', face: 'square', ears: 'point', hair: 'spikes', brows: 'thick', eyes: 'slit', nose: 'point', mouth: 'fang', earrings: 'hoop', headwear: 'horns', collar: 'leather', markings: 'rune' }, { skin: '#b46a79', hair: '#40313e', iris: '#e6944a', cloth: '#824455' }, '#573541'),
  preset('fox', '狐火妖族', '妖族 · 青年', { presentation: 'neutral', rig: 'yokai', face: 'heart', ears: 'fox', hair: 'curtain', brows: 'angle', eyes: 'slit', nose: 'soft', mouth: 'smile', earrings: 'none', headwear: 'none', collar: 'kimono', markings: 'fox' }, { skin: '#f6c6a9', hair: '#d2d7ee', iris: '#d7904f', cloth: '#ded9d1', accent: '#e493a6' }, '#685252'),
  preset('haggard', '沼泽老巫婆', '人类 · 老年', { rig: 'human', age: 'elder', face: 'long', ears: 'human', hair: 'braid', brows: 'elder', eyes: 'sleepy', nose: 'hook', mouth: 'sad', headwear: 'wizard', collar: 'cloak', earrings: 'hoop' }, { skin: '#c8a47f', hair: '#a8adc3', iris: '#a6a15f', cloth: '#52625a' }, '#40473d'),
  preset('cultivator', '云山修士', '人类 · 成年', { presentation: 'neutral', rig: 'human', age: 'adult', face: 'long', ears: 'human', hair: 'bun', brows: 'straight', eyes: 'almond', nose: 'point', mouth: 'neutral', earrings: 'none', headwear: 'pin', collar: 'linen' }, { hair: '#393749', iris: '#717ba2', cloth: '#ded9e3', accent: '#8ed0ba' }, '#546478'),
  preset('grandpa', '旅店老爷爷', '人类 · 老年', { presentation: 'masculine', rig: 'human', age: 'elder', face: 'round', ears: 'human', hair: 'recede', brows: 'elder', eyes: 'smile', nose: 'round', mouth: 'grin', beard: 'moustache', earrings: 'none', headwear: 'none', collar: 'knit' }, { skin: '#f6c6a9', hair: '#d2d7ee', iris: '#8f5c52', cloth: '#b6a48e' }, '#664c4c'),
  preset('frost', '霜羽术士', '人类 · 青年', { rig: 'human', presentation: 'neutral', ears: 'human', face: 'oval', hair: 'crop', brows: 'straight', eyes: 'up', headwear: 'plume', collar: 'cravat', earrings: 'stud' }, { skin: '#f5dacd', hair: '#9ebed7', iris: '#438dad', cloth: '#33496e', accent: '#b6e0e8' }, '#bfcedd'),
  ...buildRecipes(preset),
  ...buildExpandedRecipes(preset),
]);

export const rigDefaults = Object.freeze({
  human: 'spring', elf: 'moon-elf', skull: 'bone', demon: 'demon', yokai: 'fox',
  beast: 'catgirl', divine: 'angel', mechanical: 'android', alien: 'cyclops',
});

export const featuredPresets = Object.freeze([
  'atelier', 'orchard-fae', 'shrine-miko', 'trench-technician', 'opal-envoy', 'bone-corsair',
]);

export function searchPresets({ query = '', rig = '', group = '' } = {}) {
  const terms = query.normalize('NFKC').toLowerCase().trim().split(/\s+/).filter(Boolean);
  return presets.filter(item => {
    if ((rig && item.config.rig !== rig) || (group && item.group !== group)) return false;
    const text = [item.id, item.name, item.subtitle, item.aliases, ...item.traits, looks.rig[item.config.rig],
      presetGroups[item.group], looks.age[item.config.age], looks.presentation[item.config.presentation]].join(' ').toLowerCase();
    return terms.every(term => text.includes(term));
  });
}

const humanEyes = ['almond', 'round', 'up', 'narrow', 'smile', 'sleepy', 'slit', 'star', 'opal', ...Object.keys(expansionParts.eyes)];
const animalEars = ['cat', 'fox', 'wolf', 'rabbit', 'bear', 'fin'];
const livingOptions = {
  ears: ['human', 'point', 'long'],
  age: ['youth', 'adult', 'elder'],
  eyes: humanEyes,
  nose: ['soft', 'point', 'straight', 'hook', 'round', 'snub'],
  mouth: ['smile', 'neutral', 'grin', 'pout', 'sad', 'fang', 'tusks', 'stitch', ...Object.keys(expansionParts.mouth)],
};

const rigOptions = {
  human: livingOptions,
  elf: livingOptions,
  demon: { ...livingOptions, eyes: [...humanEyes, 'glow'], ears: [...livingOptions.ears, 'fin'] },
  yokai: { ...livingOptions, ears: [...animalEars, ...livingOptions.ears], eyes: [...humanEyes, 'glow'],
    nose: [...livingOptions.nose, 'muzzle', 'beak'], mouth: [...livingOptions.mouth, 'beakline'] },
  beast: { ...livingOptions, ears: [...animalEars, ...livingOptions.ears], eyes: [...humanEyes, 'glow'],
    nose: [...livingOptions.nose, 'muzzle', 'beak'], mouth: [...livingOptions.mouth, 'beakline'] },
  divine: { ...livingOptions, ears: [...livingOptions.ears, 'fin'], eyes: ['radiant', ...humanEyes, 'glow', 'triad'] },
  mechanical: { ...livingOptions, age: ['youth', 'adult', 'elder', 'none'],
    ears: ['servo', ...livingOptions.ears, 'none'], eyes: ['optic', 'sensor', 'scan', ...humanEyes, 'glow'],
    nose: ['vent', ...livingOptions.nose], mouth: ['seam', ...livingOptions.mouth] },
  alien: { ...livingOptions, age: ['youth', 'adult', 'elder', 'none'], ears: ['fin', 'none', 'long', 'point', 'servo', 'human'],
    eyes: ['cyclops', 'triad', 'asym', 'compound', 'glow', ...humanEyes],
    nose: ['gills', 'beak', 'vent', ...livingOptions.nose], mouth: ['split', 'beakline', 'seam', ...livingOptions.mouth] },
  skull: {
    presentation: ['neutral'], age: ['none'], face: ['diamond'], ears: ['none'], hair: ['bald'],
    brows: ['none'], eyes: ['glow', 'hollow'], nose: ['bone'], mouth: ['teeth'],
    beard: ['none'], earrings: ['none'],
    markings: ['none', 'rune', 'scar'],
  },
};

const optionsByRig = Object.fromEntries(Object.entries(rigOptions).map(([rig, filters]) => [
  rig,
  Object.fromEntries(Object.entries(filters).map(([part, allowed]) => [
    part, Object.freeze(Object.fromEntries(allowed.map(id => [id, looks[part][id]]))),
  ])),
]));

export function partOptions(part, rig) {
  if (!Object.hasOwn(looks, part)) return {};
  const options = Object.hasOwn(optionsByRig, rig) ? optionsByRig[rig] : optionsByRig.human;
  return Object.hasOwn(options, part) ? options[part] : looks[part];
}
