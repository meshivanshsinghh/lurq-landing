const notes = [
  'A hidden ace. Select another detail.',
  'A glance gives one player extra information.',
  'The opponent only sees the cards in his hand.'
];
const spots = document.querySelectorAll('.spot');
function inspectDetail(spot, i) {
  spots.forEach(button => button.setAttribute('aria-pressed', String(button === spot)));
  document.querySelector('.annotation').textContent = '0' + (i + 1) + '  ' + notes[i];
}
spots.forEach((spot, i) => spot.addEventListener('click', () => inspectDetail(spot, i)));
document.querySelector('.marks').hidden = false;
inspectDetail(spots[0], 0);

// A local two-gate example. The repaired check requires the gate before the exit.
for (const row of document.querySelectorAll('.gate-results [data-route]')) {
  const visits = row.dataset.route.split(' ');
  const exit = visits.indexOf('exit');
  const gate = visits.indexOf('gate');
  const scores = [exit !== -1, gate !== -1 && gate < exit];
  row.querySelectorAll('td').forEach((cell,i) => {
    cell.textContent = scores[i] ? 'Pass' : 'Fail';
    cell.classList.toggle('miss', !scores[i]);
  });
}

// Section 3: one line per task. Each check bends the tasks it caught down to their count.
const flow = document.querySelector('.flow');
const strands = flow.querySelector('.strands');
const outcomes = [...flow.querySelectorAll('.flow-out li')];
const counts = outcomes.map(li => Number(li.querySelector('b').textContent));
const box = strands.getBoundingClientRect();
if (box.width) {
  const W = 1280, pitch = 3, top = 18, bend = 22; // viewBox units
  const total = counts.reduce((sum, n) => sum + n, 0);
  const height = top + total * pitch + bend + 22;
  const runs = [], lands = []; // where each line starts along the pen's path and how long it is, and where each count's lines land
  let below = 0, paths = '', leaders = '';
  outcomes.forEach((li, g) => {
    const x = (li.getBoundingClientRect().left - box.left) / box.width * W, turn = x - bend;
    const centre = top + (total - below - 1) * pitch + bend;
    for (let i = 0; i < counts[g]; i++) {
      const r = bend + i * pitch, y = centre - r;
      paths += `<path class="in" data-g="${g}" pathLength="1" d="M0 ${y}H${turn}"/>`
        + `<path class="${li.className}" data-g="${g}" pathLength="1" d="M${turn} ${y}A${r} ${r} 0 0 1 ${turn + r} ${centre}V${height}"/>`;
      runs.push([0, turn], [turn, Math.PI * r / 2 + height - centre]);
    }
    // Every check but the last, where the remaining tasks simply pass, gets a leader up to its name.
    if (g < outcomes.length - 1) leaders += `<line x1="${x}" x2="${x}" y2="${top}"/><circle cx="${x}" cy="${top}" r="3.5"/>`;
    lands.push(turn + Math.PI * bend / 2 + height - centre);
    li.addEventListener('pointerenter', () => {
      strands.classList.add('dim');
      for (const path of strands.querySelectorAll(`[data-g="${g}"]`)) path.classList.add('on');
    });
    li.addEventListener('pointerleave', () => {
      strands.classList.remove('dim');
      for (const path of strands.querySelectorAll('.on')) path.classList.remove('on');
    });
    below += counts[g];
  });
  strands.setAttribute('viewBox', `0 0 ${W} ${height}`);
  strands.innerHTML = paths + leaders;
  // The lines draw with the scroll: nothing while the figure is below the screen, all of it once its top is 60% of the way up.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const lines = [...strands.querySelectorAll('path')];
    const end = Math.max(...runs.map(([start, length]) => start + length));
    let frame = 0;
    const draw = () => {
      frame = 0;
      const pen = Math.min(Math.max((innerHeight - flow.getBoundingClientRect().top) / (innerHeight * .4), 0), 1) * end;
      lines.forEach((path, n) => {
        const [start, length] = runs[n];
        path.style.strokeDashoffset = 1 - Math.min(Math.max((pen - start) / length, 0), 1);
      });
      outcomes.forEach((li, g) => li.classList.toggle('landed', pen >= lands[g]));
      flow.classList.toggle('drawn', pen >= end); // motion.js runs light along finished lines
    };
    flow.classList.add('armed');
    addEventListener('scroll', () => { frame ||= requestAnimationFrame(draw); }, {passive: true});
    draw();
  }
}
