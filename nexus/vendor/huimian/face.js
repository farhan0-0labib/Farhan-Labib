import { jewel, line, mix, path, ref, star } from './paint.js';
import { alienCranium, specialEyes, specialtyMarkings, specialtyMouth, specialtyNose } from './features.js';

const heads = {
  oval: 'M151 210C142 138 180 89 255 88c79-1 118 54 106 128l-5 42c-3 25-10 45-24 61-16 18-47 37-68 47-5 2-11 2-16 0-22-11-51-30-68-49-14-16-21-36-24-59Z',
  round: 'M145 211C137 143 179 92 256 92c78 0 120 50 111 121l-3 41c-3 33-13 52-37 72-19 15-53 33-71 33-18 0-52-18-71-33-23-19-34-40-37-72Z',
  heart: 'M153 216C141 142 181 90 256 90c75 0 116 54 104 126l-4 42c-2 18-9 37-22 52-17 20-44 42-69 55-6 3-11 5-17 2-25-12-56-36-73-57-12-15-17-32-19-50Z',
  diamond: 'M151 213C143 143 182 90 256 89c77 0 115 53 105 125l4 34c-4 15-12 34-24 49-19 24-61 64-85 64-21 0-67-41-86-66-13-17-20-31-23-47Z',
  square: 'M147 211C140 143 184 90 256 90c75 0 116 51 108 120l-4 51c-2 24-11 44-25 61-10 12-32 25-55 38-8 4-16 7-24 7s-17-3-25-7c-23-12-44-26-55-39-14-17-22-37-24-61Z',
  long: 'M153 214C145 141 182 87 255 86c74 0 113 55 105 128l-6 52c-4 36-21 63-47 84-20 17-38 24-51 24s-32-8-51-24c-26-22-42-50-47-84Z',
  inverted: 'M143 223C128 146 169 89 255 87c83-2 129 55 114 136l-6 36c-6 32-27 56-46 72-21 17-47 35-61 36-14-1-40-18-61-36-20-17-40-40-46-72Z',
  angular: 'M149 219c-7-40 5-80 32-105 19-16 43-24 75-24s56 8 74 24c27 25 40 65 33 105l-7 51c-3 17-11 38-23 51-13 13-38 30-55 40q-16 9-22 9t-22-9c-17-10-42-27-55-40-12-13-20-34-23-51Z',
};
const facetedHead = 'M149 219c-7-40 5-80 32-105l38-22h74l37 22c27 25 40 65 33 105l-7 54-22 47-49 39-29 10-29-10-49-39-22-47Z';

const faceLayouts = {
  oval: { eyeX: 52, eyeY: 261, noseY: 300, mouthY: 326, chinY: 368 },
  round: { eyeX: 53, eyeY: 256, noseY: 293, mouthY: 321, chinY: 359 },
  heart: { eyeX: 49, eyeY: 263, noseY: 300, mouthY: 327, chinY: 369 },
  diamond: { eyeX: 53, eyeY: 259, noseY: 297, mouthY: 324, chinY: 361 },
  square: { eyeX: 53, eyeY: 257, noseY: 299, mouthY: 330, chinY: 367 },
  long: { eyeX: 51, eyeY: 261, noseY: 306, mouthY: 334, chinY: 374 },
  inverted: { eyeX: 53, eyeY: 254, noseY: 301, mouthY: 328, chinY: 367 },
  angular: { eyeX: 54, eyeY: 256, noseY: 300, mouthY: 328, chinY: 369 },
};

export function faceAnchors(config) {
  const { face, age, presentation, rig } = config;
  const layout = faceLayouts[face];
  const mature = age === 'adult' || age === 'elder';
  const strongJaw = presentation === 'masculine' || ['square', 'angular'].includes(face);
  const eyeY = layout.eyeY - (mature ? 5 : 0);
  return {
    eyeX: layout.eyeX,
    eyeY,
    eyeW: strongJaw ? .91 : .96,
    eyeH: strongJaw ? .88 : age === 'elder' ? .87 : 1,
    earX: ['round', 'square', 'inverted'].includes(face) ? 155 : 160,
    earY: eyeY + 7,
    noseY: layout.noseY - (mature ? 3 : 0),
    mouthY: layout.mouthY - (mature ? 3 : 0),
    mouthW: presentation === 'feminine' && age === 'youth' ? .9 : 1,
    chinY: layout.chinY,
    neck: rig === 'skull' ? 30 : strongJaw ? 36 : 27,
  };
}

