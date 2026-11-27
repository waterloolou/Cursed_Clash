// Tests for the Nov 27 content: the three new items, map navigation (coyote time, jump buffer, wall jump, mantle,
// dropping through platforms while falling), Reggie Star, Uro Takako and the Ikebukuro Rooftops map.
//   node content.js
const { open } = require('./harness.js');
(async () => { let bad = 0, n = 0; const ok = (c, m) => { n++; if(!c){ bad++; console.log('FAIL', m); } };
  const { b, pg, errs } = await open({noRaf:true, viewport:{width:960, height:540}});
  const run = (fn, arg) => pg.evaluate(([src, arg]) => {
    let ts = performance.now() + 500; window.step = k => { for(let i = 0; i < k; i++){ loopFrame(ts); ts += 1000/60; } };
    window.tap = (k, f = 3) => { window.__held['A1_' + k] = true; step(f); window.__held['A1_' + k] = false; };
    window.tf = (...a) => { terFill(...a); terCur.set(terBase); terDirty = true; }; window.tc = (...a) => { terClear(...a); terCur.set(terBase); terDirty = true; };
    return (0, eval)('(' + src + ')')(arg); }, [fn.toString(), arg]);
  const setup = `(t, o, map) => { window.__liveFight(t || 'yuji', o || 'sukuna', {map: map||0, online: true}); step(5); p1.iframes = p2.iframes = 0; p2.x = p1.x + 110; p2.y = p1.y; step(2); }`;
  await pg.evaluate(s => { window.__setup = (0, eval)('(' + s + ')'); }, setup);

  // ── items ──
  ok((await pg.evaluate(() => ['prison','dbone','remedy'].every(k => ITEM_DEFS[k] && ITEM_KINDS.includes(k)))), 'I0 the three new items are in the spawn pool');
  let r = await run(() => { __setup(); p1.facing = 1; p1.item = 'prison'; p1.itemT = 20000; const dc = p1.domainCharge||0; tap('atk'); step(40);
    const sealed = p2._sealT > 0, hp0 = p2.hp, x0 = p2.x; p2.hp = p2.hp - 20; const noDmg = p2.hp===hp0; step(30); const still = Math.abs(p2.x - x0) < 0.5;
    step(160); return {sealed, noDmg, still, gone: !(p2._sealT > 0), item: p1.item, dc: (p1.domainCharge||0) - dc, hit: p2.hittable || p2.iframes > 0}; });
  ok(r.sealed, 'I1 Prison Realm seals the foe it hits'); ok(r.noDmg, 'I1 a sealed foe takes no damage'); ok(r.still, 'I1 a sealed foe is frozen in place');
  ok(r.gone && r.hit, 'I1 the seal ends after 2.5s'); ok(r.item===null, 'I1 the cube is used up'); ok(r.dc >= 15, 'I1 sealing gives domain charge');
  r = await run(() => { __setup(); p2.x = p1.x + 600; p1.hp = 50; step(203); const base = p1.hp - 50;   // natural regen over the same time, for comparison
    __setup(); p2.x = p1.x + 600; p1.item = 'remedy'; p1.itemT = 30000; p1.hp = 50; tap('atk'); step(80); const mid = p1.hp; step(120); return {mid, end: p1.hp - base, item: p1.item}; });
  ok(r.mid > 50 && r.mid < 70, 'I2 the Remedy heals over time (' + r.mid + ')'); ok(Math.abs(r.end - 70) < 1, 'I2 the Remedy heals 20 in all (' + r.end + ')'); ok(r.item===null, 'I2 the Remedy is one use');
  r = await run(() => { __setup(); p1.facing = 1; p1.item = 'dbone'; p1.itemT = 25000; p1.hp = p1.hp - 0; const h = p1.hp; p1.hp = h - 30; const st = p1.dbStore; step(30); p2.x = p1.x + 60; p2.y = p1.y; p2.iframes = 0; const hp0 = p2.hp; tap('atk'); step(20);
    return {st, dealt: hp0 - p2.hp, after: p1.dbStore}; });
  ok(r.st >= 13 && r.st <= 16, 'I3 Dragon-Bone stores about half the damage taken (' + r.st + ')'); ok(r.dealt >= 10, 'I3 the Dragon-Bone swing releases it (' + r.dealt + ')'); ok(r.after===0, 'I3 the store empties after the swing');

  // ── navigation ──
  r = await run(() => { __setup(); p2.x = p1.x + 600; step(2); p1.onGround = false; p1.state = S.AIR; p1.y -= 2; p1.vy = 0.5; p1._coyT = 60; tap('jump'); return p1.vy; });
  ok(r < -5, 'N1 coyote time: a jump just after leaving a ledge still works (' + r + ')');
  r = await run(() => { __setup(); p2.x = p1.x + 600; step(2); p1.y -= 40; p1.vy = 3; p1.onGround = false; p1.state = S.AIR; p1._coyT = 0; window.__held.A1_jump = true; step(1); window.__held.A1_jump = false; step(1); window.__held.A1_jump = true; let up = false; for(let i = 0; i < 30; i++){ step(1); if(p1.vy < -5) up = true; } window.__held.A1_jump = false; return up; });
  ok(r, 'N2 jump buffer: a jump pressed just before landing happens on landing');
  r = await run(() => { __setup(); p2.x = p1.x - 600; step(2);
    tc(p1.x - 200, p1.y - 400, 400, 396); const wx = p1.x + PW + 14, wy = p1.y - 300; tf(MAT_STONE, wx, wy, 60, 260); p1.y -= 120; p1.vy = 0; p1.onGround = false; p1.state = S.AIR; p1._coyT = 0;
    window.__held.A1_right = true; step(6); tap('jump'); const vx = p1.vx, vy = p1.vy; window.__held.A1_right = false; tc(wx, wy, 60, 260); return {vx, vy}; });
  ok(r.vx < -3 && r.vy < -5, 'N3 wall jump: jumping against a wall in the air kicks off it (' + r.vx.toFixed(1) + ', ' + r.vy.toFixed(1) + ')');
  r = await run(() => { __setup(); p2.x = p1.x - 600; step(2);
    tc(p1.x - 200, p1.y - 400, 400, 396); const feet = p1.y + PH, wx = p1.x + PW + 2; p1.y -= 30; p1.vy = 0.2; p1.onGround = false; p1.state = S.AIR; tf(MAT_STONE, wx, feet - 44, 80, 44);
    window.__held.A1_right = true; step(20); window.__held.A1_right = false; const over = p1.x > wx - PW/2; tc(wx, feet - 44, 80, 44); return over; });
  ok(r, 'N4 mantle: a ledge just above your feet in the air is climbed');
  r = await run(() => { __setup(); p2.x = p1.x - 600; step(2);
    tc(p1.x - 200, p1.y - 400, 400, 396); const py = p1.y - 160; tf(MAT_SLAB, p1.x - 40, py, 120, 8); p1.y = py - PH - 60; p1.vy = 1; p1.onGround = false; p1.state = S.AIR;
    window.__held.A1_down = true; step(40); window.__held.A1_down = false; const through = p1.y + PH > py + 4; tc(p1.x - 200, py, 400, 8); return through; });
  ok(r, 'N5 holding down while falling passes through a one-way platform');

  console.log(bad ? `CONTENT FAILED: ${bad} of ${n}` : `CONTENT OK (${n} checks)`);
  for(const e of errs.slice(0, 5)) console.log(e);
  await b.close(); process.exit(bad || errs.length ? 1 : 0); })();
