import { unitsA } from './units-a.js';

// Milestones describe events in a model engineering project. The figures in
// each task are supplied measurements for that problem, never real test data.
const stage = (name, brief, result) => ({name, brief, result});

export const projects = [
  {
    id:'car', unitId:1, name:'Supercar engineering', team:'Vehicle design team',
    description:'Take a supercar from a dimensioned drawing to a test track.',
    stages:[
      stage('Supercar blueprint','Measure the body and mark the wheel positions.','Compare the finished body with the cutaway to locate the rear-mounted engine. The wheelbase is the distance between the front and rear wheel centres.'),
      stage('Wind-tunnel test','Check the readings from a scale model in moving air.','Flow lines show the simulated air moving over the roof and past the tail.'),
      stage('Rolling prototype','Fit the wheels and test the assembled car on rollers.','The prototype runs on the rollers with its body and wheels fitted.'),
      stage('Track trial','Record the prototype’s run through a marked test section.','The car completes the test section. Its final track trial is recorded.')
    ]
  },
  {
    id:'space', unitId:2, name:'Space technology', team:'Satellite engineering team',
    description:'Build an Earth-observation satellite and commission its camera.',
    stages:[
      stage('Satellite layout','Place the camera, radio and panel mounts on a plan.','The satellite layout records where each instrument will fit.'),
      stage('Solar-array test','Check that the folded solar panels can open fully.','The model array unfolds into its working position.'),
      stage('Orbit simulation','Check the spacecraft’s route around the model Earth.','The simulated satellite follows its orbit with the camera facing Earth.'),
      stage('First Earth image','Set up an imaging pass and check the camera coverage.','The satellite completes its imaging pass and the first image is recorded.')
    ]
  },
  {
    id:'drill', unitId:3, name:'Deep-Earth drilling', team:'Scientific drilling team',
    description:'Plan a research borehole and bring a rock core back to the surface.',
    stages:[
      stage('Borehole plan','Map the rock layers and plan where to collect a core.','The section drawing shows the planned borehole through the rock layers.'),
      stage('Core-barrel test','Check the barrel that holds the cylindrical rock sample.','The cutaway shows how the core fits inside the barrel.'),
      stage('Pilot borehole','Follow a short test hole towards the target layer.','The pilot borehole reaches its planned test interval.'),
      stage('Rock core recovery','Record the sample depth and bring the core to the surface.','The sample is recovered and its position in the rock layers is recorded.')
    ]
  },
  {
    id:'plane', unitId:4, name:'Aircraft design', team:'Flight engineering team',
    description:'Design a research aircraft, load-test its wing and fly a prototype.',
    stages:[
      stage('Aircraft blueprint','Lay out the wings, tail and fuselage on a scale drawing.','The blueprint fixes the wingspan and the position of the tail.'),
      stage('Wing-load test','Measure how far the model wing bends under test loads.','The test view shows the wing’s deflection under load.'),
      stage('Glider prototype','Fit the wing and tail to a flight-test model.','The prototype is assembled for its first glide.'),
      stage('Flight trial','Plot a test route and compare the planned and recorded positions.','The model aircraft completes its flight trial.')
    ]
  },
  {
    id:'undersea', unitId:5, name:'Ocean exploration', team:'Submersible engineering team',
    description:'Build a research submersible to map a patch of seabed.',
    stages:[
      stage('Submersible layout','Locate the cameras, lights and thrusters on the hull.','The drawing locates the equipment along the hull.'),
      stage('Pressure test','Read the instruments during a simulated pressure-chamber test.','The hull completes the simulated pressure test.'),
      stage('Pool trial','Guide the prototype between test points in a pool.','The prototype follows the test path under its own thrusters.'),
      stage('Seabed survey','Position the vehicle to scan adjacent strips of seabed.','The survey pass adds the final strip to the seabed map.')
    ]
  },
  {
    id:'rail', unitId:6, name:'High-speed rail', team:'Rail engineering team',
    description:'Design a train, test its braking and run it on a trial route.',
    stages:[
      stage('Train blueprint','Draw the carriage outlines and mark the wheel assemblies.','The blueprint sets out the carriage body and wheel positions.'),
      stage('Braking test','Use a test stand to record how the wheels slow down.','The stand records the end of a simulated braking run.'),
      stage('Rolling prototype','Fit the wheel assemblies and send the train along a test line.','The assembled prototype runs along the test line.'),
      stage('Route trial','Track the prototype between marked points along the route.','The train reaches the last marker on the trial route.')
    ]
  }
];

