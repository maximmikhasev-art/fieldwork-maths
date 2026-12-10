// Visual exploration remains independent of scored practice. Each model has bounded,
// serialisable state so a learner can leave the page and return to the same example.
const bounded = (value, fallback, lo, hi) =>
  Number.isInteger(value) ? Math.min(hi, Math.max(lo, value)) : fallback;
const signed = (value) => String(value).replace('-', '−');
const decimal = (ticks, scale) => signed(Number((ticks * scale).toFixed(2)));
const line = (x1, y1, x2, y2, cls) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}"/>`;
const label = (x, y, value, cls = 'ml-label', anchor = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}">${value}</text>`;
const dot = (cx, cy, r, cls) => `<circle cx="${cx}" cy="${cy}" r="${r}" class="${cls}"/>`;
const between = (from, to, fn) =>
  Array.from({length: to - from + 1}, (_, i) => fn(from + i)).join('');
const pair = (x, y) => `(${signed(x)}, ${signed(y)})`;
const stepper = (key, title, lo, hi) => ({type: 'stepper', key, title, lo, hi});
const selector = (key, title, options) => ({type: 'select', key, title, options});

function axis(from, to, toX, y, tickEvery, textFor) {
  return line(toX(from), y, toX(to), y, 'ml-axis') + between(from, to, (i) => {
    const major = i % tickEvery === 0;
    const length = major ? 8 : 4;
    return line(toX(i), y - length, toX(i), y + length, 'ml-axis') +
      (major ? label(toX(i), y + 25, textFor(i)) : '');
  });
}

const place = {
  title: 'Decimal number line',
  instruction: 'Move the marker one interval at a time, or select a position on the line. Change the interval size to compare scales.',
  size: [500, 145],
  controls: [
    selector('place', 'Interval size', [['0', 'One'], ['1', 'One tenth'], ['2', 'One hundredth']]),
    stepper('tick', 'Marker position', -10, 10)
  ],
  restore: (s) => ({place: bounded(s.place, 1, 0, 2), tick: bounded(s.tick, 3, -10, 10)}),
  display: (k, s) => k === 'tick' ? decimal(s.tick, 10 ** -s.place) : s[k],
  plot(x, _y, s) { s.tick = bounded(Math.round((x - 250) / 21), 0, -10, 10); },
  view(s) {
    const scale = 10 ** -s.place, px = (i) => 250 + i * 21;
    const value = decimal(s.tick, scale), zero = s.tick === 0;
    return {
      svg: axis(-10, 10, px, 78, 5, (i) => decimal(i, scale)) +
        line(px(s.tick), 48, px(s.tick), 75, 'ml-guide') + dot(px(s.tick), 78, 7, 'ml-point') +
        label(px(s.tick), 38, value, 'ml-value'),
      result: `Marker at ${value}`,
      detail: zero ? `The marker is at zero. One interval to its right is ${decimal(1, scale)}.` :
        `Each interval is ${decimal(1, scale)}. The marker is ${Math.abs(s.tick)} ${Math.abs(s.tick) === 1 ? 'interval' : 'intervals'} to the ${s.tick < 0 ? 'left' : 'right'} of zero.`
    };
  }
};

