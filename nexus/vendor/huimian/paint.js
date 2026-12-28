export const ref = id => `url(#${id})`;

export function mix(from, to, amount) {
  const a = Number.parseInt(from.slice(1), 16);
  const b = Number.parseInt(to.slice(1), 16);
  return '#' + [16, 8, 0].map(shift => {
    const start = (a >> shift) & 255;
    const end = (b >> shift) & 255;
    return Math.round(start + (end - start) * amount).toString(16).padStart(2, '0');
  }).join('');
}

export function path(d, fill, stroke = 'none', width = 1, extra = '') {
  return d ? `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${extra}/>` : '';
}

export function line(d, stroke, width = 1, opacity = 1) {
  return path(d, 'none', stroke, width, opacity === 1 ? '' : ` opacity="${opacity}"`);
}

export function linear(id, stops, direction = 'x1="0%" y1="0%" x2="66%" y2="100%"') {
  const body = stops.map(([offset, color, opacity]) =>
    `<stop offset="${offset}" stop-color="${color}"${opacity === undefined ? '' : ` stop-opacity="${opacity}"`}/>`,
  ).join('');
  return `<linearGradient id="${id}" ${direction}>${body}</linearGradient>`;
}

export function radial(id, stops) {
  const body = stops.map(([offset, color, opacity]) =>
    `<stop offset="${offset}" stop-color="${color}" stop-opacity="${opacity ?? 1}"/>`,
  ).join('');
  return `<radialGradient id="${id}">${body}</radialGradient>`;
}

export function star(x, y, size, color, opacity = 1) {
  return path(`M0 ${-size}Q1 ${-size * .17} ${size * .7} 0 1 ${size * .17} 0 ${size} -1 ${size * .17} ${-size * .7} 0 -1 ${-size * .17} 0 ${-size}Z`,
    color, 'none', 1, ` transform="translate(${x} ${y})" opacity="${opacity}"`);
}

export function jewel(x, y, size, stone, metal, ink) {
  return `<g transform="translate(${x} ${y}) scale(${size})">` +
    path('M0-12 8.5-7.5 12 0 6 8 0 12-6 8-12 0-8.5-7.5Z', metal, ink, 1) +
    line('M-10-.9l3-6.1 7-4m1.8 21.3 5.2-4.1L11 1', '#fff8e9', .67, .82) +
    path('M0-8 8 0 0 8-8 0Z', stone, ink, .85) +
    path('M0-7.6 7.6 0 .4 2.2-4.4-1.6Z', mix(stone, '#ffffff', .55)) +
    path('M.4 2.2 7.6 0 0 7.7-7.6 0Z', mix(stone, ink, .39)) +
    path('M0-7 2.8-1 .4 2.2-4.4-1.6Z', '#fff7ee', 'none', 1, ' opacity=".81"') +
    line('M-4.6-.9l4.8 2.6L4.9.4', '#fff6f1', .65, .71) + '</g>';
}

function lightness(hex) {
  const rgb = Number.parseInt(hex.slice(1), 16);
  return ((rgb >> 16) * .2126 + ((rgb >> 8) & 255) * .7152 + (rgb & 255) * .0722) / 255;
}

