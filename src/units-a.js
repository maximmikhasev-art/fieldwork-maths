// Original practice tasks. Seeded variants keep a resumed question exactly reproducible.
const digit = (seed, span, offset = 0) => ((Math.trunc(seed) % span + span) % span) + offset;
const variant = (seed, options) => options[digit(seed, options.length)];
const clean = value => Number(value.toFixed(8));
const fmt = value => String(clean(value)).replace('-', '−');
const superDigit = value => String(value).split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)] ?? '⁻').join('');
const powers = { 1: 'ten', 2: 'one hundred', 3: 'one thousand' };

function question(prompt, answer, hint, solution, wrong = {}, unitLabel) {
  return { prompt, answer: clean(answer), kind: 'number', hint, solution, wrong,
    ...(unitLabel ? { unitLabel } : {}) };
}

function placeDigits(seed) {
  const whole = digit(seed, 7, 2);
  const target = digit(seed + 2, 8, 1);
  const other = target === 2 ? 5 : 2;
  const hundredths = digit(seed, 2) === 0;
  const numeral = hundredths ? `${whole}.${other}${target}` : `${whole}.${target}${other}`;
  const name = hundredths ? 'hundredths' : 'tenths';
  const divisor = hundredths ? 100 : 10;
  const value = target / divisor;
  const placeWords = target === 1 ? 'one ' + name.slice(0, -1) : target + ' ' + name;
  const equation = `${target} ÷ ${divisor} = ${fmt(value)}`;
  const q = question(
    `In ${numeral}, the digit ${target} is in the ${name} column. What amount does that digit represent? Give its value as a decimal or fraction.`,
    value,
    `Divide the digit in the ${name} column by ${divisor} to find its value.`,
    `${target} in the ${name} column means ${placeWords}. Its value is ${fmt(value)}, or ${target}/${divisor}.`,
    { [target]: `You found the digit ${target}. In this column it represents ${placeWords}. ${equation}. Enter ${fmt(value)} or ${target}/${divisor}, then select Check answer.` }
  );
  q.placeValue = { numeral, column: name };
  return q;
}
function scaleTen(seed) {
  const exponent = digit(Math.floor(seed / 2), 3, 1);
  const base = digit(seed, 68, 12) / 10;
  const multiplying = digit(seed, 2) === 0;
  const factor = 10 ** exponent;
  const value = multiplying ? base * factor : base / factor;
  return question(`Calculate ${fmt(base)} ${multiplying ? '×' : '÷'} ${factor}.`, value,
    `Each digit moves ${exponent} place${exponent > 1 ? 's' : ''} to the ${multiplying ? 'left' : 'right'} on a place-value chart. The decimal point stays fixed.`,
    `${fmt(base)} ${multiplying ? 'multiplied' : 'divided'} by ${powers[exponent]} is ${fmt(value)}.`,
    { [clean(multiplying ? base / factor : base * factor)]: `That result is ${multiplying ? 'smaller' : 'larger'} than the starting number. This calculation makes it ${multiplying ? 'larger' : 'smaller'}.` });
}
function compareDecimals(seed) {
  if (digit(seed, 4) === 3) {
    const d = digit(Math.floor(seed / 4), 18, 2);
    const options = [d - 1, -d, 0, -d + 1];
    return question(`Place ${options.map(fmt).join(', ')} in increasing order. What is the second number in your ordering?`, -d + 1,
      'Start with the number furthest left on a number line. All negative numbers come before zero.',
      `The order is ${[-d, -d + 1, 0, d - 1].map(fmt).join(', ')}. The second number is ${fmt(-d + 1)}.`,
      { [-d]: 'That is the first number. Move one place along the ordered list.' });
  }
  const base = digit(seed, 7, 1);
  const t = digit(seed + 2, 6, 2);
  const a = base + t / 10, b = base + (t - 1) / 10 + 9 / 100;
  const negative = digit(seed, 2) === 0;
  const values = (negative ? [-a, -b, -base - (t + 1) / 10] : [b, a, base + (t - 2) / 10])
    .map(clean);
  const rotation = digit(seed, 3);
  const options = [...values.slice(rotation), ...values.slice(0, rotation)];
  const answer = Math.max(...values);
  return question(`Which number is greatest? Choose from ${options.map(fmt).join(', ')}.`, answer,
    negative ? 'On a number line, the greatest negative number is the one closest to zero.' : 'Write each number with the same number of decimal places. Compare columns from left to right.',
    `In increasing order the numbers are ${[...options].sort((x,y) => x-y).map(fmt).join(', ')}. The greatest is ${fmt(answer)}.`,
    { [Math.min(...values)]: 'You found the smallest number. Look for the number furthest to the right on a number line.' });
}
function readIntervals(seed) {
  const interval = variant(seed, [0.1, 0.2, 0.25, 0.5, 2]);
  const start = -digit(seed, 6, 1);
  const count = digit(Math.floor(seed / 3), 3, 2);
  const end = clean(start + 5 * interval);
  const answer = clean(start + count * interval);
  return question(`A line from ${fmt(start)} to ${fmt(end)} has 5 equal intervals. Start at ${fmt(start)} and move ${count} intervals right. Where do you arrive?`, answer,
    'Subtract the start from the end. Divide this distance by five to find one interval.',
    `One interval is ${fmt(end - start)} ÷ 5 = ${fmt(interval)}. Starting at ${fmt(start)}, add ${count} × ${fmt(interval)} to reach ${fmt(answer)}.`,
    { [clean(start + (count - 1) * interval)]: 'Count spaces crossed. The starting mark counts as zero spaces.' });
}
function roundValue(seed) {
  const whole = digit(seed, 14, 2);
  const t = digit(Math.floor(seed / 2), 10);
  const h = digit(seed * 3 + 2, 9, 1);
  const hundred = whole * 100 + t * 10 + h;
  const nearest = digit(seed, 2) === 0 ? 10 : 100;
  const place = nearest === 10 ? 'tenth' : 'whole number';
  const lower = Math.floor(hundred / nearest) * nearest;
  const upper = lower + nearest;
  const chooseUpper = hundred - lower >= nearest / 2;
  const half = hundred - lower === nearest / 2;
  const answer = (chooseUpper ? upper : lower) / 100;
  return question(`Round ${fmt(hundred/100)} to the nearest ${place}.`, answer,
    `Locate the number between its two neighbouring ${place === 'tenth' ? 'tenths' : 'whole numbers'}. Which is closer?`,
    `The neighbouring values are ${fmt(lower/100)} and ${fmt(upper/100)}. ${half ? 'It is halfway. Round this positive number up' : 'The closer value is ' + fmt(answer)}${half ? ' to ' + fmt(answer) : ''}.`,
    { [(chooseUpper ? lower : upper) / 100]: 'Compare the distances to the two neighbours. For a positive value exactly halfway, round up.' });
}
function standardForm(seed) {
  const coefficient = digit(seed, 67, 15) / 10;
  const exponent = variant(seed, [3, -3, 4, -4, 5, -2]);
  const value = clean(coefficient * 10 ** exponent);
  const findExponent = digit(Math.floor(seed / 2), 2) === 0;
  const positivePower = exponent > 0;
  const form = `${fmt(coefficient)} × 10${superDigit(exponent)}`;
  return question(findExponent
    ? `Complete ${fmt(value)} = ${fmt(coefficient)} × 10ⁿ. What signed whole number is n?`
    : `Write ${fmt(value)} as a × 10${superDigit(exponent)}. What is a?`,
    findExponent ? exponent : coefficient,
    `In standard form the first number is at least 1 and less than 10. A ${positivePower ? 'positive' : 'negative'} exponent scales that number ${positivePower ? 'up' : 'down'}.`,
    `${form} means ${fmt(coefficient)} ${positivePower ? 'multiplied' : 'divided'} by ${10 ** Math.abs(exponent)}. This gives ${fmt(value)}.`,
    findExponent ? { [-exponent]: `An exponent with that sign produces a number ${positivePower ? 'smaller' : 'larger'} than ${fmt(coefficient)}. Reverse the sign.` } : {});
}

