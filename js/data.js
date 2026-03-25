/* data.js — Fraction problem generation, math utilities, topic configs */
var FractionData = (function() {
  'use strict';

  // ===== Math Utilities =====

  function gcd(a, b) {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b !== 0) {
      var t = b;
      b = a % b;
      a = t;
    }
    return a;
  }

  function lcm(a, b) {
    if (a === 0 || b === 0) { return 0; }
    return Math.abs(a * b) / gcd(a, b);
  }

  function simplify(n, d) {
    if (d === 0) { return { n: n, d: 1 }; }
    var g = gcd(Math.abs(n), Math.abs(d));
    var sn = n / g;
    var sd = d / g;
    if (sd < 0) { sn = -sn; sd = -sd; }
    return { n: sn, d: sd };
  }

  function compareFractions(n1, d1, n2, d2) {
    var cross1 = n1 * d2;
    var cross2 = n2 * d1;
    if (cross1 < cross2) { return -1; }
    if (cross1 > cross2) { return 1; }
    return 0;
  }

  function fractionToString(n, d) {
    if (d === 1) { return String(n); }
    return n + '/' + d;
  }

  function fractionToHTML(n, d) {
    if (d === 1) { return '<span class="font-bold">' + n + '</span>'; }
    return '<span class="fraction"><span class="num">' + n + '</span><span class="den">' + d + '</span></span>';
  }

  function fractionBarHTML(numerator, denominator, altColor) {
    var segments = '';
    for (var i = 0; i < denominator; i++) {
      var cls = i < numerator ? (altColor ? 'filled-alt' : 'filled') : '';
      segments += '<div class="fraction-bar-segment ' + cls + '"></div>';
    }
    return '<div class="fraction-bar-container">' +
      '<div class="fraction-bar" data-parts="' + denominator + '">' + segments + '</div>' +
      '<div class="fraction-bar-label">' + fractionToHTML(numerator, denominator) + '</div></div>';
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function shuffle(arr) {
    var result = arr.slice();
    for (var i = result.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = result[i];
      result[i] = result[j];
      result[j] = tmp;
    }
    return result;
  }

  function uniqueChoices(correct, generateWrong, count) {
    var choices = [correct];
    var attempts = 0;
    while (choices.length < count && attempts < 50) {
      var wrong = generateWrong();
      if (choices.indexOf(wrong) === -1 && wrong !== '') {
        choices.push(wrong);
      }
      attempts++;
    }
    // Fill remaining if needed
    while (choices.length < count) {
      choices.push(String(randInt(1, 12)));
    }
    return shuffle(choices);
  }

  // ===== Topic Definitions =====

  var TOPICS = [
    // 1. What Are Fractions?
    {
      id: 'fractions-intro',
      name: 'What Are Fractions?',
      icon: '🍕',
      color: '#0d9488',
      exerciseTypes: ['multiple_choice', 'fill_blank'],
      lessonItems: [
        {
          heading: 'What is a Fraction?',
          text: 'A fraction represents a part of a whole. When you cut a pizza into 4 equal slices and eat 1 slice, you ate <b>one-fourth</b> of the pizza.',
          visual: { numerator: 1, denominator: 4 }
        },
        {
          heading: 'Numerator and Denominator',
          text: 'Every fraction has two parts:<br>The <b>numerator</b> (top number) tells how many parts you have.<br>The <b>denominator</b> (bottom number) tells how many equal parts the whole is divided into.',
          example: 'In the fraction 3/4, the numerator is 3 and the denominator is 4.'
        },
        {
          heading: 'Reading Fractions',
          text: 'We read fractions using special words:<br>1/2 = "one half"<br>1/3 = "one third"<br>1/4 = "one fourth" or "one quarter"<br>3/5 = "three fifths"',
          visual: { numerator: 3, denominator: 5 }
        },
        {
          heading: 'Fractions Show Parts of a Whole',
          text: 'Look at this fraction bar. The colored parts show how much of the whole we have.',
          visual: { numerator: 2, denominator: 3 }
        },
        {
          heading: 'The Fraction Line',
          text: 'The line between the numerator and denominator means "divided by" or "out of." So 3/4 means "3 out of 4 equal parts."',
          example: 'If you have 5 apples and 2 are red, the fraction of red apples is 2/5 — "2 out of 5."'
        }
      ],
      generate: function() {
        var types = ['identify_num', 'identify_den', 'read_fraction', 'parts_of_whole'];
        var type = types[randInt(0, types.length - 1)];
        var d = randInt(2, 10);
        var n = randInt(1, d);

        if (type === 'identify_num') {
          var answer = String(n);
          return {
            type: 'multiple_choice',
            question: 'What is the numerator of ' + fractionToString(n, d) + '?',
            questionHTML: 'What is the <b>numerator</b> of ' + fractionToHTML(n, d) + '?',
            answer: answer,
            visual: { type: 'fraction_bar', numerator: n, denominator: d },
            choices: uniqueChoices(answer, function() { return String(randInt(1, 12)); }, 4),
            explanation: 'The numerator is the top number. In ' + fractionToString(n, d) + ', the numerator is ' + n + '.'
          };
        }
        if (type === 'identify_den') {
          var answer2 = String(d);
          return {
            type: 'multiple_choice',
            question: 'What is the denominator of ' + fractionToString(n, d) + '?',
            questionHTML: 'What is the <b>denominator</b> of ' + fractionToHTML(n, d) + '?',
            answer: answer2,
            visual: { type: 'fraction_bar', numerator: n, denominator: d },
            choices: uniqueChoices(answer2, function() { return String(randInt(2, 12)); }, 4),
            explanation: 'The denominator is the bottom number. In ' + fractionToString(n, d) + ', the denominator is ' + d + '.'
          };
        }
        if (type === 'read_fraction') {
          var names = { 2: 'halves', 3: 'thirds', 4: 'fourths', 5: 'fifths', 6: 'sixths', 7: 'sevenths', 8: 'eighths', 9: 'ninths', 10: 'tenths' };
          var wordNames = { 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten' };
          var correctWord = (wordNames[n] || n) + ' ' + (names[d] || d + 'ths');
          if (n === 1) { correctWord = 'one ' + (names[d] || d + 'th').replace(/s$/, ''); }
          var answer3 = correctWord;
          var wrongAnswers = [];
          // swap num/den words
          wrongAnswers.push((wordNames[d] || d) + ' ' + (names[n] || n + 'ths'));
          wrongAnswers.push((wordNames[n] || n) + ' ' + (names[randInt(2, 10)] || 'parts'));
          wrongAnswers.push((wordNames[randInt(1, 9)] || '?') + ' ' + (names[d] || d + 'ths'));
          var ch = [answer3].concat(wrongAnswers);
          return {
            type: 'multiple_choice',
            question: 'How do you read ' + fractionToString(n, d) + '?',
            questionHTML: 'How do you read ' + fractionToHTML(n, d) + '?',
            answer: answer3,
            choices: shuffle(ch.filter(function(v, i, a) { return a.indexOf(v) === i; }).slice(0, 4)),
            explanation: fractionToString(n, d) + ' is read as "' + answer3 + '."'
          };
        }
        // parts_of_whole — fill blank
        var answer4 = String(n);
        return {
          type: 'fill_blank',
          question: 'A shape is divided into ' + d + ' equal parts. ' + n + ' parts are shaded. What is the numerator?',
          visual: { type: 'fraction_bar', numerator: n, denominator: d },
          answer: answer4,
          inputLabel: 'Numerator',
          explanation: 'There are ' + n + ' shaded parts out of ' + d + ', so the fraction is ' + fractionToString(n, d) + '. The numerator is ' + n + '.'
        };
      }
    },

    // 2. Types of Fractions
    {
      id: 'types-of-fractions',
      name: 'Types of Fractions',
      icon: '🔢',
      color: '#7c3aed',
      exerciseTypes: ['multiple_choice'],
      lessonItems: [
        {
          heading: 'Proper Fractions',
          text: 'A <b>proper fraction</b> has a numerator that is <b>smaller</b> than the denominator. It represents less than one whole.',
          example: '2/5, 3/8, 1/4 are all proper fractions (top < bottom).'
        },
        {
          heading: 'Improper Fractions',
          text: 'An <b>improper fraction</b> has a numerator that is <b>equal to or greater than</b> the denominator. It represents one whole or more.',
          example: '7/3, 5/5, 9/4 are improper fractions (top >= bottom).',
          visual: { numerator: 5, denominator: 4 }
        },
        {
          heading: 'Unit Fractions',
          text: 'A <b>unit fraction</b> has a numerator of exactly <b>1</b>. It represents one single part of the whole.',
          example: '1/2, 1/3, 1/7, 1/10 are unit fractions.'
        },
        {
          heading: 'How to Tell Them Apart',
          text: 'Just compare the numerator and denominator!<br>Numerator &lt; Denominator → Proper<br>Numerator &ge; Denominator → Improper<br>Numerator = 1 → Unit fraction',
          tip: 'A unit fraction is also always a proper fraction!'
        }
      ],
      generate: function() {
        var subtype = randInt(0, 2);
        if (subtype === 0) {
          // Identify type
          var kind = randInt(0, 2);
          var n, d, correctType;
          if (kind === 0) { d = randInt(3, 10); n = randInt(1, d - 1); correctType = 'Proper'; }
          else if (kind === 1) { d = randInt(2, 8); n = d + randInt(1, 5); correctType = 'Improper'; }
          else { d = randInt(2, 10); n = 1; correctType = 'Unit'; }
          return {
            type: 'multiple_choice',
            question: 'What type of fraction is ' + fractionToString(n, d) + '?',
            questionHTML: 'What type of fraction is ' + fractionToHTML(n, d) + '?',
            answer: correctType,
            choices: shuffle(['Proper', 'Improper', 'Unit', kind === 2 ? 'Mixed' : 'Whole']),
            explanation: fractionToString(n, d) + ' is ' + (correctType === 'Unit' ? 'a unit fraction (numerator is 1, and it\'s also proper)' : correctType === 'Proper' ? 'proper because ' + n + ' < ' + d : 'improper because ' + n + ' >= ' + d) + '.'
          };
        }
        if (subtype === 1) {
          // Which is proper?
          var fracs = [];
          var propN = randInt(1, 4);
          var propD = propN + randInt(1, 6);
          fracs.push({ n: propN, d: propD, proper: true });
          for (var i = 0; i < 3; i++) {
            var dd = randInt(2, 6);
            fracs.push({ n: dd + randInt(0, 4), d: dd, proper: false });
          }
          fracs = shuffle(fracs);
          var correctStr = fractionToString(fracs.filter(function(f) { return f.proper; })[0].n, fracs.filter(function(f) { return f.proper; })[0].d);
          return {
            type: 'multiple_choice',
            question: 'Which fraction is a proper fraction?',
            answer: correctStr,
            choices: fracs.map(function(f) { return fractionToString(f.n, f.d); }),
            explanation: correctStr + ' is proper because the numerator is less than the denominator.'
          };
        }
        // Which is unit?
        var unitD = randInt(2, 10);
        var correctU = fractionToString(1, unitD);
        var wrongs = [
          fractionToString(2, unitD),
          fractionToString(3, randInt(4, 10)),
          fractionToString(randInt(2, 5), randInt(6, 10))
        ];
        return {
          type: 'multiple_choice',
          question: 'Which is a unit fraction?',
          answer: correctU,
          choices: shuffle([correctU].concat(wrongs).slice(0, 4)),
          explanation: correctU + ' is a unit fraction because the numerator is 1.'
        };
      }
    },

    // 3. Equivalent Fractions
    {
      id: 'equivalent-fractions',
      name: 'Equivalent Fractions',
      icon: '⚖️',
      color: '#2563eb',
      exerciseTypes: ['multiple_choice', 'fill_blank'],
      lessonItems: [
        {
          heading: 'What Are Equivalent Fractions?',
          text: 'Equivalent fractions are fractions that look different but represent the <b>same amount</b>.',
          example: '1/2 = 2/4 = 3/6 = 4/8. They all mean "half!"'
        },
        {
          heading: 'How to Make Equivalent Fractions',
          text: 'Multiply (or divide) both the numerator and denominator by the <b>same number</b>.',
          example: '1/3 × 2/2 = 2/6. We multiplied top and bottom by 2.',
          visual: { numerator: 2, denominator: 6 }
        },
        {
          heading: 'Visual Proof',
          text: 'Look at these two fraction bars — they show the same amount even though they have different numbers of parts!',
          visual: { numerator: 1, denominator: 2 },
          visual2: { numerator: 2, denominator: 4 }
        },
        {
          heading: 'Checking Equivalence',
          text: 'To check if two fractions are equivalent, cross-multiply. If the products are equal, the fractions are equivalent.',
          example: 'Is 2/3 = 4/6? Check: 2 × 6 = 12 and 3 × 4 = 12. Yes, they are equal!',
          tip: 'You can also simplify both fractions to see if they reduce to the same thing.'
        }
      ],
      generate: function() {
        var useFillin = Math.random() < 0.4;
        var baseN = randInt(1, 5);
        var baseD = randInt(baseN + 1, 8);
        var s = simplify(baseN, baseD);
        baseN = s.n;
        baseD = s.d;
        var mult = randInt(2, 5);
        var equivN = baseN * mult;
        var equivD = baseD * mult;

        if (useFillin) {
          var hideNum = Math.random() < 0.5;
          if (hideNum) {
            return {
              type: 'fill_blank',
              question: fractionToString(baseN, baseD) + ' = ?/' + equivD,
              questionHTML: fractionToHTML(baseN, baseD) + ' = ' + fractionToHTML('?', equivD),
              answer: String(equivN),
              inputLabel: 'Numerator',
              explanation: 'Multiply both parts by ' + mult + ': ' + baseN + '×' + mult + ' = ' + equivN + ', ' + baseD + '×' + mult + ' = ' + equivD + '.'
            };
          }
          return {
            type: 'fill_blank',
            question: fractionToString(baseN, baseD) + ' = ' + equivN + '/?',
            questionHTML: fractionToHTML(baseN, baseD) + ' = ' + fractionToHTML(equivN, '?'),
            answer: String(equivD),
            inputLabel: 'Denominator',
            explanation: 'Multiply both parts by ' + mult + ': ' + baseN + '×' + mult + ' = ' + equivN + ', ' + baseD + '×' + mult + ' = ' + equivD + '.'
          };
        }

        // MC: which is equivalent?
        var correctStr = fractionToString(equivN, equivD);
        return {
          type: 'multiple_choice',
          question: 'Which fraction is equivalent to ' + fractionToString(baseN, baseD) + '?',
          questionHTML: 'Which fraction is equivalent to ' + fractionToHTML(baseN, baseD) + '?',
          answer: correctStr,
          visual: { type: 'fraction_bar', numerator: baseN, denominator: baseD },
          choices: uniqueChoices(correctStr, function() {
            var wn = equivN + randInt(-2, 2);
            var wd = equivD + randInt(-2, 2);
            if (wn < 1) wn = 1;
            if (wd < 2) wd = 2;
            if (wn === equivN && wd === equivD) wn = wn + 1;
            return fractionToString(wn, wd);
          }, 4),
          explanation: fractionToString(baseN, baseD) + ' = ' + correctStr + '. Multiply top and bottom by ' + mult + '.'
        };
      }
    },

    // 4. Simplifying Fractions
    {
      id: 'simplifying',
      name: 'Simplifying Fractions',
      icon: '✂️',
      color: '#059669',
      exerciseTypes: ['multiple_choice', 'fill_blank', 'step_solver'],
      lessonItems: [
        {
          heading: 'What is Simplifying?',
          text: 'Simplifying (or reducing) a fraction means making the numbers as small as possible while keeping the same value.',
          example: '6/8 simplified = 3/4. We divided both parts by 2.'
        },
        {
          heading: 'Using the GCF',
          text: 'To simplify, find the <b>Greatest Common Factor (GCF)</b> of the numerator and denominator, then divide both by it.',
          example: 'Simplify 12/18: GCF of 12 and 18 is 6. 12÷6 = 2, 18÷6 = 3. Answer: 2/3.',
          visual: { numerator: 2, denominator: 3 }
        },
        {
          heading: 'Step by Step',
          text: '1. Find the GCF of the numerator and denominator<br>2. Divide the numerator by the GCF<br>3. Divide the denominator by the GCF<br>4. Write the new fraction',
          tip: 'If the GCF is 1, the fraction is already in simplest form!'
        },
        {
          heading: 'Already Simplified?',
          text: 'A fraction is in simplest form when the numerator and denominator share no common factors other than 1.',
          example: '3/7 is already simplified because GCF(3, 7) = 1.'
        }
      ],
      generate: function() {
        var s = simplify(randInt(1, 6), randInt(2, 8));
        var baseN = s.n;
        var baseD = s.d;
        if (baseN === baseD) { baseD = baseN + 1; }
        var mult = randInt(2, 4);
        var bigN = baseN * mult;
        var bigD = baseD * mult;
        var g = gcd(bigN, bigD);
        var useStep = Math.random() < 0.3;
        var useFill = !useStep && Math.random() < 0.4;

        if (useStep) {
          return {
            type: 'step_solver',
            question: 'Simplify ' + fractionToString(bigN, bigD) + ' step by step.',
            questionHTML: 'Simplify ' + fractionToHTML(bigN, bigD) + ' step by step.',
            steps: [
              'Find the GCF of ' + bigN + ' and ' + bigD + ': GCF = ' + g,
              'Divide numerator: ' + bigN + ' ÷ ' + g + ' = ' + baseN,
              'Divide denominator: ' + bigD + ' ÷ ' + g + ' = ' + baseD,
              'Simplified: ' + fractionToString(baseN, baseD)
            ],
            answer: fractionToString(baseN, baseD),
            choices: uniqueChoices(fractionToString(baseN, baseD), function() {
              var wn = baseN + randInt(-1, 2);
              var wd = baseD + randInt(-1, 2);
              if (wn < 1) wn = 1;
              if (wd < 2) wd = 2;
              return fractionToString(wn, wd);
            }, 4),
            explanation: 'GCF(' + bigN + ', ' + bigD + ') = ' + g + '. Divide both by ' + g + ' to get ' + fractionToString(baseN, baseD) + '.'
          };
        }

        if (useFill) {
          return {
            type: 'fill_blank',
            question: 'Simplify ' + fractionToString(bigN, bigD) + '. What is the numerator?',
            questionHTML: 'Simplify ' + fractionToHTML(bigN, bigD) + '. What is the numerator of the simplified fraction?',
            answer: String(baseN),
            inputLabel: 'Numerator',
            explanation: fractionToString(bigN, bigD) + ' = ' + fractionToString(baseN, baseD) + '. Divide both by GCF ' + g + '.'
          };
        }

        return {
          type: 'multiple_choice',
          question: 'What is ' + fractionToString(bigN, bigD) + ' simplified?',
          questionHTML: 'What is ' + fractionToHTML(bigN, bigD) + ' in simplest form?',
          answer: fractionToString(baseN, baseD),
          choices: uniqueChoices(fractionToString(baseN, baseD), function() {
            // Common mistakes: forget to simplify fully, swap, off-by-one
            var mistakes = [
              fractionToString(bigN / 2, bigD / 2),
              fractionToString(baseD, baseN),
              fractionToString(baseN + 1, baseD),
              fractionToString(baseN, baseD + 1)
            ];
            return mistakes[randInt(0, mistakes.length - 1)];
          }, 4),
          explanation: 'GCF(' + bigN + ', ' + bigD + ') = ' + g + '. Divide both by ' + g + ': ' + fractionToString(baseN, baseD) + '.'
        };
      }
    },

    // 5. Comparing Fractions
    {
      id: 'comparing',
      name: 'Comparing Fractions',
      icon: '⚔️',
      color: '#dc2626',
      exerciseTypes: ['multiple_choice', 'compare'],
      lessonItems: [
        {
          heading: 'Comparing Fractions',
          text: 'Sometimes we need to figure out which fraction is bigger, smaller, or if they\'re equal.',
          example: 'Is 2/3 greater than 1/2? We need a method to find out!'
        },
        {
          heading: 'Same Denominator (Easy!)',
          text: 'When fractions have the <b>same denominator</b>, just compare the numerators. Bigger numerator = bigger fraction.',
          example: '5/8 > 3/8 because 5 > 3. Easy!',
          visual: { numerator: 5, denominator: 8 }
        },
        {
          heading: 'Cross-Multiplication Method',
          text: 'For different denominators, cross-multiply:<br>Compare a/b with c/d → compare a×d with c×b',
          example: 'Compare 2/3 and 3/5:<br>2 × 5 = 10<br>3 × 3 = 9<br>10 > 9, so 2/3 > 3/5',
          tip: 'The fraction on the same side as the bigger product is the bigger fraction!'
        },
        {
          heading: 'Common Denominator Method',
          text: 'You can also convert both fractions to have the same denominator, then compare numerators.',
          example: 'Compare 1/3 and 2/5:<br>1/3 = 5/15<br>2/5 = 6/15<br>5 < 6, so 1/3 < 2/5'
        }
      ],
      generate: function() {
        var useCompare = Math.random() < 0.5;
        var d1 = randInt(2, 10);
        var n1 = randInt(1, d1);
        var d2 = randInt(2, 10);
        var n2 = randInt(1, d2);

        // Avoid trivial equal cases most of the time
        if (Math.random() > 0.2) {
          while (compareFractions(n1, d1, n2, d2) === 0) {
            n2 = randInt(1, d2);
          }
        }

        var cmp = compareFractions(n1, d1, n2, d2);
        var symbol = cmp < 0 ? '<' : (cmp > 0 ? '>' : '=');

        if (useCompare) {
          return {
            type: 'compare',
            question: 'Compare these fractions: ' + fractionToString(n1, d1) + ' ? ' + fractionToString(n2, d2),
            left: { n: n1, d: d1 },
            right: { n: n2, d: d2 },
            answer: symbol,
            explanation: fractionToString(n1, d1) + ' ' + symbol + ' ' + fractionToString(n2, d2) +
              '. Cross-multiply: ' + n1 + '×' + d2 + ' = ' + (n1 * d2) + ' and ' + n2 + '×' + d1 + ' = ' + (n2 * d1) + '.'
          };
        }

        // MC: which is greater?
        var greaterStr;
        if (cmp > 0) { greaterStr = fractionToString(n1, d1); }
        else if (cmp < 0) { greaterStr = fractionToString(n2, d2); }
        else { greaterStr = 'They are equal'; }

        var choices2 = [fractionToString(n1, d1), fractionToString(n2, d2), 'They are equal'];
        if (choices2.length < 4) {
          choices2.push(fractionToString(n1 + n2, d1 + d2));
        }
        return {
          type: 'multiple_choice',
          question: 'Which is greater: ' + fractionToString(n1, d1) + ' or ' + fractionToString(n2, d2) + '?',
          questionHTML: 'Which is greater: ' + fractionToHTML(n1, d1) + ' or ' + fractionToHTML(n2, d2) + '?',
          answer: greaterStr,
          choices: shuffle(choices2.slice(0, 4)),
          explanation: fractionToString(n1, d1) + ' ' + symbol + ' ' + fractionToString(n2, d2) +
            '. Cross-multiply: ' + n1 + '×' + d2 + '=' + (n1 * d2) + ', ' + n2 + '×' + d1 + '=' + (n2 * d1) + '.'
        };
      }
    },

    // 6. Ordering Fractions
    {
      id: 'ordering',
      name: 'Ordering Fractions',
      icon: '📊',
      color: '#7c3aed',
      exerciseTypes: ['multiple_choice', 'order'],
      lessonItems: [
        {
          heading: 'Ordering Fractions',
          text: 'Sometimes you need to put fractions in order from <b>least to greatest</b> (or greatest to least).'
        },
        {
          heading: 'Method: Common Denominator',
          text: 'Convert all fractions to have the same denominator, then order by numerator.',
          example: 'Order 1/2, 1/3, 2/3:<br>LCD = 6<br>1/2 = 3/6, 1/3 = 2/6, 2/3 = 4/6<br>Order: 2/6 < 3/6 < 4/6<br>Answer: 1/3, 1/2, 2/3'
        },
        {
          heading: 'Method: Convert to Decimals',
          text: 'You can also divide the numerator by the denominator to get a decimal, then order the decimals.',
          example: '3/4 = 0.75, 2/3 ≈ 0.67, 4/5 = 0.8<br>Order: 2/3 < 3/4 < 4/5',
          tip: 'The common denominator method is usually easier for grade school!'
        }
      ],
      generate: function() {
        var useOrder = Math.random() < 0.5;
        var count = useOrder ? 4 : 3;
        var fracs = [];
        var attempts2 = 0;
        while (fracs.length < count && attempts2 < 100) {
          var dd = randInt(2, 8);
          var nn = randInt(1, dd);
          var dup = false;
          for (var i = 0; i < fracs.length; i++) {
            if (compareFractions(nn, dd, fracs[i].n, fracs[i].d) === 0) { dup = true; break; }
          }
          if (!dup) { fracs.push({ n: nn, d: dd }); }
          attempts2++;
        }

        // Sort least to greatest
        var sorted = fracs.slice().sort(function(a, b) {
          return compareFractions(a.n, a.d, b.n, b.d);
        });

        if (useOrder) {
          return {
            type: 'order',
            question: 'Put these fractions in order from least to greatest:',
            items: shuffle(fracs.map(function(f) { return fractionToString(f.n, f.d); })),
            answer: sorted.map(function(f) { return fractionToString(f.n, f.d); }),
            explanation: 'Convert to common denominators or decimals to compare. Correct order: ' +
              sorted.map(function(f) { return fractionToString(f.n, f.d); }).join(', ')
          };
        }

        // MC: which is the smallest?
        var smallest = sorted[0];
        var smallStr = fractionToString(smallest.n, smallest.d);
        return {
          type: 'multiple_choice',
          question: 'Which fraction is the smallest?',
          answer: smallStr,
          choices: shuffle(fracs.map(function(f) { return fractionToString(f.n, f.d); })),
          explanation: smallStr + ' is the smallest. Convert to common denominators to compare.'
        };
      }
    },

    // 7. GCF
    {
      id: 'gcf',
      name: 'Greatest Common Factor',
      icon: '🔍',
      color: '#ea580c',
      exerciseTypes: ['multiple_choice', 'fill_blank', 'step_solver'],
      lessonItems: [
        {
          heading: 'What is the GCF?',
          text: 'The <b>Greatest Common Factor</b> (GCF) is the largest number that divides evenly into two or more numbers.',
          example: 'Factors of 12: 1, 2, 3, 4, 6, 12<br>Factors of 8: 1, 2, 4, 8<br>Common factors: 1, 2, 4<br>GCF = 4'
        },
        {
          heading: 'Listing Method',
          text: '1. List all factors of each number<br>2. Find the factors they share<br>3. Pick the greatest one',
          example: 'GCF of 18 and 24:<br>18: 1, 2, 3, 6, 9, 18<br>24: 1, 2, 3, 4, 6, 8, 12, 24<br>Common: 1, 2, 3, 6 → GCF = 6'
        },
        {
          heading: 'Division (Euclidean) Method',
          text: 'Keep dividing the bigger number by the smaller one and use remainders until the remainder is 0.',
          example: 'GCF of 48 and 18:<br>48 ÷ 18 = 2 remainder 12<br>18 ÷ 12 = 1 remainder 6<br>12 ÷ 6 = 2 remainder 0<br>GCF = 6',
          tip: 'The GCF is used to simplify fractions!'
        }
      ],
      generate: function() {
        var a = randInt(4, 20);
        var b = randInt(4, 20);
        while (a === b) { b = randInt(4, 20); }
        var g = gcd(a, b);
        var useStep = Math.random() < 0.3;
        var useFill = !useStep && Math.random() < 0.4;

        // List factors for explanation
        function getFactors(n) {
          var f = [];
          for (var i = 1; i <= n; i++) { if (n % i === 0) f.push(i); }
          return f;
        }
        var fa = getFactors(a);
        var fb = getFactors(b);
        var common = fa.filter(function(x) { return fb.indexOf(x) !== -1; });

        if (useStep) {
          return {
            type: 'step_solver',
            question: 'Find the GCF of ' + a + ' and ' + b + '.',
            steps: [
              'Factors of ' + a + ': ' + fa.join(', '),
              'Factors of ' + b + ': ' + fb.join(', '),
              'Common factors: ' + common.join(', '),
              'Greatest common factor: ' + g
            ],
            answer: String(g),
            choices: uniqueChoices(String(g), function() {
              var opts = [g * 2, g + 1, g - 1, lcm(a, b), 1, Math.min(a, b)];
              return String(opts[randInt(0, opts.length - 1)]);
            }, 4),
            explanation: 'The factors shared by ' + a + ' and ' + b + ' are: ' + common.join(', ') + '. The greatest is ' + g + '.'
          };
        }

        if (useFill) {
          return {
            type: 'fill_blank',
            question: 'What is the GCF of ' + a + ' and ' + b + '?',
            answer: String(g),
            inputLabel: 'GCF',
            explanation: 'Common factors of ' + a + ' and ' + b + ': ' + common.join(', ') + '. GCF = ' + g + '.'
          };
        }

        return {
          type: 'multiple_choice',
          question: 'What is the GCF of ' + a + ' and ' + b + '?',
          answer: String(g),
          choices: uniqueChoices(String(g), function() {
            var wrong = [g + 1, g - 1, g * 2, lcm(a, b), Math.min(a, b), 1];
            return String(wrong.filter(function(w) { return w > 0; })[randInt(0, 3)]);
          }, 4),
          explanation: 'Common factors: ' + common.join(', ') + '. GCF = ' + g + '.'
        };
      }
    },

    // 8. LCM & LCD
    {
      id: 'lcm-lcd',
      name: 'LCM & LCD',
      icon: '🔗',
      color: '#0284c7',
      exerciseTypes: ['multiple_choice', 'fill_blank', 'step_solver'],
      lessonItems: [
        {
          heading: 'What is the LCM?',
          text: 'The <b>Least Common Multiple</b> (LCM) is the smallest number that is a multiple of two or more numbers.',
          example: 'Multiples of 4: 4, 8, 12, 16, 20...<br>Multiples of 6: 6, 12, 18, 24...<br>LCM = 12'
        },
        {
          heading: 'What is the LCD?',
          text: 'The <b>Least Common Denominator</b> (LCD) is the LCM of the denominators. We need it to add or subtract fractions!',
          example: 'LCD of 1/3 and 1/4: LCM(3, 4) = 12. So the LCD is 12.'
        },
        {
          heading: 'Finding the LCM',
          text: 'Method 1: List multiples until you find one in common.<br>Method 2: Use the formula LCM(a,b) = (a × b) ÷ GCF(a,b)',
          example: 'LCM of 6 and 8:<br>GCF(6, 8) = 2<br>LCM = (6 × 8) ÷ 2 = 24',
          tip: 'Don\'t confuse GCF and LCM! GCF is always ≤ both numbers, LCM is always ≥ both numbers.'
        }
      ],
      generate: function() {
        var a = randInt(2, 12);
        var b = randInt(2, 12);
        while (a === b) { b = randInt(2, 12); }
        var theLcm = lcm(a, b);
        var theGcd = gcd(a, b);
        var askLCD = Math.random() < 0.3;
        var useStep = Math.random() < 0.3;
        var useFill = !useStep && Math.random() < 0.4;

        function multiples(n, count) {
          var m = [];
          for (var i = 1; i <= count; i++) { m.push(n * i); }
          return m;
        }

        if (askLCD) {
          var n1 = randInt(1, a - 1) || 1;
          var n2 = randInt(1, b - 1) || 1;
          if (useFill) {
            return {
              type: 'fill_blank',
              question: 'What is the LCD of ' + fractionToString(n1, a) + ' and ' + fractionToString(n2, b) + '?',
              questionHTML: 'What is the LCD of ' + fractionToHTML(n1, a) + ' and ' + fractionToHTML(n2, b) + '?',
              answer: String(theLcm),
              inputLabel: 'LCD',
              explanation: 'LCD = LCM(' + a + ', ' + b + ') = ' + theLcm + '.'
            };
          }
          return {
            type: 'multiple_choice',
            question: 'What is the LCD of ' + fractionToString(n1, a) + ' and ' + fractionToString(n2, b) + '?',
            questionHTML: 'What is the LCD of ' + fractionToHTML(n1, a) + ' and ' + fractionToHTML(n2, b) + '?',
            answer: String(theLcm),
            choices: uniqueChoices(String(theLcm), function() {
              return String([a * b, a + b, theGcd, theLcm + a, theLcm + b][randInt(0, 4)]);
            }, 4),
            explanation: 'LCD is the LCM of the denominators. LCM(' + a + ', ' + b + ') = ' + theLcm + '.'
          };
        }

        if (useStep) {
          var ma = multiples(a, 8);
          var mb = multiples(b, 8);
          return {
            type: 'step_solver',
            question: 'Find the LCM of ' + a + ' and ' + b + '.',
            steps: [
              'Multiples of ' + a + ': ' + ma.join(', ') + '...',
              'Multiples of ' + b + ': ' + mb.join(', ') + '...',
              'Or use: LCM = (' + a + ' × ' + b + ') ÷ GCF(' + a + ', ' + b + ')',
              'GCF(' + a + ', ' + b + ') = ' + theGcd,
              'LCM = ' + (a * b) + ' ÷ ' + theGcd + ' = ' + theLcm
            ],
            answer: String(theLcm),
            choices: uniqueChoices(String(theLcm), function() {
              return String([a * b, theGcd, a + b, theLcm * 2][randInt(0, 3)]);
            }, 4),
            explanation: 'LCM(' + a + ', ' + b + ') = (' + a + '×' + b + ')÷' + theGcd + ' = ' + theLcm + '.'
          };
        }

        if (useFill) {
          return {
            type: 'fill_blank',
            question: 'What is the LCM of ' + a + ' and ' + b + '?',
            answer: String(theLcm),
            inputLabel: 'LCM',
            explanation: 'LCM(' + a + ', ' + b + ') = ' + theLcm + '.'
          };
        }

        return {
          type: 'multiple_choice',
          question: 'What is the LCM of ' + a + ' and ' + b + '?',
          answer: String(theLcm),
          choices: uniqueChoices(String(theLcm), function() {
            return String([a * b, theGcd, a + b, theLcm + a][randInt(0, 3)]);
          }, 4),
          explanation: 'LCM(' + a + ', ' + b + ') = ' + theLcm + '.'
        };
      }
    },

    // 9. Adding & Subtracting Fractions
    {
      id: 'add-subtract',
      name: 'Add & Subtract Fractions',
      icon: '➕',
      color: '#16a34a',
      exerciseTypes: ['multiple_choice', 'fill_blank', 'step_solver'],
      lessonItems: [
        {
          heading: 'Same Denominator (Easy!)',
          text: 'When fractions have the same denominator, just add or subtract the numerators. The denominator stays the same!',
          example: '2/5 + 1/5 = 3/5<br>7/8 − 3/8 = 4/8 = 1/2',
          visual: { numerator: 3, denominator: 5 }
        },
        {
          heading: 'Different Denominators',
          text: 'When denominators are different, you must find the <b>LCD</b> first, convert both fractions, then add or subtract.',
          example: '1/3 + 1/4:<br>LCD = 12<br>1/3 = 4/12<br>1/4 = 3/12<br>4/12 + 3/12 = 7/12'
        },
        {
          heading: 'Step-by-Step Process',
          text: '1. Find the LCD of the denominators<br>2. Convert each fraction to an equivalent fraction with the LCD<br>3. Add (or subtract) the numerators<br>4. Keep the denominator<br>5. Simplify if possible',
          tip: 'NEVER add the denominators! Only add the numerators after making denominators the same.'
        },
        {
          heading: 'Simplify Your Answer!',
          text: 'Always check if your answer can be simplified.',
          example: '2/6 + 1/6 = 3/6 = 1/2'
        }
      ],
      generate: function() {
        var sameDen = Math.random() < 0.35;
        var isAdd = Math.random() < 0.6;
        var useStep = Math.random() < 0.3;
        var useFill = !useStep && Math.random() < 0.35;
        var n1, d1, n2, d2, resN, resD, theLcd, steps;

        if (sameDen) {
          d1 = randInt(3, 10);
          d2 = d1;
          n1 = randInt(1, d1 - 1);
          if (isAdd) {
            n2 = randInt(1, d1 - n1);
            resN = n1 + n2;
          } else {
            n2 = randInt(1, n1);
            resN = n1 - n2;
          }
          resD = d1;
          theLcd = d1;
          steps = [
            'Same denominator: ' + d1,
            (isAdd ? 'Add' : 'Subtract') + ' numerators: ' + n1 + (isAdd ? ' + ' : ' − ') + n2 + ' = ' + resN,
            'Result: ' + fractionToString(resN, resD)
          ];
        } else {
          d1 = randInt(2, 8);
          d2 = randInt(2, 8);
          while (d1 === d2) { d2 = randInt(2, 8); }
          n1 = randInt(1, d1 - 1);
          n2 = randInt(1, d2 - 1);
          theLcd = lcm(d1, d2);
          var conv1 = n1 * (theLcd / d1);
          var conv2 = n2 * (theLcd / d2);
          if (isAdd) {
            resN = conv1 + conv2;
          } else {
            if (conv1 < conv2) { var tmp = n1; n1 = n2; n2 = tmp; tmp = d1; d1 = d2; d2 = tmp; conv1 = n1 * (theLcd / d1); conv2 = n2 * (theLcd / d2); }
            resN = conv1 - conv2;
          }
          resD = theLcd;
          steps = [
            'Find LCD of ' + d1 + ' and ' + d2 + ': ' + theLcd,
            'Convert: ' + fractionToString(n1, d1) + ' = ' + fractionToString(conv1, theLcd),
            'Convert: ' + fractionToString(n2, d2) + ' = ' + fractionToString(conv2, theLcd),
            (isAdd ? 'Add' : 'Subtract') + ': ' + conv1 + (isAdd ? ' + ' : ' − ') + conv2 + ' = ' + resN,
            'Result: ' + fractionToString(resN, resD)
          ];
        }

        var simplified = simplify(resN, resD);
        if (simplified.n !== resN || simplified.d !== resD) {
          steps.push('Simplify: ' + fractionToString(simplified.n, simplified.d));
        }

        var op = isAdd ? ' + ' : ' − ';
        var answerStr = fractionToString(simplified.n, simplified.d);

        if (useStep) {
          return {
            type: 'step_solver',
            question: fractionToString(n1, d1) + op + fractionToString(n2, d2) + ' = ?',
            questionHTML: fractionToHTML(n1, d1) + op + fractionToHTML(n2, d2) + ' = ?',
            steps: steps,
            answer: answerStr,
            choices: uniqueChoices(answerStr, function() {
              var mistakes2 = [
                fractionToString(n1 + n2, d1 + d2),  // add denominators mistake
                fractionToString(resN, resD),          // forgot to simplify
                fractionToString(simplified.n + 1, simplified.d),
                fractionToString(simplified.n, simplified.d + 1)
              ];
              return mistakes2[randInt(0, mistakes2.length - 1)];
            }, 4),
            explanation: (d1 === d2 ? 'Same denominator — just ' + (isAdd ? 'add' : 'subtract') + ' numerators.' : 'LCD = ' + theLcd + '. Convert, then ' + (isAdd ? 'add' : 'subtract') + '.') + ' Answer: ' + answerStr
          };
        }

        if (useFill) {
          return {
            type: 'fill_blank',
            question: fractionToString(n1, d1) + op + fractionToString(n2, d2) + ' = ?. What is the numerator (simplified)?',
            questionHTML: fractionToHTML(n1, d1) + op + fractionToHTML(n2, d2) + ' = ?<br>What is the <b>numerator</b> of the simplified answer?',
            answer: String(simplified.n),
            inputLabel: 'Numerator',
            explanation: fractionToString(n1, d1) + op + fractionToString(n2, d2) + ' = ' + answerStr + '.'
          };
        }

        return {
          type: 'multiple_choice',
          question: fractionToString(n1, d1) + op + fractionToString(n2, d2) + ' = ?',
          questionHTML: fractionToHTML(n1, d1) + op + fractionToHTML(n2, d2) + ' = ?',
          answer: answerStr,
          choices: uniqueChoices(answerStr, function() {
            var mistakes3 = [
              fractionToString(n1 + n2, d1 + d2),
              fractionToString(resN, resD),
              fractionToString(simplified.n + 1, simplified.d),
              fractionToString(n1 * n2, d1 * d2)
            ];
            return mistakes3[randInt(0, mistakes3.length - 1)];
          }, 4),
          explanation: answerStr + '. ' + (d1 === d2 ? 'Same denominator — ' + (isAdd ? 'add' : 'subtract') + ' numerators.' : 'LCD = ' + theLcd + '.')
        };
      }
    },

    // 10. Multiplying Fractions
    {
      id: 'multiply',
      name: 'Multiplying Fractions',
      icon: '✖️',
      color: '#9333ea',
      exerciseTypes: ['multiple_choice', 'fill_blank', 'step_solver'],
      lessonItems: [
        {
          heading: 'How to Multiply Fractions',
          text: 'Multiplying fractions is straightforward:<br><b>Multiply the numerators together.</b><br><b>Multiply the denominators together.</b>',
          example: '2/3 × 4/5 = (2×4)/(3×5) = 8/15'
        },
        {
          heading: 'Step by Step',
          text: '1. Multiply the numerators: top × top<br>2. Multiply the denominators: bottom × bottom<br>3. Simplify the result if possible',
          example: '3/4 × 2/3 = 6/12 = 1/2',
          visual: { numerator: 1, denominator: 2 }
        },
        {
          heading: 'Multiplying by a Whole Number',
          text: 'To multiply a fraction by a whole number, write the whole number as a fraction with denominator 1.',
          example: '3 × 2/5 = 3/1 × 2/5 = 6/5',
          tip: 'You don\'t need common denominators for multiplication! Just multiply straight across.'
        }
      ],
      generate: function() {
        var n1 = randInt(1, 6);
        var d1 = randInt(2, 8);
        var n2 = randInt(1, 6);
        var d2 = randInt(2, 8);
        var prodN = n1 * n2;
        var prodD = d1 * d2;
        var simp = simplify(prodN, prodD);
        var useStep = Math.random() < 0.3;
        var useFill = !useStep && Math.random() < 0.35;
        var answerStr = fractionToString(simp.n, simp.d);

        var steps = [
          'Multiply numerators: ' + n1 + ' × ' + n2 + ' = ' + prodN,
          'Multiply denominators: ' + d1 + ' × ' + d2 + ' = ' + prodD,
          'Result: ' + fractionToString(prodN, prodD)
        ];
        if (simp.n !== prodN || simp.d !== prodD) {
          steps.push('Simplify: ' + fractionToString(simp.n, simp.d));
        }

        if (useStep) {
          return {
            type: 'step_solver',
            question: fractionToString(n1, d1) + ' × ' + fractionToString(n2, d2) + ' = ?',
            questionHTML: fractionToHTML(n1, d1) + ' × ' + fractionToHTML(n2, d2) + ' = ?',
            steps: steps,
            answer: answerStr,
            choices: uniqueChoices(answerStr, function() {
              return fractionToString(
                simp.n + randInt(-1, 2),
                simp.d + randInt(-1, 2)
              ).replace(/^0\//, '1/');
            }, 4),
            explanation: 'Multiply across: ' + prodN + '/' + prodD + ' = ' + answerStr + '.'
          };
        }

        if (useFill) {
          return {
            type: 'fill_blank',
            question: fractionToString(n1, d1) + ' × ' + fractionToString(n2, d2) + ' = ?. Numerator of simplified answer?',
            questionHTML: fractionToHTML(n1, d1) + ' × ' + fractionToHTML(n2, d2) + ' = ?<br>What is the <b>numerator</b> (simplified)?',
            answer: String(simp.n),
            inputLabel: 'Numerator',
            explanation: n1 + '×' + n2 + ' = ' + prodN + ', ' + d1 + '×' + d2 + ' = ' + prodD + '. Simplified: ' + answerStr + '.'
          };
        }

        return {
          type: 'multiple_choice',
          question: fractionToString(n1, d1) + ' × ' + fractionToString(n2, d2) + ' = ?',
          questionHTML: fractionToHTML(n1, d1) + ' × ' + fractionToHTML(n2, d2) + ' = ?',
          answer: answerStr,
          choices: uniqueChoices(answerStr, function() {
            var mistakes4 = [
              fractionToString(n1 + n2, d1 + d2),   // added instead
              fractionToString(prodN, prodD),         // forgot simplify
              fractionToString(n1 * n2, d1),          // only multiplied one denominator
              fractionToString(simp.d, simp.n)        // flipped
            ];
            return mistakes4[randInt(0, mistakes4.length - 1)];
          }, 4),
          explanation: 'Multiply across: ' + prodN + '/' + prodD + ' = ' + answerStr + '.'
        };
      }
    },

    // 11. Dividing Fractions
    {
      id: 'divide',
      name: 'Dividing Fractions',
      icon: '➗',
      color: '#e11d48',
      exerciseTypes: ['multiple_choice', 'fill_blank', 'step_solver'],
      lessonItems: [
        {
          heading: 'Keep-Change-Flip!',
          text: 'To divide fractions, use the <b>Keep-Change-Flip</b> method:<br>1. <b>Keep</b> the first fraction<br>2. <b>Change</b> the ÷ to ×<br>3. <b>Flip</b> the second fraction (reciprocal)',
          example: '2/3 ÷ 4/5 → 2/3 × 5/4 = 10/12 = 5/6'
        },
        {
          heading: 'What is a Reciprocal?',
          text: 'The <b>reciprocal</b> of a fraction is what you get when you swap the numerator and denominator.',
          example: 'Reciprocal of 3/4 is 4/3<br>Reciprocal of 2/5 is 5/2<br>Reciprocal of 7 (= 7/1) is 1/7'
        },
        {
          heading: 'Full Example',
          text: '3/4 ÷ 1/2<br>Keep: 3/4<br>Change: ÷ → ×<br>Flip: 1/2 → 2/1<br>3/4 × 2/1 = 6/4 = 3/2',
          visual: { numerator: 3, denominator: 2 },
          tip: 'Remember: dividing by a fraction makes the answer bigger! (When dividing by a proper fraction.)'
        }
      ],
      generate: function() {
        var n1 = randInt(1, 6);
        var d1 = randInt(2, 8);
        var n2 = randInt(1, 6);
        var d2 = randInt(2, 8);
        // Result = n1/d1 × d2/n2
        var resN = n1 * d2;
        var resD = d1 * n2;
        var simp = simplify(resN, resD);
        var answerStr = fractionToString(simp.n, simp.d);
        var useStep = Math.random() < 0.35;
        var useFill = !useStep && Math.random() < 0.35;

        var steps = [
          'Keep: ' + fractionToString(n1, d1),
          'Change: ÷ → ×',
          'Flip: ' + fractionToString(n2, d2) + ' → ' + fractionToString(d2, n2),
          'Multiply: ' + fractionToString(n1, d1) + ' × ' + fractionToString(d2, n2) + ' = ' + fractionToString(resN, resD)
        ];
        if (simp.n !== resN || simp.d !== resD) {
          steps.push('Simplify: ' + answerStr);
        }

        if (useStep) {
          return {
            type: 'step_solver',
            question: fractionToString(n1, d1) + ' ÷ ' + fractionToString(n2, d2) + ' = ?',
            questionHTML: fractionToHTML(n1, d1) + ' ÷ ' + fractionToHTML(n2, d2) + ' = ?',
            steps: steps,
            answer: answerStr,
            choices: uniqueChoices(answerStr, function() {
              var mistakes5 = [
                fractionToString(n1 * n2, d1 * d2),   // multiplied instead of flipping
                fractionToString(resD, resN),           // flipped answer
                fractionToString(simp.n + 1, simp.d),
                fractionToString(n1, d1)                // forgot to do anything
              ];
              return mistakes5[randInt(0, mistakes5.length - 1)];
            }, 4),
            explanation: 'Keep-Change-Flip: ' + fractionToString(n1, d1) + ' × ' + fractionToString(d2, n2) + ' = ' + answerStr + '.'
          };
        }

        if (useFill) {
          return {
            type: 'fill_blank',
            question: fractionToString(n1, d1) + ' ÷ ' + fractionToString(n2, d2) + ' = ?. Numerator (simplified)?',
            questionHTML: fractionToHTML(n1, d1) + ' ÷ ' + fractionToHTML(n2, d2) + ' = ?<br>What is the <b>numerator</b> (simplified)?',
            answer: String(simp.n),
            inputLabel: 'Numerator',
            explanation: 'Keep-Change-Flip: ' + fractionToString(n1, d1) + ' × ' + fractionToString(d2, n2) + ' = ' + answerStr + '.'
          };
        }

        return {
          type: 'multiple_choice',
          question: fractionToString(n1, d1) + ' ÷ ' + fractionToString(n2, d2) + ' = ?',
          questionHTML: fractionToHTML(n1, d1) + ' ÷ ' + fractionToHTML(n2, d2) + ' = ?',
          answer: answerStr,
          choices: uniqueChoices(answerStr, function() {
            var m = [
              fractionToString(n1 * n2, d1 * d2),
              fractionToString(resD, resN),
              fractionToString(simp.n + 1, simp.d),
              fractionToString(n1 + n2, d1 + d2)
            ];
            return m[randInt(0, m.length - 1)];
          }, 4),
          explanation: 'Keep-Change-Flip: ' + fractionToString(n1, d1) + ' × ' + fractionToString(d2, n2) + ' = ' + answerStr + '.'
        };
      }
    },

    // 12. Mixed Numbers & Improper Fractions
    {
      id: 'mixed-numbers',
      name: 'Mixed Numbers',
      icon: '🔄',
      color: '#ca8a04',
      exerciseTypes: ['multiple_choice', 'fill_blank', 'step_solver'],
      lessonItems: [
        {
          heading: 'What is a Mixed Number?',
          text: 'A <b>mixed number</b> has a whole number part and a fraction part.',
          example: '2 3/4 means "two and three-fourths."'
        },
        {
          heading: 'Mixed → Improper',
          text: 'To convert a mixed number to an improper fraction:<br>1. Multiply the whole number by the denominator<br>2. Add the numerator<br>3. Put the result over the same denominator',
          example: '2 3/4 → (2×4 + 3)/4 = 11/4'
        },
        {
          heading: 'Improper → Mixed',
          text: 'To convert an improper fraction to a mixed number:<br>1. Divide the numerator by the denominator<br>2. The quotient is the whole part<br>3. The remainder is the new numerator',
          example: '11/4 → 11 ÷ 4 = 2 remainder 3 → 2 3/4',
          tip: 'Any improper fraction (top ≥ bottom) can be written as a mixed number.'
        },
        {
          heading: 'Operations with Mixed Numbers',
          text: 'To add, subtract, multiply, or divide mixed numbers, first convert them to improper fractions, do the operation, then convert back.',
          example: '1 1/2 + 2 1/3 → 3/2 + 7/3 = 9/6 + 14/6 = 23/6 = 3 5/6'
        }
      ],
      generate: function() {
        var subtype = randInt(0, 2);
        var useStep = Math.random() < 0.3;
        var useFill = !useStep && Math.random() < 0.35;

        if (subtype === 0) {
          // Mixed → Improper
          var whole = randInt(1, 5);
          var fracD = randInt(2, 8);
          var fracN = randInt(1, fracD - 1);
          var impN = whole * fracD + fracN;
          var answerStr = fractionToString(impN, fracD);
          var mixedStr = whole + ' ' + fractionToString(fracN, fracD);

          if (useStep) {
            return {
              type: 'step_solver',
              question: 'Convert ' + mixedStr + ' to an improper fraction.',
              steps: [
                'Multiply whole by denominator: ' + whole + ' × ' + fracD + ' = ' + (whole * fracD),
                'Add numerator: ' + (whole * fracD) + ' + ' + fracN + ' = ' + impN,
                'Put over denominator: ' + fractionToString(impN, fracD)
              ],
              answer: answerStr,
              choices: uniqueChoices(answerStr, function() {
                var m2 = [
                  fractionToString(whole + fracN, fracD),
                  fractionToString(impN + 1, fracD),
                  fractionToString(whole * fracN, fracD),
                  fractionToString(impN, fracD + 1)
                ];
                return m2[randInt(0, m2.length - 1)];
              }, 4),
              explanation: whole + ' × ' + fracD + ' + ' + fracN + ' = ' + impN + '. Answer: ' + answerStr + '.'
            };
          }
          if (useFill) {
            return {
              type: 'fill_blank',
              question: 'Convert ' + mixedStr + ' to an improper fraction. What is the numerator?',
              answer: String(impN),
              inputLabel: 'Numerator',
              explanation: whole + ' × ' + fracD + ' + ' + fracN + ' = ' + impN + '. Answer: ' + answerStr + '.'
            };
          }
          return {
            type: 'multiple_choice',
            question: 'Convert ' + mixedStr + ' to an improper fraction.',
            answer: answerStr,
            choices: uniqueChoices(answerStr, function() {
              return fractionToString(impN + randInt(-2, 2), fracD);
            }, 4),
            explanation: whole + '×' + fracD + '+' + fracN + ' = ' + impN + '. Answer: ' + answerStr + '.'
          };
        }

        if (subtype === 1) {
          // Improper → Mixed
          var id2 = randInt(2, 8);
          var in2 = id2 + randInt(1, id2 * 3);
          var wh = Math.floor(in2 / id2);
          var rem = in2 % id2;
          var mixStr;
          if (rem === 0) {
            mixStr = String(wh);
          } else {
            var remSimp = simplify(rem, id2);
            mixStr = wh + ' ' + fractionToString(remSimp.n, remSimp.d);
          }

          if (useStep) {
            return {
              type: 'step_solver',
              question: 'Convert ' + fractionToString(in2, id2) + ' to a mixed number.',
              questionHTML: 'Convert ' + fractionToHTML(in2, id2) + ' to a mixed number.',
              steps: [
                'Divide: ' + in2 + ' ÷ ' + id2 + ' = ' + wh + ' remainder ' + rem,
                'Whole part: ' + wh,
                rem > 0 ? 'Fraction part: ' + fractionToString(rem, id2) : 'No remainder — it\'s a whole number!',
                'Answer: ' + mixStr
              ],
              answer: mixStr,
              choices: uniqueChoices(mixStr, function() {
                return (wh + randInt(-1, 1)) + ' ' + fractionToString(randInt(1, id2 - 1), id2);
              }, 4),
              explanation: in2 + ' ÷ ' + id2 + ' = ' + wh + ' R ' + rem + '. Answer: ' + mixStr + '.'
            };
          }
          if (useFill) {
            return {
              type: 'fill_blank',
              question: 'Convert ' + fractionToString(in2, id2) + ' to a mixed number. What is the whole number part?',
              questionHTML: 'Convert ' + fractionToHTML(in2, id2) + ' to a mixed number. What is the <b>whole number</b> part?',
              answer: String(wh),
              inputLabel: 'Whole number',
              explanation: in2 + ' ÷ ' + id2 + ' = ' + wh + ' R ' + rem + '. Answer: ' + mixStr + '.'
            };
          }
          return {
            type: 'multiple_choice',
            question: 'Convert ' + fractionToString(in2, id2) + ' to a mixed number.',
            questionHTML: 'Convert ' + fractionToHTML(in2, id2) + ' to a mixed number.',
            answer: mixStr,
            choices: uniqueChoices(mixStr, function() {
              return (wh + randInt(-1, 1)) + ' ' + fractionToString(randInt(1, id2 - 1), id2);
            }, 4),
            explanation: in2 + ' ÷ ' + id2 + ' = ' + wh + ' R ' + rem + '. Answer: ' + mixStr + '.'
          };
        }

        // subtype 2: Add mixed numbers
        var w1 = randInt(1, 3);
        var fd1 = randInt(2, 6);
        var fn1 = randInt(1, fd1 - 1);
        var w2 = randInt(1, 3);
        var fd2 = randInt(2, 6);
        var fn2 = randInt(1, fd2 - 1);
        var imp1 = w1 * fd1 + fn1;
        var imp2 = w2 * fd2 + fn2;
        var lcd3 = lcm(fd1, fd2);
        var c1 = imp1 * (lcd3 / fd1);
        var c2 = imp2 * (lcd3 / fd2);
        var sumN = c1 + c2;
        var sumD = lcd3;
        var simpSum = simplify(sumN, sumD);
        var wholeResult = Math.floor(simpSum.n / simpSum.d);
        var remResult = simpSum.n % simpSum.d;
        var resultStr;
        if (remResult === 0) {
          resultStr = String(wholeResult);
        } else {
          var rs = simplify(remResult, simpSum.d);
          resultStr = wholeResult + ' ' + fractionToString(rs.n, rs.d);
        }

        var m1Str = w1 + ' ' + fractionToString(fn1, fd1);
        var m2Str = w2 + ' ' + fractionToString(fn2, fd2);

        return {
          type: 'step_solver',
          question: m1Str + ' + ' + m2Str + ' = ?',
          steps: [
            'Convert to improper: ' + m1Str + ' = ' + fractionToString(imp1, fd1),
            'Convert to improper: ' + m2Str + ' = ' + fractionToString(imp2, fd2),
            'LCD = ' + lcd3,
            'Add: ' + fractionToString(c1, lcd3) + ' + ' + fractionToString(c2, lcd3) + ' = ' + fractionToString(sumN, sumD),
            'Convert back: ' + resultStr
          ],
          answer: resultStr,
          choices: uniqueChoices(resultStr, function() {
            return (wholeResult + randInt(-1, 1)) + ' ' + fractionToString(randInt(1, 5), randInt(2, 8));
          }, 4),
          explanation: 'Convert to improper fractions, find LCD, add, and convert back. Answer: ' + resultStr + '.'
        };
      }
    }
  ];

  // ===== Lookup helpers =====

  function getTopicById(id) {
    for (var i = 0; i < TOPICS.length; i++) {
      if (TOPICS[i].id === id) { return TOPICS[i]; }
    }
    return null;
  }

  function generateProblem(topicId) {
    var topic = getTopicById(topicId);
    if (!topic) { return null; }
    return topic.generate();
  }

  function generateTestProblems(count, weakTopics) {
    var problems = [];
    var topicWeights = {};
    TOPICS.forEach(function(t) {
      topicWeights[t.id] = weakTopics.indexOf(t.id) !== -1 ? 3 : 1;
    });

    // Build weighted pool
    var pool = [];
    TOPICS.forEach(function(t) {
      for (var w = 0; w < topicWeights[t.id]; w++) {
        pool.push(t.id);
      }
    });

    for (var i = 0; i < count; i++) {
      var tid = pool[randInt(0, pool.length - 1)];
      var prob = generateProblem(tid);
      if (prob) {
        prob.topicId = tid;
        problems.push(prob);
      }
    }
    return problems;
  }

  return {
    TOPICS: TOPICS,
    getTopicById: getTopicById,
    generateProblem: generateProblem,
    generateTestProblems: generateTestProblems,
    gcd: gcd,
    lcm: lcm,
    simplify: simplify,
    compareFractions: compareFractions,
    fractionToString: fractionToString,
    fractionToHTML: fractionToHTML,
    fractionBarHTML: fractionBarHTML,
    randInt: randInt,
    shuffle: shuffle
  };
})();
