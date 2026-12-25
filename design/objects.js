/* objects.js: every single object of props.js and places.js once, with the box it needs: name: [box, how to draw it].
   The design system page and tools/export.mjs read this list. */
(function (G) {
  'use strict';
  const P = G.Props, L = G.Places, one = e => e[3];
  G.Objects = {
    tree: [[-30, -79, 62, 94], () => P.tree(0, 0)], 'tree-with-oranges': [[-30, -79, 62, 94], () => P.tree(0, 0, 1, 'leaf', 'orange')], pine: [[-25, -65, 51, 78], () => P.pine(0, 0)], bush: [[-19, -23, 39, 34], () => P.bush(0, 0)], tuft: [[-6, -9, 12, 11], () => P.tuft(0, 0)],
    flower: [[-6, -15, 13, 17], () => P.flower(0, 0)], rock: [[-16, -15, 32, 24], () => P.rock(0, 0)], bed: [[-40, -38, 80, 58], () => P.bed(0, 0, 90)], cactus: [[-15, -43, 30, 51], () => one(L.cactus(0, 0))], hill: [[-57, -50, 114, 79], () => P.hill(0, 0, 50)],
    house: [[-48, -76, 96, 104], () => P.house(0, 0)], stall: [[-52, -92, 104, 119], () => P.stall(0, 0)], gate: [[-54, -100, 108, 128], () => P.gate(0, 0)], fence: [[-34, -37, 68, 55], () => P.fence(-40, 0, 40, 0)], lamp: [[-36, -103, 72, 122], () => P.lamp(0, 0)],
    milestone: [[-23, -42, 46, 55], () => P.milestone(0, 0, '1')], sign: [[-30, -75, 54, 85], () => P.sign(0, 0, [['√2', 'sun', 1], ['0', 'coral', -1]])], flag: [[-10, -43, 31, 49], () => one(L.flag(0, 0, 46, 'coral', '∀'))], cone: [[-14, -25, 27, 33], () => P.cone(0, 0)], barrier: [[-38, -51, 76, 71], () => P.barrier(0, 0)],
    pit: [[-41, -22, 81, 60], () => P.pit(0, 0)], slabs: [[-38, -41, 75, 60], () => P.slabs(0, 0)], crane: [[-28, -117, 96, 131], () => P.crane(0, 0)], crate: [[-20, -24, 40, 38], () => one(L.crate(0, 0, 'orange'))], pack: [[-32, -53, 64, 69], () => P.pack(0, 0)],
    weight: [[-36, -61, 72, 81], () => P.weight(0, 0)], parasol: [[-32, -78, 63, 92], () => P.parasol(0, 0)], boat: [[-33, -67, 66, 84], () => P.boat(0, 0)], balloon: [[-54, -169, 108, 183], () => P.balloon(0, 0)], letter: [[-26, -58, 54, 70], () => P.letter(0, 0, 0)],
    cloud: [[-30, -28, 63, 51], () => P.cloud(0, 0, 0, 1, 0)], drop: [[-6, -10, 11, 18], () => P.drop(0, 0, 0)], puddle: [[-21, -11, 41, 22], () => P.puddle(0, 0, 20)], moon: [[-35, -35, 69, 69], () => P.moon(0, 0, 0)], star: [[-7, -17, 15, 16], () => P.star(0, 0, 10)], fire: [[-61, -65, 121, 96], () => P.fire(0, 0)]
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
