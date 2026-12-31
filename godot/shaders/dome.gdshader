shader_type spatial;
render_mode unshaded, shadows_disabled, fog_disabled, depth_draw_never, /*MODE*/;
#include "res://shaders/common.gdshaderinc"
uniform vec3 a; uniform vec3 b; uniform float k; uniform float t; varying vec3 p;
void vertex(){ p = VERTEX; }
void fragment(){ vec3 d = normalize(p); float n = n3(d*4. + vec3(0., t*.12, t*.05)), m = n3(d*11. + n*3. - t*.1), v = pow(1. - abs(m - .5)*2., 6.); ALBEDO = mix(a, b, n) + b*v*1.6; ALPHA = k*(.93 + .07*n); }
