import { jewel, line, mix, path, ref, star } from './paint.js';
import { renderCelestialBack, renderCelestialFront, renderVisorBack, specialtyHat } from './accessories.js';
import { headwearClearance } from './hair.js';

const furEars = {
  cat: {
    x: 98, y: 140, jewelAt: [133, 102],
    shell: 'M-12 37C-42 23-58-34-46-93-21-83 22-38 34-1q-2 23-20 33l-8-3Z',
    inside: 'M-16 20c-18-14-31-54-26-96 27 16 54 46 61 74Q5 17-16 20Z',
    tuft: 'M-38-48q8 24 24 32l1-13L2-3l11-6-4 18-10 12-17 1Q-32 4-38-48Z',
    shine: 'M-46-83q-6 48 14 82m-5-69q28 17 45 49',
  },
  wolf: {
    x: 99, y: 150, jewelAt: [137, 100],
    shell: 'M-20 29C-47 16-65-34-56-112c14 10 51 35 76 77l21 39-12 19-19 2-9 12-6-12Z',
    inside: 'M-22 13q-29-24-30-103Q-5-52 17 5 1 17-22 13Z',
    tuft: 'M-48-61l14 30 4-18 17 33 5-15L2-7l13-8-2 18 15-1-13 18-16 8-15-17-1 8Q-42 0-48-61Z',
    shine: 'M-55-104q-2 43 12 71m-1-58q28 23 48 56',
  },
  rabbit: {
    x: 70, y: 137, jewelAt: [78, 99],
    shell: 'M-12 27C-43 13-65-49-56-100c4-26 20-30 32-14C-3-86 12-36 17 1q-2 23-29 26Z',
    inside: 'M-14 12q-36-34-37-103c1-21 9-27 18-13 25 37 34 74 40 101Q3 9-14 12Z',
    tuft: 'M-43-67q12 37 19 43l-1-17 14 29 13-9 4 25-16 7-13-10Z',
    shine: 'M-50-112q-14 23 7 82m4-52q11 15 17 41',
  },
  bear: {
    x: 94, y: 124, jewelAt: [122, 114],
    shell: 'M-5 31c-35 5-59-15-57-45 3-30 23-41 48-37 30 3 45 26 40 47Q19 27-5 31Z',
    inside: 'M-9 21c-25 0-40-13-38-33 2-18 17-27 32-24 19 4 30 21 24 36Q5 16-9 21Z',
    tuft: 'M-41-22l13 17 4-8 7 18 13-6-4 14-13 6q-18-8-20-41Z',
    shine: 'M-55-23q10-29 43-22m-28 25q9-15 25-12',
  },
};

export function showTuckedEar(config) {
  return config.hair === 'cascade' && config.ears === 'human';
}