export function portraitPaint({ colors, background, rig }, prefix) {
  const ids = Object.fromEntries(['skin', 'faceLight', 'skinTurn', 'lip', 'neck', 'hair', 'backHair', 'cascade', 'cascadeBack', 'sheen', 'hairGlint',
    'iris', 'opal', 'irisBloom', 'white', 'glow', 'cheek', 'cloth', 'clothGlint', 'trim', 'satin', 'metal', 'background', 'ambient', 'face', 'eyeLeft', 'eyeRight', 'eyeSolo',
    'feathers', 'membrane', 'glass', 'skinMetal'].map(name => [name, `${prefix}-${name}`]));
  const { skin, hair, iris, cloth, accent } = colors;
  const ink = rig === 'skull' ? '#3d3546' : mix('#251f33', hair, .2);
  const complexion = lightness(skin);
  const shadowTone = ({ skull: '#746679', mechanical: '#606887', alien: '#5d568b' })[rig] ?? mix('#805169', '#c57d82', complexion);
  const shade = mix(skin, shadowTone, .39);
  const skinLine = mix(skin, ink, .51);
  const hairShade = mix(hair, '#211b35', .52);
  const hairLine = mix(ink, hair, .35);
  const hairLight = mix(hair, '#edf0ff', .47);
  const clothShade = mix(cloth, '#222239', .52);
  const clothLight = mix(cloth, '#f4eefc', .48);
  const gold = mix(accent, '#493547', .4);
  const goldLight = mix(accent, '#fff4d8', .54);
  const sclera = mix(rig === 'demon' ? '#fff0d5' : '#fffaf7', hair, .1);
  const brightness = lightness(background.color);
  const skinStops = rig === 'mechanical'
    ? [['0%', shade], ['40%', mix(skin, '#fcf2fc', .48)], ['61%', mix(skin, '#fff7f8', .27)], ['78%', skin], ['100%', shade]]
    : rig === 'alien'
      ? [['0%', mix(skin, '#b6a4dd', .19)], ['58%', mix(skin, '#e5f4e9', .18)], ['81%', skin], ['100%', shade]]
      : [['0%', mix(skin, '#e8c6d7', .14)], ['35%', mix(skin, '#fff5ed', .11 + .16 * complexion)],
        ['63%', mix(skin, '#fff2e9', .08 + .2 * complexion)], ['85%', skin], ['100%', shade]];
  const defs =
    linear(ids.skin, skinStops, 'x1="25%" y1="5%" x2="72%" y2="102%"') +
    radial(ids.faceLight, [['0%', mix(skin, '#fffaf4', .33 + .29 * complexion), .56],
      ['54%', mix(skin, '#ffeadb', .35), .24], ['100%', skin, 0]]) +
    linear(ids.skinTurn, [['0%', shade, .64], ['42%', shade, .27], ['100%', mix(shade, '#c297bd', .3), .7]], 'x1="15%" y1="6%" x2="70%" y2="100%"') +
    linear(ids.lip, [['0%', mix(shade, '#c67683', .45), .7], ['78%', mix(skin, '#e6a3a0', .55), .51], ['100%', skin, 0]], 'x2="0%" y2="100%"') +
    linear(ids.neck, [['0%', mix(skin, ink, .35)], ['49%', shade], ['85%', skin], ['100%', mix(skin, '#ffe9d9', .24)]], 'x1="34%" y1="11%" x2="63%" y2="86%"') +
    linear(ids.hair, [['0%', mix(hair, '#edebff', .27)], ['24%', mix(hair, '#e9e9fa', .13)], ['52%', hair],
      ['74%', mix(hair, '#443562', .24)], ['100%', hairShade]], 'x1="21%" y1="5%" x2="74%" y2="98%"') +
    linear(ids.backHair, [['0%', mix(hair, '#dbcdfc', .14)], ['39%', hairShade], ['77%', mix(hair, '#312a48', .55)],
      ['100%', mix(mix(hair, accent, .15), '#211b32', .49)]], 'x1="20%" y1="0%" x2="66%" y2="100%"') +
    linear(ids.cascade, [['0%', mix(hair, '#eaf0ff', .14)], ['38%', mix(hair, '#f2eaff', .1)], ['69%', hair], ['100%', mix(hair, '#302247', .27)]], 'x1="36%" y1="1%" x2="61%" y2="99%"') +
    linear(ids.cascadeBack, [['0%', mix(hair, '#362541', .36)], ['50%', mix(hair, '#302342', .34)], ['100%', mix(mix(hair, accent, .13), '#302247', .19)]]) +
    linear(ids.sheen, [['0%', hairLight, .18], ['42%', hairLight, .75], ['71%', mix(hairLight, '#fff1ef', .23), .54], ['100%', hairLight, .04]]) +
    linear(ids.hairGlint, [['0%', hairLight, .12], ['33%', mix(hairLight, '#fff5ee', .47), .8],
      ['66%', hairLight, .31], ['100%', mix(hairLight, accent, .3), 0]], 'x1="14%" y1="13%" x2="88%" y2="100%"') +
    linear(ids.iris, [['0%', mix(iris, '#170f29', .73)], ['48%', mix(iris, '#2c1b4c', .26)], ['73%', iris], ['100%', mix(iris, '#e7f7ff', .69)]], 'x2="4%" y2="100%"') +
    linear(ids.opal, [['0%', mix(iris, '#190f35', .74)], ['44%', mix(iris, '#2d1c58', .18)], ['69%', iris], ['100%', mix(iris, '#f6dbff', .72)]], 'x2="9%" y2="100%"') +
    radial(ids.irisBloom, [['0%', mix(iris, '#f5ffff', .66), .86], ['59%', iris, .56], ['100%', iris, 0]]) +
    linear(ids.white, [['0%', mix(sclera, '#675572', .41)], ['48%', sclera], ['100%', '#fffaf6']], 'x2="0%" y2="100%"') +
    linear(ids.cloth, [['0%', mix(cloth, '#dfdbf5', .39)], ['28%', mix(cloth, '#f0ddeb', .14)], ['52%', cloth],
      ['81%', mix(cloth, '#27223c', .4)], ['100%', clothShade]], 'x1="18%" y1="0%" x2="68%" y2="99%"') +
    linear(ids.clothGlint, [['0%', clothLight, .04], ['24%', mix(cloth, '#faf2ef', .67), .83],
      ['57%', mix(clothLight, accent, .22), .45], ['100%', clothLight, 0]], 'x1="9%" y1="12%" x2="85%" y2="100%"') +
    linear(ids.trim, [['0%', '#fff9f3'], ['42%', mix('#e8e0dc', cloth, .21)], ['100%', mix('#ded6e7', cloth, .6)]]) +
    linear(ids.satin, [['0%', '#fff9f3'], ['55%', mix('#f7f2f9', cloth, .12)], ['100%', mix('#e9e5f4', cloth, .34)]]) +
    linear(ids.metal, [['0%', '#fff9e5'], ['30%', goldLight], ['51%', gold], ['69%', accent], ['100%', gold]]) +
    radial(ids.glow, [['0%', '#ffffee'], ['23%', mix(iris, '#ffffff', .29), .88], ['66%', iris, .25], ['100%', iris, 0]]) +
    radial(ids.cheek, [['0%', mix(skin, '#ee8a9b', .72), .71], ['60%', mix(skin, '#ea8b94', .58), .34], ['100%', skin, 0]]) +
    linear(ids.background, [['0%', mix(background.color, '#e5d2fd', .16 - brightness * .08)], ['55%', background.color], ['100%', mix(background.color, '#332944', .20 - brightness * .11)]]) +
    radial(ids.ambient, [['0%', mix(background.color, '#fff8f1', .59), .63], ['58%', mix(background.color, '#fff8f1', .43), .31], ['100%', background.color, 0]]) +
    linear(ids.skinMetal, [['0%', mix(skin, '#fff7ff', .62)], ['28%', skin], ['51%', mix(skin, '#425276', .56)],
      ['73%', mix(skin, '#dcefff', .48)], ['100%', shade]]) +
    linear(ids.feathers, [['0%', '#fff7ec'], ['43%', mix(accent, '#faf1ff', .69)], ['76%', mix(accent, '#d0ccf2', .49)], ['100%', mix(accent, ink, .35)]]) +
    linear(ids.membrane, [['0%', mix(accent, '#f3e8ff', .43)], ['52%', mix(accent, cloth, .42)], ['100%', mix(accent, ink, .62)]]) +
    linear(ids.glass, [['0%', mix(iris, '#f0f8ff', .47), .43], ['51%', mix(iris, '#e6fbff', .51), .1],
      ['100%', mix(iris, ink, .31), .48]], 'x2="14%" y2="100%"');
  return { colors, ids, ink, shade, skinLine, hairShade, hairLine, hairLight, clothShade, clothLight, gold, goldLight, defs };
}

export function backdrop(paint) {
  const { ids, colors } = paint;
  const specks = [[82, 174, 4.4], [430, 137, 6], [74, 336, 3], [437, 310, 3.9], [94, 149, 2], [452, 164, 2.4]];
  return path('M0 0h512v512H0Z', ref(ids.background)) +
    `<ellipse cx="251" cy="212" rx="275" ry="242" fill="${ref(ids.ambient)}"/>` +
    specks.map(([x, y, size]) => star(x, y, size, colors.accent, .5)).join('');
}
