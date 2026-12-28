import { looks, partOptions, presets, rigDefaults } from './catalog.js';
import { backdrop, portraitPaint } from './paint.js';
import { faceAnchors, humanFace, skullFace } from './face.js';
import { renderBackHair, renderFrontHair, renderHairShadow } from './hair.js';
import { renderBody, renderCollar, renderNeck } from './costume.js';
import { renderBackHat, renderBeard, renderEar, renderEarring, renderHat, showTuckedEar } from './adornments.js';
import { renderBackwear, renderEyewear } from './accessories.js';

const defaultConfig = {
  rig: 'human', presentation: 'neutral', age: 'youth', face: 'oval', ears: 'human',
  hair: 'side', brows: 'soft', eyes: 'almond', nose: 'soft', mouth: 'smile',
  beard: 'none', earrings: 'none', headwear: 'none', collar: 'sailor', markings: 'none', eyewear: 'none', backwear: 'none',
  colors: { skin: '#ffd7c7', hair: '#9b78cf', iris: '#54c6a2', cloth: '#366364', accent: '#ebc77e' },
  background: { mode: 'solid', color: '#30244a' },
};

const rigPresets = Object.fromEntries(Object.entries(rigDefaults).map(([rig, presetId]) => [
  rig, presets.find(preset => preset.id === presetId).config,
]));
const defaults = { ...rigPresets, human: defaultConfig };

// Race-specific anatomy. Wardrobe and detachable accessories remain compatible across rigs.
const morphology = {
  human: ['ears'],
  elf: ['ears'],
  skull: ['presentation', 'age', 'face', 'ears', 'hair', 'brows', 'eyes', 'nose', 'mouth', 'beard', 'earrings', 'markings'],
  demon: ['ears', 'eyes'],
  yokai: ['ears', 'markings'],
  beast: ['ears', 'eyes', 'nose', 'markings'],
  divine: ['ears', 'eyes'],
  mechanical: ['ears', 'eyes', 'markings'],
  alien: ['face', 'ears', 'hair', 'brows', 'eyes', 'nose', 'mouth', 'markings'],
};
const signatureSkin = ['skull', 'demon', 'mechanical', 'alien'];

const frames = Object.freeze({
  full: '0 0 512 512', preview: '23 13 466 466', head: '54 9 404 365', face: '127 133 258 258',
  eyes: '154 184 204 119', nose: '205 249 102 79', mouth: '189 278 134 93',
  beard: '148 264 216 248', collar: '96 342 320 170', ear: '284 164 173 173',
  furEar: '301 19 152 184', foxEar: '321 39 125 147', hat: '28 0 456 246',
});

const escapeAttribute = value => value.replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
}[character]));

function safeColor(color, fallback) {
  return typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color) ? color.toLowerCase() : fallback;
}

function stableId(value) {
  let a = 2166136261;
  let b = 0x9e3779b9;
  for (let index = 0; index < value.length; index++) {
    const code = value.charCodeAt(index);
    a = Math.imul(a ^ code, 16777619);
    b = Math.imul(b ^ code, 1597334677);
  }
  return (a >>> 0).toString(36) + '-' + (b >>> 0).toString(36);
}

/** Normalize saved or third-party configs, using the same options as the editor. */
export function normalize(input = {}) {
  const source = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const rig = typeof source.rig === 'string' && Object.hasOwn(looks.rig, source.rig) ? source.rig : 'human';
  const fallback = defaults[rig];
  const config = { schemaVersion: 1 };
  for (const part of Object.keys(looks)) {
    const value = source[part];
    const choices = partOptions(part, rig);
    config[part] = typeof value === 'string' && Object.hasOwn(choices, value) ? value : fallback[part];
  }
  config.rig = rig;
  config.colors = Object.fromEntries(Object.entries(fallback.colors).map(([field, color]) => [
    field, safeColor(source.colors?.[field], color),
  ]));
  config.background = {
    mode: source.background?.mode === 'transparent' ? 'transparent' : 'solid',
    color: safeColor(source.background?.color, fallback.background.color),
  };
  for (const field of ['label', 'name']) {
    if (typeof source[field] === 'string') config[field] = source[field];
  }
  return config;
}

