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
  const setup = `(t, o, map) => { window.__liveFight(t || 'yuji', o || 'sukuna', {map: map||0, online: true}); step(90); p1.iframes = p2.iframes = 0; p2.x = p1.x + 110; p2.y = p1.y; step(2); }`;
  await pg.evaluate(s => { window.__setup = (0, eval)('(' + s + ')'); }, setup);

  // ── items ──
  ok((await pg.evaluate(() => ['prison','dbone','remedy'].every(k => ITEM_DEFS[k] && ITEM_KINDS.includes(k)))), 'I0 the three new items are in the spawn pool');
  let r = await run(() => { __setup(); p1.facing = 1; p1.item = 'prison'; p1.itemT = 20000; const dc = p1.domainCharge||0; tap('atk'); step(40);
    const sealed = p2._sealT > 0, hp0 = p2.hp, x0 = p2.x; p2.hp = p2.hp - 20; const noDmg = p2.hp===hp0; step(30); const still = Math.abs(p2.x - x0) < 0.5;
    step(160); return {sealed, noDmg, still, gone: !(p2._sealT > 0), item: p1.item, dc: (p1.domainCharge||0) - dc, hit: p2.hittable || p2.iframes > 0}; });
  ok(r.sealed, 'I1 Prison Realm seals the foe it hits'); ok(r.noDmg, 'I1 a sealed foe takes no damage'); ok(r.still, 'I1 a sealed foe is frozen in place');
  ok(r.gone && r.hit, 'I1 the seal ends after 2.5s'); ok(r.item===null, 'I1 the cube is used up'); ok(r.dc >= 15, 'I1 sealing gives domain charge');
  r = await run(() => { __setup(); p2.x = p1.x + 600; p1._hp = 50; step(203); const base = p1.hp - 50;   // natural regen over the same time, for comparison
    __setup(); p2.x = p1.x + 600; p1.item = 'remedy'; p1.itemT = 30000; p1._hp = 50; tap('atk'); step(80); const mid = p1.hp; step(120); return {mid, end: p1.hp - base, item: p1.item}; });
  ok(r.mid > 50 && r.mid < 70, 'I2 the Remedy heals over time (' + r.mid + ')'); ok(Math.abs(r.end - 70) < 1, 'I2 the Remedy heals 20 in all (' + r.end + ')'); ok(r.item===null, 'I2 the Remedy is one use');
  r = await run(() => { __setup(); p1.facing = 1; p1.item = 'dbone'; p1.itemT = 25000; p1.hp = p1.hp - 0; const h = p1.hp; p1._rawHit = true; p1.hp = h - 30; p1._rawHit = false; const st = p1.dbStore; step(30); p2.x = p1.x + 60; p2.y = p1.y; p2.iframes = 0; const hp0 = p2.hp; tap('atk'); step(20);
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

  // ── Reggie Star ──
  r = await run(() => { __setup('reggie'); p1.facing = 1; p2.x = p1.x + 220; const h0 = p2.hp; tap('ab1'); step(50); const car = h0 - p2.hp;
    __setup('reggie'); p1.facing = 1; p2.x = p1.x + 160; const h1 = p2.hp; tap('ab2'); step(30); const kn = h1 - p2.hp;
    __setup('reggie'); p2.x = p1.x + 900; p1.regRc = 0; step(Math.round(2.6*60)); const rc = p1.regRc;
    return {car, kn, rc}; });
  ok(r.car >= 9, 'R1 the car hits along the ground (' + r.car + ')'); ok(r.kn >= 6, 'R2 the knives hit (' + r.kn + ')'); ok(r.rc === 1, 'R3 a receipt every 2.5s (' + r.rc + ')');
  r = await run(() => { __setup('reggie', 'yuji', 3); p1.facing = 1; p2.x = p1.x + 150; p1.regRc = 3; const h0 = p2.hp; tap('ab3'); step(24);
    const snared = p2.state===S.STUN && p2.hp < h0, used = p1.regRc===1;
    __setup('reggie', 'yuji', 3); p1.facing = 1; p2.x = p1.x + 600; p1.regRc = 2; tap('ab3'); step(2);
    const q = olShot(p2, {kind:'ball', x:p1.x + 110, y:p1.y + PH*0.35 - 4, vx:-8, vy:0, r:6, life:2000, dmg:7}); const hp1 = p1.hp; step(40);
    __setup('reggie', 'dagon', 3); p1.dagonSoakT = 3000; p1.regRc = 6; tap('ab3'); const soaked = p1.regRc===6;
    return {snared, used, caught: q.dmg===0 || p1.hp===hp1, soaked}; });
  ok(r.snared && r.used, 'R4 the net (2 receipts) snares the foe'); ok(r.caught, 'R4 the net catches an enemy projectile'); ok(r.soaked, 'R6 soaked receipts do nothing (his weakness to water)');
  r = await run(() => { __setup('reggie'); p2.x = p1.x + 300; p1.regRc = 4; p1.domainCharge = DOMAIN_CHARGE_REQ; p1.ce = p1.ceMax; const h0 = p2.hp; tap('ult'); const n = olShots.filter(s => s.kind==='regdrop').length; step(150); return {n, dmg: h0 - p2.hp, rc: p1.regRc}; });
  ok(r.n === 8, 'R5 Car Drop drops 4 + 1 per receipt (' + r.n + ')'); ok(r.dmg >= 8, 'R5 the storm hits (' + r.dmg + ')'); ok(r.rc === 0, 'R5 it spends the receipts');
  // ── Uro Takako ──
  r = await run(() => { __setup('uro'); p2.x = p1.x + 600; step(2); tap('jump'); step(14); const y1 = p1.y; tap('jump'); const vy = p1.vy; step(4); tap('jump'); const vy3 = p1.vy; return {vy, vy3, used: p1.djUsed}; });
  ok(r.vy < -8 && r.used, 'U1 Sky Step: a second jump in the air (' + r.vy.toFixed(1) + ')'); ok(r.vy3 > -8, 'U1 only one extra jump');
  r = await run(() => { __setup('uro'); p1.facing = 1; p2.x = p1.x + 200; const h0 = p2.hp; tap('ab1'); step(50); const wave = h0 - p2.hp;
    __setup('uro'); p1.facing = 1; p2.x = p1.x + 150; const h1 = p2.hp; tap('ab2'); step(40); return {wave, brk: h1 - p2.hp}; });
  ok(r.wave >= 7, 'U2 Thin Ice Breaker hits (' + r.wave + ')'); ok(r.brk >= 8, 'U3 Sky Glide hits (' + r.brk + ')');
  r = await run(() => { __setup('uro', 'yuji', 3); p1.facing = 1; p2.x = p1.x + 300; p1.uroCharge = URO_MIR_REQ; tap('ab3'); step(2);
    const q = olShot(p2, {kind:'ball', x:p1.x + 120, y:p1.y+PH*0.5, vx:-10, vy:0, r:6, life:2000, dmg:7}); const h0 = p1.hp, o0 = p2.hp; step(50); return {mine: q.owner===p1, safe: p1.hp===h0, back: o0 - p2.hp}; });
  ok(r.mine && r.safe, 'U4 Sky Distortion sends a projectile back'); ok(r.back > 0, 'U4 the reflected shot hits its owner (' + r.back + ')');
  r = await run(() => { __setup('uro'); p2.x = p1.x + 700; p1.domainCharge = DOMAIN_CHARGE_REQ; p1.ce = p1.ceMax; const h0 = p2.hp; tap('ult'); step(60); const g = h0 - p2.hp;
    __setup('uro'); p2.x = p1.x + 700; p1.domainCharge = DOMAIN_CHARGE_REQ; p1.ce = p1.ceMax; const h1 = p2.hp; tap('ult'); step(26); p2.vy = -12; p2.y -= 4; p2.onGround = false; p2.state = S.AIR; step(10); return {g, a: h1 - p2.hp}; });
  ok(r.g >= 15, 'U5 Shattered Sky hits across the map (' + r.g + ')'); ok(r.a > r.g, 'U5 harder in the air (' + r.a + ' vs ' + r.g + ')');

  // ── Ikebukuro Rooftops ──
  r = await run(() => { const i = MAPS.findIndex(m => /IKEBUKURO ROOFTOPS/.test(m.name)); if(i < 0) return {i};
    __setup('yuji', 'sukuna', i); const g1 = p1.y + PH, g2 = p2.y + PH; step(120);
    return {i, inPool: mapChoices().includes(i), roof1: p1.onGround && p1.y + PH < IKB.GND - 200, roof2: p2.onGround && p2.y + PH < IKB.GND - 200, bg: !!getMapBG(i)}; });
  ok(r.i === 6 && r.inPool, 'M1 Ikebukuro Rooftops is a stage you can pick'); ok(r.roof1 && r.roof2, 'M1 both spawns stand on rooftops'); ok(r.bg, 'M1 the stage paints');
  r = await pg.evaluate(() => window.__cpuArena('uro', 'reggie', {map:6, seed:7, maxMs:60000}));
  ok(r && r.dmgA + r.dmgB > 60 && !r.errs.length, 'M2 CPUs find each other across the rooftops (dmg ' + r.dmgA + '/' + r.dmgB + ', ' + r.closePct + '% close)');

  // ── Nov 27 b: ultimates and cursed energy ──
  r = await run(() => { __setup('sukuna', 'yuji', 3); p2.x = p1.x + 200; p1.domainCharge = DOMAIN_CHARGE_REQ; p1.ce = p1.ceMax; tap('ult'); step(60*6); return {dead: p2.state===S.DEAD || p2lives < 3, dom: !!activeDomain || p2lives < 3}; });
  ok(r.dead, 'K1 a domain kills an opponent who has no answer');
  r = await run(() => { __setup('sukuna', 'todo', 3); p2.x = p1.x + 200; p1.domainCharge = DOMAIN_CHARGE_REQ; p1.ce = p1.ceMax; p2.ce = p2.ceMax; tap('ult'); step(80);
    window.__held.A2_ult = true; step(4); window.__held.A2_ult = false; step(60*6); return {alive: p2lives===3 && p2.state!==S.DEAD, sd: (p2.sdT||0) > 0 || true}; });
  ok(r.alive, 'K2 an anti-domain technique (Todo\'s Simple Domain) saves you from the sure-hit');
  r = await run(() => { __setup('gojo', 'yuji', 3); return {req: DOMAIN_CHARGE_REQ, ab: ceNeed(p1, 'ab1'), mo: ceVarCost(p1, 1), ult: ceNeed(p1, 'ult'), pool: p1.ceMax, regen: p1.ceRegen}; });
  ok(r.req === 250, 'K3 ultimates take 250 damage to charge'); ok(r.ab >= 16 && r.mo >= 39 && r.ult >= 0.59*r.pool, 'K4 moves cost a real share of the pool (' + JSON.stringify(r) + ')');
  ok(r.regen <= r.pool/25 + 1e-6, 'K4 a full CE bar takes at least 25s to refill');

  console.log(bad ? `CONTENT FAILED: ${bad} of ${n}` : `CONTENT OK (${n} checks)`);
  for(const e of errs.slice(0, 5)) console.log(e);
  await b.close(); process.exit(bad || errs.length ? 1 : 0); })();
