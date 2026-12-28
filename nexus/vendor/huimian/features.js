import { jewel, line, mix, path, ref, star } from './paint.js';

function alienEye(paint, x, y, scale, drawIris) {
  const { colors, ids, ink, skinLine } = paint;
  const outline = 'M-44 1C-35-20-18-27 0-27s34 8 44 26C32 19 18 27-1 27S-34 17-44 1Z';
  return '<g data-layer="eye" transform="translate(' + x + ' ' + y + ') scale(' + scale + ')">' +
    '<defs><clipPath id="' + ids.eyeSolo + '">' + path(outline, '#fff') + '</clipPath></defs>' +
    path(outline, mix(colors.iris, '#1b2036', .78), ink, 2.7) +
    '<g clip-path="' + ref(ids.eyeSolo) + '">' + drawIris('opal', paint, [0, -1, 25, 28], false) +
    line('M-42 0C-24-12 22-13 42 0', colors.iris, 1.2, .28) + '</g>' +
    line('M-43 1C-32-18-16-26 0-26s33 9 44 25', ink, 3.8) +
    line('M-34-22q18-17 42-13m-33 59q19 9 34 6', skinLine, 2, .82) +
    line('M-32 11q11 13 27 15', mix(colors.skin, '#edffff', .53), 1.8, .83) + '</g>';
}

export function specialEyes(config, paint, a, drawEye, drawIris) {
  const { colors, ids, ink, skinLine } = paint;
  const { eyes } = config;
  const cool = mix(colors.iris, '#ecffff', .74);
  const dark = mix(colors.iris, '#151621', .86);
  if (eyes === 'cyclops') return alienEye(paint, 256, a.eyeY - 4, 1.13, drawIris);
  if (eyes === 'triad') {
    const sideConfig = { ...config, eyes: config.rig === 'divine' ? 'radiant' : 'opal' };
    const lowered = { ...a, eyeY: a.eyeY + 3, eyeW: a.eyeW * .92, eyeH: a.eyeH * .84 };
    return drawEye(sideConfig, paint, lowered, false) + drawEye(sideConfig, paint, lowered, true) +
      alienEye(paint, 256, a.eyeY - 51, .49, drawIris);
  }
  if (eyes === 'asym') {
    return drawEye({ ...config, eyes: 'glow' }, paint,
      { ...a, eyeX: a.eyeX - 2, eyeY: a.eyeY - 12, eyeH: a.eyeH * 1.15 }, false) +
      drawEye({ ...config, eyes: 'slit' }, paint,
        { ...a, eyeX: a.eyeX + 6, eyeY: a.eyeY + 9, eyeW: a.eyeW * .7, eyeH: a.eyeH * .73 }, true);
  }
  if (eyes === 'compound' || eyes === 'sensor') {
    return [-1, 1].map(side => {
      const art = eyes === 'compound' ?
        path('M-33-2q3-24 34-24 24 1 32 19-4 22-26 29-20 8-40-24Z', ref(ids.opal), ink, 2.85) +
        path('M-30-4q11-24 32-19l-8 12-15 2Zm27-7 11-11 13 6 3 12-12 6Zm-15 5 15-1 13 12-6 14-13-1Z', cool, 'none', 1, ' opacity=".36"') +
        path('M26-3l-11 8-7 15q18-4 23-22Z', colors.iris, 'none', 1, ' opacity=".7"') +
        line('M-29-4l11-2 15-1 13 12 16-8m-29-4 10-16m3 28-6 14m-22-25 9 24', cool, 1.3, .78) +
        line('M-26-12q5-7 13-9m4 36 6 .8m24-10 5-6', '#fffdfa', 2, .88) +
        line('M-28-19q13-15 37-12m-27 55 9 4m30-49 14 15', skinLine, 1.65, .86) :
        path('M-34-7l10-17h43l15 16-4 24-19 10h-32l-13-13Z', mix(colors.skin, ink, .6), ink, 2.3) +
        path('M-27-5l7-12h36l12 11-4 18-14 8h-27l-10-10Z', dark, cool, .95) +
        '<ellipse rx="23" ry="18" fill="' + ref(ids.glow) + '"/>' +
        '<circle r="11.5" fill="' + dark + '" stroke="' + colors.iris + '" stroke-width="1.85"/>' +
        '<circle r="6.6" fill="' + colors.iris + '"/><circle cx="-2.5" cy="-2.5" r="2.5" fill="' + cool + '"/>' +
        line('M-21-19h24m-26 35 5 5h16M15 17l11-8', cool, 1.3, .76) +
        line('M-21-2h6m29 0h8M0-15v3m0 25v3', cool, 1.1, .83);
      return '<g data-layer="eye" transform="translate(' + (256 + side * a.eyeX) + ' ' + a.eyeY + ') scale(' + -side + ' 1)">' +
        art + '</g>';
    }).join('');
  }
  if (eyes === 'scan') {
    return '<g data-layer="eye" transform="translate(256 ' + a.eyeY + ')">' +
      path('M-90-12l16-10 40 4 34 11 34-11 40-4 16 10-6 21-24 11H25L0 11l-25 9h-35L-84 9Z', dark, ink, 2.4) +
      path('M-83-9l12-7 34 4L0-1l37-11 34-4 12 7-5 14-20 9H28L0 7l-28 7h-30l-20-9Z', mix(colors.iris, ink, .63), colors.iris, 1.4) +
      line('M-73-7l31 2 17 10H25l17-10 31-2', cool, 2.7, .95) +
      line('M-68 1l4 4 19 4m113-8-4 4-19 4m-62-4 7 3h20l7-3', colors.iris, 1.15, .95) +
      [-55, -29, 0, 29, 55].map(x => star(x, x === 0 ? 5 : -1, x === 0 ? 4.2 : 2.4, cool)).join('') + '</g>';
  }
  return null;
}

