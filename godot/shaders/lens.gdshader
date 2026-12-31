shader_type canvas_item;
// the last touch: film colour, lens edge, hurt tint and grain
uniform sampler2D scr : hint_screen_texture, filter_linear, repeat_disable; uniform float uH = 0.; uniform float uP = 0.; uniform float ink = 0.;
void fragment(){ vec2 c = SCREEN_UV - .5; vec2 ab = c*dot(c, c)*.004*(1. + uP*6.); vec3 q = vec3(textureLod(scr, SCREEN_UV + ab, 0.).r, textureLod(scr, SCREEN_UV, 0.).g, textureLod(scr, SCREEN_UV - ab, 0.).b); if(ink < .5){ float l = dot(q, vec3(.3,.59,.11)); q = mix(q, vec3(l)*vec3(1.25,.35,.3), uH*smoothstep(.25, .8, length(c)*1.25)); q *= 1. - .32*smoothstep(.35, .95, length(c)); q += (fract(sin(dot(FRAGCOORD.xy + TIME, vec2(12.99, 78.23)))*43758.5) - .5)*.014; } COLOR = vec4(q, 1.); }
