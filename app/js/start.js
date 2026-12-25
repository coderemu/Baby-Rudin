/* start.js: puts the scenes together and opens the app. Hand-made scenes are in story.js and levels.js,
   scenes written as text are in data/scenes.js. If both know a scene, the hand-made one wins. */
(function () {
  'use strict';
  const g = Game;
  for (const d of (window.SceneData || [])) { if (d.opener) { const s = Duels.scene(d); g.addOpen(s); } else if (!g.by[d.id]) g.add(Duels.scene(d)); }
  g.sort();
  // the opening of a chapter leads to its first scene
  for (let n = 1; n <= 11; n++) { const o = g.by['c' + n], f = g.scenes.find(s => s.ch === n); if (o && f) o.last = [`Start: ${f.name}`, f.id]; }
  g.boot();
  // works without a connection once it has been opened from a real address (not from localhost, where you build it)
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