// Upper and lower contours share endpoints. The separately drawn lower rim
// deliberately leaves the inner corner open, as in a drawn eyelid.
const eyesByShape = {
  opal: {
    outer: [-28, -2], inner: [27, 2],
    top: 'C-22-14-12-18-.2-18 11-18 22-10 27 2',
    lid: 'C21-7 11-14 0-14-12-14-20-8-28 1',
    bottom: 'C21 9 13 16 2 17-12 18-23 11-28-2',
    rim: 'M-27-1c3 8 9 14 16 16 6 2 17 3 23 0',
    crease: 'M-22-14c7-8 17-12 32-10',
    iris: [1, 0, 14.7, 17.3],
  },
  round: {
    outer: [-29, 0], inner: [28, 1],
    top: 'C-22-17-14-24-1-24 13-24 24-14 28 1',
    lid: 'C22-10 13-19-1-19-12-19-20-13-29 3',
    bottom: 'C22 14 11 20 0 20s-23-4-29-20',
    rim: 'M-28 1c4 11 12 17 23 19 5 1 12 1 17-1',
    crease: 'M-25-17c6-8 16-13 29-12',
    iris: [1, -1, 16.2, 21.3],
  },
  almond: {
    outer: [-29, -1], inner: [29, 3],
    top: 'C-22-14-12-20 2-18 14-17 24-8 29 3',
    lid: 'C22-6 13-12 2-14-10-15-20-8-29 2',
    bottom: 'C22 12 11 18-2 17-15 16-24 9-29-1',
    rim: 'M-28 0c5 10 10 14 18 16 7 2 16 2 24-1',
    crease: 'M-25-14c7-9 17-12 30-11',
    iris: [1, 0, 15.3, 18.4],
  },
  up: {
    outer: [-31, -6], inner: [28, 3],
    top: 'C-20-20-10-21 2-18 14-15 23-6 28 3',
    lid: 'C22-4 12-11 1-13-10-16-21-11-31-3',
    bottom: 'C20 10 9 16-3 14-17 13-24 5-31-6',
    rim: 'M-29-4C-22 8-11 15 0 15q7 1 14-2',
    crease: 'M-25-18c7-7 17-10 30-7',
    iris: [0, -1.5, 15.2, 18.5],
  },
  narrow: {
    outer: [-30, -4], inner: [29, 3],
    top: 'C-20-13-9-15 4-12 15-10 24-4 29 3',
    lid: 'C22-2 13-6 3-8-10-11-19-7-30-1',
    bottom: 'C22 10 12 14-1 13-12 13-24 7-30-4',
    rim: 'M-28-2c5 8 11 13 23 15 5 1 12 .5 18-.5',
    crease: 'M-25-13c8-5 17-8 28-6',
    iris: [0, -3, 14.4, 16.7],
  },
  sleepy: {
    outer: [-29, -2], inner: [28, 4],
    top: 'C-18-9-6-12 5-10 15-8 23-3 28 4',
    lid: 'C22 0 14-4 4-6-7-8-17-6-29 1',
    bottom: 'C20 12 9 15-4 14-15 13-23 7-29-2',
    rim: 'M-27 0c5 9 12 13 24 14 6 1 10 0 16-1',
    crease: 'M-23-12c10-6 23-8 32-5',
    iris: [1, -2, 14.7, 17.3],
  },
  gentle: {
    outer: [-31, 3], inner: [30, 4],
    top: 'C-25-7-14-18-2-18 10-18 23-10 30 4',
    bottom: 'C23 14 13 21-1 21-17 21-27 15-31 3',
    lid: 'C21-6 10-13-2-13-14-14-25-4-31 5',
    rim: 'M-28 7c5 10 14 14 27 14m8-1 13-6',
    crease: 'M-23-13q17-16 39-8',
    iris: [1, .2, 15.8, 19.3],
  },
  keen: {
    outer: [-34, -8], inner: [31, 5],
    top: 'C-23-16-11-19 4-16 16-13 25-3 31 5',
    bottom: 'C22 10 11 15-2 14-17 13-28 5-34-8',
    lid: 'C23 1 15-9 3-12-11-15-23-12-34-5',
    rim: 'M-32-5C-25 10-9 15 4 14q8 0 15-4',
    crease: 'M-27-17q16-11 38-6',
    iris: [1, -2, 13.2, 17.8],
  },
};

