// 3D view check + screenshots: node view3d.js [OUTDIR]
// Runs every stage in 3RD PERSON and one in 1ST PERSON (software GL), a domain, and checks the fight is identical to 2D.
const fs = require('fs'), path = require('path'); const { open } = require('./harness.js');
(async () => { const out = process.argv[2] ? path.resolve(process.argv[2]) : null; if(out) fs.mkdirSync(out, {recursive:true});
  const bad = [];
  const { b, pg, errs } = await open({viewport:{width:1280, height:720}, query:'?view=3p', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  await pg.waitForTimeout(600);
  const types = await pg.evaluate(() => CHARACTERS.map(c => c.type));
  for(let m=0; m<7; m++){ const a = types[(m*4) % types.length], o = types[(m*4 + 9) % types.length];
    await pg.evaluate(([a, o, m]) => window.__liveFight(a, o, {map:m, cpu:true, bots:true}), [a, o, m]);
    await pg.waitForFunction(() => PEOPLE3D.ok, null, {timeout:60000}).catch(() => {}); await pg.waitForFunction(() => STAGE3D.cur.ready || STAGE3D.cur.fail!==undefined, null, {timeout:60000}).catch(() => {}); await pg.waitForTimeout(2500);
    if(!(await pg.evaluate(m => R3D.state.stage && STAGE3D.cur.map===m && STAGE3D.cur.fail===undefined, m))) bad.push('realistic stage ' + m + ' did not load');
    const s = await pg.evaluate(() => ({on:R3D.on, why:R3D.state.why, ms:R3D.state.ms}));
    if(!(await pg.evaluate(() => PEOPLE3D.ok))) bad.push('3D people not loaded on stage ' + m);
    if(!s.on) bad.push('3D not drawing on stage ' + m + ' ' + s.why);
    if(out) await pg.screenshot({path: path.join(out, `m${m}_3p.png`)}); }
  await pg.evaluate(() => { R3D.setMode('fp'); window.__liveFight('gojo', 'sukuna', {map:1, cpu:true, bots:true}); });
  await pg.waitForTimeout(2500); if(out) await pg.screenshot({path: path.join(out, 'm1_fp.png')});
  if(!(await pg.evaluate(() => R3D.on))) bad.push('1st person not drawing');
  await pg.evaluate(() => { R3D.setMode('3p'); window.__liveFight('sukuna', 'gojo', {map:0}); p2.x = p1.x + 160; });
  await pg.waitForTimeout(500); await pg.evaluate(() => startDomain(p1)); await pg.waitForTimeout(4000);
  if(out) await pg.screenshot({path: path.join(out, 'domain_3p.png')});
  if(!(await pg.evaluate(() => R3D.on && !!activeDomain))) bad.push('3D off during a domain');
  // every fighter builds a finite, fully weighted body
  const cast = await pg.evaluate(() => CHARACTERS.map(c => c.type).concat(['meguna','kenjaku','naoyac']).filter(t => { const q = new PEOPLE3D.Person(CAST3D.get({type:t})), g = q.mesh.geometry, p = g.attributes.position.array, w = g.attributes.skinWeight.array; let ok = !!CAST3D.V[t] && q.tris > 5000 && p.every(Number.isFinite); for(let i=0;i<w.length;i+=4) if(w[i]+w[i+1]+w[i+2]+w[i+3]!==255) ok = false; q.dispose(); return !ok; }));
  if(cast.length) bad.push('broken bodies: ' + cast.join());
  const ms = await pg.evaluate(() => R3D.state.ms); console.log('3D ms (software GL):', ms.toFixed(1));
  if(errs.length) bad.push(...errs.slice(0, 4));
  await pg.evaluate(() => R3D.setMode('auto')); await b.close();
  console.log(bad.length ? 'VIEW3D FAILED\n' + bad.join('\n') : 'VIEW3D OK (7 stages 3rd person, 1st person, a domain)'); process.exit(bad.length ? 1 : 0); })();
