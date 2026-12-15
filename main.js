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

// One tile per task. Only bugs missed by the original checks rise above the grid.
function showStudy({cases}) {
  const root = document.getElementById('replay');
  const map = root.querySelector('.task-map');
  const finding = root.querySelector('.finding');
  const counts = root.querySelector('#study-counts');
  const toggle = root.querySelector('#study-toggle');
  const [previous, next] = root.querySelectorAll('.finding-nav button');
  const cells = map.querySelector('.task-cells');
  const floor = map.querySelector('.task-floor');
  const width = 5;
  let selected = cases.findIndex(task => task.id === 9);
  let revised = false;
  function svg(parent, tag, attrs) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key,value] of Object.entries(attrs)) el.setAttribute(key,value);
    parent.append(el);
    return el;
  }
  // Project a square lattice onto the same two axes as the courtyard.
  function position(col,row) {
    return 'translate('+(340+(col-row)*64)+' '+(68+(col+row)*34)+')';
  }
  for(let r = 0; r <= width; r++) {
    for(let c = 0; c <= width; c++) {
      svg(floor,'path',{d:'M-3 0H3M0-3V3',transform:position(c-.5,r-.5)});
    }
  }

  const tiles = cases.map((task, i) => {
    const x = i % width, y = Math.floor(i/width);
    const el = svg(cells,'g',{class:'task-cell',transform:position(x,y),role:'radio'});
    el.style.setProperty('--delay',(x+y)*52+'ms');
    svg(el,'path',{class:'base',d:'M0-30 57 0 57 11 0 41-57 11-57 0Z'});
    const layers = svg(el,'g',{class:'layers'});
    for(let n = 0; n < 4; n++){
      svg(layers,'use',{href:'#wafer',y:-n*7});
    }
    const top = svg(el,'g',{class:'tile-top'});
    svg(top,'use',{href:'#wafer'});
    const label = svg(top,'text',{'text-anchor':'middle',y:6,transform:'matrix(1 -.53 1 .53 0 0)'});
    label.textContent = String(task.id).padStart(2,'0');
    svg(top,'path',{class:'selected-frame',d:'M0-33 62 0 0 33-62 0Z'});
    el.addEventListener('click',()=>select(i));
    el.addEventListener('keydown',e=>{
      const move = {ArrowRight:i+1, ArrowDown:i+width, ArrowLeft:i-1, ArrowUp:i-width, Home:0, End:cases.length-1};
      if (!(e.key in move)) return;
      e.preventDefault();
      select(move[e.key]);
      tiles[selected].focus({preventScroll:true});
    });
    return el;
  });

  function select(index) {
    selected = (index + cases.length) % cases.length;
    const task = cases[selected];
    tiles.forEach((el,i)=>{
      el.setAttribute('aria-checked',String(i === selected));
      el.setAttribute('tabindex',i === selected ? '0' : '-1');
    });
    finding.querySelector('.task-id').textContent = 'HumanEval / '+task.id;
    finding.querySelector('h3').textContent = task.title;
    finding.querySelector('.finding-note').textContent = task.note;
    const values = [task.input,task.expected,task.actual];
    finding.querySelectorAll('dd').forEach((el,i)=>{el.textContent=values[i]});
    const score = finding.querySelector('.finding-score');
    const verdict = document.createElement('strong');
    const missed = revised ? task.revised : task.original;
    verdict.classList.toggle('missed',!!missed);
    verdict.textContent = missed ? 'Bug missed' : 'Bug caught';
    const extra = Number(revised && task.original);
    const legend = (extra ? 'With the added test' : 'Original tests')+' · '+task.passed+' of '+(task.total+extra)+' passed';
    score.replaceChildren(legend,verdict);
  }
  function render() {
    let missed = 0;
    cases.forEach((task,i)=>{
      const raised = revised ? task.revised : task.original;
      missed += raised;
      tiles[i].classList.toggle('raised',!!raised);
      const label = 'HumanEval '+task.id+', '+task.title+', '+(raised ? 'bug missed' : 'bug caught');
      tiles[i].setAttribute('aria-label',label);
    });
    counts.textContent = missed+' missed';
    const caught = document.createElement('span');
    caught.textContent = (cases.length-missed)+' caught';
    counts.append(caught);
    toggle.textContent = revised ? 'Restore original tests' : 'Add missing tests';
    toggle.setAttribute('aria-pressed',String(revised));
    select(selected);
  }
  previous.addEventListener('click',()=>select(selected-1));
  next.addEventListener('click',()=>select(selected+1));
  toggle.addEventListener('click',()=>{
    revised = !revised;
    render();
  });
  render();
  map.hidden = finding.hidden = false;
  const enter = new IntersectionObserver(([entry])=>{
    if (!entry.isIntersecting) return;
    enter.disconnect();
    map.classList.add('in-view');
  },{threshold:.18});
  enter.observe(map);
}
showStudy(codingStudy.results);
