// The camera and the solids of the maze render, shared by the hill and the research covers.
const {sin, cos, PI, ceil} = Math;
// The camera of the maze render: turned 38 degrees, looking down at 44.
const turn = 38 * PI / 180, tilt = 44 * PI / 180, unit = 35;
const ux = [cos(turn), -sin(turn) * sin(tilt)], uy = [-sin(turn), -cos(turn) * sin(tilt)], uz = -cos(tilt);
// Where the drawing's origin lands in its view box. Each drawing sets it once it knows its bounds.
export const view = {ox: 0, oy: 0};
export const at = ([x, y, z]) => [view.ox + unit * (x * ux[0] + y * uy[0]), view.oy + unit * (x * ux[1] + y * uy[1] + z * uz)];
export const far = ([x, y, z]) => (x * sin(turn) + y * cos(turn)) * cos(tilt) - z * sin(tilt);
export const r1 = v => Math.round(v * 10) / 10;
const xy = p => at(p).map(r1).join(' ');
const outline = (points, open) => 'M' + points.map(xy).join('L') + (open ? '' : 'Z');
export const shape = s => `<path class="${s.kind}" d="${s.rings ? s.rings.map(ring => outline(ring)).join('') : outline(s.points, s.open)}"/>`;

// A box shows its left face (x = x0), its right face (y = y0) and its top.
export function box(x0, x1, y0, y1, z0, z1, kind = '') {
  return [
    {kind: 'l' + kind, points: [[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]]},
    {kind: 'r' + kind, points: [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]]},
    {kind: 't' + kind, points: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]},
  ];
}
export function tiles(x0, x1, y0, y1, z) {
  const lines = [];
  for (let x = ceil(x0 + .05); x < x1 - .05; x++) lines.push({kind: 'g', open: true, points: [[x, y0, z], [x, y1, z]]});
  for (let y = ceil(y0 + .05); y < y1 - .05; y++) lines.push({kind: 'g', open: true, points: [[x0, y, z], [x1, y, z]]});
  return lines;
}
// Five steps climb toward +y against the face at yFace. The back step is drawn first.
export function flight(xc, yFace, z0, z1) {
  const faces = [];
  for (let i = 4; i >= 0; i--) faces.push(...box(xc - .38, xc + .38, yFace - .95 + i * .19, yFace - .95 + (i + 1) * .19, z0, z0 + (i + 1) * (z1 - z0) / 5, 's'));
  return faces;
}
// A cypress is a column of small blocks, widest a third of the way up, with a few lumps.
let seed = 7;
const jitter = () => ((seed = seed * 16807 % 2147483647) / 2147483647 - .5) * .06;
export const profiles = {
  tall: [.32, .46, .54, .56, .56, .54, .5, .46, .4, .34, .26, .18, .1],
  mid: [.3, .44, .5, .5, .47, .42, .36, .28, .2, .11],
  small: [.28, .4, .44, .42, .36, .26, .14],
};
export function cypress(x, y, z, size) {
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
// An arch faces -y at yFace: a front with an opening, the left side, the top and, through
// the opening, the inside of the right post.
export function arch(xc, yFace, z0) {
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
// The hatching and stone tones of the maze study.
export const stone = `<defs>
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
</style>`;
