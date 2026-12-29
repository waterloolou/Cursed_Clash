// Effects screenshots: node fxshot.js OUTDIR [fx=on|off]   every stage mid-fight, plus two domains
const fs = require('fs'), path = require('path'); const { open } = require('./harness.js');
(async () => { const out = path.resolve(process.argv[2] || 'fxshots'), fx = process.argv[3] || 'on'; fs.mkdirSync(out, {recursive:true});
  const { b, pg, errs } = await open({viewport:{width:1280, height:720}, query:'?fx=' + fx, args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  await pg.waitForTimeout(600);
  const types = await pg.evaluate(() => CHARACTERS.map(c => c.type));
  for(let m=0; m<7; m++){ const a = types[(m*4) % types.length], o = types[(m*4 + 9) % types.length];
    await pg.evaluate(([a, o, m]) => window.__liveFight(a, o, {map:m, cpu:true, bots:true}), [a, o, m]);
    await pg.waitForTimeout(4200); await pg.screenshot({path: path.join(out, `map${m}_${fx}.png`)}); }
  const st = await pg.evaluate(() => ({on:PFX.on, ok:PFX.state.ok, why:PFX.state.why, r:PFX.state.renderer, ms:PFX.state.ms}));
  console.log(JSON.stringify(st), 'errors:', errs.length, errs.slice(0, 4)); await b.close(); })();