// Each phase has a component, a drawing and a map used by the maths tasks.
// Moving to a later stage changes the work being discussed. Keeping that stage
// on the session item lets an open question survive a milestone or reload.
const projectKits = {
  car:{label:'the supercar',connector:'wheel sensor',phases:[
    ['body panel','chassis drawing','workshop plan'],['scale-model panel','wind-tunnel drawing','wind-tunnel plan'],
    ['prototype panel','roller-test drawing','test-stand plan'],['inspection panel','track-test drawing','test-track map']
  ]},
  space:{label:'the satellite',connector:'camera sensor',phases:[
    ['camera panel','satellite drawing','assembly-bay plan'],['solar panel','solar-array drawing','test-bench plan'],
    ['instrument panel','orbit diagram','orbit simulation grid'],['camera panel','imaging diagram','image grid']
  ]},
  drill:{label:'the drilling rig',connector:'depth sensor',phases:[
    ['support plate','borehole drawing','borehole map'],['barrel cover','core-barrel drawing','bench-test plan'],
    ['rig floor panel','pilot-hole drawing','drill-site map'],['sample-tray panel','core-tray drawing','sample-store plan']
  ]},
  plane:{label:'the aircraft',connector:'wing sensor',phases:[
    ['wing panel','aircraft drawing','hangar plan'],['test panel','wing-load drawing','test-stand plan'],
    ['tail panel','glider drawing','assembly-bay plan'],['wing panel','flight-test drawing','flight-test map']
  ]},
  undersea:{label:'the submersible',connector:'pressure sensor',phases:[
    ['hull panel','submersible drawing','workshop plan'],['hull panel','pressure-chamber drawing','test-chamber plan'],
    ['inspection panel','pool-trial drawing','test-pool map'],['camera panel','survey drawing','seabed survey grid']
  ]},
  rail:{label:'the train',connector:'wheel sensor',phases:[
    ['carriage panel','carriage drawing','depot plan'],['inspection panel','brake-test drawing','test-stand plan'],
    ['carriage panel','prototype drawing','test-line map'],['inspection panel','route drawing','trial-route map']
  ]}
};

function pick(seed, options) { return options[seed % options.length]; }
function numeric(prompt, answer, hint, solution, wrong = {}, unitLabel) {
  return {kind:'number',prompt,answer,hint,solution,wrong,...(unitLabel ? {unitLabel} : {})};
}
function pairQ(prompt, x, y, hint, solution, wrong = {}) {
  return {kind:'pair',prompt,answer:'(' + x + ', ' + y + ')',hint,solution,wrong};
}
function expressionQ(prompt, answer, hint, solution, simplified = false, wrong = {}) {
  return {kind:'expression',prompt,answer,hint,solution,simplified,wrong};
}
function decimal(hundredths) { return (hundredths / 100).toFixed(2); }
function signed(value) { return String(value).replace('-', '−'); }

