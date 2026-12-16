// Draws the hill in the research section, in the line style of the maze study.
// The stone, stairs and trees go to assets/mountain.svg. The route, the ball, both arches and the
// notes go into index.html between the mountain markers, where motion.js moves them.
// Run after any change: node research/mountain.mjs
import {readFileSync, writeFileSync} from 'node:fs';

const {sin, cos, PI, ceil} = Math;
// The camera of the maze render: turned 38 degrees, looking down at 44.
const turn = 38 * PI / 180, tilt = 44 * PI / 180, unit = 35;
const ux = [cos(turn), -sin(turn) * sin(tilt)], uy = [-sin(turn), -cos(turn) * sin(tilt)], uz = -cos(tilt);
let ox = 0, oy = 0;
const at = ([x, y, z]) => [ox + unit * (x * ux[0] + y * uy[0]), oy + unit * (x * ux[1] + y * uy[1] + z * uz)];
const far = ([x, y, z]) => (x * sin(turn) + y * cos(turn)) * cos(tilt) - z * sin(tilt);
const r1 = v => Math.round(v * 10) / 10;
const xy = p => at(p).map(r1).join(' ');
const outline = (points, open) => 'M' + points.map(xy).join('L') + (open ? '' : 'Z');

// A box shows its left face (x = x0), its right face (y = y0) and its top.
function box(x0, x1, y0, y1, z0, z1, kind = '') {
  return [
    {kind: 'l' + kind, points: [[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]]},
    {kind: 'r' + kind, points: [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]]},
    {kind: 't' + kind, points: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]},
  ];
}
function tiles(x0, x1, y0, y1, z) {
  const lines = [];
  for (let x = ceil(x0 + .05); x < x1 - .05; x++) lines.push({kind: 'g', open: true, points: [[x, y0, z], [x, y1, z]]});
  for (let y = ceil(y0 + .05); y < y1 - .05; y++) lines.push({kind: 'g', open: true, points: [[x0, y, z], [x1, y, z]]});
  return lines;
}
// Five steps climb toward +y against the face at yFace. The back step is drawn first.
function flight(xc, yFace, z0, z1) {
  const faces = [];
  for (let i = 4; i >= 0; i--) faces.push(...box(xc - .38, xc + .38, yFace - .95 + i * .19, yFace - .95 + (i + 1) * .19, z0, z0 + (i + 1) * (z1 - z0) / 5, 's'));
  return faces;
}
// A cypress is a column of small blocks, widest a third of the way up, with a few lumps.
let seed = 7;
const jitter = () => ((seed = seed * 16807 % 2147483647) / 2147483647 - .5) * .06;
const profiles = {
  tall: [.32, .46, .54, .56, .56, .54, .5, .46, .4, .34, .26, .18, .1],
  mid: [.3, .44, .5, .5, .47, .42, .36, .28, .2, .11],
  small: [.28, .4, .44, .42, .36, .26, .14],
};
function cypress(x, y, z, size) {
  const faces = [];
  profiles[size].forEach((w, i) => {
    const cx = x + jitter(), cy = y + jitter(), z0 = z + i * .19;
    faces.push(...box(cx - w / 2, cx + w / 2, cy - w / 2, cy + w / 2, z0, z0 + .19, 'c'));
    if (i % 3 === 1 && w > .3) {
      const s = w * .5;
      faces.push(...box(cx - s * .1, cx + s * .9, cy - w / 2 - s * .35, cy - w / 2 + s * .4, z0 + .03, z0 + .17, 'c'));
    }
  });
  return {faces, depth: far([x, y, z])};
}

