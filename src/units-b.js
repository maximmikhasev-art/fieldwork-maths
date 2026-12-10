// Each seed selects repeatable values. Context, hints and worked examples are original.
function pick(seed, choices) {
  return choices[Math.abs(Math.trunc(Number(seed) || 0)) % choices.length];
}

function show(n) {
  return String(n).replace('-', '−');
}

function pair(x, y) {
  return '(' + x + ', ' + y + ')';
}

function term(coefficient) {
  return coefficient === 1 ? 'x' : coefficient + 'x';
}

function question(prompt, answer, hint, solution, options = {}) {
  return { kind: 'number', prompt, answer, hint, solution, ...options };
}

const algebra = {
  id: 4,
  title: 'Expressions and Equations',
  short: 'Algebra',
  description: 'Use a letter for an unknown, build expressions and keep equations balanced.',
  skills: [
    {
      name: 'Read algebraic notation',
      explore: 'A number beside a letter multiplies it. A small raised 2 squares it. Test both rules with the same value of x.',
      worked: 'If x = 5, then 2x = 2 × 5 = 10, while x² = 5 × 5 = 25.',
      make(seed) {
        const [x, square] = pick(seed, [[3, false], [4, true], [7, false], [6, true], [8, false], [9, true]]);
        const target = square ? 'x²' : '2x';
        const answer = square ? x * x : 2 * x;
        const other = square ? 2 * x : x * x;
        return question(
          'When x = ' + x + ', what is ' + target + '?',
          answer,
          square ? 'The raised 2 means multiply x by itself.' : 'The 2 next to x is a factor. Multiply 2 by x.',
          target + ' = ' + (square ? x + ' × ' + x : '2 × ' + x) + ' = ' + answer + '.',
          {wrong: {[other]: square ? 'That value is 2x. For x², use x as both factors.' : 'That value is x². Here the multiplication is 2 × x.'}}
        );
      },
    },
    {
      name: 'Form an expression',
      explore: 'Describe equal groups with multiplication. Add a separate amount after counting all the groups.',
      worked: 'Four trays hold x counters each. With two loose counters, the total is 4x + 2.',
      make(seed) {
        const [a, b] = pick(seed, [[3, 5], [4, 2], [6, 3], [5, 7], [2, 6], [7, 4]]);
        return question(
          a + ' envelopes each hold x cards. Another ' + b + ' cards are loose. Write an expression for the total number of cards.',
          a + 'x+' + b,
          'Use x once for each envelope, then add the loose cards once.',
          'The envelopes hold ' + a + ' × x cards. Adding the loose cards gives ' + a + 'x + ' + b + '.',
          {kind: 'expression', wrong: {[a + '(x+' + b + ')']: 'That counts the loose cards in every envelope. Add them only once.'}}
        );
      },
    },
    {
      name: 'Collect like terms',
      explore: 'Combine the terms containing x. Then combine the numbers with no x. Keep each sign attached to its term.',
      worked: '5x + 3 − 2x + 4 = (5 − 2)x + (3 + 4) = 3x + 7.',
      make(seed) {
        const [a, b, c, d] = pick(seed, [[7, 3, 2, 5], [5, 8, 4, 3], [9, 1, 5, 6], [6, 7, 3, 2], [8, 4, 2, 4], [4, 6, 3, 5]]);
        const coeff = a - c;
        return question(
          'Collect like terms. Simplify ' + a + 'x + ' + b + ' − ' + c + 'x + ' + d + '.',
          term(coeff) + '+' + (b + d),
          'Subtract the x coefficients. Add the two constants.',
          '(' + a + ' − ' + c + ')x + (' + b + ' + ' + d + ') = ' + term(coeff) + ' + ' + (b + d) + '.',
          {kind: 'expression', simplified: true, wrong: {[(a + c) + 'x+' + (b + d)]: 'The second x term is being subtracted. Keep its minus sign when collecting.'}}
        );
      },
    },
    {
      name: 'Expand one bracket',
      explore: 'A multiplier outside a bracket applies to every term inside. Think of making that many copies of the whole bracket.',
      worked: '3(x + 2) = (x + 2) + (x + 2) + (x + 2) = 3x + 6.',
      make(seed) {
        const [a, b, subtract] = pick(seed, [[2, 5, false], [4, 3, true], [5, 2, true], [3, 7, false], [6, 4, true], [3, 5, true]]);
        const op = subtract ? ' − ' : ' + ';
        const sign = subtract ? '-' : '+';
        return question(
          'Expand and simplify ' + a + '(x' + op + b + ').',
          a + 'x' + sign + a * b,
          'Multiply both x and ' + b + ' by ' + a + '. Keep the sign between them.',
          a + ' × x' + op + a + ' × ' + b + ' = ' + a + 'x' + op + a * b + '.',
          {kind: 'expression', simplified: true, wrong: {[a + 'x' + sign + b]: 'You multiplied the x term. The number in the bracket needs the same multiplier.'}}
        );
      },
    },
    {
      name: 'Substitute a value',
      explore: 'Replace every x with the stated number. Put negative values in brackets before squaring or multiplying.',
      worked: 'At x = −3, x² + 2x = (−3) × (−3) + 2 × (−3) = 9 − 6 = 3.',
      make(seed) {
        const [x, a] = pick(seed, [[-3, 4], [-4, 2], [5, 3], [-2, 5], [4, 6], [-5, 3]]);
        const ans = x * x + a * x;
        return question(
          'Find x² + ' + a + 'x when x = ' + show(x) + '.',
          ans,
          'Work out x × x and ' + a + ' × x separately, then add the results.',
          'x² = ' + x * x + ' and ' + a + 'x = ' + show(a * x) + '. Their sum is ' + show(ans) + '.',
          {wrong: {[2 * x + a * x]: 'The first term squares x. Multiply x by itself before adding the second term.'}}
        );
      },
    },
    {
      name: 'Solve a linear equation',
      explore: 'Both sides have the same value. Apply the same inverse operation to both sides until x is on its own.',
      worked: 'For 3x + 5 = 20, subtract 5 from each side to get 3x = 15. Divide each side by 3. Check 3 × 5 + 5 = 20.',
      make(seed) {
        const [a, x, b] = pick(seed, [[3, 4, 5], [2, -3, 11], [5, 2, 4], [4, -2, 3], [6, 3, 2], [3, -4, 8]]);
        const rhs = a * x + b;
        return question(
          'What value of x makes ' + a + 'x + ' + b + ' = ' + show(rhs) + ' true?',
          x,
          'Subtract ' + b + ' from both sides. Then divide both sides by ' + a + '.',
          'Subtracting ' + b + ' gives ' + a + 'x = ' + show(a * x) + '. Dividing by ' + a + ' gives x = ' + show(x) + '.',
          {wrong: {[a * x]: 'You have isolated ' + a + 'x. Divide this value by ' + a + ' to find one x.'}}
        );
      },
    },
  ],
  challenge(seed) {
    const [groups, loose, each] = pick(seed, [[3, 4, 8], [4, 3, 6], [5, 2, 7], [2, 5, 9], [6, 4, 5]]);
    const total = groups * each + loose;
    return {
      title: 'Pack the field kits',
      context: 'There are ' + groups + ' identical kits with x pencils in each kit, plus ' + loose + ' spare pencils. A count finds ' + total + ' pencils altogether.',
      steps: [
        question('Write the total number of pencils as an expression in x.', groups + 'x+' + loose,
          'Multiply the number in one kit by the number of kits. Add the spares.',
          groups + ' kits give ' + groups + 'x. Including the spares gives ' + groups + 'x + ' + loose + '.', {kind: 'expression'}),
        question('How many pencils are in each kit?', each,
          'Subtract the spare pencils from ' + total + ', then share the rest equally between ' + groups + ' kits.',
          '(' + total + ' − ' + loose + ') ÷ ' + groups + ' = ' + each + ' pencils per kit.'),
        question('Two pencils are added to every kit. The spares stay the same. How many pencils are there altogether now?', total + 2 * groups,
          'There are two extra pencils for each of the ' + groups + ' kits.',
          'The increase is 2 × ' + groups + ' = ' + 2 * groups + '. The new total is ' + (total + 2 * groups) + '.',
          {wrong: {[total+2]: 'Two pencils go into each kit, so the total increase is larger than two.'}}),
      ],
    };
  },
};