const factors = {
  title: 'Factor array',
  instruction: 'Arrange counters into rows of equal length. Find row lengths that use every counter in a complete row.',
  size: [500, 185],
  controls: [stepper('total', 'Counters', 6, 36), stepper('cols', 'Counters per row', 2, 10)],
  restore: (s) => ({total: bounded(s.total, 18, 6, 36), cols: bounded(s.cols, 6, 2, 10)}),
  view(s) {
    const rows = Math.floor(s.total / s.cols), rem = s.total % s.cols;
    const slots = Math.ceil(s.total / s.cols) * s.cols;
    const gap = Math.min(30, 156 / Math.ceil(s.total / s.cols), 390 / s.cols);
    const x0 = 250 - (s.cols - 1) * gap / 2;
    const y0 = 92 - (Math.ceil(s.total / s.cols) - 1) * gap / 2;
    const svg = between(0, slots - 1, (i) => {
      const cx = x0 + (i % s.cols) * gap, cy = y0 + Math.floor(i / s.cols) * gap;
      const cls = i >= s.total ? 'ml-empty' : (i >= rows * s.cols ? 'ml-remainder' : 'ml-counter');
      return dot(cx, cy, gap * 0.34, cls);
    });
    return {
      svg, result: rem ? `${s.total} ÷ ${s.cols} = ${rows} remainder ${rem}` : `${rows} × ${s.cols} = ${s.total}`,
      detail: rem ? `${rows} complete ${rows === 1 ? 'row' : 'rows'} and ${rem} extra ${rem === 1 ? 'counter' : 'counters'}. The outlined spaces show what the last row needs. ${s.cols} is not a factor of ${s.total}.` :
        `Every row is complete. ${rows} and ${s.cols} form a factor pair of ${s.total}.`
    };
  }
};

const arithmetic = {
  title: 'Signed number line',
  instruction: 'Choose a starting number and an operation. Follow the arrow to find the result.',
  size: [500, 152],
  controls: [
    stepper('start', 'Starting number', -6, 6),
    selector('op', 'Operation', [['0', 'Add'], ['1', 'Subtract']]),
    stepper('amount', 'Second number', -6, 6)
  ],
  restore: (s) => ({start: bounded(s.start, -2, -6, 6), op: bounded(s.op, 0, 0, 1), amount: bounded(s.amount, 5, -6, 6)}),
  view(s) {
    const delta = s.op ? -s.amount : s.amount, end = s.start + delta;
    const x = (i) => 250 + 17.5 * i, a = x(s.start), b = x(end);
    const sign = delta > 0 ? 1 : -1;
    const arrow = delta ?
      line(a, 91, a, 52, 'ml-guide') + line(a, 52, b, 52, 'ml-path') +
      `<path d="M ${b - 7 * sign} 46 L ${b} 52 L ${b - 7 * sign} 58" class="ml-path"/>` +
      line(b, 60, b, 91, 'ml-guide') : '';
    const second = s.amount < 0 ? `(${signed(s.amount)})` : signed(s.amount);
    const detail = delta === 0 ? 'The second number is zero, so the starting position stays the same.' :
      `Start at ${signed(s.start)}. ${s.op ? 'Subtracting' : 'Adding'} ${signed(s.amount)} moves ${Math.abs(delta)} ${Math.abs(delta) === 1 ? 'unit' : 'units'} ${delta > 0 ? 'right' : 'left'}. Finish at ${signed(end)}.`;
    return {
      svg: axis(-12, 12, x, 96, 3, signed) + arrow +
        dot(a, 96, 6, 'ml-open-point') + (delta ? dot(b, 96, 6, 'ml-point') : '') +
        label(delta ? (a + b) / 2 : a, 37, delta ? `${Math.abs(delta)} ${delta > 0 ? 'right' : 'left'}` : '0 moves', 'ml-value'),
      result: `${signed(s.start)} ${s.op ? '−' : '+'} ${second} = ${signed(end)}`, detail
    };
  }
};