function placeTask(skill, seed, kit, unit) {
  const n = seed % 9 + 2;
  if (skill === 0) {
    const original = unit.skills[0].make(seed);
    return {...original, prompt:'Read the millimetre scale on the ' + kit.drawing + '. ' + original.prompt};
  }
  if (skill === 1) {
    const factor = pick(seed, [10, 100, 1000]);
    const onPlan = (seed % 31 + 7) / 10;
    const real = Math.round(onPlan * factor);
    if (seed%2) {
      return numeric('A length on '+kit.label+' is '+real+' mm. The '+kit.drawing+' shows it '+factor+' times smaller. How long is the line on the drawing?',
        onPlan,'Divide the real measurement by the scale factor.',
        real+' ÷ '+factor+' = '+onPlan+' mm.',{},'mm');
    }
    return numeric('On the ' + kit.drawing + ', a line is ' + onPlan + ' mm long. Every 1 mm on the drawing represents ' + factor + ' mm on the real object. What real length does the line represent?',
      real,'Multiply the drawing length by the scale factor.',
      onPlan + ' × ' + factor + ' = ' + real + ' mm.',{},'mm');
  }
  if (skill === 2) {
    const a=-(n*100 + 30), b=-(n*100 + 4*(seed%6+1));
    return numeric('A gauge on ' + kit.label + ' shows changes from its reference reading. Two changes are −' + decimal(-a) + ' mm and −' + decimal(-b) + ' mm. Which is the greater signed number?',
      b/100,'On a number line, the greater reading is farther right. Both readings are negative.',
      '−' + decimal(-b) + ' is closer to zero than −' + decimal(-a) + ', so it is the greater reading.',{[a/100]:'That reading is farther below zero. Which reading is closer to zero?'},'mm');
  }
  if (skill === 3) {
    const start=n-6, steps=pick(seed,[4,5,8]), interval=pick(Math.floor(seed/3),[0.25,0.5,0.2]);
    const end=start+steps*interval, index=seed%(steps-1)+1, answer=Number((start+index*interval).toFixed(3));
    return numeric('On the ' + kit.drawing + ', a position scale goes from ' + signed(start) + ' to ' + signed(Number(end.toFixed(2))) + ' mm in ' + steps + ' equal intervals. Starting at ' + signed(start) + ', what reading is ' + index + (index===1?' interval':' intervals') + ' to the right?',
      answer,'Find the size of one interval. Count that many equal steps from the starting value.',
      'Each interval is ' + interval + ' mm. ' + signed(start) + ' + (' + index + ' × ' + interval + ') = ' + signed(answer) + ' mm.',{},'mm');
  }
  if (skill === 4) {
    const hundredths = n*100+((seed*13)%88+11);
    const rounded=Math.floor((hundredths+5)/10)/10;
    return numeric('The ' + kit.part + ' measures ' + decimal(hundredths) + ' mm across a marked section. The ' + kit.drawing + ' shows lengths to the nearest tenth of a millimetre. What length should you enter?',
      rounded,'The hundredths digit tells you whether to increase the tenths digit.',
      decimal(hundredths) + ' mm rounded to the nearest tenth is ' + rounded.toFixed(1) + ' mm.',{},'mm');
  }
  if (seed%2) {
    const exponent=pick(Math.floor(seed/2),[-3,-4,-5]), coefficient=(seed%7+11)/10;
    const length=(coefficient*10**exponent).toFixed(1-exponent);
    return numeric('A thin test layer for the '+kit.part+' is '+length+' m thick. Write this as '+coefficient+' × 10 to a power. Which power is needed?',
      exponent,'A length smaller than 1 needs a negative exponent. Count the places from the coefficient to the measurement.',
      coefficient+' × 10^('+signed(exponent)+') = '+length+'. The exponent is '+signed(exponent)+'.');
  }
  const exponent=pick(Math.floor(seed/2),[3,4,5,6]), coefficient=(seed%8+10)/10, count=Math.round(coefficient*10**exponent);
  return numeric('During a test of ' + kit.label + ', the recorder stores ' + count.toLocaleString('en-GB') + ' readings. Write this as ' + coefficient + ' × 10 to a power. Which power is needed?',
    exponent,'Count the places the digits move when multiplying ' + coefficient + ' by ten repeatedly.',
    coefficient + ' × 10^' + exponent + ' = ' + count.toLocaleString('en-GB') + '. The exponent is ' + exponent + '.');
}

