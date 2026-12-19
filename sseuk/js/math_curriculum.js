// Sseuk (쓱) — Kaila's Math Curriculum (1x1 & 2x1 Multiplication, 2x1 & 2x2 Add/Sub, Inequalities)
(function (global) {
  'use strict';

  const C = global.SseukCurriculum;
  if (!C || !Array.isArray(C.CARDS)) return;

  function m(id, stage, q, ans, steps, tip, traps) {
    return {
      id: id,
      stage: stage,
      isMath: true,
      ko: q,
      rom: '',
      en: ans,
      ex: steps || '',
      exEn: '',
      tip: tip || '',
      pron: '',
      speak: '',
      traps: traps || []
    };
  }

  const MATH_CARDS = [
    // 1. 1-Digit x 1-Digit Multiplication (24)
    m('m1-3x4', 'math-mult-1x1', '3 × 4', '12', '3 groups of 4 → 4 + 4 + 4 = 12', 'Double 3 is 6, double again is 12.', ['14', '16']),
    m('m1-3x7', 'math-mult-1x1', '3 × 7', '21', '2 × 7 = 14, plus 7 = 21', 'Think 7 + 7 + 7 = 21.', ['24', '18']),
    m('m1-3x8', 'math-mult-1x1', '3 × 8', '24', '2 × 8 = 16, plus 8 = 24', 'Count by 8s: 8, 16, 24.', ['21', '27']),
    m('m1-3x9', 'math-mult-1x1', '3 × 9', '27', '3 × 10 = 30, minus 3 = 27', 'Digits of 9s facts always add to 9 (2 + 7 = 9).', ['24', '28']),
    m('m1-4x6', 'math-mult-1x1', '4 × 6', '24', 'Double 6 is 12, double 12 is 24', '×4 shortcut: double twice!', ['20', '28']),
    m('m1-4x7', 'math-mult-1x1', '4 × 7', '28', 'Double 7 is 14, double 14 is 28', '×4 = double, then double again.', ['24', '32']),
    m('m1-4x8', 'math-mult-1x1', '4 × 8', '32', 'Double 8 is 16, double 16 is 32', '4 × 8 = 32.', ['28', '36']),
    m('m1-4x9', 'math-mult-1x1', '4 × 9', '36', '4 × 10 = 40, minus 4 = 36', '3 + 6 = 9.', ['32', '34']),
    m('m1-5x6', 'math-mult-1x1', '5 × 6', '30', 'Half of 6 is 3, add a 0 → 30', '×5 with even numbers: cut in half, add 0.', ['25', '35']),
    m('m1-5x7', 'math-mult-1x1', '5 × 7', '35', '5 × 6 = 30, plus 5 = 35', 'All ×5 facts end in 0 or 5.', ['30', '40']),
    m('m1-5x8', 'math-mult-1x1', '5 × 8', '40', 'Half of 8 is 4, add a 0 → 40', '5 × 8 = 40.', ['35', '45']),
    m('m1-5x9', 'math-mult-1x1', '5 × 9', '45', '5 × 10 = 50, minus 5 = 45', '4 + 5 = 9.', ['40', '54']),
    m('m1-6x6', 'math-mult-1x1', '6 × 6', '36', '6 × 5 = 30, plus 6 = 36', 'Square fact: 6² = 36.', ['32', '42']),
    m('m1-6x7', 'math-mult-1x1', '6 × 7', '42', '6 × 6 = 36, plus 6 = 42', 'Anchor: 6 × 7 = 42.', ['36', '48']),
    m('m1-6x8', 'math-mult-1x1', '6 × 8', '48', '5 × 8 = 40, plus 8 = 48', 'Rhyme: 6 × 8 is 48!', ['42', '54']),
    m('m1-6x9', 'math-mult-1x1', '6 × 9', '54', '6 × 10 = 60, minus 6 = 54', '5 + 4 = 9.', ['48', '56']),
    m('m1-7x7', 'math-mult-1x1', '7 × 7', '49', '7 × 7 = 49', 'Square fact: 7² = 49.', ['42', '56']),
    m('m1-7x8', 'math-mult-1x1', '7 × 8', '56', '5-6-7-8 trick: 56 = 7 × 8', '7 × 7 = 49, plus 7 = 56.', ['54', '58']),
    m('m1-7x9', 'math-mult-1x1', '7 × 9', '63', '7 × 10 = 70, minus 7 = 63', '6 + 3 = 9.', ['56', '64']),
    m('m1-8x8', 'math-mult-1x1', '8 × 8', '64', '8 × 8 = 64', 'Square fact: 8² = 64.', ['56', '72']),
    m('m1-8x9', 'math-mult-1x1', '8 × 9', '72', '8 × 10 = 80, minus 8 = 72', '7 + 2 = 9.', ['64', '74']),
    m('m1-9x9', 'math-mult-1x1', '9 × 9', '81', '9 × 10 = 90, minus 9 = 81', 'Square fact: 9² = 81.', ['72', '89']),
    m('m1-6x4', 'math-mult-1x1', '6 × 4', '24', '6 × 2 = 12, double = 24', 'Same as 4 × 6 = 24.', ['22', '26']),
    m('m1-9x7', 'math-mult-1x1', '9 × 7', '63', '70 − 7 = 63', '10 × 7 minus 7 = 63.', ['54', '67']),

    // 2. 2-Digit x 1-Digit Multiplication (24)
    m('m2-12x3', 'math-mult-2x1', '12 × 3', '36', '10 × 3 (30) + 2 × 3 (6) = 36', 'Split tens + ones, then add!', ['32', '39']),
    m('m2-14x3', 'math-mult-2x1', '14 × 3', '42', '10 × 3 (30) + 4 × 3 (12) = 42', '30 + 12 = 42.', ['38', '44']),
    m('m2-15x4', 'math-mult-2x1', '15 × 4', '60', '10 × 4 (40) + 5 × 4 (20) = 60', '15 × 2 = 30, double = 60.', ['50', '64']),
    m('m2-16x5', 'math-mult-2x1', '16 × 5', '80', '10 × 5 (50) + 6 × 5 (30) = 80', 'Half of 16 is 8, add a 0 → 80.', ['75', '85']),
    m('m2-18x3', 'math-mult-2x1', '18 × 3', '54', '10 × 3 (30) + 8 × 3 (24) = 54', 'Or 20 × 3 (60) − 2 × 3 (6) = 54.', ['48', '56']),
    m('m2-19x4', 'math-mult-2x1', '19 × 4', '76', '20 × 4 (80) − 1 × 4 (4) = 76', 'Round 19 up to 20, then subtract 4!', ['72', '84']),
    m('m2-21x4', 'math-mult-2x1', '21 × 4', '84', '20 × 4 (80) + 1 × 4 (4) = 84', '80 + 4 = 84.', ['81', '88']),
    m('m2-23x3', 'math-mult-2x1', '23 × 3', '69', '20 × 3 (60) + 3 × 3 (9) = 69', '60 + 9 = 69.', ['66', '72']),
    m('m2-24x4', 'math-mult-2x1', '24 × 4', '96', '20 × 4 (80) + 4 × 4 (16) = 96', '80 + 16 = 96.', ['86', '92']),
    m('m2-25x6', 'math-mult-2x1', '25 × 6', '150', '4 quarters = 100, 2 more quarters = 50 → 150', 'Think money: 6 quarters = $1.50!', ['125', '160']),
    m('m2-27x4', 'math-mult-2x1', '27 × 4', '108', '20 × 4 (80) + 7 × 4 (28) = 108', '80 + 28 = 108.', ['98', '112']),
    m('m2-32x4', 'math-mult-2x1', '32 × 4', '128', '30 × 4 (120) + 2 × 4 (8) = 128', '120 + 8 = 128.', ['124', '132']),
    m('m2-34x3', 'math-mult-2x1', '34 × 3', '102', '30 × 3 (90) + 4 × 3 (12) = 102', '90 + 12 = 102.', ['92', '104']),
    m('m2-36x5', 'math-mult-2x1', '36 × 5', '180', '30 × 5 (150) + 6 × 5 (30) = 180', 'Half of 36 is 18, add a 0 → 180.', ['160', '190']),
    m('m2-42x6', 'math-mult-2x1', '42 × 6', '252', '40 × 6 (240) + 2 × 6 (12) = 252', '240 + 12 = 252.', ['242', '262']),
    m('m2-45x4', 'math-mult-2x1', '45 × 4', '180', '45 × 2 = 90, double 90 = 180', '40 × 4 (160) + 5 × 4 (20) = 180.', ['160', '200']),
    m('m2-46x7', 'math-mult-2x1', '46 × 7', '322', '40 × 7 (280) + 6 × 7 (42) = 322', '280 + 42 = 322.', ['312', '332']),
    m('m2-53x4', 'math-mult-2x1', '53 × 4', '212', '50 × 4 (200) + 3 × 4 (12) = 212', '200 + 12 = 212.', ['202', '224']),
    m('m2-64x3', 'math-mult-2x1', '64 × 3', '192', '60 × 3 (180) + 4 × 3 (12) = 192', '180 + 12 = 192.', ['182', '196']),
    m('m2-68x5', 'math-mult-2x1', '68 × 5', '340', 'Half of 68 is 34, add a 0 → 340', '60 × 5 (300) + 8 × 5 (40) = 340.', ['320', '350']),
    m('m2-72x6', 'math-mult-2x1', '72 × 6', '432', '70 × 6 (420) + 2 × 6 (12) = 432', '420 + 12 = 432.', ['422', '442']),
    m('m2-75x4', 'math-mult-2x1', '75 × 4', '300', '75 × 2 = 150, double 150 = 300', '70 × 4 (280) + 5 × 4 (20) = 300.', ['280', '320']),
    m('m2-84x5', 'math-mult-2x1', '84 × 5', '420', 'Half of 84 is 42, add a 0 → 420', '80 × 5 (400) + 4 × 5 (20) = 420.', ['410', '440']),
    m('m2-89x6', 'math-mult-2x1', '89 × 6', '534', '90 × 6 (540) − 1 × 6 (6) = 534', 'Round 89 up to 90, then subtract 6!', ['524', '544']),

    // 3. 2-Digit ± 1-Digit Addition & Subtraction (24)
    m('as1-27p6', 'math-addsub-2x1', '27 + 6', '33', '27 + 3 = 30, plus 3 more = 33', 'Make the next ten first!', ['31', '34']),
    m('as1-38p7', 'math-addsub-2x1', '38 + 7', '45', '38 + 2 = 40, plus 5 more = 45', '8 + 7 = 15 → 30 + 15 = 45.', ['43', '46']),
    m('as1-47p8', 'math-addsub-2x1', '47 + 8', '55', '47 + 3 = 50, plus 5 = 55', 'Or add 10 (57) minus 2 = 55.', ['53', '56']),
    m('as1-56p9', 'math-addsub-2x1', '56 + 9', '65', '56 + 10 = 66, minus 1 = 65', '+9 shortcut: +10, −1!', ['64', '67']),
    m('as1-64p8', 'math-addsub-2x1', '64 + 8', '72', '64 + 6 = 70, plus 2 = 72', '4 + 8 = 12 → 60 + 12 = 72.', ['71', '74']),
    m('as1-75p7', 'math-addsub-2x1', '75 + 7', '82', '75 + 5 = 80, plus 2 = 82', '5 + 7 = 12 → 70 + 12 = 82.', ['81', '83']),
    m('as1-85p9', 'math-addsub-2x1', '85 + 9', '94', '85 + 10 = 95, minus 1 = 94', '+9 = +10 minus 1.', ['93', '96']),
    m('as1-93p8', 'math-addsub-2x1', '93 + 8', '101', '93 + 7 = 100, plus 1 = 101', 'Cross 100 cleanly!', ['99', '102']),
    m('as1-49p6', 'math-addsub-2x1', '49 + 6', '55', '49 + 1 = 50, plus 5 = 55', 'Fill 49 up to 50 first.', ['54', '56']),
    m('as1-68p5', 'math-addsub-2x1', '68 + 5', '73', '68 + 2 = 70, plus 3 = 73', '8 + 5 = 13 → 60 + 13 = 73.', ['72', '74']),
    m('as1-77p6', 'math-addsub-2x1', '77 + 6', '83', '77 + 3 = 80, plus 3 = 83', '7 + 6 = 13 → 70 + 13 = 83.', ['82', '84']),
    m('as1-88p7', 'math-addsub-2x1', '88 + 7', '95', '88 + 2 = 90, plus 5 = 95', '8 + 7 = 15 → 80 + 15 = 95.', ['93', '96']),
    m('as1-32m5', 'math-addsub-2x1', '32 − 5', '27', '32 − 2 = 30, minus 3 more = 27', 'Drop down to 30 first!', ['26', '28']),
    m('as1-41m7', 'math-addsub-2x1', '41 − 7', '34', '41 − 1 = 40, minus 6 = 34', '40 − 6 = 34.', ['33', '35']),
    m('as1-52m6', 'math-addsub-2x1', '52 − 6', '46', '52 − 2 = 50, minus 4 = 46', '50 − 4 = 46.', ['44', '48']),
    m('as1-63m7', 'math-addsub-2x1', '63 − 7', '56', '63 − 3 = 60, minus 4 = 56', '60 − 4 = 56.', ['54', '57']),
    m('as1-74m9', 'math-addsub-2x1', '74 − 9', '65', '74 − 10 = 64, plus 1 = 65', '−9 shortcut: −10, +1!', ['63', '66']),
    m('as1-81m6', 'math-addsub-2x1', '81 − 6', '75', '81 − 1 = 80, minus 5 = 75', '80 − 5 = 75.', ['74', '76']),
    m('as1-90m7', 'math-addsub-2x1', '90 − 7', '83', '10 − 7 = 3 → 83', '80 + (10 − 7) = 83.', ['82', '84']),
    m('as1-54m8', 'math-addsub-2x1', '54 − 8', '46', '54 − 4 = 50, minus 4 = 46', '50 − 4 = 46.', ['44', '48']),
    m('as1-65m8', 'math-addsub-2x1', '65 − 8', '57', '65 − 5 = 60, minus 3 = 57', '60 − 3 = 57.', ['56', '58']),
    m('as1-83m9', 'math-addsub-2x1', '83 − 9', '74', '83 − 10 = 73, plus 1 = 74', '−9 = −10 + 1.', ['72', '75']),
    m('as1-72m5', 'math-addsub-2x1', '72 − 5', '67', '72 − 2 = 70, minus 3 = 67', '70 − 3 = 67.', ['66', '68']),
    m('as1-95m8', 'math-addsub-2x1', '95 − 8', '87', '95 − 5 = 90, minus 3 = 87', '90 − 3 = 87.', ['86', '88']),

    // 4. 2-Digit ± 2-Digit Addition & Subtraction (24)
    m('as2-24p35', 'math-addsub-2x2', '24 + 35', '59', '20 + 30 = 50, 4 + 5 = 9 → 59', 'Add tens, then ones.', ['58', '61']),
    m('as2-36p27', 'math-addsub-2x2', '36 + 27', '63', '36 + 20 = 56, + 7 = 63', 'Add the tens first, then jump the ones!', ['61', '65']),
    m('as2-45p38', 'math-addsub-2x2', '45 + 38', '83', '45 + 40 = 85, minus 2 = 83', 'Round 38 up to 40, then subtract 2.', ['73', '85']),
    m('as2-56p27', 'math-addsub-2x2', '56 + 27', '83', '56 + 20 = 76, + 7 = 83', '50 + 20 (70) + 6 + 7 (13) = 83.', ['73', '84']),
    m('as2-48p39', 'math-addsub-2x2', '48 + 39', '87', '48 + 40 = 88, minus 1 = 87', 'Round 39 up to 40, − 1.', ['77', '89']),
    m('as2-64p28', 'math-addsub-2x2', '64 + 28', '92', '64 + 30 = 94, minus 2 = 92', 'Round 28 up to 30, − 2.', ['82', '94']),
    m('as2-57p36', 'math-addsub-2x2', '57 + 36', '93', '57 + 30 = 87, + 6 = 93', '50 + 30 (80) + 13 = 93.', ['83', '94']),
    m('as2-68p25', 'math-addsub-2x2', '68 + 25', '93', '68 + 2 = 70, + 23 = 93', 'Make 70 first, then add 23.', ['83', '95']),
    m('as2-74p19', 'math-addsub-2x2', '74 + 19', '93', '74 + 20 = 94, minus 1 = 93', '+19 = +20 minus 1.', ['83', '95']),
    m('as2-49p45', 'math-addsub-2x2', '49 + 45', '94', '50 + 45 = 95, minus 1 = 94', 'Round 49 up to 50, − 1.', ['84', '96']),
    m('as2-37p48', 'math-addsub-2x2', '37 + 48', '85', '37 + 50 = 87, minus 2 = 85', 'Round 48 up to 50, − 2.', ['75', '87']),
    m('as2-76p28', 'math-addsub-2x2', '76 + 28', '104', '76 + 30 = 106, minus 2 = 104', '70 + 20 (90) + 14 = 104.', ['94', '106']),
    m('as2-68m24', 'math-addsub-2x2', '68 − 24', '44', '60 − 20 = 40, 8 − 4 = 4 → 44', 'Subtract tens, then ones.', ['42', '46']),
    m('as2-72m29', 'math-addsub-2x2', '72 − 29', '43', '72 − 30 = 42, plus 1 = 43', '−29 shortcut: −30, +1!', ['41', '53']),
    m('as2-81m36', 'math-addsub-2x2', '81 − 36', '45', '81 − 30 = 51, minus 6 = 45', '51 − 1 = 50, − 5 = 45.', ['47', '55']),
    m('as2-64m27', 'math-addsub-2x2', '64 − 27', '37', '64 − 20 = 44, minus 7 = 37', '44 − 4 = 40, − 3 = 37.', ['35', '47']),
    m('as2-93m48', 'math-addsub-2x2', '93 − 48', '45', '93 − 50 = 43, plus 2 = 45', '−48 shortcut: −50, +2!', ['43', '55']),
    m('as2-75m38', 'math-addsub-2x2', '75 − 38', '37', '75 − 40 = 35, plus 2 = 37', '−38 = −40 + 2.', ['35', '47']),
    m('as2-84m29', 'math-addsub-2x2', '84 − 29', '55', '84 − 30 = 54, plus 1 = 55', '−29 = −30 + 1.', ['53', '65']),
    m('as2-62m35', 'math-addsub-2x2', '62 − 35', '27', '62 − 30 = 32, minus 5 = 27', '32 − 2 = 30, − 3 = 27.', ['25', '37']),
    m('as2-91m54', 'math-addsub-2x2', '91 − 54', '37', '91 − 50 = 41, minus 4 = 37', '41 − 1 = 40, − 3 = 37.', ['35', '47']),
    m('as2-53m26', 'math-addsub-2x2', '53 − 26', '27', '53 − 20 = 33, minus 6 = 27', '33 − 3 = 30, − 3 = 27.', ['25', '37']),
    m('as2-86m49', 'math-addsub-2x2', '86 − 49', '37', '86 − 50 = 36, plus 1 = 37', '−49 = −50 + 1.', ['35', '47']),
    m('as2-100m37', 'math-addsub-2x2', '100 − 37', '63', '37 + 3 = 40, + 60 = 100 → 63', 'Tens digits add to 9, ones digits add to 10.', ['67', '73']),

    // 5. Inequalities & Equations (20)
    m('iq-x5lt12', 'math-inequalities', 'x + 5 < 12', 'x < 7', 'Subtract 5 from both sides: x < 12 − 5 → x < 7', 'Check x = 6: 6 + 5 = 11 < 12 ✓', ['x > 7', 'x < 17']),
    m('iq-x4ge9', 'math-inequalities', 'x − 4 ≥ 9', 'x ≥ 13', 'Add 4 to both sides: x ≥ 9 + 4 → x ≥ 13', 'Open circle for < or >; closed circle for ≤ or ≥.', ['x ≥ 5', 'x ≤ 13']),
    m('iq-3xgt18', 'math-inequalities', '3x > 18', 'x > 6', 'Divide both sides by +3: x > 6', 'Positive divisor keeps the inequality sign the same.', ['x < 6', 'x > 15']),
    m('iq-neg2xgt10', 'math-inequalities', '−2x > 10', 'x < −5', 'Divide by −2 and FLIP > to <: x < −5', 'Golden rule: multiplying or dividing by a negative FLIPS the sign!', ['x > −5', 'x < 5']),
    m('iq-neg3xle12', 'math-inequalities', '−3x ≤ 12', 'x ≥ −4', 'Divide by −3 and FLIP ≤ to ≥: x ≥ −4', 'Negative divisor always flips the sign.', ['x ≤ −4', 'x ≥ 4']),
    m('iq-negxgt7', 'math-inequalities', '−x > 7', 'x < −7', 'Multiply/divide by −1 and FLIP > to <: x < −7', 'Test x = −8: −(−8) = 8 > 7 ✓', ['x > −7', 'x < 7']),
    m('iq-2xp3lt11', 'math-inequalities', '2x + 3 < 11', 'x < 4', '2x < 8 → divide by 2 → x < 4', 'Undo +3 first, then undo ×2.', ['x < 7', 'x > 4']),
    m('iq-4xm5ge15', 'math-inequalities', '4x − 5 ≥ 15', 'x ≥ 5', '4x ≥ 20 → divide by 4 → x ≥ 5', 'Add 5 first (20), then divide by 4.', ['x ≥ 2.5', 'x ≤ 5']),
    m('iq-5m2xlt1', 'math-inequalities', '5 − 2x < 1', 'x > 2', '−2x < −4 → divide by −2 & FLIP → x > 2', 'Test x = 3: 5 − 6 = −1 < 1 ✓', ['x < 2', 'x > −2']),
    m('iq-xdivneg3gt2', 'math-inequalities', 'x ÷ (−3) > 2', 'x < −6', 'Multiply by −3 and FLIP > to <: x < −6', 'Multiplying by negative −3 flips the sign.', ['x > −6', 'x < 6']),
    m('iq-circle-open', 'math-inequalities', 'x > 3 on number line', 'Open circle at 3, arrow right', 'Strict > or < uses an OPEN circle (3 is not included).', 'Open circle = not equal; shaded right = greater than.', ['Closed circle at 3, arrow right', 'Open circle at 3, arrow left']),
    m('iq-circle-closed', 'math-inequalities', 'x ≤ −2 on number line', 'Closed circle at −2, arrow left', '≤ or ≥ includes the endpoint → CLOSED dot at −2, left.', 'Less than or equal points left.', ['Open circle at −2, arrow left', 'Closed circle at −2, arrow right']),
    m('iq-3x2p1gt15', 'math-inequalities', '3(x + 1) > 15', 'x > 4', 'Divide by 3: x + 1 > 5 → x > 4', 'Or distribute: 3x + 3 > 15 → 3x > 12 → x > 4.', ['x > 5', 'x < 4']),
    m('iq-neg2xm3ge8', 'math-inequalities', '−2(x − 3) ≥ 8', 'x ≤ −1', 'Divide by −2 & FLIP: x − 3 ≤ −4 → x ≤ −1', 'Dividing by −2 flips ≥ to ≤.', ['x ≥ −1', 'x ≤ 7']),
    m('iq-atleast', 'math-inequalities', '"At least 12"', 'x ≥ 12', '"At least" means 12 or more → ≥ 12', 'At least = ≥ ; at most = ≤.', ['x > 12', 'x ≤ 12']),
    m('iq-atmost', 'math-inequalities', '"At most 20"', 'x ≤ 20', '"At most" means 20 or less → ≤ 20', 'You can hit 20, not go over.', ['x < 20', 'x ≥ 20']),
    m('iq-compound', 'math-inequalities', '−2 < x + 1 ≤ 5', '−3 < x ≤ 4', 'Subtract 1 from ALL three parts: −3 < x ≤ 4', 'Whatever you do to the middle, do to both ends!', ['−1 < x ≤ 6', '−3 ≤ x < 4']),
    m('iq-eq-3xm7eq14', 'math-inequalities', '3x − 7 = 14', 'x = 7', '3x = 21 → x = 7', 'Check: 3(7) − 7 = 21 − 7 = 14 ✓', ['x = 5', 'x = 9']),
    m('iq-eq-5x2eq3x10', 'math-inequalities', '5x + 2 = 3x + 10', 'x = 4', 'Subtract 3x: 2x + 2 = 10 → 2x = 8 → x = 4', 'Move x terms to one side, numbers to the other.', ['x = 3', 'x = 6']),
    m('iq-flip-rule', 'math-inequalities', 'When do you flip < or >?', 'When × or ÷ by a negative number', 'Adding/subtracting negatives NEVER flips the sign—only × or ÷ by a negative!', 'Example: −2x > 6 → x < −3.', ['Whenever you subtract a number', 'Whenever the answer is negative'])
  ];

  MATH_CARDS.forEach(function (card) {
    C.CARDS.push(card);
  });

  C.isMathCard = function (card) {
    return Boolean(card && card.isMath);
  };

  C.pickMathQuiz = function (card, pool) {
    if (!card || !card.isMath) return null;
    const distractors = (card.traps || []).filter(Boolean).slice(0, 2);
    if (distractors.length < 2 && Array.isArray(pool)) {
      for (let i = 0; i < pool.length && distractors.length < 2; i++) {
        const cand = pool[i];
        if (cand && cand.id !== card.id && cand.en && cand.en !== card.en && distractors.indexOf(cand.en) === -1) {
          distractors.push(cand.en);
        }
      }
    }
    const opts = [{ label: card.en, ok: true }].concat(distractors.map(function (d) {
      return { label: d, ok: false };
    }));
    for (let i = opts.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = opts[i];
      opts[i] = opts[j];
      opts[j] = tmp;
    }
    return { type: 'math_quiz', card: card, prompt: card.ko, options: opts, answered: null };
  };
})(window);
