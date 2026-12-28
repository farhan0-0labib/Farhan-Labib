import { jewel, line, mix, path, ref, star } from './paint.js';
import { headwearClearance } from './hair.js';

function haloPlacement(hair) {
  return ['bun', 'pony', 'crop', 'spikes', 'flips'].includes(hair) ? -12 : 0;
}

function ringGlow(d, paint, width) {
  const { colors, gold, goldLight } = paint;
  const white = mix(colors.accent, '#fff7dd', .81);
  return line(d, colors.accent, width + 8, .18) + line(d, gold, width + 2.6, .82) +
    line(d, goldLight, width, .98) + line(d, white, 1.4, .95);
}

export function renderCelestialFront(config, paint) {
  if (config.headwear !== 'halo') return '';
  const { colors, goldLight } = paint;
  return '<g data-layer="halo" data-choice="halo-front" transform="translate(0 ' + haloPlacement(config.hair) + ')">' +
    ringGlow('M149 52c0 15 46 24 107 24 59 0 107-9 107-24', paint, 4) +
    star(152, 49, 7, goldLight) + star(359, 54, 5.6, mix(colors.accent, '#fff7dd', .81)) + '</g>';
}

function featherWing(paint) {
  const { colors, ids, ink } = paint;
  const edge = mix(colors.accent, ink, .53);
  const trim = mix(colors.accent, '#fff8ef', .8);
  return path('M7 155C-62 91-120 106-218 13c0 34 8 67 31 93l-11-3q10 40 56 68l-19-3q14 33 60 41l-15 5q43 30 88 17 20-7 35-27Z', ref(ids.feathers), edge, 2.45) +
    path('M-209 33c35 53 89 87 158 104-33 3-99-23-143-73Zm31 88q48 41 125 48-59 13-105-21Zm44 56q43 15 89 10-25 21-74 11Z', '#fff8ef', 'none', 1, ' opacity=".62"') +
    line('M-207 39c28 53 82 87 153 106m-126-36q46 49 124 55m-85 7q48 26 97 17m-58 20q36 8 61-5', edge, 1.4, .58) +
    line('M-200 37c37 44 86 76 129 86m-83 17q39 27 66 29m-42 17q25 12 57 11', trim, 2.1, .91) +
    path('M-65 129q41 5 62 35l-18 25q-23-8-50-35l20 1-24-16Z', trim, edge, 1.5) +
    line('M-60 137q26 8 39 22m-44-11 13 5m5 10 14 9', edge, 1.15, .55);
}