export function renderEar(config, paint, a, side) {
  const { ears } = config;
  if (ears === 'none') return '';
  const { ids, ink, skinLine, shade, hairLight, hairShade, colors } = paint;
  if (ears === 'fox') {
    return `<g data-layer="ear" transform="translate(${256 + side * 110} 145) scale(${-side} 1)">` +
      path('M-5 30c-32-17-58-62-54-113 31 8 66 36 84 76 7 15-11 34-30 37Z', ref(ids.hair), ink, 2.7) +
      path('M-42-57c25 12 49 38 54 65-11 8-25 5-33-7-13-17-21-40-21-58Z', mix(colors.hair, '#d27789', .54), hairShade, 1.5) +
      path('M-36-42q14 15 18 34l2-16 13 26 7-8 7 22-10 12-18-9q-16-23-19-61Z', mix(hairLight, '#fcf2eb', .65)) +
      line('M-54-71q2 49 31 78m-15-61q27 18 42 46', hairLight, 1.5, .78) + '</g>';
  }
  if (Object.hasOwn(furEars, ears)) {
    const shape = furEars[ears];
    const inner = mix(colors.hair, '#ce8295', .64);
    return `<g data-layer="ear" data-choice="${ears}" transform="translate(${256 + side * shape.x} ${shape.y}) scale(${-side} 1)">` +
      path(shape.shell, ref(ids.hair), ink, 2.45) +
      path(shape.inside, inner, hairShade, 1.35) +
      path(shape.tuft, mix(hairLight, '#fff3ec', .48)) +
      line(shape.shine, hairLight, 1.6, .9) + '</g>';
  }
  if (ears === 'fin' || ears === 'servo') {
    const transform = `translate(${side === -1 ? a.earX : 512 - a.earX} ${a.earY}) scale(${-side} 1)`;
    const cool = mix(colors.accent, '#eefcf2', .67);
    const art = ears === 'fin' ?
      path('M7 12Q-15 37-41 12l-12-19-36-16 23-7-12-26 33 12 8-16q8 30 41 41Z', ref(ids.membrane), ink, 2.2) +
      path('M0 4q-20 1-42-21l-34-8 25-2-17-20 25 9 7-13q5 24 36 39Z', mix(colors.skin, colors.accent, .5), 'none', 1, ' opacity=".64"') +
      line('M-80-25q40 2 74 26m-66-49q34 24 63 42m-27-48q7 25 30 43m-33 14q8 16 24 19', cool, 1.65, .93) +
      jewel(-34, 13, .39, colors.iris, ref(ids.metal), ink) :
      path('M10-19l-15-12-28 5-14 19 5 31 21 14 23-8 9-13Z', ref(ids.skinMetal), ink, 2.45) +
      path('M2-13l-12-10-19 4-11 13 4 26 16 12 16-7 7-14Z', ref(ids.cloth), ink, 1.7) +
      '<ellipse cx="-18" cy="5" rx="14" ry="17" fill="' + ref(ids.skinMetal) + '" stroke="' + ink + '" stroke-width="1.45"/>' +
      '<ellipse cx="-18" cy="5" rx="8.5" ry="12" fill="' + ref(ids.opal) + '" stroke="' + cool + '" stroke-width="1.45"/>' +
      line('M-22 1q1-8 8-5m-8 16q5 3 7-2m-22-17 8-7m8 42 10-2m-33-24 2 13', cool, 1.65, .92) +
      star(-18, 5, 5.4, colors.iris);
    return `<g data-layer="ear" data-choice="${ears}" transform="${transform}">${art}</g>`;
  }
  const isPointed = ears === 'point' || ears === 'long';
  const tucked = side === 1 && showTuckedEar(config);
  const scale = isPointed ? ears === 'long' ? 1 : .72 : tucked ? .92 : 1;
  const shell = isPointed
    ? 'M13-14C-15-19-38-45-93-68c10 13 18 36 35 57 11 16 37 28 58 30l13-7Z'
    : tucked
      ? 'M8-9c-8-14-23-14-26-2-4 13 2 29 11 34 4 3 9-1 13-3Z'
      : 'M9-10C-3-31-22-29-28-14c-6 16 4 34 18 42 8 5 14 1 21-4Z';
  const inside = isPointed
    ? 'M0-4C-26-14-52-41-81-55c18 35 39 58 66 62Z'
    : tucked
      ? 'M1-8q-12-10-14 3-2 12 8 20-5-8-2-12 3-5 8-5Z'
      : 'M2-6q-21-24-23-5c-4 14 7 28 16 32-4-7-7-11-5-17 3-6 8-7 12-5Z';
  const folds = isPointed ? 'M-76-48q38 31 63 34l13 8m-25 4q7 8 18 12'
    : tucked ? 'M-13-7q4-7 10-3m-7 19q-1-6 5-8' : 'M-20-13q5-7 13 0m-6 19q0-7 6-9m-11 13q5 9 11 11';
  const edgeLight = isPointed ? 'M-72-50q23 14 34 26' : tucked ? 'M-15 0q0 9 5 14' : 'M-21-2q0 9 6 16';
  return `<g data-layer="ear" transform="translate(${side === -1 ? a.earX : 512 - a.earX} ${a.earY}) scale(${-side * scale} ${scale})">` +
    path(shell, ref(ids.skin), ink, tucked ? 1.8 : 2.25) +
    path(inside, shade, 'none', 1, ' opacity=".8"') +
    line(folds, skinLine, 1.6, .79) +
    line(edgeLight, mix(colors.skin, '#fff6e0', .72), 1.65, .85) + '</g>';
}