const coordinates = {
  id: 5,
  title: 'Plotting Coordinates',
  short: 'Coordinates',
  description: 'Locate points on a grid and use their coordinates to describe lines, shapes and midpoints.',
  skills: [
    {
      name: 'Locate a point',
      explore: 'Start at the origin (0, 0). Read horizontal position x first, then vertical position y. Left and down have negative coordinates.',
      worked: 'Three units left and two units up from the origin gives (−3, 2).',
      make(seed) {
        const [x, y] = pick(seed, [[3, 2], [-2, 5], [-4, -3], [5, -2], [-3.5, 2], [1.5, -4]]);
        return question(
          'From the origin move ' + Math.abs(x) + ' units ' + (x < 0 ? 'left' : 'right') + ', then ' + Math.abs(y) + ' units ' + (y < 0 ? 'down' : 'up') + '. What are the final coordinates? Enter (x, y).',
          pair(x, y),
          'The first coordinate describes the horizontal move. The second describes the vertical move.',
          'The horizontal position is ' + show(x) + ' and the vertical position is ' + show(y) + ', giving ' + pair(x, y) + '.',
          {kind:'pair', wrong: {[pair(y,x)]: 'Those values are in reverse order. Enter horizontal position first.'}}
        );
      },
    },
    {
      name: 'Identify a quadrant',
      explore: 'Start at the top right of the grid with quadrant 1. Moving anticlockwise gives 2 at top left, 3 at bottom left and 4 at bottom right.',
      worked: 'At (−2, −5), both coordinates are negative. The point is below and to the left of the origin, in quadrant 3.',
      make(seed) {
        const [x, y] = pick(seed, [[2,4],[-3,5],[-4,-2],[1,-5],[3.5,-2],[-1.5,3]]);
        const quadrant = x > 0 ? (y > 0 ? 1 : 4) : (y > 0 ? 2 : 3);
        return question('Which quadrant contains ' + pair(x,y) + '? Enter 1, 2, 3 or 4.', quadrant,
          'Use the sign of x to choose left or right. Use the sign of y to choose above or below.',
          'The point lies ' + (x < 0 ? 'left' : 'right') + ' of the vertical axis and ' + (y < 0 ? 'below' : 'above') + ' the horizontal axis. This is quadrant ' + quadrant + '.');
      },
    },
    {
      name: 'Horizontal and vertical lines',
      explore: 'On a horizontal line the height y stays fixed. On a vertical line the horizontal position x stays fixed. The axes follow the same rule.',
      worked: 'Both (−4, 2) and (3, 2) lie on the horizontal line y = 2. The vertical axis has equation x = 0.',
      make(seed) {
        const [vertical, value, other] = pick(seed, [[true, -3, 4], [false, 2, -4], [true, 0, -3], [false, 0, 4], [true, 4, -1.5], [false, -3, 1.5]]);
        const given = vertical ? 'x' : 'y';
        const varying = vertical ? 'y' : 'x';
        const answer = vertical ? pair(value,other) : pair(other,value);
        return question(
          'A point lies on the ' + (vertical ? 'vertical' : 'horizontal') + ' line ' + given + ' = ' + show(value) + '. Its ' + varying + '-coordinate is ' + show(other) + '. Enter the point (x, y).',
          answer,
          'Every point on this line has ' + given + ' = ' + show(value) + '. Put the x-coordinate first.',
          'Using the fixed ' + given + '-coordinate and the given ' + varying + '-coordinate gives ' + answer + '.',
          {kind:'pair', wrong: {[vertical ? pair(other,value) : pair(value,other)]: 'Check which coordinate is fixed. The x-coordinate belongs in the first position.'}}
        );
      },
    },
    {
      name: 'Find a midpoint',
      explore: 'Halfway between two points means halfway horizontally and halfway vertically. Find the mean of each pair of matching coordinates.',
      worked: 'Between (−3, 4) and (5, −2), the mean x is (−3 + 5) ÷ 2 = 1. The mean y is (4 − 2) ÷ 2 = 1. The midpoint is (1, 1).',
      make(seed) {
        const [x1,y1,x2,y2] = pick(seed, [[-4,1,2,5], [-5,-2,2,4], [4,-3,0,2], [-1,4,5,0], [-3,-5,2,-1], [0,1,-3,4]]);
        const mx = (x1+x2)/2, my = (y1+y2)/2;
        return question('Find the midpoint of ' + pair(x1,y1) + ' and ' + pair(x2,y2) + '. Enter (x, y).', pair(mx,my),
          'Add the two x-coordinates and halve the sum. Repeat for the y-coordinates.',
          'Mean x = (' + show(x1) + ' + ' + show(x2) + ') ÷ 2 = ' + show(mx) + '. Mean y = (' + show(y1) + ' + ' + show(y2) + ') ÷ 2 = ' + show(my) + '. The midpoint is ' + pair(mx,my) + '.',
          {kind:'pair', wrong: {[pair(x1+x2,y1+y2)]: 'You have summed matching coordinates. Halve each sum to reach the midpoint.'}}
        );
      },
    },
    {
      name: 'Complete a rectangle',
      explore: 'In a rectangle with sides parallel to the axes, each corner shares an x-coordinate with one neighbour and a y-coordinate with another.',
      worked: 'Three corners in order are (−3, 1), (2, 1), (2, 4). The fourth corner is (−3, 4), above the first and level with the third.',
      make(seed) {
        const [x1,y1,x2,y2] = pick(seed, [[-4,-2,3,1], [1,4,5,-2], [3,-5,-2,-1], [-3,3,2,-4], [-2,-1,4,3]]);
        return question('Three rectangle corners in order are ' + pair(x1,y1) + ', ' + pair(x2,y1) + ' and ' + pair(x2,y2) + '. Its sides follow the grid lines. Enter the fourth corner (x, y).', pair(x1,y2),
          'The missing corner is vertically aligned with the first corner and horizontally aligned with the third.',
          'Use x = ' + show(x1) + ' from the first corner and y = ' + show(y2) + ' from the third. The fourth corner is ' + pair(x1,y2) + '.', {kind:'pair'});
      },
    },
    {
      name: 'Plot a coordinate rule',
      explore: 'An equation can describe a set of points. Choose an x-value, apply the rule for y, and plot the pair (x, y).',
      worked: 'On y = x + 3, choosing x = −2 gives y = 1. The point (−2, 1) belongs to the line.',
      make(seed) {
        const [x, a, b] = pick(seed, [[-2,2,3], [3,1,2], [1,3,-2], [-3,1,-1], [0,2,-4], [-1,3,4]]);
        const rule = term(a) + (b < 0 ? ' − ' : ' + ') + Math.abs(b);
        const y = a*x+b;
        return question('A line follows y = ' + rule + '. When x = ' + show(x) + ', which point is on the line? Enter (x, y).',
          pair(x,y), 'Use the given x-coordinate in the expression for y.',
          'At x = ' + show(x) + ', y = ' + a + ' × (' + show(x) + ')' + (b < 0 ? ' − ' : ' + ') + Math.abs(b) + ' = ' + show(y) + '. Plot ' + pair(x,y) + '.', {kind:'pair'});
      },
    },
  ],
  challenge(seed) {
    const [x1,y1,x2,y2] = pick(seed, [[-4,-2,2,4], [-5,1,3,5], [1,-5,5,1], [-4,-3,4,2], [-3,-4,2,4]]);
    return {
      title: 'Map a survey plot',
      context: 'A rectangular survey plot has sides parallel to the grid axes. Three posts in order are A ' + pair(x1,y1) + ', B ' + pair(x2,y1) + ' and C ' + pair(x2,y2) + '. Grid units represent metres.',
      steps: [
        question('Find the fourth post D. Enter (x, y).', pair(x1,y2), 'D is vertically aligned with A and level with C.', 'D shares x with A and y with C. Its coordinates are ' + pair(x1,y2) + '.', {kind:'pair'}),
        question('A sensor stands at the midpoint of diagonal AC. Enter its coordinates (x, y).', pair((x1+x2)/2,(y1+y2)/2),
          'Find the mean of the x-coordinates of A and C. Then find the mean of their y-coordinates.',
          'Mean x = ' + show((x1+x2)/2) + ' and mean y = ' + show((y1+y2)/2) + '. The sensor is at ' + pair((x1+x2)/2,(y1+y2)/2) + '.', {kind:'pair'}),
        question('How far is the walk from post A to B and then from B to C? Give the distance in metres.', x2-x1+y2-y1,
          'For AB, subtract the end x-coordinates. For BC, subtract the end y-coordinates. Add the distances.',
          'AB is ' + (x2-x1) + ' m and BC is ' + (y2-y1) + ' m. The total is ' + (x2-x1+y2-y1) + ' m.', {unitLabel:'m'}),
      ],
    };
  },
};