export function renderBackwear(config, paint) {
  const { backwear } = config;
  if (backwear === 'none') return '';
  const { colors, ids, ink, gold, goldLight, clothShade } = paint;
  const edge = mix(colors.accent, ink, .55);
  const light = mix(colors.accent, '#fff0f8', .63);
  const membrane = ref(ids.membrane);
  const wing = {
    feather: () => '<g transform="translate(-9 2)">' + featherWing(paint) + '</g>',
    seraph: () => {
      const art = featherWing(paint);
      return '<g transform="translate(-14 98) scale(.74)">' + art + '</g>' +
        '<g transform="translate(2 51) scale(.89)">' + art + '</g>' +
        '<g transform="translate(-1 0)">' + art + '</g>';
    },
    bat: () =>
      path('M14 163Q-59 76-166 45l-55-39q37 79 21 135 38-41 73-3l1 51q30-28 60-7l19 33q24-17 55-1Z', membrane, ink, 2.8) +
      path('M-215 24q47 75 84 100l34 25q-67-40-99-17 11-43-19-108Zm93 105q37 21 54 48-24-16-54 4-6-20 0-52Z', edge, 'none', 1, ' opacity=".69"') +
      line('M-217 18c30 61 52 79 86 111 12 10 21 29 10 56m-41-135c32 46 73 83 99 128 8 14 10 25 14 33', light, 1.55, .81) +
      line('M-168 52Q-60 90 8 170m-205-52q4-30-10-66m88 115 3-20', light, 1.25, .66),
    insect: () =>
      path('M4 165c-48-76-124-101-219-113 8 31 46 125 113 133-26 7-43 34-32 58 21 16 81 5 113-25L9 190Z', membrane, edge, 2.55) +
      path('M-203 60q92 15 161 85l32 32q-47-19-70-50-58-42-123-67Zm82 167q35 4 66-26l23-12q-19 42-69 49Z', light, 'none', 1, ' opacity=".61"') +
      line('M-207 61q108 29 197 119m-185-96q26 60 105 82l64 12m-99-54q15 24 13 36m16 27q43 1 77-6m-89 16q17 8 11 34m38-39-5 23', light, 1.55, .89) +
      [-183, -172, -155].map((x, i) => star(x, 91 + i * 19, 3.8, '#fff3e5', .85)).join(''),
    fins: () =>
      path('M12 186q-61-65-111-84l-98-72q14 52-2 86 48 6 71 43l-18 40q40-4 68 23L4 220Z', membrane, edge, 2.5) +
      path('M-190 50q38 34 58 67l24 33q-31-32-82-37 11-24 0-63Z', light, 'none', 1, ' opacity=".44"') +
      line('M-194 40q87 90 151 151m-151-85q68 19 131 68m-73 16q51-14 102 17M-152 77l21 49m-25-3 19 16m25 59 17 9', light, 1.6, .76) +
      star(-190, 43, 3.8, light) + star(-184, 110, 3.3, light) + star(-139, 192, 3.1, light),
    drones: () =>
      path('M-110 156l-32-31-36-14-36-52 28 1 58 32 19 31 29 19-9 24Z', ref(ids.skinMetal), ink, 2.55) +
      path('M-213 59l28 12 48 43-31-9Zm72 66 42 21 18-4-7 18-22-9Z', clothShade, ink, 1.25) +
      path('M-192 91l13 17 24 7-17-15-10-17Z', colors.iris, edge, 1.45) +
      line('M-204 63l51 24 24 19 14 26 16 13m-67-33 12 17 27 9', light, 1.8, .91) +
      line('M-193 125l-22 60m37-56-20 41m64-20-15 30', colors.iris, 2.1, .62) +
      jewel(-118, 125, .55, colors.iris, ref(ids.metal), ink) +
      star(-213, 189, 4.5, goldLight) + star(-193, 184, 3.6, gold),
    moth: () =>
      path('M12 158C-38 84-132 61-231 66c5 30 16 54 32 62-2 24 22 38 46 39-10 14-12 35 8 51 25 21 68 6 100-18l42 10Z', membrane, edge, 2.55) +
      path('M-226 71q99 3 180 62l34 37q-64-28-122-46l-66-19Zm52 104q17 42 65 31-30 20-52 8-15-11-13-39Z', light, 'none', 1, ' opacity=".37"') +
      line('M-227 72q114 0 215 110m-188-52q54 17 102 18l63 29m-113-7q49 29 117 19m-93-8-20 25', light, 1.3, .86) +
      path('M-189 111q22-25 49 6-23 25-49-6Zm38 69q13-16 36 3-18 17-36-3Z', edge, light, 1.25, ' opacity=".81"') +
      path('M-181 110q17-12 33 7-20 11-33-7Zm36 70q10-8 22 3-14 8-22-3Z', colors.accent, 'none', 1, ' opacity=".85"') +
      star(-165, 113, 4.2, light) + star(-132, 181, 3.6, light),
    jetpack: () =>
      path('M-10 222l-39-60-114-39-45 8 17 53 29 36 62 21 36 7Z', ref(ids.skinMetal), ink, 2.6) +
      path('M-214 127l27-7 47 18 15 22 45 19-14 25-74-19-22-7Z', clothShade, ink, 2.1) +
      path('M-181 188l35 12 11 21-34-12Zm54 21 34 10 10 18-35-10Z', edge, ink, 1.4) +
      line('M-202 132l19-6 37 15 16 19 44 21m-89 8 27 11m25 13 29 9', light, 1.55, .9) +
      line('M-180 151l31 11m-28-4 31 12m-16 36-42 60m51-57-24 41m49-26-30 46', colors.iris, 2.35, .7) +
      jewel(-176, 140, .38, colors.iris, ref(ids.metal), ink),
  }[backwear]();
  return '<g data-layer="backwear" data-choice="' + backwear + '">' +
    '<g transform="translate(256 162)">' + wing + '</g>' +
    '<g transform="translate(256 162) scale(-1 1)">' + wing + '</g></g>';
}

export function renderCelestialBack(config, paint) {
  const { headwear } = config;
  if (headwear !== 'halo' && headwear !== 'aureole') return '';
  const { gold, goldLight, colors, ids, ink } = paint;
  const white = mix(colors.accent, '#fff7dd', .81);
  const ring = 'M149 52c0-15 46-29 107-29 59 0 107 14 107 29';
  const day = 'M136 134a120 120 0 1 1 240 0 120 120 0 1 1-240 0Z';
  const rays = Array.from({ length: 11 }, (_, i) => {
    const theta = (196 + 14.8 * i) * Math.PI / 180;
    const x = 256 + Math.cos(theta) * 125;
    const y = 134 + Math.sin(theta) * 123;
    const angle = 106 + 14.8 * i;
    const d = i % 2 === 1 ? 'M0 5-4-1 0-16 4-1Z' : 'M0 5-4-1 0-18 4-1Z';
    return '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') rotate(' + angle.toFixed(2) + ')">' +
      path(d, ref(ids.metal), mix(gold, ink, .16), .95) + line('M0-12v12', white, 1, .89) + '</g>';
  }).join('');
  const art = headwear === 'halo'
    ? ringGlow(ring, paint, 4) + star(188, 31, 3.6, '#fff9ee')
    : ringGlow(day, paint, 5.4) + line('M143 134a113 113 0 1 1 226 0', goldLight, 1.25, .76) +
      rays + star(256, 38, 6.4, white) + star(120, 122, 7.3, white) + star(392, 122, 7.3, white);
  const lift = headwear === 'halo' ? haloPlacement(config.hair) : 15;
  return '<g data-layer="halo" data-choice="' + headwear + '" transform="translate(0 ' + lift + ')">' + art + '</g>';
}