const equations = [
  {n: 2, b: 3, x: 4}, {n: 3, b: 2, x: 3}, {n: 2, b: 4, x: 5}, {n: 3, b: 5, x: 2}
];
function newEquation(example) {
  const {n, b} = equations[example];
  return {example, n, b};
}
const equationText = (n, b, rhs) => `${n === 1 ? '' : n}x${b ? ` + ${b}` : ''} = ${rhs}`;
const balance = {
  title: 'Equation balance',
  instruction: 'Find the value of x. Each action changes both sides of the equation by the same amount.',
  size: [500, 198],
  controls: [
    {type: 'action', key: 'subtract', title: 'Remove 1 from each side', enabled: (s) => s.b > 0},
    {type: 'action', key: 'divide', title: 'Make equal groups', enabled: (s) => s.n > 1 && s.b % s.n === 0},
    {type: 'action', key: 'reset', title: 'Reset equation'},
    {type: 'action', key: 'next', title: 'Next equation'}
  ],
  restore(s) {
    const example = bounded(s.example, 0, 0, equations.length - 1), eq = equations[example];
    const n = s.n === 1 ? 1 : eq.n;
    return {example, n, b: bounded(s.b, eq.b, 0, eq.b)};
  },
  act(key, s) {
    if (key === 'subtract' && s.b > 0) s.b--;
    if (key === 'divide' && s.n > 1 && s.b % s.n === 0) { s.b /= s.n; s.n = 1; }
    if (key === 'reset') Object.assign(s, newEquation(s.example));
    if (key === 'next') Object.assign(s, newEquation((s.example + 1) % equations.length));
  },
  view(s) {
    const rhs = s.n * equations[s.example].x + s.b;
    const tile = (x, y, w, text, isX) =>
      `<rect x="${x}" y="${y}" width="${w}" height="24" rx="4" class="${isX ? 'ml-x-tile' : 'ml-one-tile'}"/>` +
      label(x + w / 2, y + 17, text, isX ? 'ml-tile-letter' : 'ml-tile-one');
    const left = between(0, s.n - 1, (i) => tile(42 + i * 34, 67, 29, 'x', true)) +
      between(0, s.b - 1, (i) => tile(42 + i * 25, 96, 21, '1', false));
    const right = between(0, rhs - 1, (i) => tile(284 + (i % 7) * 24, 96 - Math.floor(i / 7) * 29, 20, '1', false));
    const eq = equationText(s.n, s.b, rhs);
    let detail;
    if (s.n === 1 && s.b === 0) detail = `One x balances ${rhs} unit tiles. Try the next equation to begin a new balance.`;
    else if (s.n > 1 && s.b % s.n === 0) detail = `Both sides can split into ${s.n} equal whole-tile groups. Select “Make equal groups” to keep one group on each side.`;
    else detail = 'Each x tile has the same value. Remove a unit tile from each side to keep the balance level.';
    return {
      svg: left + right + line(30, 126, 200, 126, 'ml-tray') + line(277, 126, 463, 126, 'ml-tray') +
        line(117, 127, 117, 143, 'ml-tray') + line(370, 127, 370, 143, 'ml-tray') +
        line(117, 143, 370, 143, 'ml-tray') + '<path d="M 244 144 l -14 22 h 28 Z" class="ml-fulcrum"/>' +
        label(250, 31, eq, 'ml-value'),
      result: eq, detail
    };
  }
};