const specialtyShape = {
  slit: 'up', star: 'round', glow: 'almond', optic: 'opal', radiant: 'almond', crystal: 'opal', moonEye: 'sleepy',
};

function irisStriae(colors, ink) {
  const warm = mix(colors.iris, '#ffe4d9', .47);
  const dark = mix(colors.iris, ink, .63);
  return Array.from({ length: 14 }, (_, index) => {
    const theta = (.04 + index * .07) * Math.PI;
    const x = Math.cos(theta);
    const y = Math.sin(theta);
    const r = 9 + (index % 3) * .85;
    const command = 'M' + (14.2 * x).toFixed(2) + ' ' + (16.9 * y).toFixed(2) +
      'Q' + (11.8 * x - y).toFixed(2) + ' ' + (14.1 * y + x).toFixed(2) + ' ' +
      (r * x).toFixed(2) + ' ' + ((r + 1) * y).toFixed(2);
    return line(command, index % 3 === 0 ? dark : warm, index % 4 === 0 ? .9 : .65, .43);
  }).join('');
}

function drawIris(kind, paint, shape, right) {
  const { ids, colors, ink } = paint;
  const [cx, cy, rx, ry] = shape;
  const reflection = right ? 1 : -1;
  const ultraviolet = ['opal', 'star', 'radiant', 'crystal', 'moonEye'].includes(kind);
  const rim = mix(colors.iris, ink, .66);
  const pale = mix(colors.iris, '#fff0fa', .71);
  const facet = mix(colors.iris, ultraviolet ? '#a2bbff' : '#e0f7f9', .42);
  const pupil = mix(colors.iris, '#20152f', .82);
  const scaled = `translate(${cx} ${cy}) scale(${rx / 16} ${ry / 19})`;
  return `<g data-layer="iris" transform="${scaled}">` +
    `<ellipse rx="16" ry="19" fill="${ref(ultraviolet ? ids.opal : ids.iris)}" stroke="${rim}" stroke-width="1.35"/>` +
    path('M-14 5q5 5 11 4l3 3 4-2q6-.5 10-6-2 10-8 12-5 3-10 1-8-3-10-12Z', facet, 'none', 1, ' opacity=".54"') +
    `<ellipse cy="10" rx="13.8" ry="8" fill="${ref(ids.irisBloom)}"/>` +
    irisStriae(colors, ink) +
    line('M-13 7c2 7 7 11 14 11 5-.5 9-3 12-8', pale, .85, .83) +
    path('M-10 13q2 2 4 2.4l-.5 1q-2.7-.7-3.5-3.4Zm16 1.8q3-1 5-3-1.6 3.2-5 4.1Z', pale, 'none', 1, ' opacity=".78"') +
    (kind === 'slit'
      ? path('M0-13c4 6 5 12 0 22-4-9-4-16 0-22Z', pupil)
      : kind === 'star'
        ? star(.2, -1, 9, pupil) + star(.2, -1, 4.1, pale, .9)
        : kind === 'glow'
          ? `<ellipse rx="18" ry="18" fill="${ref(ids.glow)}"/>` + path('M0-7q5 9 0 16-5-7 0-16Z', '#fffff2')
          : `<ellipse cy="-1.5" rx="5.35" ry="8.5" fill="${pupil}"/>` +
            line('M-5 1c1 7 8 9 10 0', pale, .8, .43)) +
    (kind === 'optic'
      ? '<circle r="10.7" fill="none" stroke="' + pale + '" stroke-width="1.15"/>' +
        line('M-14 0h3m22 0h3m-14-16v5m0 22v5', '#f0faff', .9, .88)
      : kind === 'radiant' ? star(0, -1, 7.5, pale, .89) + star(0, -1, 3.4, '#fff8e4') :
        kind === 'crystal' ? path('M0-14 10-7 12 4 5 13-5 13-12 4-10-7Z', 'none', pale, 1.55) +
          line('M0-14v6m12 12-6-2m-18 2 6-2m11 11-3-5m-7 5 3-5', pale, .8, .88) :
        kind === 'moonEye' ? path('M6-10C-6-8-9 4-2 10q8 6 14-5C5 9-2 4 1-3Z', pale, 'none', 1, ' opacity=".86"') : '') +
    path('M-14-8c3-6 8-10 14-10 5 0 12 5 14 10-9-7-18-8-28 0Z', ink, 'none', 1, ' opacity=".34"') +
    `<ellipse cx="${reflection * 6.7}" cy="-8.6" rx="4.05" ry="3.07" fill="#fffdfa" transform="rotate(${reflection * 30} ${reflection * 6.7} -8.6)"/>` +
    path(reflection === 1 ? 'M-11 5q2-.6 3 1-1 2-3.3 1.2-1-.7.3-2.2Z' : 'M11 5q-2-.6-3 1 1 2 3.3 1.2 1-.7-.3-2.2Z', '#fffafa') +
    `<circle cx="${reflection * -5}" cy="11.5" r=".85" fill="${pale}"/>` +
    '</g>';
}

