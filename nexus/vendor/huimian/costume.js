import { jewel, line, mix, path, ref, star } from './paint.js';
import { specialtyCollar } from './wardrobe.js';

const body = 'M36 512c10-54 29-79 75-95l68-23q25-9 47-31l30 22 30-22q22 22 47 31l68 23c46 16 65 41 75 95Z';
const uniform = 'M55 512c11-45 32-72 62-88 32-16 77-24 99-43l12-11 28 15 28-15 12 11c22 19 67 27 99 43 30 16 51 43 62 88Z';

function renderBareShoulders(paint, { neck, chinY }, rig) {
  const { ids, ink, shade, colors } = paint;
  const left = 256 - neck;
  const right = 256 + neck;
  const outline = `M${left} 305H${right}v27c0 27 8 39 20 49C324 396 353 402 392 416c42 15 64 46 76 96H44` +
    `c12-50 34-81 76-96C159 402 188 396 ${left - 20} 381c12-10 20-22 20-49Z`;
  const form = rig === 'mechanical' ? ids.skinMetal : ids.neck;
  return '<g data-layer="neck">' + path(outline, ref(form), mix(ink, colors.skin, .25), 2.25) +
    path(`M${left + 1} 320H${right - 1}v11q0 12 2 21Q${right - 7} ${chinY + 4} 256 ${chinY + 8}Q${left + 7} ${chinY + 3} ${left - 1} 352q2-10 2-21Z`,
      shade, 'none', 1, ' opacity=".42"') +
    line('M143 427q45-9 94 4m38 0q49-13 94-4', mix(shade, colors.skin, .32), 2.15, .54) +
    line('M148 431q48-8 84 5m48 0q37-13 84-5', mix(colors.skin, '#fff6ed', .53), 1.55, .68) + '</g>';
}

export function renderNeck(config, paint, anchors) {
  const { ink, ids, colors, shade, skinLine } = paint;
  const n = anchors.neck;
  if (config.rig === 'skull') {
    return '<g data-layer="neck">' +
      path('M225 312h62l-1 45 12 32-42 21-42-21 12-32Z', '#403347', ink, 2.5) +
      path('M241 348q16 7 30 0l1 11q-16 14-32 0Zm-2 17q17 8 34 0l3 9q-16 17-39 0Z', ref(ids.skin), skinLine, 1.6) + '</g>';
  }
  if (config.collar === 'none') return renderBareShoulders(paint, anchors, config.rig);
  const left = 256 - n;
  const right = 256 + n;
  if (config.rig === 'mechanical') {
    return '<g data-layer="neck">' +
      path(`M${left} 308h${2 * n}v38q0 26 24 48l-51 26-51-26q24-22 24-48Z`, ref(ids.skinMetal), ink, 2.25) +
      path('M231 342q25 9 50 0l-3 37 13 14-35 16-35-16 13-14Z', mix(colors.skin, ink, .66), ink, 1.75) +
      line('M235 360q21 11 42 0m-41 9q20 13 40 0m-40 8q20 11 40 0m-46 14 10 7m42-7-10 7', colors.iris, 1.5, .78) +
      line('M237 350q20 10 38 0m-28 38 9 5 9-5', mix(colors.skin, '#f4fcff', .66), 1.6, .9) + '</g>';
  }
  const shadowEnd = anchors.chinY + 10;
  const highlight = mix(colors.skin, '#ffece1', .47);
  return '<g data-layer="neck">' +
    path(`M${left} 294h${2 * n}v37c0 27 9 43 27 57l-56 43-56-43c18-14 27-30 27-57Z`, ref(ids.neck), ink, 2.2) +
    path(`M${left} 321H${right}v10q0 12 2 22Q${right - 5} ${shadowEnd - 2} 256 ${shadowEnd}Q${left + 6} ${shadowEnd - 4} ${left - 2} 353q2-10 2-22Z`,
      mix(shade, ink, .27), 'none', 1, ' opacity=".25"') +
    path(`M${left + 9} ${anchors.chinY - 6}q4 12 19 22l10 10q-23-3-37-17Z`, highlight, 'none', 1, ' opacity=".32"') +
    line('M227 380q7 12 24 16m35-16q-7 12-24 16', mix(colors.skin, '#fff5e8', .66), 1.45, .64) + '</g>';
}