const visorOpening = 'M152 353c-27-38-42-90-38-145 4-79 59-132 142-132s138 53 142 132c4 55-11 107-38 145-24 32-59 50-104 50s-80-18-104-50Z';

function visorShell(config) {
  const { tall, wide, ponytail } = headwearClearance(config);
  const top = tall ? 8 : ponytail ? 17 : 31;
  const left = wide ? 45 : ponytail ? 72 : config.hair === 'crop' ? 65 : 85;
  const shoulder = wide ? 105 : 159;
  const right = ponytail ? 491 : 512 - left;
  const rightShoulder = ponytail ? 444 : 512 - shoulder;
  const rearSweep = top + (ponytail ? 49 : 65);
  const back = ponytail
    ? 'C510 249 499 297 485 330Q464 355 377 370'
    : `C${right} 269 ${right - 9} 328 377 370`;
  return `M135 370C${left + 15} 328 ${left} 269 ${left} 204
    C${left} ${top + 65} ${shoulder} ${top} 256 ${top}
    C${rightShoulder} ${top} ${right} ${rearSweep} ${right} 204${back}
    C347 407 308 422 256 422S165 407 135 370Z`;
}

export function renderVisorBack(config, paint) {
  if (config.headwear !== 'astronaut') return '';
  return '<g data-layer="hat-back">' +
    path(visorOpening, mix(paint.colors.cloth, paint.ink, .59), paint.ink, 1.8) +
    line('M135 279q9 56 42 84m200-84q-9 56-42 84', paint.clothLight, 3, .6) + '</g>';
}

