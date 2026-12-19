// Sseuk (쓱) — Kaila's Tailored Math Curriculum (Mental Math, Decimal Long Division, Inequalities, Fractions & PEMDAS)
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
    // 1. Mental Math Sprint (24)
    m('mm-7x8', 'math-mental', '7 × 8', '56', '7 × 8 = 56 (5-6-7-8 trick: 56 = 7 × 8)', 'Anchor fact: 7×7 = 49, plus 7 = 56.', ['54', '58']),
    m('mm-84d7', 'math-mental', '84 ÷ 7', '12', 'Split 84 into 70 + 14 → 10 + 2 = 12', 'Break big numbers into friendly multiples of 7.', ['11', '14']),
    m('mm-96d8', 'math-mental', '96 ÷ 8', '12', 'Split 96 into 80 + 16 → 10 + 2 = 12', '8 × 12 = 96.', ['14', '11']),
    m('mm-144d12', 'math-mental', '144 ÷ 12', '12', '12 × 12 = 144', 'Square fact: 12² = 144.', ['14', '11']),
    m('mm-24x5', 'math-mental', '24 × 5', '120', 'Half of 24 = 12, then × 10 → 120', '×5 shortcut: cut in half, add a zero!', ['110', '140']),
    m('mm-36x5', 'math-mental', '36 × 5', '180', 'Half of 36 = 18, then × 10 → 180', '×5 = ÷ 2 × 10.', ['160', '190']),
    m('mm-16x25', 'math-mental', '16 × 25', '400', '16 ÷ 4 = 4, then 4 × 100 = 400', '×25 shortcut: divide by 4, multiply by 100!', ['350', '425']),
    m('mm-28x25', 'math-mental', '28 × 25', '700', '28 ÷ 4 = 7, then 7 × 100 = 700', '4 quarters make 100.', ['650', '725']),
    m('mm-14x9', 'math-mental', '14 × 9', '126', '14 × 10 = 140, minus 14 = 126', '×9 shortcut: ×10 minus the number itself.', ['124', '136']),
    m('mm-23x9', 'math-mental', '23 × 9', '207', '23 × 10 = 230, minus 23 = 207', '230 − 20 = 210, minus 3 = 207.', ['217', '197']),
    m('mm-15x12', 'math-mental', '15 × 12', '180', '15 × 10 (150) + 15 × 2 (30) = 180', 'Double & half: 30 × 6 = 180.', ['160', '170']),
    m('mm-18x15', 'math-mental', '18 × 15', '270', 'Half of 18 (9) × Double 15 (30) = 270', 'Double-and-half turns ×15 into ×30!', ['240', '290']),
    m('mm-100m37', 'math-mental', '100 − 37', '63', '37 + 3 = 40, + 60 = 100 → 63', 'Tens digits add to 9, ones digits add to 10.', ['67', '73']),
    m('mm-10m365', 'math-mental', '10 − 3.65', '6.35', '3.65 + 0.35 = 4.00, + 6 = 10 → 6.35', 'Make whole dollars first: 65¢ + 35¢ = $1.', ['6.45', '7.35']),
    m('mm-45p38', 'math-mental', '45 + 38', '83', '45 + 40 = 85, minus 2 = 83', 'Round 38 up to 40, then adjust by 2.', ['73', '85']),
    m('mm-63d9', 'math-mental', '6.3 ÷ 9', '0.7', '63 ÷ 9 = 7, keep 1 decimal place → 0.7', 'Do whole-number division first, then place the decimal.', ['0.07', '7']),
    m('mm-04x06', 'math-mental', '0.4 × 0.6', '0.24', '4 × 6 = 24; 2 total decimal places → 0.24', 'Count decimal places in BOTH factors.', ['2.4', '0.024']),
    m('mm-36x10', 'math-mental', '3.65 × 100', '365', 'Multiplying by 100 shifts the decimal 2 places right.', 'Two zeros in 100 = 2 jumps right.', ['36.5', '3650']),
    m('mm-48d100', 'math-mental', '48.2 ÷ 100', '0.482', 'Dividing by 100 shifts the decimal 2 places left.', 'Dividing by 10/100/1000 makes the number smaller.', ['4.82', '4820']),
    m('mm-135d5', 'math-mental', '135 ÷ 5', '27', 'Double 135 = 270, then ÷ 10 → 27', '÷5 shortcut: double it, then drop a zero / shift left!', ['25', '29']),
    m('mm-72d6', 'math-mental', '72 ÷ 6', '12', '60 ÷ 6 (10) + 12 ÷ 6 (2) = 12', '6 × 12 = 72.', ['14', '11']),
    m('mm-108d9', 'math-mental', '108 ÷ 9', '12', '90 ÷ 9 (10) + 18 ÷ 9 (2) = 12', 'Digits of ×9 multiples add to 9: 1+0+8 = 9.', ['11', '13']),
    m('mm-15pct60', 'math-mental', '15% of 60', '9', '10% of 60 = 6; 5% = 3; 6 + 3 = 9', 'Always find 10% first (move decimal 1 left).', ['8', '12']),
    m('mm-20pct45', 'math-mental', '20% of 45', '9', '10% of 45 = 4.5; double it → 9', '20% is 1/5 → 45 ÷ 5 = 9.', ['7.5', '11']),

    // 2. Decimal Long Division (20)
    m('md-1425d38', 'math-division', '14.25 ÷ 3.8', '3.75', 'Shift both decimals 1 right → 142.5 ÷ 38. 38×3=114, rem 28.5 → 38×0.75=28.5.', 'Make the outside divisor (3.8 → 38) a whole number FIRST!', ['3.25', '37.5']),
    m('md-378d14', 'math-division', '37.8 ÷ 1.4', '27', 'Shift 1 right → 378 ÷ 14. 14×2=28 (rem 98), 14×7=98 → 27.', 'Same shift right on BOTH numbers keeps the answer identical.', ['2.7', '26']),
    m('md-378d45', 'math-division', '37.8 ÷ 4.5', '8.4', 'Shift 1 right → 378 ÷ 45. 45×8=360, rem 18 → 18÷45 = 0.4 → 8.4.', 'Sanity check: 4.5 × 8 = 36, close to 37.8!', ['8.2', '0.84']),
    m('md-144d36', 'math-division', '14.4 ÷ 3.6', '4', 'Shift 1 right → 144 ÷ 36 = 4 (36 × 4 = 144).', 'Double 36 = 72, double 72 = 144!', ['0.4', '40']),
    m('md-225d25', 'math-division', '22.5 ÷ 2.5', '9', 'Shift 1 right → 225 ÷ 25 = 9 quarters in $2.25!', 'Think money: $2.25 ÷ $0.25 = 9.', ['8', '0.9']),
    m('md-75d025', 'math-division', '7.5 ÷ 0.25', '30', 'Shift 2 right → 750 ÷ 25 = 30.', 'Dividing by 0.25 is the same as multiplying by 4!', ['3', '300']),
    m('md-945d15', 'math-division', '9.45 ÷ 1.5', '6.3', 'Shift 1 right → 94.5 ÷ 15. 15×6=90, rem 4.5 → 4.5÷15=0.3 → 6.3.', 'Bring the decimal straight UP once divisor is whole.', ['6.5', '0.63']),
    m('md-186d06', 'math-division', '18.6 ÷ 0.6', '31', 'Shift 1 right → 186 ÷ 6 = 31.', '18÷6 = 3, 6÷6 = 1 → 31.', ['3.1', '310']),
    m('md-56d07', 'math-division', '5.6 ÷ 0.07', '80', 'Shift 2 right → 560 ÷ 7 = 80.', 'Add a 0 when shifting past the last digit of 5.6!', ['8', '0.8']),
    m('md-432d12', 'math-division', '4.32 ÷ 1.2', '3.6', 'Shift 1 right → 43.2 ÷ 12. 12×3=36, rem 7.2 → 72÷12=6 → 3.6.', 'Estimate: ~4 ÷ 1 = 4, so 3.6 makes sense.', ['3.4', '36']),
    m('md-126d04', 'math-division', '12.6 ÷ 0.4', '31.5', 'Shift 1 right → 126 ÷ 4 = 31 remainder 2 → 2/4 = 0.5 → 31.5.', 'Remainder 2 over 4 is 0.5.', ['3.15', '31.2']),
    m('md-156d24', 'math-division', '15.6 ÷ 2.4', '6.5', 'Shift 1 right → 156 ÷ 24. 24×6=144, rem 12 → 12/24=0.5 → 6.5.', 'Check: 2.4 × 6 = 14.4 + half of 2.4 (1.2) = 15.6.', ['6.2', '5.5']),
    m('md-81d27', 'math-division', '8.1 ÷ 2.7', '3', 'Shift 1 right → 81 ÷ 27 = 3.', '27 × 3 = 81.', ['0.3', '30']),
    m('md-096d12', 'math-division', '0.96 ÷ 1.2', '0.8', 'Shift 1 right → 9.6 ÷ 12 = 0.8.', '96 ÷ 12 = 8, keep decimal straight up → 0.8.', ['8', '0.08']),
    m('md-648d18', 'math-division', '6.48 ÷ 1.8', '3.6', 'Shift 1 right → 64.8 ÷ 18. 18×3=54, rem 10.8 → 18×6=108 → 3.6.', '18 × 3 = 54, 18 × 4 = 72.', ['3.4', '3.8']),
    m('md-45d015', 'math-division', '4.5 ÷ 0.15', '30', 'Shift 2 right → 450 ÷ 15 = 30.', '45 ÷ 15 = 3, plus the trailing 0 → 30.', ['3', '300']),
    m('md-273d35', 'math-division', '27.3 ÷ 3.5', '7.8', 'Shift 1 right → 273 ÷ 35. 35×7=245, rem 28 → 280÷35=8 → 7.8.', '35 × 2 = 70, so 35 × 8 = 280!', ['7.6', '8.2']),
    m('md-112d16', 'math-division', '11.2 ÷ 1.6', '7', 'Shift 1 right → 112 ÷ 16 = 7.', '16 × 7 = (10×7) + (6×7) = 70 + 42 = 112.', ['6', '8']),
    m('md-rule-shift', 'math-division', 'First step for 14.25 ÷ 3.78?', 'Shift both 2 places right', '14.25 ÷ 3.78 → 1425 ÷ 378.', 'Shift ONLY as many places as needed to make the DIVISOR whole!', ['Shift 1 place right', 'Ignore the decimals']),
    m('md-rule-bigger', 'math-division', 'Is 12 ÷ 0.5 bigger or smaller than 12?', 'Bigger (24)', 'Dividing by a number between 0 and 1 makes the answer BIGGER.', 'Think: how many $0.50 coins fit in $12? 24!', ['Smaller (6)', 'Same (12)']),

    // 3. Inequalities & Equations (20)
    m('mi-flip1', 'math-inequalities', '−2x > 10', 'x < −5', 'Divide both sides by −2 AND flip > to <.', 'Golden Rule: multiply or divide by a NEGATIVE → FLIP the sign!', ['x > −5', 'x < 5']),
    m('mi-flip2', 'math-inequalities', '−3x ≤ 12', 'x ≥ −4', 'Divide by −3 and flip ≤ to ≥ → x ≥ −4.', 'Check x = 0: −3(0) = 0 ≤ 12 ✓ (0 ≥ −4).', ['x ≤ −4', 'x ≥ 4']),
    m('mi-noflip', 'math-inequalities', '4x > −20', 'x > −5', 'Dividing by POSITIVE 4 does NOT flip the sign!', 'Only a NEGATIVE divisor/multiplier flips the sign.', ['x < −5', 'x > 5']),
    m('mi-2step1', 'math-inequalities', '2x + 3 < 11', 'x < 4', 'Subtract 3 → 2x < 8; divide by 2 → x < 4.', 'Undo +/− first, then ×/÷.', ['x < 7', 'x > 4']),
    m('mi-2step2', 'math-inequalities', '−3x + 1 > 10', 'x < −3', 'Subtract 1 → −3x > 9; divide by −3 & flip → x < −3.', 'Double-check: x = −4 → −3(−4)+1 = 13 > 10 ✓.', ['x > −3', 'x < 3']),
    m('mi-2step3', 'math-inequalities', '5 − x ≥ 2', 'x ≤ 3', 'Subtract 5 → −x ≥ −3; divide by −1 & flip → x ≤ 3.', 'Test x = 2: 5 − 2 = 3 ≥ 2 ✓.', ['x ≥ 3', 'x ≤ −3']),
    m('mi-divneg', 'math-inequalities', 'x / −4 < 3', 'x > −12', 'Multiply both sides by −4 and flip < to > → x > −12.', 'Multiplying by a negative also flips the sign!', ['x < −12', 'x > 12']),
    m('mi-eq1', 'math-inequalities', '3(x − 2) = 15', 'x = 7', 'Divide by 3 → x − 2 = 5 → x = 7.', 'Or distribute: 3x − 6 = 15 → 3x = 21 → x = 7.', ['x = 5', 'x = 9']),
    m('mi-eq2', 'math-inequalities', '4x − 7 = 2x + 9', 'x = 8', 'Subtract 2x → 2x − 7 = 9; add 7 → 2x = 16 → x = 8.', 'Move variables to one side, numbers to the other.', ['x = 1', 'x = 4']),
    m('mi-circle1', 'math-inequalities', 'Graphing x > 3: open or closed dot?', 'Open circle (○) → right', '> and < use an OPEN circle (3 is NOT included).', 'No equals bar = open dot.', ['Closed circle (●) → right', 'Open circle (○) → left']),
    m('mi-circle2', 'math-inequalities', 'Graphing x ≤ −2: open or closed dot?', 'Closed circle (●) → left', '≤ and ≥ use a CLOSED dot (−2 IS included).', 'Equals bar underneath = filled-in dot.', ['Open circle (○) → left', 'Closed circle (●) → right']),
    m('mi-atleast', 'math-inequalities', '"At least 10" means which symbol?', '≥ 10', 'At least 10 = 10 or MORE (x ≥ 10).', 'You must be "at least 10" = 10 is okay, or higher.', ['≤ 10', '> 10']),
    m('mi-atmost', 'math-inequalities', '"At most 5" means which symbol?', '≤ 5', 'At most 5 = 5 or LESS (x ≤ 5).', 'Maximum allowed is 5.', ['≥ 5', '< 5']),
    m('mi-nofewer', 'math-inequalities', '"No more than 12" means:', '≤ 12', 'Cannot go above 12 → 12 or less (x ≤ 12).', '"No more than" = maximum.', ['≥ 12', '< 12']),
    m('mi-check', 'math-inequalities', 'Is x = −3 a solution to x < −2?', 'Yes (−3 is left of −2)', 'On the number line, −3 is farther left than −2, so −3 < −2.', 'With negatives, bigger digit = smaller number!', ['No (−3 is bigger)', 'Only if ≤']),
    m('mi-2step4', 'math-inequalities', '(x / 2) − 4 ≤ 1', 'x ≤ 10', 'Add 4 → x / 2 ≤ 5; multiply by 2 → x ≤ 10.', 'Positive multiplier 2 keeps the sign ≤.', ['x ≤ −6', 'x ≥ 10']),
    m('mi-dist', 'math-inequalities', '−2(x + 3) < 4', 'x > −5', 'Divide by −2 & flip → x + 3 > −2; subtract 3 → x > −5.', 'Test x = 0: −2(3) = −6 < 4 ✓.', ['x < −5', 'x > −1']),
    m('mi-frac', 'math-inequalities', '⅔x = 12', 'x = 18', 'Multiply both sides by 3/2: 12 × 3 ÷ 2 = 18.', 'Multiply by the reciprocal to clear a fraction.', ['x = 8', 'x = 24']),
    m('mi-same', 'math-inequalities', '−x = −9', 'x = 9', 'Divide both sides by −1 → x = 9.', 'Two negatives cancel to positive.', ['x = −9', 'x = 0']),
    m('mi-word', 'math-inequalities', 'Budget $20, $4 per pen + $8 notebook:', '4p + 8 ≤ 20 (p ≤ 3)', 'Total cost cannot exceed $20 → 4p ≤ 12 → p ≤ 3.', 'Spending ≤ Budget.', ['4p + 8 ≥ 20', '4p − 8 ≤ 20']),

    // 4. Fractions, Decimals & Percents (18)
    m('mf-14', 'math-fractions', '1/4 as decimal & %', '0.25 · 25%', '1 ÷ 4 = 0.25 = 25%', '1 quarter = 25¢.', ['0.4 · 40%', '0.14 · 14%']),
    m('mf-34', 'math-fractions', '3/4 as decimal & %', '0.75 · 75%', '3 × 0.25 = 0.75 = 75%', '3 quarters = 75¢.', ['0.34 · 34%', '0.6 · 60%']),
    m('mf-18', 'math-fractions', '1/8 as decimal & %', '0.125 · 12.5%', 'Half of 1/4 (0.25) = 0.125', 'Memorize 1/8 = 0.125!', ['0.18 · 18%', '0.25 · 25%']),
    m('mf-38', 'math-fractions', '3/8 as a decimal', '0.375', '3 × 0.125 = 0.375', 'Or 0.25 + 0.125 = 0.375.', ['0.38', '0.625']),
    m('mf-35', 'math-fractions', '3/5 as decimal & %', '0.6 · 60%', '3/5 = 6/10 = 0.60 = 60%', 'Scale denominator to 10 or 100!', ['0.35 · 35%', '0.65 · 65%']),
    m('mf-23', 'math-fractions', '2/3 as decimal (approx)', '0.667 (66.7%)', '2 ÷ 3 = 0.666… (repeating)', '1/3 ≈ 0.333, 2/3 ≈ 0.667.', ['0.23', '0.75']),
    m('mf-div1', 'math-fractions', '6 ÷ 1/2', '12', 'Keep 6 · Change ÷ to × · Flip 1/2 to 2 → 6 × 2 = 12.', 'How many halves in 6? 12!', ['3', '6']),
    m('mf-div2', 'math-fractions', '3/4 ÷ 1/2', '1 1/2 (1.5)', '3/4 × 2/1 = 6/4 = 3/2 = 1.5', 'Keep-Change-Flip!', ['3/8', '2/3']),
    m('mf-add', 'math-fractions', '1/3 + 1/4', '7/12', 'Common denominator 12: 4/12 + 3/12 = 7/12.', 'Never add denominators straight across!', ['2/7', '1/6']),
    m('mf-sub', 'math-fractions', '3/4 − 1/3', '5/12', '9/12 − 4/12 = 5/12.', 'Common denominator is 12.', ['2/1', '1/2']),
    m('mf-mul', 'math-fractions', '2/3 × 3/4', '1/2', 'Cross-cancel 3s → 2/4 = 1/2.', 'Simplify BEFORE multiplying!', ['5/7', '6/7']),
    m('mf-pct1', 'math-fractions', '25% of 48', '12', '25% = 1/4 → 48 ÷ 4 = 12.', '25% = divide by 4.', ['16', '24']),
    m('mf-pct2', 'math-fractions', '50% of 0.8', '0.4', 'Half of 0.8 = 0.4.', '50% = divide by 2.', ['4', '0.04']),
    m('mf-pct3', 'math-fractions', '0.05 as a percent', '5%', 'Move decimal 2 places right: 0.05 → 5%.', '0.5 is 50%, 0.05 is 5%!', ['50%', '0.5%']),
    m('mf-cmp', 'math-fractions', 'Which is larger: 5/8 or 3/4?', '3/4', '3/4 = 6/8, which is bigger than 5/8.', 'Match denominators to compare.', ['5/8', 'Equal']),
    m('mf-mix', 'math-fractions', '2 3/4 as improper fraction', '11/4', '(2 × 4 + 3) / 4 = 11/4.', 'Multiply whole × bottom, add top.', ['9/4', '14/4']),
    m('mf-prop', 'math-fractions', 'Solve: 3/5 = x/20', 'x = 12', '5 × 4 = 20, so 3 × 4 = 12.', 'Scale top and bottom by the same factor.', ['x = 15', 'x = 9']),
    m('mf-tip', 'math-fractions', '20% tip on $35', '$7', '10% = $3.50; double it = $7.00.', '10% then double = instant 20%.', ['$5.50', '$8.50']),

    // 5. Negatives & PEMDAS (18)
    m('mn-subneg', 'math-negatives', '5 − (−3)', '8', 'Subtracting a negative = adding: 5 + 3 = 8.', 'Two minus signs together become +.', ['2', '−8']),
    m('mn-negsub', 'math-negatives', '−7 − 4', '−11', 'Start at −7 and go 4 deeper left → −11.', 'Same signs? Add magnitudes, keep the sign.', ['−3', '11']),
    m('mn-negadd', 'math-negatives', '−9 + 4', '−5', 'Opposite signs: 9 − 4 = 5, keep larger sign (−).', 'Owe $9, pay $4 → still owe $5.', ['−13', '5']),
    m('mn-mulneg', 'math-negatives', '(−4) × (−6)', '24', 'Negative × Negative = Positive (+24).', 'Same signs multiply/divide to POSITIVE.', ['−24', '−10']),
    m('mn-divneg', 'math-negatives', '−36 ÷ 4', '−9', 'Negative ÷ Positive = Negative (−9).', 'Different signs multiply/divide to NEGATIVE.', ['9', '−8']),
    m('mn-pem1', 'math-negatives', '3 + 4 × 5', '23', 'Multiply FIRST: 4 × 5 = 20, then 3 + 20 = 23.', 'PEMDAS: Multiply before Add!', ['35', '27']),
    m('mn-pem2', 'math-negatives', '24 ÷ 4 × 2', '12', '÷ and × go LEFT to RIGHT: 24 ÷ 4 = 6, then 6 × 2 = 12.', 'Multiplication does NOT beat division — go left to right!', ['3', '6']),
    m('mn-pem3', 'math-negatives', '10 − 3 + 2', '9', '− and + go LEFT to RIGHT: 10 − 3 = 7, then 7 + 2 = 9.', 'Do NOT add 3 + 2 first!', ['5', '11']),
    m('mn-exp1', 'math-negatives', '(−3)²', '9', '(−3) × (−3) = +9 (parentheses include the minus).', 'Square of any real number in () is positive.', ['−9', '−6']),
    m('mn-exp2', 'math-negatives', '−3²', '−9', 'Exponent applies to 3 first (3² = 9), then apply minus → −9.', 'No parentheses around −3 means −(3²) = −9!', ['9', '−6']),
    m('mn-dist1', 'math-negatives', '−(x − 4)', '−x + 4', 'Distribute −1 to BOTH terms: −x + 4.', 'Watch the second sign: −(−4) = +4!', ['−x − 4', 'x − 4']),
    m('mn-dist2', 'math-negatives', '−2(3x − 5)', '−6x + 10', '−2(3x) = −6x and −2(−5) = +10.', 'Multiply the negative by EVERY term inside.', ['−6x − 10', '−6x − 5']),
    m('mn-like', 'math-negatives', '5x − 2 − 8x + 6', '−3x + 4', '5x − 8x = −3x; −2 + 6 = +4.', 'Group x-terms together and constants together.', ['3x + 4', '−3x − 8']),
    m('mn-zero', 'math-negatives', '0 ÷ 7 vs 7 ÷ 0', '0 vs Undefined', '0 divided by anything is 0; dividing BY 0 is undefined.', 'You cannot split 7 into 0 groups.', ['7 vs 0', 'Both 0']),
    m('mn-abs', 'math-negatives', '|−7| + |3|', '10', 'Absolute value turns negatives positive: 7 + 3 = 10.', 'Distance from zero is always ≥ 0.', ['4', '−4']),
    m('mn-pem4', 'math-negatives', '2(3 + 4)²', '98', 'Parentheses: 7; Exponent: 7² = 49; Multiply: 2 × 49 = 98.', 'P → E → M/D → A/S.', ['196', '28']),
    m('mn-avg', 'math-negatives', 'Mean of 8, 12, 16', '12', '(8 + 12 + 16) ÷ 3 = 36 ÷ 3 = 12.', 'Evenly spaced numbers: the middle number IS the mean!', ['11', '13']),
    m('mn-pow', 'math-negatives', '2⁵', '32', '2 × 2 × 2 × 2 × 2 = 32.', '2, 4, 8, 16, 32.', ['10', '16'])
  ];

  MATH_CARDS.forEach(function (card) {
    C.CARDS.push(card);
  });

  function pickMathQuiz(card, pool) {
    const traps = (card.traps && card.traps.length >= 2) ? card.traps.slice(0, 2) : [];
    const others = [];
    if (traps.length < 2 && Array.isArray(pool)) {
      pool.forEach(function (cand) {
        if (cand && cand.id !== card.id && cand.en !== card.en && traps.indexOf(cand.en) === -1) {
          others.push(cand.en);
        }
      });
    }
    const distractors = traps.concat(others).slice(0, 2);
    const options = [{ label: card.en, correct: true }].concat(distractors.map(function (d) {
      return { label: d, correct: false };
    }));
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = options[i];
      options[i] = options[j];
      options[j] = tmp;
    }
    return { type: 'math_quiz', card: card, options: options, answered: null };
  }

  C.pickMathQuiz = pickMathQuiz;
})(window);
