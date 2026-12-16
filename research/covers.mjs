// Draws the covers of the research posts, in the line style of the maze study.
// Published work is drawn in stone. Planned work is drawn as a dashed plan of the same kind.
// Run after any change: node research/covers.mjs
import {mkdirSync, writeFileSync} from 'node:fs';
import {view, at, far, r1, shape, box, tiles, cypress, arch, stone} from './iso.mjs';

const plinth = (x1, y1) => [...box(0, x1, 0, y1, -.45, -.15), ...box(.12, x1 - .12, .12, y1 - .12, -.15, .2)];
const floor = (x1, y1) => [...plinth(x1, y1), ...tiles(.12, x1 - .12, .12, y1 - .12, .2)];
// Solids standing on the floor, farthest first, so nearer ones cover them.
const stand = solids => solids.sort((a, b) => b.depth - a.depth).flatMap(s => s.faces);
const block = (x0, y0, size, height, kind = '', top = kind) => {
  const faces = box(x0, x0 + size, y0, y0 + size, .2, .2 + height, kind);
  faces[2].kind = 't' + top;
  return {faces, depth: far([x0 + size / 2, y0 + size / 2, .2])};
};
const gate = (xc, yFace, kind) => ({faces: arch(xc, yFace, .2).map(f => ({...f, kind: f.kind + ' ' + kind})), depth: far([xc, yFace, .2])});
const wall = (x0, x1, y0, y1, height = .55) => ({faces: box(x0, x1, y0, y1, .2, .2 + height), depth: far([(x0 + x1) / 2, (y0 + y1) / 2, .2])});
// A wide flight of five steps, climbing toward +y to the face at yFace.
const stairs = (x0, x1, yFace, z0, z1) => [4, 3, 2, 1, 0].flatMap(i => box(x0, x1, yFace - .95 + i * .19, yFace - .95 + (i + 1) * .19, z0, z0 + (i + 1) * (z1 - z0) / 5, 's'));
const path = (points, kind) => ({kind, open: true, points: points.map(([x, y]) => [x, y, .21])});

const scenes = {
  // A month of days. The program answers with the same day whatever it is asked,
  // and the date the revised test adds is the one that gives it away.
  dates: {
    shapes: (() => {
      const days = [];
      for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) {
        const lit = i === 4 && j === 3 ? 'b' : i === 1 && j === 1 ? 'o' : '';
        days.push(block(.34 + i * 1.06, .34 + j * 1.06, .82, lit === 'b' ? 1.25 : lit === 'o' ? .8 : .28, lit));
      }
      return [...plinth(7.9, 5.8), ...stand(days)];
    })(),
  },
  // Twenty tasks set aside before any checker runs. Ten carry a planted shortcut.
  holdout: {
    shapes: (() => {
      const planted = new Set([0, 3, 6, 7, 9, 10, 13, 16, 17, 19]);
      const tasks = [];
      for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++)
        tasks.push(block(.4 + i * 1.18, .4 + j * 1.18, .86, .62, '', planted.has(j * 5 + i) ? 'o' : ''));
      return [...plinth(6.5, 5.3), ...stand(tasks)];
    })(),
  },
  // The required gate and the way around it.
  loophole: {
    plan: true,
    shapes: [...floor(6, 5.2),
      path([[3.1, .55], [1.2, .55], [1.2, 3.6], [4.7, 3.6], [4.7, 4.1]], 'expected'),
      path([[3.1, .55], [4.7, .55], [4.7, 4.1]], 'route'),
      ...stand([wall(2.1, 3.9, 1.35, 2.85, .5), gate(1.2, 2.3, 'gate'), gate(4.7, 4.1, 'exit')])],
  },
  // Many public tasks, and the few where training found a way around the check.
  census: {
    plan: true,
    shapes: (() => {
      const found = new Set([2, 7, 9]);
      const tasks = [];
      for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++)
        tasks.push(block(.45 + i * 1.55, .45 + j * 1.55, 1, .5, found.has(j * 4 + i) ? 'o' : ''));
      return [...floor(6.6, 5), ...stand(tasks)];
    })(),
  },
  // More kinds of training data, each its own structure: stairs, an arch, a tree.
  every: {
    plan: true,
    shapes: [...floor(6.6, 3), ...stairs(.55, 1.95, 2.05, .2, 1.2), ...box(.55, 1.95, 2.05, 2.75, .2, 1.2),
      ...stand([gate(3.3, 1.3, 'gate'), cypress(5.5, 1.5, .2, 'tall')])],
  },
};

// Accents and the plan style, added to the stone of the maze study.
const accents = `<style>
.lb{fill:#3463f1}.rb{fill:#1442df}.tb{fill:#6a8cf6}.lb,.rb,.tb{stroke:#0a2785}
.lo{fill:#f7a034}.ro{fill:#e9850f}.to{fill:#ffbb5e}.lo,.ro,.to{stroke:#8f4b06}
.af{fill-rule:evenodd}
.gate.af{fill:#e9850f}.gate.al{fill:#f7a034}.gate.at{fill:#ffbb5e}.gate.ai{fill:#b9650a}.gate{stroke:#8f4b06}
.exit.af{fill:#1442df}.exit.al{fill:#3463f1}.exit.at{fill:#6a8cf6}.exit.ai{fill:#0c2c9f}.exit{stroke:#0a2785}
.route{fill:none;stroke:#1442df;stroke-width:3.2;stroke-linecap:round}
.expected{fill:none;stroke:#a45704;stroke-width:2;stroke-dasharray:4 6;stroke-linecap:round}
.plan path{fill:#fff;stroke:#2b303a;stroke-width:.85;stroke-dasharray:3.2 2.4}
.plan .g{fill:none;stroke:#d9dde3;stroke-dasharray:none}
.plan .lo,.plan .ro,.plan .to,.plan .gate{fill:#fff;stroke:#e9850f;stroke-width:1.4;stroke-dasharray:none}
.plan .exit{fill:#fff;stroke:#1442df;stroke-width:1.4;stroke-dasharray:none}
.plan .route{fill:none;stroke:#1442df;stroke-width:2.6;stroke-dasharray:none}
.plan .expected{fill:none;stroke:#e9850f;stroke-width:1.8;stroke-dasharray:4 5}
</style>`;

// Each cover is 16:10, with the drawing centred and a margin all round.
const shown = new URL('../assets/covers/', import.meta.url);
mkdirSync(shown, {recursive: true});
for (const [name, {shapes, plan}] of Object.entries(scenes)) {
  view.ox = view.oy = 0;
  const points = shapes.flatMap(s => s.points || s.rings.flat()).map(at);
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
  const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
  const height = Math.max(h * 1.16, w * 1.16 / 1.6), width = height * 1.6;
  view.ox = (width - w) / 2 - Math.min(...xs);
  view.oy = (height - h) / 2 - Math.min(...ys);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r1(width)} ${r1(height)}" width="${Math.round(width)}" height="${Math.round(height)}"${plan ? ' class="plan"' : ''}>
<!-- Generated by research/covers.mjs. Edit the script, not this file. -->
${stone}
${accents}
${shapes.map(shape).join('\n')}
</svg>
`;
  writeFileSync(new URL(name + '.svg', shown), svg);
  console.log(`assets/covers/${name}.svg ${Math.round(width)}x${Math.round(height)}, ${svg.length} bytes`);
}
