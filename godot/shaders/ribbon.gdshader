shader_type spatial;
render_mode unshaded, shadows_disabled, fog_disabled, blend_add, depth_draw_never, cull_disabled;
#include "res://shaders/common.gdshaderinc"
// lightning, slashes, beams and blade trails
varying vec4 vC;
void vertex(){ vC = CUSTOM0; }
void fragment(){ float t = TIME, x = clamp(1. - abs(UV.y), 1e-4, 1.), n = .55 + .9*n2(vec2(UV.x*9. - t*14., UV.y*3.)); vec3 c = vC.rgb*(pow(x, 1.6)*.9*n + pow(x, 5.)*1.6) + vec3(1.)*pow(x, 14.)*1.5*max(vC.r, max(vC.g, vC.b)); ALBEDO = c*vC.a; ALPHA = 1.; }