function drawEye(config, paint, anchor, right) {
  const { ids, ink, skinLine, colors } = paint;
  const { eyes, presentation, age } = config;
  const x = 256 + (right ? anchor.eyeX : -anchor.eyeX);
  const fullLash = presentation === 'feminine' && age !== 'elder';
  const sx = right ? -anchor.eyeW : anchor.eyeW;
  const sy = right ? anchor.eyeH * .97 : anchor.eyeH;
  const transform = `translate(${x} ${anchor.eyeY + (right ? .25 : -.25)}) scale(${sx} ${sy})`;
  const eyeInk = mix(ink, '#241a30', .66);
  const lidTint = mix(skinLine, '#a35f7c', .48);
  if (eyes === 'smile') {
    return `<g data-layer="eye" transform="${transform}">` +
      path('M-31 4C-17-18 12-15 28 3 9-10-13-9-31 4Z', eyeInk) +
      line('M-24 9q9 6 21 5m-28-11-3 2', skinLine, 1.25, .75) +
      line('M-22-5q9-8 19-8', mix(colors.hair, '#ffd5d1', .4), .95, .63) + '</g>';
  }

  const { outer, inner, top, bottom, lid, rim, crease, iris } = eyesByShape[specialtyShape[eyes] || eyes];
  const upper = 'M' + outer.join(' ') + top;
  const contour = upper + bottom + 'Z';
  const clip = right ? ids.eyeRight : ids.eyeLeft;
  const lash = fullLash
    ? 'M4 3c-5-.6-9-3-12-9 0 4 1.5 7 3.5 9-2 0-4-.5-6-1.8 2 3.7 5 5.2 9 5.2Z'
    : 'M3 3c-4-1.1-6-2.5-8.5-6.5.2 3.5 2.3 6.7 5.7 8.7Z';
  return `<g data-layer="eye" transform="${transform}">` +
    `<defs><clipPath id="${clip}">${path(contour, '#fff')}</clipPath></defs>` +
    path(contour, eyes === 'glow' ? mix(colors.iris, ink, .88) : ref(ids.white)) +
    `<g clip-path="${ref(clip)}">` +
      drawIris(eyes, paint, iris, right) +
      path(upper + 'l0 4C14-7 4-11-4-10-14-10-21-4-28 5Z', eyeInk, 'none', 1, ' opacity=".17"') +
    '</g>' +
    line(rim, mix(skinLine, eyeInk, .25), 1.02, .86) +
    path('M' + inner.join(' ') + 'q-2.8 2.9-5.8 3.4 3.3-3.9 5.8-3.4Z', lidTint, 'none', 1, ' opacity=".76"') +
    path(upper + lid + 'Z', eyeInk) +
    line(upper, eyeInk, fullLash ? 1.88 : 1.55) +
    path(lash, eyeInk, 'none', 1, ` transform="translate(${outer[0] + 2} ${outer[1] - 3})"`) +
    line(crease, lidTint, fullLash ? 1.25 : 1, .63) +
    (fullLash ? line('M' + (outer[0] + 5) + ' ' + (outer[1] + 9) + 'l-2 2.2', eyeInk, .9, .76) : '') +
    '</g>';
}