// The plinth, six terraces and the stairs between them, bottom to top. Partway back, each
// terrace's left side juts out or steps in, so the hill does not read as a stepped pyramid.
const levels = [
  [.8, 9.4, 1.4, 10.6, .3, 1.5],
  [1.6, 9.0, 2.85, 10.4, 1.5, 2.7],
  [2.4, 8.6, 4.3, 10.2, 2.7, 3.9],
  [3.2, 8.2, 5.75, 10.0, 3.9, 5.1],
  [4.0, 7.8, 7.2, 9.9, 5.1, 6.3],
  [4.8, 7.4, 8.65, 9.9, 6.3, 7.5],
];
const notches = [[6.0, -.35], [7.4, .35], [6.6, -.3], [8.2, .3], [8.4, -.25], [9.9, 0]]; // where, and how far in
const flights = [[8.4, 1.4], [2.4, 2.85], [7.9, 4.3], [4.0, 5.75], [7.1, 7.2], [5.6, 8.65]];
const art = [...box(0, 10, 0, 11, -.45, -.15), ...box(.12, 9.88, .12, 10.88, -.15, .3), ...tiles(.12, 9.88, .12, 10.88, .3)];
levels.forEach(([x0, x1, y0, y1, z0, z1], k) => {
  const [ym, inset] = notches[k];
  if (ym < y1) art.push(...box(x0 + inset, x1, ym, y1, z0, z1), ...tiles(x0 + inset, x1, ym, y1, z1));
  art.push(...box(x0, x1, y0, ym, z0, z1), ...tiles(x0, x1, y0, ym, z1));
  const [xc, yFace] = flights[k];
  art.push(...flight(xc, yFace, k ? levels[k - 1][5] : .3, z1));
});
// Trees stand on the left of each terrace, at the ends of the paths and behind the summit arch.
const stands = [
  [.4, 2.6, .3, 'mid'], [.4, 5.1, .3, 'tall'], [.22, 8.8, .3, 'small'], [9.4, .55, .3, 'small'],
  [1.2, 5.4, 1.5, 'tall'], [1.25, 8.9, 1.5, 'mid'], [9.0, 2.15, 1.5, 'small'],
  [2.0, 4.0, 2.7, 'small'], [2.0, 5.7, 2.7, 'mid'], [8.65, 3.55, 2.7, 'small'],
  [2.8, 9.1, 3.9, 'mid'], [3.6, 6.6, 5.1, 'small'], [4.3, 9.3, 6.3, 'mid'],
  [6.75, 9.6, 7.5, 'tall'], [4.95, 9.55, 7.5, 'small'],
];
const trees = stands.map(([x, y, z, size]) => cypress(x, y, z, size)).sort((a, b) => b.depth - a.depth);
art.push(...trees.flatMap(tree => tree.faces));
// The top of a tree, where a note can hang from it.
const crown = i => { const [x, y, z, size] = stands[i]; return [x, y, z + profiles[size].length * .19]; };

// The route climbs the right faces in switchbacks, up a flight at each turn.
// Each turn runs along a terrace, a quarter of a unit in from its edge, then up the next flight.
const route = [[1.6, .3, .3]];
flights.forEach(([xc, yFace], k) => {
  const z0 = k ? levels[k - 1][5] : .3, z1 = levels[k][5];
  route.push([xc, route.at(-1)[1], z0], [xc, yFace - .95, z0], [xc, yFace, z1], [xc, yFace + .3, z1]);
});
route.at(-1)[1] = flights[5][1] + .17;
// An arch faces -y at yFace: a front with an opening, the left side, the top and, through
// the opening, the inside of the right post.
function arch(xc, yFace, z0) {
  const w = 1.25, t = .22, h = 1.5, o = .36, spring = .66;
  const x0 = xc - w / 2, x1 = xc + w / 2, y1 = yFace + t;
  const curve = [];
  for (let i = 0; i <= 12; i++) {
    const a = PI * i / 12;
    curve.push([xc + o * cos(a), yFace, z0 + spring + o * sin(a)]);
  }
  const opening = [[xc + o, yFace, z0], ...curve, [xc - o, yFace, z0]];
  return [
    {kind: 'ai', points: [[xc + o, yFace, z0], [xc + o, y1, z0], [xc + o, y1, z0 + spring], [xc + o, yFace, z0 + spring]]},
    {kind: 'af', rings: [[[x0, yFace, z0], [x1, yFace, z0], [x1, yFace, z0 + h], [x0, yFace, z0 + h]], opening]},
    {kind: 'al', points: [[x0, yFace, z0], [x0, y1, z0], [x0, y1, z0 + h], [x0, yFace, z0 + h]]},
    {kind: 'at', points: [[x0, yFace, z0 + h], [x1, yFace, z0 + h], [x1, y1, z0 + h], [x0, y1, z0 + h]]},
  ];
}
const gate = arch(7.9, 4.3, 3.9), exit = arch(5.6, 9.0, 7.5);
const gateTop = [7.9, 4.3, 5.4], exitTop = [5.6, 9.0, 9.0];