export function renderBody(paint, collar) {
  if (collar === 'none') return '';
  const { ids, ink, clothShade, clothLight, gold, goldLight } = paint;
  if (collar === 'starcoat') {
    const foldedSatin = mix(clothLight, '#e9e4f6', .63);
    return '<g data-layer="shoulders">' +
      path(uniform, ref(ids.satin), ink, 2.1) +
      path('M55 512c12-40 30-68 56-84-18 22-29 53-35 84Zm402 0c-12-40-30-68-56-84 18 22 29 53 35 84Z', foldedSatin) +
      path('M85 512c11-42 20-62 36-77-6 28-4 55 0 77Zm342 0c-11-42-20-62-36-77 6 28 4 55 0 77Z', ref(ids.cloth), ink, 1.4) +
      path('M103 434c23-17 52-24 77-31l-2 9c-25 8-49 17-68 31l-9 1Zm306 0c-23-17-52-24-77-31l2 9c25 8 49 17 68 31l9 1Z', ref(ids.cloth), ink, 1.15) +
      line('M109 440c20-15 45-24 67-31m227 31c-20-15-45-24-67-31', goldLight, 1.2, .96) +
      line('M94 511q10-36 20-50m304 50q-10-36-20-50', clothLight, 1.25, .78) +
      line('M64 501q18-50 38-63m346 63q-18-50-38-63', '#fffaf6', 1.8, .87) +
      path('M110 456q-13 17-18 43l-1-6q5-24 19-37Zm292 0q13 17 18 43l1-6q-5-24-19-37Z', gold) +
      '</g>';
  }
  return '<g data-layer="shoulders">' +
    path(body, ref(ids.cloth), ink, 2.55) +
    path('M48 509c14-48 43-73 82-87l40-14c-40 21-78 35-101 79l-10 22Zm417 0c-14-48-43-73-82-87l-40-14c40 21 78 35 101 79l10 22Z',
      ref(ids.clothGlint), 'none', 1, ' opacity=".58"') +
    path('M46 511c19-68 60-81 106-92l-5 10c-46 17-56 38-60 83Zm420 0c-19-68-60-81-106-92l5 10c46 17 56 38 60 83Z', clothShade, 'none', 1, ' opacity=".47"') +
    line('M49 510c12-43 33-65 60-77m354 77c-12-43-33-65-60-77', clothLight, 1.65, .71) +
    path('M55 505c13-37 32-59 55-70m347 70c-13-37-32-59-55-70', 'none', clothLight, 1.05,
      ' stroke-dasharray="2 3.8" opacity=".54"') +
    line('M104 512q-1-39 17-65m14 43q5-21 12-29m261 51q1-39-17-65m-14 43q-5-21-12-29', clothShade, 2, .72) +
    '</g>';
}

const floral = 'M0 58C9 35 22 25 45 18M8 41Q1 28 6 19q13 3 12 13m2-7q2-14 9-19 8 8 3 16m-5 9q16-6 22 2-7 9-28 8m-6 4q13-4 23 6-8 6-24 1M39 21q9-7 11-17 9 10 3 19';

function embroidery(x, y, flip, color, opacity = .72) {
  return `<g transform="translate(${x} ${y}) scale(${flip ? -1 : 1} 1)">` +
    path('M7 20q11 3 11 13-9-5-11-13Zm15 4q2-13 7-17 6 6 2 14Zm7 12q11-5 18-1-5 5-24 6Z', color,
      'none', 1, ` opacity="${opacity * .34}"`) +
    line(floral, color, 1.35, opacity) + star(1, 13, 5, color, opacity) + star(40, 49, 4, color, opacity) +
    '<circle cx="25" cy="48" r="1.75" fill="' + color + '" opacity="' + opacity + '"/></g>';
}