const coordinates = {
  title: 'Coordinate grid',
  instruction: 'Set x and y with the buttons or select a grid intersection. Choose a view to explore a point, lines or a midpoint.',
  size: [400, 260],
  controls: [
    selector('mode', 'Grid view', [['0', 'Point'], ['1', 'Lines through the point'], ['2', 'Midpoint from A']]),
    stepper('x', 'x coordinate', -4, 4), stepper('y', 'y coordinate', -4, 4)
  ],
  restore: (s) => ({mode: bounded(s.mode, 0, 0, 2), x: bounded(s.x, 2, -4, 4), y: bounded(s.y, 3, -4, 4)}),
  plot(x, y, s) {
    s.x = bounded(Math.round((x - 200) / 25), 0, -4, 4);
    s.y = bounded(Math.round((130 - y) / 25), 0, -4, 4);
  },
  view(s) {
    const px = (i) => 200 + 25 * i, py = (i) => 130 - 25 * i;
    const grid = between(-4, 4, (i) => line(px(i), py(-4), px(i), py(4), 'ml-grid') +
      line(px(-4), py(i), px(4), py(i), 'ml-grid') +
      (i ? label(px(i), 146, signed(i), 'ml-axis-number') + label(193, py(i) + 4, signed(i), 'ml-axis-number', 'end') : ''));
    const h = s.x < 0 ? 'left' : 'right', v = s.y < 0 ? 'down' : 'up';
    const quadrant = s.x === 0 && s.y === 0 ? 'the origin' : s.x === 0 ? 'the y-axis' : s.y === 0 ? 'the x-axis' :
      `quadrant ${s.x > 0 ? (s.y > 0 ? 'I' : 'IV') : (s.y > 0 ? 'II' : 'III')}`;
    let detail = [
      s.x ? `Move ${Math.abs(s.x)} ${h} from the origin.` : 'Start at the origin with no horizontal movement.',
      s.y ? `Then move ${Math.abs(s.y)} ${v}.` : 'Keep the vertical position at zero.',
      `The point is ${quadrant.startsWith('quadrant') ? 'in' : quadrant === 'the origin' ? 'at' : 'on'} ${quadrant}.`
    ].join(' ');
    let result = `Point ${pair(s.x, s.y)}`;
    let marks = line(px(0), py(0), px(s.x), py(0), 'ml-route-x') + line(px(s.x), py(0), px(s.x), py(s.y), 'ml-route-y');
    if (s.mode === 1) {
      marks = line(px(s.x), py(-4), px(s.x), py(4), 'ml-route-x') +
        line(px(-4), py(s.y), px(4), py(s.y), 'ml-route-y');
      result = `x = ${signed(s.x)} and y = ${signed(s.y)}`;
      detail = `The vertical line has x = ${signed(s.x)} everywhere. The dashed horizontal line has y = ${signed(s.y)} everywhere. They meet at ${pair(s.x, s.y)}.`;
    } else if (s.mode === 2) {
      const ax = -2, ay = -2, mx = (ax + s.x) / 2, my = (ay + s.y) / 2;
      marks = line(px(ax), py(ay), px(s.x), py(s.y), 'ml-route-x') +
        dot(px(ax), py(ay), 6, 'ml-open-point') + dot(px(mx), py(my), 5, 'ml-middle') +
        label(px(ax) - 8, py(ay) + 16, 'A', 'ml-letter', 'end');
      result = `Midpoint ${pair(mx, my)}`;
      detail = `A is fixed at (−2, −2). B is ${pair(s.x, s.y)}. Average the x coordinates, then the y coordinates. The midpoint is ${pair(mx, my)}.`;
    }
    return {
      svg: grid + line(88, 130, 315, 130, 'ml-axis') + line(200, 244, 200, 14, 'ml-axis') +
        label(327, 134, 'x', 'ml-label') + label(210, 15, 'y', 'ml-label') + label(192, 146, '0', 'ml-axis-number', 'end') +
        marks + dot(px(s.x), py(s.y), 6.5, 'ml-point') +
        (s.mode === 2 ? label(px(s.x) + 8, py(s.y) - 7, 'B', 'ml-letter', 'start') : ''),
      result, detail
    };
  }
};