export function renderEarring(config, paint, a, side) {
  const { earrings, ears } = config;
  if (earrings === 'none' || ears === 'none') return '';
  const { ids, ink, colors, gold, goldLight } = paint;
  const metal = ref(ids.metal);
  const tucked = side === 1 && showTuckedEar(config);
  const earOffset = { long: 38, point: 25, human: tucked ? 8 : 13, fin: 22, servo: 21 };
  const headJewel = ears === 'fox' ? [128, 109] : furEars[ears]?.jewelAt;
  const x = 256 + side * (headJewel?.[0] ?? (256 - a.earX + earOffset[ears]));
  const y = headJewel?.[1] ?? a.earY + (({ human: tucked ? 18 : 21, fin: 21, servo: 31 })[ears] ?? -3);
  const nacre = mix(colors.iris, '#fff6e9', .9);
  const art = {
    stud: () => jewel(0, 0, .58, colors.iris, metal, ink),
    hoop: () => `<ellipse cy="13" rx="8.5" ry="12.5" fill="none" stroke="${ink}" stroke-width="4.7"/>` +
      `<ellipse cy="13" rx="8.5" ry="12.5" fill="none" stroke="${metal}" stroke-width="3.2"/>` +
      jewel(0, 24, .33, colors.iris, metal, ink),
    leaf: () => line('M0 1v10', gold, 2) +
      path('M0 7q13 12 4 32-15-4-12-17 1-7 8-15Z', metal, ink, 1.35) +
      line('M0 10q-3 15 3 25m-1-17 4 6m-4 5-5-6', goldLight, 1.2) +
      jewel(0, 0, .33, colors.iris, metal, ink),
    chain: () => line('M0 1q8 9 0 17t-4 15m4-32q-5 9-1 17t5 11', gold, 1.75) +
      line('M0 2q7 9 0 16m-2 2-3 15m5-14 5 8', goldLight, .8) +
      jewel(0, 0, .42, colors.iris, metal, ink) + jewel(-4, 36, .39, colors.iris, metal, ink) +
      star(4, 33, 4, goldLight),
    stardrop: () => jewel(0, 0, .43, colors.iris, metal, ink) +
      line('M0 4q-2 5 0 9m0-6q2 4 0 7', goldLight, 1.25) +
      jewel(0, 17, .38, colors.iris, metal, ink) +
      line('M0 21v7', gold, 1.35) +
      path('M0 27q2 6 8 8-6 1-8 8-2-7-8-8 6-2 8-8Z', metal, ink, 1.1) +
      star(0, 35, 3.65, '#fff3d6'),
    pearl: () => jewel(0, 0, .41, colors.iris, metal, ink) +
      line('M0 5q-3 6 0 13', goldLight, 1.6) +
      path('M0 13c8 7 11 14 6 20-4 5-13 2-14-4-1-6 3-11 8-16Z', nacre, gold, 1.35) +
      path('M-7 27q8 5 14-4c4 11-11 16-14 4Z', mix(nacre, colors.iris, .48), 'none', 1, ' opacity=".58"') +
      line('M-3 25q0-5 3-7', '#fffcf8', 1.4),
    talisman: () => line('M0 0v7m-3 23-5 18m8-16v19m4-22 5 17', gold, 1.8) +
      jewel(0, 2, .38, colors.iris, metal, ink) +
      path('M0 8l8 7-4 14-4 4-4-4-4-14Z', mix(colors.accent, colors.iris, .34), ink, 1.3) +
      line('M0 11l5 5-2 10m-5-7h4m-4 22-2 7m8-7 2 5', goldLight, 1.05) +
      jewel(0, 32, .27, colors.iris, metal, ink),
  };
  return `<g data-layer="earring" transform="translate(${x} ${y}) scale(${-side} 1)">${art[earrings]()}</g>`;
}

