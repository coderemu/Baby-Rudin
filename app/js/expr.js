/* expr.js: small, safe formulas for figures and duels.
   Expr.fn('n^2*x*(1-x^2)^n', ['n', 'x']) gives a plain function of n and x. No eval, no access to the page.
   It knows + − * / ^, comparisons, the constants pi and e_, the functions in FN, if(test, a, b)
   and sum(k, from, to, term). A variable that is not in the list is an error, so typing mistakes show up in the tests. */
(function (G) {
  'use strict';
  const fact = n => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
  const FN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, atan: Math.atan, exp: Math.exp, ln: Math.log, sqrt: Math.sqrt, abs: Math.abs, floor: Math.floor, ceil: Math.ceil, round: Math.round, sign: Math.sign, min: Math.min, max: Math.max, mod: (a, b) => a - b * Math.floor(a / b), fact, step: x => (x > 0 ? 1 : 0) };
  const CONST = { pi: Math.PI, e_: Math.E, inf: Infinity };
  const PREC = { '<': 1, '>': 1, '<=': 1, '>=': 1, '=': 1, '+': 2, '-': 2, '*': 3, '/': 3, '^': 5 };
  const OP = { '<': (a, b) => +(a < b), '>': (a, b) => +(a > b), '<=': (a, b) => +(a <= b), '>=': (a, b) => +(a >= b), '=': (a, b) => +(a === b), '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => a / b, '^': (a, b) => Math.pow(a, b) };

  function parse(src, vars) {
    const tok = String(src).replace(/[−–]/g, '-').replace(/·|×/g, '*').match(/\d*\.\d+|\d+\.?|[a-zA-Z_]\w*|<=|>=|[-+*/^(),<>=]/g) || [];
    let i = 0; const scope = new Set(vars);
    const fail = m => { throw new Error(`Formula "${src}": ${m}`); };
    const need = t => { if (tok[i] !== t) fail(`expected ${t}, found ${tok[i] || 'the end'}`); i++; };
    function atom() {
      const t = tok[i++];
      if (t === undefined) fail('it stops too early');
      if (/^[\d.]/.test(t)) { const v = parseFloat(t); return () => v; }
      if (t === '(') { const a = bin(1); need(')'); return a; }
      if (t === '-') { const a = bin(4); return m => -a(m); }
      if (t === '+') return bin(4);
      if (t === 'sum') { need('('); const k = tok[i++]; need(','); const a = bin(1); need(','); const b = bin(1); need(','); const had = scope.has(k); scope.add(k); const f = bin(1); if (!had) scope.delete(k); need(')'); return m => { let s = 0; const e = Object.create(m), z = b(m); for (let j = a(m); j <= z; j++) { e[k] = j; s += f(e); } return s; }; }
      if (t === 'if') { need('('); const c = bin(1); need(','); const a = bin(1); need(','); const b = bin(1); need(')'); return m => (c(m) ? a(m) : b(m)); }
      if (FN[t] && tok[i] === '(') { i++; const args = [bin(1)]; while (tok[i] === ',') { i++; args.push(bin(1)); } need(')'); const f = FN[t]; return args.length === 1 ? m => f(args[0](m)) : m => f(...args.map(a => a(m))); }
      if (scope.has(t)) return m => m[t];
      if (t in CONST) { const v = CONST[t]; return () => v; }
      return fail(`unknown name ${t}`);
    }
    function bin(p) {
      let a = atom();
      while (tok[i] in PREC && PREC[tok[i]] >= p) { const o = tok[i++], q = PREC[o], b = bin(o === '^' ? q : q + 1), l = a, f = OP[o]; a = m => f(l(m), b(m)); }
      return a;
    }
    const out = bin(1); if (i < tok.length) fail(`left over: ${tok.slice(i).join(' ')}`); return out;
  }
  const memo = new Map();
  function fn(src, vars = ['x']) {
    const key = src + '|' + vars; if (memo.has(key)) return memo.get(key);
    const f = parse(src, vars), out = (...a) => { const m = {}; vars.forEach((v, k) => { m[v] = a[k]; }); return f(m); }; memo.set(key, out); return out;
  }
  G.Expr = { fn, val: s => fn(s, [])() };
})(typeof globalThis !== 'undefined' ? globalThis : this);