function factorTask(skill, seed, kit) {
  const a=seed%6+3, b=(Math.floor(seed/3)+seed)%6+2;
  if (skill === 0) {
    return numeric('The team checks ' + (a*b) + ' fasteners for ' + kit.label + '. There are ' + a + ' equal rows in the inspection tray. How many fasteners fit in each row?',
      b,'Use the factor pair that has ' + a + ' as one factor.',
      a + ' × ' + b + ' = ' + a*b + ', so each row holds ' + b + ' fasteners.');
  }
  if (skill === 1) {
    return numeric('The recorder for ' + kit.label + ' takes a reading every ' + a + ' seconds after time zero. What is the first reading time strictly after ' + (a*b+1) + ' seconds?',
      a*(b+1),'List multiples of ' + a + ' near the given time.',
      'The readings either side of ' + (a*b+1) + ' seconds are at ' + a*b + ' and ' + a*(b+1) + ' seconds.',{},'s');
  }
  if (skill === 2) {
    const choices=pick(seed,[[11,12,15],[21,23,27],[25,27,29],[17,18,21],[21,25,31],[14,19,22]]);
    const prime=choices.find(n=>![2,3,5].some(divisor=>n%divisor===0));
    return numeric('The instrument team wants a prime number of pins in a test connector for ' + kit.label + '. Available pin counts are ' + choices.join(', ') + '. Which count is prime?',
      prime,'A prime number has exactly two positive factors, 1 and itself. Try dividing the choices by 2, 3 and 5.',
      prime + ' is prime. Its only positive factors are 1 and ' + prime + '.');
  }
  if (skill === 3) {
    const p=pick(seed,[3,5,7,11]), total=4*p;
    return numeric('The team packs ' + total + ' clips for the ' + kit.part + '. A packing diagram splits ' + total + ' into prime factors: 2 × 2 × a missing prime. Find the missing prime.',
      p,'Divide the total by each factor already shown.',
      total + ' ÷ 2 ÷ 2 = ' + p + ', so ' + total + ' = 2 × 2 × ' + p + '.');
  }
  if (skill === 4) {
    const side=seed%7+2, cube=seed%2===1, reverse=seed%4>=2;
    const count=side**(cube?3:2), geometry=cube?'cube':'square';
    const layout=cube?'a cube of equal rows, columns and layers':'a square with equal rows and columns';
    return numeric(reverse?
      'A calibration target for ' + kit.label + ' holds ' + count + ' markers in ' + layout + '. How many markers are along one edge?':
      'A calibration target for ' + kit.label + ' uses ' + layout + '. There are ' + side + ' markers along each edge. How many markers are there altogether?',
      reverse?side:count,'Multiply '+ (cube?'three':'two') +' equal edge counts to find the total, or work backwards from the total.',
      (cube?[side,side,side]:[side,side]).join(' × ') + ' = ' + count + ', giving ' + side + ' markers along an edge of the ' + geometry + '.');
  }
  if (skill === 5) {
    const [m,n]=pick(seed,[[2,3],[3,4],[4,5],[3,5]]);
    return numeric('The service team has ' + a*m + ' clips and ' + a*n + ' seals for ' + kit.label + '. Every kit must have the same number of clips and the same number of seals. Use them all. What is the greatest number of kits?',
      a,'Find the highest common factor of the two stock counts.',
      a + ' kits each get ' + m + ' clips and ' + n + ' seals. Those two per-kit quantities have no common factor above 1, so this is the greatest number of kits.');
  }
  const [s,t,period]=pick(seed,[[4,6,12],[6,8,24],[8,12,24],[6,9,18],[10,15,30],[12,15,60]]);
  return numeric('Two recorders on ' + kit.label + ' log together at time zero. One logs every ' + s + ' seconds and one every ' + t + ' seconds. After how many seconds will they next log together?',
    period,'List positive multiples of both intervals and find their first match.',
    period + ' is the lowest common multiple of ' + s + ' and ' + t + '. Both recorders log then.',{},'s');
}