const browShapes = {
  soft: 'M-33 5C-17-5 8-9 26-3c2 .7 3 1.8 3 2.6-19-4.7-39-1.2-62 6Z',
  straight: 'M-30 0q31-6 58 1l1 4q-30-5-59-2Z',
  angle: 'M-31 6q16-15 29-13l29 7 3 4L-3-2q-11-2-28 11Z',
  stern: 'M-32-4Q-4-8 27 5l3 6Q-6-3-32 0Z',
  thick: 'M-34-1Q-9-15 25 2l5 10Q-4-3-34 5Z',
  elder: 'M-34 7Q-17-15 18-7l12 8-10 2 4 5Q-3-5-29 7l-2-4Z',
  willow: 'M-32 6C-19-7 3-11 24-7l6 3C8-8-15-1-32 6Z',
  boldArch: 'M-34 4q15-16 29-14l31 9 4 8L-6-3q-10-2-28 7Z',
};
const browTexture = {
  soft: 'M15-3q4 0 8 .7m-13-1.3 7 .1',
  straight: 'M15-1l7 .2m-5 1 7 .6',
  angle: 'M12-1l8 1.8m-11-4 6 1',
  stern: 'M9 .2l9 2.5m-.5-.8 7 2.7',
  thick: 'M8-1l10 4m-6-.3 10 5m-14-3 12 4.2',
  elder: 'M-28 1q20-9 40-5m-29 3q12-2 27-1',
  willow: 'M-10-2q12-4 24-4m1 1 8 .5',
  boldArch: 'M-15-3q12-6 25-1m2 .5 13 4m-10-1 9 2',
};

function drawBrows(config, paint, a) {
  if (config.brows === 'none') return '';
  const soft = ['soft', 'willow'].includes(config.brows);
  const color = config.brows === 'elder' ? mix(paint.colors.hair, '#f1e8df', .3) : mix(paint.colors.hair, paint.ink, soft ? .52 : .61);
  const lift = config.eyes === 'round' || config.eyes === 'star' ? 40 : config.eyes === 'sleepy' ? 31 : 35;
  return [-1, 1].map(side => `<g data-layer="brow" transform="translate(${256 + side * a.eyeX} ${a.eyeY - lift + (side === 1 ? -1.2 : 0)}) scale(${-side * a.eyeW} 1)">` +
    path(browShapes[config.brows], color, soft ? 'none' : paint.ink, config.brows === 'elder' ? .85 : .35) +
    line(browTexture[config.brows], mix(color, paint.hairLight, .6), .65, .6) +
    '</g>').join('');
}

function drawNose(nose, paint, y) {
  const extra = specialtyNose(nose, paint);
  if (extra) return `<g data-layer="nose" transform="translate(0 ${y})">${extra}</g>`;
  const { colors, shade, skinLine } = paint;
  const glint = mix(colors.skin, '#fff7ed', .75);
  const shape = {
    soft: path('M255-9c-.8 4-3 8-5 9 1.5 2.3 4.4 3.8 8.2 3.5-2.9-2.3-4.1-7-3.2-12.5Z', shade, 'none', 1, ' opacity=".38"') +
      path('M256.5 3q2.4-1.3 4 .2-2.6 1.1-4-.2Z', skinLine, 'none', 1, ' opacity=".58"'),
    point: path('M254-17q0 10-7 17 3 4 11 4-5-3-4-21Z', shade, 'none', 1, ' opacity=".66"') +
      line('M249 2q3 3 7 2m4-1 2-1.5', skinLine, 1.3, .78),
    straight: path('M252-22q2 15-6 24 5 4 14 2-8-3-7-8 3-8-1-18Z', shade, 'none', 1, ' opacity=".7"') +
      line('M249-12q0 5-2 10m.5 5q3 2 8 1.5m4.5-1 3-2', skinLine, 1.42, .79),
    hook: path('M252-29c4 10-1 19-5 26-5 10 8 12 17 8-8-2-5-7-3-13 2-7-2-16-9-21Z', shade) +
      line('M252-28q5 11-7 29-1 8 12 7m3-3q0-5 6-6', skinLine, 1.9, .9),
    round: path('M246-3q6-9 14-5 8 4 7 10-8 7-18 4-5-2-3-9Z', shade, 'none', 1, ' opacity=".64"') +
      line('M247 4q6 6 17 1m-18-8q2-5 8-6', skinLine, 1.5, .8),
  };
  return `<g data-layer="nose" transform="translate(0 ${y})">${shape[nose]}` +
    line(nose === 'round' ? 'M251-4q3-2 6-1' : 'M254-.8q1-1.6 4-1.5', glint, 1.65, .81) +
    (['straight', 'point', 'hook'].includes(nose) ? line('M255-13q2.2 4 1.8 7', glint, .85, .49) : '') + '</g>';
}

