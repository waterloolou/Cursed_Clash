shader_type spatial;
render_mode /*MODE*/;
#include "res://shaders/common.gdshaderinc"
uniform vec4 col = vec4(1.); varying vec3 vW;
void vertex(){ vW = (MODEL_MATRIX*vec4(VERTEX, 1.)).xyz*U; }
void fragment(){ vec2 p = vW.xz*.08; float t = TIME; vec2 q = vec2(sin(p.x*3. + t*3.) + sin(p.y*5.1 - t*2.3), cos(p.y*3.4 + t*2.6) + sin(p.x*4.7 + t*3.1))*.045; NORMAL = normalize((VIEW_MATRIX*vec4(normalize(vec3(q.x, 1., q.y)), 0.)).xyz); ALBEDO = col.rgb; ROUGHNESS = .06; METALLIC = .1; AO = sky_at(vW + vec3(0., 12., 0.)); AO_LIGHT_AFFECT = 0.; }