function arithmeticTask(skill, seed, kit) {
  const n=seed%8+3, m=seed%5+2;
  if (skill === 0) {
    const a=10*n-1, b=13+m*3;
    return numeric('The team checks ' + a + ' readings from ' + kit.label + ' before a break and ' + b + ' after it. How many readings did they check altogether?',
      a+b,'Move one reading from the second group to make the first count a multiple of ten.',
      a + ' + ' + b + ' = ' + (a+1) + ' + ' + (b-1) + ' = ' + (a+b) + '.');
  }
  if (skill === 1) {
    const a=10*n+m,b=2*n+1,answer=(10*a-b)/100;
    return numeric('A strip for the ' + kit.part + ' is ' + (a/10).toFixed(1) + ' cm long. A technician cuts off ' + decimal(b) + ' cm. How much length remains?',
      answer,'Write both measurements in hundredths, aligning the decimal points. Subtract.',
      (a/10).toFixed(2) + ' − ' + decimal(b) + ' = ' + answer.toFixed(2) + ' cm.',{},'cm');
  }
  if (skill === 2) {
    const start=-n,change=2*m;
    return numeric('A temperature sensor on ' + kit.label + ' is tested in a chamber at ' + signed(start) + ' °C. The chamber warms by ' + change + ' °C. What is the new temperature?',
      start+change,'Warming moves the temperature to the right on a number line.',
      signed(start) + ' + ' + change + ' = ' + signed(start+change) + ' °C.',{[start-change]:'A fall in temperature would move left. This chamber warms up.'},'°C');
  }
  if (skill === 3) {
    const total=-n*m,divide=seed%2===1;
    return numeric(divide?
      'A test chamber for ' + kit.label + ' cools by ' + n*m + ' °C in ' + m + ' equal steps. What is the signed temperature change in one step?':
      'A test chamber for ' + kit.label + ' changes by −' + n + ' °C per step. What is the total signed change after ' + m + ' steps?',
      divide?-n:total,'A cooling step has a negative sign. Use equal steps to multiply or divide the change.',
      divide?signed(total) + ' ÷ ' + m + ' = −' + n + ' °C.':m + ' × (−' + n + ') = ' + signed(total) + ' °C.',{},'°C');
  }
  if (skill === 4) {
    const per=n+m/10, qty=10+m, total=Math.round(per*qty*10)/10;
    return numeric('Each cable to the ' + kit.connector + ' is ' + per.toFixed(1) + ' metres long. How many metres of cable are needed for ' + qty + ' identical leads?',
      total,'Split the number of leads into ten and the remaining leads, then add their lengths.',
      per.toFixed(1) + ' × ' + qty + ' = (' + per.toFixed(1) + ' × 10) + (' + per.toFixed(1) + ' × ' + m + ') = ' + total + ' m.',{},'m');
  }
  if (skill === 5) {
    const qty=pick(seed,[2,4,5,8]),whole=qty*n+1,per=whole/qty;
    return numeric('The ' + kit.drawing + ' calls for ' + qty + ' equal cable lengths from ' + whole + ' metres of cable. How long is each piece?',
      per,'Share out whole metres first. Exchange the remaining metre for ten tenths, and continue sharing.',
      whole + ' ÷ ' + qty + ' = ' + n + ' + 1/' + qty + ' = ' + per + ' m.',{},'m');
  }
  return numeric('The technician logs ' + n + ' start-up readings, then ' + m + ' readings in each of ' + (m+1) + ' tests of ' + kit.label + '. Calculate ' + n + ' + ' + m + ' × ' + (m+1) + '.',
    n+m*(m+1),'First find the readings from the equal-sized tests, then add the start-up readings.',
    m + ' × ' + (m+1) + ' = ' + m*(m+1) + '. Add ' + n + ' to get ' + (n+m*(m+1)) + ' readings.');
}
// The same mathematical structure can be used with each team's drawings and test equipment.
function upperPair(x, y) {
  return '(' + x + ', ' + y + ')';
}

