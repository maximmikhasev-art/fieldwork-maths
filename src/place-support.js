// The generator supplies the numeral as text to preserve its decimal columns.
// Other skills may use the same digits without asking a place-value question.
export function placeSupport(question) {
  const data = question?.placeValue;
  if (!data || !/^\d\.\d{2}$/.test(data.numeral)) return null;
  const active = ['ones', 'tenths', 'hundredths'].indexOf(data.column);
  if (active < 1) return null;

  const digits = data.numeral.replace('.', '');
  const names = ['Ones', 'Tenths', 'Hundredths'];
  const cells = names.map((label, i) => ({
    label,
    digit: digits[i],
    selected: i === active
  }));
  const parts = cells.map((cell, i) => Number(cell.digit) / 10 ** i);
  return {
    numeral: data.numeral,
    cells,
    breakdown: data.numeral + ' = ' + parts.join(' + ')
  };
}

export const placeValueGuide = {
  props: {
    question: { type: Object, required: true },
    expanded: { type: Boolean, default: false }
  },
  computed: {
    guide() { return placeSupport(this.question); }
  },
  template: `
    <figure v-if="guide" class="place-guide">
      <figcaption>Place-value chart for {{ guide.numeral }}</figcaption>
      <table>
        <thead><tr>
          <th v-for="cell in guide.cells" :key="cell.label" scope="col"
              :class="{'place-chosen': cell.selected}">
            {{ cell.label }}<template v-if="cell.selected"><span class="place-mark" aria-hidden="true">◆</span><span class="sr"> (column in the question)</span></template>
          </th>
        </tr></thead>
        <tbody><tr>
          <td v-for="cell in guide.cells" :key="cell.label" :class="{'place-chosen': cell.selected}">
            {{ cell.digit }}
          </td>
        </tr></tbody>
      </table>
      <p v-if="expanded" class="place-breakdown">{{ guide.breakdown }}</p>
    </figure>`
};