export function specialtyNose(nose, paint) {
  const { colors, ink, shade, skinLine } = paint;
  const shine = mix(colors.skin, '#fff7ed', .68);
  const edge = mix(skinLine, ink, .4);
  const designs = {
    snub: () =>
      path('M250-12q5 3 10 0l10 12q-1 9-14 8-10 1-15-6Z', shade, 'none', 1, ' opacity=".71"') +
      line('M244 3q2 5 8 2m9 0q5 3 8-2', skinLine, 1.8) + line('M251-1q6-3 12-.5', shine, 1.9),
    muzzle: () =>
      path('M239-3q17-12 34 0-1 12-17 15-13-2-17-15Z', shine, 'none', 1, ' opacity=".39"') +
      path('M247-2q8-4 18 0-2 7-9 10-6-2-9-10Z', mix(colors.skin, '#725161', .67), edge, 1.1) +
      line('M253-1q3-1 6 0', shine, 1.4) + line('M256 8v5', skinLine, 1, .8),
    vent: () =>
      path('M245-6l11-8 11 8 2 10-13 5-13-5Z', mix(colors.skin, '#647187', .46), edge, 1.2) +
      line('M248-6l8-5 8 5m-15 10h3m8 0h3', mix(colors.iris, '#f2fffc', .61), 1.3) +
      line('M253-1h6m-13-1 1 2m18-2-1 2', ink, 1.3, .86),
    gills: () =>
      path('M247-8q-8 3-9 12 8 1 11-5Zm18 0q8 3 9 12-8 1-11-5Z', edge) +
      line('M239 7q8 1 11-5m23 5q-8 1-11-5m-9-11 3-3 3 3', shine, 1.45, .87),
    beak: () =>
      path('M248-12q9-10 15 0l11 15-18 17-18-17Z', mix(colors.accent, colors.skin, .28), edge, 1.85) +
      path('M256-13l18 16-18 17 5-18Z', mix(colors.accent, ink, .31)) +
      line('M245 2l9-13m-9 15 8 9', shine, 1.6, .84),
  };
  return designs[nose]?.() ?? null;
}

export function specialtyMouth(mouth, paint) {
  const { colors, ink, shade, skinLine } = paint;
  const edge = mix(skinLine, ink, .46);
  const gloss = mix(colors.skin, '#f9eae1', .65);
  const light = mix(colors.iris, '#f4fcff', .62);
  const designs = {
    tusks: () =>
      path('M222-4q32 12 67 0-11 23-33 23-20-1-34-23Z', mix(colors.skin, '#432337', .74), edge, 1.8) +
      path('M225-2q28 10 61 0-5 8-11 10-20 6-37 0-7-3-13-10Z', '#f3e5cb') +
      path('M227 10q-12-2-13-24 11 14 21 15Zm58 0q12-2 13-24-11 14-21 15Z', '#fff2d6', edge, 1.4) +
      line('M244 16q12 4 24 0', gloss, 1.2, .77),
    stitch: () =>
      path('M226 2q20-7 30-3 12 3 30-3l-8 8q-12 5-23 3-16-3-29-5Z', shade, 'none', 1, ' opacity=".77"') +
      line('M225 2q15-4 30 0t32-5M234-4l2 12m12-16 1 14m10-11-2 15m15-14-2 12m12-15-1 10', edge, 1.55, .93) +
      line('M237 7l.5 2m12-2 .4 2m9 1 .6 2m13-4 .6 2', gloss, 1.2, .74),
    seam: () =>
      path('M228-2l14-4h30l12 4-9 12-19 4-20-4Z', mix(colors.skin, ink, .69), ink, 1.3) +
      line('M237 2h38m-29 5h19', colors.iris, 1.6, .89) +
      line('M250 1v6m6-7v8m6-7v6', light, 1.05, .94) +
      line('M234-5l10-3h25', gloss, 1.35, .76),
    split: () =>
      path('M223-2q17-9 33 0 16-9 33 0-11 17-24 12l-9-5-9 5q-13 5-24-12Z', mix(colors.skin, '#604058', .56), edge, 1.35) +
      line('M226 0q16-1 30 5 13-6 30-5', edge, 1.55) +
      line('M236-3q7-1 12 2m16 0q6-3 13-2m-26 14q5 4 10 0', gloss, 1.1, .81),
    beakline: () =>
      path('M237-1q11 1 19 4 8-3 19-4-7 15-19 16-11-1-19-16Z', mix(colors.accent, shade, .52), edge, 1.45) +
      line('M245 6q11 6 22 0', gloss, 1.2, .66),
  };
  return designs[mouth]?.() ?? null;
}

