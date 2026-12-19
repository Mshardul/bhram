float bhramHash(vec2 point) {
    return fract(sin(dot(point, vec2(127.1, 311.7))) * 43758.5453);
}

float bhramValueNoise(vec2 point) {
    vec2 cell = floor(point);
    vec2 blend = fract(point);
    float a = bhramHash(cell);
    float b = bhramHash(cell + vec2(1.0, 0.0));
    float c = bhramHash(cell + vec2(0.0, 1.0));
    float d = bhramHash(cell + vec2(1.0, 1.0));
    vec2 smoothBlend = blend * blend * (3.0 - 2.0 * blend);
    return mix(mix(a, b, smoothBlend.x), mix(c, d, smoothBlend.x), smoothBlend.y);
}