function factorPairs(seed) {
  const a = digit(seed, 6, 3), b = digit(Math.floor(seed / 2) + 1, 7, 4);
  return question(`Arrange ${a * b} counters in ${a} equal rows. How many counters belong in each row?`, b,
    `Look for the number that multiplies by ${a} to make ${a*b}.`,
    `${a*b} ÷ ${a} = ${b}. So ${a} and ${b} form a factor pair of ${a*b}.`,
    { [a*b*a]: 'You multiplied the total by the number of rows. Share the total equally across the rows.' });
}
function multiples(seed) {
  const a = digit(seed, 8, 3), b = digit(Math.floor(seed / 2), 6, 3);
  const threshold = a * b + digit(seed, a);
  const answer = a * (b + 1);
  return question(`What is the smallest multiple of ${a} strictly greater than ${threshold}?`, answer,
    `Count in steps of ${a} across ${threshold}. The answer must be greater than ${threshold}.`,
    `The two consecutive multiples around the boundary are ${a} × ${b} = ${a*b} and ${a} × ${b+1} = ${answer}. Choose ${answer}.`,
    { [a*b]: 'That is a multiple, but it does not pass the stated boundary.' });
}
const primeOptions = [[2, 1, 9], [11, 15, 21], [17, 25, 27], [23, 33, 35], [29, 39, 49], [31, 51, 57], [37, 1, 65], [19, 77, 81]];
function primeTest(seed) {
  const [prime, c1, c2] = variant(seed, primeOptions);
  const k = digit(Math.floor(seed/2), 3);
  const choices = [[prime,c1,c2], [c2,prime,c1], [c1,c2,prime]][k];
  const wrong = {};
  for (const c of [c1,c2]) {
    const d = [2,3,5,7].find(p => c % p === 0);
    wrong[c] = c === 1 ? '1 has only one positive factor. A prime has exactly two.' : `${c} = ${d} × ${c/d}. This number has factors other than 1 and itself.`;
  }
  return question(`Which of these numbers is prime? ${choices.join(', ')}.`, prime,
    'A prime number has exactly two positive factors. Test divisibility by small primes.',
    `Only 1 and ${prime} divide ${prime} exactly. ${c1} and ${c2} each have a different number of positive factors.`, wrong);
}
function factorTree(seed) {
  const a = digit(Math.floor(seed / 3), 3, 1), p = variant(Math.floor(seed / 5), [3,5,7]);
  const n = (2 ** a) * p * p;
  if (digit(seed, 4) === 3) {
    const primeProduct = `2${superDigit(a)} × ${p}²`;
    const compositeProduct = `2${superDigit(a)} × ${p * p}`;
    const wrongMagnitude = `2${superDigit(a + 1)} × ${p}²`;
    const k = digit(Math.floor(seed / 4), 3);
    const products = [primeProduct, compositeProduct, wrongMagnitude];
    const options = [...products.slice(k), ...products.slice(0, k)];
    const id = product => options.indexOf(product) + 1;
    return question(`Which option gives the complete prime factorisation of ${n}? ${options.map((v,i) => '('+(i+1)+') '+v).join('. ')}. Enter the option number.`, id(primeProduct),
      'Every base must be prime, and the product must equal the starting number. Check both conditions.',
      `Splitting all factors gives ${[...Array(a).fill(2), p, p].join(' × ')}. In index notation this is ${primeProduct}, option ${id(primeProduct)}.`,
      { [id(compositeProduct)]: `This product equals ${n}, but ${p*p} can still split into ${p} × ${p}.`,
        [id(wrongMagnitude)]: `All bases are prime, but this product contains one extra factor of 2 and equals ${2*n}.` });
  }
  const wantPrime = digit(seed, 2) === 0;
  return question(wantPrime
    ? `The prime factorisation of ${n} is 2${superDigit(a)} × p². Which prime number is p?`
    : `The prime factorisation of ${n} is 2ⁿ × ${p}². Which exponent is n?`,
    wantPrime ? p : a,
    `Divide ${n} by 2 repeatedly until the quotient is odd. Split that odd number into two equal primes.`,
    `${n} = ${[...Array(a).fill(2),p,p].join(' × ')} = 2${superDigit(a)} × ${p}². There are ${a} factor${a===1?'':'s'} of 2 and two factors of ${p}.`,
    wantPrime ? { [p*p]: 'That is the square p². Which prime multiplied by itself gives this square?' } : {});
}
function powersRoots(seed) {
  const base = digit(Math.floor(seed / 2), 6, 2), power = digit(seed, 2, 2);
  const raised = base ** power;
  const inverse = digit(Math.floor(seed/2), 2) === 1;
  return question(inverse
    ? `What is the positive ${power === 2 ? 'square' : 'cube'} root of ${raised}?`
    : `Calculate ${base}${superDigit(power)}.`, inverse ? base : raised,
    inverse ? `Which positive whole number appears ${power} times in a product equal to ${raised}?` : `Write ${power} factors of ${base}, joined by multiplication signs.`,
    `${Array(power).fill(base).join(' × ')} = ${raised}. So ${base}${superDigit(power)} = ${raised} and its positive ${power===2?'square':'cube'} root is ${base}.`,
    !inverse && base * power !== raised ? { [base * power]: 'The exponent counts repeated factors. The base and exponent are not the two factors to multiply.' } : {});
}
const coprime = [[2,3],[3,4],[4,5],[3,5],[5,7]];
function commonNumber(seed, highestFactor) {
  const common = digit(seed, 8, 2), [a,b] = variant(Math.floor(seed/2), coprime);
  const x = common * a, y = common * b, lowest = common * a * b;
  return question(`Find the ${highestFactor ? 'highest common factor (HCF)' : 'lowest common multiple (LCM)'} of ${x} and ${y}.`,
    highestFactor ? common : lowest,
    highestFactor ? 'Divide each number by a shared factor. If the two quotients have no shared prime factor, you have removed all common factors.' : 'List multiples of the larger number. Stop at the first one divisible by the smaller number.',
    highestFactor ? `${x} = ${common} × ${a} and ${y} = ${common} × ${b}. The remaining factors ${a} and ${b} share no prime factor, so the HCF is ${common}.`
    : `Removing the shared factor ${common} leaves ${a} and ${b}, which have no common prime factor. The LCM is ${common} × ${a} × ${b} = ${lowest}. It is ${b} × ${x} and ${a} × ${y}.`,
    { [highestFactor ? lowest : common]: highestFactor ? 'You found a common multiple. A common factor must divide both starting numbers.' : 'You found a common factor. A positive common multiple must be at least as large as either starting number.',
      ...(!highestFactor ? { [x*y]: `The product is a common multiple, but both numbers already include a factor of ${common}. Count it only once.` } : {}) });
}

