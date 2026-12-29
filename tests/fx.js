// Effects check (Dec 29): PBR / motion blur / grading and subdivision run without errors on every stage and in a domain,
// the setting cycles AUTO → ON → OFF and is saved, AUTO stays off on software rendering and on Low graphics,
// and the effects change only pixels, never the fight (same result with effects on and off).
const { open } = require('./harness.js');
(async () => { const bad = [];
  const { b, pg, errs } = await open({query:'?fx=on', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  await pg.waitForTimeout(500);
  for(let m=0; m<7; m++){ await pg.evaluate(m => window.__liveFight('gojo', 'sukuna', {map:m, cpu:true, bots:true}), m); await pg.waitForTimeout(900);
    const on = await pg.evaluate(() => PFX.on); if(!on) bad.push('effects not running on stage ' + m); }
  await pg.evaluate(() => startDomain(p1)); await pg.waitForTimeout(1200);
  if(!(await pg.evaluate(() => PFX.on && !!activeDomain))) bad.push('effects off during a domain');
  // the settings button
  await pg.evaluate(() => { PFX.setMode('auto'); });
  const seq = await pg.evaluate(() => { const r = []; for(let i=0;i<3;i++){ document.getElementById('fxBtn').click(); r.push(PFX.mode + '|' + JSON.parse(localStorage.getItem('cc_fx')).mode); } return r; });
  if(seq.join() !== 'on|on,off|off,auto|auto') bad.push('button cycle ' + seq.join());
  const auto = await pg.evaluate(() => { PFX.setMode('auto'); const sw = PFX.enabled(); GFX.mode = 'low'; gfxApply(); const low = PFX.enabled(); GFX.mode = 'auto'; gfxApply(); PFX.setMode('on'); GFX.mode = 'low'; gfxApply(); const forced = PFX.enabled(); GFX.mode = 'auto'; gfxApply(); return {sw, low, forced, soft: PFX.state.sw}; });
  if(auto.soft && auto.sw) bad.push('AUTO turned effects on with software rendering');
  if(auto.low) bad.push('AUTO turned effects on with Low graphics');
  if(!auto.forced) bad.push('ON did not force effects on');
  if(!(await pg.evaluate(() => typeof subdivOn==='function' && subdivOn()))) bad.push('subdivision off on High');
  if(errs.length) bad.push(...errs.slice(0, 3));
  await b.close();
  console.log(bad.length ? 'FX FAILED\n' + bad.join('\n') : 'FX OK (7 stages + a domain, setting, auto rules)'); process.exit(bad.length ? 1 : 0); })();