export function renderCollar(config, paint) {
  if (config.collar === 'none') return '';
  const custom = specialtyCollar(config, paint);
  if (custom) return '<g data-layer="collar" data-choice="' + config.collar + '">' + custom + '</g>';
  const { ink, ids, colors, clothShade, clothLight, gold, goldLight } = paint;
  const { accent, iris, cloth } = colors;
  const fabric = ref(ids.cloth);
  const trim = ref(ids.trim);
  const metal = ref(ids.metal);
  const coolMetal = mix(clothLight, '#e5e6fc', .7);
  const toned = mix(accent, clothShade, .53);
  const embroideredSatin = mix(clothLight, '#eee8fa', .52);
  const outer = 2.35;
  const styles = {
    forest: () =>
      path('M224 362q4 17 32 25 29-8 32-25l11 11 10 23-53 42-53-42 10-23Z', fabric, ink, outer) +
      path('M225 369q9 16 31 22 23-6 31-22l6 7-10 22-27 22-27-22-10-22Z', clothShade, ink, 1.3) +
      path('M209 389q11 17 47 38 36-21 47-38l25 9-53 61-19-17-19 17-53-61Z', fabric, ink, outer) +
      line('M196 401l42 45 18-14 18 14 42-45m-101-23q9 22 41 40 32-18 41-40', goldLight, 2.1, .9) +
      embroidery(128, 432, false, toned) + embroidery(384, 432, true, toned) +
      jewel(256, 430, 1.18, iris, metal, ink) + line('M256 444v68m5-64v48', clothShade, 1.8, .87),
    starcoat: () =>
      path('M186 402c24 4 47 18 70 33 23-15 46-29 70-33l19 7c-31 11-61 29-89 55-28-26-58-44-89-55Z', fabric, ink, 1.75) +
      path('M190 403c21 5 42 16 66 32 21-15 42-26 65-32-26 13-45 30-65 48-21-18-42-35-66-48Z', clothShade, 'none', 1, ' opacity=".47"') +
      line('M174 409q45 17 82 50 37-33 82-50m-151 3q40 17 69 44 29-27 69-44', goldLight, 1.25, .95) +
      path('M223 369c14 4 27 15 33 27 7-12 20-23 34-27l5 14c1 14-5 24-14 31l-25 19-24-19c-9-7-16-17-14-30Z', ref(ids.satin), ink, 1.85) +
      path('M291 375c-7 16-22 25-35 30-13-5-24-12-34-23 4 15 5 23 18 31l16 12 17-12c12-9 18-16 18-38Z', embroideredSatin, 'none', 1, ' opacity=".67"') +
      path('M223 370c16 5 26 16 33 26 7-10 18-21 34-26-15 7-23 18-27 28l-7 6-7-6c-4-10-12-21-26-28Z', ref(ids.metal)) +
      line('M220 380c7 11 17 21 31 25m41-25c-7 11-17 21-31 25m-33-6q6 9 13 12m43-12q-6 9-13 12', gold, 1.25, .84) +
      path('M241 445q-13 26-14 67h10q2-36 12-62Zm30 0q13 26 14 67h-10q-2-36-12-62Z', embroideredSatin, 'none', 1, ' opacity=".47"') +
      line('M252 451q-11 24-15 61m23-61q11 24 15 61m-148-75q-8 26-5 58m263-58q8 26 5 58', embroideredSatin, 1.6, .94) +
      path('M132 501c20-15 32-27 44-64 2 12-2 23-11 34 7-6 16-8 25-5-5 9-17 13-28 12-4 5-9 8-14 12 11-5 21-3 26 4-12 5-21 3-30-1l-12 13Z', embroideredSatin, 'none', 1, ' opacity=".66"') +
      path('M132 499q5-20 2-35c11 7 14 19 11 25m15-19c-1-11-1-19 5-27 7 8 5 17 0 26m165-24c7 16 19 30 36 44-7-3-16-3-23-10 10 2 16-2 22-6-9-5-17-3-24 2-8-9-9-22-11-30Z', embroideredSatin, 'none', 1, ' opacity=".66"') +
      line('M134 503q28-24 43-65m187 52q-19-12-32-39M141 492q8-11 9-19m10 2 16-5', coolMetal, 1.16, .86) +
      star(177, 448, 4, goldLight) + star(184, 484, 3.6, embroideredSatin) + star(156, 445, 2.8, embroideredSatin) +
      line('M222 410c2 14 12 26 26 42l8 7 8-7c14-16 24-28 26-42m-53 9c4 12 11 25 19 33 8-8 15-21 19-33', gold, 1.15, .85) +
      jewel(256, 409, .65, iris, metal, ink) +
      path('M256 446c4 9 9 15 19 18-9 4-16 11-19 21-4-10-10-17-19-21 9-3 15-9 19-18Z', ref(ids.metal), gold, 1.25) +
      jewel(256, 465, .92, iris, metal, ink) + star(256, 492, 4, goldLight),
    cravat: () =>
      path('M197 359q18 23 59 41 41-18 59-41l13 28-10 49-62 63-62-63-10-49Z', fabric, ink, outer) +
      path('M179 391l45 35 15 86h-69l-44-67 17-28Zm154 0-45 35-15 86h69l44-67-17-28Z', clothShade, ink, 2.45) +
      line('M148 420l-15 24 44 61m187-85 15 24-44 61m-144-108 27 31m103-31-27 31', goldLight, 2.1, .89) +
      path('M210 373l46 36 46-36-9 33-37 28-37-28Z', trim, ink, 1.8) +
      path('M256 414q-24 18-37 53l16-3-1 22 22-8 22 8-1-22 16 3q-13-35-37-53Z', trim, ink, 1.9) +
      path('M255 427q-7 12-13 40l13-9 10 13c-3-22-7-36-10-44Z', clothShade, 'none', 1, ' opacity=".39"') +
      line('M250 423q-12 15-18 36m30-36q12 15 18 36m-24-25v35', gold, 1.45, .85) +
      jewel(256, 420, 1.17, iris, metal, ink) +
      jewel(164, 434, .78, iris, metal, ink) + jewel(348, 434, .78, iris, metal, ink) +
      line('M165 443q15 26 36 28m146-28q-15 26-36 28', goldLight, 1.65, .87),
    sailor: () =>
      path('M200 393q25 19 56 20 31-1 56-20l47 16-54 70-49-27-49 27-54-70Z', trim, ink, outer) +
      line('M167 414l42 53 47-26 47 26 42-53m-166 1 34 42 43-22 43 22 34-42', clothShade, 2.1, .87) +
      path('M250 448q-24-23-47-14-4 22 10 43l33-16-13 39 20-9 4-22 12 25 17 6-16-40 31 15q12-21 7-41-22-8-47 14Z', fabric, ink, outer) +
      line('M211 440q21 2 41 15m49-15q-21 2-41 15m-27 40 16-34m34 30-17-30', clothLight, 1.6, .83) +
      jewel(256, 455, .72, accent, metal, ink),
    cloak: () =>
      path('M197 366q19 15 43 30l16 30 16-30q24-15 43-30l22 24 15 19q41 10 78 48l-9 55h-66l-20-93-79 41-79-41-20 93H91l-9-55q37-38 78-48l15-19Z', fabric, ink, outer) +
      path('M197 373q27 28 59 58 32-30 59-58l12 13-15 32-56 32-56-32-15-32Z', clothShade, ink, 1.9) +
      line('M191 386q21 29 65 56 44-27 65-56m-145 25q-16 37-23 89m183-89q16 37 23 89', goldLight, 2.35, .82) +
      line('M104 461q22-26 62-39m242 39q-22-26-62-39', clothLight, 1.8, .74) +
      jewel(256, 447, 1.34, iris, metal, ink) + line('M242 455q-15 16-7 43m35-43q15 16 7 43', gold, 1.55) +
      star(234, 499, 5, accent) + star(278, 499, 5, accent),
    armor: () =>
      path('M96 423q39-33 92-29l36-13 32 16 32-16 36 13q53-4 92 29l32 49-26 40H90l-26-40Z', fabric, ink, 2.85) +
      path('M85 437q31-30 91-35l-20 25-60 24-17 36-12-16Zm342 0q-31-30-91-35l20 25 60 24 17 36 12-16Z', coolMetal, ink, 2.3) +
      path('M199 380l57 24 57-24 25 15-21 36-61 20-61-20-21-36Z', trim, ink, outer) +
      path('M189 395l23 31 44 15 44-15 23-31-14-6-53 25-53-25Z', fabric, ink, 1.55) +
      path('M194 430l62 23 62-23 25 34-21 48H190l-21-48Z', fabric, ink, 2.45) +
      path('M88 436c19-16 49-27 76-29l-13 14-62 23Zm336 0c-19-16-49-27-76-29l13 14 62 23Zm-221 8 51 21h4l51-21-11 19-42 17-42-17Z', ref(ids.trim), 'none', 1, ' opacity=".53"') +
      line('M79 468q37-21 71-31m-61 41q25-15 57-25m287 15q-37-21-71-31m61 41q-25-15-57-25', clothShade, 1.5, .92) +
      line('M178 461l78 26 78-26m-136-27 58 24 58-24m-58 55v23M98 455l61-27m255 27-61-27', coolMetal, 2.25, .9) +
      jewel(256, 418, .85, iris, metal, ink) + jewel(256, 476, 1.05, iris, metal, ink),
    robed: () => wrap(true, false),
    linen: () => wrap(false, false),
    kimono: () => wrap(false, true),
    leather: () =>
      path('M208 365l48 32 48-32 25 29-15 41-58 29-58-29-15-41Z', fabric, ink, outer) +
      path('M211 376l45 28 45-28 15 17-12 33-48 22-48-22-12-33Z', clothShade, ink, 1.55) +
      line('M202 395l13 27 41 21 41-21 13-27', goldLight, 1.3, .86) +
      line('M255 452v60m-57-72-23 37-13 35m152-72 23 37 13 35', clothShade, 2.5, .87) +
      path('M224 437q32 7 64 0l2 14q-34 9-68 0Z', metal, ink, 1.8) +
      jewel(256, 446, .97, iris, metal, ink) + jewel(256, 480, .52, accent, metal, ink),
    knit: () =>
      path('M215 369q40 16 82 0l13 34q-22 27-54 30-33-3-54-30Z', fabric, ink, outer) +
      path('M208 399q49 30 96 0l6 4q-19 27-54 30-34-3-54-30Z', clothShade, 'none', 1, ' opacity=".44"') +
      line('M213 383q46 16 86 0', clothLight, 1.5, .76) +
      Array.from({ length: 13 }, (_, index) => {
        const x = 213 + index * 7.15;
        const h = 8 * Math.sin(Math.PI * index / 12);
        return line(`M${x} ${376 + h}q${(256 - x) / 15} 18 ${(x - 256) / 14} 34`, clothShade, 1.35, .79);
      }).join('') +
      line('M160 456q24 7 28 56m165-56q-24 7-28 56M145 472q16 7 19 38m203-38q-16 7-19 38', clothLight, 1.9, .77) +
      line('M243 443q-10 16 4 28t2 41m20-69q10 16-4 28t-2 41', goldLight, 1.6, .53),
    tee: () =>
      path('M205 384q10 26 51 30 41-4 51-30l19 10q-11 39-70 44-58-5-70-44Z', fabric, ink, outer) +
      line('M196 394q15 32 60 36 45-4 60-36m-132 20-18 22m162-22 18 22', clothLight, 1.8, .79) +
      star(333, 468, 9, goldLight, .92) + star(349, 456, 4, toned, .8),
  };
  function wrap(dark, kimono) {
    const first = dark ? fabric : trim;
    const second = dark ? clothShade : fabric;
    return path('M205 378q13 20 51 40 34-21 51-40l21 14-34 57-38 20-38-20-34-57Z', second, ink, outer) +
      path('M287 382l31 11q-21 33-62 63l-37 27-19-24q49-36 87-77Z', first, ink, outer) +
      path('M222 383q37 34 79 56l-39 73h-53l53-64q-24-13-70-57Z', first, ink, outer) +
      line('M212 387q38 39 69 59l-50 66m77-120-60 61m14 8-34 45', goldLight, 2.1, .87) +
      embroidery(110, 436, false, toned, .67) + embroidery(402, 436, true, toned, .67) +
      (kimono ? star(258, 456, 8, goldLight, .86) : jewel(250, 473, .48, accent, metal, ink));
  }
  return '<g data-layer="collar">' + styles[config.collar]() + '</g>';
}
