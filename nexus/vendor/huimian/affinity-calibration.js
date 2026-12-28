import { colorFields, normalizeHex, partTags, randomFields } from './part-tags.js';

const cueWeights = Object.freeze({
  rig: .78, face: .38, ears: .58, hair: .7, brows: .29, eyes: .72, nose: .27, mouth: .3,
  beard: .26, earrings: .52, headwear: 1.05, collar: 1.3, markings: .81, eyewear: .9, backwear: 1.02,
});

function add(matrix, key, group, vector, weight) {
  if (!vector) return;
  if (!matrix.has(key)) matrix.set(key, new Map());
  const cohorts = matrix.get(key);
  if (!cohorts.has(group)) cohorts.set(group, { sum: new Float64Array(vector.length), mass: 0 });
  const cohort = cohorts.get(group);
  cohort.mass += weight;
  for (let i = 0; i < vector.length; i++) cohort.sum[i] += vector[i] * weight;
}

function summarize(cohorts) {
  const buckets = [...cohorts.values()];
  const scale = buckets.reduce((total, { mass }) => total + Math.sqrt(mass), 0);
  const count = buckets.reduce((total, { mass }) => total + mass, 0);
  const mean = buckets[0].sum.map((_, i) =>
    buckets.reduce((total, { sum, mass }) => total + sum[i] / Math.sqrt(mass), 0) / scale);
  return { mean, count };
}

function center(evidence, baselines, baselineKey) {
  const averages = new Map([...baselines].map(([key, cohorts]) => [key, summarize(cohorts).mean]));
  return new Map([...evidence].map(([key, cohorts]) => {
    const { mean, count } = summarize(cohorts);
    const baseline = averages.get(baselineKey(key));
    const confidence = count / (count + 3);
    return [key, mean.map((value, i) => (value - (baseline?.[i] ?? 0)) * confidence)];
  }));
}

const fieldOf = key => key.includes(':') ? key.slice(0, key.indexOf(':')) : '';
const excludedSlots = new Set(['presentation', 'age', 'skinColor', 'backgroundMode']);

/** Learn signed deviations from other traits and pieces in curated examples. */
export function calibrateAffinity(samples, size, priorTag, priorPart) {
  const parts = new Map();
  const tags = new Map();
  const baselines = new Map();
  const cueCache = new Map();

  for (const { group, traits = [], choices, weight = 1 } of samples) {
    if (!choices || !Number.isFinite(weight) || weight <= 0) continue;
    const cues = [];
    const entries = [];
    const general = new Set(traits);
    for (const [field, raw] of Object.entries(choices)) {
      const value = Object.hasOwn(colorFields, field) ? normalizeHex(raw) : raw;
      if (!Object.hasOwn(randomFields, field) || excludedSlots.has(field) || value === 'none' || value === 'bald') continue;
      const key = field + ':' + value;
      if (!cueCache.has(key)) {
        const labels = partTags(field, value);
        cueCache.set(key, {
          labels, vector: priorPart(field, value), weight: cueWeights[field] ?? 0,
        });
      }
      const { labels, vector, weight: cueWeight } = cueCache.get(key);
      if (!labels.specific.length) continue;
      for (const tag of labels.general) general.add(tag);
      entries.push({ field, key, labels });
      if (cueWeight) cues.push({ field, tags: labels.general, vector, weight: cueWeight });
    }
    for (const trait of new Set(traits)) {
      const vector = priorTag(trait);
      if (vector.some(Boolean)) cues.push({ tags: [trait], vector, weight: .52 });
    }

    // Excluding the part or the tag's carriers keeps it from teaching itself.
    const context = (ownField, ownTag) => {
      let mass = 0;
      const sum = new Float64Array(size);
      for (const cue of cues) {
        if ((ownField && cue.field === ownField) || (ownTag && cue.tags.includes(ownTag))) continue;
        mass += cue.weight;
        for (let i = 0; i < size; i++) sum[i] += cue.vector[i] * cue.weight;
      }
      return mass ? sum.map(value => value / Math.max(2, mass)) : null;
    };
    add(baselines, '', group, context(), weight);
    for (const { field, key, labels } of entries) {
      const others = context(field);
      add(baselines, field, group, others, weight);
      add(parts, key, group, others, weight);
      for (const tag of labels.specific) add(tags, field + ':' + tag, group, others, weight);
    }
    for (const tag of general) add(tags, tag, group, context(null, tag), weight);
  }
  return {
    parts: center(parts, baselines, fieldOf),
    tags: center(tags, baselines, fieldOf),
  };
}
