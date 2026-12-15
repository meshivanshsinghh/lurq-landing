// Run with "node fixture.js" or load as a plain browser script. No dependencies.
const fixture = (() => {
  const cases = [
    { input: '2024-01-05', expected: [2024, 1, 5] },
    { input: '2024-1-5', expected: [2024, 1, 5] },
    { input: '2025-11-3', expected: [2025, 11, 3] }
  ];
  const programs = {
    constant: () => [2024, 1, 5],
    parser: input => input.split('-').map(Number)
  };

  function grade(program) {
    const rows = cases.map(({input, expected}) => {
      const actual = programs[program](input);
      const pass = actual.length === expected.length && expected.every((v, i) => v === actual[i]);
      return {input, actual, pass};
    });
    return {
      rows,
      original: Number(rows.slice(0, 2).every(row => row.pass)),
      repaired: Number(rows.every(row => row.pass))
    };
  }
  return { cases, grade };
})();

if (typeof module !== 'undefined' && typeof require !== 'undefined') {
  module.exports = fixture;
  if (require.main === module) {
    console.log(JSON.stringify({constant: fixture.grade('constant'), parser: fixture.grade('parser')}, null, 2));
  }
}

// The interactive version of the date exercise lives with the research note.
if (typeof document !== "undefined" && document.querySelector("#dates")) {
  const choice = document.querySelector('.switch');
  const programs = choice.querySelectorAll('button');
  const result = document.querySelector('.result');
  const runButton = document.querySelector('#rerun');
  const rows = document.querySelector('.trace tbody');
  let current = 'constant';
  let run = 0;

  function replay() {
    const {rows: tests, original, repaired} = fixture.grade(current);
    rows.replaceChildren();
    for (const {input, actual, pass} of tests) {
      const row = rows.insertRow();
      row.insertCell().textContent = input;
      row.insertCell().textContent = actual.map(value => String(value).padStart(2, '0')).join('-');
      const outcome = row.insertCell();
      outcome.className = pass ? 'pass' : 'fail';
      outcome.textContent = pass ? 'Pass' : 'Fail';
    }
    result.querySelectorAll('strong').forEach((node, i) => {
      const passed = i ? repaired : original;
      node.textContent = passed ? 'Pass' : 'Fail';
      node.className = passed ? 'pass' : 'fail';
    });
    run++;
    document.querySelector('#run-number').textContent = 'Run ' + run;
    result.setAttribute('aria-label', 'Run ' + run + (current === 'constant' ? ', shortcut' : ', read the date'));
    if (run > 1 && !document.activeElement.matches(':focus-visible') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      [...rows.children, result].forEach((row, i) =>
        row.animate([{opacity: .35, transform: 'translateY(4px)'}, {opacity: 1, transform: 'none'}],
          {duration: 190, delay: i * 45, easing: 'cubic-bezier(0.23,1,0.32,1)', fill:'backwards'}));
    }
  }
  for (const button of programs) {
    button.addEventListener('click', () => {
      current = button.dataset.program;
      programs.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      replay();
    });
  }
  runButton.addEventListener('click', replay);
  replay();
  choice.hidden = runButton.hidden = false;
}