function mentalSum(seed) {
  const tens = digit(seed, 7, 3)*10;
  const distance = digit(Math.floor(seed/2), 3, 1);
  const b = digit(seed*3, 35, 21);
  const a = tens - distance;
  return question(`Work out ${a} + ${b} by making a multiple of ten.`, a+b,
    `Move ${distance} from the second addend to the first. The total stays the same.`,
    `${a} + ${b} = ${tens} + ${b-distance} = ${a+b}.`,
    { [tens+b]: `You added ${distance} to reach ${tens}. Take ${distance} from the other addend to keep the same total.` });
}
function writtenDecimal(seed) {
  const a = digit(seed, 8, 4)*100 + digit(seed+1, 6, 1)*10;
  const b = digit(seed, 2, 1)*100 + digit(seed+2, 5, 3)*10 + digit(seed, 5, 4);
  const plus = digit(seed, 2)===0;
  const ans = (a + (plus ? b : -b))/100;
  return question(`Use column ${plus ? 'addition' : 'subtraction'} to calculate ${fmt(a/100)} ${plus ? '+' : '−'} ${fmt(b/100)}.`,ans,
    `Write ${(a/100).toFixed(2)} so both numbers have a hundredths column. Line up the decimal points and start with hundredths.`,
    `In hundredths the calculation is ${a} ${plus ? '+' : '−'} ${b} = ${clean(ans*100)}. Convert back by dividing by 100 to get ${fmt(ans)}.`,
    { [clean((a/10 + (plus? b : -b))/100)]: 'Line up decimal points. The final written digits may have different place values.' });
}
function signedAdd(seed) {
  const a = digit(seed, 10, 3), b = digit(Math.floor(seed/2), 6, 1);
  const change = a + b;
  const subtract = digit(seed,2)===0;
  return question(subtract ? `Calculate −${a} − (−${change}).` : `Calculate −${a} + ${change}.`, b,
    subtract ? 'Subtracting a negative gives the same change as adding its positive opposite. Move right on a number line.' : `Start at −${a}. Add ${a} to reach zero. How much of ${change} remains?`,
    `Start at −${a} and add ${change}. Moving ${a} places reaches 0. The remaining ${b} places take you to ${b}.`,
    { [-a-change]: 'That result moves left. Recheck the direction of the change.', [-b]: 'You have the distance from zero. Check which side of zero you reach.' });
}
function signedProduct(seed) {
  const a = digit(seed, 8, 2), b = digit(Math.floor(seed/2), 6, 3);
  const bothNegative = digit(seed,2)===0, dividing = digit(Math.floor(seed / 2),2)===0;
  const op = dividing ? '÷' : '×';
  const left = dividing ? -a*b : -a;
  const right = bothNegative ? -b : b;
  const result = dividing ? left/right : left*right;
  return question(`Calculate ${fmt(left)} ${op} ${right<0 ? '('+fmt(right)+')' : fmt(right)}.`,result,
    'First find the size using positive numbers. Like signs give a positive result. Different signs give a negative result.',
    `${Math.abs(left)} ${op} ${b} = ${Math.abs(result)}. The signs are ${bothNegative?'the same':'different'}, so the answer is ${fmt(result)}.`,
    { [-result]: 'The size is correct. Compare the signs of both numbers.' });
}
function writtenProduct(seed) {
  const decimal = digit(seed, 2) === 1;
  const a = digit(seed, 61, 23), tens=digit(Math.floor(seed/3), 3, 1)*10, ones=digit(seed, 7, 2);
  const b = tens + ones, number = decimal ? a/10 : a;
  const answer = clean(number*b);
  return question(`Calculate ${fmt(number)} × ${b} using two partial products.`,answer,
    `Split ${b} into ${tens} + ${ones}. Multiply ${fmt(number)} by each part, then add.`,
    `${fmt(number)} × ${tens} = ${fmt(number*tens)} and ${fmt(number)} × ${ones} = ${fmt(number*ones)}. Add the partial products to get ${fmt(answer)}.`,
    { [clean(number*(tens/10+ones))]: `The tens digit represents ${tens}, so its partial product must use ${tens}.` });
}
function writtenDivision(seed) {
  const d = digit(seed, 7, 3), ones = digit(Math.floor(seed/2), 7, 2), tenths = digit(seed+1, 8, 1);
  const quotient = ones + tenths/10;
  const dividend = clean(quotient * d);
  const remainder = clean(dividend - d*ones);
  return question(`Calculate ${fmt(dividend)} ÷ ${d}.`,quotient,
    `First find the greatest whole number of groups of ${d} that fit. Share the amount left over in tenths.`,
    `${d} × ${ones} = ${d*ones}. The remainder, ${fmt(remainder)}, is ${Math.round(remainder*10)} tenths. Dividing these by ${d} gives ${tenths} tenths. The quotient is ${fmt(quotient)}.`,
    { [ones]: 'You have the whole-number part. Share the remainder to find the tenths.' });
}
function operationOrder(seed) {
  const a=digit(seed, 6, 2), b=digit(Math.floor(seed/2), 5, 2), c=digit(seed+2, 4, 2);
  if (digit(seed,2)===0)
    return question(`Calculate ${a} + ${b} × ${c}².`,a+b*c*c,
      'Find the square first. Then multiply. Add last.',
      `${c}² = ${c*c}. Multiply ${b} × ${c*c} = ${b*c*c}. Adding ${a} gives ${a+b*c*c}.`,
      { [(a+b)*c*c]: 'There are no brackets around the sum. Multiply before adding.' });
  return question(`Calculate (${a} + ${b}) × ${c} − ${a}.`,(a+b)*c-a,
    'Work inside the brackets. Multiply the bracket result before subtracting.',
    `The bracket is ${a+b}. Multiply by ${c} to get ${(a+b)*c}. Subtract ${a} to get ${(a+b)*c-a}.`,
    { [a+b*c-a]: 'The brackets put the addition first. Multiply the entire sum by the factor outside.' });
}

