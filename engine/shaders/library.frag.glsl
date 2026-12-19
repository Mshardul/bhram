#version 300 es
precision highp float;

#include ./noise.glsl;
#include ./palettes.glsl;
#include ./sdf.glsl;
#include ./raymarch.glsl;

out vec4 fragColor;

void main() {
    vec3 point = vec3(gl_FragCoord.xy, 0.0);
    float n = bhramValueNoise(point.xy);
    float hit = bhramRaymarch(vec3(0.0, 0.0, -2.0), vec3(0.0, 0.0, 1.0), 8.0);
    float field = bhramSdBox(point, vec3(0.2));
    vec3 color = bhramPalette(n + max(hit, 0.0) + field);
    /* bhram-shader-comment */
    fragColor = vec4(color, 1.0);
}
