shader_type spatial;
render_mode /*MODE*/;
#include "res://shaders/common.gdshaderinc"
// ordinary painted, metal and scanned things
uniform vec4 col = vec4(1.); uniform vec3 em = vec3(0.); uniform float rough = 1.; uniform float metal = 0.; uniform float cut = 0.; uniform float vcol = 0.; uniform float ns = 1.;
uniform sampler2D map : source_color, filter_linear_mipmap_anisotropic, hint_default_white; uniform sampler2D nmap : filter_linear_mipmap_anisotropic; uniform sampler2D rmap : filter_linear_mipmap, hint_default_white; uniform sampler2D emap : source_color, filter_linear_mipmap, hint_default_white;
uniform bool has_n = false; uniform vec2 flip = vec2(0.);
varying vec4 vC; varying vec3 vW;
void vertex(){ vC = vec4(COLOR.rgb, COLOR.a); if(vcol > .5) vC.rgb *= vC.rgb; vW = (MODEL_MATRIX*vec4(VERTEX, 1.)).xyz*U; }
void fragment(){ vec2 uv = vec2(UV.x, mix(UV.y, 1. - UV.y, flip.x)); vec4 c = texture(map, uv)*col; c.rgb *= vC.rgb; if(vcol > .5) c.a *= vC.a; /*CUT*/ ALBEDO = c.rgb; vec4 r = texture(rmap, uv); ROUGHNESS = clamp(rough*r.g, .03, 1.); METALLIC = metal*r.b;
  if(has_n){ vec3 p1 = dFdx(VERTEX), p2 = dFdy(VERTEX); vec2 u1 = dFdx(uv), u2 = dFdy(uv); vec3 a = cross(p2, NORMAL), b = cross(NORMAL, p1), t = a*u1.x + b*u2.x, q = a*u1.y + b*u2.y; float k = inversesqrt(max(max(dot(t, t), dot(q, q)), 1e-20)); vec3 m = texture(nmap, uv).xyz*2. - 1.; m.xy *= ns; NORMAL = normalize(t*k*m.x - q*k*m.y + NORMAL*max(m.z, .1)); }
  EMISSION = em*texture(emap, vec2(UV.x, mix(UV.y, 1. - UV.y, flip.y))).rgb; AO = sky_at(vW + vec3(0., 12., 0.)); AO_LIGHT_AFFECT = 0.; /*ALPHA*/ }
