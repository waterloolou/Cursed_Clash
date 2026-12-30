// Bakes stage3d/p_*.js: Poly Haven props (CC0) simplified, joined and packed as small GLBs that also load from file://
// Usage: node bake_props.mjs POLYHAVEN_DIR OUT_DIR   (needs @gltf-transform/core, functions, extensions, meshoptimizer, sharp)
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, flatten, join, weld, simplify, textureCompress, quantize, prune } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer'; import sharp from 'sharp'; import fs from 'fs'; import path from 'path';
const [IN, OUT] = process.argv.slice(2), io = new NodeIO().registerExtensions(ALL_EXTENSIONS); await MeshoptSimplifier.ready;
// name: [target triangles, texture size, node filter]
const P = {street_lamp_01:[6000,512], covered_car:[9000,1024], fire_hydrant:[5000,512,/^fire_hydrant(?!_aged)/], utility_box_01:[1800,512], metal_trash_can:[3000,512,/^metal_trash_can(?!_rust)/], trashbag:[2000,512], mounted_fluorescent_lights:[800,256,/_a$/],
  modular_street_seating:[7000,512], exterior_aircon_unit:[4000,512], modular_airduct_rectangular_01:[7000,512], concrete_road_barrier:[1800,1024], security_camera_01:[1500,256], WetFloorSign_01:[228,512], korean_fire_extinguisher_01:[2200,512], cardboard_box_01:[1200,512],
  wooden_crate_01:[1500,512], Barrel_01:[1400,512], old_tyre:[1200,512], water_manhole_cover:[900,512], power_box_01:[1200,512], planter_box_01:[1200,512], modular_fire_escape:[9000,512], modular_wooden_pier:[9000,1024],
  Chandelier_03:[7000,512], flood_lights:[8000,512], namaqualand_boulder_02:[2500,1024], rock_moss_set_01:[7000,1024], shrub_02:[9000,512], grass_medium_01:[9000,512]};
fs.mkdirSync(OUT, {recursive:true}); let tot = 0; const only = process.argv[4] ? process.argv[4].split(',') : null;
for(const [n, [tris, size, keep]] of Object.entries(P)){ if(only && !only.includes(n)) continue;
  const dir = fs.readdirSync(IN).find(d => d.startsWith('models-') && fs.existsSync(path.join(IN, d, n, '1k'))); const f = path.join(IN, dir, n, '1k'), doc = await io.read(path.join(f, fs.readdirSync(f).find(x => x.endsWith('.gltf'))));
  if(keep) for(const nd of doc.getRoot().listNodes()) if(nd.getMesh() && !keep.test(nd.getName())) nd.dispose();
  const count = () => doc.getRoot().listMeshes().flatMap(m => m.listPrimitives()).reduce((s, p) => s + p.getIndices().getCount()/3, 0);
  for(const p of doc.getRoot().listMeshes().flatMap(m => m.listPrimitives())) for(const s of p.listSemantics()) if(!['POSITION','NORMAL','TEXCOORD_0'].includes(s)) p.setAttribute(s, null);
  await doc.transform(prune(), dedup(), flatten(), join(), weld()); const a = count();
  if(a > tris) for(const error of [0.004, 0.015, 0.05, 0.2]){ await doc.transform(simplify({simplifier:MeshoptSimplifier, ratio:Math.min(1, tris/count()), error})); if(count() <= tris*1.15) break; }
  await doc.transform(textureCompress({encoder:sharp, targetFormat:'webp', resize:[size, size], quality:76}), quantize({quantizePosition:14}), prune());
  const glb = await io.writeBinary(doc), js = `STAGE_ASSET("p_${n}","${Buffer.from(glb).toString('base64')}");\n`; fs.writeFileSync(path.join(OUT, `p_${n}.js`), js); tot += js.length; console.log(n, a, '->', count(), (js.length/1024|0) + ' KB'); }
console.log('total', (tot/1048576).toFixed(1), 'MB');