function algebraTask(skill, v, kit) {
  const count = 2 + v % 5;
  const extra = 2 + Math.floor(v / 3) % 7;
  const x = 3 + v % 8;
  switch (skill) {
    case 0: {
      const square = v % 2 === 0;
      if (square) {
        return numeric(
          `On the ${kit.drawing}, a square inspection hatch has sides of x cm. Its area is x² cm². If x = ${x}, what area should you label?`,
          x * x, 'Square the side length by multiplying it by itself.',
          `x² = ${x} × ${x} = ${x * x} cm².`,
          {[2*x]: 'That doubles the side length. A square of side x has x rows, each x units wide.'}, 'cm²');
      }
      return numeric(
        `Two edges on the ${kit.drawing} each measure x cm. Their combined length is 2x cm. If x = ${x}, what is their combined length?`,
        2*x, 'The 2 in front of x means two equal lengths.',
        `2x = 2 × ${x} = ${2*x} cm.`,
        {[x*x]: 'That gives x squared. Add the two lengths or multiply one length by two.'}, 'cm');
    }
    case 1:
      return expressionQ(
        `The team prepares ${count} test kits for ${kit.label}. Each kit holds x clips. There are ${extra} spare clips. Write the total as an expression in x.`,
        `${count}x+${extra}`, 'Multiply the number of kits by the clips per kit, then add the loose spares.',
        `The kits hold ${count}x clips. With the spares the total is ${count}x + ${extra}.`,
        false, {[`${count}(x+${extra})`]: 'That puts the spare clips inside every kit. Count the spares only once.'});
    case 2:
      return expressionQ(
        `A cable list for the ${kit.part} shows ${count}x + ${extra} cm for one section and 2x + 3 cm for another. Add the lengths and collect like terms.`,
        `${count+2}x+${extra+3}`, 'Add the coefficients of x. Then add the two fixed lengths.',
        `(${count} + 2)x + (${extra} + 3) = ${count+2}x + ${extra+3} cm.`,
        true, {[`${count+2+extra+3}x`]: 'The fixed centimetres stay as a separate number. They do not multiply x.'});
    case 3:
      return expressionQ(
        `Each cable for the ${kit.connector} needs x cm plus ${extra} cm for slack. The total for ${count} cables is ${count}(x + ${extra}) cm. Expand the brackets.`,
        `${count}x+${count*extra}`, 'Multiply the cable count by each term inside the brackets.',
        `There are ${count} lengths of x and ${count} allowances of ${extra} cm. The expansion is ${count}x + ${count*extra}.`,
        true, {[`${count}x+${extra}`]: 'Allow the extra centimetres for every cable.'});
    case 4: {
      const offset = pick(v, [-4, -2, 1, 3, 5, -3]);
      const base = 25 + extra;
      const expected = base + count*offset;
      return numeric(
        `A position readout on the test rig for ${kit.label} uses ${base} + ${count}x mm. Set the dial to x = ${offset}. What position should it display?`,
        expected, 'Replace x with the dial setting. Multiply first, then add the fixed distance.',
        `With x = ${offset}, the position is ${base} + ${count} × (${offset}) = ${expected} mm.`,
        {[base+count+offset]: 'The term beside x multiplies the dial setting. Work out the product first.'}, 'mm');
    }
    case 5: {
      const total = count*x + extra;
      return numeric(
        `On the ${kit.drawing}, ${count} equal gaps of x mm and one fixed gap of ${extra} mm span ${total} mm. Solve ${count}x + ${extra} = ${total} to find one equal gap.`,
        x, 'Subtract the fixed gap. Share the remaining length equally between the other gaps.',
        `Subtract ${extra} to get ${count}x = ${total-extra}. Divide by ${count}, giving x = ${x} mm.`,
        {[total-extra]: 'That is the length of all the equal gaps together. Divide by the number of gaps.'}, 'mm');
    }
    default: return null;
  }
}