function drawMouth(mouth, paint, a) {
  const extra = specialtyMouth(mouth, paint);
  const transform = `translate(256 ${a.mouthY}) scale(${a.mouthW} 1) translate(-256 0)`;
  if (extra) return `<g data-layer="mouth" transform="${transform}">${extra}</g>`;
  const { ink, colors, ids } = paint;
  const tint = mix(colors.skin, '#a45467', .57);
  const edge = mix(tint, ink, .38);
  const bright = mix(colors.skin, '#fff3dc', .71);
  const shape = {
    smirk: path('M240 0q20 1 34-8-7 13-19 15-9 1-15-7Z', ref(ids.lip), 'none', 1, ' opacity=".71"') +
      line('M240-1q20 4 34-7m-2 0q2-2 3-1', edge, 1.45, .94) +
      line('M252 4q7 1 12-2', bright, 1, .75),
    softLips: path('M238 1c7-3 11-7 17-3 5-4 11 1 19 2-6 5-10 9-19 9-8 0-14-5-17-8Z', ref(ids.lip), 'none', 1, ' opacity=".89"') +
      line('M239 1q9-2 16 0 8-3 18-1', edge, 1.05, .86) +
      line('M249 5q6 2 12 0', bright, 1.15, .78),
    smile: path('M241-2q14 6 30-1-4 11-15 11-11 1-15-10Z', ref(ids.lip), 'none', 1, ' opacity=".72"') +
      path('M238-3c6 3.8 12 3.9 17 4 7 .2 13-2 18-5.2-4 5.2-10.7 7.3-17 7.3-7 0-14-2-18-6.1Z', edge) +
      line('M250 5q5 1.8 11 .1', bright, 1, .72),
    neutral: path('M245 .5q11-4 22-.5-2 7-11 7-7 0-11-6.5Z', ref(ids.lip), 'none', 1, ' opacity=".59"') +
      path('M242 1c4.8-2.8 9.2-2.5 13.1-1-5.4 0-8.3 1-13.1 1Zm14.4-.9c4.2-1.6 8.6-2 13.6-.9-4.1.3-8.6 1.1-13.6.9Z', edge) +
      line('M251 4.6q5 1.2 10-.1', bright, .85, .64),
    sad: line('M237 4q14-15 37 0', edge, 2) + line('M244 8q12-5 23-1m-31-7-3 6m43-6 3 6', tint, 1.3, .82),
    pout: path('M239 0q10-6 17-3 7-4 17 3-4 11-17 11-12 0-17-11Z', tint, 'none', 1, ' opacity=".72"') +
      line('M241 1q10 2 15 0 5 2 15-1', edge, 1.5),
    grin: path('M229-6q24 13 54-1-6 23-27 25-19-1-27-24Z', '#5e3549', edge, 2) +
      path('M231-4q23 9 50-1l-5 7q-23 7-42-1Z', '#fff4e3') +
      path('M242 13q15-9 29-1-14 9-29 1Z', tint),
    fang: path('M232-4q19 9 47-3-3 20-25 22-17-2-22-19Z', '#542a3b', edge, 2) +
      path('M235-3l6 12 5-8m20-3 5 10 5-13Z', '#fff2df') +
      path('M245 12q10-6 19-1-9 5-19 1Z', tint),
  };
  return `<g data-layer="mouth" transform="${transform}">${shape[mouth]}` +
    (!['smile', 'neutral'].includes(mouth) ? line('M251 10q5 1.1 8-.5', bright, 1.15, .55) : '') + '</g>';
}