export function specialtyHat(config, paint) {
  const { headwear } = config;
  const { ids, ink, colors, clothShade, clothLight, gold, goldLight } = paint;
  const metal = ref(ids.metal);
  const trim = ref(ids.trim);
  const fabric = ref(ids.cloth);
  const crystal = mix(colors.iris, '#f3edff', .61);
  const satin = ref(ids.satin);
  const ribbon = mix(colors.accent, clothShade, .4);
  const { tall, wide } = headwearClearance(config);
  const leaf = (x, y, angle, tint) => '<g transform="translate(' + x + ' ' + y + ') rotate(' + angle + ')">' +
    path('M-1 0Q2-19 19-21 17-5-1 0Z', tint, ink, 1.05) + line('M1-2l13-14', goldLight, 1.1, .85) + '</g>';
  const leaves = (y, tint) => [-1, 1].map(side =>
    '<g transform="translate(256 ' + y + ') scale(' + side + ' 1)">' +
    [[24, 0, -39], [52, -1, -31], [81, 5, -19], [105, 17, -8]].map(([x, dy, angle], index) =>
      leaf(x, dy, angle, tint) + leaf(x + 4, dy - 1, 126 + angle, index % 2 ? trim : tint)).join('') +
    '</g>').join('');
  const cap = (draw, rise) => '<g transform="translate(256 ' + (tall ? rise : 0) + ') scale(' + (wide ? 1.08 : 1) +
    ' 1) translate(-256)">' + draw() + '</g>';
  const shapes = {
    dragon: () => [-1, 1].map(side => '<g transform="translate(' + (256 + side * 79) + ' 129) scale(' + -side + ' 1)">' +
      path('M20 6c-23-12-29-30-37-52-4-11-12-20-28-28l-13-21q-13 22 3 35 9 10 10 25l5 22q-5 16 11 38 24 13 49-19Z', metal, ink, 2.5) +
      path('M-35-32q-23-6-38-33-4 30 19 43l19 6Z', trim, ink, 1.75) +
      path('M-28-35q14 41 41 44l-9 9q-21-2-29-22Z', gold, 'none', 1, ' opacity=".65"') +
      line('M-58-88q-6 15 11 25 16 11 20 24m-15 9 18-6m-15 21 19-8m-17 22 21-9m-17 22 23-10m-15 21 24-13', goldLight, 1.5, .92) +
      jewel(7, 18, .64, colors.iris, metal, ink) + '</g>').join(''),
    antlers: () => [-1, 1].map(side => '<g transform="translate(' + (256 + side * 92) + ' 139) scale(' + -side + ' 1)">' +
      path('M14 17C-6 14-13 7-16-13C-21-33-56-38-69-62q-12-20-6-48 3 24 16 39l7 6q11-14 3-35 21 12 10 43l10 8q18-20 13-46 17 17 4 56l10 12Q8-36 13-50q9 16-9 34 2 11 19 27Z', mix(colors.accent, '#8a6558', .5), ink, 2.25) +
      line('M-71-95q4 36 31 48 24 10 30 37 2 11 17 19m-55-88q5 14-2 22m37-19q3 19-8 32', goldLight, 1.6, .9) +
      line('M-22-30q19 1 25 14m-8 8q9 0 15-6m-12 13 15-5', gold, 1.15, .9) +
      jewel(13, 9, .56, colors.iris, metal, ink) + '</g>').join(''),
    antennae: () => [-1, 1].map(side => '<g transform="translate(' + (256 + side * 73) + ' 122) scale(' + -side + ' 1)">' +
      path('M15 15Q-7-19-18-43c-8-16-29-21-49-33l6-9c26 12 46 17 61 37q17 26 25 61Z', ref(ids.skin), ink, 2.45) +
      line('M-59-78q38 12 50 30 16 22 24 54', goldLight, 1.65, .9) +
      path('M-56-81c-6 10-15 14-23 7-7-6-5-17 4-22s17-2 21 5Z', ref(ids.opal), ink, 1.65) +
      star(-70, -86, 5.9, '#f0f9f4') + '</g>').join(''),
    crown: () =>
      path('M145 133l-13-59 46 23 25-42 29 34 24-55 24 55 29-34 25 42 46-23-13 59q-111 35-222 0Z', metal, ink, 2.65) +
      path('M144 123q113 20 224 0l-2 22q-110 29-220 0Z', metal, ink, 2.35) +
      path('M154 104l30 8 18-36 28 27 26-45 26 45 28-27 18 36 30-8-8 17q-93 17-188 0Z', ribbon, gold, 1.25) +
      line('M151 132q103 22 210 0m-202 10q96 21 194 0M155 95l22 10 26-40m102 0 26 40 25-12', goldLight, 2) +
      jewel(256, 109, 1.54, colors.iris, metal, ink) + jewel(204, 124, .77, colors.iris, metal, ink) +
      jewel(308, 124, .77, colors.iris, metal, ink) + star(256, 38, 11, goldLight),
    tiara: () =>
      path('M146 151q28-16 53-12 9-21 25-22l13 1q8-11 19-36 11 25 19 36l13-1q16 1 25 22 24-4 53 12l-4 12q-24-12-44-10-20 21-62 10-42 11-62-10-20-2-44 10Z', metal, ink, 2) +
      line('M155 155q23-13 42-8 15 15 37 9m123-1q-23-13-42-8-15 15-37 9m-66-20q9-14 25-10m63 10q-9-14-25-10M237 136l19-39 19 39', goldLight, 1.6, .94) +
      jewel(256, 136, 1.48, colors.iris, metal, ink) + jewel(212, 144, .59, colors.iris, metal, ink) +
      jewel(300, 144, .59, colors.iris, metal, ink) + star(256, 89, 8.3, crystal),
    topper: () =>
      path('M183 137l-16-100q91-38 176-2l-12 103q-67 34-148-1Z', fabric, ink, 2.9) +
      path('M167 37q84-11 176-2l-4 12q-98 17-170 0Z', clothShade, ink, 2.2) +
      path('M170 36q76-32 170 0-89 17-170 0Z', fabric, ink, 1.7) +
      path('M178 111q83 17 157-7l-4 34q-76 25-148-1Z', ribbon, ink, 1.75) +
      line('M188 55q20 23 22 57m-25 4q66 15 142-5', clothLight, 1.65, .8) +
      path('M108 144q90 3 153-11 88-16 150-3-31 34-149 37-102 5-154-23Z', fabric, ink, 2.35) +
      line('M125 147q123 39 266-12', goldLight, 1.55, .89) +
      path('M312 120l14-42 28 5-11 39Z', satin, ink, 1.35) +
      star(331, 102, 7, ribbon) + jewel(309, 123, .79, colors.iris, metal, ink),
    goggles: () =>
      path('M135 124q116-65 242-15l-7 19q-114-36-225 16Z', fabric, ink, 2.1) +
      line('M143 133q113-52 225-15', gold, 1.5, .89) +
      line('M228 106q28-15 54-3', ink, 11) + line('M228 104q28-15 54-3', metal, 7) +
      [195, 316].map((x, i) => '<g transform="translate(' + x + ' ' + (117 - 8 * i) + ')">' +
        path('M-32-13l18-14h28l18 13 5 29-19 12h-32l-22-12Z', metal, ink, 2.35) +
        path('M-25-9l13-12h25l14 11 4 23-15 8h-29l-18-9Z', ref(ids.opal), ink, 1.2) +
        path('M-19-8l9-8h23L-6 13h-14l-6-4Z', crystal, 'none', 1, ' opacity=".48"') +
        line('M-20 13l17-26m-3 32 10-15m15 6 3-7', goldLight, 1.55, .85) + '</g>').join(''),
    officer: () =>
      path('M128 135c-16-17-22-47-11-60 13-15 38-35 59-45 34-16 126-19 160-6 26 10 49 33 61 48 12 18 4 45-12 63-84 31-174 37-257 0Z',
        fabric, ink, 2.35) +
      path('M119 82c17-15 43-33 62-40 36-11 108-15 148-6 20 6 49 23 64 40-33-16-76-23-131-21-58 2-94 9-143 27Z',
        ref(ids.clothGlint), 'none', 1, ' opacity=".83"') +
      path('M119 100c37 8 75 9 109 5 46-7 98-12 166-6l-11 35q-115 26-253-2Z', clothShade, 'none', 1, ' opacity=".55"') +
      line('M124 77q30-28 58-39c27-11 87-15 128-12m19 6q29 10 54 34', clothLight, 1.4, .9) +
      path('M128 115c84-23 172-27 257-9l-4 35c-87 20-182 26-246 9Z', fabric, ink, 1.9) +
      path('M132 123q124-30 249-10l-1 22q-116 25-243 10Z', clothShade, 'none', 1, ' opacity=".73"') +
      path('M138 128q118-27 235-11', 'none', goldLight, 1.45, ' stroke-dasharray="2.5 2.7" opacity=".94"') +
      path('M135 145c87 6 175-1 244-15-8 22-49 43-115 49-54 6-99-3-129-20Z', fabric, ink, 2.25) +
      path('M139 146q125 5 232-13c-26 22-66 32-107 37-52 6-92-2-125-16Z', mix(colors.cloth, ink, .72)) +
      path('M151 153c60 18 145 9 195-8-49 24-136 36-195 8Z', ref(ids.clothGlint), 'none', 1, ' opacity=".76"') +
      line('M150 159c62 28 170 15 212-17', goldLight, 1.45, .95) +
      line('M216 94q17 2 34 10m12 0q17-11 34-14m-80 4 9 10 21 4m50-18-9 11-21 7', gold, 2.25) +
      line('M217 94q17 1 29 9m20 0q12-8 29-13', goldLight, 1.3, .96) +
      jewel(256, 99, 1.13, colors.iris, metal, ink),
    pirate: () =>
      path('M91 96q51 27 89-11l75-51 76 51q37 38 90 11l-20 45q-63 39-145 26-83 13-146-26Z', fabric, ink, 2.75) +
      path('M103 106q58 24 96-20l56-40 57 44q50 41 98 14l-12 20q-66 24-97-15l-46-35-53 34q-43 40-91 15Z', ribbon, ink, 1.3) +
      path('M112 137q67 12 144-26 76 38 144 26-44 48-144 27-102 23-144-27Z', clothShade, ink, 2.1) +
      line('M121 141q67 10 135-25 66 33 135 25m-265-22q40 7 70-18m190 18q-40 7-70-18', goldLight, 1.7, .85) +
      path('M244 77q12-8 24 0l2 13-7 4v7h-13v-7l-8-4Z', satin, ink, 1.2) +
      line('M246 86l4 1m11 0 4-1m-9 5v2m-13 5-15 8m41-8 15 8', goldLight, 1.55) +
      jewel(256, 136, .75, colors.iris, metal, ink),
    bandana: () =>
      path('M146 167q1-57 43-76 68-28 134-4 45 16 45 57l-14 20q-79-36-208 3Zm205-21q32-17 60-3l-26 10 18 30-35-14-13-16Z', fabric, ink, 2.25) +
      path('M151 153q105-33 207-4l-4 14q-85-26-208 7Z', clothShade, ink, 1.6) +
      line('M164 131q31-26 66-30m13-3q28-7 75 2m-158 63q83-25 123-22m80 10 19-3-10 9 17 13', goldLight, 1.4, .64) +
      line('M186 145l10-17 17 9m-11-19q24 5 37-4m44 19 27-19 17 20', clothLight, 1.45, .87),
    chef: () =>
      path('M151 126q-40-42-17-73 18-25 61-23 23-22 64-15 37-7 63 13 43-1 59 24 21 33-20 74l-10 23q-100-12-193 4Z', satin, ink, 2.5) +
      path('M149 109q36 17 58-15 25 27 49-2 25 29 53 2 19 29 61 9l-17 30-193 7Z', mix(colors.cloth, '#eee7ee', .68), ink, 1.1) +
      path('M150 123q109-28 211-5l-7 35q-106-14-198 8Z', trim, ink, 2.15) +
      line('M166 135q83-24 177-12m-154-26q-10-22 3-49m57 38q-8-35 7-53m58 61q10-23-6-52', clothLight, 1.65, .8) +
      star(256, 134, 6.5, gold),
    seal: () =>
      path('M143 145q15-66 62-77 53-18 102 1 45 15 62 76l-14 25q-90-33-197 2Z', fabric, ink, 2.65) +
      path('M146 145q103-43 222 0l-9 26q-103-27-204 6Z', clothShade, ink, 2.1) +
      line('M160 153q97-35 195 0', goldLight, 1.8) +
      path('M238 142l28 2 8 94-13 10-7-9-16 9 1-30-4-37Z', metal, ink, 1.8) +
      line('M244 157l18 3m-12 10 5 19 6-14m-16 11 20-4m-19 19 12-4 7 10-14 4 4 11m-8-5 14 10', ribbon, 2, .92) +
      jewel(251, 143, .66, colors.iris, metal, ink),
    astronaut: () =>
      path(visorOpening, ref(ids.glass), 'none', 1, ' opacity=".39"') +
      path(visorShell(config) + visorOpening, trim, ink, 2.35, ' fill-rule="evenodd"') +
      line(visorShell(config), ref(ids.clothGlint), 1.45, .87) +
      path('M122 313q-24-73-10-125C127 108 177 66 256 66c76 0 129 41 144 122 7 40 4 86-10 125l-10 3q19-68 11-123C377 124 327 84 256 84s-121 40-135 109q-8 55 11 123Z',
        fabric, ink, 1.7) +
      path('M103 226q-3-76 39-128c23-28 50-45 86-53-60 22-110 73-119 136Zm30 118q39 61 121 64c39 2 74-9 98-26-25 27-55 38-96 38-48 0-91-18-123-76Z',
        ref(ids.clothGlint), 'none', 1, ' opacity=".89"') +
      (config.hair === 'pony' ?
        path('M408 155q61 43 59 111-1 50-53 80 34-37 32-88-3-62-38-103Z', ref(ids.skinMetal), ink, 1.2) +
        line('M451 227q7 25 4 49m-4 11-3 12', goldLight, 1.45, .86) : '') +
      line('M128 170q25-75 91-85m74 0q66 15 91 85m-249 170q29 49 65 56m177-56q-29 49-65 56', goldLight, 1.55, .93) +
      line('M151 253q-2-87 59-123m-61 142q2 18 8 32m203 2q10-41 6-85', '#fff8fd', 3.35, .61) +
      path('M165 217q12-56 52-76-26 26-39 63Z', '#fff9fb', 'none', 1, ' opacity=".25"') +
      jewel(256, 68, .75, colors.iris, metal, ink),
    wreath: () =>
      line('M138 125Q256 57 374 125', ink, 4.4) +
      line('M139 124Q256 64 373 124', mix(colors.accent, '#94a767', .47), 2.7) +
      leaves(101, mix(colors.cloth, '#91b477', .66)) +
      [[161, 105, .69], [199, 90, .87], [248, 86, .91], [289, 93, .74], [340, 103, .82]].map(([x, y, s], index) => {
        const petal = mix(colors.accent, index % 2 ? '#f8b6ba' : '#fff0d0', .7);
        return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
          path('M0-4c-11-13-22 0-10 6-11 9 3 16 10 7 8 9 19-1 10-7 11-8-1-17-10-6Z', petal, gold, 1.35) +
          jewel(0, 2, .27, colors.iris, metal, ink) + '</g>';
      }).join(''),
    miko: () =>
      line('M145 117Q256 63 366 119', ink, 8) +
      line('M146 116Q256 63 366 118', ribbon, 5.2) +
      line('M158 111Q256 67 354 112', goldLight, 1.05) +
      '<g transform="translate(350 121) rotate(13)">' +
      path('M0 0q14-22 30-28l13 22q-20 12-43 8 5 14 10 42l14-7q-8-25-18-38Z', satin, ink, 1.85) +
      path('M2 0q-12-24-39-27l-7 22q24 15 46 5-17 13-32 34l12 6Q-9 16 2 0Z', trim, ink, 1.8) +
      line('M-36-21q28 9 36 20m5-1 25-18M-22 32-9 14m24 19L7 13', goldLight, 1.4) +
      line('M22 38l2 15m-43-14-5 12', gold, 1.5) +
      jewel(0, 0, .55, colors.iris, metal, ink) + jewel(24, 54, .38, colors.accent, metal, ink) +
      jewel(-25, 52, .34, colors.accent, metal, ink) + '</g>',
    flatcap: () => cap(() =>
      path('M129 123q16-51 68-66 55-27 111-9 51 10 83 62-26 23-117 15-100 17-145-2Z', fabric, ink, 2.55) +
      path('M139 112q55-15 83-36-26 34-83 47Zm59-53q38-21 82-16 9 11 10 21-45-14-92-5Z', satin, 'none', 1, ' opacity=".66"') +
      path('M127 121q39 13 147-5 69 8 112-7l20 8q-31 24-111 16-117 19-169-2Z', clothShade, ink, 2.1) +
      line('M145 117q41-8 74-33m14 32q16-33 4-56m62 54q9-39-21-66m54 59q7-16-2-32', clothLight, 1.55, .78) +
      path('M144 125q44 8 127-4 64 7 115-7', 'none', goldLight, 1.05, ' stroke-dasharray="2 4" opacity=".83"'), -20),
    sailorcap: () => cap(() =>
      path('M130 113q0-39 54-53 62-19 113-12 77 3 87 57l-18 23-92 10-118-10Z', satin, ink, 2.45) +
      path('M141 96q46-40 130-40 68 0 101 43-51-23-102-18-72-1-129 15Z', clothLight, 'none', 1, ' opacity=".62"') +
      path('M142 105q94 26 230-1l-4 27q-120 34-216 0Z', fabric, ink, 1.95) +
      line('M154 112q99 24 212-1m-210 15q108 25 209-2', goldLight, 1.4, .93) +
      line('M256 106v23m-9-12h18m-21 5q4 9 12 9t12-9', gold, 2) +
      jewel(256, 107, .31, colors.iris, metal, ink), -19),
    laurel: () =>
      line('M128 132q43-43 102-37m154 37q-43-43-102-37', gold, 3.3) +
      leaves(97, metal) +
      line('M232 98q24 13 48 0', goldLight, 1.5, .91) + jewel(256, 103, .52, colors.iris, metal, ink),
    chapelVeil: () =>
      path('M158 119q29-48 98-55 69 7 98 55l28 104-36-21-17-68q-19-29-73-43-54 14-73 43l-17 68-36 21Z',
        ref(ids.glass), mix(colors.accent, gold, .52), 1.65) +
      path('M151 139q34-45 105-56 71 11 105 56l-8 10q-36-38-97-51-61 13-97 51Z', metal, ink, 1.65) +
      line('M158 144q38-42 98-52 60 10 98 52m-206 68 20-63m196 63-20-63', goldLight, 1.28, .85) +
      [-66, -44, -23, 0, 23, 44, 66].map(offset => jewel(256 + offset, 98 + Math.abs(offset) * .38,
        offset === 0 ? .72 : .34, colors.iris, metal, ink)).join('') + star(256, 79, 5.2, crystal),
  };
  return shapes[headwear]?.() ?? '';
}

