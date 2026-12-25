/* icons.js: every icon of the app, in one place. Icon('go') gives the SVG as text.
   Drawn on 24 × 24 with one round line. The CSS sets its weight: 2.9 on buttons, 2.3 in the bar at the bottom,
   4 in the tick and the cross. Three icons are filled shapes: star, foot, and the clouds in pictures.js.
   In a page, <button data-ico="close"> is filled in by Icon.fill(). */
(function (G) {
  'use strict';
  const ALL = {
    // moving
    close: ['<path d="M6 6l12 12M18 6L6 18"/>', 'Leave a scene, close a card'],
    prev: ['<path d="M15 5l-7 7 7 7"/>', 'One step back inside a scene'],
    back: ['<path d="M19 12H6M11.500 6l-6 6 6 6"/>', 'Up, from a chapter to the map'],
    go: ['<path d="M5 12h13M12.500 6l6 6-6 6"/>', 'Open what this tile shows'],
    again: ['<path d="M5 12a7 7 0 1 0 2.200-5.100M7 3v4.200h4.200"/>', 'Play this scene again'],
    hint: ['<path d="M9 17.500h6M10 21h4M8.500 14.500C6.500 13 5.500 11.200 5.500 9a6.500 6.500 0 0 1 13 0c0 2.200-1 4-3 5.500z"/>', 'Show the hint. It costs nothing'],
    // judging
    yes: ['<path d="M5 13l5 5L19.500 7"/>', 'Right, on the verdict green'],
    no: ['<path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/>', 'Wrong, on the verdict red'],
    // the bar at the bottom
    map: ['<path d="M12 3v18M12 5h6.500l2 2-2 2H12M12 10.500H5.500l-2 2 2 2H12M9 21h6"/>', 'The map, all chapters'],
    notebook: ['<path d="M6 3.500h11.500a1.500 1.500 0 0 1 1.500 1.500v14a1.500 1.500 0 0 1-1.500 1.500H6zM6 3.500v17M3.500 8H6M3.500 12H6M3.500 16H6M10 9h5M10 13h5"/>', 'Any’s notebook'],
    cards: ['<path d="M8 6.500h10.500a1.500 1.500 0 0 1 1.500 1.500v11a1.500 1.500 0 0 1-1.500 1.500H9.500A1.500 1.500 0 0 1 8 19zM15 3.500H5.500A1.500 1.500 0 0 0 4 5v11"/>', 'Your cards'],
    settings: ['<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.300"/><circle cx="9" cy="17" r="2.300"/>', 'Sound, motion, saving'],
    // filled shapes
    star: ['<path d="M12 3l2.700 5.900 6.300.8-4.600 4.400 1.200 6.300L12 17.300 6.400 20.400l1.200-6.300L3 9.700l6.300-.8z"/>', 'A star you earned, or could have', 1],
    foot: ['<path d="M9.500 3c2.300 0 3.500 2.300 3.500 5s-.8 4-.8 5.500c0 2 .9 2.700.9 4.500A3.300 3.300 0 0 1 9.700 21C7.500 21 6.500 19.500 6.500 17.500c0-3-1.500-5-1.500-8.500S7 3 9.500 3z"/><circle cx="16.500" cy="6" r="1.900"/><circle cx="18.600" cy="9.600" r="1.500"/><circle cx="19" cy="13.200" r="1.300"/>', 'A day with a walk', 1]
  };
  const Icon = G.Icon = (n, cls = '') => `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 24 24" aria-hidden="true">${ALL[n][0]}</svg>`;
  Icon.ALL = ALL; Icon.fill = (root = document) => root.querySelectorAll('[data-ico]').forEach(b => { if (!b.firstElementChild) b.innerHTML = Icon(b.dataset.ico); });
})(typeof globalThis !== 'undefined' ? globalThis : this);
