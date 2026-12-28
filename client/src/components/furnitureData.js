// size [width, depth] in metres; parts are [width, height, depth, x, y, z, colour]
export const CATALOG = {
  Bed: {
    size: [1.5, 2],
    parts: [
      [1.5, 0.3, 2, 0, 0.15, 0, "#7c4a2d"],
      [1.42, 0.2, 1.9, 0, 0.4, 0.02, "#f8fafc"],
      [1.44, 0.06, 1.2, 0, 0.52, 0.36, "#64748b"],
      [0.55, 0.12, 0.35, -0.35, 0.56, -0.68, "#e2e8f0"],
      [0.55, 0.12, 0.35, 0.35, 0.56, -0.68, "#e2e8f0"],
      [1.5, 0.9, 0.1, 0, 0.45, -0.95, "#5b3420"],
    ],
  },
  Sofa: {
    size: [2, 0.9],
    parts: [
      [2, 0.4, 0.9, 0, 0.2, 0, "#3f6c75"],
      [2, 0.5, 0.22, 0, 0.65, -0.34, "#355b63"],
      [0.2, 0.25, 0.9, -0.9, 0.52, 0, "#355b63"],
      [0.2, 0.25, 0.9, 0.9, 0.52, 0, "#355b63"],
    ],
  },
  Table: {
    size: [1.2, 0.8],
    parts: [
      [1.2, 0.06, 0.8, 0, 0.75, 0, "#a16207"],
      ...[-0.52, 0.52].flatMap((x) =>
        [-0.32, 0.32].map((z) => [0.07, 0.72, 0.07, x, 0.36, z, "#713f12"]),
      ),
    ],
  },
  Chair: {
    size: [0.5, 0.5],
    parts: [
      [0.5, 0.06, 0.5, 0, 0.45, 0, "#b45309"],
      [0.5, 0.5, 0.06, 0, 0.72, -0.22, "#b45309"],
      ...[-0.2, 0.2].flatMap((x) =>
        [-0.2, 0.2].map((z) => [0.05, 0.42, 0.05, x, 0.21, z, "#713f12"]),
      ),
    ],
  },
  Wardrobe: {
    size: [1.5, 0.6],
    parts: [
      [1.5, 2, 0.6, 0, 1, 0, "#8b5e3c"],
      [0.02, 1.9, 0.01, 0, 1, 0.305, "#3f2a1a"],
    ],
  },
};

// floor rectangle [minX, minZ, maxX, maxZ] of an item
export const footprintOf = ({ type, x, z, turn, scale = 1 }) => {
  const [w, d] = CATALOG[type].size.map((v) => v * scale);
  const [a, b] = turn % 2 ? [d, w] : [w, d];
  return [x - a / 2, z - b / 2, x + a / 2, z + b / 2];
};

const hits = (item, solids) => {
  const [x1, z1, x2, z2] = footprintOf(item);
  return solids.some(([a, b, c, d]) => x1 < c && x2 > a && z1 < d && z2 > b);
};

const inside = (x, z, poly) =>
  poly.reduce((odd, [ax, az], i) => {
    const [bx, bz] = poly[(i + 1) % poly.length];
    const crosses =
      az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax;
    return crosses ? !odd : odd;
  }, false);

// first free place for a new item, trying the biggest room first
export function findSpot(type, rooms, solids) {
  const bounds = (p) =>
    [0, 1].flatMap((i) => [
      Math.min(...p.map((v) => v[i])),
      Math.max(...p.map((v) => v[i])),
    ]);
  const area = (p) => {
    const [a, b, c, d] = bounds(p);
    return (b - a) * (d - c);
  };
  for (const room of [...rooms].sort((a, b) => area(b) - area(a))) {
    const [x1, x2, z1, z2] = bounds(room);
    const spots = [];
    for (let x = x1; x <= x2; x += 0.25)
      for (let z = z1; z <= z2; z += 0.25) spots.push([x, z]);
    const far = ([x, z]) => Math.hypot(x - (x1 + x2) / 2, z - (z1 + z2) / 2);
    for (const [x, z] of spots.sort((a, b) => far(a) - far(b))) {
      const item = { type, x, z, turn: 0 };
      const [a, b, c, d] = footprintOf(item);
      const fits = [
        [a, b],
        [c, b],
        [c, d],
        [a, d],
      ].every(([px, pz]) => inside(px, pz, room));
      if (fits && !hits(item, solids)) return item;
    }
  }
  return null;
}