function placeChallenge(seed) {
  const cm = digit(seed,31,12)*10 + digit(seed,4,6);
  const other = cm + digit(seed,4,1);
  return { title:'Mark a field transect', context:`Two soil samples lie ${cm} cm and ${other} cm from a marker. A field map records distances in metres.`, steps:[
    question(`Convert the first distance, ${cm} cm, to metres.`,cm/100,'There are 100 centimetres in one metre.',`${cm} ÷ 100 = ${fmt(cm/100)} metres.`,{},'m'),
    question(`Which sample is further from the marker? Enter its distance in metres. The distances are ${cm} cm and ${other} cm.`,other/100,'Convert both distances to the same unit and compare the hundredths.',`${fmt(other/100)} m is greater than ${fmt(cm/100)} m, so the second sample is further away.`,{},'m'),
    question(`The first sample is ${fmt(cm/100)} m away. Record its distance to the nearest tenth of a metre.`,Math.round(cm/10)/10,'First find the two neighbouring tenths and compare their distances.',`${fmt(cm/100)} m lies closer to ${fmt(Math.round(cm/10)/10)} m than to ${fmt(Math.floor(cm/10)/10)} m.`,{},'m')
  ] };
}
function factorChallenge(seed) {
  const common=digit(seed,6,3), [a,b]=variant(Math.floor(seed/2),coprime);
  const x=common*a, y=common*b;
  return {title:'Prepare sample kits',context:`A field team has ${x} sample tubes and ${y} labels. Each kit needs the same number of tubes and the same number of labels. Use every item.`,steps:[
    question('What is the greatest number of identical kits the team can make?',common,'The number of kits must divide both totals exactly. Find their HCF.',`Dividing ${x} and ${y} by ${common} leaves ${a} and ${b}. Those quotients share no prime factor, so ${common} kits is the maximum.`,{},'kits'),
    question(`The team makes ${common} kits. How many labels go in each kit?`,b,`Share all ${y} labels equally among ${common} kits.`,`${y} ÷ ${common} = ${b} labels per kit.`,{},'labels'),
    question(`A supplier sells tubes in packs of ${a} and labels in packs of ${b}. What is the smallest positive number of each item it can deliver in whole packs, with equal totals?`,a*b,'The delivery size must be a multiple of both pack sizes. Find their LCM.',`The pack sizes ${a} and ${b} share no prime factor. Their LCM is ${a} × ${b} = ${a*b}.`,{},'of each')
  ]};
}
function arithmeticChallenge(seed) {
  const bags=digit(seed,5,3), price=digit(seed,9,14)*10+5, extra=digit(seed,6,3)*10;
  const cost=bags*price, change=1000*(Math.ceil((cost+extra)/1000)+1);
  return {title:'Cost a field kit',context:`Buy ${bags} sample bags at £${(price/100).toFixed(2)} each. One marker costs £${(extra/100).toFixed(2)}. Your budget is £${(change/100).toFixed(2)}.`,steps:[
    question('How much do all the sample bags cost in pounds?',cost/100,'Multiply the price of one bag by the number of bags.',`${bags} × £${(price/100).toFixed(2)} = £${(cost/100).toFixed(2)}.`,{},'£'),
    question('How much do the bags and the marker cost altogether in pounds?',(cost+extra)/100,'Add the cost of the marker once to the total cost of the bags.',`£${(cost/100).toFixed(2)} + £${(extra/100).toFixed(2)} = £${((cost+extra)/100).toFixed(2)}.`,{},'£'),
    question('How much money remains from the budget, in pounds?',(change-cost-extra)/100,'Subtract the total spent from the budget. Line up the decimal points.',`£${(change/100).toFixed(2)} − £${((cost+extra)/100).toFixed(2)} = £${((change-cost-extra)/100).toFixed(2)}.`,{},'£')
  ]};
}

