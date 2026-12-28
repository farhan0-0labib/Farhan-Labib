// Partial looks isolate a theme without inheriting a preset's race, age or
// unused accessories. Their traits are annotations, never random constraints.
const outfits = [
  ['court', '公主 贵族 礼仪', { hair: 'lowtie', headwear: 'tiara', collar: 'gown', earrings: 'pearl', accentColor: '#fff4d9' }],
  ['court', '宫廷 昂贵 晚宴', { hair: 'waves', headwear: 'laurel', collar: 'royal', earrings: 'chain' }],
  ['court', '礼仪 复古 绅士', { hair: 'recede', collar: 'cravat', eyewear: 'monocle', headwear: 'flatcap' }],
  ['court', '王室 战斗 骑士', { brows: 'boldArch', eyes: 'keen', headwear: 'helmet', collar: 'marshal' }],
  ['court', '海盗 航海 冒险', { headwear: 'pirate', eyewear: 'patch', collar: 'flight', earrings: 'hoop' }],
  ['fantasy', '精灵风 自然 园艺', { headwear: 'wreath', collar: 'florist', earrings: 'leaf', hairColor: '#487d73' }],
  ['fantasy', '梦幻 夜行 神秘', { eyes: 'moonEye', earrings: 'stardrop', backwear: 'moth', collar: 'shawl' }],
  ['fantasy', '圣职 神圣 礼仪', { headwear: 'chapelVeil', backwear: 'feather', collar: 'priest', eyewear: 'blindfold' }],
  ['fantasy', '魔法 学术 魔法学院', { eyewear: 'round', eyes: 'star', headwear: 'beret', collar: 'starcoat', markings: 'rune' }],
  ['fantasy', '工坊 工程师 蒸汽朋克', { headwear: 'goggles', eyewear: 'aviators', collar: 'work', accentColor: '#bc825d' }],
  ['daily', '园艺 手作 职业', { hair: 'lowtie', headwear: 'wreath', collar: 'florist', earrings: 'stud' }],
  ['daily', '日常 青春 校园', { hair: 'twintails', collar: 'hoodie', eyes: 'gentle', markings: 'freckles', hairColor: '#d479a2' }],
  ['daily', '街头 摇滚 叛逆', { hair: 'shag', markings: 'tattoo', collar: 'leather', mouth: 'smirk', earrings: 'hoop' }],
  ['daily', '侦探 都市 复古', { headwear: 'flatcap', collar: 'detective', eyewear: 'thin', eyes: 'keen' }],
  ['daily', '亲和 医疗 职业', { hair: 'lowtie', eyes: 'gentle', collar: 'medic', eyewear: 'medical' }],
  ['tech', '航空 冒险 工装', { headwear: 'goggles', eyewear: 'aviators', collar: 'flight', backwear: 'jetpack' }],
  ['tech', '潜水 海洋 机能', { eyes: 'crystal', headwear: 'sailorcap', collar: 'scuba', backwear: 'fins', accentColor: '#5fcbc6' }],
  ['tech', '竞速 科技 运动', { eyewear: 'aviators', eyes: 'crystal', collar: 'racer', backwear: 'jetpack', accentColor: '#f16384' }],
  ['tech', '赛博 废土 防护', { eyewear: 'gasmask', collar: 'cyber', hair: 'undercut', markings: 'pixels' }],
  ['tech', '太空 异星 科技', { eyes: 'asym', headwear: 'antennae', collar: 'space', markings: 'biolume' }],
  ['east', '巫女 和风 祈福', { headwear: 'miko', collar: 'kimono', brows: 'willow', earrings: 'talisman' }],
  ['east', '古风 仙侠 英气', { hair: 'topknot', brows: 'boldArch', eyes: 'keen', collar: 'hanfu', headwear: 'pin' }],
  ['east', '民俗 手作 温暖', { hair: 'curls', collar: 'shawl', earrings: 'talisman', mouth: 'smile' }],
  ['east', '旅人 沙漠 朴素', { headwear: 'hood', collar: 'nomad', eyewear: 'gasmask', clothColor: '#b66950' }],
  ['east', '海洋 龙系 神话', { headwear: 'dragon', ears: 'fin', markings: 'scales', collar: 'robed' }],
  ['horror', '怪谈 人偶 复古', { headwear: 'chapelVeil', eyes: 'crystal', markings: 'marionette', collar: 'gown' }],
  ['horror', '亡灵 神秘 夜行', { headwear: 'hood', collar: 'relic', markings: 'rune' }],
  ['horror', '哥特 暗黑奇幻 昂贵', { headwear: 'chapelVeil', backwear: 'bat', eyes: 'moonEye', collar: 'gown', earrings: 'pearl' }],
  ['horror', '怪谈 灵异 志怪', { headwear: 'miko', eyewear: 'blindfold', eyes: 'moonEye', collar: 'shawl' }],
  ['horror', '废土 流浪 防护', { headwear: 'bandana', eyewear: 'gasmask', collar: 'nomad', markings: 'scar' }],
];

export const affinityOutfits = outfits.map(([group, traits, choices]) => ({
  group, traits: traits.split(' '), choices,
}));
