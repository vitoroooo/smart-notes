import { el } from '../../ui/dom.js';

const OPTIONS = [['original', 'Asli'], ['contrast', 'Kontras'], ['bw', 'Hitam-putih']];
let pickerCount = 0;

export function filterPicker(onChange) {
  pickerCount += 1;
  const name = `scan-filter-${pickerCount}`;
  const inputs = OPTIONS.map(([value]) => el('input', { type: 'radio', name, value }));
  inputs.forEach((input) => input.addEventListener('change', () => {
    if (input.checked) onChange(input.value);
  }));
  const element = el('fieldset', { className: 'scan-filter' }, [
    el('legend', { text: 'Filter' }),
    el('div', { className: 'segmented' },
      OPTIONS.map(([, label], index) => el('label', {}, [inputs[index], el('span', { text: label })]))),
  ]);
  return {
    element,
    setValue(value) {
      inputs.forEach((input) => { input.checked = input.value === value; });
    },
    setDisabled(disabled) {
      inputs.forEach((input) => { input.disabled = disabled; });
    },
  };
}
