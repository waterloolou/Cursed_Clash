// Effects during a domain and a fast dash: node fxdomain.js OUTDIR
const fs = require('fs'), path = require('path'); const { open } = require('./harness.js');
(async () => { const out = path.resolve(process.argv[2] || 'fxdom'); fs.mkdirSync(out, {recursive:true});
  const { b, pg, errs } = await open({viewport:{width:1280, height:720}, query:'?fx=on', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  await pg.waitForTimeout(500);
  for(const t of ['sukuna', 'gojo']){
    await pg.evaluate(t => { window.__liveFight(t, t==='gojo' ? 'sukuna' : 'gojo', {map:0}); p2.x = p1.x + 160; }, t);
    await pg.waitForTimeout(300);
    await pg.evaluate(() => { try{ startDomain(p1); }catch(e){ console.log(e.message); } });

    await pg.waitForTimeout(2600);
    const d = await pg.evaluate(() => activeDomain && activeDomain.type);
    await pg.screenshot({path: path.join(out, `dom_${t}_${d}.png`)}); console.log(t, d); }
  // motion: dash with the camera following
  await pg.evaluate(() => { window.__liveFight('gojo', 'sukuna', {map:6}); });
  await pg.waitForTimeout(900);
  await pg.evaluate(() => { window.__held['A1_right'] = true; window.__held['A1_dash'] = true; });
  await pg.waitForTimeout(120); await pg.screenshot({path: path.join(out, 'dash.png')});
  console.log('errors', errs.length, errs.slice(0, 3)); await b.close(); })();