// Fit the view box around the drawing, with room on each side for the notes.
const everything = [...art, ...gate, ...exit].flatMap(s => s.points || s.rings.flat()).map(at);
const margin = 6, side = 224, head = 26;
const left = Math.min(...everything.map(p => p[0])), top = Math.min(...everything.map(p => p[1]));
const drawW = Math.ceil(Math.max(...everything.map(p => p[0])) - left + 2 * margin);
const drawH = Math.ceil(Math.max(...everything.map(p => p[1])) - top + 2 * margin);
ox = side + margin - left;
oy = head + margin - top;
const width = drawW + 2 * side, height = drawH + head;
const shape = s => `<path class="${s.kind}" d="${s.rings ? s.rings.map(ring => outline(ring)).join('') : outline(s.points, s.open)}"/>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${side} ${head} ${drawW} ${drawH}" width="${drawW}" height="${drawH}">
<!-- Generated by research/mountain.mjs. Edit the script, not this file. -->
<defs>
<pattern id="hl" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="5" height="5" fill="#eef1f4"/><path d="M0 0V5" stroke="#cdd3db" stroke-width=".8"/></pattern>
<pattern id="hr" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="5" height="5" fill="#e4e8ed"/><path d="M0 0V5" stroke="#c4cbd4" stroke-width=".8"/></pattern>
<pattern id="hs" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="4" height="4" fill="#e9edf1"/><path d="M0 0V4" stroke="#cbd1d9" stroke-width=".7"/></pattern>
</defs>
<style>
path{stroke:#606874;stroke-width:.9;stroke-linejoin:round}
.l{fill:url(#hl)}.r{fill:url(#hr)}.t{fill:#fafbfc}
.ls,.rs{fill:url(#hs)}.ts{fill:#fbfcfd}
.lc{fill:#e9edf1}.rc{fill:#dfe4ea}.tc{fill:#f6f8fa}.lc,.rc,.tc{stroke:#7c8491;stroke-width:.7}
.g{fill:none;stroke:#e2e6eb;stroke-width:.7}
</style>
${art.map(shape).join('\n')}
</svg>
`;
writeFileSync(new URL('../assets/mountain.svg', import.meta.url), svg);

