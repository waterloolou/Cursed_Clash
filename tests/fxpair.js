// Same frame with effects off and on, every stage: node fxpair.js OUTDIR
const fs = require('fs'), path = require('path'); const { open } = require('./harness.js');
(async () => { const out = path.resolve(process.argv[2] || 'fxpair'); fs.mkdirSync(out, {recursive:true});
  const { b, pg, errs } = await open({viewport:{width:1280, height:720}, query:'?fx=on', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  await pg.waitForTimeout(500);
  const types = await pg.evaluate(() => CHARACTERS.map(c => c.type));
  for(let m=0; m<7; m++){ const a = types[(m*4) % types.length], o = types[(m*4 + 9) % types.length];
    await pg.evaluate(([a, o, m]) => window.__liveFight(a, o, {map:m}), [a, o, m]);
    await pg.waitForTimeout(1500);
    await pg.evaluate(() => { timeScale = 0; });
    for(const mode of ['off', 'on']){ await pg.evaluate(md => { PFX.setMode(md); }, mode); await pg.waitForTimeout(250); await pg.screenshot({path: path.join(out, `m${m}_${mode}.png`)}); }
    await pg.evaluate(() => { timeScale = 1; }); }
  console.log('errors', errs.length, errs.slice(0, 3)); await b.close(); })();
