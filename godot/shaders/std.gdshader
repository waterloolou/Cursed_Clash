shader_type spatial;
render_mode /*MODE*/;
#include "res://shaders/common.gdshaderinc"
// ordinary painted, metal and scanned things
uniform vec4 col = vec4(1.); uniform vec3 em = vec3(0.); uniform float rough = 1.; uniform float metal = 0.; uniform float cut = 0.; uniform float vcol = 0.; uniform float ns = 1.; uniform float wear = 0.;
uniform sampler2D map : source_color, filter_linear_mipmap_anisotropic, hint_default_white; uniform sampler2D nmap : filter_linear_mipmap_anisotropic; uniform sampler2D rmap : filter_linear_mipmap, hint_default_white; uniform sampler2D emap : source_color, filter_linear_mipmap, hint_default_white;
uniform bool has_n = false; uniform vec2 flip = vec2(0.);
varying vec4 vC; varying vec3 vW; varying vec3 vL; varying vec3 vN; varying float vS;
void vertex(){ vC = vec4(COLOR.rgb, COLOR.a); if(vcol > .5) vC.rgb *= vC.rgb; vW = (MODEL_MATRIX*vec4(VERTEX, 1.)).xyz*U; vL = VERTEX*length(MODEL_MATRIX[1].xyz)*U; vN = normalize(mat3(MODEL_MATRIX)*NORMAL); vS = float(INSTANCE_ID)*17.3; }
void fragment(){ vec2 uv = vec2(UV.x, mix(UV.y, 1. - UV.y, flip.x)); vec4 c = texture(map, uv)*col; c.rgb *= vC.rgb; if(vcol > .5) c.a *= vC.a; /*CUT*/ ALBEDO = c.rgb; vec4 r = texture(rmap, uv); ROUGHNESS = clamp(rough*r.g, .03, 1.); METALLIC = metal*r.b;
  c.rgb = min(c.rgb, vec3(.8))*.84;
  // used things: paint worn through in chips, grime in runs, dust where it can settle
  if(wear > .5){ float near = 1. - smoothstep(600., 1800., length(VERTEX)*U); vec3 q = vL + vS; float l = dot(c.rgb, vec3(.33)), g1 = n3(q*vec3(.09, .035, .09)), g2 = n3(q*.5), g3 = n3(q*2.1); float grime = smoothstep(.38, .78, g1*.6 + g2*.4), chip = smoothstep(.70, .735, g2*.42 + g3*.58)*near*smoothstep(.45, .62, g1), up = smoothstep(.55, .95, normalize(vN).y);
    c.rgb *= mix(1.04, .52, grime)*(.9 + .2*g3); c.rgb = mix(c.rgb, vec3(.16, .1, .07)*(.6 + .8*g3), chip*.8); c.rgb = mix(c.rgb, vec3(.33, .3, .26), up*(.18 + .4*g1)*.7); ROUGHNESS = clamp(ROUGHNESS + .28*grime - .1 + .35*up*g1, .12, 1.); METALLIC *= 1. - .7*chip;
    vec3 sx = dFdx(VERTEX*U), sy = dFdy(VERTEX*U), nn = normalize(NORMAL), r1 = cross(sy, nn), r2 = cross(nn, sx); float dt = dot(sx, r1), h = (g2*.1 + g3*.05 - chip*.12)*near; NORMAL = normalize(abs(dt)*nn - sign(dt)*(dFdx(h)*r1 + dFdy(h)*r2)); } ALBEDO = c.rgb;
  if(has_n){ vec3 p1 = dFdx(VERTEX), p2 = dFdy(VERTEX); vec2 u1 = dFdx(uv), u2 = dFdy(uv); vec3 a = cross(p2, NORMAL), b = cross(NORMAL, p1), t = a*u1.x + b*u2.x, q = a*u1.y + b*u2.y; float k = inversesqrt(max(max(dot(t, t), dot(q, q)), 1e-20)); vec3 m = texture(nmap, uv).xyz*2. - 1.; m.xy *= ns; NORMAL = normalize(t*k*m.x - q*k*m.y + NORMAL*max(m.z, .1)); }
  EMISSION = em*texture(emap, vec2(UV.x, mix(UV.y, 1. - UV.y, flip.y))).rgb; AO = sky_at(vW + vec3(0., 12., 0.)); AO_LIGHT_AFFECT = 0.; /*ALPHA*/ }
