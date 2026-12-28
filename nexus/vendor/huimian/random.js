import { normalize } from './avatar.js';
import { looks, partOptions } from './catalog.js';
import { canonicalTag, colorFields, normalizeHex, partTags, randomFields, taggedOptions } from './part-tags.js';
import { createAffinityScorer } from './tag-vectors.js';

/** Sample compatible parts and colors, retaining explicitly locked parts. */
export function randomAvatar(current, locked = {}, random = Math.random) {
  const config = normalize(current);
  const constraints = Object.fromEntries(
    Object.keys(looks).filter(part => locked[part]).map(part => [part, { value: config[part] }]),
  );
  return generateRandomAvatar(constraints, random).config ?? config;
}

function readRules(input) {
  const rules = new Map();
  const issues = [];
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { rules, issues: ['随机条件需要填写为对象。'] };
  }
  for (const [field, rule] of Object.entries(input)) {
    if (field !== 'general' && !Object.hasOwn(randomFields, field)) {
      issues.push('找不到部件「' + field + '」。');
      continue;
    }
    const label = randomFields[field] ?? '通用标签';
    if (!rule || typeof rule !== 'object' || Array.isArray(rule)) {
      issues.push(label + '的随机条件格式无效。');
      continue;
    }
    const readTags = key => {
      const list = rule[key] ?? [];
      if (!Array.isArray(list)) {
        issues.push(label + '的标签需要填写为列表。');
        return [];
      }
      const tags = new Set();
      for (const entry of list) {
        const tag = canonicalTag(field, entry);
        if (tag) tags.add(tag);
        else issues.push(label + '找不到标签「' + String(entry) + '」。');
      }
      return [...tags];
    };
    const include = readTags('include');
    const exclude = readTags('exclude');
    const both = include.filter(tag => exclude.includes(tag));
    if (both.length) issues.push(label + '同时命中和排除了「' + both.join('、') + '」。');

    let value = null;
    if (rule.value != null && rule.value !== '') {
      if (Object.hasOwn(colorFields, field)) {
        value = normalizeHex(rule.value);
        if (!value) issues.push(label + '需要六位 HEX 色值，如 #569CD6。');
      } else if (field === 'general') {
        issues.push('指定配置需要选择具体的部件或颜色。');
      } else {
        const options = taggedOptions[field];
        const name = typeof rule.value === 'string' ? rule.value.trim() : '';
        value = Object.hasOwn(options, name) ? name :
          Object.keys(options).find(key => options[key] === name || options[key] === canonicalTag(field, name));
        if (!value) issues.push(label + '找不到配置「' + name + '」。');
      }
    }
    rules.set(field, { include, exclude, value });
  }
  return { rules, issues };
}

const tagOptions = Object.fromEntries(Object.entries(taggedOptions).map(([field, values]) => [
  field, Object.keys(values).map(value => ({ value, ...partTags(field, value) })),
]));
const emptyRule = { include: [], exclude: [], value: null };

// Identity is decided first. Each later group then uses the completed groups
// as fresh context, so a selected gender or race can guide facial hair and
// other parts even when the user did not add a hit tag.
const generationBatches = [
  ['age', 'face', 'ears'],
  ['beard', 'brows', 'eyes', 'nose', 'mouth', 'markings'],
  ['hair', 'collar'],
  ['headwear', 'eyewear', 'earrings', 'backwear'],
  ['skinColor'], ['hairColor'], ['irisColor'], ['clothColor', 'accentColor'],
  ['backgroundColor', 'backgroundMode'],
];

const anchorWeights = Object.freeze({
  presentation: 4.2, rig: 2.4, age: 1.25, face: .95, ears: .68,
  beard: .92, eyes: 1.05, brows: .72, nose: .64, mouth: .7, markings: .65,
  hair: .82, collar: .95, headwear: .78, eyewear: .85, earrings: .56, backwear: .72,
  skinColor: .5, hairColor: .62, irisColor: .58, clothColor: .48, accentColor: .42,
  backgroundColor: .22, backgroundMode: .18,
});

function choicesFor(field, { include, exclude, value }, globalExclude) {
  const pool = value ? [{ value, ...partTags(field, value) }] : tagOptions[field];
  return pool.filter(choice => {
    const tags = new Set([...choice.specific, ...choice.general]);
    return include.every(tag => tags.has(tag)) && !exclude.some(tag => tags.has(tag)) &&
      !globalExclude.some(tag => choice.general.includes(tag));
  });
}

function draw(choices, random, logWeight) {
  const roll = random();
  if (!logWeight) return choices[Math.floor(roll * choices.length)];
  const scores = choices.map(logWeight);
  const largest = Math.max(...scores);
  const weights = scores.map(score => Math.exp(score - largest));
  let point = roll * weights.reduce((sum, weight) => sum + weight, 0);
  for (let index = 0; index < choices.length; index++) {
    point -= weights[index];
    if (point < 0) return choices[index];
  }
  return choices.at(-1);
}

