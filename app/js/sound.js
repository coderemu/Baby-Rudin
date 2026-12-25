/* sound.js: every sound is made on the spot, there are no audio files.
   Sound.play(name) for the pieces, Sound.voice(who) for a few syllables when somebody starts to talk.
   Off when the player switches it off; quiet by design (peak about −20 dB). Buzz is the phone's small shake. */
(function (G) {
  'use strict';
  let ac = null; const on = () => G.Save && Save.opt('sound'), ctx = () => { try { ac = ac || new (G.AudioContext || G.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } };
  function tone(f, at, len, o = {}) { const a = ctx(); if (!a) return; const t = a.currentTime + at, w = a.createOscillator(), g = a.createGain(), lp = a.createBiquadFilter(); w.type = o.w || 'triangle'; w.frequency.setValueAtTime(f, t); if (o.to) w.frequency.exponentialRampToValueAtTime(o.to, t + len); lp.type = 'lowpass'; lp.frequency.value = o.lp || 3200; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(o.v || .09, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + len); w.connect(lp).connect(g).connect(a.destination); w.start(t); w.stop(t + len + .03); }
  function thud(at, len, o = {}) { const a = ctx(); if (!a) return; const n = Math.ceil(a.sampleRate * len), b = a.createBuffer(1, n, a.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; const s = a.createBufferSource(), g = a.createGain(), lp = a.createBiquadFilter(); s.buffer = b; lp.type = o.hp ? 'bandpass' : 'lowpass'; lp.frequency.value = o.f || 700; g.gain.value = o.v || .16; s.connect(lp).connect(g).connect(a.destination); s.start(a.currentTime + at); }
  const PLAY = {
    tap() { thud(0, .045, { f: 1500, v: .07 }); }, step() { thud(0, .06, { f: 900, v: .08 }); tone(330, 0, .05, { v: .03 }); },
    right() { tone(523, 0, .13); tone(784, .09, .22); tone(1047, .17, .28, { v: .05 }); }, wrong() { tone(208, 0, .2, { w: 'square', to: 139, lp: 620, v: .07 }); thud(.02, .16, { f: 260 }); },
    stone() { thud(0, .1, { f: 480, v: .24 }); tone(262, .02, .16, { v: .06 }); tone(392, .1, .2, { v: .06 }); }, crack() { thud(0, .22, { f: 1900, hp: 1, v: .16 }); thud(.12, .25, { f: 300, v: .2 }); },
    star(k = 0) { tone([659, 784, 988][k % 3], 0, .3, { v: .08 }); tone([1319, 1568, 1976][k % 3], .02, .22, { w: 'sine', v: .04 }); }, stamp() { thud(0, .12, { f: 340, v: .3 }); tone(147, 0, .12, { v: .1 }); },
    gate() { [392, 494, 587, 784].forEach((f, i) => tone(f, i * .11, .34, { v: .07 })); }, page() { thud(0, .09, { f: 2600, hp: 1, v: .05 }); }
  };
  // one pitch per character; the notes come from a five-note scale, so any order sounds friendly
  const PITCH = { emu: 392, any: 156, parcel: 440, orange: 523, crab: 587, snail: 262, beet: 220, jar: 659, postbox: 294, cloud: 494, domino: 349, slab: 196, camera: 698, worm: 554, fork: 880, kite: 740, rope: 330, mote: 988 }, SCALE = [1, 1.125, 1.25, 1.5, 1.667];
  G.Sound = {
    play(k, ...a) { if (on() && PLAY[k]) PLAY[k](...a); },
    voice(who, text) { if (!on() || !PITCH[who]) return; const n = Math.max(3, Math.min(7, Math.round(String(text || '').replace(/<[^>]+>/g, '').length / 14))); for (let i = 0; i < n; i++) tone(PITCH[who] * SCALE[Math.floor(Math.random() * 5)], i * .085, .07, { w: who === 'any' ? 'square' : 'triangle', lp: who === 'any' ? 700 : 2200, v: who === 'any' ? .035 : .045 }); },
    buzz(p) { try { if (G.Save && Save.opt('buzz') && navigator.vibrate) navigator.vibrate(p); } catch (e) { /* no shake on this device */ } },
    wake: ctx, NAMES: Object.keys(PLAY)
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