export function renderBeard(config, paint, a) {
  const { beard } = config;
  if (beard === 'none') return '';
  const { ids, ink, hairLight, hairLine, hairShade, skinLine } = paint;
  if (beard === 'stubble') {
    const d = 'M179 294q20 33 52 44 14 4 25 4 11 0 25-4 32-11 52-44-10 38-39 57-27 19-38 17-13 1-38-17-29-19-39-57Z';
    return `<g data-layer="beard" clip-path="${ref(ids.face)}">` +
      path(d, hairShade, 'none', 1, ' opacity=".15"') +
      line('M194 321l2 4m10 4 2 4m10 4 1 4m12 1 1 4m14 0v4m16-4v4m16-8-1 4m12-9-1 4m13-12-2 4m14-12-2 4', hairLine, 1.1, .72) + '</g>';
  }
  const y = a.mouthY - 9;
  const moustache = `<g transform="translate(0 ${y})">` +
    path('M256 0q-10-9-21-3-12 7-23 9-9 2-16-4 4 15 16 16 20 2 44-14 24 16 44 14 12-1 16-16-7 6-16 4-11-2-23-9-11-6-21 3Z', ref(ids.hair), ink, 1.9) +
    line('M203 9q11 7 26-1 9-6 16-6m64 7q-11 7-26-1-9-6-16-6', hairLight, 1.2, .83) +
    line('M217 14q14-2 26-8m52 8q-14-2-26-8', hairLine, 1.08, .79) + '</g>';
  if (beard === 'moustache') return '<g data-layer="beard">' + moustache + '</g>';
  const shapes = {
    goatee: ['M229 335q9 7 19 5l8-6 8 6q10 2 19-5c1 41-15 49-27 64-12-15-28-23-27-64Z', 'M244 347q-3 23 9 36m15-37q2 17-6 33'],
    full: ['M158 248q9 46 32 67 23 24 46 24l20-5 20 5q23 0 46-24 23-21 32-67-1 42-9 74-4 31-23 56-22 29-66 43-44-14-66-43-19-25-23-56-8-32-9-74Z', 'M175 295q8 42 43 67 21 15 29 38m90-105q-8 42-43 67-21 15-29 38m-50-61q16 34 41 55m41-55q-16 34-41 55'],
    sage: ['M155 246q8 54 42 80 16 14 42 15l17-5 17 5q26-1 42-15 34-26 42-80-1 81-45 116-8 6-16 10 2 35-8 64-9 37-36 62-24-26-30-51-11-32-10-75-12-5-20-13-38-35-39-113Z', 'M170 294q21 51 55 60m117-60q-21 51-55 60m-52 0q-4 84 19 131m20-132q9 72-16 117m-14-115q0 60 10 81m34-70q-3 69-17 90'],
  };
  const [body, locks] = shapes[beard];
  return '<g data-layer="beard">' + path(body, ref(ids.hair), ink, 2.3) +
    line(locks, hairLine, 1.45, .75) + line(locks, hairLight, .77, .46) +
    (beard === 'goatee' ? line('M248 332q8-5 16 0', skinLine, 1.25) : moustache) + '</g>';
}

const hoodOpening = 'M208 372C173 349 142 290 146 226c0-86 52-148 110-155 58 7 110 69 110 155 4 64-27 123-62 146';
const wideHat = 'M63 171c-3-20 45-40 115-47 53-6 116-9 180-5 60 4 106 12 118 25 12 14-18 25-67 32-54 7-104 10-161 8-72-3-138 9-185-13Z';

const pointedHoodEars = new Set(['cat', 'fox', 'wolf']);

function furHoodDrape(config) {
  const tail = config.hair === 'pony';
  const tall = headwearClearance(config).tall;
  const peak = tall ? 9 : 39;
  const fall = tail ? 'C487 236 509 335 346 394' : 'C445 249 423 350 346 394';
  const high = config.ears === 'rabbit';
  // Matching cloth gussets follow the ears instead of cutting the tips off.
  const pockets = high
    ? `C76 126 106 110 112 63q5-51 28-57 28-6 48 53C207 28 232 ${peak} 256 ${peak}
       C280 ${peak} 305 28 324 59q20-59 48-53 23 6 28 57C406 110 436 126 438 180`
    : `C76 139 78 96 76 56l2-31q31 5 82 54C188 51 222 ${peak} 256 ${peak}
       C290 ${peak} 324 51 352 79q51-49 82-54l2 31C434 96 436 139 438 180`;
  return 'M166 394C89 350 67 249 74 180' + pockets + fall;
}