// The live layer: the route with rounded corners, the ball, both arches and the notes.
function rounded(points, radius) {
  const p = points.map(at);
  let d = 'M' + p[0].map(r1).join(' ');
  for (let i = 1; i < p.length - 1; i++) {
    const [a, b, c] = [p[i - 1], p[i], p[i + 1]];
    const la = Math.hypot(b[0] - a[0], b[1] - a[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const r = Math.min(radius, la / 2, lc / 2);
    const enter = [b[0] + (a[0] - b[0]) * r / la, b[1] + (a[1] - b[1]) * r / la];
    const leave = [b[0] + (c[0] - b[0]) * r / lc, b[1] + (c[1] - b[1]) * r / lc];
    d += 'L' + enter.map(r1).join(' ') + 'Q' + b.map(r1).join(' ') + ' ' + leave.map(r1).join(' ');
  }
  return d + 'L' + p.at(-1).map(r1).join(' ');
}
// How far along the route each point is, as a share of its length on screen.
const lengths = route.slice(1).map((p, i) => Math.hypot(at(p)[0] - at(route[i])[0], at(p)[1] - at(route[i])[1]));
const total = lengths.reduce((a, b) => a + b);
const share = i => lengths.slice(0, i).reduce((a, b) => a + b, 0) / total;
// The gate stands at the top of the third flight, the twelfth point of the route.
const gateAt = share(12) + lengths[12] * .06 / total;
const routeD = rounded(route, 6);
const [sx, sy] = at(route[0]).map(r1), [bx, by] = at(route.at(-1)).map(r1);
// Four notes on the way up, two of them hung from trees. Each appears as the ball passes it.
const notes = [
  {from: crown(0), bend: [-44, 44], on: 'left', when: .02, text: 'Each study starts with a task that looks finished.'},
  {from: crown(3), bend: [26, -26], on: 'right', when: share(1), text: 'We write the laziest program that could still pass it.'},
  {from: gateTop, bend: [30, -30], on: 'right', when: gateAt, text: 'When one does, we work out why and write up the fix.'},
  {from: exitTop, bend: [-28, -28], on: 'left', when: .97, text: 'Full credit, earned.'},
];
const pct = v => Math.round(v * 1000) / 10 + '%';
const reach = on => on === 'left' ? side - 14 : side + drawW + 14;
const callouts = notes.map(({from, bend, on, when}) => {
  const [x, y] = at(from).map(r1);
  return `<g class="callout" data-at="${when.toFixed(3)}"><path d="M${x} ${y}L${r1(x + bend[0])} ${r1(y + bend[1])}H${reach(on)}"/><circle cx="${x}" cy="${y}" r="4.5"/></g>`;
});
const words = notes.map(({from, bend, on, when, text}) =>
  `<p class="note ${on}" data-at="${when.toFixed(3)}" style="--x:${pct(reach(on) / width)};--y:${pct((at(from)[1] + bend[1]) / height)};--room:${pct((side - 14) / width)}">${text}</p>`);
const layer = `<!-- mountain:start -->
        <svg viewBox="0 0 ${width} ${height}" aria-hidden="true">
          <image x="${side}" y="${head}" width="${drawW}" height="${drawH}" href="assets/mountain.svg"/>
          <defs>
            <radialGradient id="climb-glaze" cx=".32" cy=".22" r=".8">
              <stop stop-color="#c8e4ff"/><stop offset=".13" stop-color="#659cff"/><stop offset=".35" stop-color="#2762ff"/><stop offset=".74" stop-color="#0034df"/><stop offset=".91" stop-color="#0526a1"/><stop offset="1" stop-color="#284ac2"/>
            </radialGradient>
            <radialGradient id="climb-contact">
              <stop stop-opacity=".6" stop-color="#071442"/><stop offset="1" stop-opacity="0" stop-color="#20223a"/>
            </radialGradient>
          </defs>
          <path class="expected" d="${routeD}"/>
          <path class="climb" d="${routeD}"/>
          <circle class="start" cx="${sx}" cy="${sy}" r="5"/>
          <g class="gate" data-gate="${gateAt.toFixed(3)}">${gate.map(shape).join('')}</g>
          <g class="exit">${exit.map(shape).join('')}</g>
          <g class="ball" transform="translate(${bx} ${by})"><ellipse fill="url(#climb-contact)" cx="3" rx="15" ry="8"/><circle cy="-8" r="9" fill="url(#climb-glaze)"/><ellipse cx="-3.5" cy="-13" rx="2.3" ry="1.4" fill="white" opacity=".6" transform="rotate(-30 -3.5 -13)"/></g>
          ${callouts.join('\n          ')}
        </svg>
        ${words.join('\n        ')}
        <!-- mountain:end -->`;
const page = new URL('../index.html', import.meta.url);
const html = readFileSync(page, 'utf8');
const marked = /<!-- mountain:start -->[\s\S]*?<!-- mountain:end -->/;
if (!marked.test(html)) throw new Error('index.html has no mountain markers');
writeFileSync(page, html.replace(marked, layer));
console.log(`assets/mountain.svg ${drawW}x${drawH} in a ${width}x${height} view, ${svg.length} bytes; gate at ${gateAt.toFixed(3)}`);