const area = {
  title: 'Area on a square grid',
  instruction: 'Set a base and a perpendicular height, then change the shape. Each grid square represents one square centimetre.',
  size: [500, 205],
  controls: [
    selector('shape', 'Shape', [['0', 'Rectangle'], ['1', 'Parallelogram'], ['2', 'Triangle'], ['3', 'L-shape']]),
    stepper('width', 'Base (cm)', 2, 8), stepper('height', 'Height (cm)', 1, 5)
  ],
  restore: (s) => ({shape: bounded(s.shape, 0, 0, 3), width: bounded(s.width, 5, 2, 8), height: bounded(s.height, 3, 1, 5)}),
  view(s) {
    const cell = 23, w = s.width * cell, h = s.height * cell;
    const shear = s.shape === 1 ? cell * 2 : 0;
    const left = 250 - (w + (s.shape === 1 ? shear : 0)) / 2;
    const right = left + w, bottom = 153, top = bottom - h;
    const apex = s.shape === 2 ? left + w / 2 : left + shear;
    const notchW = Math.floor(s.width / 2);
    const notchH = s.height === 1 ? .5 : Math.floor(s.height / 2);
    const cutX = right - cell * notchW, cutY = top + cell * notchH;
    const compound = s.shape === 3;
    const points = compound ? `${left},${bottom} ${right},${bottom} ${right},${cutY} ${cutX},${cutY} ${cutX},${top} ${left},${top}` : s.shape === 2 ? `${left},${bottom} ${right},${bottom} ${apex},${top}` :
      `${left},${bottom} ${right},${bottom} ${right + shear},${top} ${left + shear},${top}`;
    const grid = between(-1, s.width + 3, (i) => line(left + i * cell, top - 10, left + i * cell, bottom + 8, 'ml-grid')) +
      between(0, s.height, (i) => line(left - cell, bottom - i * cell, right + cell * 3, bottom - i * cell, 'ml-grid'));
    const heightX = s.shape === 0 ? right : apex;
    const markerSign = s.shape === 0 || (heightX === right) ? -1 : 1;
    const guide = line(heightX, top, heightX, bottom, 'ml-altitude') +
      `<path d="M ${heightX} ${bottom - 7} h ${markerSign * 7} v 7" class="ml-right-angle"/>`;
    const triangle = s.shape === 2, value = s.width * s.height / (triangle ? 2 : 1);
    const formula = compound
      ? `(${s.width} × ${s.height}) − (${notchW} × ${notchH}) = ${value - notchW * notchH} cm²`
      : `${s.width} × ${s.height}${triangle ? ' ÷ 2' : ''} = ${value} cm²`;
    const detail = [
      `The rectangle has ${s.height} ${s.height === 1 ? 'row' : 'rows'} of ${s.width} squares. Its perimeter is 2 × (${s.width} + ${s.height}) = ${2 * (s.width + s.height)} cm.`,
      'Moving the top edge sideways keeps each horizontal strip the same width. Use the perpendicular height to calculate the area.',
      'A triangle covers half the area of a rectangle with the same base and perpendicular height. The dotted outline shows that rectangle.',
      `Complete the dotted rectangle, then subtract the ${notchW} cm by ${notchH} cm corner. The two inner edges replace equal lengths on the outside, so the perimeter is still ${2 * (s.width + s.height)} cm.`
    ][s.shape];
    return {
      svg: grid + (triangle || compound ? `<rect x="${left}" y="${top}" width="${w}" height="${h}" class="ml-reference"/>` : '') +
        `<polygon points="${points}" class="ml-shape"/>` + guide +
        label((left + right) / 2, bottom + 29, `base ${s.width} cm`) +
        label(left - 7, top - 11, `height ${s.height} cm`, 'ml-label', 'start'),
      result: formula, detail
    };
  }
};

const models = [null, place, factors, arithmetic, balance, coordinates, area];

function buildControl(control) {
  const group = document.createElement('div');
  group.className = 'ml-control';
  const caption = document.createElement('span');
  caption.className = 'ml-control-title';
  caption.textContent = control.title;
  if (control.type === 'select') {
    const field = document.createElement('label');
    const select = document.createElement('select');
    select.dataset.mlSelect = control.key;
    for (const [value, text] of control.options) select.add(new Option(text, value));
    field.append(caption, select);
    group.append(field);
  } else if (control.type === 'stepper') {
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', control.title);
    group.append(caption);
    const row = document.createElement('div');
    row.className = 'ml-stepper';
    const makeButton = (direction) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.mlStep = control.key;
      btn.dataset.mlDelta = String(direction);
      btn.setAttribute('aria-label', `${direction < 0 ? 'Decrease' : 'Increase'} ${control.title.toLowerCase()}`);
      btn.textContent = direction < 0 ? '−' : '+';
      return btn;
    };
    const value = document.createElement('span');
    value.className = 'ml-current';
    value.dataset.mlValue = control.key;
    row.append(makeButton(-1), value, makeButton(1));
    group.append(row);
  } else {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ml-action';
    btn.dataset.mlAction = control.key;
    btn.textContent = control.title;
    group.append(btn);
  }
  return group;
}