function hoodDrape(config) {
  if (pointedHoodEars.has(config.ears) || config.ears === 'rabbit') return furHoodDrape(config);
  const { tall, wide, ponytail } = headwearClearance(config);
  const top = tall ? 9 : ponytail ? 19 : 39;
  const left = wide ? 48 : config.hair === 'crop' ? 66 : tall ? 79 : 98;
  const right = ponytail ? 479 : 512 - left;
  const brow = wide ? 135 : 176;
  return `M166 394C${left + 19} 368 ${left - 5} 262 ${left} 175
    C${left + 4} ${top + 70} ${brow} ${top} 256 ${top}
    C${ponytail ? 379 : 512 - brow} ${top} ${right - 4} ${top + 70} ${right} 175
    C${right + (ponytail ? 38 : 5)} 264 ${right - 17} 359 346 394`;
}

function drawHood(config, paint) {
  const { colors, clothShade, clothLight, ids, ink, gold, goldLight } = paint;
  const drape = hoodDrape(config);
  const lining = mix(colors.cloth, ink, .53);
  const stitch = mix(colors.accent, clothLight, .36);
  const gussets = config.ears === 'rabbit'
    ? 'M132 24q-8 34-17 67m265-67q8 34 17 67'
    : pointedHoodEars.has(config.ears) ? 'M90 39q26 15 53 44m279-44q-26 15-53 44' : '';
  return path(drape + 'l-42-22C339 349 370 290 366 226c0-86-52-148-110-155-58 7-110 69-110 155-4 64 27 123 62 146Z',
      ref(ids.cloth), ink, 2.3) +
    line(drape, ref(ids.clothGlint), 1.55, .89) +
    line(gussets, clothShade, 2, .82) +
    path(gussets, 'none', clothLight, 1.35, ' transform="translate(0 -2)" stroke-dasharray="2 3" opacity=".9"') +
    path('M256 50C192 58 135 122 128 220c-4 60 17 115 51 149-42-32-66-91-63-151 5-101 73-163 140-168Z',
      ref(ids.clothGlint), 'none', 1, ' opacity=".52"') +
    path('M166 388c-31-26-55-72-53-124 4 36 20 68 42 93l29 22Zm180 0c32-27 54-68 56-120-7 35-23 63-45 89l-29 22Z',
      clothShade, 'none', 1, ' opacity=".65"') +
    (config.hair === 'pony'
      ? path('M373 99c68 34 100 129 99 205-17 41-51 70-99 81 71-38 94-140 0-286Z', clothShade, 'none', 1, ' opacity=".5"') : '') +
    path('M160 153c19-48 52-82 96-88 44 6 77 40 96 88-24-39-57-67-96-72-36 6-76 34-96 72Z', lining) +
    line(hoodOpening, gold, 3.15, .94) +
    line(hoodOpening, goldLight, 1.45, .96) +
    line('M155 138c22-45 59-74 101-80 42 6 79 35 101 80m-228 83q3-27 14-51m240 51q-3-27-14-51',
      clothLight, 1.2, .8) +
    path('M156 155c23-44 59-75 100-83 41 8 77 39 100 83M147 282q10 50 38 78m180-78q-10 50-38 78',
      'none', stitch, 1.05, ' stroke-dasharray="1.6 3.8" opacity=".82"') +
    jewel(256, 73, .64, colors.iris, ref(ids.metal), ink);
}

function drawHairpin(hair, paint) {
  const { colors, ids, ink, gold, goldLight } = paint;
  const metal = ref(ids.metal);
  const stem = 'M-105 32Q-72 22 1-2';
  const tassel = line('M0 5q8 13 3 25m1-23q14 12 13 28', gold, 1.5) +
    jewel(3, 33, .42, colors.iris, metal, ink) + star(17, 37, 4.7, goldLight);
  if (hair === 'bald') {
    const chain = 'M162 143c40-29 102-38 183-8';
    return line(chain, ink, 3.25) + line(chain, goldLight, 1.85) +
      jewel(283, 121, .8, colors.iris, metal, ink) +
      '<g transform="translate(283 121)">' + tassel + '</g>';
  }
  return `<g transform="translate(${hair === 'bun' ? '342 38' : '334 89'})">` +
    line(stem, ink, 3.4) + line(stem, goldLight, 1.8) +
    path('M-11 1q4-9 11-10 9 1 12 10-7-1-12 4Z', metal, gold, 1.15) +
    jewel(0, 0, .93, colors.iris, metal, ink) + tassel + '</g>';
}

