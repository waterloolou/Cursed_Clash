shader_type spatial;
render_mode unshaded, shadows_disabled, /*MODE*/;
uniform vec4 col = vec4(1.); uniform sampler2D map : source_color, filter_linear_mipmap_anisotropic, hint_default_white; uniform vec2 flip = vec2(0.); uniform float vcol = 0.; varying vec4 vC;
void vertex(){ vC = COLOR; if(vcol > .5) vC.rgb *= vC.rgb; }
void fragment(){ vec4 c = texture(map, vec2(UV.x, mix(UV.y, 1. - UV.y, flip.x)))*col; ALBEDO = c.rgb*vC.rgb; /*CUT*/ /*ALPHA*/ }