/** Create the undecorated human starting point used by the editor. */
export function createStarterAvatar() {
  return normalize({
    rig: 'human', presentation: 'neutral', age: 'adult', face: 'oval', ears: 'human',
    hair: 'bald', brows: 'straight', eyes: 'almond', nose: 'soft', mouth: 'neutral',
    beard: 'none', earrings: 'none', headwear: 'none', collar: 'none', markings: 'none', eyewear: 'none', backwear: 'none',
    colors: { skin: '#ffd7c7', hair: '#363346', iris: '#8f5c52', cloth: '#4e4b59', accent: '#c0c9e6' },
    background: { mode: 'transparent', color: '#ced1ed' },
  });
}

/** Adopt the destination anatomy and keep any compatible custom equipment. */
export function switchRig(input, rig) {
  const previous = normalize(input);
  if (!Object.hasOwn(rigPresets, rig) || previous.rig === rig) return previous;
  const next = { ...previous, rig };
  const oldBase = rigPresets[previous.rig];
  const base = rigPresets[rig];
  for (const part of morphology[previous.rig]) {
    if (previous[part] === oldBase[part]) next[part] = base[part];
  }
  for (const part of morphology[rig]) next[part] = base[part];
  for (const accessory of ['headwear', 'backwear']) {
    if (previous[accessory] === 'none' || previous[accessory] === oldBase[accessory]) next[accessory] = base[accessory];
  }
  if (signatureSkin.includes(rig) || (signatureSkin.includes(previous.rig) && previous.colors.skin === oldBase.colors.skin)) {
    next.colors = { ...previous.colors, skin: base.colors.skin };
  }
  return normalize(next);
}

/** Render a self-contained SVG with optional namespacing for inline copies. */
export function renderAvatar(input = {}, options = {}) {
  const config = normalize(input);
  const frame = typeof options?.frame === 'string' && Object.hasOwn(frames, options.frame) ? options.frame : 'full';
  const namespace = typeof options?.idPrefix === 'string' && /^[A-Za-z][A-Za-z0-9_-]{0,63}$/.test(options.idPrefix)
    ? options.idPrefix
    : 'huimian';
  const paint = portraitPaint(config, namespace + '-' + stableId(JSON.stringify(config)));
  const { rig, hair } = config;
  const a = faceAnchors(config);
  const label = escapeAttribute(config.label || (config.name || '二次元头像') + ' · ' + looks.rig[rig]);
  const isSkull = rig === 'skull';
  const tuckRight = showTuckedEar(config);
  const overlayEars = ['fin', 'servo'].includes(config.ears);

  // Headwear paints over complete hair silhouettes. Openings and overhanging
  // hair are determined by the actual painted shape of each piece.
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="' + frames[frame] +
      '" role="img" aria-label="' + label + '">',
    '<defs>' + paint.defs + '</defs>',
    config.background.mode === 'transparent' ? '' : backdrop(paint),
    renderBackwear(config, paint),
    renderBackHat(config, paint),
    renderBackHair(hair, paint),
    renderBody(paint, config.collar),
    renderNeck(config, paint, a),
    renderCollar(config, paint),
    overlayEars ? '' : renderEar(config, paint, a, -1),
    tuckRight || overlayEars ? '' : renderEar(config, paint, a, 1),
    isSkull ? skullFace(config, paint) : humanFace(config, paint, a, renderHairShadow(hair, paint)),
    renderBeard(config, paint, a),
    // Skull sockets are drawn higher than the eyes on an organic face.
    // Keep the accessory's local origin at the real visual eye line. The
    // skull sockets are higher than organic eyes, while its widened band is
    // large enough to hide the complete socket rather than only its center.
    renderEyewear(config, paint, isSkull ? { eyeX: 53, eyeY: 226 } : a),
    overlayEars ? '' : renderEarring(config, paint, a, -1),
    tuckRight || overlayEars ? '' : renderEarring(config, paint, a, 1),
    renderFrontHair(hair, paint),
    overlayEars ? renderEar(config, paint, a, -1) + renderEarring(config, paint, a, -1) : '',
    tuckRight || overlayEars ? renderEar(config, paint, a, 1) + renderEarring(config, paint, a, 1) : '',
    renderHat(config, paint),
    '</svg>',
  ].join('');
}

export default renderAvatar;