export function renderBackHat(config, paint) {
  const { headwear } = config;
  const { ids, ink, clothShade, clothLight } = paint;
  if (headwear === 'halo' || headwear === 'aureole') return renderCelestialBack(config, paint);
  if (headwear === 'astronaut') return renderVisorBack(config, paint);
  if (headwear === 'hood') {
    return '<g data-layer="hat-back">' +
      path(hoodDrape(config) + 'q46 19 79 60-89 26-169 26T87 454q35-40 79-60Z', clothShade, ink, 2.35) +
      line('M139 401q-29 19-45 49m279-49q29 19 45 49', clothLight, 1.35, .48) + '</g>';
  }
  if (headwear === 'witch' || headwear === 'wizard') {
    return '<g data-layer="hat-back">' + path(wideHat, ref(ids.cloth), ink, 2.85) + '</g>';
  }
  return '';
}

export function renderHat(config, paint) {
  const { headwear, hair } = config;
  if (headwear === 'halo') return renderCelestialFront(config, paint);
  if (headwear === 'none' || headwear === 'aureole') return '';
  const newHat = specialtyHat(config, paint);
  if (newHat) return '<g data-layer="hat" data-choice="' + headwear + '">' + newHat + '</g>';
  const { ids, ink, colors, clothShade, clothLight, gold, goldLight } = paint;
  const metal = ref(ids.metal);
  const fabric = ref(ids.cloth);
  const trim = ref(ids.trim);
  const bare = hair === 'bald';
  const piece = {
    hood: () => drawHood(config, paint),
    witch: () =>
      path('M114 153c17-20 23-63 53-86 34-26 87-33 122-52 18-9 37-10 54-4-26 13-43 35-42 49 2 18 25 29 44 42 22 16 26 32 53 45-81 29-216 35-284 6Z',
        fabric, ink, 2.4) +
      path('M130 149c27-20 37-69 61-84 25-21 47-27 74-33-38 27-50 60-75 88-13 16-35 27-60 29Z', clothLight, 'none', 1, ' opacity=".28"') +
      path('M292 43c-7 31 17 49 35 62 13 12 23 28 38 37-18 11-33 11-55 15-9-22-9-36-23-58-6-11-14-32 5-56Z', clothShade, 'none', 1, ' opacity=".66"') +
      line('M152 139c42-17 48-51 84-78 23-20 52-37 80-44m-30 80q14-11 26-10m17 25 10 6',
        clothLight, 1.75, .9) +
      path('M149 119c62 17 133 17 195-8l21 24c-69 30-151 34-229 10Z', clothShade, ink, 1.7) +
      path('M148 126c62 16 138 15 203-11m-207 23c72 17 153 11 215-12', 'none', goldLight, 1.2, ' opacity=".88"') +
      path('M63 171c-3-14 36-24 80-26 90 28 229-12 333-1-21 32-122 43-231 38-68-3-135 11-182-11Z', fabric, ink, 2.2) +
      path('M67 169c70 14 117-7 182 2 101 13 177-9 212-19-33 20-95 34-201 27-82-6-163 9-193-10Z', clothShade, 'none', 1, ' opacity=".43"') +
      path('M80 168q56 11 112 3c62-8 115 6 180-3q49-6 84-18', 'none', clothLight, 1.45, ' stroke-dasharray="3 4" opacity=".88"') +
      jewel(259, 142, 1.31, colors.iris, metal, ink) + star(220, 146, 5.1, goldLight) + star(302, 140, 5.7, goldLight),
    wizard: () =>
      path('M111 154c32-22 35-57 65-83 30-26 65-29 83-48 17-20 39-24 67-14-26 10-37 27-29 42 20 31 47 36 60 61q12 23 38 35c-81 30-205 35-284 7Z', fabric, ink, 2.35) +
      path('M147 140c42-20 82-69 106-104-6 44-35 82-61 97Zm147-89q18 25 49 48l24 38q-41 5-54-21-9-22-19-65Z',
        clothShade, 'none', 1, ' opacity=".61"') +
      line('M161 127q32-25 61-55m37-35q18-16 42-23m-39 62 20-12m-17 18 15-8', clothLight, 1.55, .86) +
      path('M138 130q104 27 209-15l15 22q-112 36-232 16Z', clothShade, ink, 1.7) +
      path('M144 136q99 25 203-17', 'none', clothLight, 1.4, ' stroke-dasharray="3 3.8" opacity=".85"') +
      line('M190 143l17-9m-15 13 19-10m94 1 14-9m-10 11 17-8', goldLight, 1.4, .82) +
      path('M63 171q27-24 95-25 62 24 137 6 98-34 181-8-17 26-97 35-61 8-124 1-113 17-192-9Z', fabric, ink, 2.25) +
      line('M86 171q83 14 170 .5 119 11 203-22', clothLight, 1.55, .88) + jewel(228, 149, .91, colors.iris, metal, ink),
    helmet: () =>
      path('M136 221C108 140 163 53 256 49c93 4 148 91 120 172l-18 45-14-17 4-44-14-31-38-26-40 29-40-29-38 26-14 31 4 44-14 17Z', fabric, ink, 3.05) +
      path('M138 169q17-84 100-106-25 19-38 58l-35 33-14 24Zm236 0q-17-84-100-106 25 19 38 58l35 33 14 24Z', trim, ink, 1.7) +
      path('M243 60q13-13 26 0l10 72-23 35-23-35Z', trim, ink, 1.8) +
      path('M143 180q28-36 72-55l41 26 41-26q43 19 72 55l-11 23q-16-29-62-51l-40 26-40-26q-45 22-62 51Z', fabric, ink, 2.35) +
      line('M153 185q22-27 62-48l41 27 41-27q40 21 62 48m-200 29-4 34m198-34 4 34', goldLight, 2.1, .9) +
      jewel(256, 127, 1.18, colors.iris, metal, ink),
    horns: () => [-1, 1].map(side => `<g transform="translate(${256 + side * 93} 131) scale(${-side} 1)">` +
      path('M6 31c-22 9-40-5-47-26-7-20 3-39-11-75 29 9 42 28 44 46C-6-8 2 2 16 7Z', trim, ink, 2.65) +
      path('M-48-65q19 25 11 50c-2 20 11 42 38 44-23 6-48-12-45-40 5-20 1-38-4-54Z', clothShade, 'none', 1, ' opacity=".43"') +
      line('M-43-40q11 1 17-2m-18 13q13 0 21-3m-24 15q14 1 24-5m-19 17q16-2 22-8m-17 20q13-2 20-8m-10 19q11-2 17-8', gold, 1.3, .94) +
      line('M-44-58q22 18 25 39 4 22 22 34', '#fff1d6', 1.65, .84) +
      jewel(7, 23, .61, colors.iris, metal, ink) + '</g>').join(''),
    moon: () =>
      path('M353 113c-15-19-43-3-37 16 5 19 27 22 40 4-19 8-32-5-27-17 5-8 15-9 24-3Z', metal, ink, 1.8) +
      line('M323 127q-2-9 8-15', '#fff9de', 1.35) +
      jewel(349, 132, .41, colors.iris, metal, ink) + star(360, 114, 8.3, goldLight) + star(368, 131, 3.5, goldLight),
    plume: () =>
      path('M347 143c-16-31-6-64 36-103-5 22 0 31-10 45l9-5c-6 25-20 45-35 63Z', trim, ink, 1.8) +
      path('M350 140c20-28 47-37 78-32-9 19-22 31-39 36l9 3c-21 10-34 8-48-7Z', trim, ink, 1.8) +
      path('M353 135q-5-30 23-81-10 32-9 44-8 13-14 37Zm13 7q23-23 53-31-15 18-53 31Z', mix(colors.accent, '#f8f3e8', .53)) +
      line('M339 156q19-51 41-102m-8 64q16-12 43-10m-60 35q25-17 60-27', gold, 1.35, .83) +
      path('M348 146q-11-19-25-18-13 7 5 24-18 13-19 25l21-5 12-20 11 32 14-13-13-20q21-1 26-15-15-13-32 10Z', fabric, ink, 1.65) +
      jewel(347, 148, .82, colors.iris, metal, ink) + star(387, 104, 5, goldLight, .94),
    bow: () =>
      path('M158 127c-23-2-49-25-43-45 24-13 46 3 57 27 14-23 40-30 51-19 0 20-18 41-43 42l11 22-14 29-11-34-18 20-12-11Z', metal, ink, 2.1) +
      path('M125 87q23 8 42 30-31-13-48-14m60 13q23-18 40-21-6 13-33 27', gold, 'none', 1, ' opacity=".65"') +
      line('M125 91q22 9 36 26m25 1q12-13 30-17m-59 31-13 25m32-21 5 25', goldLight, 1.45) +
      jewel(171, 123, .79, colors.iris, metal, ink),
    pin: () => drawHairpin(hair, paint),
    circlet: () =>
      line('M153 158q51-37 82-24l21 10 21-10q30-13 82 24M175 146q38 13 64 4m98-4q-38 13-64 4', ink, 4.8) +
      line('M153 158q51-37 82-24l21 10 21-10q30-13 82 24M175 146q38 13 64 4m98-4q-38 13-64 4', goldLight, 2.5) +
      jewel(256, 148, 1.07, colors.iris, metal, ink) + jewel(207, 144, .42, colors.iris, metal, ink) +
      jewel(305, 144, .42, colors.iris, metal, ink) + star(256, 168, 5.5, goldLight),
    beret: () =>
      '<g transform="rotate(18 338 80)">' +
      path('M253 81c-3-21 16-42 43-51 28-10 64-10 93 0 21 7 35 24 35 40-1 22-32 40-71 44-32 3-66-3-84-11-12-6-17-11-16-22Z', fabric, ink, 2.2) +
      path('M258 73c28 10 64 15 105 7 28-5 48-13 59-23l1 13c0 21-34 38-71 43-39 3-77-5-93-20Z', clothShade, 'none', 1, ' opacity=".48"') +
      path('M253 81c25 13 56 17 90 15 32-2 61-11 80-25-1 19-19 34-46 42-41 12-97 5-118-12-5-5-7-11-6-20Z', ref(ids.satin), ink, 1.65) +
      path('M257 90c21 15 59 23 97 19 29-3 51-13 64-25-6 12-22 23-42 28-43 12-100 4-117-12Z', mix(clothLight, '#e0d9ee', .7), 'none', 1, ' opacity=".62"') +
      line('M264 71c17-31 85-47 128-30q16 7 22 17', clothLight, 1.55, .9) +
      line('M266 75c34 12 94 11 135-8', goldLight, 1.1, .71).replace('/>', ' stroke-dasharray="4 5"/>') +
      line('M258 91c34 19 105 25 151-5', gold, 1.05, .74) +
      path('M320 47c-12 10-8 24 4 28 4 1 9 1 14-2-8 10-25 10-31-1-6-9 0-20 13-25Z', metal, ink, .8) +
      star(328, 58, 7.1, goldLight) + star(346, 52, 2.6, goldLight) +
      path('M368 108c9-13 19-15 26-9 2 9-7 15-17 18l15 11-12 2-4 11-11-20-11 32-7-10-10-1 17-24c-11-1-21-7-20-17 8-10 24-4 34 7Z',
        ref(ids.satin), ink, 1.35) +
      path('M339 100c5 8 15 11 24 13-8 3-17 2-23-3Zm34 13c8-3 13-7 18-12-.5 7-6 13-16 15Z', mix(clothLight, '#f5e6f7', .58), 'none', 1, ' opacity=".8"') +
      line('M344 103q9 6 15 7m14 4q10-5 15-10m-29 20-8 16m20-15 6 8', gold, 1.08, .76) +
      jewel(365, 114, .7, colors.iris, metal, ink) +
      line('M376 138q5 11 3 19', gold, 1.1) + jewel(379, 161, .36, colors.iris, metal, ink) + '</g>',
  };
  const templeOffsets = { moon: '-13 8', bow: '13 5', plume: '-12 6', beret: '-17 26' };
  const offset = bare && templeOffsets[headwear];
  return '<g data-layer="hat" data-choice="' + headwear + '"' +
    (offset ? ' transform="translate(' + offset + ')"' : '') + '>' + piece[headwear]() + '</g>';
}