function faceDetails(config, paint, a) {
  const { ids, colors, ink, shade, skinLine } = paint;
  const marks = config.markings;
  const tint = mix(shade, '#92435e', .34);
  const y = a.eyeY + 29;
  const cheekOpacity = marks === 'blush' ? .9 : config.rig === 'mechanical' ? .12 : config.rig === 'alien' ? .2 :
    config.age === 'youth' ? .42 : .27;
  const cheeks = `<g transform="translate(0 ${y})" opacity="${cheekOpacity}">` +
    `<ellipse cx="${240 - a.eyeX}" rx="34" ry="23" fill="${ref(ids.cheek)}"/><ellipse cx="${272 + a.eyeX}" rx="34" ry="23" fill="${ref(ids.cheek)}"/>` +
    (marks === 'blush' ? line('M179-2l-2 5m9-7-2 5m9-7-2 5m128-2-2 5m9-4-2 6m9-4-2 6', tint, 1.15, .5) : '') + '</g>';
  const freckles = [[174, 0], [181, 5], [189, 0], [197, 4], [204, 0], [308, 1], [315, 4], [323, -1], [332, 4], [338, 1]];
  const art = {
    freckles: freckles.map(([x, offset], index) => `<circle cx="${x}" cy="${y + offset}" r="${index % 3 === 0 ? 1.75 : 1.2}" fill="${tint}" opacity=".83"/>`).join(''),
    fox: `<g transform="translate(0 ${y - 281})">` +
      path('M158 274q22 4 49 0-17 12-41 8Zm11 15q16 2 31-3-10 10-26 10Zm185-15q-22 4-49 0 17 12 41 8Zm-11 15q-16 2-31-3 10 10 26 10Z', mix(colors.accent, '#a33357', .47)) + '</g>',
    scar: line('M318 204q-7 18-11 32m-8 25-9 13', mix(colors.skin, '#9b465e', .62), 2.5) +
      line('m312 223 8 2m-25 41 7 4', mix(colors.skin, '#ffe9d2', .66), 1.3),
    rune: jewel(256, a.eyeY - 57, .63, colors.accent, paint.goldLight, ink) +
      star(256, a.eyeY - 75, 4.4, colors.accent) + star(256, a.eyeY - 43, 3.4, colors.accent),
  };
  const ageLines = config.age === 'elder'
    ? line('M223 187q30-9 62-2m-51 6q23-4 42-1m-107 69-11 4m14 2-11 6m181-12 11 4m-14 2 11 6M192 279q18 0 29-6m70 0q11 6 29 6m-91 11q-13 12-13 25m67-25q13 12 13 25m-55 22q14 6 29 0', skinLine, 1.45, .75)
    : config.age === 'adult' ? line('M178 271q10 3 17 1m121 0q8 2 17-2', skinLine, 1.2, .55) : '';
  return cheeks + (art[marks] || specialtyMarkings(marks, paint, a)) + ageLines;
}

export function humanFace(config, paint, a, castShadow) {
  const { ids, ink, shade, colors } = paint;
  const silhouette = config.rig === 'mechanical' && config.face === 'angular' ? facetedHead : heads[config.face];
  const contour = mix(mix(ink, colors.skin, .22), '#63445e', .18);
  const jawShadow = mix(colors.skin, shade, .72);
  const underJaw = `M147 ${a.eyeY + 10}C157 ${a.chinY - 43} 210 ${a.chinY - 21} 247 ${a.chinY - 9}
    q8 3 15 0c52-20 87-61 100-${a.chinY - a.eyeY - 42}l12 94-36 45H174Z`;
  return `<g data-layer="face"><defs><clipPath id="${ids.face}">${path(silhouette, '#fff')}</clipPath></defs>` +
    path(silhouette, ref(ids.skin)) +
    `<g clip-path="${ref(ids.face)}">` +
      path(silhouette, 'none', jawShadow, 8, ' opacity=".33" transform="translate(-3 -1)"') +
      path(underJaw, ref(ids.skinTurn), 'none', 1, ' opacity=".51"') +
      `<ellipse cx="233" cy="${a.eyeY + 24}" rx="95" ry="62" fill="${ref(ids.faceLight)}"/>` +
      line(`M187 ${a.chinY - 48}q8 11 23 23m78 2q17-11 28-23`, mix(colors.skin, '#fff4e6', .49), 1.05, .39) +
      (config.rig === 'alien' ? alienCranium(paint) : '') +
      castShadow + faceDetails(config, paint, a) + '</g>' +
    line(silhouette, contour, config.presentation === 'masculine' ? 1.98 : 1.77, .98) +
    drawBrows(config, paint, a) +
    (specialEyes(config, paint, a, drawEye, drawIris) ?? (drawEye(config, paint, a, false) + drawEye(config, paint, a, true))) +
    drawNose(config.nose, paint, a.noseY) + drawMouth(config.mouth, paint, a) + '</g>';
}

