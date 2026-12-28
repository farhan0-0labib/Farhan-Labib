import { jewel, line, mix, path, ref, star } from './paint.js';

const mirroredShoulders = draw => draw() + '<g transform="translate(512) scale(-1 1)">' + draw() + '</g>';

export function specialtyCollar(config, paint) {
  const { collar } = config;
  const { colors, ids, ink, clothShade, clothLight, gold, goldLight } = paint;
  const { accent, iris, cloth } = colors;
  const fabric = ref(ids.cloth);
  const trim = ref(ids.trim);
  const satin = ref(ids.satin);
  const metal = ref(ids.metal);
  const shine = mix(accent, '#fff3ec', .74);
  const lining = mix(cloth, accent, .44);
  const dark = mix(cloth, ink, .6);
  const stone = (x, y, size) => jewel(x, y, size, iris, metal, ink);
  const stitch = d => line(d, shine, 1.3, .7).replace('/>', ' stroke-dasharray="3 4"/>');
  const button = (x, y, r = 3.4) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' +
    metal + '" stroke="' + ink + '" stroke-width="1"/>';
  const tailoredShirt = () =>
    path('M201 385q29 23 55 31 26-8 55-31l39 35-26 92H188l-26-92Z', satin, ink, 2.15) +
    path('M215 378q15 24 41 36l-27 21-22-35Zm82 0q-15 24-41 36l27 21 22-35Z', satin, ink, 1.8) +
    line('M224 392q12 13 25 19m39-19q-12 13-25 19', clothLight, 1.35, .9);
  const tie = (size = 1) => '<g transform="translate(256 426) scale(' + size + ' 1)">' +
    path('M-7 0H7l10 59L0 78-17 59Z', fabric, ink, 1.65) +
    path('M-10-10H10L8 4 0 11-8 4Z', metal, ink, 1.35) +
    line('M-10 45l20-13m-22 26 24-15m-18 25 14-9', goldLight, 1.55, .81) + '</g>';
  const lapels = (fill, edge = ink) =>
    path('M174 396l42-22 8 45 32 93h-59l-33-46 17-17-28-15Zm164 0-42-22-8 45-32 93h59l33-46-17-17 28-15Z', fill, edge, 2.2) +
    line('M169 427l34-29m140 29-34-29m-124 60 31 49m111-49-31 49', clothLight, 1.4, .76);
  const labCoat = () => tailoredShirt() +
    mirroredShoulders(() => path('M221 381q-42 24-73 31-63 16-92 85l-5 15h186l-29-47Z', satin, ink, 2.2) +
      path('M123 432q-22 35-29 80h38q-8-35 5-80Z', mix(clothLight, '#edf0f7', .59), 'none', 1, ' opacity=".62"') +
      line('M76 501q18-42 43-59m11 10q-11 38-6 59', clothLight, 1.6, .81)) +
    lapels(trim) + line('M256 449v63', clothLight, 1.4, .75);

  const styles = {
    royal: () =>
      path('M205 379q23 24 51 35 28-11 51-35l19 15-2 57-68 58-68-58-2-57Z', fabric, ink, 2.4) +
      mirroredShoulders(() =>
        path('M76 449q36-44 97-45l30-23 23 20-12 39-30 26q-56-9-104 18Z', satin, ink, 2.6) +
        path('M78 464q60-26 101-21l43-40-8 37-30 26q-52-5-104 18Z', mix(clothLight, '#e1d6e5', .71)) +
        line('M91 454q50-34 95-35l17-17m-3 31-22 17q-54-4-95 24', '#fff4f0', 2, .92) +
        path('M107 448l5-3 3 6-7 5Zm27-10 5-2 3 6-7 4Zm27-7 5-2 2 6-6 3Zm26-6 5-6 3 6-6 4Z', lining, 'none', 1, ' opacity=".69"')) +
      line('M205 424q51 50 102 0m-95 18q44 39 88 0', gold, 3) +
      line('M205 422q51 50 102 0m-95 18q44 39 88 0', goldLight, 1.45) +
      stone(198, 420, 1.04) + stone(314, 420, 1.04) + stone(256, 463, 1.55) + star(256, 493, 7, shine),
    gown: () =>
      path('M111 512l13-55c11-18 34-32 61-30l25 8q18 5 46 27 28-22 46-27l25-8c27-2 50 12 61 30l13 55Z', fabric, ink, 2.5) +
      mirroredShoulders(() =>
        path('M72 488q12-43 49-64 32-19 63-24l20 30q-26 23-58 17l-46 52Z', mix(colors.skin, clothLight, .38), ink, 1.6) +
        path('M71 490q11-33 42-49c28-14 54-3 66 8-20 1-27 19-44 29l-40 34H68Z', satin, ink, 2.1) +
        path('M84 489q29-32 72-37-15 15-38 25l-26 24Z', lining, 'none', 1, ' opacity=".49"') +
        line('M79 491q24-32 71-41m-43 45q22-25 54-36', goldLight, 1.45, .92)) +
      path('M167 433q45 0 89 34 44-34 89-34l8 13q-43 0-97 38-54-38-97-38Z', trim, ink, 1.55) +
      line('M171 438q46 5 85 35 39-30 85-35m-133 24q-16 21-17 50m113-50q16 21 17 50', gold, 1.55, .9) +
      stone(256, 468, 1.03) + star(238, 482, 4, shine) + star(274, 482, 4, shine) + stone(256, 503, .52),
    tux: () => tailoredShirt() + lapels(dark) +
      path('M246 421q-15-16-32-14l-2 29q16 6 34-8 13 8 20 0 18 14 34 8l-2-29q-17-2-32 14Z', fabric, ink, 2.15) +
      line('M218 413q12 1 25 9m51-9q-12 1-25 9m-19-1 4 7m8-7-3 7', goldLight, 1.4, .86) +
      stone(256, 424, .56) + button(256, 461) + button(256, 484) + button(256, 505) +
      path('M344 469l31-5-9 13-22 5Z', metal, ink, 1.4),
    vest: () => tailoredShirt() + tie(.8) +
      mirroredShoulders(() =>
        path('M115 512q19-39 24-92l41-15q19 29 43 57l27 50Z', fabric, ink, 2.3) +
        path('M142 421l17-7q3 27-9 53l-17 45h-16q19-47 25-91Z', clothShade, ink, 1.2) +
        line('M173 413q19 32 43 57l20 40m-85-39 49-7m-46 15 50-8', goldLight, 1.25, .79) +
        stitch('M154 439q-2 33-15 61') + button(212, 481) + button(223, 503)),
    academy: () => tailoredShirt() + tie(.82) + lapels(fabric) +
      line('M170 429l37-36 11 37 31 81m93-82-37-36-11 37-31 81', goldLight, 1.65, .93) +
      path('M352 451l24-4 11 9-5 21-13 12-15-10Z', metal, ink, 1.45) +
      path('M357 455l18-4 8 7-5 16-10 8-10-7Z', clothShade, gold, 1.15) +
      star(370, 466, 7.5, shine) + line('M349 495l44-9', goldLight, 1.5, .82),
    lab: () => labCoat() +
      path('M343 461l53-9-3 35-42 9Z', satin, ink, 1.65) + line('M350 468l40-8', clothLight, 1.6) +
      path('M355 463l-4-29 7-2 5 29Zm14-2-2-33 7-1 2 32Z', fabric, ink, 1.35) +
      path('M126 466l34-9 8 18-34 10Z', trim, clothShade, 1.55) +
      line('M135 468l16-4m-13 9 10-3', gold, 1.25) + button(251, 486),
    medic: () => labCoat() +
      path('M232 417q24 15 48 0l-24 47Z', fabric, ink, 1.2) +
      line('M187 414q-10 24 15 42 21 16 32-9l7-21m-17 33q-18 22-4 39 11 11 35 2 48-15 58-67', ink, 5.2) +
      line('M187 414q-10 24 15 42 21 16 32-9l7-21m-17 33q-18 22-4 39 11 11 35 2 48-15 58-67', lining, 3.25) +
      button(187, 413, 3.7) + button(241, 426, 3.75) +
      '<circle cx="314" cy="428" r="13" fill="' + metal + '" stroke="' + ink + '" stroke-width="1.85"/>' +
      '<circle cx="314" cy="428" r="7" fill="' + fabric + '" stroke="' + shine + '" stroke-width="1.2"/>' +
      path('M352 465l44-9 3 19-44 9Z', trim, clothShade, 1.4) +
      line('M361 472l16-3m-14 8 23-4', gold, 1.2) + button(250, 486),
    rags: () =>
      path('M208 368q26 17 44 14 26-2 48-14l31 26-4 34 28 45-36-12-6 51-24-11-9 11h-45l-34-62-22 8 11-31-12-29Z', fabric, ink, 2.45) +
      path('M191 397q29 17 65 18 42 0 69-22l-5 28q-39 16-64 12-38-3-63-22Z', clothShade, ink, 1.5) +
      path('M203 430l30 8-4 44-19-14Zm81 21 29 5-7 38-24-9Z', lining, dark, 1.55) +
      line('M200 399q38 24 101 14m-80-32q32 16 69-1m-47 70 27 59m48-80 22 32', clothLight, 1.6, .94) +
      stitch('M205 434l21 8-3 32-12-7m76-10 22 5-5 29-17-7m-70-61q48 19 96 1') +
      line('M82 466l19 13 17-6 16 29m211-27 25-8 26 30', dark, 1.6, .82),
    work: () =>
      path('M206 385q21 19 50 22 29-3 50-22l13 14-21 34h-84l-21-34Z', trim, ink, 2) +
      line('M204 397q18 18 52 21 34-3 52-21', clothLight, 1.65, .88) +
      path('M155 512l24-62c21-3 47 7 77 7s57-10 77-7l24 62Z', fabric, ink, 2.35) +
      mirroredShoulders(() => path('M137 416l26-12 46 56-15 25Z', fabric, ink, 2.15) +
        line('M145 415l44 50m-35-56 44 49', clothLight, 1.55, .86) +
        path('M181 451l17-9 17 21-18 10Z', metal, ink, 1.45) +
        path('M190 451l7-4 11 14-8 5Z', clothShade, ink, .9)) +
      path('M223 473q34 9 67-1l-6 28-30 9-25-10Z', fabric, clothShade, 1.8) +
      stitch('M231 480q24 6 50 0l-3 17-24 6-19-6') + button(256, 479),
    street: () =>
      path('M208 366q23 9 48 26 24-17 48-26l31 20 11 48-12 78H178l-12-78 11-48Z', fabric, ink, 2.45) +
      path('M189 387q33 2 67 31 34-29 67-31l-4 31-63 39-63-39Z', dark, ink, 1.75) +
      line('M179 416l28 31 38 14 11 18 11-18 38-14 28-31m-134-31q28 4 57 29 29-25 57-29', accent, 2.3, .95) +
      line('M256 457v55m-14-49 14 19 13-20', shine, 1.45, .88) +
      stitch('M252 483v28m8-28v28M115 487l55-35m227 35-55-35') +
      path('M253 472h6l6 13-9 7-9-7Z', metal, ink, 1.35) +
      path('M341 462l37-22 7 8-37 23Z', lining, ink, 1.3),
    cyber: () =>
      path('M89 451l26-30 74-23 34-23 33 12 33-12 34 23 74 23 26 30-7 36-26 25H122l-26-25Z', fabric, ink, 2.7) +
      path('M195 393l31-23 30 12 30-12 31 23-11 28-50 24-50-24Z', ref(ids.skinMetal), ink, 1.9) +
      path('M204 399l20 13 32 10 32-10 20-13-5 17-47 25-47-25Z', dark, ink, 1.5) +
      mirroredShoulders(() => path('M107 443l25-16 65-19-13 25-50 26-30 2Z', dark, ink, 1.85) +
        line('M107 446l30-5 45-21m-73 50 36-5 31-19', iris, 2.2, .84) +
        line('M129 432l50-16m-77 57 2 8 32-5', shine, 1.45, .9)) +
      path('M206 445l50 18 50-18 19 29-13 38H200l-13-38Z', dark, ink, 2.35) +
      path('M227 478l29-21 29 21-29 26Z', ref(ids.skinMetal), ink, 1.65) +
      line('M231 479l25-17 25 17-25 19Zm-19 16 17 13m71-13-17 13', iris, 2.15) +
      stone(256, 480, .97) + line('M233 383l23 9 23-9', shine, 2, .93),
    space: () =>
      path('M78 450q44-43 111-51l25-38 42 12 42-12 25 38q66 8 111 51l-14 62H92Z', satin, ink, 2.65) +
      path('M174 386l27-23 55 12 55-12 27 23v30l-32 27H206l-32-27Z', fabric, ink, 2.15) +
      path('M187 388l20-16 49 12 49-12 20 16-8 24-27 15h-68l-27-15Z', ref(ids.skinMetal), ink, 1.85) +
      path('M203 384q53 21 106 0l-8 19-21 9h-48l-21-9Z', dark, ink, 1.45) +
      line('M214 388q42 14 84 0m-114 19 29 23h86l29-23m-205 39 31-21m235 21-31-21', shine, 2.15) +
      path('M213 451l86 1 18 41-15 19h-96l-11-19Z', fabric, ink, 2.2) +
      path('M229 468h55v25h-55Z', dark, ink, 1.45) + line('M235 479h12l8-6 8 11 5-5h10', iris, 1.8, .97) +
      button(212, 485) + button(301, 485) + button(333, 413, 5) + button(179, 413, 5),
    divine: () =>
      path('M198 374q26 26 58 38 32-12 58-38l26 24-22 62-62 45-62-45-22-62Z', satin, ink, 2.4) +
      mirroredShoulders(() =>
        path('M71 467q46-55 113-58l38-25 25 22-19 26-24 44-41 36h-43l40-59q-42 6-68 45Z', satin, ink, 2.05) +
        path('M83 475q45-46 92-47l38-24 16 12-27 19-28 37-46 40h-10l39-48q-35 4-74 26Z', lining, 'none', 1, ' opacity=".57"') +
        line('M81 475q60-66 105-53l38-26m-86 104 48-38 23-34m-18 59 24-22', gold, 1.45, .88) +
        star(169, 460, 7, gold) + star(149, 484, 4, shine)) +
      path('M216 402q17 19 40 25 23-6 40-25l15 11q-15 46-55 70-40-24-55-70Z', fabric, ink, 2) +
      line('M207 416q16 34 49 54 33-20 49-54m-58 25 9-7 9 7m-9 39v29', shine, 1.6) +
      stone(256, 449, 1.4) + star(256, 495, 7, goldLight),
    hunter: () =>
      path('M203 373q25 22 53 24 28-2 53-24l23 20 11 33-30 35-57-14-57 14-30-35 11-33Z', fabric, ink, 2.25) +
      mirroredShoulders(() =>
        path('M58 477q31-56 86-70l46-19 22 31-37 12-15 23-27-5-21 29-15-9-19 28Z', trim, ink, 2) +
        path('M74 474q33-44 68-48l51-26 13 17-34 13-15 21-26-3-19 25-10-8-23 27Z', mix(clothLight, '#d7cbc2', .67)) +
        line('M85 466q24-29 54-36m-12 15 23-11m30-13 12-10', shine, 1.5, .92)) +
      path('M150 512l131-104 20 20-107 84Z', clothShade, ink, 2.25) +
      line('M160 511l122-96m-91 96 106-85', goldLight, 1.4, .83) +
      path('M240 446l25-20 17 17-27 20Z', metal, ink, 1.4) + stone(261, 444, .58),
    oriental: () =>
      path('M210 364q47 17 92 0l17 32-22 37-41 12-41-12-22-37Z', fabric, ink, 2.3) +
      path('M211 370q45 18 89 0l11 22-18 29-37 10-37-10-18-29Z', clothShade, ink, 1.45) +
      path('M194 400q28 26 62 35l32 27v50H170l4-77Z', fabric, ink, 2.2) +
      line('M210 373q49 18 92 0m-105 23q18 23 60 36l36 30v50M192 406q15 20 56 33l33 27v46', goldLight, 1.7, .93) +
      [454, 479, 503].map((y, index) => {
        const x = 253 + index * 6;
        return line('M' + (x - 22) + ' ' + y + 'q8-10 19-3l11 4q13 6 21-4', gold, 3.55) +
          line('M' + (x - 22) + ' ' + (y - 1) + 'q8-10 19-3l11 4q13 6 21-4', goldLight, 1.65) + button(x, y, 3.45);
      }).join('') +
      line('M132 496q15-24 31-33-6 25-20 38m218-28q16 12 20 25-23-8-29-19', clothLight, 1.65, .8),
    marshal: () =>
      path('M205 365q51 22 102 0l10 24-7 28-26 18 13 77h-82l13-77-26-18-7-28Z', fabric, ink, 2.35) +
      path('M209 381q46 20 94 0l6 12-6 21-28 18h-38l-28-18-6-21Z', ref(ids.clothGlint), 'none', 1, ' opacity=".38"') +
      mirroredShoulders(() =>
        path('M97 436q36-36 83-36l18 13-12 21-63 18Z', metal, ink, 2.2) +
        path('M100 438q26 14 78-14l9 8-59 25-24-3Z', gold, ink, 1.4) +
        line('M106 434q32-26 73-28l12 9m-71 25q24 3 53-12', goldLight, 1.25, .96) +
        line('M115 446l-4 13m12-11-2 13m11-15-1 13m13-17 1 11m12-16 1 12m12-17 1 12', goldLight, 1.35) +
        star(161, 423, 7, shine)) +
      line('M205 370q51 24 102 0m-96 19 6 22 26 17m58-39-6 22-26 17m-12 7v76', goldLight, 1.75, .9) +
      stone(256, 412, .78) + button(242, 459) + button(270, 459) + button(242, 486) + button(270, 486) +
      path('M336 454l35-8 3 10-35 8Z', metal, ink, 1.3) + stone(352, 471, .76),
    chef: () =>
      path('M204 373l52 24 52-24 20 30-26 52-12 57H222l-12-57-26-52Z', trim, ink, 2.35) +
      path('M210 382q16 18 46 24 30-6 46-24l10 16-56 40-56-40Z', fabric, ink, 1.75) +
      path('M75 512q14-52 60-82l68-17 53 25 32-19 64 6q59 23 85 87Z', satin, ink, 2.45) +
      line('M178 430q50 11 78 8l45 25v49m-46-68-28 14-7 54m43-71 28 26v43', clothLight, 1.8, .89) +
      [472, 496].map(y => button(243, y) + button(273, y)).join('') +
      path('M338 461l38-6-2 24-28 8Z', trim, ink, 1.35) + star(357, 469, 6, gold),
    relic: () =>
      path('M213 372q43 22 86 0l14 25-17 32-40 16-40-16-17-32Z', fabric, ink, 2.15) +
      path('M193 409l112-25 11 23-71 26-57-2Zm34 27 92-28 14 21-84 34-44-13Zm-44 9 121 19-5 30-116-24Zm35 36 94-31 17 23-76 39h-38Z', trim, ink, 1.8) +
      line('M199 414l103-23m-93 54 112-30m-133 37 104 19m-66 18 92-35m-74 46 53-23', gold, 1.45, .79) +
      line('M184 470l-37 28-19-4 35-37m141 16 39 39h28l-35-46', shine, 2.15, .81) + stone(293, 434, .73),
    priest: () =>
      path('M206 371q50 20 100 0l19 36-18 105H205l-18-105Z', fabric, ink, 2.45) +
      path('M214 376q42 16 84 0l4 17q-46 22-92 0Z', satin, ink, 1.6) +
      mirroredShoulders(() =>
        path('M207 397q20 18 38 26l-14 89h-46l9-55-12-35Z', trim, ink, 1.85) +
        line('M207 403q13 13 32 23l-13 83m-28-98q-6 15-3 27l4 17-10 54', goldLight, 1.25, .92) +
        line('M211 443v24m-9-17h18m-11 29 5 8-5 8-5-8Z', shine, 1.55, .93)) +
      stone(256, 414, .53),
    hanfu: () =>
      path('M203 377q18 27 53 53l53-53 34 32-32 103H198l-36-103Z', satin, ink, 2.4) +
      path('M305 377q-17 24-53 49l30 29 38-58Z', trim, ink, 1.8) +
      path('M204 374q54 67 121 81l-17 57H187l-12-96Z', fabric, ink, 2.15) +
      path('M205 377q46 60 119 78l-8 18q-75-22-124-80Z', trim, ink, 1.85) +
      line('M199 392q48 59 120 76m-9-77q-13 17-30 32m-91 61q54 15 118 5', shine, 1.4, .93) +
      line('M194 457q10-10 17 1 3-11 15-8 9 6 2 13 12-5 19 3m28 29q9-11 20-4 2-10 11-12', goldLight, 1.4) +
      path('M221 490q57-6 105-10l-6 17-103 6Z', satin, ink, 1.4) + stone(287, 487, .51),
    shawl: () =>
      path('M200 379q30 15 56 39 26-24 56-39l32 27 44 106H118l50-106Z', lining, ink, 2.25) +
      mirroredShoulders(() =>
        path('M200 376q17 26 56 49l-9 14-33-7q-22 27-70 44l-47-13q23-28 67-50Z', trim, ink, 2.15) +
        line('M197 383q11 22 22 34l28 12m-143 32 40 10q46-17 68-43l-29-19m1 20-39 28-29-3', shine, 1.55, .88) +
        stitch('M114 467q18 7 30 7 34-10 63-35') +
        line('M111 468l-3 9m13-6-4 12m14-9-4 13m14-11-4 14m15-15-2 11m13-15-2 10m13-17 1 11', gold, 1.55, .94)) +
      path('M230 420q26 8 52 0l-8 22-18 10-18-10Z', fabric, ink, 1.55) + stone(256, 434, .65),
    scuba: () =>
      path('M188 417q7-17 21-26l-3-17q50 13 100 0l-3 17q14 9 21 26l26 38-30 57H192l-30-57Z', ref(ids.skinMetal), ink, 2.4) +
      path('M193 407q63 17 126 0l10 15-21 25H204l-21-25Z', dark, ink, 1.9) +
      path('M204 448l18 3 14 17h40l14-17 18-3-13 64h-78Z', fabric, ink, 1.9) +
      line('M212 383q44 13 88 0m-97 14q53 15 106 0m-116 22q63 18 126 0', clothLight, 1.8, .92) +
      line('M214 429l13 6h58l13-6m-59 57h34m-30 10h26', iris, 2.6, .92) +
      mirroredShoulders(() =>
        path('M132 423l41-14 16 26-29 20-44-5Z', metal, ink, 1.8) +
        line('M124 444l29 5 25-17m-44-7 33-11', shine, 1.35, .93)) +
      stone(256, 460, .52),
    flight: () =>
      path('M206 377q20 25 50 39 31-14 50-39l29 37-34 98h-90l-34-98Z', dark, ink, 2.35) +
      mirroredShoulders(() =>
        path('M205 375l30 34-12 56-28-31-29-8q15-7 22-23Z', satin, ink, 1.95) +
        line('M205 384q8 14 23 27l-8 39m-47-25 22 4', shine, 1.75, .85) +
        stitch('M202 390q5 23 20 29l-3 19') +
        path('M158 451l45-12 11 19-49 18Z', fabric, ink, 1.6) +
        line('M165 461l36-13m-18 15 17-5', goldLight, 1.4, .9) + button(170, 469, 2.35)) +
      line('M256 424v88', metal, 2.75) +
      stitch('M252 453v54m8-54v54') + stone(256, 443, .46),
    hoodie: () =>
      path('M134 446q5-29 44-47 11-16 28-24l50 37 50-37q17 8 28 24 39 18 44 47l-60 25H194Z', fabric, ink, 2.45) +
      path('M177 411q11-22 29-31l50 33 50-33q18 9 29 31l-44 29-35 6-35-6Z', dark, ink, 1.65) +
      line('M141 444q45 7 83 14l32-9 32 9q38-7 83-14m-160-49q15 21 45 35 30-14 45-35', clothLight, 1.5, .87) +
      line('M221 434q-16 17-9 51m78-51q15 24 9 63', ink, 4) +
      line('M221 434q-16 17-9 51m78-51q15 24 9 63', shine, 2) +
      line('M213 485l2 7m84 4-2 7', metal, 3.1) + button(221, 432, 3) + button(291, 432, 3),
    detective: () =>
      tailoredShirt() +
      mirroredShoulders(() =>
        path('M208 375l-40 30 7 28-27 19 60 60h27l-13-57 7-40Z', fabric, ink, 2.2) +
        path('M208 377l-27 31 13 23 23-4 8-14Z', trim, ink, 1.55) +
        line('M174 406l7 29-25 17 54 55m-24-97 8 13 18-3', clothLight, 1.45, .9) +
        stitch('M159 455l42 43')) +
      tie(.59) + button(217, 478) + button(295, 478) + button(227, 500) + button(285, 500),
    racer: () =>
      path('M202 372q53 22 108 0l21 41-20 99H201l-20-99Z', fabric, ink, 2.45) +
      path('M210 378q46 19 92 0l-3 18q-43 20-86 0Z', trim, ink, 1.55) +
      mirroredShoulders(() =>
        path('M203 401l-43 10-43 27-18 74h55l20-66 38-10Z', dark, ink, 1.8) +
        path('M203 406l-38 13-32 22-3 12 38-26 37-12Z', satin) +
        line('M197 421l-26 11-32 21-15 59m-8-69-6 27', shine, 1.6, .94)) +
      line('M256 405v107', ink, 4.7) +
      line('M256 405v107', clothLight, 2.05) +
      path('M280 438h35l-3 19h-35Z', trim, ink, 1.45) +
      line('M284 444h18m-19 6h21', shine, 1.65) + button(256, 421, 3),
    nomad: () =>
      path('M201 370q47 28 110 5l16 27-7 33-15 77H206l-17-74-6-39Z', lining, ink, 2.25) +
      path('M186 404q59-24 129-17l12 18q-71 0-124 36Z', trim, ink, 1.7) +
      path('M304 413q-42 15-72 27l-11 70 23-4 12 6 8-54 52-31Z', fabric, ink, 1.95) +
      line('M188 404q50-20 121-14m-113 24q54-22 110-17m-74 104 11-56 60-27m-55 88 9-52 51-29', shine, 1.3, .81) +
      stitch('M191 421q48-19 93-21m-36 56-10 42') +
      line('M224 507l-3 10m8-10-3 10m29-7-2 8m6-8-2 8', goldLight, 1.4) + stone(305, 418, .5),
    florist: () =>
      path('M212 384q20 24 44 27 24-3 44-27l29 25-25 103H208l-25-103Z', satin, ink, 2.2) +
      mirroredShoulders(() =>
        path('M196 394l18-10 15 67-11 16-12-11Z', trim, ink, 1.7) +
        line('M201 395l14 56m-7-52 12 46', shine, 1.15, .93) + button(218, 451, 3.4)) +
      path('M207 455q49 13 98 0l23 57H184Z', lining, ink, 2.25) +
      path('M246 480h50l-4 32h-44Z', trim, ink, 1.55) +
      stitch('M212 460q44 14 88 0m-46 24h33') +
      line('M263 500q12-18 24-17m-15 10q10 1 14-6m-17 7q-4-7-2-12', shine, 1.35) +
      star(286, 484, 3.15, goldLight),
  };
  return styles[collar]?.() ?? '';
}
