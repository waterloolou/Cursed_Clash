// Direct3D (every Windows PC) rejects vec constructors that mix whole numbers and decimals, e.g. vec3(0,0,-sign(x)): the 3D view goes white.
const fs = require('fs'), path = require('path'), bad = [];
for(const f of ['index.html', 'r3d_people.js', 'r3d_stage.js', 'r3d_fx.js', 'c3d_view.js', 'c3d_city.js', 'c3d_fx.js']) fs.readFileSync(path.join(__dirname, '..', f), 'utf8').split('\n').forEach((l, n) => {
  for(const m of l.matchAll(/(?<![\w.])vec[234]\(/g)){ let d = 0, i = m.index + m[0].length, a = '', args = []; for(;i<l.length;i++){ const c = l[i]; if(c===')' && !d) break; if('(['.includes(c)) d++; if(')]'.includes(c)) d--; if(c===',' && !d){ args.push(a); a = ''; } else a += c; } args.push(a); if(args.some(x => /^\s*-?\d+\s*$/.test(x))) bad.push(`${f}:${n+1} ${m[0]}${args.join()})`); } });
console.log(bad.length ? 'GLSL FAILED: whole numbers in vec()\n' + bad.join('\n') : 'GLSL OK'); process.exit(bad.length ? 1 : 0);