function coordinateTask(skill, v, kit) {
  const x = pick(v, [3, -2, -4, 2, -1.5, 2.5, -3, 4]);
  const y = pick(v, [2, 4, -1, -3, 3, -2, -4, 1]);
  const point = upperPair(x,y);
  const prompt = `On the ${kit.map}, `;
  switch (skill) {
    case 0: {
      const horizontal = x < 0 ? 'left' : 'right';
      const vertical = y < 0 ? 'down' : 'up';
      return pairQ(
        prompt + `a marker is ${Math.abs(x)} grid units ${horizontal} and ${Math.abs(y)} grid units ${vertical} of the origin. Enter its coordinates (x, y).`,
        x,y,'Read the horizontal move first. Left and down have negative signs.',
        `The horizontal position is ${x} and the vertical position is ${y}. Put the marker at ${point}.`,
        {[upperPair(y,x)]: 'Read horizontal position first, then vertical position.'});
    }
    case 1: {
      const q = x > 0 ? (y > 0 ? 1 : 4) : (y > 0 ? 2 : 3);
      return numeric(
        prompt + `a reference point is at ${point}. Which quadrant should the team search? Enter 1, 2, 3 or 4.`,
        q,'Start at the top right for quadrant 1. Count anticlockwise around the origin.',
        `The point is on the ${x>0?'right':'left'} and ${y>0?'above':'below'} the horizontal axis, in quadrant ${q}.`);
    }
    case 2: {
      const vertical = v % 2 === 0;
      return pairQ(
        prompt + (vertical ? `a vertical guide runs along x = ${x}. Place a marker on it at y = ${y}.` :
          `a horizontal guide runs along y = ${y}. Place a marker on it at x = ${x}.`) + ' Enter (x, y).',
        x,y,`The ${vertical?'x':'y'}-coordinate stays fixed on this guide. Write x first.`,
        `Every point on the guide has ${vertical?'x = '+x:'y = '+y}. Using the other coordinate gives ${point}.`,
        {[upperPair(y,x)]:'The two entries are reversed. The horizontal position goes first.'});
    }
    case 3: {
      const dx = 3 + v % 4, dy = 2 + v % 3;
      const mx = x + dx/2, my = y + dy/2;
      return pairQ(
        prompt + `put a check point halfway along the straight segment from ${point} to ${upperPair(x+dx,y+dy)}. Enter its coordinates (x, y).`,
        mx,my,'Find the mean of the two horizontal coordinates. Then find the mean of the two vertical coordinates.',
        `Halfway across is ${x} + ${dx} ÷ 2 = ${mx}. Halfway up is ${y} + ${dy} ÷ 2 = ${my}. The check point is ${upperPair(mx,my)}.`);
    }
    case 4: {
      const right = x + 2 + v % 4, top = y + 3 + v % 5;
      return pairQ(
        prompt + `a rectangular test zone has corners ${point}, ${upperPair(right,y)} and ${upperPair(right,top)} in that order. Its sides follow the grid lines. Enter the fourth corner (x, y).`,
        x,top,'The fourth corner is above the first and level with the third.',
        `Keep x = ${x} from the first corner and y = ${top} from the third. The corner is ${upperPair(x,top)}.`);
    }
    case 5: {
      const scale = 2 + v % 2, bias = 1 + v % 4;
      const pos = x*scale + bias;
      return pairQ(
        prompt + `a test line follows y = ${scale}x + ${bias}. Mark the point where x = ${x}. Enter (x, y).`,
        x,pos,'Multiply the given x by the coefficient, then add the fixed amount to find y.',
        `y = ${scale} × (${x}) + ${bias} = ${pos}. The point is ${upperPair(x,pos)}.`);
    }
    default: return null;
  }
}