export function alienCranium(paint) {
  const { colors, skinLine, shade } = paint;
  const light = mix(colors.skin, '#f2eafb', .57);
  return path('M159 149q20-48 94-56-33 10-55 34-26 28-37 73-7-21-2-51Z', light, 'none', 1, ' opacity=".36"') +
    path('M293 94c56 16 74 61 78 108l-14 50-16-13q5-42-10-79-10-28-38-66Z', shade, 'none', 1, ' opacity=".38"') +
    line('M181 153q14-26 39-40m-41 55q6-17 17-30m145 5q16 23 18 53', light, 1.65, .71) +
    line('M171 202q3-23 13-38m160-4q10 20 11 40', skinLine, 1.15, .55);
}

export function specialtyMarkings(mark, paint, a) {
  const { colors, ids, ink, shade, skinLine } = paint;
  const light = mix(colors.accent, '#fff6e3', .54);
  const tint = mix(colors.skin, colors.accent, .46);
  const rim = mix(colors.skin, ink, .53);
  const mirrored = draw => [-1, 1].map(side => '<g transform="translate(256 ' + (a.eyeY + 26) +
    ') scale(' + side + ' 1)">' + draw() + '</g>').join('');
  const marks = {
    whiskers: () => mirrored(() =>
      line('M57 0q11 0 26-5M59 6q15 1 28-3', mix(colors.hair, skinLine, .58), 1.45, .77) +
      '<circle cx="56" cy="-2" r="1.45" fill="' + skinLine + '"/><circle cx="65" cy="3" r="1.2" fill="' + skinLine + '"/>'),
    scales: () => mirrored(() =>
      path('M63 1l8-7 8 8-8 7Zm13 8 8-7 7 7-7 8Zm-15 5 7-5 6 7-7 7Zm12 11 6-6 6 6-7 6Z', tint, rim, 1.05, ' opacity=".9"') +
      line('M66 1l5-4 5 5m3 7 5-4 4 4m-24 6 4-3 4 4', light, 1.1, .95)),
    celestial: () => '<g transform="translate(256 ' + (a.eyeY - 73) + ')">' +
      jewel(0, 0, .54, colors.accent, light, skinLine) + line('M-16 0h5m22 0h5M0-15v5m0 20v5', light, 1.2) + '</g>',
    circuit: () => mirrored(() =>
      path('M39 37l19-9 11-15 23-7 14-24 3 34-19 34-39 24-14-6Z', mix(colors.skin, '#647696', .48), 'none', 1, ' opacity=".66"') +
      line('M36 58l16 5 23-15 13-21 12-5m-43 6 14-16 24-7 11-23', rim, 1.5, .82) +
      line('M70 45l13-23 15-5m-55 40 8 2 13-9', light, 1.25, .92) +
      jewel(78, 20, .33, colors.iris, light, ink)),
    chassis: () => {
      const shell = mix(colors.skin, '#566681', .49);
      const casing = ref(ids.skinMetal);
      const edge = mix(shell, ink, .52);
      const led = mix(colors.iris, '#eafcff', .66);
      return path('M140 183l21-54 40-28 55-16 60 15 36 30 20 54-12 38-41-12-24-25-39 9-39-9-24 25-41 12Z', casing, edge, 2.1) +
        path('M172 129l43-28 16 12-16 47-24 27-32 14 12-21Z', shell, edge, 1.6) +
        path('M340 129l-43-28-16 12 16 47 24 27 32 14-12-21Z', shell, edge, 1.6) +
        path('M221 112l18-20h35l17 20-5 41-30 20-30-20Z', casing, edge, 1.65) +
        path('M236 131l20-13 20 13-3 15-17 11-17-11Z', mix(colors.iris, ink, .77), edge, 1.45) +
        line('M160 207l34-13 24-28m134 41-34-13-24-28m-111-21 13-16 17-9m94 0 17 9 13 16', led, 1.4, .87) +
        line('M229 118l13-17h24m-26 33 16-11 15 11m-21 13h12', light, 1.75, .88) +
        jewel(256, 137, .57, colors.iris, led, ink) +
        mirrored(() =>
          path('M26 48l19-9 16-21 29-8 16-27 2 38-17 29-43 26-15-11Z', casing, edge, 1.45) +
          line('M32 55l20-10 15-22 27-8m-38 40 17-12 13-14m5-40 7-8', led, 1.45, .87) +
          jewel(78, 32, .3, colors.iris, light, ink));
    },
    pixels: () => mirrored(() =>
      line('M57 8h11l7-8h14m-27 15h18l7-7h9', skinLine, 1.5, .91) +
      path('M61 3h4v4h-4Zm13 11h5v5h-5ZM85-5h7v4h-7Zm1 16h4v5h-4Z', colors.accent, 'none', 1, ' opacity=".93"')),
    biolume: () => mirrored(() =>
      path('M49 8q19 1 38-12l7 8Q79 23 62 25Zm15 23q18-7 29-21l-5 16-16 13Z', mix(colors.skin, colors.accent, .67), 'none', 1, ' opacity=".45"') +
      line('M57 14q13 1 28-11m-20 28q14-7 21-16', light, 1.45, .89) +
      star(58, 25, 2.5, light) + star(78, 10, 2.8, '#fff7db') + star(93, 2, 2.3, light)) +
      path('M222 167q22-4 34-19 12 15 34 19-17 15-34 12-17 3-34-12Z', tint, 'none', 1, ' opacity=".7"') +
      line('M227 166q18-4 29-15 12 12 29 15m-42 11q13 5 26 0', light, 1.2, .78) +
      star(256, 165, 5.2, light, .9) + star(230, 178, 2.15, light) + star(282, 178, 2.15, light),
    stitches: () =>
      path('M167 267q20 16 43 23l-5 24-25 9-17-23Z', mix(colors.skin, '#738a94', .5), 'none', 1, ' opacity=".66"') +
      path('M289 318l9-17 26-6 17-16-6 36-25 25Z', shade, 'none', 1, ' opacity=".5"') +
      line('M167 268q18 16 42 22l-5 24-21 9m105-5 11-18 23-6 19-14', rim, 1.7) +
      line('M174 271l-5 6m14 1-5 8m16-3-4 8m16-8-2 10m0 6 8 2m-23 17 1 8m106-23 8 5m4-16 3 9m8-14 5 9m4-16 6 7', light, 1.3),
    dusk: () => mirrored(() =>
      path('M28-13q22 15 42-4-9 22-29 18Z', mix(shade, '#776481', .44), 'none', 1, ' opacity=".52"') +
      line('M42 2q8 3 18-.5m-10 4 7-1m13 19 6-1', rim, 1.2, .65)),
    warpaint: () => mirrored(() =>
      path('M53-3q15-4 34-17L76-5l-20 8Zm7 14q13-4 23-12L75 11l-12 4Z', mix(colors.accent, shade, .27), 'none', 1, ' opacity=".84"') +
      line('M60-2q12-4 23-13m-19 26 12-5', light, 1.15, .66)),
    beauty: () => {
      const x = 256 + a.eyeX + 15;
      const y = a.eyeY + 28;
      return '<circle cx="' + x + '" cy="' + y + '" r="2.15" fill="' +
        mix(colors.hair, ink, .44) + '" opacity=".86"/>';
    },
    marionette: () => mirrored(() =>
      path('M31 37q17 16 32 16l16-11 13-29-9 26-14 21q-17 9-32-1Z', tint, 'none', 1, ' opacity=".47"') +
      line('M29 25l13 10 2 16 12 9 1 17m-13-26 16-1 13-11 8 2 14-16m-24 11 1-12 12-14m-24 40 10 7', rim, 1.5, .83) +
      line('M30 27l10 9 2 17 12 9m7-10 11-10 8 2 13-16', light, 1, .73) +
      jewel(44, 50, .33, colors.iris, light, rim)),
    tattoo: () => '<g transform="translate(256 ' + (a.eyeY + 21) + ')">' +
      path('M58 8q27-3 40-24L83 8l-13 7 11 5-25 20 13-17-15-4Z', mix(colors.hair, colors.accent, .39), rim, 1.1) +
      line('M59 17q18-2 28-15m-24 29 9-9 5-2m7-12 8-9', light, 1.05, .84) +
      star(67, 1, 3.4, rim, .87) + star(49, 28, 2.45, rim, .75) + '</g>',
  };
  return marks[mark]?.() ?? '';
}