const geometry = {
  id: 6,
  title: 'Perimeter and Area',
  short: 'Geometry',
  description: 'Measure boundaries and surfaces, then split and recombine shapes to find missing measures.',
  skills: [
    {
      name: 'Boundary or surface?',
      explore: 'Perimeter measures distance around an edge. Area counts the unit squares covering a surface. The same rectangle has both measurements.',
      worked: 'A 7 cm by 4 cm rectangle has perimeter 7 + 4 + 7 + 4 = 22 cm. Its area is 7 × 4 = 28 cm².',
      make(seed) {
        const [w,h,area] = pick(seed, [[8,3,false], [9,5,true], [6,4,false], [7,3,true], [10,4,true], [5,2,false]]);
        const p=2*(w+h), a=w*h;
        return question('A rectangular noticeboard is ' + w + ' cm wide and ' + h + ' cm high. ' + (area ? 'How much surface does it cover, in cm²?' : 'What is the length of its outer edge, in cm?'), area ? a : p,
          area ? 'Picture rows of unit squares. Multiply the number in one row by the number of rows.' : 'There are two sides of each length. Add all four.',
          area ? w + ' × ' + h + ' = ' + a + ' cm².' : '2 × (' + w + ' + ' + h + ') = ' + p + ' cm.',
          {unitLabel:area?'cm²':'cm',wrong:{[area?p:a]:area?'That gives the perimeter. To cover the board, count rows of square centimetres.':'That gives the area. Follow the four edges to measure the perimeter.'}});
      },
    },
    {
      name: 'Find a missing side',
      explore: 'Use equal sides and the whole perimeter to recover a missing length. For an isosceles triangle, the two equal sides use equal shares of what is left after the base.',
      worked: 'An isosceles triangle has perimeter 26 cm and base 8 cm. Its two equal sides total 18 cm, so each is 9 cm.',
      make(seed) {
        const [base,side] = pick(seed, [[7,8], [5,6], [9,7], [8,5], [6,4], [11,8]]);
        const p=2*side+base;
        return question('An isosceles triangle has perimeter ' + p + ' cm. The base is ' + base + ' cm. How long is one of its two equal sides, in cm?', side,
          'Subtract the base from the perimeter. Share what remains equally between the other two sides.',
          '(' + p + ' − ' + base + ') ÷ 2 = ' + side + ' cm.',
          {unitLabel:'cm',wrong:{[2*side]:'This is the combined length of the two equal sides. Halve it to find one side.'}});
      },
    },
    {
      name: 'Area of a triangle',
      explore: 'Two matching triangles make a parallelogram. One triangle covers half of base × perpendicular height. The height meets the base at a right angle.',
      worked: 'With a base of 9 cm and a perpendicular height of 4 cm, a triangle covers (9 × 4) ÷ 2 = 18 cm².',
      make(seed) {
        const [base,h] = pick(seed, [[8,5], [7,3], [9,4], [5,6], [6,7], [9,5]]);
        return question('A triangle has a base of ' + base + ' cm and a perpendicular height of ' + h + ' cm. Find its area in cm².', base*h/2,
          'Multiply the base by the perpendicular height, then halve the product.',
          '(' + base + ' × ' + h + ') ÷ 2 = ' + base*h/2 + ' cm².',
          {unitLabel:'cm²',wrong:{[base*h]:'That product is the area of two matching triangles. Take half for one triangle.'}});
      },
    },
    {
      name: 'Area of a parallelogram',
      explore: 'Move a triangular piece from one end of a parallelogram to the other. This gives a rectangle with the same base, perpendicular height and area.',
      worked: 'For base 8 cm, perpendicular height 3 cm and sloping side 5 cm, the area is 8 × 3 = 24 cm².',
      make(seed) {
        const [base,h,slope] = pick(seed, [[7,4,5], [9,3,5], [6,5,7], [8,4,6], [11,6,8], [5,3,4]]);
        return question('A parallelogram has base ' + base + ' cm, perpendicular height ' + h + ' cm and sloping side ' + slope + ' cm. Find its area in cm².', base*h,
          'The perpendicular height measures the distance between the parallel sides at a right angle.',
          'Base × perpendicular height = ' + base + ' × ' + h + ' = ' + (base*h) + ' cm².',
          {unitLabel:'cm²',wrong:{[base*slope]:'That uses the sloping side. Find the distance perpendicular to the base.',[base*h/2]:'Halving gives a triangle. The parallelogram fills the full base times height.'}});
      },
    },
    {
      name: 'Area of a trapezium',
      explore: 'Two identical trapezia can be fitted together to make a parallelogram. Its base is the sum of the two parallel sides and its height stays the same.',
      worked: 'A trapezium with parallel sides 4 cm and 10 cm and height 3 cm has area (4 + 10) × 3 ÷ 2 = 21 cm².',
      make(seed) {
        const [a,b,h] = pick(seed, [[4,8,5], [3,7,4], [5,10,3], [5,9,6], [2,7,3], [7,11,4]]);
        return question('The parallel sides of a trapezium are ' + a + ' cm and ' + b + ' cm. Their perpendicular separation is ' + h + ' cm. Find the area in cm².', (a+b)*h/2,
          'Find the mean length of the parallel sides. Multiply the mean by the perpendicular height.',
          '(' + a + ' + ' + b + ') ÷ 2 × ' + h + ' = ' + ((a+b)*h/2) + ' cm².',
          {unitLabel:'cm²',wrong:{[(a+b)*h]:'This covers two identical trapezia. Halve it to find one area.'}});
      },
    },
    {
      name: 'Area of a compound shape',
      explore: 'Imagine the full outer rectangle. A rectangular piece cut from one corner leaves an L-shape. Subtract the missing area from the outer area.',
      worked: 'Cut a 3 cm by 2 cm rectangle from a 9 cm by 6 cm rectangle. The area left is 54 − 6 = 48 cm².',
      make(seed) {
        const [w,h,cw,ch]=pick(seed,[[10,7,3,4],[9,6,2,4],[12,8,4,3],[7,5,2,2],[8,6,3,2],[11,7,2,5]]);
        return question('A ' + w + ' cm by ' + h + ' cm rectangle has a ' + cw + ' cm by ' + ch + ' cm rectangle cut from one corner. What area remains in cm²?',w*h-cw*ch,
          'Find both rectangular areas separately, then subtract the piece that was removed.',
          w + ' × ' + h + ' − ' + cw + ' × ' + ch + ' = ' + (w*h) + ' − ' + (cw*ch) + ' = ' + (w*h-cw*ch) + ' cm².',
          {unitLabel:'cm²',wrong:{[w*h]:'That is the area before the cut. Subtract the corner area.'}});
      },
    },
    {
      name: 'Perimeter around a recess',
      explore: 'Trace the entire boundary, including any inward turn. A rectangular notch cut into the middle of an edge replaces a straight section with three edges.',
      worked: 'A 10 cm by 6 cm rectangle has a notch 3 cm wide and 2 cm deep in its top edge. The width is replaced by an equal width. The two new depths add 4 cm, so the perimeter is 36 cm.',
      make(seed) {
        const [w,h,width,depth] = pick(seed, [[10,6,4,2], [12,7,3,4], [9,5,2,3], [11,8,5,3], [8,7,2,4], [13,6,4,3]]);
        const p=2*(w+h);
        return question('A ' + w + ' cm by ' + h + ' cm rectangle has a rectangular notch cut into the middle of its top edge. The notch is ' + width + ' cm wide and ' + depth + ' cm deep. Find the new perimeter in cm.',p+2*depth,
          'The notch has an inner horizontal edge equal to the removed width. Add the two new vertical edges to the original perimeter.',
          'Original perimeter = ' + p + ' cm. The indentation adds 2 × ' + depth + ' cm. New perimeter = ' + (p+2*depth) + ' cm.',
          {unitLabel:'cm',wrong:{[p]:'Go down into the notch and back up again. Include both new vertical edges.'}});
      },
    },
  ],
  challenge(seed) {
    const [w,h,cw,ch] = pick(seed, [[12,8,4,3],[10,7,3,2],[14,9,5,4],[11,8,4,3],[12,7,3,5]]);
    const outer=w*h, rem=outer-cw*ch;
    return {
      title: 'Plan a planting bed',
      context: 'A garden plan starts with a ' + w + ' m by ' + h + ' m rectangle. A ' + cw + ' m by ' + ch + ' m rectangle is removed from the top-right corner, leaving an L-shaped planting bed.',
      steps:[
        question('What is the area of the whole rectangle before the corner is removed, in m²?',outer,'Multiply the outside width by the outside height.',w + ' × ' + h + ' = ' + outer + ' m².',{unitLabel:'m²'}),
        question('How much area will be planted, in m²?',rem,'Subtract the cut-out area from the area of the whole rectangle.',outer + ' − (' + cw + ' × ' + ch + ') = ' + rem + ' m².',{unitLabel:'m²'}),
        question('A border runs around every outside edge of the L-shaped bed. How long is the border in metres?',2*(w+h),
          'At the corner, each removed edge is replaced by an inner edge of the same length. Trace all six sides to check.',
          'The six sides total ' + w + ' + ' + (h-ch) + ' + ' + cw + ' + ' + ch + ' + ' + (w-cw) + ' + ' + h + ' = ' + 2*(w+h) + ' m.',{unitLabel:'m'}),
      ],
    };
  },
};

export const unitsB = [algebra, coordinates, geometry];