// Find compatible completions across different parts. A part contributes at
// most one choice, so two required tags cannot be satisfied by mutually
// exclusive choices for the same part.
function completionFor(groups, required) {
  const targets = required.map((tag, index) => ({ tag, bit: 1n << BigInt(index), choices: [] }));
  const all = (1n << BigInt(targets.length)) - 1n;
  const fields = groups.map(([field, options], index) => {
    const fieldBit = 1 << index;
    const candidates = options.map(choice => ({
      value: choice.value,
      mask: targets.reduce((mask, { tag, bit }) => choice.general.includes(tag) ? mask | bit : mask, 0n),
    }));
    for (const mask of new Set(candidates.map(candidate => candidate.mask))) {
      for (const target of targets) {
        if (mask & target.bit) target.choices.push({ fieldBit, mask });
      }
    }
    return { field, fieldBit, candidates };
  });
  const memo = new Map();
  function possible(missing, used) {
    if (!missing) return true;
    const key = used + '/' + missing;
    if (memo.has(key)) return memo.get(key);
    let smallest = null;
    for (const target of targets) {
      if (!(target.bit & missing)) continue;
      const options = target.choices.filter(candidate => !(candidate.fieldBit & used));
      if (!options.length) {
        memo.set(key, false);
        return false;
      }
      if (!smallest || options.length < smallest.length) smallest = options;
    }
    const found = smallest.some(candidate => possible(missing & ~candidate.mask, used | candidate.fieldBit));
    memo.set(key, found);
    return found;
  }
  if (!possible(all, 0)) return null;
  const byField = new Map(fields.map(row => [row.field, row]));

  function resolve(selections) {
    let missing = all;
    let used = 0;
    const picked = {};
    for (const [field, value] of Object.entries(selections)) {
      const row = byField.get(field);
      const candidate = row?.candidates.find(choice => choice.value === value);
      if (!candidate || used & row.fieldBit) return null;
      used |= row.fieldBit;
      missing &= ~candidate.mask;
      picked[field] = candidate;
    }
    return possible(missing, used) ? { missing, used, picked } : null;
  }

  const sampler = (random, { initialValues = {}, weightForBatch } = {}) => {
    // Keep the baseline sampler deliberately uniform. This is also the
    // compatibility path for quick random and affinity 0: one random draw
    // per field, in catalog order, with no hidden identity bias.
    if (!Object.keys(initialValues).length && !weightForBatch) {
      let remaining = all;
      let used = 0;
      const values = {};
      for (const { field, fieldBit, candidates } of fields) {
        used |= fieldBit;
        const possibleMasks = new Map();
        const choices = remaining ? candidates.filter(candidate => {
          if (!possibleMasks.has(candidate.mask)) {
            possibleMasks.set(candidate.mask, possible(remaining & ~candidate.mask, used));
          }
          return possibleMasks.get(candidate.mask);
        }) : candidates;
        const selected = draw(choices, random);
        values[field] = selected.value;
        remaining &= ~selected.mask;
      }
      return values;
    }
    const state = resolve(initialValues);
    if (!state) return null;
    let { missing, used } = state;
    const values = { ...initialValues };
    for (const batch of generationBatches) {
      const logWeight = weightForBatch?.(values) ?? null;
      for (const field of batch) {
        const row = byField.get(field);
        if (!row || Object.hasOwn(values, field)) continue;
        const choices = row.candidates.filter(choice => possible(missing & ~choice.mask, used | row.fieldBit));
        const selected = draw(choices, random, logWeight && (choice => logWeight(field, choice.value)));
        values[field] = selected.value;
        missing &= ~selected.mask;
        used |= row.fieldBit;
      }
    }
    return values;
  };
  sampler.options = field => byField.get(field)?.candidates.map(({ value, mask }) => ({ value, mask })) ?? [];
  sampler.canSelect = selections => Boolean(resolve(selections));
  return sampler;
}

function planRandom(input) {
  const { rules, issues } = readRules(input);
  const plans = [];
  if (issues.length) return { issues, plans };
  const overall = rules.get('general') ?? emptyRule;
  const normal = overall.include.includes('常规');
  const required = new Set(overall.include.filter(tag => tag !== '常规'));
  if (overall.exclude.includes('常规')) required.add('奇异');
  const excluded = new Set(overall.exclude.filter(tag => tag !== '常规'));
  if (normal) excluded.add('奇异');
  if ([...required].some(tag => excluded.has(tag))) {
    return { issues: ['整张头像的命中和排除条件冲突，请调整「常规」或「奇异」。'], plans };
  }
  const fields = Object.entries(randomFields).map(([field, label]) => [
    field, choicesFor(field, rules.get(field) ?? emptyRule, [...excluded]),
  ]);
  const empty = fields.filter(([, options]) => !options.length).map(([field]) => randomFields[field]);
  if (empty.length) {
    return { issues: empty.map(label => label + '没有符合条件的选项，请调整指定配置或标签。'), plans };
  }

  const reasons = new Set();
  const candidates = fields.find(([field]) => field === 'rig')[1];
  for (const rigChoice of candidates) {
    const groups = fields.map(([field, options]) => {
      if (field === 'rig') return [field, [rigChoice]];
      if (!Object.hasOwn(looks, field)) return [field, options];
      const supported = partOptions(field, rigChoice.value);
      return [field, options.filter(choice => Object.hasOwn(supported, choice.value))];
    });
    const incompatible = groups.filter(([, options]) => !options.length);
    if (incompatible.length) {
      for (const [field] of incompatible) reasons.add(randomFields[field]);
      continue;
    }
    const sample = completionFor(groups, [...required]);
    if (sample) plans.push({ rig: rigChoice.value, sample });
  }
  if (!plans.length) {
    const message = reasons.size && !required.size
      ? '找不到同时支持所选部件的种族，请检查' + [...reasons].join('、') + '。'
      : '找不到同时满足所有标签的搭配，请调整通用标签或部件条件。';
    issues.push(message);
  }
  return { plans, issues, rules };
}