export function renderEyewear(config, paint, a) {
  const { eyewear } = config;
  if (eyewear === 'none') return '';
  const { ids, ink, colors, gold, goldLight, clothShade, clothLight } = paint;
  const x = a.eyeX;
  const metal = ref(ids.metal);
  const lenses = ref(ids.glass);
  const fabric = ref(ids.cloth);
  const beam = mix(colors.iris, '#effcfa', .67);
  const frame = d => line(d, ink, 4.7) + line(d, goldLight, 2.45);
  const pair = (outline, shine) => [-1, 1].map(side =>
    '<g transform="translate(' + side * x + ' 0) scale(' + -side + ' 1)">' +
    path(outline, lenses, ink, 4.35) + line(outline, goldLight, 1.95) +
    line(shine, '#fff7ff', 1.4, .75) + '</g>').join('');
  const art = {
    round: () => frame('M-26-4q26-16 52 0m-87-6 31 13m91-13-31 13') +
      pair('M-30-3c0-17 11-24 30-24 20 0 30 10 30 24Q30 24 0 26-30 27-30-3Z', 'M-23-8q3-10 9-13m-7 27 11-17'),
    thin: () => frame('M-23-8q23-7 46 0m-101 0-24-5m180 5 24-5') +
      pair('M-32-13q27-9 61-2l-5 30q-23 11-51 0Z', 'M-22 11l13-23'),
    monocle: () =>
      '<g transform="translate(' + x + ' 0)">' +
      path('M-29 0c0-17 10-25 29-25 20 0 29 11 29 25S19 27 0 27-29 17-29 0Z', lenses, ink, 4.3) +
      line('M-29 0c0-17 10-25 29-25 20 0 29 11 29 25S19 27 0 27-29 17-29 0Z', goldLight, 2.2) +
      line('M22-14q-2-3-10-7m7 29-10-15', '#fff8ec', 1.5, .85) +
      line('M22 18q34 9 25 50m-16-47q23 10 19 34', gold, 1.4) +
      jewel(47, 66, .32, colors.iris, metal, ink) + '</g>',
    lab: () =>
      path('M-95-26q96-24 190 0l-8 51q-30 24-61 10L0 22l-26 13q-31 14-61-10Z', lenses, ink, 2.95) +
      line('M-89-21q89-24 178 0l-9 45q-31 17-53 7L0 15l-27 16q-22 10-53-7Z', beam, 2.1, .95) +
      line('M-69 13l23-38m-11 44 11-18m107 11 18-27', '#fffcf8', 2, .84) +
      path('M-97-13h9v17h-9Zm185 0h9v17h-9Z', fabric, ink, 1.35),
    visor: () =>
      path('M-101-17l24-14 49 3L0-17l28-11 49-3 24 14-12 39-30 13H24L0 21l-24 14h-35l-30-13Z', lenses, ink, 2.7) +
      line('M-93-14l19-11 44 3 30 11 30-11 44-3 19 11-11 32-26 11H25L0 15l-25 14h-31l-26-11Z', colors.iris, 2.4, .96) +
      line('M-72-16l32 3 22 9m90-12-32 3-22 9m-39 24-18 3-29-14m90 8 15 6 25-12', beam, 1.5, .9) +
      star(-77, 7, 5, beam) + star(77, 7, 5, beam),
    mask: () => {
      const cutout = 'M-25 0q-20-25-58-11 11 31 39 26 11-4 19-15Z';
      return path('M-112-23q37-28 85-11L0-17l27-17q48-17 85 11-27 57-67 57L0 12l-45 22q-40 0-67-57Z' +
        cutout + 'M25 0q20-25 58-11-11 31-39 26-11-4-19-15Z', fabric, ink, 2.3, ' fill-rule="evenodd"') +
        line('M-106-22q49-28 89 1L0-11l17-10q40-29 89-1m-9 7Q74 34 46 27m-143-42q23 49 51 42', goldLight, 1.6, .95) +
        jewel(0, -13, .52, colors.iris, metal, ink) +
        line('M-103-16q16 3 31-5m175 5q-16 3-31-5', clothLight, 1.2, .94);
    },
    medical: () =>
      frame('M-58 57l-35-37m35 63-28-48m144 22 35-37M58 83l28-48') +
      path('M-62 53Q-25 54 0 37q25 17 62 16l-9 33Q24 107 0 108q-25-1-53-22Z', ref(ids.satin), ink, 2.2) +
      path('M-59 66q39 10 59 2 20 8 59-2l-6 20q-26 21-53 22-27-1-53-22Z', mix(colors.cloth, '#daeef0', .71)) +
      line('M-53 65q31 12 53 5 22 7 53-5m-101 13q33 12 48 10 16 2 48-10m-90 12q24 14 42 13 18 1 42-13', clothLight, 1.45),
    patch: () => frame('M-109-17l64 16L26-11m25 35 44 43') +
      path('M-91-30q36-16 63 6l14 23q-6 28-37 34-28-1-39-28Z', fabric, ink, 2.55) +
      path('M-86-27q25-7 47 8L-26 1q-12 19-25 24-28-4-30-20Z', clothShade, gold, 1.25) +
      line('M-80-21q20-8 37 4m-31 21 2 6m5 4 4 3', goldLight, 1.55, .86),
    veil: () =>
      path('M-101 27q53 17 101 15 48 2 101-15-31 61-101 81-70-20-101-81Z', lenses, gold, 1.35) +
      line('M-97 29q53 16 97 15 46 1 97-15m-169 36q38 30 72 36 34-6 72-36', goldLight, 1.65) +
      line('M-70 41q24 36 66 54m74-54q-24 36-66 54', clothLight, 1.2, .75) +
      [-69, -47, -24, 0, 24, 47, 69].map(n => jewel(n, 49 - Math.abs(n) / 8, .27, colors.iris, metal, ink)).join(''),
    aviators: () =>
      line('M-108-20l32 8m152 0 32-8M-23-10q23-14 46 0m-23 4h46', ink, 5.5) +
      line('M-108-20l32 8m152 0 32-8M-23-10q23-14 46 0', gold, 2.5) +
      pair('M-35-13q33-15 67-3 4 21-14 38-13 11-35 3-16-6-18-38Z', 'M-26-8q16-10 41-7m-31 27 17-22m9 26 9-12'),
    blindfold: () => {
      // Size the fabric to the actual eye region: skull sockets need a deeper
      // band than human eyes, while large anime eyes need more height than a
      // narrow eye shape. The top and bottom edges clear the whole artwork.
      const skull = config.rig === 'skull';
      const wideEyes = ['round', 'gentle', 'star', 'opal', 'glow', 'radiant', 'crystal'].includes(config.eyes);
      const band = skull
        ? 'M-113-42q55-20 113-8 58-12 113-8l10 72q-58 24-123 13-65 11-123-13Z'
        : wideEyes
          ? 'M-109-29q55-17 109-6 55-11 109-6l9 56q-57 20-118 11-61 9-118-11Z'
          : 'M-105-20q53-14 105-3 53-11 105-3l9 47q-55 18-114 10-59 8-114-10Z';
      const satin = skull
        ? 'M-108-34q55-17 108-6 55-11 108-6l4 20q-57 18-112 9-55 9-112-9Z'
        : wideEyes
          ? 'M-104-23q54-14 104-4 53-10 104-4l4 20q-55 16-108 9-54 7-108-9Z'
          : 'M-100-15q50-11 100-2 50-9 100-2l4 17q-53 14-104 7-51 7-104-7Z';
      return path(band, fabric, ink, 2.3) +
        path(satin, ref(ids.satin), 'none', 1, ' opacity=".77"') +
        path('M96-34q20-13 30-3l8 17-25 20 31 57-9 11-33-56 4 46-11 1-7-55Z', ref(ids.trim), ink, 1.7) +
        line('M-106 12q54 17 106 7 52 10 106-7m-75-49q-24 12-50 9m105-7q20-4 38-13m-9 62 18 43', clothLight, 1.45, .84) +
        star(3, 4, 5.4, goldLight, .78);
    },
    gasmask: () =>
      line('M-99 24l58 31m82 0 58-31M-86 42l26 26m120 0 26-26', ink, 6.5) +
      line('M-98 24l59 31m78 0 59-31', clothLight, 1.75, .89) +
      path('M-45 53l18-13L0 47l27-7 18 13 12 32-22 26-35 9-35-9-22-26Z', fabric, ink, 2.45) +
      path('M-21 77q21-16 42 0l6 20-8 13h-38l-8-13Z', ref(ids.skinMetal), ink, 1.65) +
      line('M-13 84h26m-29 8h32m-26 8h20', clothShade, 2.25) +
      line('M-38 58l12-12 25 7 27-7 12 12', goldLight, 1.35, .91) +
      [-1, 1].map(side => '<g transform="translate(' + (side * 45) + ' 83)">' +
        path('M-17-7l6-11H9l10 11v18L8 21h-19l-8-9Z', ref(ids.skinMetal), ink, 1.9) +
        path('M-12-6l7-7H6l7 7v14l-7 7H-6l-6-7Z', clothShade, gold, 1.3) +
        line('M-7-5H7M-7 1H7M-7 7H7', clothLight, 1.4, .87) + '</g>').join(''),
  };
  return '<g data-layer="eyewear" data-choice="' + eyewear + '" transform="translate(256 ' + a.eyeY + ')">' + art[eyewear]() + '</g>';
}