export const unitsA = [
  { id:1, title:'Place value and ordering', short:'Place value',
    description:'Locate, compare and round numbers using the structure of our base-ten system.',
    skills:[
      {name:'Read digit values',explore:'Each column is worth ten times the one to its right. A zero can hold a place open.',worked:'In 6.04, the 4 represents four hundredths. Its value is 0.04.',make:placeDigits},
      {name:'Scale by powers of ten',explore:'Moving the same digits between columns changes their value. Multiplying by 100 shifts each digit two columns left.',worked:'0.37 × 100 = 37. The 3 tenths become 3 tens.',make:scaleTen},
      {name:'Compare signed decimals',explore:'Numbers increase from left to right on a number line. Zeros at the end of a decimal do not change its value.',worked:'−2.50 lies left of −2.45. So −2.45 is greater.',make:compareDecimals},
      {name:'Read equal intervals',explore:'The distance between neighbouring marks is one interval. Count spaces to measure a change.',worked:'A line from −2 to 0 split into four equal intervals increases by 0.5 each time. The first mark after −2 is −1.5.',make:readIntervals},
      {name:'Round measurements',explore:'Choose a degree of accuracy, then find the two neighbouring values at that accuracy. Compare their distances.',worked:'3.67 lies between 3.6 and 3.7. It is 0.03 from 3.7, so rounds to 3.7 to the nearest tenth.',make:roundValue},
      {name:'Use standard form',explore:'This extension uses a number from 1 up to, but excluding, 10 multiplied by a power of ten. A negative exponent scales down.',worked:'7200 = 7.2 × 10³. Dividing 7.2 by 1000 gives 0.0072 = 7.2 × 10⁻³.',make:standardForm}
    ], challenge:placeChallenge },
  { id:2, title:'Properties of number', short:'Number properties',
    description:'Build numbers from factors and use their structure to solve grouping and scheduling problems.',
    skills:[
      {name:'Find factor pairs',explore:'An array with no gaps shows a factor pair. The row count multiplied by the number in each row gives the total.',worked:'42 counters can make 6 rows of 7. Both 6 and 7 divide 42 exactly.',make:factorPairs},
      {name:'Find multiples',explore:'Multiples of a positive integer are equally spaced on a number line. Each new multiple is one full step further.',worked:'The multiples of 8 around 43 are 40 and 48. The first one above 43 is 48.',make:multiples},
      {name:'Recognise primes',explore:'A prime has exactly two positive factors. A composite number can make an array with more than one row and more than one column.',worked:'13 has only 1 and 13 as factors. 15 has additional factors 3 and 5. The number 1 has just one positive factor.',make:primeTest},
      {name:'Construct prime factorisations',explore:'Split a composite number into two factors. Keep splitting each composite factor until every end of the tree is prime.',worked:'72 splits into 8 × 9. Splitting again gives 2 × 2 × 2 × 3 × 3, or 2³ × 3².',make:factorTree},
      {name:'Use squares, cubes and roots',explore:'A square uses two equal factors. A cube uses three. A root reverses the corresponding power.',worked:'4³ = 4 × 4 × 4 = 64. The cube root of 64 is 4.',make:powersRoots},
      {name:'Find the highest common factor',explore:'A common factor divides both numbers exactly. The highest common factor uses all prime factors the two numbers share, including repeats.',worked:'24 = 2³ × 3 and 36 = 2² × 3². Both contain 2² × 3, so their HCF is 12.',make:seed=>commonNumber(seed,true)},
      {name:'Find the lowest common multiple',explore:'A positive common multiple is divisible by both numbers. To build the least one, use enough copies of each prime for either number.',worked:'12 = 2² × 3 and 18 = 2 × 3². Their LCM uses 2² × 3² = 36.',make:seed=>commonNumber(seed,false)}
    ],challenge:factorChallenge },
  { id:3, title:'Arithmetic with integers and decimals', short:'Arithmetic',
    description:'Choose efficient mental and written methods and keep track of signs, place value and operation order.',
    skills:[
      {name:'Compensate mentally',explore:'An addition keeps the same total when an amount moves from one addend to the other. Aim for a convenient multiple of ten.',worked:'58 + 27 = 60 + 25 = 85. Move 2 from 27 to 58.',make:mentalSum},
      {name:'Align decimal columns',explore:'Line up ones with ones, tenths with tenths and hundredths with hundredths. Regroup ten units in one column as one in the column to its left.',worked:'5.1 − 2.36 = 5.10 − 2.36. Exchange one tenth for ten hundredths and one unit for ten tenths. The result is 2.74.',make:writtenDecimal},
      {name:'Add and subtract signed numbers',explore:'Adding a positive number moves right. Subtracting a number reverses the movement that adding it would make.',worked:'−4 − (−7) = −4 + 7 = 3. From −4, move 4 steps right to zero, then 3 more.',make:signedAdd},
      {name:'Multiply and divide signed numbers',explore:'First work out the magnitude. A product or quotient of two numbers with the same sign is positive. Different signs give a negative result.',worked:'−24 ÷ (−6) = 4 because 4 × (−6) = −24.',make:signedProduct},
      {name:'Use written multiplication',explore:'Split a two-digit multiplier into tens and ones. Each partial product keeps its own place value. Add the partial products.',worked:'3.4 × 26 = (3.4 × 20) + (3.4 × 6) = 68 + 20.4 = 88.4.',make:writtenProduct},
      {name:'Divide into tenths',explore:'In written division, any whole units left over can be exchanged for tenths. Continue sharing those tenths equally.',worked:'17 ÷ 4 gives 4 whole groups, with 1 unit left. Exchange it for 10 tenths, share 8 of those, then exchange 2 tenths for 20 hundredths. The quotient is 4.25.',make:writtenDivision},
      {name:'Apply the order of operations',explore:'Evaluate brackets first, then powers, then multiplication and division, then addition and subtraction. Within each pair of operations, work left to right.',worked:'6 + 2 × 3² = 6 + 2 × 9 = 24. Adding brackets changes the result: (6 + 2) × 3² = 72.',make:operationOrder}
    ],challenge:arithmeticChallenge }
];