export function inspectRandomConstraints(constraints = {}) {
  const { plans, issues } = planRandom(constraints);
  return { rigs: plans.map(plan => plan.rig), issues };
}

function initialAnchors(rules) {
  return [...rules].flatMap(([field, rule]) => rule.include.map(tag => ({ field, tag, weight: 1.35 })));
}

function identityAnchor(field, value) {
  // Identity vectors are intentionally strong for later anatomy choices. A
  // masculine result should make facial hair possible and common; a feminine
  // result should make a clean chin the clear default. This is a soft bias,
  // never a hard exclusion, so users can still create unusual characters.
  if (field === 'presentation') {
    if (value === 'masculine') return { field, tag: '男性', weight: 7.5 };
    if (value === 'feminine') return { field, tag: '女性', weight: 7.5 };
    return { field, tag: '中性风', weight: 4.5 };
  }
  if (field === 'rig') return { field, tag: partTags(field, value).specific[0], weight: 3.2 };
  return { field, value, weight: anchorWeights[field] ?? .5 };
}

function affinityWeight(strength, anchors, context = []) {
  if (strength === 0) return () => 0;
  if (!anchors.length && !context.length) return null;
  const score = anchors.length ? createAffinityScorer(anchors) : null;
  const contextScore = context.length ? createAffinityScorer(context) : null;
  if (!score && !contextScore) return null;
  const direction = Math.sign(strength);
  const intensity = Math.abs(strength) / 100;
  return (field, value) => {
    const userMatch = score ? direction * score(field, value) : 0;
    const contextMatch = contextScore ? direction * 1.2 * contextScore(field, value) : 0;
    const match = userMatch + contextMatch;
    const undeadBlindfold = field === 'eyewear' && value === 'blindfold' &&
      [...anchors, ...context].some(anchor => anchor.tag === '亡灵' ||
        (anchor.field === 'rig' && (anchor.value === 'skull' || anchor.tag === '骷髅')));
    return intensity * (6 * match - 18 * Math.max(0, -userMatch) ** 4 - (undeadBlindfold ? 3.2 : 0));
  };
}

/** Generate one avatar. The second argument can be a random function or { affinity, random }. */
export function generateRandomAvatar(constraints = {}, options = {}) {
  const { plans, issues, rules } = planRandom(constraints);
  if (issues.length) return { config: null, issues };
  const random = typeof options === 'function' ? options : options?.random ?? Math.random;
  const strength = Number.isFinite(options?.affinity) ? Math.max(-100, Math.min(100, options.affinity)) : 0;
  const anchors = strength ? initialAnchors(rules) : [];
  // Every generation uses the same staged order. At affinity 0 each eligible
  // choice within the current batch is equally likely; the already chosen
  // identity and parts are still carried forward for a stable generation flow.
  const genders = [...new Set(plans.flatMap(plan => plan.sample.options('presentation').map(choice => choice.value)))];
  const presentationPool = genders.filter(value => plans.some(candidate => candidate.sample.canSelect({ presentation: value })));
  const fixedPresentation = rules.get('presentation')?.value;
  const fixedRig = rules.get('rig')?.value;
  const firstWeight = affinityWeight(strength, anchors);
  const presentation = fixedPresentation ?? draw(presentationPool.map(value => ({ value })), random,
    firstWeight && (choice => firstWeight('presentation', choice.value))).value;
  const matchingPlans = plans.filter(candidate => (!fixedRig || candidate.rig === fixedRig) &&
    candidate.sample.canSelect({ presentation }));
  const rigWeight = affinityWeight(strength, anchors, [identityAnchor('presentation', presentation)]);
  const plan = fixedRig ? matchingPlans[0] : draw(matchingPlans, random, rigWeight && (choice => rigWeight('rig', choice.rig)));
  const values = plan.sample(random, {
    initialValues: { presentation, rig: plan.rig },
    weightForBatch: selected => affinityWeight(strength, anchors,
      Object.entries(selected).map(([field, value]) => identityAnchor(field, value))),
  });
  const colors = Object.fromEntries(Object.entries(colorFields)
    .filter(([, field]) => field !== 'background')
    .map(([field, key]) => [key, values[field]]));
  const parts = Object.fromEntries(Object.keys(looks).map(field => [field, values[field]]));
  const config = normalize({
    ...parts, colors,
    background: { color: values.backgroundColor, mode: values.backgroundMode },
  });
  return { config, issues: [] };
}