function geometryTask(skill, v, kit) {
  const w = 10 + v % 7, h = 5 + Math.floor(v/2) % 6;
  const border = 2*(w+h), area = w*h;
  const depth = 2 + v % 3, cutW = 2 + v % 4;
  switch (skill) {
    case 0: {
      const covering = v % 2 === 0;
      return numeric(
        `A rectangular sample of the ${kit.part} is ${w} cm wide and ${h} cm high. ` +
          (covering ? 'How much protective film covers one face?' : 'How much strip fits around the outside edge?'),
        covering ? area : border,
        covering ? 'Cover the face with rows of square centimetres.' : 'Add all four edge lengths.',
        covering ? `One face covers ${w} × ${h} = ${area} cm².` : `Two widths and two heights total 2 × (${w} + ${h}) = ${border} cm.`,
        {[covering?border:area]: covering ? 'That measures the boundary. Multiply the two lengths for film coverage.' : 'That measures the face. Sum all four edges for the strip.'}, covering ? 'cm²' : 'cm');
    }
    case 1: {
      const side = h + 4;
      const base = w - 3;
      const p = 2*side + base;
      return numeric(
        `The support on the ${kit.drawing} is an isosceles triangle. Its perimeter is ${p} cm and its base is ${base} cm. What length should you mark on one of the two equal sides?`,
        side,'Subtract the base from the perimeter and halve the remainder.',
        `The equal sides total ${p} − ${base} = ${2*side} cm, so each side is ${side} cm.`,
        {[2*side]:'That counts both equal sides. Divide by two to label one side.'},'cm');
    }
    case 2:
      return numeric(
        `The team cuts a triangular template for the ${kit.part}. Its base is ${w} cm and its perpendicular height is ${h} cm. How much sheet material is inside its outline?`,
        area/2,'Two matching triangles fit a parallelogram with the given base and height.',
        `The triangle covers half of ${w} × ${h}, so its area is ${area/2} cm².`,
        {[area]:'That is the area of two copies of the triangle. Halve it for one.'},'cm²');
    case 3:
      return numeric(
        `On the ${kit.drawing}, a patch is a parallelogram. Its base is ${w} cm, its sloping side is ${h+2} cm and its perpendicular height is ${h} cm. How much material does one patch need?`,
        area,'Use the distance across the patch at a right angle to the base.',
        `Base × perpendicular height = ${w} × ${h} = ${area} cm².`,
        {[w*(h+2)]:'That product uses the sloping edge. Use the perpendicular height.'},'cm²');
    case 4: {
      const second = w - depth;
      const a = (w+second)*h/2;
      return numeric(
        `A trapezium-shaped inspection window for ${kit.label} has parallel edges ${w} cm and ${second} cm long. The perpendicular distance between them is ${h} cm. What is the window area?`,
        a,'Average the lengths of the parallel edges, then multiply by the perpendicular distance.',
        `The mean edge length is (${w} + ${second}) ÷ 2 = ${(w+second)/2} cm. Multiplying by ${h} gives ${a} cm².`,
        {[2*a]:'The sum of the parallel edges must be halved to find their mean.'},'cm²');
    }
    case 5:
      return numeric(
        `A template for the ${kit.part} starts as a ${w} cm by ${h} cm rectangle. Cut a ${cutW} cm by ${depth} cm rectangle from a corner. What area remains?`,
        area-cutW*depth,'Work out the full rectangle area, then subtract the corner area.',
        `Full area = ${area} cm². The cut removes ${cutW} × ${depth} = ${cutW*depth} cm², leaving ${area-cutW*depth} cm².`,
        {[area]:'That is the full sheet. Subtract the area of the corner piece.'},'cm²');
    case 6:
      return numeric(
        `A rectangular access cover for ${kit.label} measures ${w} cm by ${h} cm. A rectangular notch ${cutW} cm wide and ${depth} cm deep is cut into the middle of one long edge. How much sealing strip now fits around the whole boundary?`,
        border+2*depth,'Trace into the notch and back out. Its inside width replaces the original straight width.',
        `The rectangle had perimeter ${border} cm. The notch adds two edges of ${depth} cm. The sealing strip needs ${border+2*depth} cm.`,
        {[border]:'Include both new edges that run into and out of the notch.'},'cm');
    default: return null;
  }
}

const taskBanks = [placeTask, factorTask, arithmeticTask, algebraTask, coordinateTask, geometryTask];
const skillCounts = [6, 7, 7, 6, 6, 7];

/** Return a deterministic task for the selected project and curriculum skill.
 * The caller can fall back to its ordinary bank for older or unrelated units.
 * Stage is one-based and saved with the question, so its wording stays stable.
 */
export function missionQuestion(projectId, unit, skillIndex, seed, stageNumber = 1) {
  const id = typeof unit === 'number' ? unit : unit?.id;
  if (!Object.hasOwn(projectKits, projectId) || !Number.isInteger(id) || !taskBanks[id-1]
      || !Number.isInteger(skillIndex) || skillIndex < 0 || skillIndex >= skillCounts[id-1]
      || !Number.isSafeInteger(seed)) return null;
  const stageIndex = Math.min(4, Math.max(1, Math.trunc(Number(stageNumber)) || 1)) - 1;
  const {label, connector, phases} = projectKits[projectId];
  const [part, drawing, map] = phases[stageIndex];
  const kit = {label, connector, part, drawing, map};
  return taskBanks[id-1](skillIndex,Math.abs(seed),kit,typeof unit === 'number' ? unitsA[id-1] : unit);
}
