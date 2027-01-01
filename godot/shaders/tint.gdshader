shader_type spatial;
render_mode /*MODE*/;
#include "res://shaders/common.gdshaderinc"
// coloured boxes: awnings, containers, planks. Grain comes from the same scans as the buildings
uniform vec4 col = vec4(1.); uniform float rough = 1.; uniform float metal = 0.; uniform sampler2DArray diff : source_color, filter_linear_mipmap_anisotropic, repeat_enable; uniform float layer = 0.; uniform float ti = 100.; uniform bool aw_on = false; uniform bool ct = false;
varying vec3 vSW; varying vec3 vN;
void vertex(){ vSW = (MODEL_MATRIX*vec4(VERTEX, 1.)).xyz*U; vN = NORMAL; }
void fragment(){ vec3 aw = abs(normalize(vN)); vec2 gu = aw.y > .6 ? vSW.xz : aw.x > aw.z ? vSW.zy : vSW.xy; vec3 lm = vec3(.333); float ga = max(.02, dot(textureLod(diff, vec3(.5, .5, layer), 9.).rgb, lm)), g2 = dot(texture(diff, vec3(gu/ti, layer)).rgb, lm)/ga, g3 = dot(texture(diff, vec3(gu.yx/(ti*3.7) + .37, layer)).rgb, lm)/ga; vec3 c = col.rgb; float rr = rough;
  if(aw_on) c = mix(c, vec3(.62,.58,.5), step(.5, fract(gu.x/18.)))*(.85 + .15*g2); else if(ct){ float run = n2(vec2(gu.x*.09, gu.y*.012)), sp = fb(gu*.045), ru = smoothstep(.6, .72, run*.5 + sp*.55); c *= .62 + .5*fb(gu*.02); c = mix(c, vec3(.2,.09,.045)*(.6 + .8*n2(gu*.5)), ru*.85); rr = mix(rough, .95, ru); } else c *= clamp(g2*g2*mix(1., g3, .8), .2, 2.);
  if(ct && aw.y < .6){ float rb = sin(gu.x*.55); NORMAL = normalize(NORMAL + (VIEW_MATRIX*vec4(aw.x > aw.z ? vec3(0., 0., 1.) : vec3(1., 0., 0.), 0.)).xyz*cos(gu.x*.55)*.75*smoothstep(.0, .5, abs(rb))); }
  ALBEDO = c; ROUGHNESS = rr; METALLIC = metal; AO = sky_at(vSW + vec3(0., 12., 0.)); AO_LIGHT_AFFECT = 0.; }