export function skullFace(config, paint) {
  const { ids, ink, colors, shade } = paint;
  const silhouette = 'M256 88c-62 0-105 40-109 103-2 39 1 64 18 83 9 11 15 18 15 28l6 30q25 37 70 39 45-2 70-39l6-30c0-10 6-17 15-28 17-19 20-44 18-83-4-63-47-103-109-103Z';
  const socket = side => `<g transform="translate(${256 + side * 53} 226) scale(${-side} 1)">` +
    path('M-39-5c3-20 23-33 44-32 15 1 30 9 34 22 4 15-7 36-20 44-14 8-35 7-48-2C-39 20-43 9-39-5Z', mix('#281e32', colors.iris, .09), '#706171', 2.3) +
    path('M-33-1q19-25 46-26 15-1 25 7-11-16-29-17-29 1-39 15Z', '#ab9292', 'none', 1, ' opacity=".34"') +
    (config.eyes === 'glow'
      ? `<ellipse rx="33" ry="29" fill="${ref(ids.glow)}"/>` + path('M0-16c9 11 8 21 0 32-7-8-9-19 0-32Z', colors.iris) + star(0, 0, 10, '#fffff0')
      : line('M-22 18q18 11 33 3', shade, 1.5, .45)) +
    line('M-33 27q23 16 50 8', mix(colors.skin, '#fff8e6', .65), 2.3, .8) + '</g>';
  const row = lower => Array.from({ length: 8 }, (_, index) => {
    const x = 207 + index * 12.25;
    const y = (lower ? 331 : 307) + Math.abs(index - 3.5) * -.9;
    return `<g transform="translate(${x} ${y})">` +
      path(lower ? 'M1 0q5-4 10 0l-1 12q-4 2-8-1Z' : 'M1 0q5 2 10 0l-.4 13q-4 5-9.6 0Z', ref(ids.skin), '#7f6a70', 1.05) +
      line(lower ? 'M4 4v5' : 'M4 3v6', '#fff6df', 1.3, .7) + '</g>';
  }).join('');
  return `<g data-layer="skull">` + path(silhouette, ref(ids.skin), ink, 3) +
    path('M161 187c13-62 45-81 95-87 49 5 82 26 95 87-23-56-57-66-95-66-43 0-77 17-95 66Z', '#fff9ea', 'none', 1, ' opacity=".36"') +
    path('M151 240q14 25 47 38l-6 20q16 46 64 59 47-13 64-59l-6-20q33-13 47-38-2 23-23 44l-12 48q-34 41-70 39-36 2-70-39l-12-48q-21-21-23-44Z', shade, 'none', 1, ' opacity=".81"') +
    line('M167 186q29-20 53-9m125 9q-29-20-53-9M179 282q13-12 34-5m120 5q-13-12-34-5', '#827078', 2.1, .82) +
    socket(-1) + socket(1) +
    `<g data-layer="bone-nose">${path('M253 253q-8 12-14 29-2 8 9 8l8-6 8 6q11 0 9-8-7-18-14-29-3-5-6 0Z', '#3d3042', '#827078', 1.7)}</g>` +
    path('M201 306q30-13 55-5 24-8 55 5l-4 28q-23 20-51 22-31-4-51-22Z', '#443544', '#866d70', 1.9) +
    `<g data-layer="bone-teeth">${row(false)}${row(true)}</g>` +
    line('M200 300q8-6 17-6m95 6q-8-6-17-6m-56 66q18 7 34 0M179 163l7-13-2-10 11-14m131 119 11 5 4 11', '#8b7580', 1.6, .81) +
    (config.markings === 'rune' ? jewel(256, 153, 1.03, colors.iris, paint.goldLight, ink) +
      line('M233 153h10m26 0h10m-27-21 4-7 4 7m-7 40 3 6 3-6', paint.gold, 1.45) :
      config.markings === 'scar' ? line('m288 130 12 24-6 12 15 17', '#78606c', 2) : '') + '</g>';
}