/**
 * Mount a visual model in a dedicated container. onChange receives a fresh plain
 * object after a learner action. CSS is loaded by the host. No timers or audio.
 */
export function mountModel(container, unitId, initialState = {}, onChange = () => {}) {
  const model = models[Number(unitId)];
  if (!model) throw new RangeError('The model needs a unit number from 1 to 6.');
  const state = model.restore(initialState && typeof initialState === 'object' ? initialState : {});
  const wrapper = document.createElement('section');
  wrapper.className = 'math-lab';
  wrapper.setAttribute('aria-label', model.title);
  wrapper.innerHTML = '<h3 class="ml-heading"></h3><p class="ml-instruction"></p><div class="ml-board"></div><div class="ml-controls"></div><div class="ml-reading" role="status" aria-live="polite" aria-atomic="true"><strong class="ml-result"></strong><p class="ml-detail"></p></div>';
  wrapper.querySelector('.ml-heading').textContent = model.title;
  wrapper.querySelector('.ml-instruction').textContent = model.instruction;
  const board = wrapper.querySelector('.ml-board');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', `0 0 ${model.size[0]} ${model.size[1]}`);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  if (model.plot) board.dataset.mlPlot = 'true';
  board.append(svg);
  const controls = wrapper.querySelector('.ml-controls');
  controls.append(...model.controls.map(buildControl));

  function render(notify = false) {
    const {svg: picture, result, detail} = model.view(state);
    svg.innerHTML = picture;
    for (const select of controls.querySelectorAll('[data-ml-select]')) {
      select.value = String(state[select.dataset.mlSelect]);
    }
    for (const value of controls.querySelectorAll('[data-ml-value]')) {
      const key = value.dataset.mlValue;
      value.textContent = model.display ? model.display(key, state) : signed(state[key]);
    }
    for (const button of controls.querySelectorAll('button')) {
      const key = button.dataset.mlStep || button.dataset.mlAction;
      const spec = model.controls.find((c) => c.key === key);
      const enabled = spec.type === 'stepper' ?
        (button.dataset.mlDelta === '-1' ? state[key] > spec.lo : state[key] < spec.hi) :
        !spec.enabled || spec.enabled(state);
      // A focusable disabled action retains keyboard focus when a bound is reached.
      button.setAttribute('aria-disabled', String(!enabled));
    }
    wrapper.querySelector('.ml-result').textContent = result;
    wrapper.querySelector('.ml-detail').textContent = detail;
    if (notify) onChange({...state});
  }
  controls.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button || button.getAttribute('aria-disabled') === 'true') return;
    if (button.dataset.mlStep) state[button.dataset.mlStep] += Number(button.dataset.mlDelta);
    else model.act(button.dataset.mlAction, state);
    render(true);
  });
  controls.addEventListener('change', (event) => {
    const key = event.target.dataset.mlSelect;
    if (key) { state[key] = Number(event.target.value); render(true); }
  });
  if (model.plot) svg.addEventListener('click', (event) => {
    const matrix = svg.getScreenCTM();
    if (!matrix) return;
    const point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    const local = point.matrixTransform(matrix.inverse());
    model.plot(local.x, local.y, state);
    render(true);
  });
  render();
  container.replaceChildren(wrapper);
  return {getState: () => ({...state}), destroy: () => wrapper.remove()};
}
